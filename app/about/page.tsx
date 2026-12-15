import Image from 'next/image';
import Link from 'next/link';
import NowPlaying from './NowPlaying';
import styles from './about.module.css';
import WORKOUTS from '../data/workout/workouts.json';

export const metadata = { title: 'About — Anne Zeng' };

// Pull-ups in the latest year of the Hevy export: working sets only, same as the Workout Log.
type W = { date: string; exercises: { name: string; sets: { r: number; type?: string }[] }[] };
const pullYear = (WORKOUTS as W[]).at(-1)!.date.slice(0, 4);
const pullups = (WORKOUTS as W[])
  .filter(s => s.date.startsWith(pullYear))
  .flatMap(s => s.exercises.filter(e => e.name === 'Pull Up'))
  .flatMap(e => e.sets.filter(st => st.type !== 'warmup'))
  .reduce((a, st) => a + st.r, 0);

const ROLES = ['Sports photographer', 'Card collector', 'Jalen researcher'];

const SKILLS: [string, string[]][] = [
  ['Data', ['Power BI', 'SQL', 'BigQuery', 'Power Automate', 'Python', 'Excel and SharePoint']],
  ['Building', ['Internal web tools', 'Automated data pipelines', 'Legacy-system automation', 'Personal dashboards and web apps', 'Building with Claude']],
  ['Camera', ['Sports photography', 'Event coverage', 'Lightroom', 'DaVinci Resolve']],
];

export default function AboutPage() {
  return (
    <div className={styles.page}>
      <div className={`${styles.split} ${styles.top}`}>
        <Image
          src="/photos/portrait.jpg"
          alt="Anne Zeng on a desert trail"
          width={1030}
          height={1030}
          priority
          className={styles.photo}
        />
        <div className={styles.head}>
          <h1 className={styles.name}>Anne<br />Zeng</h1>
          {/* spaces between roles give the line somewhere to wrap */}
          <p className={styles.roles}>{ROLES.flatMap((r, i) => [i ? ' ' : null, <span key={r}>{r}</span>])}</p>
        </div>

        <div className={styles.cur}>
            <Link href="/work/metro-transfers"><span className={styles.k}>Currently building</span><span>Metro Transfers</span><span className={styles.arr} aria-hidden="true">→</span></Link>
            <Link href="/photos#dragonboat"><span className={styles.k}>Last shoot</span><span>CORA Eastern Sprint Championships</span><span className={styles.arr} aria-hidden="true">→</span></Link>
            <Link href="/data/music"><span className={styles.k}>Listening to</span><NowPlaying className={styles.live} /><span className={styles.arr} aria-hidden="true">→</span></Link>
            <div className={styles.plain}><span className={styles.k}>Watching</span><span>WNBA and NCAAW, a lot</span><span /></div>
            <Link href="/data/workout"><span className={styles.k}>Lifting</span><span>{pullups} pull-ups in {pullYear}</span><span className={styles.arr} aria-hidden="true">→</span></Link>
            <Link href="/collection"><span className={styles.k}>Collecting</span><span>40+ graded cards</span><span className={styles.arr} aria-hidden="true">→</span></Link>
        </div>
      </div>

      <div className={`${styles.split} ${styles.strip}`}>
        <div><p className={styles.k}>Based in</p><p className={styles.v}>Toronto</p></div>
        <div className={styles.three}>
          <div><p className={styles.k}>Day job</p><p className={styles.v}>Sr. Data Analyst, Centre of Excellence</p></div>
          <div><p className={styles.k}>Interests</p><p className={styles.v}>Softball, volleyball, basketball, video games (GTA VI, NBA 2K, RDR 2)</p></div>
          <div>
            <p className={styles.k}>Say hi</p>
            <p className={styles.v}>
              <a href="mailto:info@annezeng.site">info@annezeng.site</a><br />
              <a href="https://www.instagram.com/annezmedia/" target="_blank" rel="noopener noreferrer">@annezmedia</a><span className={styles.ext} aria-label="opens Instagram in a new tab">↗</span>
            </p>
          </div>
        </div>
      </div>

      <div className={`${styles.split} ${styles.strip}`}>
        <div><h2 className={styles.h}>Skills</h2></div>
        <div className={styles.three}>
          {SKILLS.map(([group, items]) => (
            <div key={group}><p className={styles.k}>{group}</p><p className={styles.skillset}>{items.map(i => <span key={i}>{i}</span>)}</p></div>
          ))}
        </div>
      </div>

      <footer className={styles.footer}>
        <p>&copy; {new Date().getFullYear()} Anne Zeng. All rights reserved.</p>
      </footer>
    </div>
  );
}
