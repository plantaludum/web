<script lang="ts">
  import type { Option } from '#lib/utils/options.ts';
  import * as NativeSelect from '@plantaludum/ui/native-select';
  import FormField from './FormField.svelte';
  import type { FieldProps } from '../types.ts';

  let {
    name,
    label,
    description,
    options,
  }: FieldProps & {
    options: Option[];
  } = $props();
</script>

<FormField
  {name}
  {label}
  {description}
>
  {#snippet control(attributes, field)}
    <NativeSelect.Root
      {...attributes}
      class="w-full"
      value={field.state.value}
      onchange={(event) => field.handleChange(event.currentTarget.value)}
    >
      {#each options as option (option.value)}
        <NativeSelect.Option value={option.value}>{option.label}</NativeSelect.Option>
      {/each}
    </NativeSelect.Root>
  {/snippet}
</FormField>
