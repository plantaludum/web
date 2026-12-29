<script
  module
  lang="ts"
>
  import { expect, waitFor } from 'storybook/test';
  import preview from '../../../../../.storybook/preview.js';
  import { toast } from 'svelte-sonner';
  import { Button } from '../button/index.js';
  import { Toaster } from './index.js';

  /** Every toaster of a page shows a toast without an address: the documentation page holds two. */
  const show = {
    Default: (toasterId: string) => toast('The list is saved', { toasterId, description: 'Meadow, 14 sightings' }),
    Success: (toasterId: string) => toast.success('The list is saved', { toasterId }),
    Information: (toasterId: string) => toast.info('Twelve plants were added', { toasterId }),
    Warning: (toasterId: string) => toast.warning('You are offline', { toasterId }),
    Error: (toasterId: string) => toast.error('The list could not be saved', { toasterId }),
    Loading: (toasterId: string) => toast.loading('The list is being saved', { toasterId }),
    'With an action': (toasterId: string) =>
      toast('The list is deleted', { toasterId, action: { label: 'Undo', onClick: () => undefined } }),
  };

  const { Story } = preview.meta({
    title: 'Surfaces/Sonner',
    component: Toaster,
  });
</script>

{#snippet buttons(toasterId: string)}
  <!-- A documentation page draws the toasts inside the story: it needs the room. -->
  <div class="flex min-h-120 flex-wrap content-start gap-2">
    {#each Object.entries(show) as [name, open] (name)}
      <Button
        variant="outline"
        onclick={() => open(toasterId)}
      >
        {name}
      </Button>
    {/each}
  </div>
{/snippet}

<Story
  name="Types"
  play={async ({ canvas, userEvent }) => {
    toast.dismiss();
    for (const name of Object.keys(show)) await userEvent.click(canvas.getByRole('button', { name }));
    await waitFor(() => expect(document.querySelectorAll('[data-sonner-toast]')).toHaveLength(7));
  }}
>
  {#snippet template(args, { globals })}
    {@render buttons('types')}
    <Toaster
      {...args}
      id="types"
      theme={globals.theme}
      expand
      visibleToasts={7}
      duration={Infinity}
      closeButton
    />
  {/snippet}
</Story>

<Story
  name="Collapsed stack"
  play={async ({ canvas, userEvent }) => {
    toast.dismiss();
    for (const name of ['Default', 'Success', 'Error']) await userEvent.click(canvas.getByRole('button', { name }));
    await waitFor(() => expect(document.querySelectorAll('[data-sonner-toast]')).toHaveLength(3));
  }}
>
  {#snippet template(args, { globals })}
    {@render buttons('stack')}
    <Toaster
      {...args}
      id="stack"
      theme={globals.theme}
      duration={Infinity}
    />
  {/snippet}
</Story>
