<script
  module
  lang="ts"
>
  import preview from '../../../../../.storybook/preview.js';
  import { checkModal, openWithKeyboard } from '../../../../../test/surfaces.js';
  import { Button } from '../button/index.js';
  import * as Drawer from './index.js';

  const { Story } = preview.meta({ title: 'Surfaces/Drawer', component: Drawer.Root });
</script>

{#snippet drawer(direction: 'top' | 'right' | 'bottom' | 'left')}
  <Drawer.Root {direction}>
    <Drawer.Trigger>
      {#snippet child({ props })}<Button
          {...props}
          variant="outline"
        >
          Goal
        </Button>{/snippet}
    </Drawer.Trigger>
    <Drawer.Content>
      <Drawer.Header>
        <Drawer.Title>Goal of the day</Drawer.Title>
        <Drawer.Description>How many plants you want to learn.</Drawer.Description>
      </Drawer.Header>
      <Drawer.Footer>
        <Button>Save</Button>
        <Drawer.Close>
          {#snippet child({ props })}<Button
              {...props}
              variant="outline"
            >
              Cancel
            </Button>{/snippet}
        </Drawer.Close>
      </Drawer.Footer>
    </Drawer.Content>
  </Drawer.Root>
{/snippet}

<Story
  name="Used with the keyboard"
  play={(page) => checkModal(page, 'Goal')}
>
  {#snippet template()}{@render drawer('bottom')}{/snippet}
</Story>

<Story
  name="Right"
  play={async (page) => {
    await openWithKeyboard(page, 'Goal', 'dialog');
  }}
>
  {#snippet template()}{@render drawer('right')}{/snippet}
</Story>

<Story
  name="Left"
  play={async (page) => {
    await openWithKeyboard(page, 'Goal', 'dialog');
  }}
>
  {#snippet template()}{@render drawer('left')}{/snippet}
</Story>

<Story
  name="Top"
  play={async (page) => {
    await openWithKeyboard(page, 'Goal', 'dialog');
  }}
>
  {#snippet template()}{@render drawer('top')}{/snippet}
</Story>

<Story
  name="Bottom"
  play={async (page) => {
    await openWithKeyboard(page, 'Goal', 'dialog');
  }}
>
  {#snippet template()}{@render drawer('bottom')}{/snippet}
</Story>
