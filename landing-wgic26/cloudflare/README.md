# WGIC26 on Cloudflare Free

## Deployment status — 20 November 2026

Live deployment: https://wgic26.landing-wgic26.workers.dev

- Usage audit (read-only dashboard inspection, 20 November 2026): team Usage,
  Last 30 Days, showed Fluid Active CPU 4h 5m / 4h; WGIC 99.9% of CPU and
  torneo-lunes 13 seconds (0.1%). Function invocations: 128,542 total.
  Fast Data Transfer: 74.73 GB / 100 GB; Fluid Provisioned Memory: 13.6 GB-hrs.
  WGIC Functions, All Environments, Last 12 hours, showed 494 invocations.
  Leading displayed CPU routes were `/` (183 invocations, 15s CPU),
  `/program/congress` (18, 14s), `/_not-found` (48, 4.77s), and
  `/program/speakers` (17, 2.29s). This recent route sample is not a monthly
  attribution or proof of bot traffic. Source confirms that root layout
  calls getLocale/getMessages, backed by request-time cookies(), causing
  dynamic rendering in the original Next.js deployment. Program data has
  60-second fetch revalidation; the Cloudflare version prebuilds pages.
  Both Vercel and Cloudflare still contain Friday weekly report schedules;
  prevent duplicate schedules when service resumes. Public-host rewrite does
  not cover every preview/default vercel.app hostname or other team project.
- Current status: the owner upgraded Vercel to monthly Pro on 20 November.
  The dashboard shows the current cycle as 20 November–20 December 2026.
  Public-domain HTML, React navigation, metadata and protected-operation
  smoke checks now pass through the Cloudflare bridge. Renewal cancellation,
  spend-pause configuration and removal of duplicate Vercel schedules remain
  pending; do not report these as completed without dashboard verification.
- Outage history: Vercel paused the Hobby account after
  102% Fluid Active CPU usage. Public checks confirmed HTTP 402
  `DEPLOYMENT_DISABLED` on both `wgic26.barcelona` and `www.wgic26.barcelona`,
  including the homepage and RSC path. The bridge is blocked by the account
  pause. Direct workers.dev checks still return 200 for HTML and RSC.
  The email specified 20 December 2026 as the automatic unpause date.
  The owner requires the existing `.barcelona` domain; `.org` is not an
  approved replacement. Do not modify that domain without a separate request.
  The `.org` domain has Zoho MX/SPF/verification and DMARC records: preserve
  its full DNS zone before migrating it. Its public baseline is saved in
  `dns-wgic26-org-before-migration.json` (not a full zone export).
- All five language exports built successfully (46 generated routes each).
- Local checks passed for 45 localized page samples, RSC navigation,
  redirects, 404s, authentication and byte-exact reconstruction of both
  sponsorship PowerPoints. TypeScript and 15 existing newsletter tests passed.
- Production checks passed for 20 page samples across all five languages,
  SMTP verification without sending email, authenticated Redis stats, and
  the status/content type of authenticated XLSX export. Private response
  bodies were cancelled without reading subscriber data.
- Twenty-five runtime configuration entries were installed as Cloudflare
  secrets with the owner's explicit approval. No paid plan was purchased.
- Forty-five unrelated working files were excluded from publication,
  including database exports, spreadsheets, mailmerge tests and source mail.
  They remain in the local source tree and must never be copied blindly to
  another public deployment.
- Published temporary bridge (working again after the Pro upgrade):
  Vercel project CDN Routing Rules rewrites the
  public domain to this Cloudflare Worker, preserving the visible domain,
  paths, query strings and language cookies. Rule `WGIC Cloudflare bridge`
  (`7d2ea9b7-00aa-4483-8c79-d7e09a730c62`) is published. It matches regex
  `^/(.*)$` and host `^(www\.)?wgic26\.barcelona$`, with destination
  `https://wgic26.landing-wgic26.workers.dev/$1`. Use numeric capture `$1`:
  the original `:path*` destination was forwarded literally and returned 404.
  The corrected rule passed the runtime smoke checks, all five language
  checks, a JavaScript asset and apex-to-www nested-path/query checks.
  Responses include Cloudflare headers under the public domain. No paid plan
  or DNS change was needed. The bridge still depends on Vercel accepting
  traffic and can fail if Vercel suspends the whole project/account.
  To roll back, disable this rule in CDN > Routing Rules and publish that
  change, or restore the pre-bridge version from History.
- Worker version `06478606-2005-4610-bdfd-b18cfc680ee0` fixes browser form
  submissions through the bridge: the upstream URL is workers.dev, but
  browsers send the public `.barcelona` Origin. The Worker accepts only its
  own origin and the two exact public HTTPS origins. Regression tests and
  live public-domain smoke checks passed: empty submissions return 400,
  unrelated origins return 403. No emails were sent or subscribers created.
- Pending for full independence from Vercel: connect `wgic26.barcelona` and
  `www.wgic26.barcelona` directly to Cloudflare. On resuming
  GoDaddy, the signed-in portfolio contained only `wgic26.org`; external
  domains and DNS hosting were empty. The user clarified that another person
  manages `wgic26.barcelona`. Its current web DNS still targets Vercel. No DNS
  records or nameservers were changed and no new Cloudflare zone was created.
- Follow-up account inspection confirmed that GoDaddy delegate access lists
  no accessible accounts, and My Products still lists only `wgic26.org`.
  Public registry RDAP identifies GoDaddy.com, LLC (IANA 146) as registrar of
  `wgic26.barcelona`, with expiration on 21 May 2027. In Vercel project Domains,
  the apex has valid configuration and a 307 redirect to `www`, while `www`
  has valid configuration and targets Production. The team's Domains list is
  empty. Project Edit exposes environment/redirect association, not DNS or
  registrar management. The inspection was cancelled without saving changes.
