<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

/** Une entreprise doit être validée par l'admin avant de publier ou recruter. */
class EnsureCompanyValidated
{
    public function handle(Request $request, Closure $next): Response
    {
        $user = $request->user();
        abort_unless($user?->isCompany() && $user->isActive() && $user->company?->isValidated(), 403, __('messages.company.not_validated'));

        return $next($request);
    }
}
