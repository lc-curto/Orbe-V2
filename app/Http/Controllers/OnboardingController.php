<?php

namespace App\Http\Controllers;

use App\Http\Requests\Settings\UpdateCurrencyPreferenceRequest;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class OnboardingController extends Controller
{
    public function edit(Request $request): Response|RedirectResponse
    {
        if ($request->user()->preferences()->value('currency_code')) {
            return to_route('dashboard');
        }

        return Inertia::render('onboarding/currency', [
            'currencies' => config('currencies.codes', []),
            'locale' => str_replace('_', '-', app()->getLocale()),
        ]);
    }

    public function store(UpdateCurrencyPreferenceRequest $request): RedirectResponse
    {
        $request->user()->preferences()->update([
            'currency_code' => $request->validated('currency_code'),
        ]);

        return to_route('dashboard')->with('status', 'onboarding-completed');
    }
}
