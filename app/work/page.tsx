import styles from '../data/data.module.css';

export const metadata = { title: 'Work — Anne Zeng' };

const projects = [
  {
    tag: 'Desktop app',
    title: 'Metro Transfers',
    description: 'Bulk store transfers, checked row by row against BigQuery before they reach the ERP. Paste rows, fix the errors, clear the duplicates and submit.',
    url: '/work/metro-transfers',
  },
];

export default function WorkPage() {
  return (
    <div className={styles.page}>
      <header className={styles.hero}>
        <h1 className={styles.title}>Work</h1>
        <p style={{ maxWidth: 640, marginTop: 16, fontSize: 14, lineHeight: 1.7, color: 'var(--grey-600)' }}>
          Tools I designed and built for a national retailer&apos;s supply chain replenishment team. The real ones
          run on company data, so each one here is a working copy on made-up data that you can use in the browser.
        </p>
      </header>

      <div className={styles.grid}>
        {projects.map((p) => (
          <a key={p.title} href={p.url} className={styles.card}>
            <div className={styles.cardTop}>
              <span className={styles.tag}>{p.tag}</span>
            </div>
            <h2 className={styles.cardTitle}>{p.title}</h2>
            <p className={styles.cardDesc}>{p.description}</p>
            <span className={styles.arrow}>→</span>
          </a>
        ))}
      </div>
      <footer className={styles.footer}>
        <p>&copy; {new Date().getFullYear()} Anne Zeng. All rights reserved.</p>
      </footer>
    </div>
  );
}
