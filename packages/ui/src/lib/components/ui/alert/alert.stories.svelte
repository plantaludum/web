<script
  module
  lang="ts"
>
  import { expect } from 'storybook/test';
  import preview from '../../../../../.storybook/preview.js';
  import CircleAlertIcon from '@lucide/svelte/icons/circle-alert';
  import InfoIcon from '@lucide/svelte/icons/info';
  import { Button } from '../button/index.js';
  import * as Alert from './index.js';

  const { Story } = preview.meta({ title: 'Display/Alert', component: Alert.Root });
</script>

<Story
  name="Variants"
  play={async ({ canvas }) => {
    await expect(canvas.getAllByRole('alert')).toHaveLength(4);
  }}
>
  {#snippet template()}
    <div class="flex max-w-md flex-col gap-4">
      <Alert.Root>
        <InfoIcon />
        <Alert.Title>New plants</Alert.Title>
        <Alert.Description>Twelve plants of the meadows were added.</Alert.Description>
      </Alert.Root>
      <Alert.Root variant="destructive">
        <CircleAlertIcon />
        <Alert.Title>The quiz could not start</Alert.Title>
        <Alert.Description>Check your connection, then try again.</Alert.Description>
      </Alert.Root>
      <Alert.Root>
        <Alert.Title>Without an icon</Alert.Title>
      </Alert.Root>
      <Alert.Root>
        <InfoIcon />
        <Alert.Title>With an action</Alert.Title>
        <Alert.Description>A new version is ready.</Alert.Description>
        <Alert.Action>
          <Button
            size="sm"
            variant="outline"
          >
            Reload
          </Button>
        </Alert.Action>
      </Alert.Root>
    </div>
  {/snippet}
</Story>
