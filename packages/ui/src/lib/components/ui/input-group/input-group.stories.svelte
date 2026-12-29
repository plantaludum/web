<script
  module
  lang="ts"
>
  import { expect } from 'storybook/test';
  import preview from '../../../../../.storybook/preview.js';
  import SearchIcon from '@lucide/svelte/icons/search';
  import XIcon from '@lucide/svelte/icons/x';
  import { Kbd } from '../kbd/index.js';
  import { Spinner } from '../spinner/index.js';
  import * as InputGroup from './index.js';

  const { Story } = preview.meta({ title: 'Forms/Input Group', component: InputGroup.Root });
</script>

<Story
  name="Addons"
  play={async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByText('https://'));
    await expect(canvas.getByRole('textbox', { name: 'Text' })).toHaveFocus();
  }}
>
  {#snippet template()}
    <div class="flex max-w-sm flex-col gap-4">
      <InputGroup.Root>
        <InputGroup.Input
          aria-label="Icon"
          placeholder="Search a plant"
        />
        <InputGroup.Addon><SearchIcon /></InputGroup.Addon>
      </InputGroup.Root>
      <InputGroup.Root>
        <InputGroup.Input
          aria-label="Text"
          placeholder="example.org"
        />
        <InputGroup.Addon><InputGroup.Text>https://</InputGroup.Text></InputGroup.Addon>
      </InputGroup.Root>
      <InputGroup.Root>
        <InputGroup.Input
          aria-label="Button"
          value="Bellis perennis"
        />
        <InputGroup.Addon align="inline-end">
          <InputGroup.Button
            size="icon-xs"
            aria-label="Clear"
          >
            <XIcon />
          </InputGroup.Button>
        </InputGroup.Addon>
      </InputGroup.Root>
      <InputGroup.Root>
        <InputGroup.Input
          aria-label="Shortcut"
          placeholder="Search a plant"
        />
        <InputGroup.Addon align="inline-end"><Kbd>⌘K</Kbd></InputGroup.Addon>
      </InputGroup.Root>
      <InputGroup.Root>
        <InputGroup.Input
          aria-label="Spinner"
          value="Bellis"
        />
        <InputGroup.Addon align="inline-end"><Spinner /></InputGroup.Addon>
      </InputGroup.Root>
    </div>
  {/snippet}
</Story>

<Story name="Alignments">
  {#snippet template()}
    <div class="flex max-w-sm flex-col gap-4">
      {#each ['inline-start', 'inline-end', 'block-start', 'block-end'] as const as align (align)}
        <InputGroup.Root>
          <InputGroup.Input
            aria-label={align}
            placeholder={align}
          />
          <InputGroup.Addon {align}><InputGroup.Text>Help</InputGroup.Text></InputGroup.Addon>
        </InputGroup.Root>
      {/each}
      <InputGroup.Root>
        <InputGroup.Textarea
          aria-label="Description"
          placeholder="Describe the plant"
        />
        <InputGroup.Addon align="block-end">
          <InputGroup.Text>0/280</InputGroup.Text>
          <InputGroup.Button
            class="ms-auto"
            variant="default"
            size="sm"
          >
            Send
          </InputGroup.Button>
        </InputGroup.Addon>
      </InputGroup.Root>
    </div>
  {/snippet}
</Story>

<Story
  name="In error and disabled"
  play={async ({ canvas }) => {
    await expect(canvas.getByRole('textbox', { name: 'In error' })).toBeInvalid();
  }}
>
  {#snippet template()}
    <div class="flex max-w-sm flex-col gap-4">
      <InputGroup.Root>
        <InputGroup.Input
          aria-label="In error"
          aria-invalid="true"
          value="Bellis"
        />
        <InputGroup.Addon><SearchIcon /></InputGroup.Addon>
      </InputGroup.Root>
      <InputGroup.Root data-disabled={true}>
        <InputGroup.Input
          aria-label="Disabled"
          disabled
          placeholder="Search a plant"
        />
        <InputGroup.Addon><SearchIcon /></InputGroup.Addon>
      </InputGroup.Root>
    </div>
  {/snippet}
</Story>
