<?php

namespace App\Support;

use Illuminate\Database\QueryException;
use Illuminate\Support\Facades\DB;

class EmailAddressClaimConflict
{
    public static function causedBy(QueryException $exception): bool
    {
        if ($exception->getCode() !== '23000') {
            return false;
        }

        $driverCode = (int) ($exception->errorInfo[1] ?? 0);

        return match (DB::getDriverName()) {
            'mysql' => $driverCode === 1062,
            'sqlite' => $driverCode === 19
                && (
                    str_contains($exception->getMessage(), 'user_email_addresses.normalized_email')
                    || str_contains($exception->getMessage(), 'users.email')
                ),
            default => false,
        };
    }
}
