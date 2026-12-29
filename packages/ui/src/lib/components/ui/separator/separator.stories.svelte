<script
  module
  lang="ts"
>
  import { expect } from 'storybook/test';
  import preview from '../../../../../.storybook/preview.js';
  import { Separator } from './index.js';

  const { Story } = preview.meta({ title: 'Display/Separator', component: Separator });
</script>

<Story
  name="Horizontal and vertical"
  play={async ({ canvas }) => {
    const [horizontal, vertical] = canvas.getAllByRole('separator');
    await expect(horizontal!.getBoundingClientRect().height).toBe(1);
    await expect(vertical!.getBoundingClientRect().width).toBe(1);
  }}
>
  {#snippet template()}
    <div class="flex max-w-xs flex-col gap-4 text-sm">
      <p>Leaves</p>
      <Separator />
      <div class="flex h-5 items-center gap-4">
        <span>Flowers</span>
        <Separator orientation="vertical" />
        <span>Fruits</span>
      </div>
    </div>
  {/snippet}
</Story>
