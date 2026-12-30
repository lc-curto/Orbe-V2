<?php

namespace App\\Http\\Controllers\\Settings;

use App\\Http\\Controllers\\Controller;
use App\\Http\\Requests\\Settings\\UpdateCurrencyPreferenceRequest;
use App\\Http\\Requests\\Settings\\UpdateDisplayPreferencesRequest;
use App\\Http\\Requests\\Settings\\UpdateTimezonePreferenceRequest;
use Illuminate\\Http\\RedirectResponse;
use Illuminate\\Http\\Request;
use Illuminate\\Validation\\Rule;
use Inertia\\Inertia;
use Inertia\\Response;

class PreferencesController extends Controller
{
    public function edit(): Response
    {
        return Inertia::render('settings/preferences', [
            'currencies' => config('currencies.codes', []),
            'locale' => str_replace('_', '-', app()->getLocale()),
            'supportedLocales' => config('locales.supported', []),
            'timezones' => \\DateTimeZone::listIdentifiers(),
        ]);
    }

    public function updateLocale(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'locale' => ['required', 'string', Rule::in(array_keys(config('locales.supported', [])))],
        ]);

        $request->user()->preferences()->update(['locale' => $validated['locale']]);

        return back()->with('status', 'locale-updated');
    }

    public function updateCurrency(UpdateCurrencyPreferenceRequest $request): RedirectResponse
    {
        $request->user()->preferences()->update([
            'currency_code' => $request->validated('currency_code'),
        ]);

        return back()->with('status', 'currency-updated');
    }

    public function updateTimezone(UpdateTimezonePreferenceRequest $request): RedirectResponse
    {
        $request->user()->preferences()->update([
            'timezone' => $request->validated('timezone'),
        ]);

        return back()->with('status', 'timezone-updated');
    }

    public function updateDisplay(UpdateDisplayPreferencesRequest $request): RedirectResponse
    {
        $request->user()->preferences()->update($request->validated());

        return back()->with('status', 'display-preferences-updated');
    }
}
