import { expect, it } from 'vitest';
import { render } from 'vitest-browser-svelte';
import TabsHarness from '../../../../../test/TabsHarness.svelte';

it.each(['horizontal', 'vertical'] as const)('moves the line to the active tab: %s', async (orientation) => {
  const screen = await render(TabsHarness, { orientation });
  const line = () => screen.container.querySelector<HTMLElement>('[data-slot="tabs-line"]')!;
  /** The line lies along the bottom of a tab, or along its right side in a vertical list. */
  const isAlong = (name: string) => {
    const [tab, drawn] = [screen.getByRole('tab', { name }).element(), line()].map((e) => e.getBoundingClientRect());
    const sides =
      orientation === 'horizontal' ? (['left', 'right', 'bottom'] as const) : (['top', 'bottom', 'right'] as const);
    // The line is placed on whole pixels, a tab is not.
    return sides.every((side) => Math.abs(drawn![side] - tab![side]) < 1);
  };
  await expect.poll(line).not.toBeNull();
  await expect.poll(() => isAlong('Leaves')).toBe(true);
  const first = line();

  (screen.getByRole('tab', { name: 'Flowers of the plant' }).element() as HTMLElement).click();
  await expect.poll(() => line().getAnimations().length).toBeGreaterThan(0);
  await expect.poll(() => isAlong('Flowers of the plant')).toBe(true);
  expect(line()).toBe(first);
});
