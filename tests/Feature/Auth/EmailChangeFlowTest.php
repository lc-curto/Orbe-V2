<?php

namespace Tests\Feature\Auth;

use App\Models\EmailChangeConfirmation;
use App\Models\User;
use App\Models\UserEmailAddress;
use App\Notifications\ConfirmEmailChange;
use App\Services\EmailChangeService;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Notification;
use Illuminate\Validation\ValidationException;
use Tests\TestCase;

class EmailChangeFlowTest extends TestCase
{
    use RefreshDatabase;

    private function userWithPrimaryEmail(): User
    {
        $user = User::factory()->create(['email' => 'current@example.com']);

        $user->emailAddresses()->create([
            'normalized_email' => 'current@example.com',
            'type' => UserEmailAddress::TYPE_PRIMARY,
        ]);

        return $user;
    }

    public function test_request_reserves_the_new_email_and_sends_a_confirmation_notification(): void
    {
        Notification::fake();
        $user = $this->userWithPrimaryEmail();

        app(EmailChangeService::class)->request($user, ' New.Address@Example.com ');

        $this->assertDatabaseHas('user_email_addresses', [
            'user_id' => $user->id,
            'normalized_email' => 'new.address@example.com',
            'type' => UserEmailAddress::TYPE_PENDING,
        ]);
        $this->assertDatabaseHas('email_change_confirmations', [
            'user_id' => $user->id,
            'normalized_new_email' => 'new.address@example.com',
        ]);
        Notification::assertSentOnDemand(ConfirmEmailChange::class);
    }

    public function test_confirmation_atomically_promotes_pending_email_and_is_single_use(): void
    {
        $user = $this->userWithPrimaryEmail();
        $token = 'test-confirmation-token';

        $pending = $user->emailAddresses()->create([
            'normalized_email' => 'new.address@example.com',
            'type' => UserEmailAddress::TYPE_PENDING,
        ]);

        $confirmation = EmailChangeConfirmation::query()->create([
            'user_id' => $user->id,
            'normalized_new_email' => 'new.address@example.com',
            'token_hash' => hash('sha256', $token),
            'expires_at' => now()->addHour(),
        ]);

        $confirmed = app(EmailChangeService::class)->confirm($token);

        $this->assertSame('new.address@example.com', $confirmed->email);
        $this->assertNotNull($confirmed->email_verified_at);
        $this->assertDatabaseHas('user_email_addresses', [
            'id' => $pending->id,
            'type' => UserEmailAddress::TYPE_PRIMARY,
        ]);
        $this->assertDatabaseMissing('user_email_addresses', [
            'normalized_email' => 'current@example.com',
        ]);
        $this->assertNotNull($confirmation->fresh()->consumed_at);

        try {
            app(EmailChangeService::class)->confirm($token);
            $this->fail('A consumed confirmation token must not be reusable.');
        } catch (ValidationException) {
            $this->assertTrue(true);
        }
    }

    public function test_opening_confirmation_link_does_not_consume_the_token(): void
    {
        $user = $this->userWithPrimaryEmail();
        $token = 'get-safe-confirmation-token';

        $user->emailAddresses()->create([
            'normalized_email' => 'new.address@example.com',
            'type' => UserEmailAddress::TYPE_PENDING,
        ]);

        $confirmation = EmailChangeConfirmation::query()->create([
            'user_id' => $user->id,
            'normalized_new_email' => 'new.address@example.com',
            'token_hash' => hash('sha256', $token),
            'expires_at' => now()->addHour(),
        ]);

        $this->get(route('email-change.confirm.show', ['token' => $token]))
            ->assertOk();

        $this->assertNull($confirmation->fresh()->consumed_at);

        $this->post(route('email-change.confirm', ['token' => $token]))
            ->assertRedirect('/login');

        $this->assertNotNull($confirmation->fresh()->consumed_at);
    }

    public function test_expired_confirmation_token_is_rejected(): void
    {
        $user = $this->userWithPrimaryEmail();
        $token = 'expired-confirmation-token';

        $user->emailAddresses()->create([
            'normalized_email' => 'new.address@example.com',
            'type' => UserEmailAddress::TYPE_PENDING,
        ]);

        EmailChangeConfirmation::query()->create([
            'user_id' => $user->id,
            'normalized_new_email' => 'new.address@example.com',
            'token_hash' => hash('sha256', $token),
            'expires_at' => now()->subMinute(),
        ]);

        $this->expectException(ValidationException::class);
        app(EmailChangeService::class)->confirm($token);
    }

    public function test_cancellation_releases_the_pending_email_and_invalidates_the_token(): void
    {
        $user = $this->userWithPrimaryEmail();
        $token = 'cancelled-confirmation-token';

        $user->emailAddresses()->create([
            'normalized_email' => 'new.address@example.com',
            'type' => UserEmailAddress::TYPE_PENDING,
        ]);

        $confirmation = EmailChangeConfirmation::query()->create([
            'user_id' => $user->id,
            'normalized_new_email' => 'new.address@example.com',
            'token_hash' => hash('sha256', $token),
            'expires_at' => now()->addHour(),
        ]);

        app(EmailChangeService::class)->cancel($user);

        $this->assertDatabaseMissing('user_email_addresses', [
            'normalized_email' => 'new.address@example.com',
        ]);
        $this->assertNotNull($confirmation->fresh()->cancelled_at);

        $this->expectException(ValidationException::class);
        app(EmailChangeService::class)->confirm($token);
    }

    public function test_request_does_not_disclose_when_an_email_is_claimed_by_another_user(): void
    {
        $user = $this->userWithPrimaryEmail();
        $other = User::factory()->create(['email' => 'claimed@example.com']);
        $other->emailAddresses()->create([
            'normalized_email' => 'claimed@example.com',
            'type' => UserEmailAddress::TYPE_PENDING,
        ]);
        EmailChangeConfirmation::query()->create([
            'user_id' => $other->id,
            'normalized_new_email' => 'claimed@example.com',
            'token_hash' => hash('sha256', 'active-claimed-token'),
            'expires_at' => now()->addHour(),
        ]);

        app(EmailChangeService::class)->request($user, 'CLAIMED@example.com');

        $this->assertDatabaseMissing('user_email_addresses', [
            'user_id' => $user->id,
            'normalized_email' => 'claimed@example.com',
        ]);
        $this->assertDatabaseMissing('email_change_confirmations', [
            'user_id' => $user->id,
            'normalized_new_email' => 'claimed@example.com',
        ]);
    }
}
