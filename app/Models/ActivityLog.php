<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class ActivityLog extends Model
{
    protected $fillable = ['user_id', 'ip', 'device', 'action'];

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public static function record(string $action, ?int $userId = null): void
    {
        $req = request();
        static::create([
            'user_id' => $userId ?? auth()->id(),
            'ip' => $req?->ip(),
            'device' => $req?->userAgent() ? substr($req->userAgent(), 0, 200) : null,
            'action' => $action,
        ]);
    }
}
