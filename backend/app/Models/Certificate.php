<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Certificate extends Model
{
    protected $fillable = ['internship_id', 'reference', 'signature', 'issued_at', 'pdf_path', 'revoked_at', 'revocation_reason'];

    protected $hidden = ['signature', 'pdf_path'];

    protected $appends = ['verification_url'];

    protected function casts(): array
    {
        return ['issued_at' => 'datetime', 'revoked_at' => 'datetime'];
    }

    public function internship(): BelongsTo
    {
        return $this->belongsTo(Internship::class);
    }

    public function getVerificationUrlAttribute(): string
    {
        return rtrim(config('stagetrack.frontend_url'), '/').'/verifier/'.$this->reference.'?s='.$this->signature;
    }

    public function isValid(): bool
    {
        return $this->revoked_at === null;
    }
}
