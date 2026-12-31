<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class CheckLiveApi extends Model
{
    protected $fillable = [
        'name', 'method', 'url', 'headers', 'body', 'live_keyword', 'timeout', 'status',
    ];

    protected function casts(): array
    {
        return ['status' => 'boolean', 'timeout' => 'integer'];
    }
}
