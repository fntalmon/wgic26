import fs from 'node:fs/promises';
import { parseEnv } from 'node:util';
import { randomBytes } from 'node:crypto';

const local = parseEnv(await fs.readFile(new URL('../.env', import.meta.url), 'utf8'));
let previous = {};
try { previous = parseEnv(await fs.readFile(new URL('../.dev.vars', import.meta.url), 'utf8')); } catch {}
const allowed = /^(ZOHO_|SMTP_|GMAIL_|NEWSLETTER_|INTEREST_FORM_|EXHIBITOR_|WEEKLY_REPORT_|DAILY_TEST_|DAILY_REPORT_|UPSTASH_REDIS_REST_|KV_REST_API_|CRON_SECRET$)/;
const values = Object.fromEntries(Object.entries(local).filter(([name, value]) => allowed.test(name) && value));
// The explicit report SMTP configuration was verified; the generic local
// credentials predate it. Reuse the working account for form notifications.
values.ZOHO_USER = local.ZOHO_SMTP_USER || local.ZOHO_USER;
values.ZOHO_PASS = local.ZOHO_SMTP_PASS || local.ZOHO_PASS;
values.NEWSLETTER_EXPORT_SECRET ||= previous.NEWSLETTER_EXPORT_SECRET || randomBytes(32).toString('base64url');
values.NEWSLETTER_STATS_SECRET ||= values.CRON_SECRET;
await fs.writeFile(new URL('../.dev.vars', import.meta.url), Object.entries(values).map(([name, value]) => `${name}=${JSON.stringify(value)}`).join('\n') + '\n', { mode: 0o600 });
console.log(`Prepared ${Object.keys(values).length} runtime secrets in the ignored .dev.vars file. Values were not printed.`);
