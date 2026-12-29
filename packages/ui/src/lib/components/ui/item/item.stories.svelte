<script
  module
  lang="ts"
>
  import { expect } from 'storybook/test';
  import preview from '../../../../../.storybook/preview.js';
  import ChevronRightIcon from '@lucide/svelte/icons/chevron-right';
  import LeafIcon from '@lucide/svelte/icons/leaf';
  import leaf from '../../../../../test/leaf.svg';
  import * as Avatar from '../avatar/index.js';
  import { Button } from '../button/index.js';
  import * as Item from './index.js';

  const { Story } = preview.meta({ title: 'Display/Item', component: Item.Root });
</script>

<Story name="Variants and sizes">
  {#snippet template()}
    <div class="flex max-w-md flex-col gap-4">
      {#each ['default', 'outline', 'muted'] as const as variant (variant)}
        {#each ['default', 'sm', 'xs'] as const as size (size)}
          <Item.Root
            {variant}
            {size}
          >
            <Item.Media variant="icon"><LeafIcon /></Item.Media>
            <Item.Content>
              <Item.Title>Daisy</Item.Title>
              <Item.Description><i class="text-scientific-name-sm">Bellis perennis</i></Item.Description>
            </Item.Content>
            <Item.Actions>
              <Button
                size="sm"
                variant="outline"
              >
                Open
              </Button>
            </Item.Actions>
          </Item.Root>
        {/each}
      {/each}
    </div>
  {/snippet}
</Story>

<Story name="Media">
  {#snippet template()}
    <div class="flex max-w-md flex-col gap-4">
      <Item.Root variant="outline">
        <Item.Media variant="image">
          <img
            src={leaf}
            alt=""
          />
        </Item.Media>
        <Item.Content><Item.Title>With an image</Item.Title></Item.Content>
      </Item.Root>
      <Item.Root variant="outline">
        <Item.Media><Avatar.Root><Avatar.Fallback>LM</Avatar.Fallback></Avatar.Root></Item.Media>
        <Item.Content><Item.Title>With an avatar</Item.Title></Item.Content>
      </Item.Root>
      <Item.Root variant="outline">
        <Item.Header>
          <img
            src={leaf}
            alt="Leaf"
            class="aspect-video w-full rounded-sm object-cover"
          />
        </Item.Header>
        <Item.Content>
          <Item.Title>With a header and a footer</Item.Title>
          <Item.Description>The header can hold an image.</Item.Description>
        </Item.Content>
        <Item.Footer>Seen on 16 April</Item.Footer>
      </Item.Root>
    </div>
  {/snippet}
</Story>

<Story
  name="As a link"
  play={async ({ canvas, userEvent }) => {
    await userEvent.tab();
    await expect(canvas.getByRole('link', { name: 'Open the daisy' })).toHaveFocus();
  }}
>
  {#snippet template()}
    <Item.Root
      variant="outline"
      class="max-w-md"
    >
      {#snippet child({ props })}
        <a
          href="#daisy"
          {...props}
        >
          <Item.Content><Item.Title>Open the daisy</Item.Title></Item.Content>
          <Item.Actions><ChevronRightIcon class="size-4" /></Item.Actions>
        </a>
      {/snippet}
    </Item.Root>
  {/snippet}
</Story>

<Story
  name="Group"
  play={async ({ canvas }) => {
    await expect(canvas.getAllByRole('listitem')).toHaveLength(3);
    await expect(canvas.getByText('Bellis perennis')).toHaveStyle({ fontStyle: 'italic' });
    await expect(canvas.getByText('Daisy')).toHaveStyle({ fontStyle: 'normal' });
  }}
>
  {#snippet template()}
    <Item.Group class="max-w-md">
      {#each [['Daisy', 'Bellis perennis'], ['Poppy', 'Papaver rhoeas'], ['Cornflower', 'Centaurea cyanus']] as [name, scientificName], index (name)}
        {#if index > 0}<Item.Separator />{/if}
        <Item.Root role="listitem">
          <Item.Content>
            <Item.Title>{name}</Item.Title>
            <Item.Description><i class="text-scientific-name-sm">{scientificName}</i></Item.Description>
          </Item.Content>
        </Item.Root>
      {/each}
    </Item.Group>
  {/snippet}
</Story>
