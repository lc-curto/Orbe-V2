<?php

use App\\Http\\Controllers\\Settings\\EmailChangeController;
use App\\Http\\Controllers\\Settings\\PreferencesController;
use App\\Http\\Controllers\\Settings\\ProfileController;
use App\\Http\\Controllers\\Settings\\SecurityController;
use Illuminate\\Auth\\Middleware\\RequirePassword;
use Illuminate\\Support\\Facades\\Route;

Route::middleware(['auth'])->group(function () {
    Route::redirect('settings', '/settings/profile');

    Route::get('settings/profile', [ProfileController::class, 'edit'])->name('profile.edit');
    Route::patch('settings/profile', [ProfileController::class, 'update'])->name('profile.update');
    Route::post('settings/email-change', [EmailChangeController::class, 'store'])
        ->middleware([RequirePassword::class, 'throttle:3,60'])
        ->name('email-change.store');
    Route::delete('settings/email-change', [EmailChangeController::class, 'destroy'])
        ->middleware('throttle:3,60')
        ->name('email-change.destroy');
});

Route::get('email-change/{token}', [EmailChangeController::class, 'show'])
    ->middleware('throttle:20,1')
    ->name('email-change.confirm.show');
Route::post('email-change/{token}/confirm', [EmailChangeController::class, 'confirm'])
    ->middleware('throttle:5,60')
    ->name('email-change.confirm');

Route::middleware(['auth', 'verified'])->group(function () {
    Route::delete('settings/profile', [ProfileController::class, 'destroy'])->name('profile.destroy');

    Route::get('settings/preferences', [PreferencesController::class, 'edit'])
        ->name('preferences.edit');

    Route::patch('settings/preferences/locale', [PreferencesController::class, 'updateLocale'])
        ->middleware('throttle:6,1')
        ->name('preferences.locale.update');

    Route::patch('settings/preferences/currency', [PreferencesController::class, 'updateCurrency'])
        ->middleware('throttle:6,1')
        ->name('preferences.currency.update');

    Route::patch('settings/preferences/timezone', [PreferencesController::class, 'updateTimezone'])
        ->middleware('throttle:6,1')
        ->name('preferences.timezone.update');

    Route::patch('settings/preferences/display', [PreferencesController::class, 'updateDisplay'])
        ->middleware('throttle:6,1')
        ->name('preferences.display.update');

    Route::get('settings/security', [SecurityController::class, 'edit'])
        ->middleware(RequirePassword::class)
        ->name('security.edit');

    Route::put('settings/password', [SecurityController::class, 'update'])
        ->middleware('throttle:6,1')
        ->name('user-password.update');

    Route::inertia('settings/appearance', 'settings/appearance')->name('appearance.edit');
});
