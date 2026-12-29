<script
  module
  lang="ts"
>
  import { expect } from 'storybook/test';
  import preview from '../../../../../.storybook/preview.js';
  import SlashIcon from '@lucide/svelte/icons/slash';
  import * as Breadcrumb from './index.js';

  const { Story } = preview.meta({ title: 'Navigation/Breadcrumb', component: Breadcrumb.Root });
</script>

{#snippet breadcrumb(collapsed: boolean, slash: boolean)}
  {#snippet separator()}
    {#if slash}<Breadcrumb.Separator><SlashIcon /></Breadcrumb.Separator>{:else}<Breadcrumb.Separator />{/if}
  {/snippet}
  <Breadcrumb.Root>
    <Breadcrumb.List>
      <Breadcrumb.Item><Breadcrumb.Link href="#home">Home</Breadcrumb.Link></Breadcrumb.Item>
      {@render separator()}
      {#if collapsed}
        <Breadcrumb.Item><Breadcrumb.Ellipsis /></Breadcrumb.Item>
      {:else}
        <Breadcrumb.Item><Breadcrumb.Link href="#lists">Lists</Breadcrumb.Link></Breadcrumb.Item>
      {/if}
      {@render separator()}
      <Breadcrumb.Item><Breadcrumb.Page>Meadow</Breadcrumb.Page></Breadcrumb.Item>
    </Breadcrumb.List>
  </Breadcrumb.Root>
{/snippet}

<Story
  name="Default"
  play={async ({ canvas }) => {
    await expect(canvas.getByRole('navigation', { name: 'Breadcrumb' })).toBeVisible();
    await expect(canvas.getByText('Meadow')).toHaveAttribute('aria-current', 'page');
  }}
>
  {#snippet template()}{@render breadcrumb(false, false)}{/snippet}
</Story>

<Story name="With slashes">
  {#snippet template()}{@render breadcrumb(false, true)}{/snippet}
</Story>

<Story
  name="Collapsed, in French"
  globals={{ locale: 'fr' }}
  play={async ({ canvas }) => {
    await expect(canvas.getByText('Plus')).toBeInTheDocument();
    await expect(canvas.getByRole('navigation', { name: 'Fil d’Ariane' })).toBeVisible();
  }}
>
  {#snippet template()}{@render breadcrumb(true, false)}{/snippet}
</Story>
