'use client';
import { useEffect, useState } from 'react';
import DashNav from '@/components/DashNav';
import { IBM_Plex_Mono } from 'next/font/google';
import styles from './workout.module.css';
// Regenerate from a fresh Hevy export: node app/data/workout/build-data.mjs
import RAW from './workouts.json';

const mono = IBM_Plex_Mono({ subsets: ['latin'], weight: ['400', '500'], variable: '--font-mono' });

type Set = { r: number; w?: number; type?: string };
type Exercise = { name: string; sets: Set[] };
type Raw = { date: string; title: string; duration: number; exercises: Exercise[] };

const BW = 145;
// Only these count bodyweight; crunches and heel taps at 145 lb would be fiction.
const BW_LIFTS = ['Pull Up', 'Push Up', 'Bench Dip'];
const working = (ex: Exercise) => ex.sets.filter(st => st.type !== 'warmup');
const setVol = (name: string, st: Set) => (st.w ? st.w * st.r : BW_LIFTS.includes(name) ? BW * st.r : 0);
const exVol = (ex: Exercise) => working(ex).reduce((a, st) => a + setVol(ex.name, st), 0);

const sessions = (RAW as Raw[]).map(s => {
  const pu = s.exercises.find(e => e.name === 'Pull Up');
  return {
    ...s,
    d: new Date(s.date + 'T00:00'),
    volume: Math.round(s.exercises.reduce((a, ex) => a + exVol(ex), 0)),
    pullups: pu ? working(pu).reduce((a, st) => a + st.r, 0) : 0,
  };
});

const fmt = (d: Date, o: Intl.DateTimeFormatOptions) => d.toLocaleDateString('en-US', o);
const first = sessions[0], last = sessions[sessions.length - 1];
const totalVol = sessions.reduce((a, s) => a + s.volume, 0);
const totalPullups = sessions.reduce((a, s) => a + s.pullups, 0);
const avgMins = Math.round(sessions.reduce((a, s) => a + s.duration, 0) / sessions.length);
const weeks = (last.d.getTime() - first.d.getTime()) / (7 * 86400000);
const maxVol = Math.max(...sessions.map(s => s.volume));
const buses = Math.round(totalVol / 33000); // ~33,000 lb for a 40 ft city bus
const range = `${fmt(first.d, { month: 'short', day: 'numeric' })} – ${fmt(last.d, { month: 'short', day: 'numeric' })}`;

// Best set per main lift, and how the top working weight moved from first to latest session.
const LIFTS: [string, string][] = [
  ['Squat (Barbell)', 'Back squat'],
  ['Front Squat', 'Front squat'],
  ['Romanian Deadlift (Barbell)', 'Romanian deadlift'],
  ['Bench Press (Dumbbell)', 'DB bench press'],
  ['Overhead Press (Barbell)', 'Overhead press'],
  ['Lat Pulldown (Cable)', 'Lat pulldown'],
  ['Pull Up', 'Pull-up'],
];
const lifts = LIFTS.flatMap(([name, label]) => {
  const hits = sessions.flatMap(s => {
    const ex = s.exercises.find(e => e.name === name);
    return ex && working(ex).length ? [working(ex)] : [];
  });
  if (!hits.length) return [];
  const bw = name === 'Pull Up';
  const score = (st: Set) => (bw ? st.r : (st.w ?? 0) * 1000 + st.r);
  let best = hits[0][0], bestIdx = 0;
  hits.forEach((sets, i) => sets.forEach(st => { if (score(st) > score(best)) { best = st; bestIdx = i; } }));
  const top = (sets: Set[]) => Math.max(...sets.map(st => (bw ? st.r : st.w ?? 0)));
  const delta = Math.round(top(hits[hits.length - 1]) - top(hits[0]));
  const series = sessions.flatMap(s => {
    const ex = s.exercises.find(e => e.name === name);
    return ex && working(ex).length ? [{ t: s.d.getTime(), v: top(working(ex)) }] : [];
  });
  return [{
    label,
    best: `${bw ? 'BW' : Math.round(best.w ?? 0)} × ${best.r}`,
    pr: bestIdx === hits.length - 1,
    change: delta === 0 ? 'same' : `${delta > 0 ? '+' : '−'}${Math.abs(delta)} ${bw ? 'reps' : 'lb'}`,
    up: delta > 0,
    series,
  }];
});

