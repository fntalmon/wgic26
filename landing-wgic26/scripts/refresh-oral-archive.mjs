// Refresh the congress archive from the same public Barter API as the agenda.
// Run from landing-wgic26: node scripts/refresh-oral-archive.mjs
import fs from 'node:fs/promises';

const config = await fs.readFile('src/lib/program-api.ts', 'utf8');
const value = (name) => config.match(new RegExp(`${name} = "([^"]+)"`))[1];
const base = value('PROGRAM_API_BASE');
const params = { idevent: value('PROGRAM_EVENT_ID'), token: value('PROGRAM_TOKEN') };
async function request(endpoint, extra = {}) {
  const response = await fetch(`${base}/${endpoint}?${new URLSearchParams({ ...params, ...extra })}`, { signal: AbortSignal.timeout(20000) });
  if (!response.ok) throw new Error(`Program API: ${response.status}`);
  return response.json();
}
const first = await request('sessions.php', { items: '50', pag: '1' });
const sessions = [...first.sessions];
for (let page = 2; page <= Number(first.paginate.pages); page++) {
  sessions.push(...(await request('sessions.php', { items: '50', pag: String(page) })).sessions);
}
// 3384 is Barter's confirmed Paper Presentation type, not workshops or keynotes.
const papers = sessions.filter((session) => session.idsessiontype === '3384');
const items = [];
for (let i = 0; i < papers.length; i += 8) {
  items.push(...await Promise.all(papers.slice(i, i + 8).map(async (session) => {
    const detail = await request('session.php', { idsession: session.idsession });
    const people = [...(detail.speakers ?? []), ...(detail.presenters ?? [])];
    return {
      id: session.idsession,
      title: detail.title.trim(),
      presenters: [...new Set(people.map((p) => `${p.name ?? ''} ${p.surname ?? ''}`.replace(/\s+/g, ' ').trim()).filter(Boolean))],
      organisations: [...new Set(people.map((p) => p.company?.trim()).filter(Boolean))],
      topic: detail.track || '',
      date: detail.date,
      room: detail.room || '',
      materialUrl: /^https?:\/\//i.test(detail.urlpaper ?? '') ? detail.urlpaper : null,
    };
  })));
}
if (!items.length || new Set(items.map((p) => p.id)).size !== items.length) throw new Error('Empty or duplicate archive; existing file preserved.');
await fs.writeFile('src/data/oral-presentations.json', JSON.stringify({
  source: `${base}/sessions.php + session.php`,
  retrievedAt: new Date().toISOString(),
  note: 'Registered titles and presenters, in the original API language. Moderators are excluded. Presenter names are not a complete list of authors.',
  items,
}, null, 2) + '\n');
console.log(`${items.length} presentations; ${items.filter((p) => p.materialUrl).length} material links.`);
