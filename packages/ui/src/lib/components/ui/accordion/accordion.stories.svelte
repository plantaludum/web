<script
  module
  lang="ts"
>
  import { expect, waitFor } from 'storybook/test';
  import preview from '../../../../../.storybook/preview.js';
  import * as Accordion from './index.js';

  const { Story } = preview.meta({ title: 'Structure/Accordion', component: Accordion.Root });
</script>

<Story
  name="Default"
  play={async ({ canvas, userEvent }) => {
    const header = canvas.getByRole('button', { name: 'Leaves' });
    await expect(header).toHaveAttribute('aria-expanded', 'false');
    header.focus();
    await userEvent.keyboard('{Enter}');
    await expect(header).toHaveAttribute('aria-expanded', 'true');
    await waitFor(() => expect(canvas.getByText('In a rosette, close to the ground.')).toBeVisible());
    await userEvent.keyboard(' ');
    await expect(header).toHaveAttribute('aria-expanded', 'false');
    await userEvent.keyboard('{ArrowDown}');
    await expect(canvas.getByRole('button', { name: 'Flowers' })).toHaveFocus();
    await expect(canvas.getByRole('button', { name: 'Fruits' })).toBeDisabled();
  }}
>
  {#snippet template()}
    <Accordion.Root
      type="multiple"
      value={['flowers']}
      class="max-w-sm"
    >
      <Accordion.Item value="leaves">
        <Accordion.Trigger>Leaves</Accordion.Trigger>
        <Accordion.Content>In a rosette, close to the ground.</Accordion.Content>
      </Accordion.Item>
      <Accordion.Item value="flowers">
        <Accordion.Trigger>Flowers</Accordion.Trigger>
        <Accordion.Content>White, with a yellow heart.</Accordion.Content>
      </Accordion.Item>
      <Accordion.Item
        value="fruits"
        disabled
      >
        <Accordion.Trigger>Fruits</Accordion.Trigger>
        <Accordion.Content>Small and dry.</Accordion.Content>
      </Accordion.Item>
    </Accordion.Root>
  {/snippet}
</Story>
