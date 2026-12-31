<script lang="ts">
  import { Checkbox } from '@plantaludum/ui/checkbox';
  import FormField from './FormField.svelte';
  import type { FieldProps } from '../types.ts';

  let { name, label, description }: FieldProps = $props();
</script>

<FormField
  {name}
  {label}
  {description}
  orientation="horizontal"
>
  {#snippet control(attributes, field)}
    <Checkbox
      {...attributes}
      checked={field.state.value}
      onCheckedChange={(checked) => field.handleChange(checked)}
    />
  {/snippet}
</FormField>
