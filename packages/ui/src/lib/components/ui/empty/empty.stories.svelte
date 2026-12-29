<script
  module
  lang="ts"
>
  import preview from '../../../../../.storybook/preview.js';
  import LeafIcon from '@lucide/svelte/icons/leaf';
  import leaf from '../../../../../test/leaf.svg';
  import { Button } from '../button/index.js';
  import * as Empty from './index.js';

  const { Story } = preview.meta({ title: 'Display/Empty', component: Empty.Root });
</script>

<Story name="With an icon">
  {#snippet template()}
    <Empty.Root class="border">
      <Empty.Header>
        <Empty.Media variant="icon"><LeafIcon /></Empty.Media>
        <Empty.Title>No sighting yet</Empty.Title>
        <Empty.Description>The plants you find are shown here.</Empty.Description>
      </Empty.Header>
      <Empty.Content><Button>Add a sighting</Button></Empty.Content>
    </Empty.Root>
  {/snippet}
</Story>

<Story name="With an image, without a border">
  {#snippet template()}
    <Empty.Root>
      <Empty.Header>
        <Empty.Media>
          <img
            src={leaf}
            alt=""
            class="h-16 rounded-lg"
          />
        </Empty.Media>
        <Empty.Title>No sighting yet</Empty.Title>
        <Empty.Description>Read <a href="#help">how to add one</a>.</Empty.Description>
      </Empty.Header>
    </Empty.Root>
  {/snippet}
</Story>
