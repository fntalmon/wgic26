import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { detectLocale } from '../cloudflare/locale.mjs';
import { isPublicAsset } from '../cloudflare/public-assets.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const assets = path.join(root, '.cloudflare-dist/assets');
const contactEmail = 'wgic26.economics@udl.cat';
const { handle } = await import(pathToFileURL(path.join(root, '.cloudflare-dist/worker.js')));
const env = { ASSETS: { async fetch(request) {
  const pathname = decodeURIComponent(new URL(request.url).pathname);
  const full = path.resolve(assets, `.${pathname}`);
  assert.ok(full.startsWith(assets + path.sep), 'Asset path must remain inside the build');
  try {
    const body = await fs.readFile(full);
    const type = pathname.endsWith('.html') ? 'text/html; charset=utf-8' : 'application/octet-stream';
    return new Response(request.method === 'HEAD' ? null : body, { headers: { 'Content-Type': type } });
  } catch { return new Response('Not found', { status: 404 }); }
} } };
const req = (pathname, headers = {}, method = 'GET') => new Request(`https://www.wgic26.barcelona${pathname}`, { headers, method });
for (const pathname of ['img/logos/pedidos.json', 'docs/productos.json', 'img/logos/Start Networking at WGIC26.eml', 'docs/WGIC26_Poster_MailMerge_TEST.html']) {
  assert.equal(isPublicAsset(pathname), false);
  assert.equal((await handle(req('/' + pathname), env)).status, 404, 'Working files must never be published');
}
assert.equal(detectLocale(req('/', { 'accept-language': 'en-CA,en;q=0.8' })), 'en');
assert.equal(detectLocale(req('/', { 'accept-language': 'ca-ES,es;q=0.8' })), 'ca');
assert.equal(detectLocale(req('/', { 'accept-language': 'fr', cookie: 'NEXT_LOCALE=es; NEXT_LOCALE_MANUAL=1' })), 'es');
assert.equal(detectLocale(req('/', { 'accept-language': 'fr;q=0,es;q=0.8' })), 'es');
let pages = 0;
for (const locale of ['en', 'es', 'ca', 'pt', 'fr']) {
  try { await fs.access(path.join(assets, '_locales', locale, 'index.html')); } catch { continue; }
  for (const pathname of ['/', '/contact', '/program/congress', '/program/speakers', '/program/oral-presentations', '/program/posters', '/sponsors', '/admin/newsletter', '/blog', '/privacy', '/terms']) {
    const response = await handle(req(pathname, { cookie: `NEXT_LOCALE=${locale}; NEXT_LOCALE_MANUAL=1` }), env);
    assert.equal(response.status, 200, `${locale} ${pathname}`);
    const html = await response.text();
    assert.ok(html.includes(`<html lang="${locale}"`), `${locale} must render in its own language`);
    assert.ok(html.includes('/_next/static/'), 'Page must retain hydration assets');
    const footer = html.match(/<footer\b[\s\S]*?<\/footer>/)?.[0];
    assert.deepEqual([...(footer || '').matchAll(/href="mailto:([^"]+)"/g)].map((match) => match[1]), [contactEmail]);
    assert.ok(footer.includes('href="/contact"'), 'Footer must link to the contact page');
    assert.doesNotMatch(html, /href="mailto:[^"]*@wgic26\.org/i);
    if (pathname === '/contact') {
      const messages = JSON.parse(await fs.readFile(path.join(root, 'src/messages', `${locale}.json`), 'utf8'));
      const body = html.slice(0, html.indexOf('<footer'));
      assert.ok(body.includes(messages.contactPage.notice), 'Contact page must display the translated notice');
      assert.ok(body.includes(`href="mailto:${contactEmail}"`), 'Contact page must link to the current inbox');
    }
    assert.equal(response.headers.get('cache-control'), 'private, no-cache');
    pages++;
  }
}
assert.ok(pages >= 9, 'At least one locale must be built');
const missing = await handle(req('/this-page-does-not-exist'), env);
assert.equal(missing.status, 404);
const redirect = await handle(req('/travel'), env);
assert.equal(redirect.status, 308);
assert.equal(redirect.headers.get('location'), 'https://www.wgic26.barcelona/about/locations');
const rsc = await handle(req('/program/congress.txt'), env);
assert.equal(rsc.status, 200);
assert.equal(rsc.headers.get('content-type'), 'text/x-component');
const robots = await handle(req('/robots.txt'), env);
assert.equal(robots.status, 200);
assert.ok((await robots.text()).includes('Sitemap:'));
const sitemap = await handle(req('/sitemap.xml'), env);
assert.equal(sitemap.status, 200);
const sitemapText = await sitemap.text();
assert.ok(sitemapText.includes('/contact'), 'Contact page must be discoverable in the sitemap');
for (const pathname of ['/api/newsletter/stats', '/api/newsletter/weekly-report', '/api/weekly-registrations-report']) {
  assert.equal((await handle(req(pathname), env)).status, 401, `${pathname} must require authentication`);
}
assert.equal((await handle(req('/api/newsletter'), env)).status, 405);
assert.equal((await handle(req('/api/newsletter', { origin: 'https://another.example' }, 'POST'), env)).status, 403);
if (!(process.env.KV_REST_API_URL && process.env.KV_REST_API_TOKEN) &&
    !(process.env.UPSTASH_REDIS_REST_URL && process.env.UPSTASH_REDIS_REST_TOKEN)) {
  assert.equal((await handle(req('/api/newsletter', {}, 'POST'), env)).status, 503, 'An unconfigured subscription store must never claim success');
}
// Invalid data returns before any SMTP or Redis operation. These placeholders
// allow us to exercise the real proxy URL and Origin without live credentials.
const formEnvKeys = ['KV_REST_API_URL', 'KV_REST_API_TOKEN'];
const originalFormEnv = Object.fromEntries(formEnvKeys.map((key) => [key, process.env[key]]));
try {
  Object.assign(process.env, { KV_REST_API_URL: 'https://example.invalid', KV_REST_API_TOKEN: 'test-placeholder' });
  for (const pathname of ['/api/newsletter', '/api/interest-form', '/api/exhibitor-pack']) {
    for (const origin of ['https://www.wgic26.barcelona', 'https://wgic26.barcelona', 'https://wgic26.landing-wgic26.workers.dev']) {
      const request = new Request(`https://wgic26.landing-wgic26.workers.dev${pathname}`, { method: 'POST', headers: { Origin: origin, 'Content-Type': 'application/json' }, body: '{}' });
      const response = await handle(request, env);
      assert.equal(response.status, pathname === '/api/newsletter' ? 400 : 410, `${pathname} through the proxy from ${origin}`);
      if (response.status === 410) assert.equal((await response.json()).contactEmail, contactEmail);
    }
    for (const origin of ['https://unrelated.example', 'https://www.wgic26.barcelona.attacker.example']) {
      const request = new Request(`https://wgic26.landing-wgic26.workers.dev${pathname}`, { method: 'POST', headers: { Origin: origin, 'Content-Type': 'application/json' }, body: '{}' });
      assert.equal((await handle(request, env)).status, 403, `${pathname} must reject unrelated origins`);
    }
  }
} finally {
  for (const key of formEnvKeys) {
    if (originalFormEnv[key] === undefined) delete process.env[key];
    else process.env[key] = originalFormEnv[key];
  }
}
assert.equal((await handle(req('/api/newsletter/subscribers'), env)).status, process.env.NEWSLETTER_EXPORT_SECRET ? 401 : 503);
const downloads = JSON.parse(await fs.readFile(path.join(root, '.cloudflare-dist/downloads.json'), 'utf8'));
for (const [pathname, download] of Object.entries(downloads)) {
  const response = await handle(req(pathname), env);
  assert.equal(response.status, 200);
  assert.equal(response.headers.get('content-length'), String(download.size));
  const digest = createHash('sha256').update(Buffer.from(await response.arrayBuffer())).digest('hex');
  const original = createHash('sha256').update(await fs.readFile(path.join(root, 'public', pathname))).digest('hex');
  assert.equal(digest, original, 'Split downloads must reconstruct the original file byte for byte');
}
console.log(`Passed: ${pages} localized pages, locale selection, RSC, redirects, 404s, private endpoints and ${Object.keys(downloads).length} complete downloads.`);
