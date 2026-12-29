<script
  module
  lang="ts"
>
  import preview from '../../../../../.storybook/preview.js';
  import { closeWithEscape, openWithKeyboard } from '../../../../../test/surfaces.js';
  import { Button } from '../button/index.js';
  import { Input } from '../input/index.js';
  import { Label } from '../label/index.js';
  import * as Popover from './index.js';

  const { Story } = preview.meta({ title: 'Surfaces/Popover', component: Popover.Root });
</script>

{#snippet popover()}
  <Popover.Root>
    <Popover.Trigger>
      {#snippet child({ props })}<Button
          {...props}
          variant="outline"
        >
          Size
        </Button>{/snippet}
    </Popover.Trigger>
    <Popover.Content aria-label="Size of the quiz">
      <Popover.Header>
        <Popover.Title>Size of the quiz</Popover.Title>
        <Popover.Description>How many questions you get.</Popover.Description>
      </Popover.Header>
      <div class="flex items-center gap-2">
        <Label for="popover-questions">Questions</Label>
        <Input
          id="popover-questions"
          value="20"
        />
      </div>
    </Popover.Content>
  </Popover.Root>
{/snippet}

<Story
  name="Used with the keyboard"
  play={async (page) => {
    await closeWithEscape(page, await openWithKeyboard(page, 'Size', 'dialog'));
  }}
>
  {#snippet template()}{@render popover()}{/snippet}
</Story>

<Story
  name="Open"
  play={async (page) => {
    await openWithKeyboard(page, 'Size', 'dialog');
  }}
>
  {#snippet template()}{@render popover()}{/snippet}
</Story>
