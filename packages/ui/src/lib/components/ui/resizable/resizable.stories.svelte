<script
  module
  lang="ts"
>
  import { expect, waitFor } from 'storybook/test';
  import type { Page } from '../../../../../test/surfaces.js';
  import preview from '../../../../../.storybook/preview.js';
  import * as Resizable from './index.js';

  const { Story } = preview.meta({ title: 'Structure/Resizable', component: Resizable.PaneGroup });

  const checkKeyboard =
    (axis: 'width' | 'height', key: string) =>
    async ({ canvas, userEvent }: Page) => {
      const list = canvas.getByText('List').parentElement!;
      const before = list.getBoundingClientRect()[axis];
      await userEvent.tab();
      await expect(canvas.getByRole('separator', { name: 'Resize the list' })).toHaveFocus();
      await userEvent.keyboard(key);
      await waitFor(() => expect(list.getBoundingClientRect()[axis]).toBeGreaterThan(before));
    };
</script>

{#snippet panes(direction: 'horizontal' | 'vertical', withHandle: boolean)}
  <Resizable.PaneGroup
    {direction}
    class="h-48! max-w-md rounded-lg border"
  >
    <Resizable.Pane
      defaultSize={50}
      minSize={20}
    >
      <p class="p-4 text-sm">List</p>
    </Resizable.Pane>
    <Resizable.Handle
      {withHandle}
      aria-label="Resize the list"
    />
    <Resizable.Pane
      defaultSize={50}
      minSize={20}
    >
      <p class="p-4 text-sm">Map</p>
    </Resizable.Pane>
  </Resizable.PaneGroup>
{/snippet}

<Story
  name="Horizontal"
  play={checkKeyboard('width', '{ArrowRight}')}
>
  {#snippet template()}{@render panes('horizontal', false)}{/snippet}
</Story>

<Story
  name="Horizontal with a grip"
  play={checkKeyboard('width', '{ArrowRight}')}
>
  {#snippet template()}{@render panes('horizontal', true)}{/snippet}
</Story>

<Story
  name="Vertical"
  play={checkKeyboard('height', '{ArrowDown}')}
>
  {#snippet template()}{@render panes('vertical', false)}{/snippet}
</Story>

<Story
  name="Vertical with a grip"
  play={checkKeyboard('height', '{ArrowDown}')}
>
  {#snippet template()}{@render panes('vertical', true)}{/snippet}
</Story>
