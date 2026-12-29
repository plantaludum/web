import { expect, it, vi } from 'vitest';
import { userEvent } from 'vitest/browser';
import { render } from 'vitest-browser-svelte';
import FileInputHarness from '../../../../../test/FileInputHarness.svelte';
import { dropFiles, fileOf } from '../../../../../test/files.js';
import { focusHalo } from '../../../../../test/focus.js';
import { FileDropzone, FileInput } from './index.js';

const pdf = fileOf('sheet.pdf', 'application/pdf');
const png = fileOf('leaf.png', 'image/png');
const text = fileOf('notes.txt', 'text/plain');

const sent = (form: Element, name: string) =>
  new FormData(form as HTMLFormElement).getAll(name).map((file) => (file as File).name);

it('takes a chosen file, shows its name and sends it with the form', async () => {
  const screen = await render(FileInputHarness);
  const input = screen.getByLabelText('Fiche');
  await expect.element(input).toHaveAccessibleName('Fiche Parcourir');
  await expect.element(input).toHaveAccessibleDescription('PDF, 5 Mo maximum Aucun fichier sélectionné');

  await userEvent.upload(input, pdf);
  await expect.element(screen.getByText('sheet.pdf')).toBeVisible();
  await expect.element(input).toHaveAccessibleDescription('PDF, 5 Mo maximum sheet.pdf');
  expect(sent(screen.getByRole('form').element(), 'sheet')).toEqual(['sheet.pdf']);
});

it('refuses a dropped file, says why, and keeps the file it had', async () => {
  const onValueChange = vi.fn();
  const screen = await render(FileInput, { 'aria-label': 'Sheet', accept: '.pdf', value: pdf, onValueChange });
  const input = screen.getByLabelText('Sheet Browse');

  dropFiles(input.element(), [text]);
  await expect.element(screen.getByRole('alert')).toHaveTextContent('This type of file is not accepted');
  await expect.element(input).toHaveAttribute('aria-invalid', 'true');
  await expect.element(input).toHaveAccessibleDescription('This type of file is not accepted sheet.pdf');
  expect(onValueChange).not.toHaveBeenCalled();

  dropFiles(input.element(), [fileOf('other.pdf', 'application/pdf')]);
  await expect.element(screen.getByText('other.pdf')).toBeVisible();
  await expect.element(screen.getByRole('alert')).not.toBeInTheDocument();
  await expect.element(input).not.toHaveAttribute('aria-invalid');
  expect(onValueChange).toHaveBeenCalledOnce();
});

it('removes the file, and gives the focus back to the field', async () => {
  const screen = await render(FileInput, { 'aria-label': 'Sheet', value: pdf });
  const input = screen.getByLabelText('Sheet Browse');
  expect((input.element() as HTMLInputElement).files).toHaveLength(1);

  await screen.getByRole('button', { name: 'Remove sheet.pdf' }).click();
  await expect.element(screen.getByText('No file selected')).toBeVisible();
  await expect.element(input).toHaveFocus();
  expect((input.element() as HTMLInputElement).files).toHaveLength(0);
});

it('has the height and the focus indicator of a field', async () => {
  const screen = await render(FileInput, { 'aria-label': 'Sheet' });
  const input = screen.getByLabelText('Sheet Browse');
  const box = input.element().closest('[data-slot="input-group"]')!;
  expect(box.getBoundingClientRect().height).toBe(36);
  expect(focusHalo(box)).toBeUndefined();

  await userEvent.tab();
  await expect.element(input).toHaveFocus();
  expect(focusHalo(box)).toEqual({ width: '3px', alpha: 0.5 });
});

it('collects the files, lists the refused ones apart and sends the accepted ones only', async () => {
  const screen = await render(FileInputHarness);
  const input = screen.getByLabelText('Glisser-déposer des fichiers');
  await expect.element(input).toHaveAccessibleName('Glisser-déposer des fichiers Choisir des fichiers');
  await expect.element(input).toHaveAccessibleDescription('Images, 5 Mo maximum');
  const names = () => sent(screen.getByRole('form').element(), 'photos');

  dropFiles(input.element(), [png]);
  dropFiles(input.element(), [png, fileOf('bud.jpg', 'image/jpeg'), text]);
  await expect.element(screen.getByRole('listitem')).toHaveLength(3);
  await expect.element(screen.getByRole('status')).toHaveTextContent('notes.txt: Ce type de fichier n’est pas accepté');
  expect(names()).toEqual(['leaf.png', 'bud.jpg']);

  await screen.getByRole('button', { name: 'Retirer leaf.png' }).click();
  await expect.element(input).toHaveFocus();
  expect(names()).toEqual(['bud.jpg']);
  await screen.getByRole('button', { name: 'Retirer notes.txt' }).click();
  await expect.element(screen.getByRole('listitem')).toHaveLength(1);
  await expect.element(screen.getByRole('status')).not.toHaveTextContent('notes.txt');
});

it('shows the focus around the whole dropzone', async () => {
  const screen = await render(FileDropzone);
  const area = screen.getByRole('group').element();
  expect(focusHalo(area)).toBeUndefined();

  await userEvent.tab();
  await expect.element(screen.getByLabelText('Drag and drop your files')).toHaveFocus();
  expect(focusHalo(area)).toEqual({ width: '3px', alpha: 0.5 });
  expect(getComputedStyle(area).borderStyle).toBe('solid');
});

it('is emptied with its form', async () => {
  const screen = await render(FileInputHarness);
  await userEvent.upload(screen.getByLabelText('Fiche'), pdf);
  dropFiles(screen.getByLabelText('Glisser-déposer des fichiers').element(), [png, text]);
  await expect.element(screen.getByRole('listitem')).toHaveLength(2);

  await screen.getByRole('button', { name: 'Vider' }).click();
  await expect.element(screen.getByText('Aucun fichier sélectionné')).toBeVisible();
  expect(screen.getByRole('listitem').elements()).toHaveLength(0);
});

it('takes no file when it is disabled', async () => {
  const onValueChange = vi.fn();
  const screen = await render(FileDropzone, { 'aria-label': 'Photos', disabled: true, onValueChange });
  const input = screen.getByLabelText('Photos Choose files');

  dropFiles(input.element(), [png]);
  await userEvent.tab();
  await expect.element(input).not.toHaveFocus();
  expect(onValueChange).not.toHaveBeenCalled();
});
