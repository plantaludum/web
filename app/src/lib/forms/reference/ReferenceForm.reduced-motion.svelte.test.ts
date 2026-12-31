import { expect, it } from 'vitest';
import { userEvent } from 'vitest/browser';
import { render } from 'vitest-browser-svelte';
import '../../../app.css';
import type { SubmitResult } from './reference-form.ts';
import ReferenceForm from './ReferenceForm.svelte';

it('is filled in and sent with the keyboard alone, with a visible focus and a still spinner', async () => {
  const answer = Promise.withResolvers<SubmitResult>();
  const screen = await render(ReferenceForm, { submit: () => answer.promise });

  // The combobox draws its focus on the group that holds its input.
  const drawn = (element: Element) => element.closest('[data-slot="combobox"]') ?? element;
  const outline = (element: Element) => getComputedStyle(drawn(element)).boxShadow;

  const reach = async (role: 'combobox' | 'textbox' | 'checkbox' | 'switch' | 'button', name: string) => {
    const control = screen.getByRole(role, { name });
    const before = outline(control.element());
    await userEvent.tab();
    await expect.element(control).toHaveFocus();
    await expect.poll(() => outline(control.element())).not.toBe(before);
    return control;
  };

  await reach('combobox', 'Kind of feedback');
  await reach('textbox', 'Title');
  await reach('combobox', 'Part of the app');
  await reach('textbox', 'Message');
  await userEvent.keyboard('The photo of the oak is upside down.');
  const contact = await reach('checkbox', 'You can contact me about this feedback');
  await userEvent.keyboard(' ');
  await expect.element(contact).toHaveAttribute('aria-checked', 'true');
  await reach('switch', 'Attach the technical details');
  const send = await reach('button', 'Send');
  await userEvent.keyboard('{Enter}');

  await expect.element(send).toHaveAttribute('aria-busy', 'true');
  await expect.element(send).toHaveFocus();
  const spinner = send.element().querySelector<SVGElement>('[data-slot="spinner"]')!;
  await expect.element(spinner).toBeVisible();
  await expect.poll(() => document.getAnimations()).toEqual([]);
  expect(getComputedStyle(spinner.querySelector('circle')!).strokeDasharray).toBe('42px, 150px');

  answer.resolve();
  await expect.element(send).toHaveAttribute('aria-busy', 'false');
  await expect.element(send).toHaveFocus();
});
