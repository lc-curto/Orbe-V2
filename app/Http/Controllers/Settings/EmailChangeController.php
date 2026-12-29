<?php

namespace App\Http\Controllers\Settings;

use App\Http\Controllers\Controller;
use App\Services\EmailChangeService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\RateLimiter;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;

class EmailChangeController extends Controller
{
    public function store(Request $request, EmailChangeService $service): RedirectResponse
    {
        $validated = $request->validate([
            'email' => ['required', 'string', 'email', 'max:255'],
        ]);

        $key = 'email-change:request:'.$request->user()->getAuthIdentifier();

        if (RateLimiter::tooManyAttempts($key, 3)) {
            throw ValidationException::withMessages([
                'email' => __('Too many email change requests. Please try again later.'),
            ]);
        }

        RateLimiter::hit($key, 3600);
        $service->request($request->user(), $validated['email']);

        return to_route('profile.edit')
            ->with('status', 'email-change-requested');
    }

    public function show(string $token): Response
    {
        return Inertia::render('auth/confirm-email-change', [
            'token' => $token,
        ]);
    }

    public function confirm(Request $request, string $token, EmailChangeService $service): RedirectResponse
    {
        $key = 'email-change:confirm:'.hash('sha256', $token);

        if (RateLimiter::tooManyAttempts($key, 5)) {
            throw ValidationException::withMessages([
                'token' => __('Too many confirmation attempts. Please request a new link.'),
            ]);
        }

        RateLimiter::hit($key, 3600);
        $service->confirm($token);

        return redirect('/login')->with('status', 'email-change-confirmed');
    }

    public function destroy(Request $request, EmailChangeService $service): RedirectResponse
    {
        $service->cancel($request->user());

        return to_route('profile.edit')->with('status', 'email-change-cancelled');
    }
}
