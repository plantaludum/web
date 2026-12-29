import { expect, it } from 'vitest';
import { userEvent } from 'vitest/browser';
import { render } from 'vitest-browser-svelte';
import { focusHalo } from '../../../../test/focus.js';
import ControlsHarness from '../../../../test/ControlsHarness.svelte';
import InvalidControlsHarness from '../../../../test/InvalidControlsHarness.svelte';

/** The box that the visitor sees: around the field when the field is only a part of it. */
const box = (element: HTMLElement | SVGElement) =>
  element.closest<HTMLElement>('[data-slot="input-group"], [data-slot="combobox"], [data-slot="date-picker"]') ??
  element;

const controls = [
  ['textbox', 'Input'],
  ['textbox', 'Input group'],
  ['combobox', 'Native select'],
  ['combobox', 'Select'],
  ['combobox', 'Combobox'],
  ['combobox', 'Multiple combobox'],
  ['spinbutton', 'month, Date'],
] as const;

const invalidControls = [
  ['textbox', 'Input'],
  ['textbox', 'Textarea'],
  ['textbox', 'Input group'],
  ['combobox', 'Native select'],
  ['combobox', 'Select'],
  ['checkbox', 'Checkbox'],
  ['switch', 'Switch'],
  ['spinbutton', 'month, Date'],
] as const;

it.each(controls)('has the height of a button, and its focus indicator: %s %s', async (role, name) => {
  const screen = await render(ControlsHarness);
  const control = screen.getByRole(role, { name, exact: true }).element();
  expect(box(control).getBoundingClientRect().height).toBe(36);

  while (document.activeElement !== control) await userEvent.tab();
  await expect.element(box(control)).toHaveStyle({ borderTopColor: 'rgb(66, 91, 27)' });
  expect(focusHalo(box(control))).toEqual({ width: '3px', alpha: 0.5 });
  // A field inside a box leaves the indicator to the box.
  if (box(control) !== control) expect(focusHalo(control)).toBeUndefined();
});

it.each(invalidControls)('keeps the error colour with the focus: %s %s', async (role, name) => {
  const screen = await render(InvalidControlsHarness);
  const control = screen.getByRole(role, { name, exact: true }).element();
  expect(focusHalo(box(control))).toBeUndefined();

  while (document.activeElement !== control) await userEvent.tab();
  await expect.element(box(control)).toHaveStyle({ borderTopColor: 'rgb(150, 37, 31)' });
  expect(focusHalo(box(control))).toEqual({ width: '3px', alpha: 0.5 });
  expect(getComputedStyle(box(control)).getPropertyValue('--tw-ring-color')).toContain('#96251f');
});

it('aligns a field and a button in a group, without a gap', async () => {
  const screen = await render(ControlsHarness);
  const field = screen.getByRole('textbox', { name: 'Plant' }).element().getBoundingClientRect();
  const button = screen.getByRole('button', { name: 'Search' }).element().getBoundingClientRect();

  expect([button.top, button.bottom]).toEqual([field.top, field.bottom]);
  expect(field.right - button.left).toBe(1);
});

it('shows a pointer on what can be clicked, and the text cursor in a field', async () => {
  const screen = await render(ControlsHarness);
  const cursor = (element: Element) => getComputedStyle(element).cursor;

  expect(cursor(screen.getByRole('button', { name: 'Search' }).element())).toBe('pointer');
  expect(cursor(screen.getByRole('combobox', { name: 'Select', exact: true }).element())).toBe('pointer');
  expect(cursor(screen.getByRole('combobox', { name: 'Native select' }).element())).toBe('pointer');
  expect(cursor(screen.getByRole('button', { name: 'Disabled' }).element())).not.toBe('pointer');
  expect(cursor(screen.getByRole('textbox', { name: 'Input', exact: true }).element())).toBe('text');
  expect(cursor(screen.getByRole('combobox', { name: 'Combobox', exact: true }).element())).toBe('text');
});
