import type { Labels } from './types.js';

export const en: Labels = {
  close: 'Close',
  loading: 'Loading',
  clear: 'Clear',
  noResult: 'No result',
  search: 'Search',

  breadcrumb: 'Breadcrumb',
  more: 'More',

  pagination: 'Pagination',
  previous: 'Previous',
  next: 'Next',
  previousPage: 'Go to previous page',
  nextPage: 'Go to next page',
  morePages: 'More pages',
  page: (page) => `Page ${page}`,

  carousel: 'carousel',
  slide: 'slide',
  previousSlide: 'Previous slide',
  nextSlide: 'Next slide',

  calendar: 'Calendar',
  previousMonth: 'Previous month',
  nextMonth: 'Next month',
  selectMonth: 'Select a month',
  selectYear: 'Select a year',
  pickDate: 'Pick a date',
  pickDateRange: 'Pick a period',
  startDate: 'Start date',
  endDate: 'End date',
  empty: 'Empty',

  noFile: 'No file selected',
  browse: 'Browse',
  dropFiles: 'Drag and drop your files',
  chooseFiles: 'Choose files',
  fileTypeRefused: 'This type of file is not accepted',
  fileTooLarge: (maxSize) => `The file is larger than ${maxSize}`,

  commandPalette: 'Command palette',
  commandPaletteDescription: 'Search for a command to run',
  suggestions: 'Suggestions',
  remove: (label) => `Remove ${label}`,

  selectAllRows: 'Select all rows',
  selectRow: 'Select the row',
  rowActions: 'Actions of the row',

  mainNavigation: 'Main',
  sidebar: 'Sidebar',
  sidebarDescription: 'The navigation of the page',
  toggleSidebar: 'Toggle sidebar',

  notifications: 'Notifications',
  closeToast: 'Close the notification',
};
