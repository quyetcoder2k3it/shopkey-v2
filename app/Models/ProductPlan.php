<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class ProductPlan extends Model
{
    protected $fillable = [
        'product_id', 'supplier_id', 'api_plan_id', 'api_stock', 'api_sync_time',
        'name', 'description', 'duration_type', 'duration_value',
        'cost_price', 'price', 'sale_price', 'is_instant',
        'requires_customer_input', 'customer_input_label', 'sort_order', 'status',
    ];

    protected $appends = ['effective_price', 'duration_label'];

    protected function casts(): array
    {
        return [
            'cost_price' => 'float',
            'price' => 'float',
            'sale_price' => 'float',
            'api_stock' => 'integer',
            'api_sync_time' => 'datetime',
            'is_instant' => 'boolean',
            'requires_customer_input' => 'boolean',
            'status' => 'boolean',
            'duration_value' => 'integer',
            'sort_order' => 'integer',
        ];
    }

    public function getEffectivePriceAttribute(): float
    {
        return ($this->sale_price > 0 && $this->sale_price < $this->price)
            ? (float) $this->sale_price
            : (float) $this->price;
    }

    public function getDurationLabelAttribute(): string
    {
        if ($this->duration_type === 'lifetime') {
            return 'Vĩnh viễn';
        }
        $val = $this->duration_value ?: 1;

        return match ($this->duration_type) {
            'day' => "{$val} ngày",
            'month' => "{$val} tháng",
            'year' => "{$val} năm",
            default => "{$val} tháng",
        };
    }

    public function product(): BelongsTo
    {
        return $this->belongsTo(Product::class);
    }

    public function supplier(): BelongsTo
    {
        return $this->belongsTo(Supplier::class);
    }

    public function stocks(): HasMany
    {
        return $this->hasMany(ProductStock::class, 'plan_id');
    }

    public function availableStocks(): HasMany
    {
        return $this->hasMany(ProductStock::class, 'plan_id')->where('status', 'available');
    }
}
