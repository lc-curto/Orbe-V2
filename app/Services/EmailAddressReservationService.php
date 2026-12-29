<?php

namespace App\Services;

use App\Models\EmailChangeConfirmation;
use App\Models\User;
use App\Models\UserEmailAddress;
use Illuminate\Support\Facades\DB;

class EmailAddressReservationService
{
    /**
     * Release a pending reservation whose confirmation has expired.
     *
     * The owner row is locked before the claim and confirmation records so
     * this operation follows the same lock order as confirmation/cancellation.
     */
    public function releaseExpired(string $normalizedEmail): void
    {
        DB::transaction(function () use ($normalizedEmail): void {
            $candidate = UserEmailAddress::query()
                ->where('normalized_email', $normalizedEmail)
                ->where('type', UserEmailAddress::TYPE_PENDING)
                ->first();

            if ($candidate === null) {
                return;
            }

            User::query()->lockForUpdate()->find($candidate->user_id);

            $claim = UserEmailAddress::query()
                ->whereKey($candidate->id)
                ->where('type', UserEmailAddress::TYPE_PENDING)
                ->lockForUpdate()
                ->first();

            if ($claim === null) {
                return;
            }

            $activeConfirmationExists = EmailChangeConfirmation::query()
                ->where('user_id', $claim->user_id)
                ->where('normalized_new_email', $normalizedEmail)
                ->whereNull('consumed_at')
                ->whereNull('cancelled_at')
                ->where('expires_at', '>', now())
                ->exists();

            if ($activeConfirmationExists) {
                return;
            }

            EmailChangeConfirmation::query()
                ->where('user_id', $claim->user_id)
                ->where('normalized_new_email', $normalizedEmail)
                ->whereNull('consumed_at')
                ->whereNull('cancelled_at')
                ->where('expires_at', '<=', now())
                ->update(['cancelled_at' => now()]);

            $claim->delete();
        });
    }
}
