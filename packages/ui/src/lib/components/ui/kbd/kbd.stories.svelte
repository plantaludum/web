<script
  module
  lang="ts"
>
  import { expect, screen, waitFor } from 'storybook/test';
  import preview from '../../../../../.storybook/preview.js';
  import { Button } from '../button/index.js';
  import * as Tooltip from '../tooltip/index.js';
  import { Kbd, KbdGroup } from './index.js';

  const { Story } = preview.meta({ title: 'Display/Kbd', component: Kbd });
</script>

<Story name="Keys">
  {#snippet template()}
    <div class="flex items-center gap-4">
      <Kbd>Esc</Kbd>
      <KbdGroup><Kbd>⌘</Kbd><Kbd>K</Kbd></KbdGroup>
    </div>
  {/snippet}
</Story>

<Story
  name="In a tooltip"
  play={async ({ canvas }) => {
    canvas.getByRole('button').focus();
    await waitFor(() => expect(screen.getByText('⌘S')).toBeVisible());
    await expect(canvas.getByRole('button')).toHaveAccessibleDescription(/Save/);
  }}
>
  {#snippet template()}
    <div class="flex justify-center pt-10">
      <Tooltip.Provider delayDuration={0}>
        <Tooltip.Root>
          <Tooltip.Trigger>
            {#snippet child({ props })}<Button
                {...props}
                variant="outline"
              >
                Save
              </Button>{/snippet}
          </Tooltip.Trigger>
          <Tooltip.Content>Save <Kbd>⌘S</Kbd></Tooltip.Content>
        </Tooltip.Root>
      </Tooltip.Provider>
    </div>
  {/snippet}
</Story>
