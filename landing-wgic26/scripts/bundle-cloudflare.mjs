import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { build } from 'esbuild';
import fs from 'node:fs/promises';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
await fs.writeFile(path.join(root, '.cloudflare-dist/package.json'), '{"type":"module"}\n');
await build({ entryPoints: [path.join(root, 'cloudflare/worker.ts')], outfile: path.join(root, '.cloudflare-dist/worker.js'),
  bundle: true, format: 'esm', platform: 'node', target: 'es2022', minify: true,
  external: ['cloudflare:*', 'node:*'], alias: { 'next/server': path.join(root, 'cloudflare/next-server-shim.ts') },
  tsconfig: path.join(root, 'tsconfig.json'),
  banner: { js: 'import {createRequire} from "node:module"; const require = createRequire(import.meta.url);' },
});
