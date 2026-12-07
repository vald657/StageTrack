<?php

return [
    'auth' => [
        'registered' => 'Compte créé avec succès.',
        'registered_company' => 'Compte créé. Il sera actif après validation par un administrateur.',
        'invalid_credentials' => 'Email ou mot de passe incorrect.',
        'suspended' => 'Ce compte est suspendu.',
        'forbidden_role' => "Votre rôle ne permet pas d'accéder à cette ressource.",
        'logged_out' => 'Déconnexion réussie.',
    ],
    'company' => [
        'not_validated' => "Votre compte entreprise doit être validé par un administrateur avant cette action.",
    ],
    'offer' => [
        'submitted' => 'Offre envoyée en modération.',
        'not_editable' => 'Cette offre ne peut plus être modifiée.',
        'not_open' => "Cette offre n'accepte pas de candidatures.",
        'closed' => 'Offre clôturée.',
        'deleted' => 'Offre supprimée.',
        'only_drafts_deleted' => 'Seuls les brouillons et offres refusées peuvent être supprimés.',
        'moderated' => 'Décision de modération enregistrée.',
        'not_pending' => "Cette offre n'est pas en attente de modération.",
    ],
    'application' => [
        'already_applied' => 'Vous avez déjà postulé à cette offre.',
        'invalid_transition' => 'Passage de « :from » à « :to » impossible.',
        'withdrawn' => 'Candidature retirée.',
        'cannot_withdraw' => 'Cette candidature ne peut plus être retirée.',
        'profile_incomplete' => 'Complétez votre filière et votre niveau avant de postuler.',
        'statuts' => [
            'recue' => 'reçue', 'preselectionnee' => 'présélectionnée', 'entretien' => 'entretien',
            'acceptee' => 'acceptée', 'refusee' => 'refusée', 'retiree' => 'retirée',
        ],
    ],
    'interview' => [
        'slot_chosen' => 'Créneau confirmé.',
        'not_proposed' => "Cet entretien n'attend pas de choix de créneau.",
        'not_confirmed' => "L'entretien n'est pas encore confirmé.",
        'invalid_application' => 'Impossible de proposer un entretien pour cette candidature.',
    ],
    'internship' => [
        'already_completed' => 'Ce stage est déjà terminé.',
        'not_completed' => "Ce stage n'est pas encore terminé.",
        'evaluation_required' => "Remplissez l'évaluation du stagiaire avant de confirmer la fin du stage.",
        'completed' => 'Fin de stage confirmée, attestation émise.',
        'review_exists' => 'Vous avez déjà évalué cette entreprise.',
    ],
    'report' => [
        'already_exists' => 'Un rapport existe déjà pour la semaine :semaine.',
        'not_editable' => 'Seul un rapport « à corriger » peut être modifié.',
        'internship_closed' => "Ce stage n'accepte plus de rapports.",
        'future_week' => 'La semaine :semaine n\'a pas encore commencé.',
        'statuts' => ['soumis' => 'soumis', 'valide' => 'validé', 'a_corriger' => 'à corriger'],
    ],
    'certificate' => [
        'valid' => 'Attestation authentique et valide.',
        'invalid' => 'Attestation introuvable ou signature invalide.',
        'revoked' => 'Cette attestation a été révoquée.',
        'already_revoked' => 'Attestation déjà révoquée.',
    ],
    'flag' => [
        'created' => 'Signalement envoyé. Merci, un administrateur va l\'examiner.',
        'statuts' => ['ouvert' => 'ouvert', 'fonde' => 'fondé', 'rejete' => 'rejeté'],
    ],
    'user' => [
        'status_updated' => 'Statut du compte mis à jour.',
        'cannot_change_self' => 'Vous ne pouvez pas modifier votre propre statut.',
    ],
    'ics' => [
        'summary' => 'Entretien : :offre — :entreprise',
        'mode' => 'Mode : :mode',
    ],
    'pdf' => [
        'certificate_title' => 'ATTESTATION DE STAGE',
        'journal_title' => 'Journal de stage',
    ],
    'criteres' => [
        'competences_techniques' => 'Compétences techniques',
        'autonomie' => 'Autonomie',
        'travail_en_equipe' => 'Travail en équipe',
        'communication' => 'Communication',
        'ponctualite' => 'Ponctualité',
        'esprit_initiative' => 'Esprit d\'initiative',
    ],
    'deleted' => 'Supprimé.',
    'saved' => 'Enregistré.',
];
