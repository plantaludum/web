import { createRawSnippet } from 'svelte';
import { expect, it, onTestFinished, vi } from 'vitest';
import { userEvent } from 'vitest/browser';
import { render } from 'vitest-browser-svelte';
import { focusHalo } from '../../../../../test/focus.js';
import { Button, type ButtonVariant } from './index.js';

const label = (text: string) => createRawSnippet(() => ({ render: () => `<span>${text}</span>` }));

const variants: ButtonVariant[] = ['default', 'outline', 'secondary', 'ghost', 'destructive', 'link'];

it('renders a button with its accessible name', async () => {
  const screen = await render(Button, { children: label('Save') });

  await expect.element(screen.getByRole('button', { name: 'Save' })).toBeVisible();
});

it('renders a link when it has an address', async () => {
  const screen = await render(Button, { href: '/fr', children: label('Accueil') });

  await expect.element(screen.getByRole('link', { name: 'Accueil' })).toHaveAttribute('href', '/fr');
});

it('shows a focus indicator in the colour of the theme when the Tab key reaches it', async () => {
  const screen = await render(Button, { children: label('Save') });
  await userEvent.tab();

  const button = screen.getByRole('button');
  await expect.element(button).toHaveFocus();
  expect(focusHalo(button.element())).toEqual({ width: '3px', alpha: 0.5 });
  // The edge, for the variants that are not filled with the colour of the focus.
  expect(getComputedStyle(button.element()).boxShadow).toContain('rgb(66, 91, 27) 0px 0px 0px 1px inset');
});

it.each([
  { theme: 'light', background: 'rgb(66, 91, 27)', text: 'rgb(255, 255, 255)', border: 'rgb(19, 48, 21)' },
  { theme: 'dark', background: 'rgb(157, 193, 110)', text: 'rgb(31, 31, 31)', border: undefined },
])('takes every colour from the $theme theme', async ({ theme, background, text, border }) => {
  document.documentElement.classList.toggle('dark', theme === 'dark');
  onTestFinished(() => document.documentElement.classList.remove('dark'));
  const screen = await render(Button, { children: label('Save') });
  await userEvent.tab();

  const button = screen.getByRole('button');
  await expect.element(button).toHaveStyle({ backgroundColor: background, color: text });
  expect(getComputedStyle(button.element()).boxShadow).toContain(`${background} 0px 0px 0px 1px inset`);
  if (border) await expect.element(button).toHaveStyle({ borderBottomColor: border });
  else await expect.element(button).not.toHaveStyle({ borderBottomColor: 'rgb(19, 48, 21)' });
});

it('leaves no focus indicator after a click', async () => {
  const onclick = vi.fn();
  const screen = await render(Button, { onclick, children: label('Save') });
  const button = screen.getByRole('button');
  await button.click();

  expect(onclick).toHaveBeenCalledOnce();
  await expect.element(button).toHaveFocus();
  expect(focusHalo(button.element())).toBeUndefined();
});

it('ignores a click and the Tab key when it is disabled, in a dimmed look', async () => {
  const onclick = vi.fn();
  const screen = await render(Button, { onclick, disabled: true, children: label('Save') });
  const button = screen.getByRole('button');
  await button.click({ force: true });
  await userEvent.tab();

  expect(onclick).not.toHaveBeenCalled();
  await expect.element(button).not.toHaveFocus();
  await expect.element(button).toHaveStyle({ opacity: '0.5' });
});

const look = (element: Element) => {
  const { backgroundColor, borderTopWidth, borderBottomWidth, paddingTop, textDecorationLine } =
    getComputedStyle(element);
  return { backgroundColor, borderTopWidth, borderBottomWidth, paddingTop, textDecorationLine };
};

it.each(variants)('changes its look under the pointer, then while it is pressed: %s', async (variant) => {
  const screen = await render(Button, { variant, children: label('Save') });
  const button = screen.getByRole('button');
  const element = button.element();
  const rest = look(element);

  await button.hover();
  await expect.poll(() => look(element)).not.toEqual(rest);
  await expect.poll(() => element.getAnimations().length).toBe(0);
  const hovered = look(element);

  // The Space key held down presses a button as the pointer does.
  await userEvent.keyboard('{Tab}{ >}');
  if (variant !== 'link') await expect.poll(() => look(element)).not.toEqual(hovered);
  expect(element.getBoundingClientRect().height).toBe(36);
  await userEvent.keyboard('{/ }');
});

it('draws the edge of a pressed outline button without a border on its sides', async () => {
  const screen = await render(Button, { variant: 'outline', children: label('Save') });
  const element = screen.getByRole('button').element();
  await userEvent.keyboard('{Tab}{ >}');

  // Side borders next to the transparent top border leave a point at each top corner.
  await expect.poll(() => getComputedStyle(element).borderTopWidth).toBe('2px');
  expect(getComputedStyle(element).borderLeftWidth).toBe('0px');
  expect(getComputedStyle(element).borderRightWidth).toBe('0px');
  await userEvent.keyboard('{/ }');
});
