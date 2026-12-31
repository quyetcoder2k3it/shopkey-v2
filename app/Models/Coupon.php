<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Coupon extends Model
{
    protected $fillable = [
        'code', 'type', 'value', 'min_order_amount', 'max_discount',
        'max_uses', 'used_count', 'starts_at', 'expires_at', 'status',
    ];

    protected function casts(): array
    {
        return [
            'value' => 'float',
            'min_order_amount' => 'float',
            'max_discount' => 'float',
            'max_uses' => 'integer',
            'used_count' => 'integer',
            'starts_at' => 'datetime',
            'expires_at' => 'datetime',
            'status' => 'boolean',
        ];
    }

    public function calculateDiscount(float $subtotal): float
    {
        if (! $this->status) {
            return 0;
        }
        if ($this->starts_at && $this->starts_at->isFuture()) {
            return 0;
        }
        if ($this->expires_at && $this->expires_at->isPast()) {
            return 0;
        }
        if ($this->max_uses !== null && $this->used_count >= $this->max_uses) {
            return 0;
        }
        if ($subtotal < $this->min_order_amount) {
            return 0;
        }

        $discount = $this->type === 'percent'
            ? round($subtotal * ($this->value / 100), 2)
            : (float) $this->value;

        if ($this->max_discount !== null && $this->max_discount > 0) {
            $discount = min($discount, (float) $this->max_discount);
        }

        return min($discount, $subtotal);
    }
}
