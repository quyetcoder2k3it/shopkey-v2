<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class ApiKey extends Model
{
    protected $fillable = ['user_id', 'name', 'key', 'secret', 'permissions', 'rate_limit', 'status', 'last_used_at'];

    protected function casts(): array
    {
        return [
            'permissions' => 'array',
            'status' => 'boolean',
            'last_used_at' => 'datetime',
        ];
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }
}
