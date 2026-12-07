<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

/**
 * Fonctionnalité 12 : langue de l'API (fr/en).
 * Priorité : ?lang= → préférence du compte → en-tête Accept-Language → fr.
 */
class SetLocale
{
    public function handle(Request $request, Closure $next): Response
    {
        $supported = config('stagetrack.locales');
        $locale = $request->query('lang') ?? $request->user('sanctum')?->locale;
        if (! $locale && $request->hasHeader('Accept-Language')) {
            $locale = $request->getPreferredLanguage($supported);
        }

        app()->setLocale(in_array($locale, $supported, true) ? $locale : config('app.locale'));

        $response = $next($request);
        $response->headers->set('Content-Language', app()->getLocale());

        return $response;
    }
}
