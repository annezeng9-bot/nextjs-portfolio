import styles from './toolkit.module.css';
import ToolkitSandbox from './ToolkitSandbox';

export const metadata = { title: 'AS/400 Toolkit — Anne Zeng' };

export default function As400ToolkitPage() {
  return (
    <div className={styles.page}>
      <header className={styles.head}>
        <a href="/work" className={styles.back}>← Work</a>
        <h1 className={styles.title}>AS/400 Toolkit</h1>
        <p className={styles.intro}>
          A desktop app with nine tools that type purchase orders, transfers and flag changes into the company&apos;s
          AS/400 green-screen ERP, so analysts paste a list instead of keying it in screen by screen. Below is a
          replay of one of them, a multi-SKU PO upload, on made-up rows and timed at the speeds measured on the real
          host. Check the rows first, then upload and watch typing one cell at a time race writing a whole page at
          once. Try the 12,000-row upload to see the line limit.
        </p>
      </header>

      <section className={styles.demo}>
        <ToolkitSandbox />
      </section>

      <section className={styles.stats}>
        <div><b>16 min → 50 s</b><span>typing time for a 7,375-row upload</span></div>
        <div><b>83 s</b><span>the same upload end to end, 295 POs</span></div>
        <div><b>21 → 358</b><span>automated tests</span></div>
        <div><b>9,000</b><span>lines per upload at most</span></div>
      </section>

      <section className={styles.notes}>
        <div>
          <h2>How it works</h2>
          <p>
            The tools talk to the IBM terminal emulator through its screen API: they read what is on the screen,
            check the cursor and the field layout, type, and press keys. Each tool first confirms it is on the screen
            it expects, then fills it.
          </p>
          <p>
            Typing one cell at a time ran at about eight rows a second. Writing a whole page of rows as one padded
            block and reading it back cut a 7,375-row upload from about 16 minutes of typing to 50 seconds. If the
            read-back does not match, the tool falls back to typing that page cell by cell.
          </p>
          <p>
            Before anything is typed, every row is checked against BigQuery. Rows the AS/400 would reject, such as an
            item not assorted to the store or a parent SKU, are flagged and held back, so an upload does not stop
            halfway through on a bad line.
          </p>
        </div>
        <div>
          <h2>Working on a live system</h2>
          <ul>
            <li>Tests run in the development environment. Production is touched only by explicit exception, and the tool checks which environment it is in before typing.</li>
            <li>The tools never navigate between screens. The analyst opens the screen; the tool checks it is the right one and stops if not.</li>
            <li>Leave everything as found: test drafts are deleted and changed flags restored, then checked on screen.</li>
            <li>Testing on the real host found what the documentation did not: extra screens that appear only in some cases, pop-ups split over two lines, and fields that lock the keyboard on a slash.</li>
            <li>Uploads stopped with a device error at around 10,000 lines, so every PO tool caps at 9,000 and larger files are split.</li>
          </ul>
        </div>
      </section>

      <footer className={styles.footer}>
        <p>&copy; {new Date().getFullYear()} Anne Zeng. All rights reserved.</p>
      </footer>
    </div>
  );
}
