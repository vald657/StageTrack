<?php

return [
    'greeting' => 'Bonjour :name,',
    'salutation' => "L'équipe StageTrack",
    'open' => 'Ouvrir StageTrack',

    'login_code' => [
        'subject' => 'Votre code de connexion StageTrack : :code',
        'body' => 'Voici votre code de connexion à usage unique :',
        'expire' => 'Il expire dans :minutes minutes et ne fonctionne qu\'une fois.',
        'warning' => "Si vous n'essayez pas de vous connecter, quelqu'un connaît votre mot de passe : changez-le dès maintenant. Ne communiquez jamais ce code.",
    ],

    'password_reset' => [
        'subject' => 'Réinitialisation de votre mot de passe',
        'body' => 'Vous avez demandé à réinitialiser le mot de passe de votre compte StageTrack.',
        'action' => 'Choisir un nouveau mot de passe',
        'expire' => 'Ce lien expire dans :minutes minutes.',
        'ignore' => "Si vous n'êtes pas à l'origine de cette demande, ignorez ce message : votre mot de passe ne change pas.",
    ],

    'account_validated' => ['subject' => 'Votre compte entreprise est validé', 'body' => 'Vous pouvez désormais publier des offres de stage sur StageTrack.'],
    'account_suspended' => ['subject' => 'Votre compte a été suspendu', 'body' => 'Votre compte a été suspendu par un administrateur. Motif : :motif'],
    'offer_approved' => ['subject' => 'Offre publiée : :offre', 'body' => 'Votre offre « :offre » a été validée et est maintenant visible par les étudiants.'],
    'offer_rejected' => ['subject' => 'Offre refusée : :offre', 'body' => 'Votre offre « :offre » a été refusée. Motif : :motif'],
    'new_application' => ['subject' => 'Nouvelle candidature pour :offre', 'body' => ':etudiant a postulé à votre offre « :offre ».'],
    'application_status' => ['subject' => 'Candidature mise à jour : :offre', 'body' => 'Votre candidature à « :offre » est passée au statut : :statut.'],
    'interview_proposed' => ['subject' => "Proposition d'entretien : :offre", 'body' => ':entreprise vous propose un entretien pour « :offre ». Choisissez un créneau parmi ceux proposés.'],
    'interview_confirmed' => ['subject' => 'Entretien confirmé : :offre', 'body' => "L'entretien pour « :offre » est confirmé le :date."],
    'interview_cancelled' => ['subject' => 'Entretien annulé : :offre', 'body' => "L'entretien pour « :offre » a été annulé."],
    'weekly_report_submitted' => ['subject' => 'Rapport de la semaine :semaine reçu', 'body' => ':etudiant a soumis son rapport de la semaine :semaine.'],
    'weekly_report_reviewed' => ['subject' => 'Rapport de la semaine :semaine : :statut', 'body' => "Votre rapport de la semaine :semaine a été examiné : :statut. Commentaire : :commentaire"],
    'internship_started' => ['subject' => 'Votre stage chez :entreprise est créé', 'body' => 'Félicitations ! Votre stage « :offre » débute le :debut. Pensez à soumettre un rapport chaque semaine.'],
    'certificate_issued' => ['subject' => 'Votre attestation de stage est disponible', 'body' => "Votre attestation pour le stage chez :entreprise (référence :reference) est prête à être téléchargée."],
    'certificate_revoked' => ['subject' => 'Attestation révoquée', 'body' => "L'attestation :reference a été révoquée. Motif : :motif"],
    'saved_search_match' => ['subject' => 'Nouvelle offre pour « :recherche »', 'body' => 'Une nouvelle offre correspond à votre recherche « :recherche » : :offre (:ville).'],
    'weekly_report_reminder' => ['subject' => 'Rapport hebdomadaire en retard', 'body' => 'Il vous manque :manquants rapport(s) hebdomadaire(s) pour votre stage chez :entreprise.'],
    'application_pending_reminder' => ['subject' => 'Candidatures en attente de réponse', 'body' => ':nombre candidature(s) attendent votre réponse depuis plus de :jours jours.'],
    'flag_resolved' => ['subject' => 'Votre signalement a été traité', 'body' => 'Votre signalement « :motif » a été traité : :statut.'],
];
