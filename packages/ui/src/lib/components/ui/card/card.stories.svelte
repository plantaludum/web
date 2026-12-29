<script
  module
  lang="ts"
>
  import preview from '../../../../../.storybook/preview.js';
  import leaf from '../../../../../test/leaf.svg';
  import { Button } from '../button/index.js';
  import * as Card from './index.js';

  const { Story } = preview.meta({ title: 'Display/Card', component: Card.Root });
</script>

<Story name="Sizes">
  {#snippet template()}
    <div class="flex max-w-sm flex-col gap-6">
      {#each ['default', 'sm'] as const as size (size)}
        <Card.Root {size}>
          <Card.Header>
            <Card.Title>Plants of the meadows</Card.Title>
            <Card.Description>Twenty questions, about ten minutes.</Card.Description>
            <Card.Action>
              <Button
                size="sm"
                variant="ghost"
              >
                Share
              </Button>
            </Card.Action>
          </Card.Header>
          <Card.Content>You found 14 plants out of 20 last time.</Card.Content>
          <Card.Footer><Button>Start the quiz</Button></Card.Footer>
        </Card.Root>
      {/each}
    </div>
  {/snippet}
</Story>

<Story name="With an image">
  {#snippet template()}
    <Card.Root class="max-w-sm pt-0">
      <img
        src={leaf}
        alt="Leaf of an oak"
        class="aspect-video object-cover"
      />
      <Card.Header>
        <Card.Title>English oak</Card.Title>
        <Card.Description><i class="text-scientific-name-sm">Quercus robur</i></Card.Description>
      </Card.Header>
    </Card.Root>
  {/snippet}
</Story>
