<?php

declare(strict_types=1);

use Illuminate\Contracts\Console\Kernel;
use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Schema;

require __DIR__.'/../../vendor/autoload.php';

$app = require __DIR__.'/../../bootstrap/app.php';
$app->make(Kernel::class)->bootstrap();

/** @param array<string, bool|int|string> $arguments */
$run = static function (string $command, array $arguments = []): void {
    if (Artisan::call($command, $arguments) !== 0) {
        throw new RuntimeException(Artisan::output());
    }
};

// Roll back the two latest migrations (preferences and email registry), leaving legacy users in place.
$run('migrate:rollback', [
    '--step' => 2,
    '--force' => true,
]);

$legacyUserId = DB::table('users')->insertGetId([
    'name' => 'Legacy Migration User',
    'email' => ' Legacy.User@Example.com ',
    'password' => Hash::make('temporary-password'),
    'created_at' => now(),
    'updated_at' => now(),
]);

$run('migrate', ['--force' => true]);

$normalizedEmail = DB::table('user_email_addresses')
    ->where('user_id', $legacyUserId)
    ->where('type', 'primary')
    ->value('normalized_email');

if ($normalizedEmail !== 'legacy.user@example.com') {
    throw new RuntimeException('The email registry migration did not backfill the normalized legacy email.');
}

$run('migrate:rollback', [
    '--step' => 2,
    '--force' => true,
]);

if (
    Schema::hasTable('user_email_addresses')
    || Schema::hasTable('email_change_confirmations')
) {
    throw new RuntimeException('The email registry migration rollback did not remove its tables.');
}

// Restore both migrations so the Feature suite starts from a clean baseline.
Artisan::call('migrate', ['--force' => true]);

echo "Email registry migration upgrade, backfill and rollback checks passed.\n";
