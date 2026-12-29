import type { Labels } from './types.js';

export const fr: Labels = {
  close: 'Fermer',
  loading: 'Chargement',
  clear: 'Effacer',
  noResult: 'Aucun résultat',
  search: 'Rechercher',

  breadcrumb: 'Fil d’Ariane',
  more: 'Plus',

  pagination: 'Pagination',
  previous: 'Précédente',
  next: 'Suivante',
  previousPage: 'Aller à la page précédente',
  nextPage: 'Aller à la page suivante',
  morePages: 'Autres pages',
  page: (page) => `Page ${page}`,

  carousel: 'carrousel',
  slide: 'diapositive',
  previousSlide: 'Diapositive précédente',
  nextSlide: 'Diapositive suivante',

  calendar: 'Calendrier',
  previousMonth: 'Mois précédent',
  nextMonth: 'Mois suivant',
  selectMonth: 'Choisir un mois',
  selectYear: 'Choisir une année',
  pickDate: 'Choisir une date',
  pickDateRange: 'Choisir une période',
  startDate: 'Date de début',
  endDate: 'Date de fin',
  empty: 'Vide',

  noFile: 'Aucun fichier sélectionné',
  browse: 'Parcourir',
  dropFiles: 'Glisser-déposer des fichiers',
  chooseFiles: 'Choisir des fichiers',
  fileTypeRefused: 'Ce type de fichier n’est pas accepté',
  fileTooLarge: (maxSize) => `Le fichier dépasse ${maxSize}`,

  commandPalette: 'Palette de commandes',
  commandPaletteDescription: 'Rechercher une commande à lancer',
  suggestions: 'Suggestions',
  remove: (label) => `Retirer ${label}`,

  selectAllRows: 'Sélectionner toutes les lignes',
  selectRow: 'Sélectionner la ligne',
  rowActions: 'Actions de la ligne',

  mainNavigation: 'Principale',
  sidebar: 'Barre latérale',
  sidebarDescription: 'La navigation de la page',
  toggleSidebar: 'Afficher ou masquer la barre latérale',

  notifications: 'Notifications',
  closeToast: 'Fermer la notification',
};
