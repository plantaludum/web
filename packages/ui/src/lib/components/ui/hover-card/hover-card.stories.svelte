<script
  module
  lang="ts"
>
  import { expect, screen, waitFor } from 'storybook/test';
  import preview from '../../../../../.storybook/preview.js';
  import * as Avatar from '../avatar/index.js';
  import * as HoverCard from './index.js';

  const { Story } = preview.meta({ title: 'Surfaces/Hover Card', component: HoverCard.Root });
</script>

{#snippet card()}
  <HoverCard.Root
    openDelay={0}
    closeDelay={0}
  >
    <HoverCard.Trigger
      href="#daisy"
      class="text-primary underline underline-offset-4"
    >
      Daisy
    </HoverCard.Trigger>
    <HoverCard.Content class="flex gap-3">
      <Avatar.Root><Avatar.Fallback>BP</Avatar.Fallback></Avatar.Root>
      <div>
        <p><i class="text-scientific-name-base">Bellis perennis</i></p>
        <p class="text-body-sm text-muted-foreground">Flowers almost all year.</p>
      </div>
    </HoverCard.Content>
  </HoverCard.Root>
{/snippet}

<Story
  name="Used with the keyboard"
  play={async ({ canvas, userEvent }) => {
    await userEvent.tab();
    await expect(canvas.getByRole('link', { name: 'Daisy' })).toHaveFocus();
    await waitFor(() => expect(screen.getByText('Bellis perennis')).toBeVisible());
    await userEvent.keyboard('{Escape}');
    await waitFor(() => expect(screen.queryByText('Bellis perennis')).not.toBeInTheDocument());
    await expect(canvas.getByRole('link', { name: 'Daisy' })).toHaveFocus();
  }}
>
  {#snippet template()}{@render card()}{/snippet}
</Story>

<Story
  name="Open"
  play={async ({ userEvent }) => {
    await userEvent.tab();
    await waitFor(() => expect(screen.getByText('Bellis perennis')).toBeVisible());
  }}
>
  {#snippet template()}{@render card()}{/snippet}
</Story>
