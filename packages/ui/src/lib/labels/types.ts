/**
 * The texts that the components provide themselves, most of them read only by a screen reader.
 * A language is one object of this type: a missing key is a compile error.
 */
export interface Labels {
  /** The button that closes a dialog or a sheet. */
  close: string;
  /** What a spinner, or a list that loads its items, announces. */
  loading: string;
  /** The button that empties a field. */
  clear: string;
  /** A list, a table or a search that has nothing to show. */
  noResult: string;
  /** The search field of a combobox. */
  search: string;

  breadcrumb: string;
  /** The items hidden in a collapsed breadcrumb. */
  more: string;

  pagination: string;
  previous: string;
  next: string;
  previousPage: string;
  nextPage: string;
  morePages: string;
  page: (page: number) => string;

  /** What a carousel is, read after its name. */
  carousel: string;
  /** What an item of a carousel is, read after its name. */
  slide: string;
  previousSlide: string;
  nextSlide: string;

  /** Read before the month and the year that a calendar shows. */
  calendar: string;
  previousMonth: string;
  nextMonth: string;
  selectMonth: string;
  selectYear: string;
  /** The button that opens the calendar of a date picker, and the date picker without a label. */
  pickDate: string;
  /** The same for a range. */
  pickDateRange: string;
  /** The first date of a range. */
  startDate: string;
  /** The last date of a range. */
  endDate: string;
  /** The day, the month or the year of a date, before it is typed. */
  empty: string;

  /** A file input without a file. */
  noFile: string;
  /** The button of a file input, for one file. */
  browse: string;
  /** The title of a file dropzone, which takes several files. */
  dropFiles: string;
  chooseFiles: string;
  fileTypeRefused: string;
  /** The size is already written in the language, with its unit. */
  fileTooLarge: (maxSize: string) => string;

  commandPalette: string;
  commandPaletteDescription: string;
  /** The list of results of a command. */
  suggestions: string;
  /** The button that removes a chosen value of a combobox. */
  remove: (label: string) => string;

  /** The checkbox in the head of a table. */
  selectAllRows: string;
  selectRow: string;
  /** The button that opens the menu of a row. */
  rowActions: string;

  mainNavigation: string;
  sidebar: string;
  sidebarDescription: string;
  toggleSidebar: string;

  /** The region where the toasts are announced. */
  notifications: string;
  closeToast: string;
}
