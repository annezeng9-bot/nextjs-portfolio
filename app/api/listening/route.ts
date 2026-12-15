// This year's listening from ListenBrainz (public data, no key). Past years live in
// app/data/music/history.json. Cached for an hour so ListenBrainz sees one burst per hour.
import { fetchListens, local, summarize } from '@/app/data/music/stats.mjs';

export const revalidate = 3600;

export async function GET() {
  try {
    const nowTs = Math.floor(Date.now() / 1000);
    const [ty, tm, td] = local(nowTs);
    const s = summarize(await fetchListens(ty, nowTs + 60), ty);
    const y = new Date(Date.UTC(ty, tm, td - 1));
    return Response.json({
      ...s,
      year: ty,
      yesterday: (s.days as Record<string, number>)[`${y.getUTCFullYear()}-${y.getUTCMonth()}-${y.getUTCDate()}`] ?? 0,
      months: s.months.map((n: number, m: number) => (m > tm ? null : n)), // future months blank, not zero
    });
  } catch (e) {
    return Response.json({ error: String(e) }, { status: 502 });
  }
}
