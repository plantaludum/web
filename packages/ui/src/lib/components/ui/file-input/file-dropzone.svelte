<script lang="ts">
  import CloudUploadIcon from '@lucide/svelte/icons/cloud-upload';
  import FileCheckIcon from '@lucide/svelte/icons/file-check';
  import FileXIcon from '@lucide/svelte/icons/file-x';
  import XIcon from '@lucide/svelte/icons/x';
  import { Button, buttonVariants } from '#lib/components/ui/button/index.js';
  import * as Item from '#lib/components/ui/item/index.js';
  import { useLabels } from '#lib/labels/context.js';
  import { cn } from '#lib/utils.js';
  import { formatSize, refusalOf } from './file-limits.js';
  import FilePicker from './file-picker.svelte';
  import type { FileFieldProps } from './types.js';

  let {
    value = $bindable([]),
    onValueChange,
    description,
    accept,
    maxSize,
    disabled = false,
    class: className,
    'aria-describedby': describedBy,
    'aria-invalid': invalid,
    ...pickerProps
  }: FileFieldProps & {
    /** The accepted files. A refused one is listed with its error, and is not in the value. */
    value?: File[];
    onValueChange?: (value: File[]) => void;
    /** What can be chosen, in words, such as "PNG, JPG or PDF, up to 5 MB each". */
    description?: string;
  } = $props();

  const uid = $props.id();
  const text = useLabels();

  let input = $state<HTMLInputElement | null>(null);
  let dragging = $state(false);
  let refused = $state.raw<File[]>([]);

  const errors = $derived(refused.map((file) => ({ file, message: refusalOf(file, { accept, maxSize }, text) })));

  const change = (next: File[]) => {
    value = next;
    onValueChange?.(next);
  };

  const isSame = (a: File, b: File) => a.name === b.name && a.size === b.size && a.lastModified === b.lastModified;

  const pick = (files: File[]) => {
    if (files.length === 0) return;
    const isRefused = (file: File) => refusalOf(file, { accept, maxSize }, text) !== undefined;
    refused = files.filter(isRefused);
    const added = files.filter((file) => !isRefused(file) && !value.some((one) => isSame(one, file)));
    if (added.length > 0) change([...value, ...added]);
  };
</script>

{#snippet row(file: File, message: string | undefined, onremove: () => void)}
  <Item.Root
    variant="outline"
    role="listitem"
    class={cn('bg-background', message && 'border-destructive')}
  >
    <Item.Media variant="icon">
      {#if message}
        <FileXIcon class="text-destructive" />
      {:else}
        <FileCheckIcon class="text-success" />
      {/if}
    </Item.Media>
    <Item.Content class="min-w-0">
      <Item.Title class="block w-full truncate">{file.name}</Item.Title>
      <Item.Description class={cn(message && 'text-destructive')}>
        {message ?? formatSize(file.size, text.locale)}
      </Item.Description>
    </Item.Content>
    <Item.Actions>
      <Button
        variant="ghost"
        size="icon-sm"
        {disabled}
        aria-label={text.labels.remove(file.name)}
        onclick={() => {
          onremove();
          // The button that had the focus leaves the page.
          input?.focus();
        }}
      >
        <XIcon />
      </Button>
    </Item.Actions>
  </Item.Root>
{/snippet}

<div
  data-slot="file-dropzone"
  class={cn('flex w-full flex-col gap-3', className)}
>
  <div
    role="group"
    aria-disabled={disabled || undefined}
    data-slot="file-dropzone-area"
    data-dragging={dragging || undefined}
    class="group/file-dropzone border-input bg-muted/50 text-foreground has-[[type=file]:focus-visible]:border-ring has-[[type=file]:focus-visible]:ring-ring/50 has-[[type=file][aria-invalid=true]]:border-destructive has-[[type=file][aria-invalid=true]]:ring-destructive/50 data-dragging:border-ring data-dragging:bg-accent relative flex flex-col items-center rounded-lg border border-dashed px-6 py-8 text-center transition-colors has-disabled:opacity-50 has-[[type=file]:focus-visible]:border-solid has-[[type=file]:focus-visible]:ring-3"
  >
    <span class="bg-background mb-3 flex size-12 items-center justify-center rounded-full border">
      <CloudUploadIcon class="text-muted-foreground size-5" />
    </span>
    <p
      id="{uid}-title"
      class="text-label-base"
    >
      {text.labels.dropFiles}
    </p>
    {#if description}
      <p
        id="{uid}-description"
        class="text-body-sm text-muted-foreground mt-1"
      >
        {description}
      </p>
    {/if}
    <span
      id="{uid}-browse"
      class={cn(
        buttonVariants({ variant: 'outline', size: 'sm' }),
        'group-has-[[type=file]:enabled:hover]/file-dropzone:bg-muted mt-4',
      )}
    >
      {text.labels.chooseFiles}
    </span>
    <FilePicker
      bind:ref={input}
      bind:dragging
      {...pickerProps}
      files={value}
      onpick={pick}
      onreset={() => {
        refused = [];
        change([]);
      }}
      multiple
      titleId="{uid}-title"
      browseId="{uid}-browse"
      browse={text.labels.chooseFiles}
      {accept}
      {disabled}
      aria-invalid={invalid}
      aria-describedby={cn(describedBy, description && `${uid}-description`) || undefined}
    />
  </div>

  <span
    role="status"
    class="sr-only"
  >
    {errors.map(({ file, message }) => `${file.name}: ${message}`).join('. ')}
  </span>

  {#if value.length + errors.length > 0}
    <Item.Group class="gap-2">
      {#each value as file (file)}
        {@render row(file, undefined, () => change(value.filter((one) => one !== file)))}
      {/each}
      {#each errors as { file, message } (file)}
        {@render row(file, message, () => (refused = refused.filter((one) => one !== file)))}
      {/each}
    </Item.Group>
  {/if}
</div>
