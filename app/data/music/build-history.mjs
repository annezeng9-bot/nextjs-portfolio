// Snapshot of finished years from ListenBrainz -> history.json. This year is computed live by /api/listening.
// Rerun each January to add the year that just ended: node app/data/music/build-history.mjs
import { writeFileSync } from 'node:fs';
import { fetchListens, summarize } from './stats.mjs';

const FIRST = 2023;
const LAST = new Date().getFullYear() - 1;
const listens = await fetchListens(FIRST, Math.floor(Date.UTC(LAST + 1, 0, 1, 6) / 1000)); // ~midnight Jan 1, Toronto

const out = {};
for (let y = FIRST; y <= LAST; y++) {
  const { days, ...s } = summarize(listens, y); // heatmap only shows this year, so drop per-day counts
  out[y] = s;
  console.log(y, s.total, s.topSong.track, '|', s.repeat.track, s.repeat.n, s.repeat.day, '| streak', s.streak.days);
}
writeFileSync(new URL('history.json', import.meta.url), JSON.stringify(out) + '\n');
