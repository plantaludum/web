import { describe, expect, it, vi } from 'vitest';
import { userEvent } from 'vitest/browser';
import { renderTestForm } from '../testing/test-form.ts';

describe.each([
  { field: 'name', label: 'Name', attributes: { placeholder: 'Carl', autocomplete: 'name' } },
  { field: 'notes', label: 'Notes', attributes: { placeholder: 'Anything else', rows: '5' } },
] as const)('text field and textarea field: $label', ({ field, label, attributes }) => {
  it('sends what the user types', async () => {
    const { screen, submit, send } = await renderTestForm();

    await screen.getByRole('textbox', { name: label }).fill('Species Plantarum');
    await send.click();

    await vi.waitFor(() =>
      expect(submit).toHaveBeenCalledWith(expect.objectContaining({ [field]: 'Species Plantarum' })),
    );
  });

  it('passes the attributes of the control through', async () => {
    const { screen } = await renderTestForm();

    for (const [attribute, value] of Object.entries(attributes)) {
      await expect.element(screen.getByRole('textbox', { name: label })).toHaveAttribute(attribute, value);
    }
  });
});

it('sends the option the user chooses in a select field', async () => {
  const { screen, submit, send } = await renderTestForm();

  await screen.getByRole('combobox', { name: 'Season' }).selectOptions('Autumn');
  await send.click();

  await vi.waitFor(() => expect(submit).toHaveBeenCalledWith(expect.objectContaining({ season: 'autumn' })));
});

describe.each([
  { field: 'agreed', role: 'checkbox', label: 'I agree', checked: false },
  { field: 'alerts', role: 'switch', label: 'Alerts', checked: true },
] as const)('$role field', ({ field, role, label, checked }) => {
  const stateOf = (value: boolean) => expect.objectContaining({ [field]: value });

  it('is announced with its label and its state, and sends the state the user chooses', async () => {
    const { screen, submit, send } = await renderTestForm();
    const control = screen.getByRole(role, { name: label });
    await expect.element(control).toHaveAttribute('aria-checked', String(checked));

    await screen.getByText(label, { exact: true }).click();
    await expect.element(control).toHaveAttribute('aria-checked', String(!checked));
    await send.click();
    await vi.waitFor(() => expect(submit).toHaveBeenLastCalledWith(stateOf(!checked)));

    (control.element() as HTMLElement).focus();
    await userEvent.keyboard(' ');
    await send.click();
    await vi.waitFor(() => expect(submit).toHaveBeenLastCalledWith(stateOf(checked)));
  });
});
