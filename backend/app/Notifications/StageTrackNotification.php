<?php

namespace App\Notifications;

use Illuminate\Bus\Queueable;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Notification;

/**
 * Notification unique de la plateforme : envoyée par e-mail et stockée en base
 * (cloche du frontend). Le texte vient de lang/{fr,en}/notifications.php,
 * dans la langue du destinataire (User::preferredLocale).
 *
 * @param string $key    clé de traduction, ex. "application_status"
 * @param array  $params remplacements (:offre, :statut, ...)
 * @param string|null $path chemin frontend à ouvrir, ex. "/candidatures/12"
 */
class StageTrackNotification extends Notification
{
    use Queueable;

    public function __construct(
        public string $key,
        public array $params = [],
        public ?string $path = null,
    ) {}

    public function via(object $notifiable): array
    {
        // Domaine réservé .test (comptes de démonstration) : aucune boîte réelle,
        // on évite un envoi voué à l'échec qui ferait échouer la requête.
        if (str_ends_with(strtolower((string) $notifiable->email), '.test')) {
            return ['database'];
        }

        return ['mail', 'database'];
    }

    public function toMail(object $notifiable): MailMessage
    {
        $mail = (new MailMessage)
            ->subject(__("notifications.{$this->key}.subject", $this->params))
            ->greeting(__('notifications.greeting', ['name' => $notifiable->name]))
            ->line(__("notifications.{$this->key}.body", $this->params));

        if ($this->path) {
            $mail->action(__('notifications.open'), rtrim(config('stagetrack.frontend_url'), '/').$this->path);
        }

        return $mail->salutation(__('notifications.salutation'));
    }

    public function toArray(object $notifiable): array
    {
        return [
            'key' => $this->key,
            'params' => $this->params,
            'path' => $this->path,
            // Texte figé dans la langue du destinataire au moment de l'envoi.
            'title' => __("notifications.{$this->key}.subject", $this->params),
            'body' => __("notifications.{$this->key}.body", $this->params),
        ];
    }
}
