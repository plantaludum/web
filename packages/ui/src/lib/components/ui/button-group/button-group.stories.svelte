<script
  module
  lang="ts"
>
  import preview from '../../../../../.storybook/preview.js';
  import ChevronDownIcon from '@lucide/svelte/icons/chevron-down';
  import SearchIcon from '@lucide/svelte/icons/search';
  import { Button } from '../button/index.js';
  import { Input } from '../input/index.js';
  import * as ButtonGroup from './index.js';

  const { Story } = preview.meta({ title: 'Forms/Button Group', component: ButtonGroup.Root });
</script>

<Story name="Buttons">
  {#snippet template()}
    <div class="flex flex-col items-start gap-6">
      <ButtonGroup.Root aria-label="Record">
        <Button variant="outline">Copy</Button>
        <Button variant="outline">Share</Button>
        <Button variant="outline">Archive</Button>
      </ButtonGroup.Root>
      <ButtonGroup.Root
        aria-label="Record, vertical"
        orientation="vertical"
      >
        <Button variant="outline">Copy</Button>
        <Button variant="outline">Share</Button>
      </ButtonGroup.Root>
    </div>
  {/snippet}
</Story>

<Story name="Split">
  {#snippet template()}
    <ButtonGroup.Root aria-label="Publish">
      <Button>Publish</Button>
      <ButtonGroup.Separator />
      <Button
        size="icon"
        aria-label="Other ways to publish"
      >
        <ChevronDownIcon />
      </Button>
    </ButtonGroup.Root>
  {/snippet}
</Story>

<Story name="With a text">
  {#snippet template()}
    <ButtonGroup.Root aria-label="Address">
      <ButtonGroup.Text>https://</ButtonGroup.Text>
      <Button variant="outline">Copy</Button>
    </ButtonGroup.Root>
  {/snippet}
</Story>

<Story name="With an input">
  {#snippet template()}
    <ButtonGroup.Root aria-label="Search">
      <Input
        aria-label="Plant"
        placeholder="Search a plant"
      />
      <Button
        variant="outline"
        size="icon"
        aria-label="Search"
      >
        <SearchIcon />
      </Button>
    </ButtonGroup.Root>
  {/snippet}
</Story>
