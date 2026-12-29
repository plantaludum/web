<script lang="ts">
  import { LinkPreview as HoverCardPrimitive } from 'bits-ui';

  let { ref = $bindable(null), children, child: trigger, ...restProps }: HoverCardPrimitive.TriggerProps = $props();

  /** The primitive announces its link as a button: the role is left to the element. */
  const withoutRole = (props: Record<string, unknown>) => ({ ...props, role: undefined });
</script>

<HoverCardPrimitive.Trigger
  bind:ref
  data-slot="hover-card-trigger"
  {...restProps}
>
  {#snippet child({ props })}
    {#if trigger}
      {@render trigger({ props: withoutRole(props) })}
    {:else}
      <a {...withoutRole(props)}>{@render children?.()}</a>
    {/if}
  {/snippet}
</HoverCardPrimitive.Trigger>
