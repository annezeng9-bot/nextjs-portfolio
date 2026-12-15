import Link from 'next/link';
import styles from './DashNav.module.css';

const DASHES = [
  ['/data/jalen', 'Jalen Tracker'],
  ['/data/workout', 'Workout Log'],
  ['/data/music', 'Listening History'],
];

// Crumb + switcher shared by the three dashboards.
export default function DashNav({ current }: { current: string }) {
  const name = DASHES.find(([href]) => href === current)?.[1];
  return (
    <div className={styles.top}>
      <p className={styles.crumb}><Link href="/data">Data</Link> / <span>{name}</span></p>
      <nav className={styles.sw} aria-label="Dashboards">
        {DASHES.map(([href, label]) => (
          <Link key={href} href={href} aria-current={href === current ? 'page' : undefined}>{label}</Link>
        ))}
      </nav>
    </div>
  );
}
