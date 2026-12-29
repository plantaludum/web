import { CalendarDate } from '@internationalized/date';
import { expect, it, vi } from 'vitest';
import { userEvent } from 'vitest/browser';
import { render } from 'vitest-browser-svelte';
import DatePickerHarness from '../../../../../test/DatePickerHarness.svelte';
import { DatePicker, DateRangePicker } from './index.js';

const day = new CalendarDate(2026, 4, 16);
const range = { start: new CalendarDate(2026, 4, 14), end: new CalendarDate(2026, 4, 23) };

it('gives a date once its day, its month and its year are typed, in the order of the language', async () => {
  const onValueChange = vi.fn();
  const screen = await render(DatePickerHarness, { onValueChange });

  screen.getByRole('spinbutton', { name: 'jour, Date' }).element().focus();
  await userEvent.keyboard('3112');
  expect(onValueChange).not.toHaveBeenCalled();
  await expect.element(screen.getByRole('spinbutton', { name: 'année, Date' })).toHaveFocus();

  await userEvent.keyboard('2025');
  expect(String(onValueChange.mock.lastCall?.[0])).toBe('2025-12-31');
  await expect.element(screen.getByRole('group', { name: 'Date' })).toHaveTextContent('31/12/2025');
});

it('changes a part with the arrow keys, and empties the value with a part', async () => {
  const onValueChange = vi.fn();
  const screen = await render(DatePicker, { 'aria-label': 'Date', value: day, onValueChange });
  const month = screen.getByRole('spinbutton', { name: 'month, Date' });

  month.element().focus();
  await userEvent.keyboard('{ArrowUp}');
  expect(String(onValueChange.mock.lastCall?.[0])).toBe('2026-05-16');
  await userEvent.keyboard('{ArrowRight}');
  await expect.element(screen.getByRole('spinbutton', { name: 'day, Date' })).toHaveFocus();

  await userEvent.keyboard('{Backspace}{Backspace}');
  expect(onValueChange.mock.lastCall?.[0]).toBeUndefined();
  await expect.element(screen.getByRole('group', { name: 'Date' })).toHaveTextContent('05/dd/2026');
});

it('reads each part in the language of the page, with its label and its error', async () => {
  const screen = await render(DatePickerHarness, { error: 'La date est obligatoire' });
  const first = screen.getByRole('spinbutton', { name: 'jour, Date' });

  await expect.element(first).toHaveAttribute('aria-valuetext', 'Vide');
  await expect.element(first).not.toHaveAttribute('aria-valuenow');
  await expect.element(first).toHaveAttribute('aria-invalid', 'true');
  await expect.element(first).toHaveAccessibleDescription('La date est obligatoire');
  await expect.element(screen.getByRole('button', { name: 'Choisir une date' })).toBeVisible();
});

it('puts the focus on the first part after a click on the label, or beside the date', async () => {
  const screen = await render(DatePickerHarness);
  const first = screen.getByRole('spinbutton', { name: 'jour, Date' });

  await screen.getByText('Date', { exact: true }).click();
  await expect.element(first).toHaveFocus();
  first.element().blur();
  await screen.getByRole('group', { name: 'Date' }).click();
  await expect.element(first).toHaveFocus();
});

it('is in error when the typed date is refused, once it is written', async () => {
  const screen = await render(DatePicker, { 'aria-label': 'Date', value: day, minValue: day });
  const year = screen.getByRole('spinbutton', { name: 'year, Date' });

  year.element().focus();
  await userEvent.keyboard('2025');
  await expect.element(year).not.toHaveAttribute('aria-invalid');
  await userEvent.tab();
  await expect.element(year).toHaveAttribute('aria-invalid', 'true');
});

it('is in error when a period ends before it starts', async () => {
  const onValueChange = vi.fn();
  const screen = await render(DateRangePicker, { 'aria-label': 'Period', value: range, onValueChange });
  const year = screen.getByRole('spinbutton', { name: 'year, End date Period' });

  year.element().focus();
  await userEvent.keyboard('2025');
  await userEvent.tab();
  expect(String(onValueChange.mock.lastCall?.[0].end)).toBe('2025-04-23');
  await expect.element(year).toHaveAttribute('aria-invalid', 'true');
  await expect
    .element(screen.getByRole('spinbutton', { name: 'year, Start date Period' }))
    .not.toHaveAttribute('aria-invalid');
  expect(String(range.end)).toBe('2026-04-23');
});

it('follows a value that the page sets or removes', async () => {
  const screen = await render(DatePicker, { 'aria-label': 'Date', value: day });
  const field = screen.getByRole('group', { name: 'Date' });

  await screen.rerender({ value: new CalendarDate(2025, 1, 2) });
  await expect.element(field).toHaveTextContent('01/02/2025');
  await screen.rerender({ value: undefined });
  await expect.element(field).toHaveTextContent('mm/dd/yyyy');
});

it('skips a disabled field, and does not open its calendar', async () => {
  const screen = await render(DatePicker, { 'aria-label': 'Date', value: day, disabled: true });

  await userEvent.tab();
  expect(screen.getByRole('group', { name: 'Date' }).element()).not.toContainElement(
    document.activeElement as HTMLElement,
  );
  await expect.element(screen.getByRole('button', { name: 'Pick a date' })).toBeDisabled();
});

it.each([
  ['date', DatePicker, 'Pick a date'],
  ['period', DateRangePicker, 'Pick a period'],
])('keeps the calendar of an empty %s open until a choice', async (_, Picker, button) => {
  const onValueChange = vi.fn();
  const screen = await render(Picker as typeof DatePicker, { 'aria-label': 'Date', onValueChange });

  await screen.getByRole('button', { name: button }).click();
  // The focus comes after the calendar has set itself up: seeing the dialog is not enough.
  await expect.poll(() => document.activeElement?.hasAttribute('data-bits-day')).toBe(true);
  await expect.element(screen.getByRole('button', { name: button })).toHaveAttribute('aria-expanded', 'true');
  expect(onValueChange).not.toHaveBeenCalled();

  await userEvent.keyboard('{Enter}');
  if (Picker === DateRangePicker) await userEvent.keyboard('{ArrowRight}{Enter}');
  await expect.element(screen.getByRole('dialog')).not.toBeInTheDocument();
  expect(onValueChange).toHaveBeenCalled();
});

it('says that the focus left the field, not that it moved inside or to the calendar', async () => {
  const onblur = vi.fn();
  const screen = await render(DatePicker, { 'aria-label': 'Date', onblur });

  screen.getByRole('spinbutton', { name: 'year, Date' }).element().focus();
  await userEvent.tab();
  await userEvent.keyboard('{Enter}');
  await expect.poll(() => document.activeElement?.hasAttribute('data-bits-day')).toBe(true);
  await userEvent.keyboard('{Escape}');
  await expect.element(screen.getByRole('button', { name: 'Pick a date' })).toHaveFocus();
  expect(onblur).not.toHaveBeenCalled();

  await userEvent.tab();
  expect(onblur).toHaveBeenCalledOnce();
});
