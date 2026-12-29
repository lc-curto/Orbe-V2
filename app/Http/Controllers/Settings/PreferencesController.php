<?php

namespace App\Http\Controllers\Settings;

use App\Http\Controllers\Controller;
use App\Http\Requests\Settings\UpdateCurrencyPreferenceRequest;
use Illuminate\Http\RedirectResponse;
use Inertia\Inertia;
use Inertia\Response;

class PreferencesController extends Controller
{
    public function edit(): Response
    {
        return Inertia::render('settings/preferences', [
            'currencies' => config('currencies.codes', []),
            'locale' => str_replace('_', '-', app()->getLocale()),
        ]);
    }

    public function updateCurrency(UpdateCurrencyPreferenceRequest $request): RedirectResponse
    {
        $request->user()->preferences()->update([
            'currency_code' => $request->validated('currency_code'),
        ]);

        return back()->with('status', 'currency-updated');
    }
}
