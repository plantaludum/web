<script
  module
  lang="ts"
>
  import preview from '../../../../../.storybook/preview.js';
  import { checkModal, openWithKeyboard } from '../../../../../test/surfaces.js';
  import { Button } from '../button/index.js';
  import * as Sheet from './index.js';

  const { Story } = preview.meta({ title: 'Surfaces/Sheet', component: Sheet.Root });
</script>

{#snippet sheet(side: 'top' | 'right' | 'bottom' | 'left')}
  <Sheet.Root>
    <Sheet.Trigger>
      {#snippet child({ props })}<Button
          {...props}
          variant="outline"
        >
          Filters
        </Button>{/snippet}
    </Sheet.Trigger>
    <Sheet.Content {side}>
      <Sheet.Header>
        <Sheet.Title>Filters</Sheet.Title>
        <Sheet.Description>Choose the plants to show.</Sheet.Description>
      </Sheet.Header>
      <Sheet.Footer>
        <Button>Apply</Button>
        <Sheet.Close>
          {#snippet child({ props })}<Button
              {...props}
              variant="outline"
            >
              Cancel
            </Button>{/snippet}
        </Sheet.Close>
      </Sheet.Footer>
    </Sheet.Content>
  </Sheet.Root>
{/snippet}

<Story
  name="Used with the keyboard"
  play={(page) => checkModal(page, 'Filters')}
>
  {#snippet template()}{@render sheet('right')}{/snippet}
</Story>

<Story
  name="Right"
  play={async (page) => {
    await openWithKeyboard(page, 'Filters', 'dialog');
  }}
>
  {#snippet template()}{@render sheet('right')}{/snippet}
</Story>

<Story
  name="Left"
  play={async (page) => {
    await openWithKeyboard(page, 'Filters', 'dialog');
  }}
>
  {#snippet template()}{@render sheet('left')}{/snippet}
</Story>

<Story
  name="Top"
  play={async (page) => {
    await openWithKeyboard(page, 'Filters', 'dialog');
  }}
>
  {#snippet template()}{@render sheet('top')}{/snippet}
</Story>

<Story
  name="Bottom"
  play={async (page) => {
    await openWithKeyboard(page, 'Filters', 'dialog');
  }}
>
  {#snippet template()}{@render sheet('bottom')}{/snippet}
</Story>
