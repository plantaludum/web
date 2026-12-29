/**
 * Downloads Satoshi, the heading typeface, into the folders that `app` and Storybook serve.
 *
 * Its licence (ITF Free Font License) allows a site to host the files, but forbids to put them in a
 * repository or a package. The folders are ignored by git, and the files must stay unmodified: no
 * subset, no conversion.
 */
import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';

const stylesheet = 'https://api.fontshare.com/v2/css?f[]=satoshi@1,2';
const root = path.join(import.meta.dirname, '..');
const folders = ['app/static/fonts/satoshi', 'packages/ui/.storybook/public/fonts/satoshi'];
const names = { normal: 'Satoshi-Variable.woff2', italic: 'Satoshi-VariableItalic.woff2' };

const get = async (url: string) => {
  const response = await fetch(url);
  if (!response.ok) throw new Error(`${url} answered ${response.status}`);
  return response;
};

const css = await (await get(stylesheet)).text();

for (const [style, name] of Object.entries(names)) {
  const face = css.split('@font-face').find((block) => block.includes(`font-style: ${style}`));
  const address = face?.match(/url\('([^']+\.woff2)'\)/)?.[1];
  if (!address) throw new Error(`Fontshare no longer lists the ${style} variable file of Satoshi`);

  const file = Buffer.from(await (await get(new URL(address, stylesheet).href)).arrayBuffer());
  if (file.toString('latin1', 0, 4) !== 'wOF2') throw new Error(`${address} is not a woff2 file`);

  for (const folder of folders) {
    await mkdir(path.join(root, folder), { recursive: true });
    await writeFile(path.join(root, folder, name), file);
    console.log(path.join(folder, name));
  }
}
