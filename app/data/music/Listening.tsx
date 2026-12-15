'use client';
import { useEffect, useState } from 'react';
import localFont from 'next/font/local';
import { IBM_Plex_Mono } from 'next/font/google';
import DashNav from '@/components/DashNav';
import styles from './music.module.css';

const light = localFont({ src: '../../../public/fonts/PPMonumentExtended-Light.otf', variable: '--font-mon-light' });
const mono = IBM_Plex_Mono({ subsets: ['latin'], weight: ['400', '500'], variable: '--font-mono' });

// Stored yearly top 5 (from Last.fm), so this part works even when the API doesn't.
const TOP: Record<number, [string, number][]> = {
  2014: [['One Direction', 2657], ['Justin Bieber', 2527], ['Fifth Harmony', 2123], ['Taylor Swift', 2042], ['Ed Sheeran', 2025]],
  2015: [['Fifth Harmony', 1163], ['One Direction', 741], ['Shawn Mendes', 575], ['Justin Bieber', 439], ['Taylor Swift', 384]],
  2016: [['G-Eazy', 348], ['Zayn', 303], ['Shawn Mendes', 262], ['The 1975', 181], ['Ariana Grande', 158]],
  2021: [['TWICE', 3477], ['BLACKPINK', 450], ['HONNE', 248], ['BAEKHYUN', 239], ['Rosé', 227]],
  2022: [['ITZY', 1183], ['BLACKPINK', 780], ['TWICE', 466], ['ONE OK ROCK', 426], ['Lauv', 417]],
  2023: [['ITZY', 535], ['BLACKPINK', 480], ['LE SSERAFIM', 392], ['aespa', 323], ['Jeremy Zucker', 321]],
  2024: [['Rosé', 881], ['LE SSERAFIM', 583], ['ITZY', 403], ['aespa', 389], ['NewJeans', 373]],
  2025: [['Rosé', 639], ['Justin Bieber', 431], ['Emotional Oranges', 375], ['Jeremy Zucker', 295], ['Jennie', 271]],
  2026: [['Justin Bieber', 182], ['Tems', 157], ['Drake', 69], ['The Kid LAROI', 59], ['Ayra Starr', 57]],
};
const YEARS = Object.keys(TOP).map(Number);
const MONTHS = ['J', 'F', 'M', 'A', 'M', 'J', 'J', 'A', 'S', 'O', 'N', 'D'];

