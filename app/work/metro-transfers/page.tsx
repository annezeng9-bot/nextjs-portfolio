import styles from './metro.module.css';
import MetroSandbox from './MetroSandbox';

export const metadata = { title: 'Metro Transfers — Anne Zeng' };

export default function MetroTransfersPage() {
  return (
    <div className={styles.page}>
      <header className={styles.head}>
        <a href="/work" className={styles.back}>← Work</a>
        <h1 className={styles.title}>Metro Transfers</h1>
        <p className={styles.intro}>
          A desktop app the replenishment team uses to move stock to stores in bulk. Analysts paste or upload
          transfer rows, every row is checked against product, store and pending-transfer data in BigQuery before
          it goes anywhere, and the team releases the queue into the company&apos;s legacy ERP on each store&apos;s
          release day. Below is a working copy on made-up data: the sample rows include every kind of error the app
          catches, so try fixing them, clearing the duplicates and submitting what is left.
        </p>
      </header>

      <section className={styles.demo}>
        <MetroSandbox />
      </section>

      <section className={styles.notes}>
        <div>
          <h2>How it works</h2>
          <p>
            Each row needs a SKU, a store and a quantity, with an optional future date and note. As soon as a row is
            complete, the app looks up the store&apos;s distribution centre and release day and the SKU&apos;s
            merchandiser, then checks the row against the catalogue, the store list and everything already waiting
            in Pending.
          </p>
          <p>
            Ready rows go to Pending, a queue shared by everyone who submits. On each release day the replenishment
            team releases that day&apos;s stores into the ERP, and the transfers move to Completed.
          </p>
        </div>
        <div>
          <h2>Design decisions</h2>
          <ul>
            <li>Only rows with errors are marked. Ready rows stay plain, so the eye goes straight to what needs fixing, and the counts double as filters.</li>
            <li>Duplicates come in two kinds: a row repeated within the submission, and a row that matches a transfer someone already submitted. One menu handles both, and deleting from Pending is a separate, explicit choice because it changes the queue for everyone.</li>
            <li>Undo replaces confirmation dialogs. Every paste, edit and delete can be undone with Ctrl+Z until the rows are submitted.</li>
            <li>Rows paste straight from Excel or load from CSV files, because that is where the transfer lists are built.</li>
          </ul>
        </div>
      </section>

      <footer className={styles.footer}>
        <p>&copy; {new Date().getFullYear()} Anne Zeng. All rights reserved.</p>
      </footer>
    </div>
  );
}
