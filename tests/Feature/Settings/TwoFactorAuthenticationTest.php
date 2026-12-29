<?php

namespace Tests\Feature\Settings;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Fortify\Fortify;
use PragmaRX\Google2FA\Google2FA;
use Tests\TestCase;

class TwoFactorAuthenticationTest extends TestCase
{
    use RefreshDatabase;

    private function authenticatedUser(): User
    {
        $user = User::factory()->create();

        $this->actingAs($user)->withSession([
            'auth.password_confirmed_at' => time(),
        ]);

        return $user;
    }

    private function enableTwoFactor(User $user): void
    {
        $this->actingAs($user)->withSession([
            'auth.password_confirmed_at' => time(),
        ])->post(route('two-factor.enable'))
            ->assertSessionHasNoErrors();
    }

    public function test_two_factor_enable_requires_password_confirmation(): void
    {
        $user = User::factory()->create();

        $this->actingAs($user)
            ->post(route('two-factor.enable'))
            ->assertRedirect(route('password.confirm'));

        $this->assertNull($user->fresh()->two_factor_secret);
    }

    public function test_two_factor_setup_generates_secret_and_recovery_codes_but_is_not_active_before_confirmation(): void
    {
        $user = $this->authenticatedUser();

        $this->post(route('two-factor.enable'))
            ->assertSessionHasNoErrors();

        $user->refresh();

        $this->assertNotNull($user->two_factor_secret);
        $this->assertNotNull($user->two_factor_recovery_codes);
        $this->assertNull($user->two_factor_confirmed_at);
        $this->assertFalse($user->hasEnabledTwoFactorAuthentication());

        $this->get(route('two-factor.qr-code'))
            ->assertOk()
            ->assertJsonStructure(['svg', 'url']);

        $this->get(route('two-factor.secret-key'))
            ->assertOk()
            ->assertJsonStructure(['secretKey']);
    }

    public function test_two_factor_confirmation_rejects_an_invalid_code(): void
    {
        $user = $this->authenticatedUser();
        $this->enableTwoFactor($user);

        $this->post(route('two-factor.confirm'), [
            'code' => 'not-a-valid-code',
        ])->assertSessionHasErrors('code', null, 'confirmTwoFactorAuthentication');

        $this->assertNull($user->fresh()->two_factor_confirmed_at);
        $this->assertFalse($user->fresh()->hasEnabledTwoFactorAuthentication());
    }

    public function test_two_factor_confirmation_activates_authentication_after_a_valid_totp_code(): void
    {
        $user = $this->authenticatedUser();
        $this->enableTwoFactor($user);

        $secret = Fortify::currentEncrypter()->decrypt($user->fresh()->two_factor_secret);
        $code = app(Google2FA::class)->getCurrentOtp($secret);

        $this->post(route('two-factor.confirm'), [
            'code' => $code,
        ])->assertSessionHasNoErrors();

        $user->refresh();

        $this->assertNotNull($user->two_factor_confirmed_at);
        $this->assertTrue($user->hasEnabledTwoFactorAuthentication());
    }

    public function test_two_factor_disable_requires_password_confirmation(): void
    {
        $user = User::factory()->withTwoFactor()->create();

        $this->actingAs($user)
            ->delete(route('two-factor.disable'))
            ->assertRedirect(route('password.confirm'));

        $this->assertNotNull($user->fresh()->two_factor_secret);
    }

    public function test_two_factor_can_be_disabled_after_password_confirmation(): void
    {
        $user = User::factory()->withTwoFactor()->create();

        $this->actingAs($user)->withSession([
            'auth.password_confirmed_at' => time(),
        ])->delete(route('two-factor.disable'))
            ->assertSessionHasNoErrors();

        $user->refresh();

        $this->assertNull($user->two_factor_secret);
        $this->assertNull($user->two_factor_recovery_codes);
        $this->assertNull($user->two_factor_confirmed_at);
        $this->assertFalse($user->hasEnabledTwoFactorAuthentication());
    }

    public function test_recovery_codes_can_be_viewed_only_after_password_confirmation(): void
    {
        $user = User::factory()->withTwoFactor()->create();

        $this->actingAs($user)
            ->get(route('two-factor.recovery-codes'))
            ->assertRedirect(route('password.confirm'));

        $this->actingAs($user)->withSession([
            'auth.password_confirmed_at' => time(),
        ])->get(route('two-factor.recovery-codes'))
            ->assertOk()
            ->assertJsonCount(1);
    }

    public function test_recovery_codes_can_be_regenerated_and_old_codes_are_replaced(): void
    {
        $user = User::factory()->withTwoFactor()->create();
        $oldCodes = json_decode(
            Fortify::currentEncrypter()->decrypt($user->two_factor_recovery_codes),
            true,
        );

        $this->actingAs($user)->withSession([
            'auth.password_confirmed_at' => time(),
        ])->post(route('two-factor.regenerate-recovery-codes'))
            ->assertSessionHas('status', Fortify::RECOVERY_CODES_GENERATED);

        $newCodes = json_decode(
            Fortify::currentEncrypter()->decrypt($user->fresh()->two_factor_recovery_codes),
            true,
        );

        $this->assertCount(8, $newCodes);
        $this->assertNotSame($oldCodes, $newCodes);
    }
}
