<script lang="ts">
  import { useLabels } from '#lib/labels/context.js';
  import { cn } from '#lib/utils.js';
  import type { SVGAttributes } from 'svelte/elements';

  let {
    class: className,
    role = 'status',
    'aria-label': ariaLabel,
    ...restProps
  }: SVGAttributes<SVGSVGElement> = $props();

  const text = useLabels();
</script>

<!--
Drawn from the spinner of daisyUI (MIT). Its movement is written in CSS, not in SVG, so that the
reduced-motion rule of the theme stops it. The arc then keeps the length set on the circle.
-->
<svg
  xmlns="http://www.w3.org/2000/svg"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  {role}
  data-slot="spinner"
  aria-label={ariaLabel ?? text.labels.loading}
  class={cn('size-4 shrink-0', className)}
  {...restProps}
>
  <g class="animate-spinner-turn origin-center">
    <circle
      cx="12"
      cy="12"
      r="9.5"
      stroke-width="3"
      stroke-linecap="round"
      stroke-dasharray="42 150"
      class="animate-spinner-dash"
    />
  </g>
</svg>
