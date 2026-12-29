import { expect, screen, waitFor, type within } from 'storybook/test';

export type Page = {
  canvas: ReturnType<typeof within>;
  userEvent: { tab: () => Promise<void>; keyboard: (keys: string) => Promise<void> };
};

/** Opens a surface from its button with the keyboard, and returns the button and the surface. */
export async function openWithKeyboard({ canvas, userEvent }: Page, name: string, role: string) {
  const trigger = canvas.getByRole('button', { name });
  trigger.focus();
  await userEvent.keyboard('{Enter}');
  const surface = await screen.findByRole(role);
  await waitFor(() => expect(surface).toBeVisible());
  await waitFor(() => expect(surface).toContainElement(document.activeElement as HTMLElement));
  return { trigger, surface };
}

/** Escape closes the surface, and the focus goes back to the button that opened it. */
export async function closeWithEscape(
  { userEvent }: Page,
  { trigger, surface }: Record<'trigger' | 'surface', HTMLElement>,
) {
  await userEvent.keyboard('{Escape}');
  await waitFor(() => expect(surface).not.toBeInTheDocument());
  await waitFor(() => expect(trigger).toHaveFocus());
}

/** What a dialog, an alert dialog, a sheet and a drawer have in common. */
export async function checkModal(page: Page, name: string, role = 'dialog') {
  const opened = await openWithKeyboard(page, name, role);
  await expect(opened.surface).toHaveAccessibleName();
  await expect(opened.surface).toHaveAccessibleDescription();
  const controls = [...opened.surface.querySelectorAll<HTMLElement>('button, input')];
  controls.at(-1)!.focus();
  await page.userEvent.tab();
  await expect(controls[0]).toHaveFocus();
  await closeWithEscape(page, opened);
}

/** Every row of the open menu has the height of the Figma file. Its opening animation does not count. */
export async function checkRowHeight() {
  const rows = [...screen.getByRole('menu').querySelectorAll<HTMLElement>('[role^="menuitem"]')];
  await expect(rows.length).toBeGreaterThan(0);
  for (const row of rows) await expect(row.offsetHeight).toBe(32);
}

/** The check of an option and the dot of a single choice are on the right of the row, as in Figma. */
export async function checkMarks() {
  const mark = (role: string) => {
    const row = screen.getByRole(role, { checked: true });
    const icon = row.querySelector('svg')!.getBoundingClientRect();
    const right = row.getBoundingClientRect().right - (icon.left + icon.width / 2);
    return { right: Math.round(right), width: Math.round(icon.width) };
  };
  await waitFor(() => expect(mark('menuitemcheckbox')).toEqual({ right: 16, width: 16 }));
  await waitFor(() => expect(mark('menuitemradio')).toEqual({ right: 16, width: 8 }));
}
