<?php

namespace Tests\Feature\Settings;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class ProfileUpdateTest extends TestCase
{
    use RefreshDatabase;

    public function test_profile_page_is_displayed(): void
    {
        $user = User::factory()->create();

        $this->actingAs($user)
            ->get(route('profile.edit'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('settings/profile')
                ->where('mustVerifyEmail', true)
                ->where('pendingEmail', null));
    }

    public function test_profile_page_requires_authentication(): void
    {
        $this->get(route('profile.edit'))
            ->assertRedirect(route('login'));
    }

    public function test_profile_name_is_required(): void
    {
        $user = User::factory()->create();

        $this->actingAs($user)
            ->from(route('profile.edit'))
            ->patch(route('profile.update'), ['name' => ''])
            ->assertSessionHasErrors('name')
            ->assertRedirect(route('profile.edit'));

        $this->assertSame($user->name, $user->fresh()->name);
    }

    public function test_profile_name_cannot_exceed_255_characters(): void
    {
        $user = User::factory()->create();

        $this->actingAs($user)
            ->from(route('profile.edit'))
            ->patch(route('profile.update'), ['name' => str_repeat('a', 256)])
            ->assertSessionHasErrors('name')
            ->assertRedirect(route('profile.edit'));

        $this->assertSame($user->name, $user->fresh()->name);
    }

    public function test_profile_name_can_be_updated_without_changing_the_email_address(): void
    {
        $user = User::factory()->create([
            'email' => 'current@example.com',
        ]);
        $verifiedAt = $user->email_verified_at;

        $this->actingAs($user)
            ->patch(route('profile.update'), [
                'name' => 'Updated Name',
            ])
            ->assertSessionHasNoErrors()
            ->assertRedirect(route('profile.edit'));

        $user->refresh();

        $this->assertSame('Updated Name', $user->name);
        $this->assertSame('current@example.com', $user->email);
        $this->assertEquals($verifiedAt, $user->email_verified_at);
    }

    public function test_profile_update_ignores_attempts_to_change_the_email_address(): void
    {
        $user = User::factory()->create([
            'email' => 'current@example.com',
        ]);
        $verifiedAt = $user->email_verified_at;

        $this->actingAs($user)
            ->patch(route('profile.update'), [
                'name' => 'Updated Name',
                'email' => 'attacker-controlled@example.com',
            ])
            ->assertSessionHasNoErrors()
            ->assertRedirect(route('profile.edit'));

        $user->refresh();

        $this->assertSame('current@example.com', $user->email);
        $this->assertEquals($verifiedAt, $user->email_verified_at);
        $this->assertDatabaseMissing('user_email_addresses', [
            'normalized_email' => 'attacker-controlled@example.com',
        ]);
    }

    public function test_user_can_delete_their_account(): void
    {
        $user = User::factory()->create();

        $this->actingAs($user)
            ->delete(route('profile.destroy'), [
                'password' => 'password',
            ])
            ->assertSessionHasNoErrors()
            ->assertRedirect(route('home'));

        $this->assertGuest();
        $this->assertNull($user->fresh());
    }

    public function test_correct_password_must_be_provided_to_delete_account(): void
    {
        $user = User::factory()->create();

        $this->actingAs($user)
            ->from(route('profile.edit'))
            ->delete(route('profile.destroy'), [
                'password' => 'wrong-password',
            ])
            ->assertSessionHasErrors('password')
            ->assertRedirect(route('profile.edit'));

        $this->assertNotNull($user->fresh());
    }
}
