<script
  module
  lang="ts"
>
  import { expect, waitFor, within } from 'storybook/test';
  import preview from '../../../../../.storybook/preview.js';
  import EllipsisIcon from '@lucide/svelte/icons/ellipsis';
  import HouseIcon from '@lucide/svelte/icons/house';
  import LeafIcon from '@lucide/svelte/icons/leaf';
  import PlusIcon from '@lucide/svelte/icons/plus';
  import SettingsIcon from '@lucide/svelte/icons/settings';
  import * as Sidebar from './index.js';

  const { Story } = preview.meta({
    title: 'Navigation/Sidebar',
    component: Sidebar.Root,
  });
</script>

{#snippet layout(props: {
  open?: boolean;
  side?: 'left' | 'right';
  variant?: 'sidebar' | 'floating' | 'inset';
  collapsible?: 'offcanvas' | 'icon' | 'none';
})}
  {#snippet panel()}
    <Sidebar.Root
      side={props.side}
      variant={props.variant}
      collapsible={props.collapsible}
    >
      <Sidebar.Header class="group-data-[collapsible=icon]:hidden">
        <Sidebar.Input
          aria-label="Search"
          placeholder="Search"
        />
      </Sidebar.Header>
      <Sidebar.Content>
        <Sidebar.Group>
          <Sidebar.GroupLabel>Learn</Sidebar.GroupLabel>
          <Sidebar.GroupAction aria-label="New list"><PlusIcon /></Sidebar.GroupAction>
          <Sidebar.GroupContent>
            <Sidebar.Menu>
              <Sidebar.MenuItem>
                <Sidebar.MenuButton
                  isActive
                  tooltipContent="Home"
                >
                  <HouseIcon /> <span>Home</span>
                </Sidebar.MenuButton>
              </Sidebar.MenuItem>
              <Sidebar.MenuItem>
                <Sidebar.MenuButton tooltipContent="Lists"><LeafIcon /> <span>Lists</span></Sidebar.MenuButton>
                <Sidebar.MenuAction aria-label="Actions of the lists"><EllipsisIcon /></Sidebar.MenuAction>
                <Sidebar.MenuSub>
                  <Sidebar.MenuSubItem>
                    <Sidebar.MenuSubButton
                      href="#meadow"
                      isActive
                    >
                      Meadow
                    </Sidebar.MenuSubButton>
                  </Sidebar.MenuSubItem>
                  <Sidebar.MenuSubItem>
                    <Sidebar.MenuSubButton
                      href="#forest"
                      size="sm"
                    >
                      Forest
                    </Sidebar.MenuSubButton>
                  </Sidebar.MenuSubItem>
                </Sidebar.MenuSub>
              </Sidebar.MenuItem>
              <Sidebar.MenuItem>
                <Sidebar.MenuButton
                  variant="outline"
                  size={props.collapsible === 'icon' ? 'default' : 'lg'}
                  tooltipContent="Sightings"
                >
                  <LeafIcon /> <span>Sightings</span>
                </Sidebar.MenuButton>
                <Sidebar.MenuBadge>12</Sidebar.MenuBadge>
              </Sidebar.MenuItem>
              <Sidebar.MenuItem>
                <Sidebar.MenuButton
                  size="sm"
                  aria-disabled="true"
                  tooltipContent="Friends"
                >
                  <LeafIcon /> <span>Friends</span>
                </Sidebar.MenuButton>
              </Sidebar.MenuItem>
            </Sidebar.Menu>
          </Sidebar.GroupContent>
        </Sidebar.Group>
        <Sidebar.Separator />
        <Sidebar.Group>
          <Sidebar.GroupLabel>Loading</Sidebar.GroupLabel>
          <Sidebar.Menu>
            <Sidebar.MenuItem><Sidebar.MenuSkeleton showIcon /></Sidebar.MenuItem>
            <Sidebar.MenuItem><Sidebar.MenuSkeleton /></Sidebar.MenuItem>
          </Sidebar.Menu>
        </Sidebar.Group>
      </Sidebar.Content>
      <Sidebar.Footer>
        <Sidebar.Menu>
          <Sidebar.MenuItem>
            <Sidebar.MenuButton tooltipContent="Settings"><SettingsIcon /> <span>Settings</span></Sidebar.MenuButton>
          </Sidebar.MenuItem>
        </Sidebar.Menu>
      </Sidebar.Footer>
      <Sidebar.Rail />
    </Sidebar.Root>
  {/snippet}
  <div class="-m-8">
    <Sidebar.Provider open={props.open ?? true}>
      {#if props.side !== 'right'}{@render panel()}{/if}
      <Sidebar.Inset class="p-4">
        <Sidebar.Trigger />
        <p class="p-2 text-sm">The page</p>
      </Sidebar.Inset>
      {#if props.side === 'right'}{@render panel()}{/if}
    </Sidebar.Provider>
  </div>
{/snippet}

<Story
  name="Sidebar"
  play={async ({ canvas, canvasElement, userEvent }) => {
    const trigger = within(canvasElement.querySelector('[data-slot="sidebar-inset"]')!).getByRole('button');
    const panel = canvasElement.querySelector('[data-slot="sidebar"]');
    await expect(trigger).toHaveAccessibleName('Toggle sidebar');
    await expect(trigger).toHaveAttribute('aria-expanded', 'true');
    trigger.focus();
    await userEvent.keyboard('{Enter}');
    await expect(trigger).toHaveAttribute('aria-expanded', 'false');
    await expect(panel).toHaveAttribute('data-state', 'collapsed');
    await userEvent.keyboard('{Enter}');
    await expect(trigger).toHaveAttribute('aria-expanded', 'true');
    await expect(canvas.getByRole('button', { name: 'Home' })).toBeVisible();
  }}
>
  {#snippet template()}{@render layout({})}{/snippet}
</Story>

<Story
  name="Collapsed to icons"
  play={async ({ canvas }) => {
    const home = canvas.getByRole('button', { name: 'Home' });
    home.focus();
    await waitFor(() => expect(home).toHaveAccessibleDescription('Home'));
    await waitFor(() => expect(document.querySelector('[data-slot="tooltip-content"]')).toBeVisible());
  }}
>
  {#snippet template()}{@render layout({ open: false, collapsible: 'icon' })}{/snippet}
</Story>

<Story
  name="Off canvas, in French"
  globals={{ locale: 'fr' }}
  play={async ({ canvasElement }) => {
    const inset = canvasElement.querySelector<HTMLElement>('[data-slot="sidebar-inset"]')!;
    await expect(within(inset).getByRole('button')).toHaveAccessibleName(/barre latérale/);
  }}
>
  {#snippet template()}{@render layout({ open: false })}{/snippet}
</Story>

<Story name="Floating">
  {#snippet template()}{@render layout({ variant: 'floating' })}{/snippet}
</Story>

<Story name="Floating, collapsed to icons">
  {#snippet template()}{@render layout({ variant: 'floating', open: false, collapsible: 'icon' })}{/snippet}
</Story>

<Story name="Inset">
  {#snippet template()}{@render layout({ variant: 'inset' })}{/snippet}
</Story>

<Story name="Inset, collapsed to icons">
  {#snippet template()}{@render layout({ variant: 'inset', open: false, collapsible: 'icon' })}{/snippet}
</Story>

<Story name="On the right">
  {#snippet template()}{@render layout({ side: 'right' })}{/snippet}
</Story>
