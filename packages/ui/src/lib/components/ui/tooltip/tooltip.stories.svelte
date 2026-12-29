<script
  module
  lang="ts"
>
  import { expect, screen, waitFor } from 'storybook/test';
  import type { Page } from '../../../../../test/surfaces.js';
  import preview from '../../../../../.storybook/preview.js';
  import TrashIcon from '@lucide/svelte/icons/trash-2';
  import { Button } from '../button/index.js';
  import * as Tooltip from './index.js';

  const { Story } = preview.meta({ title: 'Surfaces/Tooltip', component: Tooltip.Root });

  type Side = 'top' | 'right' | 'bottom' | 'left';

  const isBeside: Record<Side, (tooltip: DOMRect, trigger: DOMRect) => boolean> = {
    top: (tooltip, trigger) => tooltip.bottom <= trigger.top,
    right: (tooltip, trigger) => tooltip.left >= trigger.right,
    bottom: (tooltip, trigger) => tooltip.top >= trigger.bottom,
    left: (tooltip, trigger) => tooltip.right <= trigger.left,
  };

  const checkSide =
    (side: Side) =>
    async ({ canvas }: Page) => {
      const trigger = canvas.getByRole('button');
      trigger.focus();
      const tooltip = await screen.findByText('Delete the sighting');
      await waitFor(() =>
        expect(isBeside[side](tooltip.getBoundingClientRect(), trigger.getBoundingClientRect())).toBe(true),
      );
    };
</script>

{#snippet sided(side: Side)}
  <div class="flex justify-center px-40 py-16">
    <Tooltip.Provider delayDuration={0}>
      <Tooltip.Root>
        <Tooltip.Trigger>
          {#snippet child({ props })}<Button
              {...props}
              variant="outline"
            >
              Delete
            </Button>{/snippet}
        </Tooltip.Trigger>
        <Tooltip.Content {side}>Delete the sighting</Tooltip.Content>
      </Tooltip.Root>
    </Tooltip.Provider>
  </div>
{/snippet}

<Story
  name="Used with the keyboard"
  play={async ({ canvas, userEvent }) => {
    const trigger = canvas.getByRole('button', { name: 'Delete' });
    await userEvent.tab();
    await expect(trigger).toHaveFocus();
    await waitFor(() => expect(screen.getByText('Delete the sighting')).toBeVisible());
    await expect(trigger).toHaveAccessibleDescription('Delete the sighting');
    await userEvent.keyboard('{Escape}');
    await waitFor(() => expect(screen.queryByText('Delete the sighting')).not.toBeInTheDocument());
    await expect(trigger).toHaveFocus();
  }}
>
  {#snippet template()}
    <Tooltip.Provider delayDuration={0}>
      <Tooltip.Root>
        <Tooltip.Trigger>
          {#snippet child({ props })}
            <Button
              {...props}
              variant="outline"
              size="icon"
              aria-label="Delete"
            >
              <TrashIcon />
            </Button>
          {/snippet}
        </Tooltip.Trigger>
        <Tooltip.Content>Delete the sighting</Tooltip.Content>
      </Tooltip.Root>
    </Tooltip.Provider>
  {/snippet}
</Story>

<Story
  name="Top"
  play={checkSide('top')}
>
  {#snippet template()}{@render sided('top')}{/snippet}
</Story>

<Story
  name="Right"
  play={checkSide('right')}
>
  {#snippet template()}{@render sided('right')}{/snippet}
</Story>

<Story
  name="Bottom"
  play={checkSide('bottom')}
>
  {#snippet template()}{@render sided('bottom')}{/snippet}
</Story>

<Story
  name="Left"
  play={checkSide('left')}
>
  {#snippet template()}{@render sided('left')}{/snippet}
</Story>
