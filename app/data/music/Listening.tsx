'use client';
import { useEffect, useState } from 'react';
import localFont from 'next/font/local';
import { IBM_Plex_Mono } from 'next/font/google';
import DashNav from '@/components/DashNav';
import { useNowPlaying } from '@/app/about/NowPlaying';
import styles from './music.module.css';
import history from './history.json';

const light = localFont({ src: '../../../public/fonts/PPMonumentExtended-Light.otf', variable: '--font-mon-light' });
const mono = IBM_Plex_Mono({ subsets: ['latin'], weight: ['400', '500'], variable: '--font-mono' });

// Finished years, snapshotted by build-history.mjs. This year comes live from /api/listening.
const HISTORY = history as unknown as Record<string, { months: number[]; top: [string, number][] }>;
const MONTHS = ['J', 'F', 'M', 'A', 'M', 'J', 'J', 'A', 'S', 'O', 'N', 'D'];

type Live = {
  year: number;
  yesterday: number;
  days: Record<string, number>;
  months: (number | null)[];
  top: [string, number][];
};
const dayKey = (d: Date) => `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;

export default function Listening() {
  const now = new Date();
  const thisYear = now.getFullYear();
  const [year, setYear] = useState(thisYear);
  const [live, setLive] = useState<Live | null>(null);
  const [failed, setFailed] = useState(false);

  const years = [...Object.keys(HISTORY).map(Number), thisYear];
  const months: Record<number, (number | null)[]> = Object.fromEntries(Object.entries(HISTORY).map(([y, v]) => [y, v.months]));
  if (live) months[thisYear] = live.months;
  const total = Object.values(months).flat().reduce<number>((a, n) => a + (n ?? 0), 0);
  const top = year === thisYear ? live?.top ?? [] : HISTORY[year].top;

  const { track, failed: npFailed } = useNowPlaying();

  useEffect(() => {
    fetch('/api/listening')
      .then(r => (r.ok ? r.json() : Promise.reject()))
      .then(setLive)
      .catch(() => setFailed(true));
  }, []);

  const offline = <p className={styles.offline}>ListenBrainz isn&apos;t answering right now.</p>;

  // Heatmap: 53 week-columns from the first Sunday on or before Jan 1.
  const start = new Date(thisYear, 0, 1 - new Date(thisYear, 0, 1).getDay());
  const cells = Array.from({ length: 53 * 7 }, (_, i) => new Date(start.getFullYear(), start.getMonth(), start.getDate() + i));
  const maxDay = live ? Math.max(1, ...Object.values(live.days)) : 1;
  const shade = (n: number) => (n === 0 ? 0 : Math.min(4, Math.ceil((n / maxDay) * 4)));

  const maxMonth = live ? Math.max(1, ...Object.values(months).flat().filter((n): n is number => n !== null)) : 1;
  const line = (vals: (number | null)[]) =>
    vals.map((v, i) => (v === null ? '' : `${i === 0 || vals[i - 1] === null ? 'M' : 'L'}${(i / 11) * 500 + 10} ${200 - (v / maxMonth) * 180}`)).join(' ');

  return (
    <div className={`${styles.wrap} ${light.variable} ${mono.variable}`}>
      <DashNav current="/data/music" />

      <div className={styles.head}>
        <div>
          <h1>Listening<br /><b>History</b></h1>
          <div className={styles.np}>
            <div className={`${styles.vinyl} ${track?.live ? styles.spin : ''}`} aria-hidden="true" />
            <p>
              {track ? <>{track.name} · {track.artist}</> : npFailed ? 'Nothing, apparently' : 'Checking…'}
              <small>{npFailed ? 'ListenBrainz isn\u2019t answering' : track?.live ? 'Now playing, via ListenBrainz' : 'Last played, via ListenBrainz'}</small>
            </p>
          </div>
        </div>
        <div className={styles.nums}>
          <div><p className={styles.k}>Scrobbles since {years[0]}</p><p className={styles.v}>{live ? total.toLocaleString() : '—'}</p></div>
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
              {years.map(y => (
                <button key={y} onClick={() => setYear(y)} aria-pressed={y === year}>{y}</button>
              ))}
            </div>
          </div>
          <ol className={styles.chart}>
            {top.map(([name, plays], i) => (
              <li key={name}><span className={i === 0 ? styles.or : undefined}>{i + 1}</span><b>{name}</b><span>{plays.toLocaleString()} plays</span></li>
            ))}
          </ol>
        </section>

        <section>
          <h2 className={styles.k}>Monthly rhythm, {thisYear - 3}–{thisYear}</h2>
          {failed ? offline : (
            <svg viewBox="0 0 520 220" className={styles.svg} role="img" aria-label={`Scrobbles per month, ${thisYear - 3} to ${thisYear}`}>
              {[20, 110, 200].map(y => <line key={y} x1="0" x2="520" y1={y} y2={y} />)}
              {Object.entries(months).map(([y, vals]) => (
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
