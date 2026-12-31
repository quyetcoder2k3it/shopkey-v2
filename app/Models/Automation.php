<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Automation extends Model
{
    protected $fillable = ['name', 'type', 'schedule_minutes', 'description', 'status', 'last_run_at'];

    protected function casts(): array
    {
        return ['status' => 'boolean', 'last_run_at' => 'datetime'];
    }
}