- A public DNS baseline is saved in `dns-before-migration.json`. It is not a
  complete zone export. Mail MX records point to Google, while form SMTP uses
  the separately configured Zoho account. Preserve both systems.
- Initial Cloudflare dashboard observations showed 50 Worker invocations,
  zero Worker errors and 922 microseconds P90 CPU time. This is an initial
  sample, not a guarantee for future traffic or heavy report operations.

Wrangler is authorized on this computer for the account in `wrangler.jsonc`.
Do not ask for the already approved Wrangler/secret permissions again.
Use the existing local `.dev.vars`; do not regenerate its export secret.
The user has authorized resuming browser control. The remaining dependency
is access to the GoDaddy account that actually manages `wgic26.barcelona`, or
coordination with its administrator. GitHub commit/deploy permissions do not
provide registrar/DNS permissions. Do not modify `wgic26.org` without a
separate instruction: it currently has a distinct GoDaddy placeholder site.
For a Workers custom domain, prepare a free Cloudflare zone and preserve all
existing DNS records, especially mail MX/TXT, before changing nameservers.
The existing OAuth grant has zone read access, not general DNS write access.
Keep the working workers.dev deployment available throughout the DNS work.

This deployment prebuilds all public pages in English, Spanish, Catalan,
Portuguese and French. A small Worker selects the prebuilt language using the
existing `NEXT_LOCALE` / `NEXT_LOCALE_MANUAL` cookies. Public URLs are unchanged.
There is no Next.js server render during a visit. Static JS, CSS and images
are served directly by the asset service. React's exported navigation payloads
are selected in the same language as the HTML.

## Build and verify

Run in `landing-wgic26/` with Node 20.19+:

```sh
npm ci
npm run build:cloudflare
node scripts/test-cloudflare.mjs
npx wrangler deploy --dry-run
npm run preview:cloudflare
```

The build uses an isolated `.cloudflare-build/` checkout without `.env` files,
APIs or middleware. It does not move or delete the source routes. Original
Vercel builds still work. Generated deployment files are in
`.cloudflare-dist/`; neither build directory belongs in Git.

To rebuild selected languages while keeping previously built languages:

```sh
node scripts/build-cloudflare.mjs es ca pt fr
```

The program and speakers are fetched at build time. Publish again when that
archived content changes. The source website's retired-page redirects are
preserved. Agenda details use the speaker data already embedded in the page.

Large public PowerPoint downloads are split into assets under 25 MiB. The
Worker reconstructs each original file with a backpressure-aware stream;
tests compare SHA-256 checksums. No paid R2 account is needed.

## Account authorization and deployment

`wrangler.jsonc` points at the owner's existing Cloudflare account. Before
deploying, verify the target account and ensure it remains on Workers Free.
Do not enable a paid plan. Wrangler authorization requires the owner's
explicit approval because it stores a renewable local OAuth credential.

Import existing runtime configuration as Cloudflare secrets, never as public
assets or `NEXT_PUBLIC_*` variables. Relevant keys are `ZOHO_*`,
`NEWSLETTER_RECIPIENT_EMAIL`, `INTEREST_FORM_RECIPIENT_*`,
`EXHIBITOR_RECIPIENT_EMAIL`, Redis REST configuration (`KV_REST_API_URL` /
`KV_REST_API_TOKEN` or `UPSTASH_REDIS_REST_*`), `CRON_SECRET`,
`NEWSLETTER_EXPORT_SECRET` and weekly-report recipients. Preserve existing
secret values where available; never print them into logs or command arguments.

The verified local SMTP credentials are the explicit `ZOHO_SMTP_*` report
configuration; the generic local `ZOHO_USER` / `ZOHO_PASS` pair is outdated.
`node scripts/prepare-cloudflare-env.mjs` prepares an ignored `.dev.vars`
using the working pair. It preserves an existing local export key or creates
a new private key when none is available. The owner must approve transferring
this configuration to Cloudflare before `scripts/deploy-cloudflare.mjs` runs.
Until runtime secrets are configured, forms return an error rather than
acknowledging a submission that cannot be delivered or recorded.

```sh
npm run deploy:cloudflare
```

Use `wrangler secret bulk` with JSON on stdin for secrets. For local preview,
Wrangler can load the existing ignored `.env` or `.dev.vars` file. The
protected `/api/health?check=mail` endpoint verifies SMTP login without sending
email, using `Authorization: Bearer <CRON_SECRET>`.

The original two Friday 09:00 UTC reports are invoked by one Worker cron.
Report endpoints require a secret even when optional Vercel-only environment
variables are absent. Subscriber exports retain their separate export secret.

## Final checks before switching the domain

- Check home, blog, agenda, speakers, contribution archives and newsletter in
  all five languages, including navigating after a manual language switch.
- Check CSS/JS requests, React navigation payloads, redirects, 404 responses,
  both large downloads and protected export access.
- Verify SMTP and Redis configuration. Do not submit test subscriber details
  or send test notification emails without the owner's authorization.
- Check runtime CPU/errors on the actual free tier. Heavy Excel/IMAP report
  operations need particular attention to the 10 ms CPU limit.
- The authoritative DNS is currently at GoDaddy (`ns51.domaincontrol.com`,
  `ns52.domaincontrol.com`). A Workers custom domain requires an active
  Cloudflare zone. Preserve all mail MX/TXT records if moving DNS. Never
  delete the previous Vercel project as part of migration.

The local build is not a live deployment. Account authorization, runtime
secrets, production checks, DNS and HTTPS must be verified before reporting
the migration as complete.
