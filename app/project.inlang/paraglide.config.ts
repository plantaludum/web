import { defineConfig } from '@inlang/paraglide-js';

export default defineConfig({
  outdir: './src/lib/paraglide',
  emitTsDeclarations: true,
  strategy: ['url', 'cookie', 'preferredLanguage', 'baseLocale'],
  // Both locales carry a prefix. The default leaves the base locale without one, and then an
  // address without a prefix would mean "English" instead of "no language chosen": the `url`
  // strategy would resolve it and the cookie and the browser preference would never be read.
  urlPatterns: [
    {
      // A pattern of its own for the root, so that the home page is `/en` and not `/en/`.
      pattern: '/',
      localized: [
        ['en', '/en'],
        ['fr', '/fr'],
      ],
    },
    {
      pattern: '/:path(.*)?',
      localized: [
        ['en', '/en/:path(.*)?'],
        ['fr', '/fr/:path(.*)?'],
      ],
    },
  ],
  // The addresses of the sign-in have no language: Keycloak returns to exact addresses, and one
  // address per language would double them. The middleware leaves them alone.
  // `/version` and the files of the heading typeface have no language either: each one is read at
  // one address, by a health check, by a deployment or by the stylesheet.
  routeStrategies: [
    { match: '/auth/:path(.*)?', exclude: true },
    { match: '/version', exclude: true },
    { match: '/fonts/:path(.*)?', exclude: true },
  ],
  lazyUrlPatternPolyfill: true,
});
