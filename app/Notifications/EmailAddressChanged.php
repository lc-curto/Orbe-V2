<?php

namespace App\Notifications;

use Illuminate\Bus\Queueable;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Notification;

class EmailAddressChanged extends Notification
{
    use Queueable;

    public function __construct(
        public readonly string $newEmail,
    ) {}

    /** @return array<int, string> */
    public function via(object $notifiable): array
    {
        return ['mail'];
    }

    public function toMail(object $notifiable): MailMessage
    {
        return (new MailMessage)
            ->subject(__('Your Orbe email address was changed'))
            ->greeting(__('Your email address was changed'))
            ->line(__('The email address on your Orbe account is now :email.', [
                'email' => $this->newEmail,
            ]))
            ->line(__('If you did not make this change, contact Orbe support immediately and secure your account.'));
    }
}
