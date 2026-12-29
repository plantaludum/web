<script lang="ts">
  import { Command as CommandPrimitive } from 'bits-ui';
  import { useLabels } from '#lib/labels/context.js';
  import { cn } from '#lib/utils.js';

  export type CommandRootApi = CommandPrimitive.Root;

  let {
    api = $bindable(null),
    ref = $bindable(null),
    value = $bindable(''),
    class: className,
    label,
    onStateChange,
    children,
    ...restProps
  }: CommandPrimitive.RootProps & {
    api?: CommandRootApi | null;
  } = $props();

  const text = useLabels();

  let empty = $state(false);
</script>

<CommandPrimitive.Root
  bind:this={api}
  bind:value
  bind:ref
  data-slot="command"
  class={cn('bg-popover text-popover-foreground flex size-full flex-col overflow-hidden rounded-xl! p-1', className)}
  label={label ?? text.labels.commandPalette}
  onStateChange={(state) => {
    empty = state.filtered.count === 0;
    onStateChange?.(state);
  }}
  {...restProps}
>
  {@render children?.()}
  <!-- The focus stays in the field, so the empty state of the list is announced from here. -->
  <span
    role="status"
    class="sr-only"
  >
    {empty ? text.labels.noResult : ''}
  </span>
</CommandPrimitive.Root>
