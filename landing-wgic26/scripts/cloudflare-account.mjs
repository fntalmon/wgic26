import fs from 'node:fs/promises';
import path from 'node:path';

const account = '1aac42182a5092dd6ea135b7d7053e3a';
const config = await fs.readFile(path.join(process.env.APPDATA, 'xdg.config/.wrangler/config/default.toml'), 'utf8');
const token = config.match(/^oauth_token\s*=\s*"([^"]+)"/m)?.[1];
if (!token) throw new Error('Authorize Wrangler before inspecting the account.');
for (const [label, endpoint] of [
  ['workerSettings', `/accounts/${account}/workers/account-settings`],
  ['subscriptions', `/accounts/${account}/subscriptions`],
  ['domain', `/zones?name=wgic26.barcelona&account.id=${account}`],
]) {
  const response = await fetch('https://api.cloudflare.com/client/v4' + endpoint, { headers: { Authorization: `Bearer ${token}` } });
  const body = await response.json();
  const result = label === 'subscriptions' && Array.isArray(body.result)
    ? body.result.map((value) => ({ state: value.state, rate_plan: value.rate_plan })) : body.result;
  console.log(JSON.stringify({ label, status: response.status, success: body.success, result,
    errors: body.errors?.map((value) => ({ code: value.code, message: value.message })) }));
}
