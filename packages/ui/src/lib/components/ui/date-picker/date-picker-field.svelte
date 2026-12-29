<script lang="ts">
  import { Popover as PopoverPrimitive } from 'bits-ui';
  import CalendarIcon from '@lucide/svelte/icons/calendar';
  import * as InputGroup from '#lib/components/ui/input-group/index.js';
  import { cn } from '#lib/utils.js';
  import type { Snippet } from 'svelte';
  import type { HTMLAttributes } from 'svelte/elements';
  import type { DatePickerFieldProps } from './types.js';

  let {
    ref = $bindable(null),
    groupProps,
    text,
    open,
    id,
    disabled = false,
    class: className,
    onblur,
    'aria-label': ariaLabel,
    'aria-labelledby': labelledBy,
    'aria-describedby': describedBy,
    children,
  }: DatePickerFieldProps & {
    ref?: HTMLElement | null;
    /** What the field of bits-ui sets on its element, its id included. */
    groupProps: Record<string, unknown>;
    /** The name of the button, and of the field when it has no label. */
    text: string;
    open: boolean;
    /** The segments. They repeat the name of the field, from the id of the element that holds it. */
    children: Snippet<[string]>;
  } = $props();

  const uid = $props.id();

  let labelId = $state<string>();

  const nameId = $derived(labelledBy ?? (ariaLabel ? undefined : labelId));

  const focusSegment = () => ref?.querySelector<HTMLElement>('[role="spinbutton"]')?.focus();
</script>

<InputGroup.Root
  {...groupProps as HTMLAttributes<HTMLDivElement>}
  bind:ref
  data-slot="date-picker"
  aria-label={nameId ? undefined : (ariaLabel ?? text)}
  aria-labelledby={nameId}
  aria-describedby={describedBy}
  class={cn('text-body-base md:text-body-sm cursor-text', disabled && 'pointer-events-none', className)}
  onclick={(event) => {
    if (!(event.target as Element).closest('button, [role="spinbutton"]')) focusSegment();
  }}
  onfocusout={(event) => {
    if (!open && !ref?.contains(event.relatedTarget as Node | null)) onblur?.(event);
  }}
>
  <!-- A label can only point to a native control: this one hands the focus over to the segments. -->
  <input
    {id}
    {disabled}
    tabindex="-1"
    aria-hidden="true"
    class="sr-only"
    onfocus={focusSegment}
    {@attach (input) => {
      const [label] = input.labels ?? [];
      if (label) labelId = label.id ||= `${uid}-label`;
    }}
  />
  <div class="flex min-w-0 flex-1 items-center overflow-hidden ps-2.5 whitespace-pre">
    {@render children(nameId ?? String(groupProps.id))}
  </div>
  <InputGroup.Addon
    align="inline-end"
    class="pr-1.5"
  >
    <PopoverPrimitive.Trigger
      {disabled}
      aria-label={text}
    >
      {#snippet child({ props })}
        <InputGroup.Button
          {...props}
          size="icon-xs"
        >
          <CalendarIcon />
        </InputGroup.Button>
      {/snippet}
    </PopoverPrimitive.Trigger>
  </InputGroup.Addon>
</InputGroup.Root>
