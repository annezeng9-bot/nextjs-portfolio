// This year's listening from ListenBrainz (public data, no key). Past years live in
// app/data/music/history.json. Vercel's CDN keeps the answer for an hour and, after that,
// keeps serving the old copy instantly while it fetches a fresh one in the background.
import { fetchListens, local, summarize } from '@/app/data/music/stats.mjs';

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
    }, { headers: { 'Cache-Control': 'public, s-maxage=3600, stale-while-revalidate=604800' } });
  } catch (e) {
    return Response.json({ error: String(e) }, { status: 502 });
  }
}
