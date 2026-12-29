<script
  module
  lang="ts"
>
  import { expect } from 'storybook/test';
  import preview from '../../../../../.storybook/preview.js';
  import CheckIcon from '@lucide/svelte/icons/check';
  import { Spinner } from '../spinner/index.js';
  import { Badge } from './index.js';

  const variants = ['default', 'secondary', 'destructive', 'outline', 'ghost', 'link'] as const;

  const { Story } = preview.meta({ title: 'Display/Badge', component: Badge });
</script>

<Story name="Variants">
  {#snippet template()}
    <div class="flex flex-col gap-4">
      <div class="flex flex-wrap gap-2">
        {#each variants as variant (variant)}
          <Badge {variant}>{variant}</Badge>
        {/each}
      </div>
      <div class="flex flex-wrap gap-2">
        <Badge><CheckIcon data-icon="inline-start" /> Done</Badge>
        <Badge variant="secondary"><Spinner data-icon="inline-start" /> In progress</Badge>
        <Badge
          variant="outline"
          aria-invalid="true"
        >
          In error
        </Badge>
      </div>
    </div>
  {/snippet}
</Story>

<Story
  name="Links"
  play={async ({ canvas, userEvent }) => {
    await userEvent.tab();
    await expect(canvas.getByRole('link', { name: 'default' })).toHaveFocus();
  }}
>
  {#snippet template()}
    <div class="flex flex-wrap gap-2">
      {#each variants as variant (variant)}
        <Badge
          {variant}
          href="#badge"
        >
          {variant}
        </Badge>
      {/each}
    </div>
  {/snippet}
</Story>
