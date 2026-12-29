<script
  module
  lang="ts"
>
  import { expect } from 'storybook/test';
  import preview from '../../../../../.storybook/preview.js';
  import leaf from '../../../../../test/leaf.svg';
  import { AspectRatio } from './index.js';

  const ratios = [
    ['1:1', 1],
    ['4:3', 4 / 3],
    ['16:9', 16 / 9],
    ['21:9', 21 / 9],
    ['9:16', 9 / 16],
  ] as const;

  const { Story } = preview.meta({ title: 'Display/Aspect Ratio', component: AspectRatio });
</script>

<Story
  name="Ratios"
  play={async ({ canvas }) => {
    for (const [name, ratio] of ratios) {
      const box = canvas.getByRole('img', { name: `Leaf in ${name}` }).getBoundingClientRect();
      await expect(box.width / box.height).toBeCloseTo(ratio, 1);
    }
  }}
>
  {#snippet template()}
    <div class="flex flex-wrap items-start gap-4">
      {#each ratios as [name, ratio] (name)}
        <div class="w-40">
          <AspectRatio
            {ratio}
            class="overflow-hidden rounded-lg"
          >
            <img
              src={leaf}
              alt="Leaf in {name}"
              class="size-full object-cover"
            />
          </AspectRatio>
        </div>
      {/each}
    </div>
  {/snippet}
</Story>
