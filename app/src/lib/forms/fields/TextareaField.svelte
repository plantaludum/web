<script lang="ts">
  import { Textarea } from '@plantaludum/ui/textarea';
  import type { HTMLTextareaAttributes } from 'svelte/elements';
  import FormField from './FormField.svelte';
  import type { FieldProps, PassedAttributes } from '../types.ts';

  let { name, label, description, ...restProps }: FieldProps & PassedAttributes<HTMLTextareaAttributes> = $props();
</script>

<FormField
  {name}
  {label}
  {description}
>
  {#snippet control(attributes, field)}
    <Textarea
      {...restProps}
      {...attributes}
      value={field.state.value}
      oninput={(event) => field.handleChange(event.currentTarget.value)}
    />
  {/snippet}
</FormField>
