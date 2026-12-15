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
type Song = { track: string; artist: string; n: number };
type Year = {
  months: (number | null)[];
  hours: number[];
  total: number;
  artists: number;
  topArtist: { name: string; n: number };
  topSong: Song;
  repeat: Song & { day: string };
  bigDay: { day: string; n: number };
  streak: { days: number; from: string; to: string };
};
const HISTORY = history as unknown as Record<string, Year>;
const MONTHS = ['J', 'F', 'M', 'A', 'M', 'J', 'J', 'A', 'S', 'O', 'N', 'D'];

type Live = Year & { year: number; yesterday: number; days: Record<string, number> };
const dayKey = (d: Date) => `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;
const fmtDay = (k: string) => { const [y, m, d] = k.split('-').map(Number); return new Date(y, m, d).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }); };
const fmtHour = (h: number) => `${h % 12 || 12}${h < 12 ? 'am' : 'pm'}`;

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
  const Y: Year | null = year === thisYear ? live : HISTORY[year];
  const peak = Y ? Y.hours.indexOf(Math.max(...Y.hours)) : 0;

  const { track, failed: npFailed } = useNowPlaying();

  useEffect(() => {
    fetch('/api/listening')
      .then(r => (r.ok ? r.json() : Promise.reject()))
      .then(setLive)
      .catch(() => setFailed(true));
  }, []);

  const loading = !live && !failed;
  const sk = (w: string) => <span className={styles.sk} style={{ width: w }} aria-hidden="true" />;
  const offline = <p className={styles.offline}>ListenBrainz isn&apos;t answering right now.</p>;

  // Heatmap: 53 week-columns from the first Sunday on or before Jan 1.
  const start = new Date(thisYear, 0, 1 - new Date(thisYear, 0, 1).getDay());
  const cells = Array.from({ length: 53 * 7 }, (_, i) => new Date(start.getFullYear(), start.getMonth(), start.getDate() + i));
  const maxDay = live ? Math.max(1, ...Object.values(live.days)) : 1;
  const shade = (n: number) => (n === 0 ? 0 : Math.min(4, Math.ceil((n / maxDay) * 4)));

  const maxMonth = Math.max(1, ...Object.values(months).flat().filter((n): n is number => n !== null));
  const line = (vals: (number | null)[]) =>
    vals.map((v, i) => (v === null ? '' : `${i === 0 || vals[i - 1] === null ? 'M' : 'L'}${(i / 11) * 1020 + 10} ${200 - (v / maxMonth) * 180}`)).join(' ');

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
              <small>{npFailed ? 'ListenBrainz isn\u2019t answering' : !track ? '\u00a0' : track.live ? 'Now playing, via ListenBrainz' : 'Last played, via ListenBrainz'}</small>
            </p>
          </div>
        </div>
        <div className={styles.nums}>
          <div><p className={styles.k}>Scrobbles since {years[0]}</p><p className={styles.v}>{live ? total.toLocaleString() : failed ? '—' : sk('5.5ch')}</p></div>
          <div><p className={styles.k}>Yesterday</p><p className={`${styles.v} ${styles.or}`}>{live ? live.yesterday : failed ? '—' : sk('2ch')}</p></div>
        </div>
      </div>

      <section className={styles.heat}>
        <div className={styles.row}>
          <h2 className={styles.k}>Every day of {thisYear}{loading && <span className={styles.or} role="status"> · counting this year&apos;s plays…</span>}</h2>
          <p className={styles.k} aria-hidden="true">Less {[0, 1, 2, 3, 4].map(n => <i key={n} className={styles[`h${n}`]} />)} More</p>
        </div>
        {failed ? offline : (
          <div className={styles.scroll}>
            <div className={`${styles.grid} ${loading ? styles.wave : ''}`}>
              {cells.map((d, i) => {
                const n = live?.days[dayKey(d)] ?? 0;
                const out = d.getFullYear() !== thisYear || d > now;
                return <i key={d.getTime()} style={loading ? { animationDelay: `${Math.floor(i / 7) * 30}ms` } : undefined} className={out ? styles.out : styles[`h${shade(n)}`]} title={out ? undefined : `${d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}: ${n}`} />;
              })}
            </div>
          </div>
        )}
      </section>

      <div className={styles.two}>
        <section>
          <div className={styles.row}>
            <h2 className={styles.k}>The year in numbers</h2>
            <div className={styles.yrs}>
              {years.map(y => (
                <button key={y} onClick={() => setYear(y)} aria-pressed={y === year}>{y}</button>
              ))}
            </div>
          </div>
          {!Y ? (failed ? offline : (
            <dl className={styles.facts} aria-busy="true">
              {['Most played', 'On repeat', 'Biggest day', 'Longest streak', 'Artists'].map((t, i) => (
                <div key={t}><dt>{t}</dt><dd><b>{sk(['9ch', '6ch', '5ch', '7ch', '4ch'][i])}</b>{sk('12ch')}</dd>{sk('7ch')}</div>
              ))}
            </dl>
          )) : (
            <dl className={styles.facts}>
              <div><dt>Most played</dt><dd><b>{Y.topSong.track}</b>{Y.topSong.artist}</dd><span>{Y.topSong.n} plays</span></div>
              <div><dt>On repeat</dt><dd><b>{Y.repeat.track}</b>{Y.repeat.artist}</dd><span>{Y.repeat.n}× on {fmtDay(Y.repeat.day)}</span></div>
              <div><dt>Biggest day</dt><dd><b>{fmtDay(Y.bigDay.day)}</b>{Math.round(Y.bigDay.n * 3.3 / 60)} hours, give or take</dd><span>{Y.bigDay.n} plays</span></div>
              <div><dt>Longest streak</dt><dd><b>{Y.streak.days} days</b>{fmtDay(Y.streak.from)} – {fmtDay(Y.streak.to)}</dd><span>no day off</span></div>
              <div><dt>Artists</dt><dd><b>{Y.artists.toLocaleString()}</b>Mostly {Y.topArtist.name}</dd><span>{Y.topArtist.n} plays</span></div>
            </dl>
          )}
        </section>

        <section>
          <h2 className={styles.k}>When, {year}</h2>
          {!Y && !failed && (
            <svg viewBox="0 0 480 180" className={`${styles.svg} ${styles.wave}`} aria-hidden="true">
              {Array.from({ length: 24 }, (_, h) => {
                const ht = 20 + 110 * Math.max(0, Math.sin(((h - 5) / 24) * Math.PI * 1.2));
                return <rect key={h} x={h * 20 + 2} y={160 - ht} width="16" height={ht} style={{ animationDelay: `${h * 40}ms` }} />;
              })}
            </svg>
          )}
          {Y && (
            <>
              <svg viewBox="0 0 480 180" className={styles.svg} role="img" aria-label={`Plays by hour of day in ${year}, peaking at ${fmtHour(peak)}`}>
                {Y.hours.map((n, h) => {
                  const ht = (n / Math.max(...Y.hours)) * 150;
                  return <rect key={h} x={h * 20 + 2} y={160 - ht} width="16" height={ht} className={h === peak ? styles.peak : undefined}><title>{`${fmtHour(h)}: ${n}`}</title></rect>;
                })}
                {[0, 6, 12, 18].map(h => <text key={h} x={h * 20 + 10} y="176">{fmtHour(h)}</text>)}
              </svg>
              <p className={styles.note}>Busiest hour: <b>{fmtHour(peak)}</b>. Quietest: {fmtHour(Y.hours.indexOf(Math.min(...Y.hours)))}.</p>
            </>
          )}
        </section>
      </div>

      <section className={styles.rhythm}>
        <h2 className={styles.k}>Monthly rhythm, {thisYear - 3}–{thisYear}</h2>
        {failed ? offline : (
          <div className={styles.scroll}>
            <svg viewBox="0 0 1040 220" className={styles.svg} role="img" aria-label={`Scrobbles per month, ${thisYear - 3} to ${thisYear}`}>
            {[20, 110, 200].map(y => <line key={y} x1="0" x2="1040" y1={y} y2={y} />)}
            {Object.entries(months).map(([y, vals]) => (
              <path key={y} d={line(vals)} className={+y === thisYear ? styles.cur : styles[`old${thisYear - +y}`]} />
            ))}
            {MONTHS.map((m, i) => <text key={i} x={(i / 11) * 1020 + 10} y="216">{m}</text>)}
          </svg>
          </div>
        )}
        {!failed && <p className={styles.legend}>
          {[3, 2, 1, 0].map(o => <span key={o} className={o === 0 ? styles.cur : styles[`old${o}`]}>{thisYear - o}</span>)}
        </p>}
      </section>
    </div>
  );
}
