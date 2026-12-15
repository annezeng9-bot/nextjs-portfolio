// Shared by app/api/listening (this year, live) and build-history.mjs (past years, stored).
const API = 'https://api.listenbrainz.org/1/user/namanbarawa';
const parts = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Toronto', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', hourCycle: 'h23' });

/** Toronto [year, month 0-11, day, hour] for a unix timestamp. */
export const local = ts => {
  const p = Object.fromEntries(parts.formatToParts(new Date(ts * 1000)).map(x => [x.type, x.value]));
  return [+p.year, +p.month - 1, +p.day, +p.hour];
};

async function get(path) {
  for (let tries = 0; tries < 5; tries++) {
    const res = await fetch(API + path, { cache: 'no-store' });
    if (res.status === 429) { await new Promise(r => setTimeout(r, (+(res.headers.get('X-RateLimit-Reset-In') ?? 10) + 1) * 1000)); continue; }
    if (!res.ok) throw new Error(`ListenBrainz ${res.status}`);
    return (await res.json()).payload;
  }
  throw new Error('ListenBrainz rate limit');
}

/** Every listen from `beforeTs` back to Jan 1 of `firstYear`, newest first. ~1 request per 1000 plays. */
export async function fetchListens(firstYear, beforeTs) {
  const out = [];
  let maxTs = beforeTs;
  for (let page = 0; page < 200; page++) {
    const { listens } = await get(`/listens?count=1000&max_ts=${maxTs}`);
    if (!listens.length) break;
    out.push(...listens);
    maxTs = listens.at(-1).listened_at;
    if (local(maxTs)[0] < firstYear) break;
  }
  return out;
}

const bump = (o, k) => (o[k] = (o[k] || 0) + 1);
const best = o => Object.entries(o).reduce((a, b) => (b[1] > a[1] ? b : a), ['', 0]);

/** One year's numbers. Day keys are `${y}-${m0}-${d}` (month 0-based). */
export function summarize(listens, year) {
  const months = Array(12).fill(0), hours = Array(24).fill(0);
  const days = {}, artists = {}, songs = {}, dailySongs = {};
  for (const l of listens) {
    const [y, m, d, h] = local(l.listened_at);
    if (y !== year) continue;
    const day = `${y}-${m}-${d}`;
    const song = `${l.track_metadata.track_name}\u0000${l.track_metadata.artist_name}`;
    months[m]++; hours[h]++;
    bump(days, day); bump(artists, l.track_metadata.artist_name); bump(songs, song); bump(dailySongs, `${day}\u0001${song}`);
  }

  // Longest run of consecutive days with at least one play.
  const sorted = Object.keys(days).map(k => k.split('-').map(Number)).map(([y, m, d]) => Date.UTC(y, m, d)).sort((a, b) => a - b);
  let streak = { days: 0, from: '', to: '' }, run = 0, runStart = 0;
  const key = t => { const x = new Date(t); return `${x.getUTCFullYear()}-${x.getUTCMonth()}-${x.getUTCDate()}`; };
  sorted.forEach((t, i) => {
    run = i && t - sorted[i - 1] === 864e5 ? run + 1 : 1;
    if (run === 1) runStart = t;
    if (run > streak.days) streak = { days: run, from: key(runStart), to: key(t) };
  });

  const [topSong, topSongN] = best(songs);
  const [repeatKey, repeatN] = best(dailySongs);
  const [repeatDay, repeatSong] = repeatKey.split('\u0001');
  const [bigDay, bigDayN] = best(days);
  const [topArtist, topArtistN] = best(artists);
  const split = s => { const [track, artist] = (s || '\u0000').split('\u0000'); return { track, artist }; };

  return {
    months, hours, days,
    total: listens.length && months.reduce((a, b) => a + b, 0),
    artists: Object.keys(artists).length,
    topArtist: { name: topArtist, n: topArtistN },
    topSong: { ...split(topSong), n: topSongN },
    repeat: { ...split(repeatSong), n: repeatN, day: repeatDay },
    bigDay: { day: bigDay, n: bigDayN },
    streak,
  };
}
