<script
  module
  lang="ts"
>
  import preview from '../../../../../.storybook/preview.js';
  import { Skeleton } from './index.js';

  const { Story } = preview.meta({ title: 'Display/Skeleton', component: Skeleton });
</script>

<Story name="Line, circle and block">
  {#snippet template()}
    <div class="flex max-w-xs flex-col gap-4">
      <div class="flex items-center gap-4">
        <Skeleton class="size-12 rounded-full" />
        <div class="flex flex-1 flex-col gap-2">
          <Skeleton class="h-4 w-full" />
          <Skeleton class="h-4 w-2/3" />
        </div>
      </div>
      <Skeleton class="h-32 w-full rounded-xl" />
    </div>
  {/snippet}
</Story>
