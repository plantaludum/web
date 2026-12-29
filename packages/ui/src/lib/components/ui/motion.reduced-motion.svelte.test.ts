import { expect, it, onTestFinished } from 'vitest';
import { page } from 'vitest/browser';
import { render } from 'vitest-browser-svelte';
import DialogHarness from '../../../../test/DialogHarness.svelte';
import { Skeleton } from './skeleton/index.js';
import { Spinner } from './spinner/index.js';

/** The animations that a visitor would see: one that lasts less than a frame is not one. */
const visibleAnimations = () =>
  document.getAnimations().filter((animation) => Number(animation.effect?.getComputedTiming().endTime) > 16);

it.each(['Dialog', 'Alert dialog', 'Sheet', 'Drawer'] as const)('shows a surface at once: %s', async (surface) => {
  const screen = await render(DialogHarness, { surface });
  await screen.getByRole('button', { name: 'Open' }).click();

  await expect.element(page.getByText('What it is about.')).toBeVisible();
  expect(visibleAnimations()).toEqual([]);
});

it('does not make a skeleton pulse', async () => {
  const screen = await render(Skeleton, { class: 'h-4 w-20' });

  await expect.element(screen.container.querySelector<HTMLElement>('[data-slot="skeleton"]')).toBeVisible();
  expect(visibleAnimations()).toEqual([]);
});

it('keeps a spinner visible, without turning', async () => {
  const screen = await render(Spinner);

  const spinner = screen.getByRole('status', { name: 'Loading' });
  await expect.element(spinner).toBeVisible();
  await expect.poll(() => document.getAnimations()).toEqual([]);
  expect(getComputedStyle(spinner.element().querySelector('circle')!).strokeDasharray).toBe('42px, 150px');
});

it('changes the colour of every text at once with the theme', async () => {
  onTestFinished(() => document.documentElement.classList.remove('dark'));
  const screen = await render(DialogHarness, { surface: 'Dialog' });
  await expect.element(screen.getByRole('button', { name: 'Open' })).toBeVisible();

  document.documentElement.classList.add('dark');
  expect(getComputedStyle(screen.container).color).toBe('rgb(255, 255, 255)');
  expect(document.getAnimations()).toEqual([]);
});