// Volume by muscle group. Order matters: first match wins.
const GROUPS: [string, string[]][] = [
  ['Legs', ['Squat', 'Deadlift', 'Lunge', 'Hip Thrust', 'Glute', 'Hip Abduction', 'Nordic', 'Swing']],
  ['Chest', ['Bench', 'Push Up', 'Dip']],
  ['Back', ['Pull Up', 'Row', 'Pulldown', 'Face Pull', 'Rear Delt']],
  ['Arms', ['Curl', 'Tricep']],
  ['Core', ['Crunch', 'Twist', 'Pallof']],
  ['Shoulders', ['Raise', 'Press']],
];
const groupVol: Record<string, number> = Object.fromEntries(GROUPS.map(([g]) => [g, 0]));
sessions.forEach(s => s.exercises.forEach(ex => {
  const g = GROUPS.find(([, keys]) => keys.some(k => ex.name.includes(k)));
  if (g) groupVol[g[0]] += exVol(ex);
}));
const groups = Object.entries(groupVol).filter(([, v]) => v > 0).sort((a, b) => b[1] - a[1]);
const groupTotal = groups.reduce((a, [, v]) => a + v, 0);

// Month name at the first session of each month, skipped if it would crowd the previous label.
let lastLabel = -9;
const monthLabels = sessions.map((x, i) => {
  if (i > 0 && x.d.getMonth() === sessions[i - 1].d.getMonth()) return '';
  if (i - lastLabel < 3) return '';
  lastLabel = i;
  return fmt(x.d, { month: 'short' });
});

// Which weekday the sessions land on, Monday first.
const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const byDay = DAYS.map((_, i) => sessions.filter(s => (s.d.getDay() + 6) % 7 === i).length);
const favDay = DAYS[byDay.indexOf(Math.max(...byDay))];

const T0 = first.d.getTime(), T1 = last.d.getTime();
// Sparkline across the whole date range: faint line for each session, bold staircase for best-so-far.
function spark(series: { t: number; v: number }[]) {
  const lo = Math.min(...series.map(p => p.v)), hi = Math.max(...series.map(p => p.v));
  const X = (t: number) => 4 + ((t - T0) / (T1 - T0 || 1)) * 192;
  const Y = (v: number) => 46 - (hi === lo ? 21 : ((v - lo) / (hi - lo)) * 42);
  const raw = series.map((p, i) => `${i ? 'L' : 'M'}${X(p.t).toFixed(1)} ${Y(p.v).toFixed(1)}`).join(' ');
  let best = -Infinity, step = '';
  series.forEach((p, i) => {
    const y = Y(Math.max(best, p.v));
    step += i ? ` H${X(p.t).toFixed(1)} V${y.toFixed(1)}` : `M${X(p.t).toFixed(1)} ${y.toFixed(1)}`;
    best = Math.max(best, p.v);
  });
  step += ` H${X(T1).toFixed(1)}`;
  const pk = series.find(p => p.v === hi)!;
  return { raw, step, peak: [X(pk.t), Y(hi)] };
}

// Counts up from 0 on first paint; reduced-motion users get the number straight away.
function useCountUp(target: number, ms = 1100) {
  const [n, setN] = useState(0);
  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return void setN(target);
    let raf = 0; const t0 = performance.now();
    const tick = (t: number) => {
      const p = Math.min(1, (t - t0) / ms);
      setN(Math.round(target * (1 - Math.pow(1 - p, 3))));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [target, ms]);
  return n;
}

const k = (n: number) => (n >= 1000 ? `${(n / 1000).toFixed(1)}K` : String(Math.round(n)));
const setText = (name: string, st: Set) => `${st.w ? Math.round(st.w * 10) / 10 : name === 'Pull Up' ? 'BW' : '–'}×${st.r}`;

