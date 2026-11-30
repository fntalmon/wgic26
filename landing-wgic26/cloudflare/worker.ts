import downloads from '../.cloudflare-dist/downloads.json';
import { NextRequest } from './next-server-shim';
import { POST as newsletter } from '../src/app/api/newsletter/route';
import { POST as interest } from '../src/app/api/interest-form/route';
import { POST as exhibitor } from '../src/app/api/exhibitor-pack/route';
import { GET as subscribers } from '../src/app/api/newsletter/subscribers/route';
import { GET as stats } from '../src/app/api/newsletter/stats/route';
import { GET as weeklyNewsletter } from '../src/app/api/newsletter/weekly-report/route';
import { GET as weeklyRegistrations } from '../src/app/api/weekly-registrations-report/route';
import { fetchProgram } from '../src/lib/program-api';
import { detectLocale } from './locale.mjs';
import nodemailer from 'nodemailer';
import type { NextRequest as FrameworkRequest } from 'next/server';

type Env = { ASSETS: { fetch(request: Request): Promise<Response> }; CRON_SECRET?: string };
type Context = { waitUntil(promise: Promise<unknown>): void };
// Vercel rewrites the upstream URL to workers.dev while browsers keep the
// public website's Origin header.
const publicFormOrigins = new Set(['https://wgic26.barcelona', 'https://www.wgic26.barcelona']);
const redirects: Record<string, string> = {
  '/travel': '/about/locations', '/key-note-speakers': '/program/speakers',
  '/program/speakers-test': '/program/speakers', '/test-iframe': '/registration',
  '/exhibitors': '/sponsors', '/plan-your-stay': '/', '/program/gaudi-year-2026': '/',
};
const routes: Record<string, { method: string; handler: (request: FrameworkRequest) => Promise<Response> }> = {
  '/api/newsletter': { method: 'POST', handler: newsletter },
  '/api/interest-form': { method: 'POST', handler: interest },
  '/api/exhibitor-pack': { method: 'POST', handler: exhibitor },
  '/api/newsletter/subscribers': { method: 'GET', handler: subscribers },
  '/api/newsletter/stats': { method: 'GET', handler: stats },
  '/api/newsletter/weekly-report': { method: 'GET', handler: weeklyNewsletter },
  '/api/weekly-registrations-report': { method: 'GET', handler: weeklyRegistrations },
};

function secured(response: Response, page = false) {
  const result = new Response(response.body, response);
  result.headers.set('X-Content-Type-Options', 'nosniff');
  result.headers.set('X-Frame-Options', 'SAMEORIGIN');
  result.headers.set('Referrer-Policy', 'strict-origin-when-cross-origin');
  result.headers.set('Permissions-Policy', 'camera=(), microphone=(), geolocation=(), browsing-topics=()');
  result.headers.set('Content-Security-Policy', "frame-src 'self' https://www.youtube.com https://*.youtube.com https://www.youtube-nocookie.com https://*.youtube-nocookie.com https://youtu.be https://drive.google.com https://docs.google.com https://*.google.com https://*.googleusercontent.com https://panel.helice.app https://*.helice.app https://www.google.com https://www.gstatic.com; frame-ancestors 'self'; object-src 'none'; script-src 'self' 'unsafe-inline' 'unsafe-eval' https://panel.helice.app https://*.helice.app https://www.google.com https://www.gstatic.com https://*.googleapis.com https://www.googletagmanager.com https://*.youtube.com https://*.ytimg.com; connect-src 'self' https://panel.helice.app https://*.helice.app https://*.google-analytics.com https://*.analytics.google.com https://*.googletagmanager.com https://*.youtube.com;");
  if (page) {
    result.headers.set('Cache-Control', 'private, no-cache');
    result.headers.set('Vary', 'Cookie, Accept-Language');
  }
  return result;
}

