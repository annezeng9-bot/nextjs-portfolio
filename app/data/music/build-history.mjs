// One-off snapshot of finished years from ListenBrainz -> history.json (monthly plays + top 5 artists).
// Rerun each January to add the year that just ended: node app/data/music/build-history.mjs
import { writeFileSync } from 'node:fs';

const API = 'https://api.listenbrainz.org/1/user/namanbarawa';
const FIRST = 2023;
const LAST = new Date().getFullYear() - 1;
const parts = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Toronto', year: 'numeric', month: 'numeric' });
const ym = ts => { const p = Object.fromEntries(parts.formatToParts(new Date(ts * 1000)).map(x => [x.type, x.value])); return [+p.year, +p.month - 1]; };

async function get(path) {
  for (;;) {
    const res = await fetch(API + path);
    if (res.status === 429) { await new Promise(r => setTimeout(r, (+(res.headers.get('X-RateLimit-Reset-In') ?? 10) + 1) * 1000)); continue; }
    if (!res.ok) throw new Error(`ListenBrainz ${res.status}`);
    return (await res.json()).payload;
  }
}

const years = {};
for (let y = FIRST; y <= LAST; y++) years[y] = { months: Array(12).fill(0), artists: {} };
let maxTs = Math.floor(Date.UTC(LAST + 1, 0, 1, 6) / 1000); // ~midnight Jan 1 in Toronto
for (;;) {
  const { listens } = await get(`/listens?count=1000&max_ts=${maxTs}`);
  if (!listens.length) break;
  for (const l of listens) {
    const [y, m] = ym(l.listened_at);
    if (!years[y]) continue;
    years[y].months[m]++;
    const a = l.track_metadata.artist_name;
    years[y].artists[a] = (years[y].artists[a] || 0) + 1;
  }
  maxTs = listens.at(-1).listened_at;
  if (ym(maxTs)[0] < FIRST) break;
}

const out = Object.fromEntries(Object.entries(years).map(([y, v]) => [y, {
  months: v.months,
  top: Object.entries(v.artists).sort((a, b) => b[1] - a[1]).slice(0, 5),
}]));
writeFileSync(new URL('history.json', import.meta.url), JSON.stringify(out, null, 1) + '\n');
for (const [y, v] of Object.entries(out)) console.log(y, v.months.reduce((a, b) => a + b), v.top.map(t => t.join(' ')).join(', '));
