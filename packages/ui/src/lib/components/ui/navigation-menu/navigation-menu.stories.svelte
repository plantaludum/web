<script
  module
  lang="ts"
>
  import { expect, waitFor } from 'storybook/test';
  import preview from '../../../../../.storybook/preview.js';
  import * as NavigationMenu from './index.js';

  const { Story } = preview.meta({ title: 'Navigation/Navigation Menu', component: NavigationMenu.Root });
</script>

{#snippet menu(indicator: boolean)}
  <NavigationMenu.Root viewport={!indicator}>
    <NavigationMenu.List>
      <NavigationMenu.Item>
        <NavigationMenu.Trigger>Learn</NavigationMenu.Trigger>
        <NavigationMenu.Content>
          <ul class="grid w-64 gap-1">
            <li>
              <NavigationMenu.Link
                href="#quiz"
                active
              >
                Quiz
              </NavigationMenu.Link>
            </li>
            <li><NavigationMenu.Link href="#lists">Lists</NavigationMenu.Link></li>
          </ul>
        </NavigationMenu.Content>
      </NavigationMenu.Item>
      <NavigationMenu.Item>
        <NavigationMenu.Trigger disabled>Play</NavigationMenu.Trigger>
      </NavigationMenu.Item>
      <NavigationMenu.Item>
        <NavigationMenu.Link href="#about">About</NavigationMenu.Link>
      </NavigationMenu.Item>
      {#if indicator}<NavigationMenu.Indicator />{/if}
    </NavigationMenu.List>
  </NavigationMenu.Root>
{/snippet}

<Story
  name="Used with the keyboard"
  play={async ({ canvas, userEvent }) => {
    const trigger = canvas.getByRole('button', { name: 'Learn' });
    await userEvent.tab();
    await expect(trigger).toHaveFocus();
    await expect(trigger).toHaveAttribute('aria-expanded', 'false');
    await userEvent.keyboard('{Enter}');
    await expect(trigger).toHaveAttribute('aria-expanded', 'true');
    await waitFor(() => expect(canvas.getByRole('link', { name: 'Quiz' })).toBeVisible());
    await userEvent.keyboard('{Escape}');
    await waitFor(() => expect(trigger).toHaveAttribute('aria-expanded', 'false'));
    await expect(trigger).toHaveFocus();
  }}
>
  {#snippet template()}<div class="h-56">{@render menu(false)}</div>{/snippet}
</Story>

<Story
  name="Open"
  play={async ({ canvas, userEvent }) => {
    canvas.getByRole('button', { name: 'Learn' }).focus();
    await userEvent.keyboard('{Enter}');
    await waitFor(() => expect(canvas.getByRole('link', { name: 'Quiz' })).toBeVisible());
  }}
>
  {#snippet template()}<div class="h-56">{@render menu(false)}</div>{/snippet}
</Story>

<Story
  name="Open with an indicator"
  play={async ({ canvas, userEvent }) => {
    canvas.getByRole('button', { name: 'Learn' }).focus();
    await userEvent.keyboard('{Enter}');
    await waitFor(() => expect(canvas.getByRole('link', { name: 'Quiz' })).toBeVisible());
  }}
>
  {#snippet template()}<div class="h-56">{@render menu(true)}</div>{/snippet}
</Story>
