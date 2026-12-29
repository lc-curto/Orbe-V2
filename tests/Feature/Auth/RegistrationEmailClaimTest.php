<?php

namespace Tests\Feature\Auth;

use App\Models\EmailChangeConfirmation;
use App\Models\User;
use App\Models\UserEmailAddress;
use Illuminate\Database\Events\QueryExecuted;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;
use Tests\TestCase;

class RegistrationEmailClaimTest extends TestCase
{
    use RefreshDatabase;

    public function test_registration_normalizes_and_reserves_the_email_address(): void
    {
        $this->post(route('register.store'), [
            'name' => 'Email Claim User',
            'email' => '  New.User@Example.com ',
            'password' => 'password',
            'password_confirmation' => 'password',
        ])->assertRedirect();

        $user = User::query()->where('email', 'new.user@example.com')->firstOrFail();

        $this->assertDatabaseHas('user_email_addresses', [
            'user_id' => $user->id,
            'normalized_email' => 'new.user@example.com',
            'type' => 'primary',
        ]);
    }

    public function test_registration_releases_an_expired_pending_email_reservation(): void
    {
        $owner = User::factory()->create(['email' => 'owner@example.com']);
        $pending = $owner->emailAddresses()->create([
            'normalized_email' => 'expired@example.com',
            'type' => UserEmailAddress::TYPE_PENDING,
        ]);

        EmailChangeConfirmation::query()->create([
            'user_id' => $owner->id,
            'normalized_new_email' => 'expired@example.com',
            'token_hash' => hash('sha256', 'expired-registration-token'),
            'expires_at' => now()->subMinute(),
        ]);

        $this->post(route('register.store'), [
            'name' => 'New Claim Owner',
            'email' => 'expired@example.com',
            'password' => 'password',
            'password_confirmation' => 'password',
        ])->assertRedirect();

        $this->assertDatabaseMissing('user_email_addresses', [
            'id' => $pending->id,
        ]);
        $newUser = User::query()->where('email', 'expired@example.com')->firstOrFail();
        $this->assertDatabaseHas('user_email_addresses', [
            'user_id' => $newUser->id,
            'normalized_email' => 'expired@example.com',
            'type' => UserEmailAddress::TYPE_PRIMARY,
        ]);
    }

    public function test_registration_converts_a_racing_email_claim_into_validation_error(): void
    {
        $competitor = User::factory()->create(['email' => 'competitor@example.com']);
        $claimInjected = false;

        DB::listen(function (QueryExecuted $query) use ($competitor, &$claimInjected): void {
            $sql = strtolower($query->sql);

            if (
                ! $claimInjected
                && str_contains($sql, 'user_email_addresses')
                && str_contains($sql, 'count')
            ) {
                $claimInjected = true;

                DB::table('user_email_addresses')->insert([
                    'user_id' => $competitor->id,
                    'normalized_email' => 'race@example.com',
                    'type' => 'pending',
                    'created_at' => now(),
                    'updated_at' => now(),
                ]);
            }
        });

        $this->from(route('register'))
            ->post(route('register.store'), [
                'name' => 'Race Condition User',
                'email' => 'race@example.com',
                'password' => 'password',
                'password_confirmation' => 'password',
            ])
            ->assertSessionHasErrors('email');

        $this->assertTrue($claimInjected);
        $this->assertDatabaseMissing('users', ['email' => 'race@example.com']);
        $this->assertDatabaseHas('user_email_addresses', [
            'user_id' => $competitor->id,
            'normalized_email' => 'race@example.com',
            'type' => 'pending',
        ]);
    }

    public function test_registration_rejects_an_email_reserved_as_pending(): void
    {
        $owner = User::factory()->create(['email' => 'owner@example.com']);

        DB::table('user_email_addresses')->insert([
            'user_id' => $owner->id,
            'normalized_email' => 'reserved@example.com',
            'type' => 'pending',
            'created_at' => now(),
            'updated_at' => now(),
        ]);

        EmailChangeConfirmation::query()->create([
            'user_id' => $owner->id,
            'normalized_new_email' => 'reserved@example.com',
            'token_hash' => hash('sha256', 'active-registration-token'),
            'expires_at' => now()->addHour(),
        ]);

        $this->from(route('register'))
            ->post(route('register.store'), [
                'name' => 'Another User',
                'email' => ' RESERVED@example.com ',
                'password' => 'password',
                'password_confirmation' => 'password',
            ])
            ->assertSessionHasErrors('email');

        $this->assertDatabaseMissing('users', ['email' => 'reserved@example.com']);
    }
}
