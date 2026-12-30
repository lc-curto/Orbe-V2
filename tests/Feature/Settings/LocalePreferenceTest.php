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
        $this->withHeader('Accept-Language', 'it-IT,it;q=0.9')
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
            ->patch(route('preferences.locale.update'), ['locale' => 'en-GB'])
            ->assertRedirect();

        $this->assertDatabaseHas('user_preferences', [
            'user_id' => $user->id,
            'locale' => 'en-GB',
        ]);
    }

    public function test_user_cannot_save_an_unsupported_locale(): void
    {
        $user = User::factory()->create();

        $this->actingAs($user)
            ->from(route('preferences.edit'))
            ->patch(route('preferences.locale.update'), ['locale' => 'it-IT'])
            ->assertSessionHasErrors('locale');

        $this->assertNull($user->fresh()->preferences->locale);
    }

    public function test_all_approved_locales_are_available_and_have_matching_ui_keys(): void
    {
        $locales = config('locales.supported');

        $this->assertSame([
            'pt-PT',
            'pt-BR',
            'en-GB',
            'es-ES',
            'fr-FR',
        ], array_keys($locales));

        $referenceKeys = null;

        foreach (array_keys($locales) as $locale) {
            $catalogue = app('translator')->get('ui', [], str_replace('-', '_', $locale));
            $keys = $this->flattenTranslationKeys($catalogue);

            if ($referenceKeys === null) {
                $referenceKeys = $keys;

                continue;
            }

            $this->assertSame($referenceKeys, $keys, "Translation keys differ for {$locale}.");
        }
    }

    /**
     * @param  array<string, mixed>  $catalogue
     * @return list<string>
     */
    private function flattenTranslationKeys(array $catalogue, string $prefix = ''): array
    {
        $keys = [];

        foreach ($catalogue as $key => $value) {
            $fullKey = $prefix === '' ? (string) $key : "{$prefix}.{$key}";

            if (is_array($value)) {
                $keys = [...$keys, ...$this->flattenTranslationKeys($value, $fullKey)];
            } else {
                $keys[] = $fullKey;
            }
        }

        sort($keys);

        return $keys;
    }
}
