<?php

namespace Tests\Feature\Settings;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class DisplayPreferencesTest extends TestCase
{
    use RefreshDatabase;

    public function test_user_can_update_display_preferences(): void
    {
        $user = User::factory()->create();

        $this->actingAs($user)
            ->patch(route('preferences.display.update'), [
                'appearance' => 'dark',
                'values_visible' => false,
                'transactions_default_view' => 'financial_route',
            ])
            ->assertRedirect();

        $this->assertDatabaseHas('user_preferences', [
            'user_id' => $user->id,
            'appearance' => 'dark',
            'values_visible' => false,
            'transactions_default_view' => 'financial_route',
        ]);
    }

    public function test_display_preferences_reject_invalid_values(): void
    {
        $user = User::factory()->create();

        $this->actingAs($user)
            ->from(route('preferences.edit'))
            ->patch(route('preferences.display.update'), [
                'appearance' => 'neon',
                'values_visible' => 'sometimes',
                'transactions_default_view' => 'calendar',
            ])
            ->assertSessionHasErrors([
                'appearance',
                'values_visible',
                'transactions_default_view',
            ]);

        $this->assertSame('system', $user->fresh()->preferences->appearance);
        $this->assertTrue($user->fresh()->preferences->values_visible);
        $this->assertSame('transactions', $user->fresh()->preferences->transactions_default_view);
    }

    public function test_user_can_save_a_valid_timezone(): void
    {
        $user = User::factory()->create();

        $this->actingAs($user)
            ->patch(route('preferences.timezone.update'), [
                'timezone' => 'Europe/Lisbon',
            ])
            ->assertRedirect();

        $this->assertDatabaseHas('user_preferences', [
            'user_id' => $user->id,
            'timezone' => 'Europe/Lisbon',
        ]);
    }

    public function test_timezone_must_be_a_valid_iana_identifier(): void
    {
        $user = User::factory()->create();

        $this->actingAs($user)
            ->from(route('preferences.edit'))
            ->patch(route('preferences.timezone.update'), [
                'timezone' => 'Mars/Olympus',
            ])
            ->assertSessionHasErrors('timezone');

        $this->assertNull($user->fresh()->preferences->timezone);
    }

    public function test_preferences_page_exposes_timezone_catalog(): void
    {
        $user = User::factory()->create();

        $this->actingAs($user)
            ->get(route('preferences.edit'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('settings/preferences')
                ->where('preferences.appearance', 'system')
                ->where('preferences.values_visible', true)
                ->where('preferences.transactions_default_view', 'transactions')
                ->has('timezones')
                ->where('supportedLocales.pt-PT', 'Português (Portugal)'));
    }
}
