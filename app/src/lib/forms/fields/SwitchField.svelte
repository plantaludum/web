<script lang="ts">
  import { Switch } from '@plantaludum/ui/switch';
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
    <Switch
      {...attributes}
      checked={field.state.value}
      onCheckedChange={(checked) => field.handleChange(checked)}
    />
  {/snippet}
</FormField>
