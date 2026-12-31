<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Transaction extends Model
{
    protected $fillable = [
        'user_id', 'type', 'amount_before', 'amount_change', 'amount_after', 'description', 'reference_code',
    ];

    protected function casts(): array
    {
        return [
            'amount_before' => 'float',
            'amount_change' => 'float',
            'amount_after' => 'float',
        ];
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }
}
