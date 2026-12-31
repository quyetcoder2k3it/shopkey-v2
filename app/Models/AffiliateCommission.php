<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class AffiliateCommission extends Model
{
    protected $fillable = ['user_id', 'referral_id', 'order_id', 'source_amount', 'commission_rate', 'commission_amount', 'status'];

    protected function casts(): array
    {
        return [
            'source_amount' => 'float',
            'commission_rate' => 'float',
            'commission_amount' => 'float',
        ];
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function referral(): BelongsTo
    {
        return $this->belongsTo(User::class, 'referral_id');
    }

    public function order(): BelongsTo
    {
        return $this->belongsTo(ProductOrder::class, 'order_id');
    }
}
