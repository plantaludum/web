<script
  lang="ts"
  module
>
  import type { HTMLInputAttributes } from 'svelte/elements';

  export interface ComboboxOption {
    value: string;
    label: string;
    disabled?: boolean;
  }

  export type ComboboxProps = Pick<
    HTMLInputAttributes,
    'placeholder' | 'aria-label' | 'aria-labelledby' | 'aria-describedby' | 'aria-invalid' | 'onblur'
  > & {
    id?: string;
    options: ComboboxOption[];
    name?: string;
    disabled?: boolean;
    required?: boolean;
    open?: boolean;
    class?: string;
  } & (
      | { type?: 'single'; value?: string; onValueChange?: (value: string) => void }
      | { type: 'multiple'; value?: string[]; onValueChange?: (value: string[]) => void }
    );

  /** Without case and accents, so that "paquerette" finds "Pâquerette". */
  const normalize = (text: string) =>
    text
      .normalize('NFD')
      .replace(/\p{Diacritic}/gu, '')
      .toLowerCase();
</script>

<script lang="ts">
  import { Combobox as ComboboxPrimitive } from 'bits-ui';
  import ChevronDownIcon from '@lucide/svelte/icons/chevron-down';
  import XIcon from '@lucide/svelte/icons/x';
  import * as InputGroup from '#lib/components/ui/input-group/index.js';
  import * as Select from '#lib/components/ui/select/index.js';
  import { useLabels } from '#lib/labels/context.js';
  import { cn } from '#lib/utils.js';

  let {
    options,
    type = 'single',
    value = $bindable(),
    onValueChange,
    open = $bindable(false),
    name,
    disabled = false,
    required = false,
    class: className,
    ...inputProps
  }: ComboboxProps = $props();

  const text = useLabels();

  let group = $state<HTMLElement | null>(null);
  let input = $state<HTMLElement | null>(null);
  /** What the user has typed since the list opened. The label of a chosen value is not a search. */
  let search = $state<string>();

  const values = $derived(Array.isArray(value) ? value : value ? [value] : []);
  const chosen = $derived(
    values.map((one) => options.find((option) => option.value === one) ?? { value: one, label: one }),
  );
  const inputValue = $derived(search ?? (type === 'single' ? (chosen[0]?.label ?? '') : ''));
  const visible = $derived(options.filter(({ label }) => normalize(label).includes(normalize(search ?? ''))));

  const change = (next: string | string[]) => {
    value = next;
    search = undefined;
    (onValueChange as ((value: string | string[]) => void) | undefined)?.(next);
  };

  const clear = () => {
    change('');
    input?.focus();
  };

  const remove = (removed: string) => {
    change(values.filter((one) => one !== removed));
    input?.focus();
  };
</script>

<!--
Discriminated unions and destructuring (required for $bindable) do not get along: `type` and
`value` are cast to those of a single combobox, whatever the type is.
-->
<ComboboxPrimitive.Root
  type={type as 'single'}
  bind:value={() => (type === 'multiple' ? values : (values[0] ?? '')) as string, change}
  bind:open
  onOpenChange={(isOpen) => {
    if (!isOpen) search = undefined;
  }}
  {inputValue}
  {name}
  {disabled}
  {required}
  items={options}
>
  <InputGroup.Root
    bind:ref={group}
    data-slot="combobox"
    aria-disabled={disabled || undefined}
    class={cn(
      type === 'multiple' && 'h-auto min-h-9 flex-wrap gap-1.5 py-1.25',
      type === 'multiple' && chosen.length > 0 && 'ps-1.5',
      className,
    )}
  >
    {#if type === 'multiple'}
      {#each chosen as option (option.value)}
        <span
          data-slot="combobox-chip"
          class="bg-muted text-label-xs flex h-5.5 items-center gap-0.5 rounded-sm ps-2"
        >
          {option.label}
          <InputGroup.Button
            size="icon-xs"
            class="size-5"
            {disabled}
            aria-label={text.labels.remove(option.label)}
            onclick={() => remove(option.value)}
          >
            <XIcon class="size-3" />
          </InputGroup.Button>
        </span>
      {/each}
    {/if}
    <ComboboxPrimitive.Input
      bind:ref={input}
      {...inputProps}
      onclick={() => {
        open = true;
      }}
      onkeydown={(event) => {
        const last = values.at(-1);
        if (type === 'multiple' && event.key === 'Backspace' && !inputValue && last) remove(last);
      }}
    >
      {#snippet child({ props })}
        <InputGroup.Input
          {...props}
          bind:value={
            () => inputValue,
            (typed) => {
              search = typed;
              open = true;
            }
          }
          autocomplete="off"
          class={cn('min-w-16', type === 'multiple' && 'h-5.5', type === 'multiple' && chosen.length > 0 && 'ps-0')}
        />
      {/snippet}
    </ComboboxPrimitive.Input>
    <InputGroup.Addon
      align="inline-end"
      class={cn('pr-1.5', type === 'multiple' && 'py-0')}
    >
      {#if type === 'single' && chosen.length > 0}
        <InputGroup.Button
          size="icon-xs"
          {disabled}
          aria-label={text.labels.clear}
          onclick={clear}
        >
          <XIcon />
        </InputGroup.Button>
      {:else}
        <ComboboxPrimitive.Trigger
          tabindex={-1}
          aria-label={text.labels.suggestions}
          class="flex size-6 items-center justify-center"
        >
          <ChevronDownIcon class="size-4" />
        </ComboboxPrimitive.Trigger>
      {/if}
    </InputGroup.Addon>
  </InputGroup.Root>

  <!-- The focus stays in the field, so the empty state of the list is announced from here. -->
  <span
    role="status"
    class="sr-only"
  >
    {open && visible.length === 0 ? text.labels.noResult : ''}
  </span>

  <ComboboxPrimitive.Portal>
    <ComboboxPrimitive.Content
      customAnchor={group}
      sideOffset={4}
      aria-label={text.labels.suggestions}
      data-slot="combobox-content"
      class="bg-popover text-popover-foreground ring-foreground/10 data-open:animate-in data-open:fade-in-0 data-open:zoom-in-95 data-closed:animate-out data-closed:fade-out-0 data-closed:zoom-out-95 z-50 max-h-72 w-(--bits-combobox-anchor-width) overflow-y-auto rounded-lg p-1 shadow-md ring-1 duration-100"
    >
      {#each visible as option (option.value)}
        <Select.Item {...option} />
      {:else}
        <!-- A list box may hold options only. -->
        <div
          role="option"
          aria-selected="false"
          aria-disabled="true"
          class="py-6 text-center text-sm"
        >
          {text.labels.noResult}
        </div>
      {/each}
    </ComboboxPrimitive.Content>
  </ComboboxPrimitive.Portal>
</ComboboxPrimitive.Root>
