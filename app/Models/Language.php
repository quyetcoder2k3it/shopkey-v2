<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Language extends Model
{
    protected $fillable = ['name', 'code', 'flag', 'is_default', 'status'];

    protected function casts(): array
    {
        return ['is_default' => 'boolean', 'status' => 'boolean'];
    }
}
