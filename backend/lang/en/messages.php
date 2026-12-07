<?php

return [
    'auth' => [
        'registered' => 'Account created successfully.',
        'registered_company' => 'Account created. It will be active once approved by an administrator.',
        'invalid_credentials' => 'Incorrect email or password.',
        'suspended' => 'This account is suspended.',
        'forbidden_role' => 'Your role does not allow access to this resource.',
        'logged_out' => 'Logged out successfully.',
    ],
    'company' => [
        'not_validated' => 'Your company account must be approved by an administrator first.',
    ],
    'offer' => [
        'submitted' => 'Offer sent for moderation.',
        'not_editable' => 'This offer can no longer be edited.',
        'not_open' => 'This offer is not accepting applications.',
        'closed' => 'Offer closed.',
        'deleted' => 'Offer deleted.',
        'only_drafts_deleted' => 'Only drafts and rejected offers can be deleted.',
        'moderated' => 'Moderation decision saved.',
        'not_pending' => 'This offer is not awaiting moderation.',
    ],
    'application' => [
        'already_applied' => 'You have already applied to this offer.',
        'invalid_transition' => 'Cannot move from ":from" to ":to".',
        'withdrawn' => 'Application withdrawn.',
        'cannot_withdraw' => 'This application can no longer be withdrawn.',
        'profile_incomplete' => 'Please fill in your field of study and level before applying.',
        'statuts' => [
            'recue' => 'received', 'preselectionnee' => 'shortlisted', 'entretien' => 'interview',
            'acceptee' => 'accepted', 'refusee' => 'rejected', 'retiree' => 'withdrawn',
        ],
    ],
    'interview' => [
        'slot_chosen' => 'Slot confirmed.',
        'not_proposed' => 'This interview is not awaiting a slot choice.',
        'not_confirmed' => 'The interview is not confirmed yet.',
        'invalid_application' => 'Cannot propose an interview for this application.',
    ],
    'internship' => [
        'already_completed' => 'This internship is already completed.',
        'not_completed' => 'This internship is not completed yet.',
        'evaluation_required' => 'Please fill in the intern evaluation before confirming the end of the internship.',
        'completed' => 'Internship completed, certificate issued.',
        'review_exists' => 'You have already reviewed this company.',
    ],
    'report' => [
        'already_exists' => 'A report already exists for week :semaine.',
        'not_editable' => 'Only a report marked "to correct" can be edited.',
        'internship_closed' => 'This internship no longer accepts reports.',
        'future_week' => 'Week :semaine has not started yet.',
        'statuts' => ['soumis' => 'submitted', 'valide' => 'approved', 'a_corriger' => 'to correct'],
    ],
    'certificate' => [
        'valid' => 'Authentic and valid certificate.',
        'invalid' => 'Certificate not found or invalid signature.',
        'revoked' => 'This certificate has been revoked.',
        'already_revoked' => 'Certificate already revoked.',
    ],
    'flag' => [
        'created' => 'Report sent. Thank you, an administrator will review it.',
        'statuts' => ['ouvert' => 'open', 'fonde' => 'upheld', 'rejete' => 'dismissed'],
    ],
    'user' => [
        'status_updated' => 'Account status updated.',
        'cannot_change_self' => 'You cannot change your own status.',
    ],
    'ics' => [
        'summary' => 'Interview: :offre — :entreprise',
        'mode' => 'Mode: :mode',
    ],
    'pdf' => [
        'certificate_title' => 'INTERNSHIP CERTIFICATE',
        'journal_title' => 'Internship journal',
    ],
    'criteres' => [
        'competences_techniques' => 'Technical skills',
        'autonomie' => 'Autonomy',
        'travail_en_equipe' => 'Teamwork',
        'communication' => 'Communication',
        'ponctualite' => 'Punctuality',
        'esprit_initiative' => 'Initiative',
    ],
    'deleted' => 'Deleted.',
    'saved' => 'Saved.',
];
