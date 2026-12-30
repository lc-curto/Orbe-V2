<?php

namespace App\\Http\\Middleware;

use Closure;
use Illuminate\\Http\\Request;
use Symfony\\Component\\HttpFoundation\\Response;

class SetLocale
{
    public function handle(Request $request, Closure $next): Response
    {
        $locale = $request->user()?->preferences?->locale
            ?? (str_starts_with($request->getPreferredLanguage(['pt-PT', 'en-GB']) ?? '', 'en') ? 'en-GB' : 'pt-PT');

        app()->setLocale($locale);

        return $next($request);
    }
}
