<script
  module
  lang="ts"
>
  import { expect, waitFor } from 'storybook/test';
  import preview from '../../../../../.storybook/preview.js';
  import UserIcon from '@lucide/svelte/icons/user';
  import leaf from '../../../../../test/leaf.svg';
  import * as Avatar from './index.js';

  const sizes = ['sm', 'default', 'lg'] as const;

  const { Story } = preview.meta({ title: 'Display/Avatar', component: Avatar.Root });
</script>

<Story
  name="Image, fallback and icon"
  play={async ({ canvas }) => {
    await waitFor(() => expect(canvas.getAllByRole('img', { name: 'Photo of Léa' })).toHaveLength(3));
    await expect(canvas.getAllByRole('img', { name: 'Léa Martin' })[0]).toHaveTextContent('LM');
  }}
>
  {#snippet template()}
    <div class="flex flex-col gap-4">
      {#each sizes as size (size)}
        <div class="flex items-center gap-4">
          <Avatar.Root {size}>
            <Avatar.Image
              src={leaf}
              alt="Photo of Léa"
            />
            <Avatar.Fallback>LM</Avatar.Fallback>
          </Avatar.Root>
          <Avatar.Root
            {size}
            role="img"
            aria-label="Léa Martin"
          >
            <Avatar.Image
              src=""
              alt=""
            />
            <Avatar.Fallback>LM</Avatar.Fallback>
          </Avatar.Root>
          <Avatar.Root
            {size}
            role="img"
            aria-label="Unknown player"
          >
            <Avatar.Fallback><UserIcon class="size-1/2" /></Avatar.Fallback>
          </Avatar.Root>
          <Avatar.Root
            {size}
            role="img"
            aria-label="Léa Martin, online"
          >
            <Avatar.Fallback>LM</Avatar.Fallback>
            <Avatar.Badge />
          </Avatar.Root>
        </div>
      {/each}
    </div>
  {/snippet}
</Story>

<Story name="Group">
  {#snippet template()}
    <div class="flex flex-col gap-4">
      {#each sizes as size (size)}
        <Avatar.Group>
          {#each ['LM', 'PB', 'AC'] as initials (initials)}
            <Avatar.Root {size}><Avatar.Fallback>{initials}</Avatar.Fallback></Avatar.Root>
          {/each}
          <Avatar.GroupCount>+3</Avatar.GroupCount>
        </Avatar.Group>
      {/each}
    </div>
  {/snippet}
</Story>
