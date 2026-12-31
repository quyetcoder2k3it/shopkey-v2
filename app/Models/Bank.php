<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Bank extends Model
{
    protected $fillable = ['short_name', 'bank_code', 'account_name', 'account_number', 'branch', 'logo', 'status'];

    protected function casts(): array
    {
        return ['status' => 'boolean'];
    }

    public function invoices(): HasMany
    {
        return $this->hasMany(BankInvoice::class);
    }
}
