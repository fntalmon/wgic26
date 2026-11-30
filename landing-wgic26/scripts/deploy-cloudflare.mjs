import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseEnv } from 'node:util';
import { spawn } from 'node:child_process';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const cli = path.join(root, 'node_modules/wrangler/bin/wrangler.js');
async function run(args, input) {
  await new Promise((resolve, reject) => {
    const child = spawn(process.execPath, [cli, ...args], { cwd: root, stdio: [input ? 'pipe' : 'ignore', 'inherit', 'inherit'], env: { ...process.env, WRANGLER_SEND_METRICS: 'false' } });
    child.on('error', reject);
    child.on('exit', (code) => code === 0 ? resolve() : reject(new Error(`Wrangler exited ${code}`)));
    if (input) child.stdin.end(input);
  });
}
const secrets = parseEnv(await fs.readFile(path.join(root, '.dev.vars'), 'utf8'));
if (!secrets.CRON_SECRET || !secrets.ZOHO_PASS || !secrets.NEWSLETTER_EXPORT_SECRET) throw new Error('Prepare and verify the runtime secrets first.');
if (!process.argv.includes('--secrets-only')) await run(['deploy']);
// The CLI receives secrets on stdin; they never appear in command arguments,
// public files, or this script's output.
await run(['secret', 'bulk'], JSON.stringify(secrets));
console.log('Deployment runtime secrets uploaded without printing their values.');
