// Builds the static site: copies public/ and the compiled TypeScript (dist/) into site/.
import { cpSync, rmSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const site = join(root, 'site');
rmSync(site, { recursive: true, force: true });
mkdirSync(site, { recursive: true });
cpSync(join(root, 'public'), site, { recursive: true });
cpSync(join(root, 'dist'), join(site, 'js'), { recursive: true });
console.log('site/ ready');
