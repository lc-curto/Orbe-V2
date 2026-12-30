<?php

namespace Tests\Feature\Settings;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class LocalePreferenceTest extends TestCase
{
    use RefreshDatabase;

    public function test_browser_language_is_resolved_and_shared_in_bcp47_format(): void
    {
        $this->withHeader('Accept-Language', 'pt-PT,pt;q=0.9')
            ->get('/')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('welcome')
                ->where('locale', 'pt-PT')
                ->where('translations.common.save', 'Guardar'));

        $this->assertSame('pt_PT', app()->getLocale());
    }

    public function test_unsupported_browser_language_falls_back_to_portuguese(): void
    {
        $this->withHeader('Accept-Language', 'en-GB,en;q=0.9')
            ->get('/')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('welcome')
                ->where('locale', 'pt-PT'));

        $this->assertSame('pt_PT', app()->getLocale());
    }

    public function test_saved_user_locale_takes_precedence_over_browser_language(): void
    {
        $user = User::factory()->create();
        $user->preferences()->update(['locale' => 'pt-PT']);

        $this->actingAs($user)
            ->withHeader('Accept-Language', 'en-GB,en;q=0.9')
            ->get('/')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('welcome')
                ->where('locale', 'pt-PT'));

        $this->assertSame('pt_PT', app()->getLocale());
    }

    public function test_user_can_save_a_supported_locale(): void
    {
        $user = User::factory()->create();

        $this->actingAs($user)
            ->patch(route('preferences.locale.update'), ['locale' => 'pt-PT'])
            ->assertRedirect();

        $this->assertDatabaseHas('user_preferences', [
            'user_id' => $user->id,
            'locale' => 'pt-PT',
        ]);
    }

    public function test_user_cannot_save_an_unsupported_locale(): void
    {
        $user = User::factory()->create();

        $this->actingAs($user)
            ->from(route('preferences.edit'))
            ->patch(route('preferences.locale.update'), ['locale' => 'en-GB'])
            ->assertSessionHasErrors('locale');

        $this->assertNull($user->fresh()->preferences->locale);
    }
}
