<script
  module
  lang="ts"
>
  import { expect, waitFor } from 'storybook/test';
  import preview from '../../../../../.storybook/preview.js';
  import * as Card from '../card/index.js';
  import * as Carousel from './index.js';

  const { Story } = preview.meta({ title: 'Display/Carousel', component: Carousel.Root });
</script>

{#snippet carousel(orientation: 'horizontal' | 'vertical')}
  <Carousel.Root
    {orientation}
    aria-label="Plants"
    class="mx-14 my-12 w-48"
  >
    <Carousel.Content class={orientation === 'vertical' ? 'h-40' : ''}>
      {#each ['Daisy', 'Poppy', 'Cornflower'] as name (name)}
        <Carousel.Item aria-label={name}>
          <Card.Root class="h-36"><Card.Content>{name}</Card.Content></Card.Root>
        </Carousel.Item>
      {/each}
    </Carousel.Content>
    <Carousel.Previous />
    <Carousel.Next />
  </Carousel.Root>
{/snippet}

<Story
  name="Horizontal"
  play={async ({ canvas, userEvent }) => {
    await expect(canvas.getByRole('region', { name: 'Plants' })).toHaveAttribute('aria-roledescription', 'carousel');
    const previous = canvas.getByRole('button', { name: 'Previous slide' });
    const next = canvas.getByRole('button', { name: 'Next slide' });
    await expect(previous).toBeDisabled();
    await waitFor(() => expect(next).toBeEnabled());
    await userEvent.click(next);
    await waitFor(() => expect(previous).toBeEnabled());
    await userEvent.keyboard('{ArrowRight}');
    await waitFor(() => expect(next).toBeDisabled());
  }}
>
  {#snippet template()}{@render carousel('horizontal')}{/snippet}
</Story>

<Story
  name="Vertical, in French"
  globals={{ locale: 'fr' }}
  play={async ({ canvas }) => {
    await waitFor(() => expect(canvas.getByRole('button', { name: 'Diapositive suivante' })).toBeEnabled());
    await expect(canvas.getByRole('button', { name: 'Diapositive précédente' })).toBeDisabled();
  }}
>
  {#snippet template()}{@render carousel('vertical')}{/snippet}
</Story>
