<script
  module
  lang="ts"
>
  import { expect, screen, waitFor, within } from 'storybook/test';
  import preview from '../../../../../.storybook/preview.js';
  import { CalendarDate } from '@internationalized/date';
  import * as Field from '../field/index.js';
  import { DatePicker, DateRangePicker } from './index.js';

  const day = new CalendarDate(2026, 4, 16);
  const range = { start: new CalendarDate(2026, 4, 14), end: new CalendarDate(2026, 4, 23) };

  const { Story } = preview.meta({ title: 'Forms/Date Picker', component: DatePicker });
</script>

<Story
  name="States"
  globals={{ locale: 'fr' }}
  play={async ({ canvas }) => {
    await expect(canvas.getByRole('group', { name: 'Vide' })).toHaveTextContent('jj/mm/aaaa');
    await expect(canvas.getByRole('group', { name: 'Rempli' })).toHaveTextContent('16/04/2026');
    await expect(canvas.getByRole('group', { name: 'Période' })).toHaveTextContent('14/04/2026 – 23/04/2026');
  }}
>
  {#snippet template()}
    <div class="flex max-w-xs flex-col gap-4">
      <DatePicker aria-label="Vide" />
      <DatePicker
        aria-label="Rempli"
        value={day}
      />
      <DatePicker
        aria-label="En erreur"
        aria-invalid="true"
      />
      <DatePicker
        aria-label="Désactivé"
        value={day}
        disabled
      />
      <DateRangePicker aria-label="Période vide" />
      <DateRangePicker
        aria-label="Période"
        value={range}
      />
    </div>
  {/snippet}
</Story>

<Story
  name="Typing"
  globals={{ locale: 'fr' }}
  play={async ({ canvas, userEvent }) => {
    canvas.getByRole('spinbutton', { name: /^jour/ }).focus();
    await userEvent.keyboard('16');
    await expect(canvas.getByRole('spinbutton', { name: /^mois/ })).toHaveFocus();
    await expect(canvas.getByRole('group', { name: 'Date' })).toHaveTextContent('16/mm/aaaa');
  }}
>
  {#snippet template()}
    <DatePicker
      aria-label="Date"
      class="max-w-xs"
    />
  {/snippet}
</Story>

<Story
  name="Single"
  play={async ({ canvas, userEvent }) => {
    const field = canvas.getByRole('group', { name: 'Day of the sighting' });
    const button = within(field).getByRole('button', { name: 'Pick a date' });

    await userEvent.click(canvas.getByText('Day of the sighting'));
    await expect(within(field).getByRole('spinbutton', { name: 'month, Day of the sighting' })).toHaveFocus();
    await userEvent.keyboard('12252025');
    await expect(field).toHaveTextContent('12/25/2025');

    button.focus();
    await userEvent.keyboard('{Enter}');
    await waitFor(() => expect(screen.getByRole('button', { name: /December 25, 2025/ })).toHaveFocus());
    await userEvent.keyboard('{ArrowRight}');
    await userEvent.keyboard('{Enter}');
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
    await expect(field).toHaveTextContent('12/26/2025');
    await waitFor(() => expect(button).toHaveFocus());
  }}
>
  {#snippet template()}
    <Field.Field class="max-w-xs">
      <Field.Label for="date-picker">Day of the sighting</Field.Label>
      <DatePicker
        id="date-picker"
        value={day}
      />
    </Field.Field>
  {/snippet}
</Story>

<Story
  name="Range"
  play={async ({ canvas, userEvent }) => {
    const field = canvas.getByRole('group', { name: 'Period' });
    within(field).getByRole('spinbutton', { name: 'month, Start date Period' }).focus();
    await userEvent.keyboard('0501202605122026');
    await expect(field).toHaveTextContent('05/01/2026 – 05/12/2026');

    const button = within(field).getByRole('button', { name: 'Pick a period' });
    button.focus();
    await userEvent.keyboard('{Enter}');
    await waitFor(() => expect(document.activeElement).toHaveAttribute('data-bits-day'));
    await userEvent.keyboard('{Escape}');
    await waitFor(() => expect(button).toHaveFocus());
    await userEvent.keyboard('{Enter}');
    await waitFor(() => expect(screen.getByRole('button', { name: 'Next month' })).toBeVisible());
  }}
>
  {#snippet template()}
    <DateRangePicker
      aria-label="Period"
      value={range}
      class="max-w-xs"
    />
  {/snippet}
</Story>