export default function WorkoutPage() {
  const [sel, setSel] = useState(sessions.length - 1);
  const s = sessions[sel];
  const volK = useCountUp(Math.round(totalVol / 1000));
  const sessN = useCountUp(sessions.length);
  const puN = useCountUp(totalPullups);
  const minN = useCountUp(avgMins);

  return (
    <div className={`${styles.wrap} ${mono.variable}`}>
      <DashNav current="/data/workout" />

      <header className={styles.head}>
        <h1>Workout<br /><span>Log</span></h1>
        <p className={styles.tape}>{range} · {sessions.length} sessions</p>
      </header>

      <div className={styles.band}>
        <div><p className={styles.k}>Total volume</p><p className={styles.v}>{volK},000 lb</p><p className={styles.s}>≈ {buses} city buses</p></div>
        <div><p className={styles.k}>Sessions</p><p className={styles.v}>{sessN}</p><p className={styles.s}>{(sessions.length / weeks).toFixed(1)} / week</p></div>
        <div><p className={styles.k}>Pull-ups</p><p className={styles.v}>{puN}</p><p className={styles.s}>working sets</p></div>
        <div><p className={styles.k}>Avg session</p><p className={styles.v}>{minN}m</p><p className={styles.s}>incl. phone time</p></div>
      </div>

      <section className={styles.plates}>
        <div className={styles.ph}>
          <h2>Volume per session</h2>
          <p className={styles.k}>Heavier day, bigger plate. Pick one.</p>
        </div>
        <div className={styles.scroll}>
          <div className={styles.track}>
            {sessions.map((x, i) => (
              <button
                key={x.date + x.title}
                className={`${x.volume === maxVol ? styles.peak : ''} ${i === sel ? styles.on : ''}`}
                style={{ height: `${18 + 82 * (x.volume / maxVol)}%`, animationDelay: `${i * 18}ms` }}
                onClick={() => setSel(i)}
                aria-pressed={i === sel}
                aria-label={`${fmt(x.d, { month: 'short', day: 'numeric' })}, ${x.title}, ${x.volume.toLocaleString()} lb`}
              />
            ))}
          </div>
          <div className={styles.months} aria-hidden="true">
            {monthLabels.map((m, i) => <span key={i}>{m}</span>)}
          </div>
        </div>

        <div className={styles.session} aria-live="polite">
          <div className={styles.shead}>
            <p><b>{s.title}</b></p>
            <p className={styles.k}>{fmt(s.d, { weekday: 'short', month: 'short', day: 'numeric' })} · {s.duration} min · {s.volume.toLocaleString()} lb</p>
          </div>
          <ul>
            {s.exercises.map(ex => (
              <li key={ex.name}>
                <span>{ex.name}</span>
                <span>{working(ex).map(st => setText(ex.name, st)).join('  ') || '–'}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className={styles.lifts}>
        <div className={styles.ph}>
          <h2>The lifts</h2>
          <p className={styles.k}>Faint line: each session. Bold: best so far. Lime dot: the day it happened.</p>
        </div>
        <div className={styles.cards}>
          {lifts.map(l => {
            const sp = spark(l.series);
            return (
              <div key={l.label} className={styles.card}>
                <p className={styles.k}>{l.label}</p>
                <p className={styles.best}>{l.best}{l.pr && <span className={styles.pr}>PR</span>}</p>
                <svg viewBox="0 0 200 50" className={styles.spark} role="img" aria-label={`${l.label}: ${l.series.length} sessions, ${l.change} from first to latest`}>
                  <path d={sp.raw} className={styles.raw} />
                  <path d={sp.step} pathLength={1} />
                  <circle cx={sp.peak[0]} cy={sp.peak[1]} r="4" className={styles.dot} />
                </svg>
                <p className={`${styles.chg} ${l.up ? styles.up : ''}`}>{l.change} <span>first → latest · {l.series.length}×</span></p>
              </div>
            );
          })}
        </div>
      </section>

      <div className={styles.log}>
        <section>
          <div className={styles.ph}><h2>The split</h2><p className={styles.k}>Volume by muscle group</p></div>
          <div className={styles.split} role="img" aria-label={groups.map(([g, v]) => `${g} ${Math.round((v / groupTotal) * 100)}%`).join(', ')}>
            {groups.map(([g, v], i) => (
              <span key={g} style={{ flexGrow: v, animationDelay: `${i * 90}ms` }} className={styles[`g${i}`]} title={`${g}: ${k(v)} lb`} />
            ))}
          </div>
          <ul className={styles.legend}>
            {groups.map(([g, v], i) => (
              <li key={g}><i className={styles[`g${i}`]} />{g}<b>{Math.round((v / groupTotal) * 100)}%</b><span>{k(v)}</span></li>
            ))}
          </ul>
        </section>
        <section>
          <div className={styles.ph}><h2>Gym days</h2><p className={styles.k}>{favDay}s, mostly</p></div>
          <div className={styles.days}>
            {byDay.map((n, i) => (
              <div key={DAYS[i]}>
                <span className={n === Math.max(...byDay) ? styles.fav : undefined} style={{ height: `${(n / Math.max(...byDay)) * 100}%`, animationDelay: `${i * 60}ms` }}><b>{n}</b></span>
                <p>{DAYS[i]}</p>
              </div>
            ))}
          </div>
        </section>
      </div>

      <p className={styles.foot}>Logged in Hevy. Volume is weight × reps on working sets; bodyweight counts as {BW} lb on pull-ups, push-ups and dips.</p>
    </div>
  );
}
