import { expect, it } from 'vitest';
import { render } from 'vitest-browser-svelte';
import LabelsHarness from '../../../test/LabelsHarness.svelte';
import { Spinner } from '../components/ui/spinner/index.js';
import { en } from './en.js';
import { fr } from './fr.js';
import type { Labels } from './types.js';

it('shows the French texts under a French provider', async () => {
  const screen = await render(LabelsHarness, { labels: fr, locale: 'fr' });

  await expect.element(screen.getByRole('status', { name: 'Chargement' })).toBeVisible();
  await expect.element(screen.getByRole('button', { name: 'Choisir une date' })).toBeVisible();
});

it('shows the English texts without a provider', async () => {
  const screen = await render(Spinner);

  await expect.element(screen.getByRole('status', { name: 'Loading' })).toBeVisible();
});

it('shows the texts of a language that the library does not have', async () => {
  const de: Labels = { ...en, loading: 'Wird geladen', pickDate: 'Datum wählen' };
  const screen = await render(LabelsHarness, { labels: de, locale: 'de' });

  await expect.element(screen.getByRole('status', { name: 'Wird geladen' })).toBeVisible();
  await expect.element(screen.getByRole('button', { name: 'Datum wählen' })).toBeVisible();
});

it('changes the texts with the language', async () => {
  const screen = await render(LabelsHarness, { labels: en, locale: 'en' });
  await screen.rerender({ labels: fr, locale: 'fr' });

  await expect.element(screen.getByRole('status', { name: 'Chargement' })).toBeVisible();
});
