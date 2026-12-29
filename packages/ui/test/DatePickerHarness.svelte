<script lang="ts">
  import { DatePicker } from '../src/lib/components/ui/date-picker/index.js';
  import * as Field from '../src/lib/components/ui/field/index.js';
  import { fr } from '../src/lib/labels/fr.js';
  import { LabelsProvider } from '../src/lib/labels/index.js';
  import type { ComponentProps } from 'svelte';

  let { error, onValueChange }: { error?: string } & Pick<ComponentProps<typeof DatePicker>, 'onValueChange'> =
    $props();
</script>

<LabelsProvider
  labels={fr}
  locale="fr"
>
  <Field.Field data-invalid={Boolean(error)}>
    <Field.Label for="date">Date</Field.Label>
    <DatePicker
      id="date"
      aria-invalid={Boolean(error)}
      aria-describedby={error && 'date-error'}
      {onValueChange}
    />
    {#if error}
      <Field.Error
        id="date-error"
        errors={[{ message: error }]}
      />
    {/if}
  </Field.Field>
</LabelsProvider>
