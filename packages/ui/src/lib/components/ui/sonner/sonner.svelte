<script lang="ts">
  import { useLabels } from '#lib/labels/context.js';
  import { mode } from 'mode-watcher';
  import { Toaster as Sonner, type ToasterProps as SonnerProps } from 'svelte-sonner';
  import CircleCheckIcon from '@lucide/svelte/icons/circle-check';
  import CircleXIcon from '@lucide/svelte/icons/circle-x';
  import InfoIcon from '@lucide/svelte/icons/info';
  import TriangleAlertIcon from '@lucide/svelte/icons/triangle-alert';
  import { Spinner } from '#lib/components/ui/spinner/index.js';

  let { ...restProps }: SonnerProps = $props();

  const text = useLabels();
</script>

<Sonner
  containerAriaLabel={text.labels.notifications}
  closeButtonAriaLabel={text.labels.closeToast}
  theme={mode.current}
  class="toaster group"
  style="font-family: var(--font-sans); --normal-bg: var(--color-popover); --normal-text: var(--color-popover-foreground); --normal-border: var(--color-border); --border-radius: 18px;"
  toastOptions={{
    classes: {
      toast: 'cn-toast',
      // The styles of sonner are outside the layers of Tailwind: only an important class wins.
      title: 'text-label-sm!',
      description: 'text-body-sm! text-muted-foreground!',
    },
  }}
  {...restProps}
>
  {#snippet loadingIcon()}
    <!-- The text of the toast is announced already. -->
    <Spinner
      role="presentation"
      aria-hidden="true"
      class="text-muted-foreground"
    />
  {/snippet}
  {#snippet successIcon()}
    <CircleCheckIcon class="text-success size-4" />
  {/snippet}
  {#snippet errorIcon()}
    <CircleXIcon class="text-destructive size-4" />
  {/snippet}
  {#snippet infoIcon()}
    <InfoIcon class="text-info size-4" />
  {/snippet}
  {#snippet warningIcon()}
    <TriangleAlertIcon class="text-warning size-4" />
  {/snippet}
</Sonner>
