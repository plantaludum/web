<script
  module
  lang="ts"
>
  import { expect, waitFor } from 'storybook/test';
  import preview from '../../../../../.storybook/preview.js';
  import { ScrollArea } from './index.js';

  const plants = Array.from({ length: 30 }, (_, index) => `Plant ${index + 1}`);

  const { Story } = preview.meta({ title: 'Structure/Scroll Area', component: ScrollArea });
</script>

<Story
  name="Vertical"
  play={async ({ canvasElement }) => {
    const viewport = canvasElement.querySelector('[data-slot="scroll-area-viewport"]')!;
    await expect(viewport.scrollHeight).toBeGreaterThan(viewport.clientHeight);
    await waitFor(() => expect(canvasElement.querySelector('[data-slot="scroll-area-scrollbar"]')).toBeVisible());
  }}
>
  {#snippet template()}
    <ScrollArea
      type="always"
      class="h-48 w-48 rounded-lg border"
    >
      <ul class="p-4 text-sm">
        {#each plants as plant (plant)}<li class="py-1">{plant}</li>{/each}
      </ul>
    </ScrollArea>
  {/snippet}
</Story>

<Story name="Horizontal">
  {#snippet template()}
    <ScrollArea
      type="always"
      orientation="horizontal"
      class="w-72 rounded-lg border"
    >
      <ul class="flex w-max gap-4 p-4 text-sm">
        {#each plants as plant (plant)}<li>{plant}</li>{/each}
      </ul>
    </ScrollArea>
  {/snippet}
</Story>

<Story name="Both">
  {#snippet template()}
    <ScrollArea
      type="always"
      orientation="both"
      class="h-48 w-72 rounded-lg border"
    >
      <ul class="w-[40rem] p-4 text-sm">
        {#each plants as plant (plant)}<li class="py-1">{plant}</li>{/each}
      </ul>
    </ScrollArea>
  {/snippet}
</Story>
