<?php

namespace App\Services;

use App\Models\EmailChangeConfirmation;
use App\Models\User;
use App\Models\UserEmailAddress;
use App\Services\EmailAddressReservationService;
use App\Notifications\ConfirmEmailChange;
use App\Notifications\EmailAddressChanged;
use App\Support\EmailAddressNormalizer;
use Illuminate\Database\QueryException;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Notification;
use Illuminate\Validation\ValidationException;
use Illuminate\Support\Str;

class EmailChangeService
{
    public function request(User $user, string $email): void
    {
        $email = EmailAddressNormalizer::normalize($email);

        if ($email === EmailAddressNormalizer::normalize($user->email)) {
            throw ValidationException::withMessages([
                'email' => __('The new email address must be different from your current address.'),
            ]);
        }

        app(EmailAddressReservationService::class)->releaseExpired($email);

        $token = Str::random(64);

        try {
            $shouldSend = DB::transaction(function () use ($user, $email, $token): bool {
                $lockedUser = User::query()->lockForUpdate()->findOrFail($user->id);

                $claimed = UserEmailAddress::query()
                    ->where('normalized_email', $email)
                    ->where('user_id', '!=', $lockedUser->id)
                    ->exists();

                if ($claimed) {
                    return false;
                }

                EmailChangeConfirmation::query()
                    ->where('user_id', $lockedUser->id)
                    ->whereNull('consumed_at')
                    ->whereNull('cancelled_at')
                    ->update(['cancelled_at' => now()]);

                $lockedUser->emailAddresses()
                    ->where('type', UserEmailAddress::TYPE_PENDING)
                    ->delete();

                $lockedUser->emailAddresses()->create([
                    'normalized_email' => $email,
                    'type' => UserEmailAddress::TYPE_PENDING,
                ]);

                $confirmation = EmailChangeConfirmation::query()->create([
                    'user_id' => $lockedUser->id,
                    'normalized_new_email' => $email,
                    'token_hash' => hash('sha256', $token),
                    'expires_at' => now()->addHours(24),
                ]);

                return true;
            });

            if ($shouldSend) {
                Notification::route('mail', $email)->notify(new ConfirmEmailChange($token));
            }
        } catch (QueryException $exception) {
            $driverCode = $exception->errorInfo[1] ?? null;

            if ($exception->getCode() !== '23000' || (int) $driverCode !== 1062) {
                throw $exception;
            }

            // A concurrent claim is treated as unavailable without
            // revealing whether another account owns it.
            return;
        }
    }

    public function confirm(string $token): User
    {
        return DB::transaction(function () use ($token): User {
            $tokenHash = hash('sha256', $token);
            $candidate = EmailChangeConfirmation::query()
                ->where('token_hash', $tokenHash)
                ->first();

            if ($candidate === null) {
                throw ValidationException::withMessages([
                    'token' => __('This email confirmation link is invalid or has expired.'),
                ]);
            }

            // Always lock the user before the confirmation row. Request,
            // cancellation and confirmation therefore share one lock order.
            $user = User::query()->lockForUpdate()->findOrFail($candidate->user_id);
            $confirmation = EmailChangeConfirmation::query()
                ->whereKey($candidate->id)
                ->where('token_hash', $tokenHash)
                ->lockForUpdate()
                ->first();

            if (
                $confirmation === null
                || $confirmation->consumed_at !== null
                || $confirmation->cancelled_at !== null
                || $confirmation->expires_at->isPast()
            ) {
                throw ValidationException::withMessages([
                    'token' => __('This email confirmation link is invalid or has expired.'),
                ]);
            }

            $pending = $user->emailAddresses()
                ->where('type', UserEmailAddress::TYPE_PENDING)
                ->where('normalized_email', $confirmation->normalized_new_email)
                ->lockForUpdate()
                ->first();

            if ($pending === null) {
                throw ValidationException::withMessages([
                    'token' => __('This email confirmation link is no longer valid.'),
                ]);
            }

            $primary = $user->emailAddresses()
                ->where('type', UserEmailAddress::TYPE_PRIMARY)
                ->lockForUpdate()
                ->firstOrFail();

            $previousEmail = $user->email;

            $user->forceFill([
                'email' => $confirmation->normalized_new_email,
                'email_verified_at' => now(),
            ])->save();

            $primary->delete();
            $pending->update(['type' => UserEmailAddress::TYPE_PRIMARY]);

            $confirmation->update(['consumed_at' => now()]);

            EmailChangeConfirmation::query()
                ->where('user_id', $user->id)
                ->where('id', '!=', $confirmation->id)
                ->whereNull('consumed_at')
                ->whereNull('cancelled_at')
                ->update(['cancelled_at' => now()]);

            DB::afterCommit(function () use ($previousEmail, $confirmation): void {
                Notification::route('mail', $previousEmail)
                    ->notify(new EmailAddressChanged($confirmation->normalized_new_email));
            });

            return $user;
        });
    }

    public function cancel(User $user): void
    {
        DB::transaction(function () use ($user): void {
            $lockedUser = User::query()->lockForUpdate()->findOrFail($user->id);

            EmailChangeConfirmation::query()
                ->where('user_id', $lockedUser->id)
                ->whereNull('consumed_at')
                ->whereNull('cancelled_at')
                ->update(['cancelled_at' => now()]);

            $lockedUser->emailAddresses()
                ->where('type', UserEmailAddress::TYPE_PENDING)
                ->delete();
        });
    }
}
