<script lang="ts">
  import PaperclipIcon from '@lucide/svelte/icons/paperclip';
  import XIcon from '@lucide/svelte/icons/x';
  import { buttonVariants } from '#lib/components/ui/button/index.js';
  import * as Field from '#lib/components/ui/field/index.js';
  import * as InputGroup from '#lib/components/ui/input-group/index.js';
  import { useLabels } from '#lib/labels/context.js';
  import { cn } from '#lib/utils.js';
  import { refusalOf } from './file-limits.js';
  import FilePicker from './file-picker.svelte';
  import type { FileFieldProps } from './types.js';

  let {
    value = $bindable(),
    onValueChange,
    accept,
    maxSize,
    disabled = false,
    class: className,
    'aria-describedby': describedBy,
    'aria-invalid': invalid,
    ...pickerProps
  }: FileFieldProps & {
    /** An accepted file. A refused one shows its error and leaves the value as it was. */
    value?: File;
    onValueChange?: (value: File | undefined) => void;
  } = $props();

  const uid = $props.id();
  const text = useLabels();

  let input = $state<HTMLInputElement | null>(null);
  let dragging = $state(false);
  let refused = $state.raw<File>();

  const error = $derived(refused && refusalOf(refused, { accept, maxSize }, text));

  const change = (next: File | undefined) => {
    refused = undefined;
    value = next;
    onValueChange?.(next);
  };

  const pick = ([file]: File[]) => {
    if (!file) return;
    if (refusalOf(file, { accept, maxSize }, text)) refused = file;
    else change(file);
  };
</script>

<div
  data-slot="file-input"
  class={cn('flex w-full flex-col gap-2', className)}
>
  <InputGroup.Root
    aria-disabled={disabled || undefined}
    data-dragging={dragging || undefined}
    class="data-dragging:border-ring data-dragging:bg-accent"
  >
    <InputGroup.Addon><PaperclipIcon /></InputGroup.Addon>
    <span
      id="{uid}-value"
      class={cn('text-body-sm min-w-0 flex-1 truncate ps-2', value ? 'text-foreground' : 'text-muted-foreground')}
    >
      {value?.name ?? text.labels.noFile}
    </span>
    <FilePicker
      bind:ref={input}
      bind:dragging
      data-slot="input-group-control"
      {...pickerProps}
      files={value ? [value] : []}
      onpick={pick}
      onreset={() => change(undefined)}
      browseId="{uid}-browse"
      browse={text.labels.browse}
      {accept}
      {disabled}
      aria-invalid={error ? 'true' : invalid}
      aria-describedby={cn(describedBy, error && `${uid}-error`, `${uid}-value`)}
    />
    <InputGroup.Addon
      align="inline-end"
      class="gap-1 pr-1.25"
    >
      {#if value}
        <InputGroup.Button
          size="icon-xs"
          class="relative z-10"
          {disabled}
          aria-label={text.labels.remove(value.name)}
          onclick={() => {
            change(undefined);
            input?.focus();
          }}
        >
          <XIcon />
        </InputGroup.Button>
      {/if}
      <span
        id="{uid}-browse"
        class={cn(
          buttonVariants({ variant: 'outline', size: 'xs' }),
          'group-has-[[type=file]:enabled:hover]/input-group:bg-muted',
        )}
      >
        {text.labels.browse}
      </span>
    </InputGroup.Addon>
  </InputGroup.Root>
  {#if error}
    <Field.Error
      id="{uid}-error"
      errors={[{ message: error }]}
    />
  {/if}
</div>
