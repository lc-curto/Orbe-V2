<?php

namespace Tests\Feature\Settings;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class UserPreferencesTest extends TestCase
{
    use RefreshDatabase;

    public function test_new_users_receive_default_preferences(): void
    {
        $user = User::factory()->create();

        $this->assertDatabaseHas('user_preferences', [
            'user_id' => $user->id,
            'currency_code' => null,
            'timezone' => null,
            'appearance' => 'system',
            'values_visible' => true,
            'transactions_default_view' => 'transactions',
        ]);
    }

    public function test_registration_creates_default_preferences(): void
    {
        $this->post(route('register.store'), [
            'name' => 'Preferences User',
            'email' => 'preferences@example.com',
            'password' => 'password',
            'password_confirmation' => 'password',
        ])->assertRedirect();

        $user = User::query()->where('email', 'preferences@example.com')->firstOrFail();

        $this->assertDatabaseHas('user_preferences', [
            'user_id' => $user->id,
            'appearance' => 'system',
            'values_visible' => true,
            'transactions_default_view' => 'transactions',
        ]);
    }

    public function test_preferences_are_isolated_between_users(): void
    {
        $firstUser = User::factory()->create();
        $secondUser = User::factory()->create();

        $firstUser->preferences()->update([
            'appearance' => 'dark',
            'values_visible' => false,
        ]);

        $this->assertSame('dark', $firstUser->fresh()->preferences->appearance);
        $this->assertFalse($firstUser->fresh()->preferences->values_visible);
        $this->assertSame('system', $secondUser->fresh()->preferences->appearance);
        $this->assertTrue($secondUser->fresh()->preferences->values_visible);
    }

    public function test_authenticated_inertia_pages_receive_the_users_preferences(): void
    {
        $user = User::factory()->create();
        $user->preferences()->update(['currency_code' => 'EUR']);

        $this->actingAs($user)
            ->get(route('dashboard'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->where('preferences.appearance', 'system')
                ->where('preferences.values_visible', true)
                ->where('preferences.transactions_default_view', 'transactions')
                ->where('preferences.currency_code', 'EUR')
                ->where('preferences.timezone', null));
    }

    public function test_preferences_are_deleted_when_the_user_is_deleted(): void
    {
        $user = User::factory()->create();

        $user->delete();

        $this->assertDatabaseMissing('user_preferences', [
            'user_id' => $user->id,
        ]);
    }
}
