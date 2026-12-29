import { describe, expect, it } from 'vitest';
import { safeReturnTo } from './return-to.ts';

const origin = 'https://plantaludum.org';
const returnTo = (value: string | null | undefined): string => safeReturnTo(value, origin);

describe('safeReturnTo', () => {
  it('keeps a path of the app, with its language, its query and its fragment', () => {
    expect(returnTo('/fr')).toBe('/fr');
    expect(returnTo('/fr/quizzes')).toBe('/fr/quizzes');
    expect(returnTo('/en/quizzes?page=2&q=oak%20tree#results')).toBe('/en/quizzes?page=2&q=oak%20tree#results');
    expect(returnTo('/')).toBe('/');
  });

  it('gives the home page for an empty or missing value', () => {
    expect(returnTo('')).toBe('/');
    expect(returnTo(null)).toBe('/');
    expect(returnTo(undefined)).toBe('/');
  });

  it.each([
    'https://evil.example/fr',
    'http://plantaludum.org/fr',
    'https://plantaludum.org.evil.example/',
    'javascript:alert(1)',
    'evil.example/fr',
    'fr/quizzes',
  ])('gives the home page for the address %s', (value) => {
    expect(returnTo(value)).toBe('/');
  });

  it.each(['//evil.example', '//evil.example/fr', '///evil.example', '/\\evil.example', '/\\/evil.example'])(
    'gives the home page for %s, which a browser reads as another site',
    (value) => {
      expect(returnTo(value)).toBe('/');
    },
  );

  it.each(['/\t/evil.example', '/\n/evil.example', '/\r\\evil.example'])(
    'gives the home page when a tab or a line break hides another site',
    (value) => {
      expect(returnTo(value)).toBe('/');
    },
  );

  it('gives the home page for an absolute address of the app itself', () => {
    expect(returnTo('https://plantaludum.org/fr/quizzes')).toBe('/');
  });

  it.each(['/auth', '/auth/sign-in', '/auth/sign-in?returnTo=/fr', '/auth/callback?code=1', '/auth/../auth/sign-out'])(
    'gives the home page for %s, an address of the sign-in',
    (value) => {
      expect(returnTo(value)).toBe('/');
    },
  );

  it('keeps a page whose name only starts like the sign-in', () => {
    expect(returnTo('/authors')).toBe('/authors');
    expect(returnTo('/fr/auth/help')).toBe('/fr/auth/help');
  });
});
