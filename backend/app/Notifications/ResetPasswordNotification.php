<?php

namespace App\Notifications;

use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Notification;

/**
 * Lien de réinitialisation du mot de passe, envoyé uniquement par e-mail
 * (jamais stocké dans la cloche : le lien donne accès au compte).
 * Il ouvre la page /reinitialiser de l'interface React.
 */
class ResetPasswordNotification extends Notification
{
    public function __construct(public string $token) {}

    public function via(object $notifiable): array
    {
        // Comptes de démonstration (.test) : aucune boîte réelle.
        return str_ends_with(strtolower((string) $notifiable->email), '.test') ? [] : ['mail'];
    }

    public function toMail(object $notifiable): MailMessage
    {
        $url = rtrim(config('stagetrack.frontend_url'), '/').'/reinitialiser?'.http_build_query([
            'token' => $this->token,
            'email' => $notifiable->email,
        ]);
        $minutes = config('auth.passwords.'.config('auth.defaults.passwords').'.expire');

        return (new MailMessage)
            ->subject(__('notifications.password_reset.subject'))
            ->greeting(__('notifications.greeting', ['name' => $notifiable->name]))
            ->line(__('notifications.password_reset.body'))
            ->action(__('notifications.password_reset.action'), $url)
            ->line(__('notifications.password_reset.expire', ['minutes' => $minutes]))
            ->line(__('notifications.password_reset.ignore'))
            ->salutation(__('notifications.salutation'));
    }
}
