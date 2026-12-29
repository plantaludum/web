<script
  module
  lang="ts"
>
  import { defineMeta } from '@storybook/svelte-vite';
  import { Button } from './index.js';

  const { Story } = defineMeta({
    title: 'Components/Button',
    component: Button,
    argTypes: {
      variant: { control: 'select', options: ['default', 'outline', 'secondary', 'ghost', 'destructive', 'link'] },
      size: { control: 'select', options: ['default', 'xs', 'sm', 'lg'] },
    },
  });
</script>

<Story
  name="Default"
  args={{ variant: 'default', size: 'default' }}
>
  {#snippet template(args)}
    <Button {...args}>Button</Button>
  {/snippet}
</Story>
