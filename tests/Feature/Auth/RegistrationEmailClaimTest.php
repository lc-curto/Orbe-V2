<?php

namespace Tests\Feature\Auth;

use App\Models\User;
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

    public function test_registration_rejects_an_email_reserved_as_pending(): void
    {
        $owner = User::factory()->create(['email' => 'reserved@example.com']);

        // The primary claim already owns this address. Change its type to
        // pending to model an address reserved by an unconfirmed request.
        DB::table('user_email_addresses')->where('user_id', $owner->id)->update([
            'type' => 'pending',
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
