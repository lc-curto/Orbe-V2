<?php

namespace App\Support;

final class EmailAddressNormalizer
{
    public static function normalize(string $email): string
    {
        return mb_strtolower(trim($email), 'UTF-8');
    }
}
