<script lang="ts">
  import { PinInput as InputOTPPrimitive } from 'bits-ui';
  import { cn } from '#lib/utils.js';

  let { ref = $bindable(null), cell, class: className, ...restProps }: InputOTPPrimitive.CellProps = $props();
</script>

<InputOTPPrimitive.Cell
  {cell}
  bind:ref
  data-slot="input-otp-slot"
  class={cn(
    'border-input bg-background data-[active=true]:border-ring aria-invalid:border-destructive aria-invalid:data-[active=true]:border-destructive aria-invalid:data-[active=true]:ring-destructive/50 text-body-sm data-[active=true]:ring-ring/50 relative flex size-9 items-center justify-center border-y border-r transition-colors first:rounded-l-lg first:border-l last:rounded-r-lg data-[active=true]:z-10 data-[active=true]:ring-3',
    className,
  )}
  {...restProps}
>
  {#snippet child({ props })}
    <div
      {...props}
      data-active={cell.isActive}
    >
      {cell.char}
      {#if cell.hasFakeCaret}
        <div class="pointer-events-none absolute inset-0 flex items-center justify-center">
          <div class="animate-caret-blink bg-foreground h-4 w-px duration-1000"></div>
        </div>
      {/if}
    </div>
  {/snippet}
</InputOTPPrimitive.Cell>
