<?php

use App\Http\Controllers\DashboardController;
use App\Http\Controllers\OnboardingController;
use Illuminate\Support\Facades\Route;

Route::inertia('/', 'welcome')->name('home');

Route::middleware(['auth', 'verified'])->group(function () {
    Route::get('onboarding/currency', [OnboardingController::class, 'edit'])
        ->name('onboarding.currency.edit');
    Route::post('onboarding/currency', [OnboardingController::class, 'store'])
        ->middleware('throttle:6,1')
        ->name('onboarding.currency.store');

    Route::get('dashboard', DashboardController::class)->name('dashboard');
    Route::inertia('more', 'more')->name('more');
});

require __DIR__.'/settings.php';

// Development-only visual laboratory. This route is not registered outside local environments.
if (app()->isLocal()) {
    Route::middleware(['auth'])->group(function () {
        Route::inertia('dev/design-system', 'dev/design-system')
            ->name('dev.design-system');
    });
}
