<?php

namespace App\Notifications;

use Illuminate\Bus\Queueable;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Notification;

class ConfirmEmailChange extends Notification
{
    use Queueable;

    public function __construct(
        public readonly string $token,
    ) {}

    /** @return array<int, string> */
    public function via(object $notifiable): array
    {
        return ['mail'];
    }

    public function toMail(object $notifiable): MailMessage
    {
        $url = route('email-change.confirm.show', ['token' => $this->token]);

        return (new MailMessage)
            ->subject(__('Confirm your new Orbe email address'))
            ->greeting(__('Confirm your email address'))
            ->line(__('A request was made to change the email address associated with your Orbe account.'))
            ->action(__('Review email change'), $url)
            ->line(__('The link expires in 24 hours. If you did not request this change, you can ignore this message.'));
    }
}
