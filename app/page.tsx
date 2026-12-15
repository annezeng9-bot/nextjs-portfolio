import Link from 'next/link';
import styles from './home.module.css';

const sections = [
  { href: '/work',       title: 'Work',       desc: 'Serious tools for serious inventory. Now with made-up data.' },
  { href: '/data',       title: 'Data',       desc: 'Rigorous analysis of things nobody asked about.' },
  { href: '/photos',     title: 'Photos',     desc: 'Proof I was there.' },
  { href: '/video',      title: 'Video',      desc: 'More proof I was there, but moving.' },
  { href: '/galleries',  title: 'Galleries',  desc: 'The whole camera roll from an event.' },
  { href: '/collection', title: 'Collection', desc: 'Cardboard, professionally graded.' },
];

export default function HomePage() {
  return (
    <div className={styles.page}>
      <header className={styles.hero}>
        <h1 className={styles.hello}>Hi, I&apos;m Anne.</h1>
        <p className={styles.intro}>
          Data analyst. Sports photographer. Person who tracks how many players named Jalen are on the floor.
        </p>
      </header>

      <ol className={styles.list}>
        {sections.map((s, i) => (
          <li key={s.href}>
            <Link href={s.href} className={styles.row}>
              <span className={styles.num}>{String(i + 1).padStart(2, '0')}</span>
              <span className={styles.title}>{s.title}</span>
              <span className={styles.desc}>{s.desc}</span>
              <span className={styles.arrow} aria-hidden>→</span>
            </Link>
          </li>
        ))}
      </ol>

      <footer className={styles.footer}>
        <p>&copy; {new Date().getFullYear()} Anne Zeng. All rights reserved.</p>
      </footer>
    </div>
  );
}
