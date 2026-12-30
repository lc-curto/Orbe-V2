<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class SetLocale
{
    public function handle(Request $request, Closure $next): Response
    {
        $locale = $request->user()?->preferences->locale
            ?? $this->resolveBrowserLocale($request);

        $supported = array_map('strval', array_keys(config('locales.supported', [])));
        if (! in_array($locale, $supported, true)) {
            $locale = (string) config('locales.default', 'pt-PT');
        }

        app()->setLocale(str_replace('-', '_', $locale));

        return $next($request);
    }

    private function resolveBrowserLocale(Request $request): string
    {
        $supported = array_map('strval', array_keys(config('locales.supported', [])));
        $frameworkLocales = [];

        foreach ($supported as $locale) {
            $frameworkLocales[str_replace('-', '_', $locale)] = $locale;
        }

        $preferred = $request->getPreferredLanguage(array_keys($frameworkLocales));

        return $preferred !== null
            ? $frameworkLocales[$preferred]
            : (string) config('locales.default', 'pt-PT');
    }
}
