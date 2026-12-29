import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const packageRoot = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const target = resolve(packageRoot, 'openapi/api-docs.json');
const source = process.env.API_SNAPSHOT
  ? resolve(process.env.INIT_CWD ?? process.cwd(), process.env.API_SNAPSHOT)
  : resolve(packageRoot, '../../../api/sdk/specs/api-docs.json');

if (!existsSync(source)) {
  console.error(
    `OpenAPI snapshot not found: ${source}\n` +
      'Clone the api repository next to web, or set API_SNAPSHOT to the path of api-docs.json.',
  );
  process.exit(1);
}

const snapshot = readFileSync(source);
if (snapshot.equals(readFileSync(target))) {
  console.log(`The snapshot is already the copy of ${source}: no difference.`);
} else {
  writeFileSync(target, snapshot);
  console.log(`Snapshot updated from ${source}.`);
}

execFileSync('npm', ['run', 'generate'], { cwd: packageRoot, stdio: 'inherit' });
