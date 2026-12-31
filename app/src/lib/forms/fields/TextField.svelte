<script lang="ts">
  import { Input } from '@plantaludum/ui/input';
  import type { HTMLInputAttributes } from 'svelte/elements';
  import FormField from './FormField.svelte';
  import type { FieldProps, PassedAttributes } from '../types.ts';

  let {
    name,
    label,
    description,
    ...restProps
  }: FieldProps &
    Omit<PassedAttributes<HTMLInputAttributes>, 'type' | 'files'> & {
      type?: 'text' | 'email' | 'password' | 'search' | 'tel' | 'url';
    } = $props();
</script>

<FormField
  {name}
  {label}
  {description}
>
  {#snippet control(attributes, field)}
    <Input
      {...restProps}
      {...attributes}
      value={field.state.value}
      oninput={(event) => field.handleChange(event.currentTarget.value)}
    />
  {/snippet}
</FormField>
