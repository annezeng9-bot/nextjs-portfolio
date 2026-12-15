import styles from '../data/data.module.css';
import { QueryPreview, TransfersPreview, TerminalPreview, PipelinePreview } from './Previews';

export const metadata = { title: 'Work — Anne Zeng' };

const projects = [
  {
    tag: 'Desktop app',
    title: 'Query Dashboard',
    description: 'Thirteen canned BigQuery queries behind one filter form, used weekly by the replenishment team. Includes what four months of its usage log showed.',
    url: '/work/query-dashboard',
    Preview: QueryPreview,
  },
  {
    tag: 'Desktop app',
    title: 'Metro Transfers',
    description: 'Bulk store transfers, checked row by row against BigQuery before they reach the ERP. Paste rows, fix the errors, clear the duplicates and submit.',
    url: '/work/metro-transfers',
    Preview: TransfersPreview,
  },
  {
    tag: 'Desktop app',
    title: 'AS/400 Toolkit',
    description: 'Nine tools that type purchase orders, transfers and flag changes into a green-screen ERP. Writing a page at a time cut a 7,375-row upload from 16 minutes to 50 seconds.',
    url: '/work/as400-toolkit',
    Preview: TerminalPreview,
  },
  {
    tag: 'Pipeline',
    title: 'Automations',
    description: 'Excel in SharePoint to BigQuery to Power BI, refreshed every morning without anyone exporting a file. Plus Python uploads from SharePoint and a weekly vendor report email.',
    url: '/work/automations',
    Preview: PipelinePreview,
  },
];

export default function WorkPage() {
  return (
    <div className={styles.page}>
      <header className={styles.hero}>
        <h1 className={styles.title}>Work</h1>
        <p style={{ marginTop: 16, fontSize: 14, color: 'var(--grey-600)' }}>
          Tools I&apos;ve built to save people time. Try them; the data is made up.
        </p>
      </header>

      <div className={styles.grid}>
        {projects.map((p) => (
          <a key={p.title} href={p.url} className={styles.card}>
            <p.Preview />
            <div className={styles.cardTop}>
              <span className={styles.tag}>{p.tag}</span>
            </div>
            <h2 className={styles.cardTitle}>{p.title}</h2>
            <p className={styles.cardDesc}>{p.description}</p>
          </a>
        ))}
      </div>
      <footer className={styles.footer}>
        <p>&copy; {new Date().getFullYear()} Anne Zeng. All rights reserved.</p>
      </footer>
    </div>
  );
}
