<?php

namespace Tests\\Feature\\Settings;

use App\\Models\\User;
use Illuminate\\Foundation\\Testing\\RefreshDatabase;
use Tests\\TestCase;

class ProfileUpdateTest extends TestCase
{
    use RefreshDatabase;

    public function test_profile_page_is_displayed(): void
    {
        $user = User::factory()->create();

        $this->actingAs($user)
            ->get(route('profile.edit'))
            ->assertOk();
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
