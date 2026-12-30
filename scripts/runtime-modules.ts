/**
 * Copies to a folder the packages the built server of `app` imports at run time, from the
 * installed `node_modules`, so with the versions of the lockfile:
 *
 *   node scripts/runtime-modules.ts <folder>
 *
 * The build bundles the workspace packages and the development dependencies into the server, and
 * leaves the other dependencies of `app` as imports. `npm ci --omit=dev` cannot give that set: it
 * also installs the dependencies of the component library and their peers, which are build tools.
 */
import { cpSync, existsSync, readFileSync } from 'node:fs';
import path from 'node:path';

interface Manifest {
  dependencies?: Record<string, string>;
  optionalDependencies?: Record<string, string>;
  peerDependencies?: Record<string, string>;
}

const root = path.join(import.meta.dirname, '..');
const target = process.argv[2];
if (target === undefined) throw new Error('Usage: node scripts/runtime-modules.ts <folder>');

const manifestOf = (folder: string): Manifest =>
  JSON.parse(readFileSync(path.join(folder, 'package.json'), 'utf8')) as Manifest;

/** Finds a package as Node does: in the `node_modules` of the importer, then of each parent folder. */
const find = (name: string, importer: string): string | undefined => {
  for (let folder = importer; ; folder = path.dirname(folder)) {
    const candidate = path.join(folder, 'node_modules', name);
    if (existsSync(path.join(candidate, 'package.json'))) return candidate;
    if (folder === root) return undefined;
  }
};

const copied = new Set<string>();

const copy = (name: string, importer: string, { required }: { required: boolean }): void => {
  const folder = find(name, importer);
  if (folder === undefined) {
    if (required) throw new Error(`${name}, imported from ${importer}, is not installed`);
    return;
  }
  if (copied.has(folder)) return;
  copied.add(folder);
  // The same path under the target, so that a nested copy of a package stays nested.
  cpSync(folder, path.join(target, path.relative(path.join(root, 'node_modules'), folder)), { recursive: true });

  const { dependencies = {}, optionalDependencies = {}, peerDependencies = {} } = manifestOf(folder);
  for (const dependency of Object.keys(dependencies)) copy(dependency, folder, { required: true });
  // An optional dependency is missing on a platform it does not support, and a peer that the
  // package can do without is not installed.
  for (const dependency of [...Object.keys(optionalDependencies), ...Object.keys(peerDependencies)]) {
    copy(dependency, folder, { required: false });
  }
};

const app = path.join(root, 'app');
for (const name of Object.keys(manifestOf(app).dependencies ?? {})) {
  if (!name.startsWith('@plantaludum/')) copy(name, app, { required: true });
}
console.log(`${copied.size} packages copied to ${target}`);
