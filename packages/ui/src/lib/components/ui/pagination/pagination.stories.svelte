<script
  module
  lang="ts"
>
  import { expect } from 'storybook/test';
  import preview from '../../../../../.storybook/preview.js';
  import * as Pagination from './index.js';

  const { Story } = preview.meta({ title: 'Navigation/Pagination', component: Pagination.Root });
</script>

{#snippet pagination(page: number)}
  <Pagination.Root
    count={100}
    perPage={10}
    {page}
  >
    {#snippet children({ pages, currentPage })}
      <Pagination.Content>
        <Pagination.Item><Pagination.Previous /></Pagination.Item>
        {#each pages as item (item.key)}
          <Pagination.Item>
            {#if item.type === 'ellipsis'}
              <Pagination.Ellipsis />
            {:else}
              <Pagination.Link
                page={item}
                isActive={currentPage === item.value}
              />
            {/if}
          </Pagination.Item>
        {/each}
        <Pagination.Item><Pagination.Next /></Pagination.Item>
      </Pagination.Content>
    {/snippet}
  </Pagination.Root>
{/snippet}

<Story
  name="First page"
  play={async ({ canvas, userEvent }) => {
    await expect(canvas.getByRole('button', { name: 'Page 1' })).toHaveAttribute('aria-current', 'page');
    await expect(canvas.getByRole('button', { name: 'Go to previous page' })).toBeDisabled();
    await userEvent.click(canvas.getByRole('button', { name: 'Go to next page' }));
    await expect(canvas.getByRole('button', { name: 'Page 2' })).toHaveAttribute('aria-current', 'page');
    await expect(canvas.getByRole('button', { name: 'Page 1' })).not.toHaveAttribute('aria-current');
  }}
>
  {#snippet template()}{@render pagination(1)}{/snippet}
</Story>

<Story
  name="In the middle, in French"
  globals={{ locale: 'fr' }}
  play={async ({ canvas }) => {
    await expect(canvas.getByText('Précédente')).toBeVisible();
    await expect(canvas.getByText('Suivante')).toBeVisible();
    await expect(canvas.getAllByText(/pages/i).length).toBeGreaterThan(0);
  }}
>
  {#snippet template()}{@render pagination(5)}{/snippet}
</Story>

<Story name="Last page">
  {#snippet template()}{@render pagination(10)}{/snippet}
</Story>
