<?php

namespace App\Http\Middleware;

use Illuminate\Http\Request;
use Inertia\Middleware;

class HandleInertiaRequests extends Middleware
{
    /**
     * The root template that's loaded on the first page visit.
     *
     * @see https://inertiajs.com/server-side-setup#root-template
     *
     * @var string
     */
    protected $rootView = 'app';

    /**
     * Determines the current asset version.
     *
     * @see https://inertiajs.com/asset-versioning
     */
    public function version(Request $request): ?string
    {
        return parent::version($request);
    }

    /**
     * Define the props that are shared by default.
     *
     * @see https://inertiajs.com/shared-data
     *
     * @return array<string, mixed>
     */
    public function share(Request $request): array
    {
        // SetLocale is the single source of truth for locale resolution.
        // Laravel uses underscores internally; the frontend receives BCP 47.
        $locale = str_replace('_', '-', app()->getLocale());

        return [
            ...parent::share($request),
            'name' => config('app.name'),
            'locale' => $locale,
            'translations' => __('ui'),
            'auth' => [
                'user' => $request->user(),
            ],
            'preferences' => fn () => $request->user()?->preferences?->only([
                'currency_code',
                'timezone',
                'appearance',
                'values_visible',
                'transactions_default_view',
                'locale',
            ]),
            'sidebarOpen' => ! $request->hasCookie('sidebar_state') || $request->cookie('sidebar_state') === 'true',
        ];
    }
}
