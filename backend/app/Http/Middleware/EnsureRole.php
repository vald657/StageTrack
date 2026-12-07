<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

/**
 * Usage : ->middleware('role:company') ou 'role:student,admin'.
 * Bloque aussi les comptes suspendus.
 */
class EnsureRole
{
    public function handle(Request $request, Closure $next, string ...$roles): Response
    {
        $user = $request->user();

        abort_if(! $user, 401);
        abort_if($user->status === 'suspended', 403, __('messages.auth.suspended'));
        abort_unless(in_array($user->role, $roles, true), 403, __('messages.auth.forbidden_role'));

        return $next($request);
    }
}
