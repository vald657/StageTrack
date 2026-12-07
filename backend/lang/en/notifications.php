<?php

return [
    'greeting' => 'Hello :name,',
    'salutation' => 'The StageTrack team',
    'open' => 'Open StageTrack',

    'login_code' => [
        'subject' => 'Your StageTrack sign-in code: :code',
        'body' => 'Here is your one-time sign-in code:',
        'expire' => 'It expires in :minutes minutes and works only once.',
        'warning' => 'If you are not trying to sign in, someone knows your password: change it now. Never share this code.',
    ],

    'password_reset' => [
        'subject' => 'Reset your password',
        'body' => 'You asked to reset the password of your StageTrack account.',
        'action' => 'Choose a new password',
        'expire' => 'This link expires in :minutes minutes.',
        'ignore' => 'If you did not make this request, ignore this message: your password stays the same.',
    ],

    'account_validated' => ['subject' => 'Your company account has been approved', 'body' => 'You can now publish internship offers on StageTrack.'],
    'account_suspended' => ['subject' => 'Your account has been suspended', 'body' => 'Your account has been suspended by an administrator. Reason: :motif'],
    'offer_approved' => ['subject' => 'Offer published: :offre', 'body' => 'Your offer ":offre" has been approved and is now visible to students.'],
    'offer_rejected' => ['subject' => 'Offer rejected: :offre', 'body' => 'Your offer ":offre" was rejected. Reason: :motif'],
    'new_application' => ['subject' => 'New application for :offre', 'body' => ':etudiant applied to your offer ":offre".'],
    'application_status' => ['subject' => 'Application updated: :offre', 'body' => 'Your application to ":offre" is now: :statut.'],
    'interview_proposed' => ['subject' => 'Interview proposal: :offre', 'body' => ':entreprise invites you to an interview for ":offre". Please pick one of the proposed slots.'],
    'interview_confirmed' => ['subject' => 'Interview confirmed: :offre', 'body' => 'The interview for ":offre" is confirmed on :date.'],
    'interview_cancelled' => ['subject' => 'Interview cancelled: :offre', 'body' => 'The interview for ":offre" has been cancelled.'],
    'weekly_report_submitted' => ['subject' => 'Week :semaine report received', 'body' => ':etudiant submitted the report for week :semaine.'],
    'weekly_report_reviewed' => ['subject' => 'Week :semaine report: :statut', 'body' => 'Your week :semaine report has been reviewed: :statut. Comment: :commentaire'],
    'internship_started' => ['subject' => 'Your internship at :entreprise is set up', 'body' => 'Congratulations! Your internship ":offre" starts on :debut. Remember to submit a report every week.'],
    'certificate_issued' => ['subject' => 'Your internship certificate is available', 'body' => 'Your certificate for the internship at :entreprise (reference :reference) is ready to download.'],
    'certificate_revoked' => ['subject' => 'Certificate revoked', 'body' => 'Certificate :reference has been revoked. Reason: :motif'],
    'saved_search_match' => ['subject' => 'New offer for ":recherche"', 'body' => 'A new offer matches your saved search ":recherche": :offre (:ville).'],
    'weekly_report_reminder' => ['subject' => 'Weekly report overdue', 'body' => 'You are missing :manquants weekly report(s) for your internship at :entreprise.'],
    'application_pending_reminder' => ['subject' => 'Applications awaiting your answer', 'body' => ':nombre application(s) have been waiting for more than :jours days.'],
    'flag_resolved' => ['subject' => 'Your report has been handled', 'body' => 'Your report ":motif" has been handled: :statut.'],
];
