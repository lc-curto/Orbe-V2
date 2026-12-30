<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

/**
 * @property int $id
 * @property int $user_id
 * @property string|null $currency_code
 * @property string|null $locale
 * @property string|null $timezone
 * @property string $appearance
 * @property bool $values_visible
 * @property string $transactions_default_view
 */
#[Fillable([
    'user_id',
    'currency_code',
    'locale',
    'timezone',
    'appearance',
    'values_visible',
    'transactions_default_view',
])]
class UserPreference extends Model
{
    /** @return BelongsTo<User, $this> */
    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    /** @return array<string, string> */
    protected function casts(): array
    {
        return [
            'values_visible' => 'boolean',
        ];
    }
}
