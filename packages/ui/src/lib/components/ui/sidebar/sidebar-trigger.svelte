<script lang="ts">
  import PanelLeftIcon from '@lucide/svelte/icons/panel-left';
  import { Button } from '#lib/components/ui/button/index.js';
  import { useLabels } from '#lib/labels/context.js';
  import { cn } from '#lib/utils.js';
  import { useSidebar } from './context.svelte.js';
  import type { ComponentProps } from 'svelte';

  let {
    ref = $bindable(null),
    class: className,
    onclick,
    ...restProps
  }: ComponentProps<typeof Button> & {
    onclick?: (e: MouseEvent) => void;
  } = $props();

  const text = useLabels();

  const sidebar = useSidebar();

  const expanded = $derived(sidebar.isMobile ? sidebar.openMobile : sidebar.open);
</script>

<Button
  bind:ref
  data-sidebar="trigger"
  data-slot="sidebar-trigger"
  variant="ghost"
  size="icon-sm"
  class={cn('aria-expanded:not-hover:not-active:bg-transparent', className)}
  type="button"
  aria-expanded={expanded}
  onclick={(e) => {
    onclick?.(e);
    sidebar.toggle();
  }}
  {...restProps}
>
  <PanelLeftIcon class="cn-rtl-flip" />
  <span class="sr-only">{text.labels.toggleSidebar}</span>
</Button>
