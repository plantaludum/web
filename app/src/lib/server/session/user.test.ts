import { afterEach, expect, it, vi } from 'vitest';
import { fakeCookies, fakeEvent, inProgress } from '../testing.ts';
import { openSession, sessionIdOf } from './current.ts';
import { forgetSessionStore } from './sessions.ts';
import { sessionUser } from './user.ts';

vi.mock('$app/server', async () => ({ getRequestEvent: (await import('../testing.ts')).getFakeRequestEvent }));

afterEach(() => {
  inProgress.event = undefined;
  forgetSessionStore();
});

it('gives nothing for a guest', () => {
  inProgress.event = fakeEvent('/fr');

  expect(sessionUser()).toBeNull();
});

it('gives the user of the session, and neither a token nor the id of the session', () => {
  const jar = fakeCookies();
  const session = openSession(
    jar.cookies,
    { id: 'user-1', username: 'linnaeus', roles: ['USER', 'ADMIN'] },
    {
      accessToken: 'the-access-token',
      refreshToken: 'the-refresh-token',
      idToken: 'the-id-token',
      accessExpiresAt: Temporal.Now.instant().add({ seconds: 300 }),
    },
  );
  inProgress.event = fakeEvent('/fr', { jar });
  inProgress.event.locals.session = session;

  const user = sessionUser();

  expect(user).toEqual({ id: 'user-1', username: 'linnaeus', roles: ['USER', 'ADMIN'] });
  const sent = JSON.stringify(user);
  for (const hidden of ['the-access-token', 'the-refresh-token', 'the-id-token', sessionIdOf(session) as string]) {
    expect(sent).not.toContain(hidden);
  }
});

it('gives nothing of the id of the session through the session of the request either', () => {
  const session = openSession(
    fakeCookies().cookies,
    { id: 'user-1', username: 'linnaeus', roles: ['USER'] },
    { accessToken: 'a', refreshToken: 'r', idToken: 'i', accessExpiresAt: Temporal.Now.instant() },
  );

  expect(JSON.stringify(session)).not.toContain(sessionIdOf(session) as string);
  expect(Object.keys(session)).toEqual(['userId', 'username', 'roles']);
});
