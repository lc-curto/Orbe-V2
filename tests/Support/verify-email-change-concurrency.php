<?php

declare(strict_types=1);

use App\Models\EmailChangeConfirmation;
use App\Models\User;
use App\Models\UserEmailAddress;
use App\Services\EmailChangeService;
use Illuminate\Contracts\Console\Kernel;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;

require __DIR__.'/../../vendor/autoload.php';

$app = require __DIR__.'/../../bootstrap/app.php';
$app->make(Kernel::class)->bootstrap();

if (($argv[1] ?? null) === 'worker') {
    $action = $argv[2] ?? '';
    $userId = (int) ($argv[3] ?? 0);
    $email = $argv[4] ?? '';
    $barrier = $argv[5] ?? '';
    $token = $argv[6] ?? null;
    $deadline = microtime(true) + 15;

    while (is_file($barrier) === false) {
        if (microtime(true) >= $deadline) {
            fwrite(STDERR, "Concurrency barrier timed out.\n");
            exit(2);
        }

        usleep(1_000);
    }

    try {
        $user = User::query()->findOrFail($userId);
        $service = app(EmailChangeService::class);

        switch ($action) {
            case 'request':
                $service->request($user, $email);
                break;
            case 'confirm':
                $service->confirm((string) $token);
                break;
            case 'cancel':
                $service->cancel($user);
                break;
            default:
                throw new \\RuntimeException('Unknown concurrency worker action.');
        }
    } catch (ValidationException $exception) {
        if ($action !== 'confirm') {
            throw $exception;
        }
    }

    exit(0);
}

if (DB::getDriverName() !== 'mysql') {
    fwrite(STDOUT, "Email change concurrency checks require MySQL; skipped.\n");
    exit(0);
}

/**
 * @param array<int, array{action: string, user_id: int, email: string, token?: string}> $workers
 */
$runConcurrent = static function (array $workers): void {
    $barrier = sys_get_temp_dir().'/orbe-email-change-'.bin2hex(random_bytes(8));
    $processes = [];

    try {
        foreach ($workers as $worker) {
            $command = [
                PHP_BINARY,
                __FILE__,
                'worker',
                $worker['action'],
                (string) $worker['user_id'],
                $worker['email'],
                $barrier,
                $worker['token'] ?? '',
            ];

            $pipes = [];
            $process = proc_open($command, [
                0 => ['pipe', 'r'],
                1 => ['pipe', 'w'],
                2 => ['pipe', 'w'],
            ], $pipes);

            if (is_resource($process) === false) {
                throw new \\RuntimeException('Could not start an email change concurrency worker.');
            }

            fclose($pipes[0]);
            $processes[] = [
                'process' => $process,
                'stdout' => $pipes[1],
                'stderr' => $pipes[2],
            ];
        }

        file_put_contents($barrier, 'start');

        foreach ($processes as $worker) {
            $stdout = stream_get_contents($worker['stdout']);
            $stderr = stream_get_contents($worker['stderr']);
            fclose($worker['stdout']);
            fclose($worker['stderr']);

            $exitCode = proc_close($worker['process']);

            if ($exitCode !== 0) {
                throw new \\RuntimeException(
                    "Email change concurrency worker failed ({$exitCode}).\n{$stdout}\n{$stderr}"
                );
            }
        }
    } finally {
        if (is_file($barrier)) {
            unlink($barrier);
        }
    }
};

$usersToDelete = [];

try {
    $suffix = strtolower(str_replace('-', '', (string) Str::uuid()));
    $sharedEmail = 'concurrent-'.$suffix.'@example.com';

    $first = User::factory()->create(['email' => 'concurrent-first-'.$suffix.'@example.com']);
    $second = User::factory()->create(['email' => 'concurrent-second-'.$suffix.'@example.com']);
    $usersToDelete = [$first->id, $second->id];

    foreach ([$first, $second] as $user) {
        $user->emailAddresses()->create([
            'normalized_email' => $user->email,
            'type' => UserEmailAddress::TYPE_PRIMARY,
        ]);
    }

    $runConcurrent([
        [
            'action' => 'request',
            'user_id' => $first->id,
            'email' => $sharedEmail,
        ],
        [
            'action' => 'request',
            'user_id' => $second->id,
            'email' => $sharedEmail,
        ],
    ]);

    $pendingClaims = UserEmailAddress::query()
        ->where('normalized_email', $sharedEmail)
        ->where('type', UserEmailAddress::TYPE_PENDING)
        ->count();

    if ($pendingClaims !== 1) {
        throw new \\RuntimeException('Concurrent requests did not produce exactly one pending email claim.');
    }

    $raceUser = User::factory()->create([
        'email' => 'concurrent-cancel-'.$suffix.'@example.com',
    ]);
    $usersToDelete[] = $raceUser->id;

    $raceUser->emailAddresses()->create([
        'normalized_email' => $raceUser->email,
        'type' => UserEmailAddress::TYPE_PRIMARY,
    ]);

    $confirmationEmail = 'confirm-cancel-'.$suffix.'@example.com';
    $token = Str::random(64);

    $raceUser->emailAddresses()->create([
        'normalized_email' => $confirmationEmail,
        'type' => UserEmailAddress::TYPE_PENDING,
    ]);

    $confirmation = EmailChangeConfirmation::query()->create([
        'user_id' => $raceUser->id,
        'normalized_new_email' => $confirmationEmail,
        'token_hash' => hash('sha256', $token),
        'expires_at' => now()->addHour(),
    ]);

    $runConcurrent([
        [
            'action' => 'confirm',
            'user_id' => $raceUser->id,
            'email' => $confirmationEmail,
            'token' => $token,
        ],
        [
            'action' => 'cancel',
            'user_id' => $raceUser->id,
            'email' => $confirmationEmail,
        ],
    ]);

    $raceUser->refresh();
    $confirmation->refresh();
    $resultingClaim = UserEmailAddress::query()
        ->where('normalized_email', $confirmationEmail)
        ->first();

    $confirmed = $raceUser->email === $confirmationEmail
        && $resultingClaim?->type === UserEmailAddress::TYPE_PRIMARY
        && $confirmation->consumed_at !== null;

    $cancelled = $raceUser->email !== $confirmationEmail
        && $resultingClaim === null
        && $confirmation->cancelled_at !== null;

    if ($confirmed === false && $cancelled === false) {
        throw new \\RuntimeException('Concurrent confirmation and cancellation left an inconsistent email state.');
    }

    echo "Email change concurrent request and confirm/cancel checks passed on MySQL.\n";
} finally {
    if ($usersToDelete !== []) {
        User::query()->whereKey($usersToDelete)->delete();
    }
}
