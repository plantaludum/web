<script lang="ts">
  import { cn, type WithElementRef } from '#lib/utils.js';
  import type { HTMLInputAttributes, HTMLInputTypeAttribute } from 'svelte/elements';

  type InputType = Exclude<HTMLInputTypeAttribute, 'file'>;

  type Props = WithElementRef<
    Omit<HTMLInputAttributes, 'type'> &
      ({ type: 'file'; files?: FileList | null } | { type?: InputType; files?: undefined })
  >;

  let {
    ref = $bindable(null),
    value = $bindable(),
    type,
    files = $bindable(),
    class: className,
    'data-slot': dataSlot = 'input',
    ...restProps
  }: Props = $props();
</script>

{#if type === 'file'}
  <input
    bind:this={ref}
    data-slot={dataSlot}
    class={cn(
      'border-input bg-background text-foreground placeholder:text-muted-foreground file:text-foreground focus-visible:border-ring aria-invalid:border-destructive aria-invalid:focus-visible:ring-destructive/50 text-body-base file:text-label-sm disabled:bg-muted md:text-body-sm focus-visible:ring-ring/50 h-9 w-full min-w-0 rounded-lg border px-3 py-1 transition-colors file:me-2 file:inline-flex file:h-6.5 file:border-0 file:bg-transparent focus-visible:ring-3 focus-visible:outline-hidden disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50',
      className,
    )}
    type="file"
    bind:files
    bind:value
    {...restProps}
  />
{:else}
  <input
    bind:this={ref}
    data-slot={dataSlot}
    class={cn(
      'border-input bg-background text-foreground placeholder:text-muted-foreground file:text-foreground focus-visible:border-ring aria-invalid:border-destructive aria-invalid:focus-visible:ring-destructive/50 text-body-base file:text-label-sm disabled:bg-muted md:text-body-sm focus-visible:ring-ring/50 h-9 w-full min-w-0 rounded-lg border px-3 py-1 transition-colors file:me-2 file:inline-flex file:h-6.5 file:border-0 file:bg-transparent focus-visible:ring-3 focus-visible:outline-hidden disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50',
      className,
    )}
    {type}
    bind:value
    {...restProps}
  />
{/if}
