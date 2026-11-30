import fs from 'node:fs/promises';
import assert from 'node:assert/strict';
import { parseEnv } from 'node:util';

const base = process.env.WGIC_PREVIEW_URL || 'https://wgic26.landing-wgic26.workers.dev';
const secrets = parseEnv(await fs.readFile(new URL('../.dev.vars', import.meta.url), 'utf8'));
let pages = 0;
for (const locale of ['en', 'es', 'ca', 'pt', 'fr']) {
  for (const pathname of ['/', '/program/congress', '/program/speakers', '/blog']) {
    const response = await fetch(base + pathname, { headers: { cookie: `NEXT_LOCALE=${locale}; NEXT_LOCALE_MANUAL=1` } });
    const text = await response.text();
    assert.equal(response.status, 200, `${locale} ${pathname}`);
    assert.ok(text.includes(`<html lang="${locale}"`), `${locale} ${pathname}`);
    pages++;
  }
}
const mail = await fetch(base + '/api/health?check=mail', { headers: { Authorization: `Bearer ${secrets.CRON_SECRET}` } });
const mailResult = await mail.json();
console.log(JSON.stringify({ check: 'remote SMTP authentication (no email sent)', status: mail.status, ok: mailResult.checks?.smtp === true, errorCode: mailResult.code }));
const stats = await fetch(base + '/api/newsletter/stats', { headers: { Authorization: `Bearer ${secrets.NEWSLETTER_STATS_SECRET}` } });
console.log(JSON.stringify({ check: 'authenticated Redis stats', status: stats.status }));
await stats.body?.cancel();
const workbook = await fetch(base + '/api/newsletter/subscribers?format=xlsx', { headers: { Authorization: `Bearer ${secrets.NEWSLETTER_EXPORT_SECRET}` } });
console.log(JSON.stringify({ check: 'authenticated XLSX export headers only', status: workbook.status, type: workbook.headers.get('content-type') }));
await workbook.body?.cancel();
console.log(`Verified ${pages} live pages in all five languages. Private response bodies were cancelled without reading or saving subscriber data.`);
assert.equal(mail.status, 200, 'Remote SMTP verification must succeed');
assert.equal(stats.status, 200, 'Remote database connectivity must succeed');
assert.equal(workbook.status, 200, 'Remote export must succeed');
