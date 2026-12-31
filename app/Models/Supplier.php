<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Supplier extends Model
{
    protected $fillable = [
        'name', 'type', 'domain', 'api_key', 'username', 'password', 'coupon',
        'balance', 'markup_percent', 'rate', 'round_money', 'sync_category',
        'sync_image', 'update_name', 'update_price', 'auto_show', 'status',
        'last_synced_at', 'last_sync_message',
    ];

    protected function casts(): array
    {
        return [
            'balance' => 'float',
            'markup_percent' => 'float',
            'rate' => 'float',
            'round_money' => 'boolean',
            'sync_category' => 'boolean',
            'sync_image' => 'boolean',
            'update_name' => 'boolean',
            'update_price' => 'boolean',
            'auto_show' => 'boolean',
            'status' => 'boolean',
            'last_synced_at' => 'datetime',
        ];
    }

    public function products(): HasMany
    {
        return $this->hasMany(Product::class);
    }

    public function plans(): HasMany
    {
        return $this->hasMany(ProductPlan::class);
    }
}
