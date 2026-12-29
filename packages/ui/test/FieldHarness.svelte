<script lang="ts">
  import * as Field from '../src/lib/components/ui/field/index.js';
  import { Input } from '../src/lib/components/ui/input/index.js';

  let { error }: { error?: string } = $props();
</script>

<Field.Field data-invalid={Boolean(error)}>
  <Field.Label for="field">Name of the plant</Field.Label>
  <Input
    id="field"
    aria-invalid={Boolean(error)}
    aria-describedby={error && 'field-error'}
  />
  {#if error}
    <Field.Error
      id="field-error"
      errors={[{ message: error }]}
    />
  {/if}
</Field.Field>