export async function handle(request: Request, env: Env, _ctx?: Context): Promise<Response> {
  const url = new URL(request.url);
  const pathname = url.pathname.length > 1 ? url.pathname.replace(/\/$/, '') : '/';
  if (redirects[pathname]) return Response.redirect(new URL(redirects[pathname] + url.search, url), 308);
  const locale = detectLocale(request);
  if (pathname.startsWith('/api/')) {
    try {
      if (pathname === '/api/health') {
        if (!env.CRON_SECRET || request.headers.get('authorization') !== `Bearer ${env.CRON_SECRET}`) return Response.json({ error: 'Unauthorized' }, { status: 401 });
        const checks: Record<string, boolean> = { static: true };
        if (url.searchParams.get('check') === 'mail') {
          const transport = nodemailer.createTransport({
            host: process.env.ZOHO_SMTP_HOST || 'smtppro.zoho.com', port: 465, secure: true,
            auth: { user: process.env.ZOHO_USER, pass: process.env.ZOHO_PASS },
            connectionTimeout: 10000, greetingTimeout: 10000, socketTimeout: 10000,
          });
          try { checks.smtp = await transport.verify(); }
          catch (error) {
            const failure = error as { code?: string; name?: string; message?: string };
            return Response.json({ ok: false, error: 'SMTP verification failed', code: failure.code || failure.name,
              compatibilityFailure: /not implemented|not supported|not a function/i.test(failure.message || '') },
            { status: 503, headers: { 'Cache-Control': 'no-store' } });
          } finally { transport.close(); }
        }
        return Response.json({ ok: true, checks }, { headers: { 'Cache-Control': 'no-store' } });
      }
      if (pathname === '/api/program/session') {
        const id = url.searchParams.get('id');
        if (!id || !/^\d+$/.test(id)) return Response.json({ error: 'Invalid session id' }, { status: 400 });
        const data = await fetchProgram('session.php', locale, { idsession: id });
        return Response.json({ speakers: data.speakers || [], presenters: data.presenters || [], moderators: data.moderators || [] });
      }
      const route = routes[pathname];
      if (!route) return Response.json({ error: 'Not found' }, { status: 404 });
      if (request.method !== route.method) return Response.json({ error: 'Method not allowed' }, { status: 405, headers: { Allow: route.method } });
      if (route.method === 'POST') {
        const origin = request.headers.get('origin');
        if (origin && origin !== url.origin && !publicFormOrigins.has(origin)) return Response.json({ error: 'Forbidden' }, { status: 403 });
        if (Number(request.headers.get('content-length') || 0) > 16384) return Response.json({ error: 'Request too large' }, { status: 413 });
        // During first deployment secrets are installed separately. Never
        // acknowledge a form that cannot yet deliver or persist its data.
        const mailReady = process.env.ZOHO_USER && process.env.ZOHO_PASS;
        const redisReady = (process.env.KV_REST_API_URL && process.env.KV_REST_API_TOKEN) ||
          (process.env.UPSTASH_REDIS_REST_URL && process.env.UPSTASH_REDIS_REST_TOKEN);
        if (!mailReady || (pathname === '/api/newsletter' && !redisReady)) {
          return Response.json({ error: 'Service temporarily unavailable. Please try again shortly.' }, { status: 503, headers: { 'Cache-Control': 'no-store' } });
        }
      } else if (pathname !== '/api/newsletter/subscribers') {
        // Operational endpoints must not become public when an optional secret
        // from Vercel is absent in the new environment.
        const secret = pathname.endsWith('/stats') ? process.env.NEWSLETTER_STATS_SECRET || env.CRON_SECRET : env.CRON_SECRET;
        if (!secret || (request.headers.get('authorization') !== `Bearer ${secret}` && url.searchParams.get('token') !== secret)) {
          return Response.json({ error: 'Unauthorized' }, { status: 401 });
        }
      }
      // The bundle replaces next/server with the Web API shim. Handlers use
      // only json(), headers and nextUrl, all implemented by this adapter.
      const response = await route.handler(new NextRequest(request) as unknown as FrameworkRequest);
      const result = secured(response);
      if (!result.headers.has('Cache-Control')) result.headers.set('Cache-Control', 'no-store');
      return result;
    } catch {
      return Response.json({ error: 'Service temporarily unavailable' }, { status: 503 });
    }
  }
  if (!['GET', 'HEAD'].includes(request.method)) return new Response('Method not allowed', { status: 405 });
  const download = (downloads as Record<string, { parts: string[]; size: number; name: string }>)[decodeURIComponent(pathname)];
  if (download) {
    let partIndex = 0;
    let reader: ReadableStreamDefaultReader<Uint8Array> | undefined;
    const stream = new ReadableStream({
      async pull(controller) {
        try {
          while (true) {
            if (!reader) {
              if (partIndex === download.parts.length) { controller.close(); return; }
              const response = await env.ASSETS.fetch(new Request(new URL(download.parts[partIndex++], url)));
              if (!response.ok || !response.body) throw new Error('Missing download part');
              reader = response.body.getReader();
            }
            const { done, value } = await reader.read();
            if (!done) { controller.enqueue(value); return; }
            reader.releaseLock();
            reader = undefined;
          }
        } catch (error) { controller.error(error); }
      },
      async cancel(reason) { await reader?.cancel(reason); },
    });
    return secured(new Response(request.method === 'HEAD' ? null : stream, { headers: {
      'Content-Type': 'application/vnd.openxmlformats-officedocument.presentationml.presentation',
      'Content-Length': String(download.size), 'Content-Disposition': `attachment; filename="${download.name}"`,
      'Cache-Control': 'public, max-age=86400',
    } }));
  }
  // Assets and exported React payloads keep their existing public URLs.
  const rsc = request.headers.get('rsc') === '1' || (pathname.endsWith('.txt') && pathname !== '/robots.txt');
  const isPage = !/\.[a-z0-9]+$/i.test(pathname);
  if (!isPage && !rsc) return secured(await env.ASSETS.fetch(request));
  const base = pathname === '/' ? '/index' : pathname;
  const assetPath = `/_locales/${locale}${rsc ? base.replace(/\.txt$/, '') + '.txt' : base + '.html'}`;
  let response = await env.ASSETS.fetch(new Request(new URL(assetPath, url), { method: request.method }));
  if (response.status === 404) {
    const missing = await env.ASSETS.fetch(new Request(new URL(`/_locales/${locale}/404.html`, url)));
    response = new Response(missing.body, { status: 404, headers: missing.headers });
  }
  const result = secured(response, true);
  if (rsc && result.ok) result.headers.set('Content-Type', 'text/x-component');
  if (!rsc) result.headers.append('Set-Cookie', `NEXT_LOCALE=${locale}; Path=/; Max-Age=31536000; SameSite=Lax`);
  return result;
}

export default {
  fetch: handle,
  async scheduled(_event: unknown, env: Env, ctx: Context) {
    if (!env.CRON_SECRET) throw new Error('CRON_SECRET is required for weekly reports');
    for (const pathname of ['/api/newsletter/weekly-report', '/api/weekly-registrations-report']) {
      ctx.waitUntil(handle(new Request(`https://www.wgic26.barcelona${pathname}`, { headers: { authorization: `Bearer ${env.CRON_SECRET}` } }), env).then((response) => {
        if (!response.ok) throw new Error(`Weekly report failed: ${pathname} (${response.status})`);
      }));
    }
  },
};
