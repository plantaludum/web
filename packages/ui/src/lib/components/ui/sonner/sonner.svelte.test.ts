import { toast } from 'svelte-sonner';
import { afterEach, expect, it } from 'vitest';
import { page, userEvent } from 'vitest/browser';
import { render } from 'vitest-browser-svelte';
import { Toaster } from './index.js';

afterEach(() => {
  toast.dismiss();
});

const toasts = () => [...document.querySelectorAll('[data-sonner-toast]')];

it('announces a toast and leaves the focus in the field being typed in', async () => {
  const field = document.body.appendChild(document.createElement('input'));
  await render(Toaster);
  await userEvent.type(field, 'Mea');
  toast.success('The list is saved');

  await expect.element(page.getByText('The list is saved')).toBeVisible();
  const region = page.getByText('The list is saved').element().closest('[aria-live]');
  expect(region).toHaveAttribute('aria-live', 'polite');
  expect(field).toHaveFocus();
  await userEvent.keyboard('dow');
  expect(field).toHaveValue('Meadow');
  field.remove();
});

it('shows a different icon for each type', async () => {
  await render(Toaster, { visibleToasts: 5 });
  toast.success('Success');
  toast.info('Information');
  toast.warning('Warning');
  toast.error('Error');
  toast.loading('Loading');

  await expect.poll(toasts).toHaveLength(5);
  const icons = toasts().map((element) => element.querySelector('svg')?.innerHTML);
  expect(icons).not.toContain(undefined);
  expect(new Set(icons).size).toBe(5);
});

it('gives the icon of each type its colour', async () => {
  await render(Toaster, { visibleToasts: 4 });
  toast.success('Success');
  toast.info('Information');
  toast.warning('Warning');
  toast.error('Error');

  await expect.poll(toasts).toHaveLength(4);
  const theme = getComputedStyle(document.documentElement);
  for (const [type, name] of Object.entries({
    success: 'success',
    info: 'info',
    warning: 'warning',
    error: 'destructive',
  })) {
    const probe = document.body.appendChild(document.createElement('i'));
    probe.style.color = theme.getPropertyValue(`--${name}`);
    const icon = document.querySelector(`[data-sonner-toast][data-type="${type}"] svg`)!;
    expect(getComputedStyle(icon).color).toBe(getComputedStyle(probe).color);
    probe.remove();
  }
});
