<script
  module
  lang="ts"
>
  import type { Component } from 'svelte';
  import { expect } from 'storybook/test';
  import preview from '../../../../../.storybook/preview.js';
  import { CalendarDate } from '@internationalized/date';
  import { RangeCalendar } from '../range-calendar/index.js';
  import { Calendar } from './index.js';

  const day = new CalendarDate(2026, 4, 16);

  // The props of the calendar are a union too large for the types of Storybook.
  const { Story } = preview.meta({ title: 'Forms/Calendar', component: Calendar as Component });
</script>

<Story
  name="Single"
  play={async ({ canvas, userEvent }) => {
    await expect(canvas.getByRole('button', { name: 'Previous month' })).toBeVisible();
    await expect(canvas.getByRole('button', { name: 'Next month' })).toBeVisible();
    const chosen = canvas.getByRole('button', { name: /April 16, 2026/ });
    chosen.focus();
    await userEvent.keyboard('{ArrowRight}');
    await expect(canvas.getByRole('button', { name: /April 17, 2026/ })).toHaveFocus();
    await userEvent.keyboard('{ArrowDown}');
    await expect(canvas.getByRole('button', { name: /April 24, 2026/ })).toHaveFocus();
  }}
>
  {#snippet template()}
    <Calendar
      type="single"
      value={day}
      class="w-fit rounded-lg border"
    />
  {/snippet}
</Story>

<Story
  name="In French"
  globals={{ locale: 'fr' }}
  play={async ({ canvas }) => {
    await expect(canvas.getByRole('button', { name: 'Mois précédent' })).toBeVisible();
    await expect(canvas.getByRole('button', { name: 'Mois suivant' })).toBeVisible();
    await expect(canvas.getByRole('application', { name: 'Calendrier avril 2026' })).toBeVisible();
    await expect(canvas.getAllByRole('columnheader')[0]).toHaveTextContent('lu');
  }}
>
  {#snippet template()}
    <Calendar
      type="single"
      value={day}
      class="w-fit rounded-lg border"
    />
  {/snippet}
</Story>

<Story name="Range">
  {#snippet template()}
    <RangeCalendar
      value={{ start: new CalendarDate(2026, 4, 14), end: new CalendarDate(2026, 4, 23) }}
      class="w-fit rounded-lg border"
    />
  {/snippet}
</Story>

<Story
  name="With dropdowns"
  play={async ({ canvas }) => {
    await expect(canvas.getByRole('combobox', { name: 'Select a month' })).toBeInTheDocument();
    await expect(canvas.getByRole('combobox', { name: 'Select a year' })).toBeInTheDocument();
  }}
>
  {#snippet template()}
    <Calendar
      type="single"
      value={day}
      captionLayout="dropdown"
      class="w-fit rounded-lg border"
    />
  {/snippet}
</Story>

<Story name="Two months">
  {#snippet template()}
    <Calendar
      type="single"
      value={day}
      numberOfMonths={2}
      class="w-fit rounded-lg border"
    />
  {/snippet}
</Story>

<Story name="Disabled days">
  {#snippet template()}
    <Calendar
      type="single"
      value={day}
      minValue={day}
      class="w-fit rounded-lg border"
    />
  {/snippet}
</Story>
