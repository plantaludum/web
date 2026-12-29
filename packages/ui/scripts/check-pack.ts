/**
 * Proves that the package works alone: packs it, checks that the archive holds every entry of
 * `exports`, installs it in a throwaway project outside the workspace, then builds there a page that
 * imports every component and `theme.css`. In the workspace, a missing file or an undeclared
 * dependency can be found by chance through a sibling package.
 *
 * Run `npm run build -w @plantaludum/ui` first.
 */
import { execFileSync } from 'node:child_process';
import { mkdtemp, mkdir, readdir, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';

const root = path.join(import.meta.dirname, '..');
const manifest = JSON.parse(await readFile(path.join(root, 'package.json'), 'utf8'));
const project = await mkdtemp(path.join(tmpdir(), 'plantaludum-ui-'));

const npm = (cwd: string, ...args: string[]) =>
  execFileSync('npm', args, { cwd, encoding: 'utf8', stdio: ['ignore', 'pipe', 'inherit'] });

const write = async (file: string, content: string) => {
  await mkdir(path.dirname(path.join(project, file)), { recursive: true });
  await writeFile(path.join(project, file), content);
};

/** The entries as a consumer writes them, with the wildcard replaced by each component. */
const listEntries = async (files: Set<string>) => {
  const children = await readdir(path.join(root, 'src/lib/components/ui'), { withFileTypes: true });
  const components = children.filter((child) => child.isDirectory()).map((child) => child.name);
  const entries: string[] = [];
  const missing: string[] = [];

  for (const [entry, target] of Object.entries<string | Record<string, string>>(manifest.exports)) {
    const targets = typeof target === 'string' ? [target] : Object.values(target);
    for (const name of entry.includes('*') ? components : ['']) {
      entries.push(manifest.name + entry.slice(1).replace('*', name));
      missing.push(
        ...targets
          .map((file) => file.replace('./', '').replace('*', name))
          .filter((file) => !files.has(file))
          .map((file) => `${entry.replace('*', name)} points to ${file}`),
      );
    }
  }
  if (missing.length > 0) throw new Error(`The archive lacks a file of "exports":\n${missing.join('\n')}`);
  return entries;
};

try {
  const [archive] = Object.values<{ filename: string; files: { path: string }[] }>(
    JSON.parse(npm(root, 'pack', '--json', '--pack-destination', project)),
  );
  if (!archive) throw new Error('npm packed nothing');

  const files = new Set(archive.files.map((file) => file.path));
  const forbidden = [...files].filter((file) => /\.(test|stories)\.|satoshi|\.npmrc|\.env/i.test(file));
  if (forbidden.length > 0) throw new Error(`The archive must not hold:\n${forbidden.join('\n')}`);

  const modules = (await listEntries(files)).filter((entry) => !entry.endsWith('.css'));
  const { svelte, vite, tailwindcss, ...tools } = manifest.devDependencies;

  await write(
    'package.json',
    JSON.stringify({
      private: true,
      type: 'module',
      dependencies: { [manifest.name]: `file:${path.basename(archive.filename)}`, svelte, tailwindcss },
      devDependencies: {
        vite,
        '@sveltejs/vite-plugin-svelte': tools['@sveltejs/vite-plugin-svelte'],
        '@tailwindcss/vite': tools['@tailwindcss/vite'],
      },
    }),
  );
  await write(
    'vite.config.js',
    `import { svelte } from '@sveltejs/vite-plugin-svelte';
import tailwindcss from '@tailwindcss/vite';
export default { plugins: [tailwindcss(), svelte()], logLevel: 'error' };`,
  );
  await write('index.html', '<div id="app"></div><script type="module" src="/src/main.js"></script>');
  await write('src/app.css', `@import '${manifest.name}/theme.css';\n@source '../node_modules/${manifest.name}/dist';`);
  // Exported on the window, so that the bundler cannot drop a component that the page does not draw.
  await write(
    'src/main.js',
    `import { mount } from 'svelte';
import './app.css';
import Page from './Page.svelte';
${modules.map((entry, index) => `import * as entry${index} from '${entry}';`).join('\n')}
window.entries = [${modules.map((_, index) => `entry${index}`).join(', ')}];
mount(Page, { target: document.getElementById('app') });`,
  );
  await write(
    'src/Page.svelte',
    `<script>
  import { Button } from '${manifest.name}/button';
  import { LabelsProvider } from '${manifest.name}/labels';
  import { fr } from '${manifest.name}/labels/fr';
</script>
<LabelsProvider labels={fr} locale="fr"><Button>Jouer</Button></LabelsProvider>`,
  );

  npm(project, 'install', '--no-audit', '--no-fund', '--loglevel=error');
  npm(project, 'exec', '--', 'vite', 'build');

  const assets = path.join(project, 'dist/assets');
  const stylesheet = (await readdir(assets)).find((file) => file.endsWith('.css'));
  const css = stylesheet ? await readFile(path.join(assets, stylesheet), 'utf8') : '';
  for (const expected of ['--primary:', '.bg-primary', 'Open Sans Variable']) {
    if (!css.includes(expected)) throw new Error(`The stylesheet of the page lacks "${expected}"`);
  }

  console.log(`${path.basename(archive.filename)}: ${files.size} files, ${modules.length} modules built alone`);
} finally {
  await rm(project, { recursive: true, force: true });
}
