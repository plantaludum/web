<script lang="ts">
  import { Command as CommandPrimitive } from 'bits-ui';
  import { cn } from '#lib/utils.js';

  let {
    ref = $bindable(null),
    class: className,
    children,
    ...restProps
  }: Omit<CommandPrimitive.EmptyProps, 'child'> = $props();
</script>

<CommandPrimitive.Empty
  bind:ref
  data-slot="command-empty"
  class={cn('py-6 text-center text-sm', className)}
  {...restProps}
>
  {#snippet child({ props })}
    <!-- A list box may hold options only. -->
    <div
      {...props}
      role="option"
      aria-selected="false"
      aria-disabled="true"
    >
      {@render children?.()}
    </div>
  {/snippet}
</CommandPrimitive.Empty>
