/** Libellés FR/EN et couleurs des statuts renvoyés par l'API. */
export const STATUS = {
  // Candidatures
  recue: ['Reçue', 'Received', 'blue'],
  preselectionnee: ['Présélectionnée', 'Shortlisted', 'violet'],
  entretien: ['Entretien', 'Interview', 'amber'],
  acceptee: ['Acceptée', 'Accepted', 'green'],
  refusee: ['Refusée', 'Rejected', 'red'],
  retiree: ['Retirée', 'Withdrawn', 'gray'],
  // Offres
  brouillon: ['Brouillon', 'Draft', 'gray'],
  en_attente: ['En modération', 'Under review', 'amber'],
  publiee: ['Publiée', 'Published', 'green'],
  cloturee: ['Clôturée', 'Closed', 'gray'],
  // Stages
  en_cours: ['En cours', 'Ongoing', 'blue'],
  termine: ['Terminé', 'Completed', 'green'],
  annule: ['Annulé', 'Cancelled', 'gray'],
  // Rapports
  soumis: ['À valider', 'To review', 'amber'],
  valide: ['Validé', 'Approved', 'green'],
  a_corriger: ['À corriger', 'To correct', 'red'],
  // Entretiens
  propose: ['Créneau à choisir', 'Pick a slot', 'amber'],
  confirme: ['Confirmé', 'Confirmed', 'green'],
  // Signalements
  ouvert: ['Ouvert', 'Open', 'amber'],
  fonde: ['Fondé', 'Upheld', 'red'],
  rejete: ['Rejeté', 'Dismissed', 'gray'],
  // Comptes
  active: ['Actif', 'Active', 'green'],
  pending: ['En attente', 'Pending', 'amber'],
  suspended: ['Suspendu', 'Suspended', 'red'],
}

export const MODES = {
  presentiel: ['Présentiel', 'On-site'],
  hybride: ['Hybride', 'Hybrid'],
  teletravail: ['Télétravail', 'Remote'],
  visio: ['Visio', 'Video call'],
  telephone: ['Téléphone', 'Phone'],
}

export const ROLES = {
  student: ['Étudiant', 'Student'],
  company: ['Entreprise', 'Company'],
  admin: ['Administrateur', 'Administrator'],
}

export const CRITERIA = {
  competences_techniques: ['Compétences techniques', 'Technical skills'],
  autonomie: ['Autonomie', 'Autonomy'],
  travail_en_equipe: ['Travail en équipe', 'Teamwork'],
  communication: ['Communication', 'Communication'],
  ponctualite: ['Ponctualité', 'Punctuality'],
  esprit_initiative: ["Esprit d'initiative", 'Initiative'],
}

export const label = (map, key, lang) => {
  const entry = map[key]
  if (!entry) return key
  return lang === 'en' ? entry[1] : entry[0]
}
