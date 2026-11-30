import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { isPublicAsset } from '../cloudflare/public-assets.mjs';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const source = path.join(root, 'public');
const output = path.join(root, '.cloudflare-dist/assets');
let excluded = 0;
async function walk(directory) {
  for (const entry of await fs.readdir(directory, { withFileTypes: true })) {
    const file = path.join(directory, entry.name);
    if (entry.isDirectory()) { await walk(file); continue; }
    const relative = path.relative(source, file);
    if (isPublicAsset(relative)) continue;
    const target = path.resolve(output, relative);
    if (!target.startsWith(output + path.sep)) throw new Error('Unsafe asset path');
    await fs.rm(target, { force: true });
    excluded++;
  }
}
await walk(source);
console.log(`Excluded ${excluded} working files from the generated deployment. Source files were preserved.`);
