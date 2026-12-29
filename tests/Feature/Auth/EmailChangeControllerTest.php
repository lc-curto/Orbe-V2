<?php

namespace Tests\Feature\Auth;

use App\Models\EmailChangeConfirmation;
use App\Models\User;
use App\Models\UserEmailAddress;
use App\Notifications\ConfirmEmailChange;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Routing\Middleware\ThrottleRequests;
use Illuminate\Support\Facades\Notification;
use Tests\TestCase;

class EmailChangeControllerTest extends TestCase
{
    use RefreshDatabase;

    private function userWithPrimaryEmail(): User
    {
        $user = User::factory()->create(['email' => 'controller-current@example.com']);

        $user->emailAddresses()->create([
            'normalized_email' => 'controller-current@example.com',
            'type' => UserEmailAddress::TYPE_PRIMARY,
        ]);

        return $user;
    }

    public function test_email_change_request_requires_authentication(): void
    {
        $this->post(route('email-change.store'), [
            'email' => 'new@example.com',
        ])->assertRedirect(route('login'));
    }

    public function test_email_change_request_requires_password_confirmation_and_returns_to_profile(): void
    {
        Notification::fake();
        $user = $this->userWithPrimaryEmail();

        $this->actingAs($user)
            ->from(route('profile.edit'))
            ->post(route('email-change.store'), [
                'email' => 'new@example.com',
            ])
            ->assertRedirect(route('password.confirm'));

        $this->get(route('password.confirm'))->assertOk();

        $this->post(route('password.confirm.store'), [
            'password' => 'password',
        ])->assertRedirect(route('profile.edit'));

        $this->post(route('email-change.store'), [
            'email' => 'new@example.com',
        ])->assertRedirect(route('profile.edit'));

        $this->assertDatabaseHas('user_email_addresses', [
            'user_id' => $user->id,
            'normalized_email' => 'new@example.com',
            'type' => UserEmailAddress::TYPE_PENDING,
        ]);
        Notification::assertSentOnDemand(ConfirmEmailChange::class);
    }

    public function test_password_confirmation_rejects_an_incorrect_password(): void
    {
        $user = $this->userWithPrimaryEmail();

        $this->actingAs($user)
            ->from(route('profile.edit'))
            ->post(route('password.confirm.store'), [
                'password' => 'incorrect-password',
            ])
            ->assertRedirect(route('profile.edit'))
            ->assertSessionHasErrors('password');
    }

    public function test_email_change_cancellation_requires_authentication(): void
    {
        $this->delete(route('email-change.destroy'))
            ->assertRedirect(route('login'));
    }

    public function test_authenticated_user_can_cancel_email_change_request(): void
    {
        $user = $this->userWithPrimaryEmail();
        $token = 'http-cancellation-token';

        $pending = $user->emailAddresses()->create([
            'normalized_email' => 'pending-controller@example.com',
            'type' => UserEmailAddress::TYPE_PENDING,
        ]);

        $confirmation = EmailChangeConfirmation::query()->create([
            'user_id' => $user->id,
            'normalized_new_email' => 'pending-controller@example.com',
            'token_hash' => hash('sha256', $token),
            'expires_at' => now()->addHour(),
        ]);

        $this->actingAs($user)
            ->delete(route('email-change.destroy'))
            ->assertRedirect(route('profile.edit'))
            ->assertSessionHas('status', 'email-change-cancelled');

        $this->assertDatabaseMissing('user_email_addresses', ['id' => $pending->id]);
        $this->assertNotNull($confirmation->fresh()->cancelled_at);
    }

    public function test_request_rate_limiter_rejects_the_fourth_request_within_one_hour(): void
    {
        Notification::fake();
        $this->withoutMiddleware(ThrottleRequests::class);
        $user = $this->userWithPrimaryEmail();
        $this->actingAs($user)->withSession([
            'auth.password_confirmed_at' => now()->unix(),
        ]);

        foreach (['one@example.com', 'two@example.com', 'three@example.com'] as $email) {
            $this->from(route('profile.edit'))
                ->post(route('email-change.store'), ['email' => $email])
                ->assertRedirect(route('profile.edit'))
                ->assertSessionHasNoErrors();
        }

        $this->from(route('profile.edit'))
            ->post(route('email-change.store'), ['email' => 'four@example.com'])
            ->assertRedirect(route('profile.edit'))
            ->assertSessionHasErrors('email');
    }

    public function test_confirmation_rate_limiter_rejects_the_sixth_attempt_for_the_same_token(): void
    {
        $this->withoutMiddleware(ThrottleRequests::class);
        $token = 'rate-limited-confirmation-token';

        for ($attempt = 0; $attempt < 5; $attempt++) {
            $this->from(route('email-change.confirm.show', ['token' => $token]))
                ->post(route('email-change.confirm', ['token' => $token]))
                ->assertSessionHasErrors('token');
        }

        $this->from(route('email-change.confirm.show', ['token' => $token]))
            ->post(route('email-change.confirm', ['token' => $token]))
            ->assertSessionHasErrors('token');
    }

    public function test_route_throttle_limits_public_confirmation_posts(): void
    {
        $token = 'route-throttled-confirmation-token';

        for ($attempt = 0; $attempt < 5; $attempt++) {
            $this->from(route('email-change.confirm.show', ['token' => $token]))
                ->post(route('email-change.confirm', ['token' => $token]));
        }

        $this->from(route('email-change.confirm.show', ['token' => $token]))
            ->post(route('email-change.confirm', ['token' => $token]))
            ->assertStatus(429);
    }
}
