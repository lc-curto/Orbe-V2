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
     * The owner, confirmation and claim rows are locked in that order, matching
     * the confirmation and cancellation flows.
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

            if (User::query()->lockForUpdate()->find($candidate->user_id) === null) {
                return;
            }

            $confirmations = EmailChangeConfirmation::query()
                ->where('user_id', $candidate->user_id)
                ->where('normalized_new_email', $normalizedEmail)
                ->whereNull('consumed_at')
                ->whereNull('cancelled_at')
                ->lockForUpdate()
                ->get();

            if ($confirmations->contains(fn (EmailChangeConfirmation $confirmation): bool => $confirmation->expires_at->isFuture())) {
                return;
            }

            $claim = UserEmailAddress::query()
                ->whereKey($candidate->id)
                ->where('type', UserEmailAddress::TYPE_PENDING)
                ->lockForUpdate()
                ->first();

            if ($claim === null) {
                return;
            }

            EmailChangeConfirmation::query()
                ->whereKey($confirmations->modelKeys())
                ->update(['cancelled_at' => now()]);

            $claim->delete();
        });
    }
}
