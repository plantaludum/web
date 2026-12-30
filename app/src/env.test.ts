import { describe, expect, it } from 'vitest';
import { variables } from './env.ts';

type Result = { value?: unknown; issues?: readonly { message: string }[] };

const validate = (name: keyof typeof variables, value: string | undefined): Result =>
  (variables[name].schema as unknown as { '~standard': { validate: (value: unknown) => Result } })[
    '~standard'
  ].validate(value);

const base64Of = (bytes: number): string => Buffer.alloc(bytes, 7).toString('base64');

describe('SESSION_SECRET', () => {
  it('is refused when it is missing', () => {
    expect(validate('SESSION_SECRET', undefined).issues).toHaveLength(1);
    expect(validate('SESSION_SECRET', '').issues).toHaveLength(1);
  });

  it('is refused when it holds fewer than 32 bytes', () => {
    expect(validate('SESSION_SECRET', base64Of(31)).issues?.[0]?.message).toContain('at least 32 random bytes');
  });

  it('is refused when it is not base64', () => {
    expect(validate('SESSION_SECRET', 'not base64 at all, but longer than thirty-two characters').issues).toHaveLength(
      1,
    );
  });

  it('is accepted with 32 bytes, in base64 and in base64url', () => {
    const secret = Buffer.alloc(32, 0xfb);

    expect(validate('SESSION_SECRET', secret.toString('base64'))).toEqual({ value: secret.toString('base64') });
    expect(validate('SESSION_SECRET', secret.toString('base64url'))).toEqual({ value: secret.toString('base64url') });
  });
});

describe('KEYCLOAK_ISSUER_URL', () => {
  it('is refused when it is missing or not an http address', () => {
    expect(validate('KEYCLOAK_ISSUER_URL', undefined).issues).toHaveLength(1);
    expect(validate('KEYCLOAK_ISSUER_URL', 'localhost:8095/realms/plantaludum').issues).toHaveLength(1);
    expect(validate('KEYCLOAK_ISSUER_URL', '/realms/plantaludum').issues).toHaveLength(1);
    expect(validate('KEYCLOAK_ISSUER_URL', 'realms plantaludum').issues).toHaveLength(1);
  });

  it('is accepted as an absolute address', () => {
    expect(validate('KEYCLOAK_ISSUER_URL', 'http://localhost:8095/realms/plantaludum')).toEqual({
      value: 'http://localhost:8095/realms/plantaludum',
    });
  });
});

describe('variables with a default', () => {
  it('names the client plantaludum-web and the session file data/sessions.sqlite', () => {
    expect(validate('KEYCLOAK_CLIENT_ID', undefined)).toEqual({ value: 'plantaludum-web' });
    expect(validate('SESSION_DB_PATH', undefined)).toEqual({ value: 'data/sessions.sqlite' });
  });

  it('reads the files of Satoshi where `npm run fonts:fetch` writes them', () => {
    expect(validate('SATOSHI_DIR', undefined)).toEqual({ value: 'static/fonts/satoshi' });
  });

  it('announces a build that is not a commit outside an image', () => {
    expect(validate('BUILD_COMMIT', undefined)).toEqual({ value: 'development' });
    expect(validate('BUILD_COMMIT', '')).toEqual({ value: 'development' });
    expect(validate('BUILD_COMMIT', '0123456789abcdef0123456789abcdef01234567')).toEqual({
      value: '0123456789abcdef0123456789abcdef01234567',
    });
  });
});

describe('KEYCLOAK_CLIENT_SECRET', () => {
  it('is refused when it is missing', () => {
    expect(validate('KEYCLOAK_CLIENT_SECRET', '').issues).toHaveLength(1);
  });
});
