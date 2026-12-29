<?php

namespace Tests\Feature\Settings;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class CurrencyPreferenceTest extends TestCase
{
    use RefreshDatabase;

    public function test_internal_catalog_contains_active_currencies_and_excludes_funds_and_special_codes(): void
    {
        $codes = config('currencies.codes');

        $this->assertCount(155, $codes);
        $this->assertContains('EUR', $codes);
        $this->assertContains('USD', $codes);
        $this->assertContains('BRL', $codes);
        $this->assertContains('XCG', $codes);
        $this->assertContains('ZWG', $codes);

        foreach (['BOV', 'CHE', 'CHW', 'CLF', 'COU', 'MXV', 'USN', 'UYI', 'UYW', 'XAD', 'XAU', 'XDR', 'XTS', 'XXX'] as $excludedCode) {
            $this->assertNotContains($excludedCode, $codes);
        }
    }

    public function test_dashboard_redirects_to_currency_onboarding_until_a_currency_is_selected(): void
    {
        $user = User::factory()->create();

        $this->actingAs($user)
            ->get(route('dashboard'))
            ->assertRedirect(route('onboarding.currency.edit'));
    }

    public function test_currency_onboarding_displays_the_internal_catalog(): void
    {
        $user = User::factory()->create();

        $this->actingAs($user)
            ->get(route('onboarding.currency.edit'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('onboarding/currency')
                ->has('currencies', 155)
                ->where('currencies.0', 'AED'));
    }

    public function test_user_can_complete_onboarding_with_a_valid_currency(): void
    {
        $user = User::factory()->create();

        $this->actingAs($user)
            ->post(route('onboarding.currency.store'), [
                'currency_code' => 'EUR',
            ])
            ->assertRedirect(route('dashboard'));

        $this->assertDatabaseHas('user_preferences', [
            'user_id' => $user->id,
            'currency_code' => 'EUR',
        ]);
    }

    public function test_onboarding_rejects_fund_and_non_currency_codes(): void
    {
        $user = User::factory()->create();

        $this->actingAs($user)
            ->from(route('onboarding.currency.edit'))
            ->post(route('onboarding.currency.store'), [
                'currency_code' => 'XAU',
            ])
            ->assertSessionHasErrors('currency_code');

        $this->assertNull($user->fresh()->preferences->currency_code);
    }

    public function test_onboarding_is_skipped_when_a_currency_is_already_selected(): void
    {
        $user = User::factory()->create();
        $user->preferences()->update(['currency_code' => 'EUR']);

        $this->actingAs($user)
            ->get(route('onboarding.currency.edit'))
            ->assertRedirect(route('dashboard'));
    }

    public function test_preferences_page_displays_the_catalog_and_current_currency(): void
    {
        $user = User::factory()->create();
        $user->preferences()->update(['currency_code' => 'EUR']);

        $this->actingAs($user)
            ->get(route('preferences.edit'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('settings/preferences')
                ->has('currencies', 155)
                ->where('preferences.currency_code', 'EUR'));
    }

    public function test_user_can_change_the_main_currency_from_preferences(): void
    {
        $user = User::factory()->create();
        $user->preferences()->update(['currency_code' => 'EUR']);

        $this->actingAs($user)
            ->patch(route('preferences.currency.update'), [
                'currency_code' => 'BRL',
            ])
            ->assertRedirect();

        $this->assertDatabaseHas('user_preferences', [
            'user_id' => $user->id,
            'currency_code' => 'BRL',
        ]);
    }

    public function test_preferences_reject_currency_codes_outside_the_internal_catalog(): void
    {
        $user = User::factory()->create();
        $user->preferences()->update(['currency_code' => 'EUR']);

        $this->actingAs($user)
            ->from(route('preferences.edit'))
            ->patch(route('preferences.currency.update'), [
                'currency_code' => 'XDR',
            ])
            ->assertSessionHasErrors('currency_code');

        $this->assertSame('EUR', $user->fresh()->preferences->currency_code);
    }
}
