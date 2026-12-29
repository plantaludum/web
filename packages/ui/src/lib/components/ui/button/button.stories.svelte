<script
  module
  lang="ts"
>
  import { expect, fn } from 'storybook/test';
  import ArrowRightIcon from '@lucide/svelte/icons/arrow-right';
  import PlayIcon from '@lucide/svelte/icons/play';
  import PlusIcon from '@lucide/svelte/icons/plus';
  import TrashIcon from '@lucide/svelte/icons/trash-2';
  import preview from '../../../../../.storybook/preview.js';
  import { Spinner } from '../spinner/index.js';
  import { Button, type ButtonSize, type ButtonVariant } from './index.js';

  const variants: ButtonVariant[] = ['default', 'outline', 'secondary', 'ghost', 'destructive', 'link'];
  const sizes: ButtonSize[] = ['xs', 'sm', 'default', 'lg'];

  const { Story } = preview.meta({
    title: 'Forms/Button',
    component: Button,
    args: { onclick: fn() },
    argTypes: {
      variant: { control: 'select', options: variants },
      size: { control: 'select', options: sizes },
    },
  });
</script>

<Story
  name="Default"
  args={{ variant: 'default', size: 'default' }}
  play={async ({ args, canvas, userEvent }) => {
    const button = canvas.getByRole('button', { name: 'Button' });
    await userEvent.tab();
    await expect(button).toHaveFocus();
    await userEvent.keyboard('{Enter}');
    await userEvent.keyboard(' ');
    await expect(args.onclick).toHaveBeenCalledTimes(2);
  }}
>
  {#snippet template(args)}
    <Button {...args}>Button</Button>
  {/snippet}
</Story>

<Story name="Variants and states">
  {#snippet template()}
    <table class="border-separate border-spacing-x-3 border-spacing-y-5 text-start">
      <thead>
        <tr class="text-body-xs text-muted-foreground">
          {#each ['Variant', 'Default', 'Disabled', 'Error'] as state (state)}
            <th class="pe-6 text-start font-normal">{state}</th>
          {/each}
        </tr>
      </thead>
      <tbody>
        {#each variants as variant (variant)}
          <tr>
            <th class="text-body-xs text-muted-foreground text-start">{variant}</th>
            <td><Button {variant}>Button</Button></td>
            <td>
              <Button
                {variant}
                disabled
              >
                Button
              </Button>
            </td>
            <td>
              <Button
                {variant}
                aria-invalid="true"
              >
                Button
              </Button>
            </td>
          </tr>
        {/each}
      </tbody>
    </table>
  {/snippet}
</Story>

<Story name="Sizes">
  {#snippet template()}
    <div class="flex items-center gap-5">
      {#each sizes as size (size)}
        <Button {size}>{size}</Button>
      {/each}
    </div>
  {/snippet}
</Story>

<Story
  name="Icons"
  play={async ({ canvas }) => {
    // The icon next to a label is decorative: the name is the label alone.
    await expect(canvas.getByRole('button', { name: 'Play' }).querySelector('svg')).toHaveAttribute(
      'aria-hidden',
      'true',
    );
    await expect(canvas.getByRole('button', { name: 'Delete the plant' })).toBeVisible();
  }}
>
  {#snippet template()}
    <div class="flex items-center gap-5">
      <Button><PlayIcon /> Play</Button>
      <Button variant="outline">Next <ArrowRightIcon /></Button>
      <Button
        variant="secondary"
        disabled
      >
        <Spinner aria-hidden="true" /> Sending
      </Button>
      {#each ['icon-xs', 'icon-sm', 'icon', 'icon-lg'] as const as size (size)}
        <Button
          {size}
          aria-label="Add a plant ({size})"
        >
          <PlusIcon />
        </Button>
      {/each}
      <Button
        size="icon"
        variant="destructive"
        aria-label="Delete the plant"
      >
        <TrashIcon />
      </Button>
    </div>
  {/snippet}
</Story>

<Story
  name="Disabled"
  args={{ disabled: true }}
  play={async ({ args, canvas, userEvent }) => {
    const button = canvas.getByRole('button', { name: 'Disabled' });
    await userEvent.tab();
    await expect(button).not.toHaveFocus();
    button.click();
    await expect(args.onclick).not.toHaveBeenCalled();
  }}
>
  {#snippet template(args)}
    <Button {...args}>Disabled</Button>
  {/snippet}
</Story>

<Story name="Link">
  {#snippet template()}
    <div class="flex items-center gap-5">
      <Button href="#next">A page</Button>
      <Button
        href="#next"
        disabled
      >
        A disabled page
      </Button>
    </div>
  {/snippet}
</Story>
