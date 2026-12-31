<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class ProductOrder extends Model
{
    protected $fillable = [
        'trans_id', 'user_id', 'product_id', 'plan_id', 'product_name', 'plan_name',
        'quantity', 'unit_price', 'total_price', 'coupon_code', 'discount_amount',
        'final_amount', 'cost_price', 'customer_input', 'delivered_content',
        'status', 'payment_status', 'order_source', 'admin_note', 'expires_at',
    ];

    protected function casts(): array
    {
        return [
            'quantity' => 'integer',
            'unit_price' => 'float',
            'total_price' => 'float',
            'discount_amount' => 'float',
            'final_amount' => 'float',
            'cost_price' => 'float',
            'expires_at' => 'datetime',
        ];
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function product(): BelongsTo
    {
        return $this->belongsTo(Product::class);
    }

    public function plan(): BelongsTo
    {
        return $this->belongsTo(ProductPlan::class, 'plan_id');
    }

    public function stocks(): HasMany
    {
        return $this->hasMany(ProductStock::class, 'order_id');
    }
}
