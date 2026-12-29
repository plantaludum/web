import { afterEach, expect, it, vi } from 'vitest';
import { ensureTemporal } from './temporal.ts';

afterEach(() => {
  vi.unstubAllGlobals();
});

it('does not load the polyfill when Temporal exists', async () => {
  const loadPolyfill = vi.fn(async () => {});

  await ensureTemporal(loadPolyfill);

  expect(loadPolyfill).not.toHaveBeenCalled();
});

it('loads the polyfill when Temporal is missing', async () => {
  vi.stubGlobal('Temporal', undefined);
  const loadPolyfill = vi.fn(async () => {});

  await ensureTemporal(loadPolyfill);

  expect(loadPolyfill).toHaveBeenCalledOnce();
});
