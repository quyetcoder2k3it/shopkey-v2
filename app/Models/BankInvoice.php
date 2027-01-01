<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class BankInvoice extends Model
{
    protected $fillable = [
        'trans_id', 'user_id', 'bank_id', 'amount', 'received',
        'transfer_content', 'status', 'api_tid', 'note', 'completed_at',
    ];

    protected function casts(): array
    {
        return [
            'amount' => 'float',
            'received' => 'float',
            'completed_at' => 'datetime',
        ];
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function bank(): BelongsTo
    {
        return $this->belongsTo(Bank::class);
    }
}
