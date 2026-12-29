/**
 * Moves the focus to the chosen day, or to today, when the popover of a date picker opens. By
 * default the focus goes to the first button, "Previous month", far from the days.
 */
export const focusDay = (content: () => HTMLElement | null) => (event: Event) => {
  event.preventDefault();
  // The popover takes its place in the next frame: until then the page could scroll to it.
  requestAnimationFrame(() => {
    content()?.querySelector<HTMLElement>('[data-bits-day][tabindex="0"]')?.focus({ preventScroll: true });
  });
};
