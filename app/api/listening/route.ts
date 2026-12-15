// This year's listening from ListenBrainz (public data, no key). Past years live in
// app/data/music/history.json. Cached for an hour so ListenBrainz sees one burst per hour.
export const revalidate = 3600;

const USER = 'namanbarawa';
const API = `https://api.listenbrainz.org/1/user/${USER}`;
const TZ = 'America/Toronto';

type Listen = { listened_at: number; track_metadata: { artist_name: string } };

async function get(path: string) {
  for (let tries = 0; tries < 3; tries++) {
    const res = await fetch(API + path, { cache: 'no-store' });
    if (res.status === 429) {
      // Rate limited (30 requests per ~10s): wait out the window and retry.
      await new Promise(r => setTimeout(r, (+(res.headers.get('X-RateLimit-Reset-In') ?? 10) + 1) * 1000));
      continue;
    }
    if (!res.ok) throw new Error(`ListenBrainz ${res.status}`);
    return (await res.json()).payload;
  }
  throw new Error('ListenBrainz rate limit');
}

// Toronto calendar date for a timestamp, as [year, month 0-11, day].
const parts = new Intl.DateTimeFormat('en-CA', { timeZone: TZ, year: 'numeric', month: 'numeric', day: 'numeric' });
const ymd = (ts: number) => {
  const p = Object.fromEntries(parts.formatToParts(new Date(ts * 1000)).map(x => [x.type, x.value]));
  return [+p.year, +p.month - 1, +p.day];
};

export async function GET() {
  try {
    const nowTs = Math.floor(Date.now() / 1000);
    const [ty, tm, td] = ymd(nowTs);


    // Walk backwards 1000 at a time until we pass Jan 1. ~1 request per 1000 plays this year.
    const listens: Listen[] = [];
    let maxTs = nowTs + 60;
    for (let page = 0; page < 25; page++) {
      const p = await get(`/listens?count=1000&max_ts=${maxTs}`);
      const batch: Listen[] = p.listens;
      if (!batch.length) break;
      listens.push(...batch);
      maxTs = batch[batch.length - 1].listened_at;
      if (ymd(maxTs)[0] < ty) break;
    }

    const days: Record<string, number> = {};
    const months: (number | null)[] = Array(12).fill(0);
    const artists: Record<string, number> = {};
    const yesterday = new Date(Date.UTC(ty, tm, td - 1));
    const yKey = `${yesterday.getUTCFullYear()}-${yesterday.getUTCMonth()}-${yesterday.getUTCDate()}`;
    for (const l of listens) {
      const [y, m, d] = ymd(l.listened_at);
      if (y !== ty) continue;
      (months[m] as number)++;
      days[`${y}-${m}-${d}`] = (days[`${y}-${m}-${d}`] || 0) + 1;
      const a = l.track_metadata.artist_name;
      artists[a] = (artists[a] || 0) + 1;
    }
    // Months that haven't happened yet are blank, not zero.
    for (let m = tm + 1; m < 12; m++) months[m] = null;

    const latest = (listens[0] as Listen & { track_metadata: { track_name: string } } | undefined)?.track_metadata;
    return Response.json({
      year: ty,
      latest: latest ? { artist: latest.artist_name, name: latest.track_name } : null,
      yesterday: days[yKey] ?? 0,
      days,
      months,
      top: Object.entries(artists).sort((a, b) => b[1] - a[1]).slice(0, 5),
    });
  } catch (e) {
    return Response.json({ error: String(e) }, { status: 502 });
  }
}
