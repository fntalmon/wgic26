import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawn } from 'node:child_process';
import { createHash } from 'node:crypto';
import { isPublicAsset } from '../cloudflare/public-assets.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const stage = path.join(root, '.cloudflare-build');
const dist = path.join(root, '.cloudflare-dist');
const assets = path.join(dist, 'assets');
const locales = ['en', 'es', 'ca', 'pt', 'fr'];
const selected = process.argv.slice(2).filter((value) => locales.includes(value));
const languages = selected.length ? selected : locales;

async function reset(directory) {
  const relative = path.relative(root, path.resolve(directory));
  if (!relative || relative.startsWith('..') || path.isAbsolute(relative)) throw new Error('Unsafe build directory');
  await fs.rm(directory, { recursive: true, force: true });
  await fs.mkdir(directory, { recursive: true });
}
async function copy(from, to) { await fs.cp(from, to, { recursive: true }); }
async function run(command, args, env = {}) {
  await new Promise((resolve, reject) => {
    const child = spawn(command, args, { cwd: stage, env: { ...process.env, ...env }, stdio: 'inherit' });
    child.on('error', reject);
    child.on('exit', (code) => code === 0 ? resolve() : reject(new Error(`Build exited ${code}`)));
  });
}
async function files(directory) {
  const result = [];
  for (const entry of await fs.readdir(directory, { withFileTypes: true })) {
    const full = path.join(directory, entry.name);
    result.push(...(entry.isDirectory() ? await files(full) : [full]));
  }
  return result;
}

await reset(stage);
if (!selected.length) await reset(dist);
await fs.mkdir(assets, { recursive: true });
for (const name of ['src', 'content', 'tsconfig.json', 'package.json']) await copy(path.join(root, name), path.join(stage, name));
for (const name of (await fs.readdir(root)).filter((name) => name.startsWith('postcss.config.'))) await copy(path.join(root, name), path.join(stage, name));
for (const name of ['robots.ts', 'sitemap.ts']) await fs.appendFile(path.join(stage, 'src/app', name), '\nexport const dynamic = "force-static";\n');
// Secrets, APIs, and request middleware never enter the static compilation.
await fs.rm(path.join(stage, 'src/app/api'), { recursive: true, force: true });
await fs.rm(path.join(stage, 'src/middleware.ts'), { force: true });
await fs.symlink(path.join(root, 'node_modules'), path.join(stage, 'node_modules'), process.platform === 'win32' ? 'junction' : 'dir');
await fs.writeFile(path.join(stage, 'next.config.mjs'), `import createNextIntlPlugin from 'next-intl/plugin';
export default createNextIntlPlugin('./src/i18n/request.ts')({output:'export', images:{unoptimized:true}, eslint:{ignoreDuringBuilds:true}});\n`);
await fs.writeFile(path.join(stage, 'src/i18n/request.ts'), `import {getRequestConfig} from 'next-intl/server';
export default getRequestConfig(async () => { const locale = process.env.WGIC_STATIC_LOCALE || 'en'; return {locale, messages:(await import('../messages/'+locale+'.json')).default}; });\n`);

for (const locale of languages) {
  console.log(`\nBuilding static language: ${locale}`);
  await run(process.execPath, [path.join(root, 'node_modules/next/dist/bin/next'), 'build'], {
    WGIC_STATIC_LOCALE: locale, NEXT_PUBLIC_STATIC_SITE: '1', NEXT_TELEMETRY_DISABLED: '1',
  });
  const output = path.join(stage, 'out');
  const destination = path.join(assets, '_locales', locale);
  await fs.mkdir(destination, { recursive: true });
  for (const file of await files(output)) {
    const relative = path.relative(output, file);
    const shared = relative.startsWith(`_next${path.sep}`) || ['robots.txt', 'sitemap.xml', 'favicon.ico'].includes(relative);
    const target = shared ? path.join(assets, relative) : path.join(destination, relative);
    await fs.mkdir(path.dirname(target), { recursive: true });
    await copy(file, target);
  }
  // Next embeds the locale in server output; rebuild all server modules per language.
  await reset(path.join(stage, '.next'));
  await reset(output);
}

const largeFiles = {};
for (const file of await files(path.join(root, 'public'))) {
  const relative = path.relative(path.join(root, 'public'), file).replaceAll('\\', '/');
  if (!isPublicAsset(relative)) continue;
  const buffer = await fs.readFile(file);
  if (buffer.length > 25 * 1024 * 1024) {
    // Split downloads into deployable assets; the Worker streams the original bytes.
    const id = createHash('sha256').update(buffer).digest('hex').slice(0, 20);
    const parts = [];
    for (let start = 0; start < buffer.length; start += 16 * 1024 * 1024) {
      const part = `/_downloads/${id}-${parts.length}.bin`;
      await fs.mkdir(path.join(assets, '_downloads'), { recursive: true });
      await fs.writeFile(path.join(assets, part), buffer.subarray(start, start + 16 * 1024 * 1024));
      parts.push(part);
    }
    largeFiles[`/${relative}`] = { parts, size: buffer.length, name: path.basename(file) };
  } else {
    await fs.mkdir(path.dirname(path.join(assets, relative)), { recursive: true });
    await copy(file, path.join(assets, relative));
  }
}
await fs.writeFile(path.join(dist, 'downloads.json'), JSON.stringify(largeFiles));
await import('./bundle-cloudflare.mjs');
console.log(`Cloudflare build ready: ${dist}`);
