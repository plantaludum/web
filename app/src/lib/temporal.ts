/**
 * Loads the Temporal polyfill when the runtime has no `Temporal`, and nothing otherwise.
 *
 * `@gobrand/tiempo/native` throws when it is evaluated without `Temporal`, so this must settle
 * before any module that imports it runs.
 */
export const ensureTemporal = async (
  loadPolyfill: () => Promise<unknown> = () => import('temporal-polyfill/global'),
): Promise<void> => {
  if (typeof globalThis.Temporal === 'undefined') {
    await loadPolyfill();
  }
};
