import { afterEach, describe, expect, it, vi } from 'vitest';
import { fakeEvent, inProgress, thrownBy } from '../testing.ts';
import type { CurrentSession } from './current.ts';
import { requireRole, requireUser } from './guards.ts';

vi.mock('$app/server', async () => ({ getRequestEvent: (await import('../testing.ts')).getFakeRequestEvent }));

afterEach(() => {
  inProgress.event = undefined;
});

const user: CurrentSession = { userId: 'user-1', username: 'linnaeus', roles: ['USER'] };
const moderator: CurrentSession = { userId: 'user-2', username: 'jussieu', roles: ['USER', 'MODERATOR'] };

const request = (path: string, session: CurrentSession | null, remote = false): void => {
  inProgress.event = fakeEvent(path, { remote });
  inProgress.event.locals.session = session;
};

describe('guest', () => {
  it('is sent from a page to the sign-in, which returns to the page', async () => {
    request('/fr/moderation?tab=reports&page=2', null);

    expect(await thrownBy(() => requireRole('MODERATOR'))).toMatchObject({
      status: 303,
      location: '/auth/sign-in?returnTo=%2Ffr%2Fmoderation%3Ftab%3Dreports%26page%3D2',
    });
    expect(await thrownBy(() => requireUser())).toMatchObject({
      status: 303,
      location: '/auth/sign-in?returnTo=%2Ffr%2Fmoderation%3Ftab%3Dreports%26page%3D2',
    });
  });

  it('gets the error 401 in a remote function', async () => {
    request('/fr/moderation', null, true);

    expect(await thrownBy(() => requireRole('MODERATOR'))).toMatchObject({ status: 401 });
    expect(await thrownBy(() => requireUser())).toMatchObject({ status: 401 });
  });
});

describe('signed-in user without the role', () => {
  it('gets the error 403 in a page', async () => {
    request('/fr/moderation', user);

    expect(await thrownBy(() => requireRole('MODERATOR'))).toMatchObject({ status: 403 });
  });

  it('gets the error 403 in a remote function', async () => {
    request('/fr/moderation', user, true);

    expect(await thrownBy(() => requireRole('MODERATOR'))).toMatchObject({ status: 403 });
    expect(await thrownBy(() => requireRole('ADMIN'))).toMatchObject({ status: 403 });
  });
});

describe('signed-in user', () => {
  it('passes requireUser, in a page and in a remote function', () => {
    request('/fr/account', user);
    expect(requireUser()).toBe(user);

    request('/fr/account', user, true);
    expect(requireUser()).toBe(user);
  });

  it('passes requireRole with the role', () => {
    request('/fr/moderation', moderator);

    expect(requireRole('MODERATOR')).toBe(moderator);
    expect(requireRole('USER')).toBe(moderator);
  });
});
