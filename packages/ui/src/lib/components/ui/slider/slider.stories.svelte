<script
  module
  lang="ts"
>
  import { expect } from 'storybook/test';
  import preview from '../../../../../.storybook/preview.js';
  import { Slider } from './index.js';

  const { Story } = preview.meta({ title: 'Forms/Slider', component: Slider });
</script>

<Story
  name="Single and range"
  play={async ({ canvas, userEvent }) => {
    const [thumb] = canvas.getAllByRole('slider');
    await userEvent.tab();
    await expect(thumb).toHaveFocus();
    await userEvent.keyboard('{ArrowRight}');
    await expect(thumb).toHaveAttribute('aria-valuenow', '41');
  }}
>
  {#snippet template()}
    <div class="flex max-w-xs flex-col gap-8">
      <Slider
        type="single"
        value={40}
        thumbLabel="Number of questions"
      />
      <Slider
        type="multiple"
        value={[20, 70]}
        thumbLabel={['Lowest altitude', 'Highest altitude']}
      />
      <Slider
        type="single"
        value={40}
        disabled
        thumbLabel="Disabled"
      />
    </div>
  {/snippet}
</Story>

<Story name="Vertical">
  {#snippet template()}
    <div class="flex h-48 gap-8">
      <Slider
        type="single"
        orientation="vertical"
        value={40}
        thumbLabel="Volume"
      />
      <Slider
        type="multiple"
        orientation="vertical"
        value={[20, 70]}
        thumbLabel={['Lowest', 'Highest']}
      />
    </div>
  {/snippet}
</Story>
