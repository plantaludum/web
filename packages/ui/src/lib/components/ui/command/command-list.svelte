<script lang="ts">
  import { Command as CommandPrimitive } from 'bits-ui';
  import { useLabels } from '#lib/labels/context.js';
  import { cn } from '#lib/utils.js';

  let { ref = $bindable(null), class: className, children, ...restProps }: CommandPrimitive.ListProps = $props();

  const text = useLabels();
</script>

<CommandPrimitive.List
  bind:ref
  data-slot="command-list"
  aria-label={text.labels.suggestions}
  class={cn('no-scrollbar max-h-72 scroll-py-1 overflow-x-hidden overflow-y-auto outline-none', className)}
  {...restProps}
>
  <!-- Without a viewport, the field does not say which list it controls. -->
  <CommandPrimitive.Viewport>{@render children?.()}</CommandPrimitive.Viewport>
</CommandPrimitive.List>
