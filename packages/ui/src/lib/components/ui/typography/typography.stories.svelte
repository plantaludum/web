<script
  module
  lang="ts"
>
  import { expect } from 'storybook/test';
  import preview from '../../../../../.storybook/preview.js';
  import { Typography } from './index.js';

  const { Story } = preview.meta({ title: 'Display/Typography', component: Typography });
</script>

<Story
  name="Styles"
  play={async ({ canvas }) => {
    await expect(canvas.getByRole('heading', { level: 1 })).toHaveClass('text-heading-h1');
    await expect(canvas.getByText('Bellis perennis')).toHaveStyle({ fontStyle: 'italic' });
    await expect(canvas.getByText('common daisy')).toHaveStyle({ fontStyle: 'normal' });
  }}
>
  {#snippet template()}
    <div class="flex max-w-prose flex-col gap-6">
      <Typography variant="h1">Heading 1</Typography>
      <Typography variant="h2">Heading 2</Typography>
      <Typography variant="h3">Heading 3</Typography>
      <Typography variant="h4">Heading 4</Typography>
      <Typography variant="h5">Heading 5</Typography>
      <Typography variant="lead">Lead: a short text that opens the page.</Typography>
      <Typography>
        Paragraph: the <span>common daisy</span>, <Typography variant="scientific-name">Bellis perennis</Typography>,
        flowers almost all year.
      </Typography>
      <Typography variant="large">Large</Typography>
      <Typography variant="small">Small</Typography>
      <Typography variant="muted">Muted: a text of less importance.</Typography>
      <Typography
        variant="link"
        href="#link"
      >
        Link to a page
      </Typography>
      <Typography variant="blockquote">A quotation from a flora.</Typography>
      <Typography variant="list">
        <li>Leaves in a rosette</li>
        <li>White flowers with a yellow heart</li>
      </Typography>
      <Typography>Run <Typography variant="inline-code">npm run check</Typography> first.</Typography>
    </div>
  {/snippet}
</Story>
