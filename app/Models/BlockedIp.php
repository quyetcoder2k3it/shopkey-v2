<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class BlockedIp extends Model
{
    protected $fillable = ['ip', 'attempts', 'banned', 'reason'];

    protected function casts(): array
    {
        return ['banned' => 'boolean', 'attempts' => 'integer'];
    }
}
