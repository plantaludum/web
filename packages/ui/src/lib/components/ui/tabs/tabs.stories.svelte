<script
  module
  lang="ts"
>
  import { expect } from 'storybook/test';
  import preview from '../../../../../.storybook/preview.js';
  import * as Tabs from './index.js';

  const parts = [
    ['leaves', 'Leaves', 'In a rosette.'],
    ['flowers', 'Flowers', 'White, with a yellow heart.'],
    ['habitat', 'Habitat', 'Lawns and meadows.'],
  ] as const;

  const { Story } = preview.meta({ title: 'Structure/Tabs', component: Tabs.Root });
</script>

{#snippet tabs(props: { variant: 'default' | 'line'; orientation: 'horizontal' | 'vertical' })}
  <Tabs.Root
    value="leaves"
    orientation={props.orientation}
    class="max-w-sm"
  >
    <Tabs.List
      variant={props.variant}
      aria-label="Parts of the plant"
    >
      {#each parts as [value, name] (value)}
        <Tabs.Trigger {value}>{name}</Tabs.Trigger>
      {/each}
      <Tabs.Trigger
        value="fruits"
        disabled
      >
        Fruits
      </Tabs.Trigger>
    </Tabs.List>
    {#each parts as [value, , text] (value)}
      <Tabs.Content {value}>{text}</Tabs.Content>
    {/each}
  </Tabs.Root>
{/snippet}

<Story
  name="Default"
  play={async ({ canvas, userEvent }) => {
    await userEvent.tab();
    await expect(canvas.getByRole('tab', { name: 'Leaves' })).toHaveFocus();
    await userEvent.keyboard('{ArrowRight}');
    await expect(canvas.getByRole('tab', { name: 'Flowers' })).toHaveAttribute('aria-selected', 'true');
    await expect(canvas.getByRole('tabpanel')).toHaveTextContent('White, with a yellow heart.');
  }}
>
  {#snippet template()}{@render tabs({ variant: 'default', orientation: 'horizontal' })}{/snippet}
</Story>

<Story name="Line">
  {#snippet template()}{@render tabs({ variant: 'line', orientation: 'horizontal' })}{/snippet}
</Story>

<Story
  name="Vertical"
  play={async ({ canvas, userEvent }) => {
    await userEvent.tab();
    await userEvent.keyboard('{ArrowDown}');
    await expect(canvas.getByRole('tab', { name: 'Flowers' })).toHaveAttribute('aria-selected', 'true');
  }}
>
  {#snippet template()}{@render tabs({ variant: 'default', orientation: 'vertical' })}{/snippet}
</Story>

<Story name="Vertical line">
  {#snippet template()}{@render tabs({ variant: 'line', orientation: 'vertical' })}{/snippet}
</Story>
