<script
  module
  lang="ts"
>
  import { expect } from 'storybook/test';
  import preview from '../../../../../.storybook/preview.js';
  import { Progress } from './index.js';

  const { Story } = preview.meta({ title: 'Display/Progress', component: Progress });
</script>

<Story
  name="Values"
  play={async ({ canvas }) => {
    await expect(canvas.getByRole('progressbar', { name: '25 %' })).toHaveAttribute('aria-valuenow', '25');
  }}
>
  {#snippet template()}
    <div class="flex max-w-xs flex-col gap-6">
      {#each [0, 25, 50, 75, 100] as value (value)}
        <Progress
          {value}
          aria-label="{value} %"
        />
      {/each}
    </div>
  {/snippet}
</Story>
