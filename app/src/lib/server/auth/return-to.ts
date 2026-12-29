const HOME = '/';

/**
 * The page of the app that `value` names, as a path with its query and its fragment, or the home
 * page when `value` is missing, names another site or names an address of the sign-in itself.
 */
export const safeReturnTo = (value: string | null | undefined, origin: string): string => {
  if (!value || !value.startsWith('/') || value.startsWith('//') || value.startsWith('/\\')) return HOME;
  // The parser removes tabs and line breaks and reads `\` as `/`: `/\t/host` is `//host` for a
  // browser. Comparing the parsed origin catches what the checks on the text miss.
  if (!URL.canParse(value, origin)) return HOME;
  const url = new URL(value, origin);
  if (url.origin !== origin) return HOME;
  if (url.pathname === '/auth' || url.pathname.startsWith('/auth/')) return HOME;
  return `${url.pathname}${url.search}${url.hash}`;
};
