<script
  module
  lang="ts"
>
  import preview from '../../../../../.storybook/preview.js';
  import { Input } from '../input/index.js';
  import { Label } from './index.js';

  const { Story } = preview.meta({ title: 'Forms/Label', component: Label });
</script>

<Story name="Default">
  {#snippet template()}
    <div class="flex max-w-xs flex-col gap-2">
      <Label for="label-name">Name of the plant</Label>
      <Input id="label-name" />
    </div>
  {/snippet}
</Story>

<Story name="Disabled">
  {#snippet template()}
    <div class="flex max-w-xs flex-col-reverse gap-2">
      <Input
        id="label-disabled"
        class="peer"
        disabled
      />
      <Label
        for="label-disabled"
        aria-disabled="true"
      >
        Name of the plant
      </Label>
    </div>
  {/snippet}
</Story>
