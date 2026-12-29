import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import { parseEnv } from 'node:util';

const base = process.env.WGIC_PREVIEW_URL || 'http://127.0.0.1:8787';
for (const pathname of ['/', '/contact', '/program/congress', '/program/speakers', '/sponsors', '/blog', '/program/congress.txt', '/robots.txt', '/sitemap.xml']) {
  const response = await fetch(base + pathname, { headers: { 'accept-language': 'en', cookie: 'NEXT_LOCALE=en; NEXT_LOCALE_MANUAL=1' } });
  assert.equal(response.status, 200, pathname);
  const text = await response.text();
  assert.ok(text.length > 0, `${pathname} must have content`);
  if (pathname === '/') assert.ok(text.includes('<html lang="en"'));
}
for (const pathname of ['/api/newsletter', '/api/interest-form', '/api/exhibitor-pack']) {
  const response = await fetch(base + pathname, { method: 'POST', headers: { 'Content-Type': 'application/json', Origin: new URL(base).origin }, body: '{}' });
  assert.equal(response.status, pathname === '/api/newsletter' ? 400 : 410, `${pathname} must respond without sending or persisting data`);
}
assert.equal((await fetch(base + '/api/newsletter', { method: 'POST', headers: { 'Content-Type': 'application/json', Origin: 'https://unrelated.example' }, body: '{}' })).status, 403);
assert.equal((await fetch(base + '/api/newsletter/weekly-report')).status, 401);
if (process.argv.includes('--verify-mail')) {
  const env = parseEnv(await fs.readFile(new URL('../.env', import.meta.url), 'utf8'));
  const response = await fetch(base + '/api/health?check=mail', { headers: { Authorization: `Bearer ${env.CRON_SECRET}` } });
  const data = await response.json();
  assert.equal(response.status, 200, `SMTP verification failed (${response.status})`);
  assert.equal(data.checks.smtp, true);
  console.log('SMTP authentication verified without sending email.');
}
console.log('Passed: Cloudflare runtime serves pages, React navigation, metadata, form validation and protected operations.');
