<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class UserEmailAddress extends Model
{
    public const TYPE_PRIMARY = 'primary';

    public const TYPE_PENDING = 'pending';

    protected $fillable = ['normalized_email', 'type'];

    /** @return BelongsTo<User, $this> */
    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }
}
