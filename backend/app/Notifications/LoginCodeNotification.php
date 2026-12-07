<?php

namespace App\Notifications;

use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Notification;

/** Code de connexion à usage unique (double authentification), envoyé uniquement par e-mail. */
class LoginCodeNotification extends Notification
{
    public function __construct(public string $code) {}

    public function via(object $notifiable): array
    {
        return ['mail'];
    }

    public function toMail(object $notifiable): MailMessage
    {
        return (new MailMessage)
            ->subject(__('notifications.login_code.subject', ['code' => $this->code]))
            ->greeting(__('notifications.greeting', ['name' => $notifiable->name]))
            ->line(__('notifications.login_code.body'))
            ->line('# '.$this->code)
            ->line(__('notifications.login_code.expire', ['minutes' => config('stagetrack.two_factor.ttl_minutes')]))
            ->line(__('notifications.login_code.warning'))
            ->salutation(__('notifications.salutation'));
    }
}
