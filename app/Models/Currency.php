<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Currency extends Model
{
    protected $fillable = ['name', 'code', 'symbol_left', 'symbol_right', 'rate', 'is_default', 'status'];

    protected function casts(): array
    {
        return ['rate' => 'float', 'is_default' => 'boolean', 'status' => 'boolean'];
    }
}
