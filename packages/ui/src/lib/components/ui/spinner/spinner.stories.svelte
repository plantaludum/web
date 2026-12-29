<script
  module
  lang="ts"
>
  import { expect } from 'storybook/test';
  import preview from '../../../../../.storybook/preview.js';
  import { Button } from '../button/index.js';
  import { Spinner } from './index.js';

  const { Story } = preview.meta({ title: 'Display/Spinner', component: Spinner });
</script>

<Story
  name="Sizes"
  play={async ({ canvas }) => {
    await expect(canvas.getAllByRole('status', { name: 'Loading' })).toHaveLength(4);
  }}
>
  {#snippet template()}
    <div class="flex items-center gap-4">
      <Spinner class="size-3" />
      <Spinner />
      <Spinner class="size-6" />
      <Button disabled><Spinner /> Loading</Button>
    </div>
  {/snippet}
</Story>

<Story
  name="In French"
  globals={{ locale: 'fr' }}
  play={async ({ canvas }) => {
    await expect(canvas.getByRole('status', { name: 'Chargement' })).toBeVisible();
  }}
/>
