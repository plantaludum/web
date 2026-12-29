<script
  module
  lang="ts"
>
  import { expect, waitFor } from 'storybook/test';
  import preview from '../../../../../.storybook/preview.js';
  import ChevronsUpDownIcon from '@lucide/svelte/icons/chevrons-up-down';
  import { Button } from '../button/index.js';
  import * as Collapsible from './index.js';

  const { Story } = preview.meta({ title: 'Structure/Collapsible', component: Collapsible.Root });
</script>

{#snippet collapsible(open: boolean)}
  <Collapsible.Root
    {open}
    class="flex max-w-xs flex-col gap-2 text-sm"
  >
    <div class="flex items-center justify-between">
      <span class="text-label-sm">3 synonyms</span>
      <Collapsible.Trigger>
        {#snippet child({ props })}
          <Button
            {...props}
            variant="ghost"
            size="icon-sm"
            aria-label="Synonyms"
          >
            <ChevronsUpDownIcon />
          </Button>
        {/snippet}
      </Collapsible.Trigger>
    </div>
    <Collapsible.Content class="rounded-md border px-3 py-2">
      <i class="text-scientific-name-sm">Bellis hybrida</i>
    </Collapsible.Content>
  </Collapsible.Root>
{/snippet}

<Story
  name="Closed"
  play={async ({ canvas, userEvent }) => {
    const header = canvas.getByRole('button', { name: 'Synonyms' });
    await expect(header).toHaveAttribute('aria-expanded', 'false');
    header.focus();
    await userEvent.keyboard('{Enter}');
    await expect(header).toHaveAttribute('aria-expanded', 'true');
    await waitFor(() => expect(canvas.getByText('Bellis hybrida')).toBeVisible());
    await userEvent.keyboard(' ');
    await expect(header).toHaveAttribute('aria-expanded', 'false');
  }}
>
  {#snippet template()}{@render collapsible(false)}{/snippet}
</Story>

<Story name="Open">
  {#snippet template()}{@render collapsible(true)}{/snippet}
</Story>
