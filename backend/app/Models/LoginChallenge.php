<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

/** Connexion en attente du code reçu par e-mail (double authentification). */
class LoginChallenge extends Model
{
    use HasUuids;

    protected $fillable = ['user_id', 'code_hash', 'attempts', 'resends', 'code_sent_at', 'expires_at'];

    protected $hidden = ['code_hash'];

    protected function casts(): array
    {
        return ['code_sent_at' => 'datetime', 'expires_at' => 'datetime'];
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }
}