async function lfm(params: Record<string, string | number>) {
  const res = await fetch('/api/lastfm?' + new URLSearchParams(Object.entries(params).map(([k, v]) => [k, String(v)])));
  if (!res.ok) throw new Error(`Last.fm ${res.status}`);
  return res.json();
}
const ts = (d: Date) => Math.floor(d.getTime() / 1000);
const dayKey = (d: Date) => `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;
// Scrobbles between two dates: one tiny request, the total comes back in @attr.
const countBetween = (from: Date, to: Date) =>
  lfm({ method: 'user.getrecenttracks', from: ts(from), to: ts(to), limit: 1 }).then(d => +d.recenttracks['@attr'].total);

type Live = {
  track: { artist: string; name: string; now: boolean } | null;
  total: number;
  since: number;
  yesterday: number;
  days: Record<string, number>;
  months: Record<number, number[]>;
};

export default function Listening() {
  const [year, setYear] = useState(YEARS[YEARS.length - 1]);
  const [live, setLive] = useState<Live | null>(null);
  const [failed, setFailed] = useState(false);
  const now = new Date();
  const thisYear = now.getFullYear();

  useEffect(() => {
    (async () => {
      const [recent, info] = await Promise.all([
        lfm({ method: 'user.getrecenttracks', limit: 1 }),
        lfm({ method: 'user.getinfo' }),
      ]);
      const t = recent.recenttracks.track[0];
      const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
      const yesterday = await countBetween(new Date(today.getTime() - 86400000), today);

      // Every scrobble this year, 200 per page. ponytail: ~1 request per 200 plays, move to a cached server job if it gets slow.
      const days: Record<string, number> = {};
      for (let page = 1, pages = 1; page <= pages && page <= 100; page++) {
        const d = await lfm({ method: 'user.getrecenttracks', from: ts(new Date(thisYear, 0, 1)), limit: 200, page });
        pages = +d.recenttracks['@attr'].totalPages;
        for (const s of d.recenttracks.track) {
          if (!s.date) continue; // the now-playing row has no date
          const k = dayKey(new Date(+s.date.uts * 1000));
          days[k] = (days[k] || 0) + 1;
        }
      }

      const months: Record<number, number[]> = {};
      for (const y of [thisYear - 3, thisYear - 2, thisYear - 1, thisYear]) {
        months[y] = await Promise.all(MONTHS.map((_, m) =>
          new Date(y, m, 1) > now ? Promise.resolve(NaN) : countBetween(new Date(y, m, 1), new Date(y, m + 1, 1))));
      }

      setLive({
        track: t ? { artist: t.artist['#text'], name: t.name, now: t['@attr']?.nowplaying === 'true' } : null,
        total: +info.user.playcount,
        since: new Date(+info.user.registered.unixtime * 1000).getFullYear(),
        yesterday,
        days,
        months,
      });
    })().catch(() => setFailed(true));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const offline = <p className={styles.offline}>Last.fm isn&apos;t answering right now.</p>;

  // Heatmap: 53 week-columns from the first Sunday on or before Jan 1.
  const start = new Date(thisYear, 0, 1 - new Date(thisYear, 0, 1).getDay());
  const cells = Array.from({ length: 53 * 7 }, (_, i) => new Date(start.getFullYear(), start.getMonth(), start.getDate() + i));
  const maxDay = live ? Math.max(1, ...Object.values(live.days)) : 1;
  const shade = (n: number) => (n === 0 ? 0 : Math.min(4, Math.ceil((n / maxDay) * 4)));

  const maxMonth = live ? Math.max(1, ...Object.values(live.months).flat().filter(n => !isNaN(n))) : 1;
  const line = (vals: number[]) =>
    vals.map((v, i) => (isNaN(v) ? '' : `${i === 0 || isNaN(vals[i - 1]) ? 'M' : 'L'}${(i / 11) * 500 + 10} ${200 - (v / maxMonth) * 180}`)).join(' ');

  return (
    <div className={`${styles.wrap} ${light.variable} ${mono.variable}`}>
      <DashNav current="/data/music" />

      <div className={styles.head}>
        <div>
          <h1>Listening<br /><b>History</b></h1>
          <div className={styles.np}>
            <div className={`${styles.vinyl} ${live?.track?.now ? styles.spin : ''}`} aria-hidden="true" />
            <p>
              {live?.track ? <>{live.track.name} · {live.track.artist}</> : failed ? 'Nothing, apparently' : 'Checking…'}
              <small>{failed ? 'Last.fm isn\u2019t answering' : live?.track?.now ? 'Now playing, via Last.fm' : 'Last played, via Last.fm'}</small>
            </p>
          </div>
        </div>
        <div className={styles.nums}>
          <div><p className={styles.k}>Scrobbles{live ? ` since ${live.since}` : ''}</p><p className={styles.v}>{live ? live.total.toLocaleString() : '—'}</p></div>
          <div><p className={styles.k}>Yesterday</p><p className={`${styles.v} ${styles.or}`}>{live ? live.yesterday : '—'}</p></div>
        </div>
      </div>

      <section className={styles.heat}>
        <div className={styles.row}>
          <h2 className={styles.k}>Every day of {thisYear}</h2>
          <p className={styles.k} aria-hidden="true">Less {[0, 1, 2, 3, 4].map(n => <i key={n} className={styles[`h${n}`]} />)} More</p>
        </div>
        {failed ? offline : (
          <div className={styles.scroll}>
            <div className={styles.grid}>
              {cells.map(d => {
                const n = live?.days[dayKey(d)] ?? 0;
                const out = d.getFullYear() !== thisYear || d > now;
                return <i key={d.getTime()} className={out ? styles.out : styles[`h${shade(n)}`]} title={out ? undefined : `${d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}: ${n}`} />;
              })}
            </div>
          </div>
        )}
      </section>

      <div className={styles.two}>
        <section>
          <div className={styles.row}>
            <h2 className={styles.k}>Top artists</h2>
            <div className={styles.yrs}>
              {YEARS.slice(-4).map(y => (
                <button key={y} onClick={() => setYear(y)} aria-pressed={y === year}>{y}</button>
              ))}
            </div>
          </div>
          <ol className={styles.chart}>
            {TOP[year].map(([name, plays], i) => (
              <li key={name}><span className={i === 0 ? styles.or : undefined}>{i + 1}</span><b>{name}</b><span>{plays.toLocaleString()} plays</span></li>
            ))}
          </ol>
          <p className={styles.then}>
            Before that:{' '}
            {YEARS.slice(0, -4).map(y => <button key={y} onClick={() => setYear(y)} aria-pressed={y === year}>{y}</button>)}
          </p>
        </section>

        <section>
          <h2 className={styles.k}>Monthly rhythm, {thisYear - 3}–{thisYear}</h2>
          {failed ? offline : (
            <svg viewBox="0 0 520 220" className={styles.svg} role="img" aria-label={`Scrobbles per month, ${thisYear - 3} to ${thisYear}`}>
              {[20, 110, 200].map(y => <line key={y} x1="0" x2="520" y1={y} y2={y} />)}
              {live && Object.entries(live.months).map(([y, vals]) => (
                <path key={y} d={line(vals)} className={+y === thisYear ? styles.cur : styles[`old${thisYear - +y}`]} />
              ))}
              {MONTHS.map((m, i) => <text key={i} x={(i / 11) * 500 + 10} y="216">{m}</text>)}
            </svg>
          )}
          {!failed && <p className={styles.legend}>
            {[3, 2, 1, 0].map(o => <span key={o} className={o === 0 ? styles.cur : styles[`old${o}`]}>{thisYear - o}</span>)}
          </p>}
        </section>
      </div>
    </div>
  );
}
