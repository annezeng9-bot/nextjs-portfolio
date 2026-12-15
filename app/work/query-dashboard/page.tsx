import styles from './query.module.css';
import QuerySandbox from './QuerySandbox';
import UsageCharts from './UsageCharts';

export const metadata = { title: 'Query Dashboard — Anne Zeng' };

export default function QueryDashboardPage() {
  return (
    <div className={styles.page}>
      <header className={styles.head}>
        <a href="/work" className={styles.back}>← Work</a>
        <h1 className={styles.pageTitle}>Query Dashboard</h1>
        <p className={styles.intro}>
          A desktop app that lets analysts pull purchase orders, inventory, sales and replenishment data from BigQuery
          without writing SQL. It started as an Excel VBA macro with a handful of canned queries; I rebuilt it as a
          standalone app with 13 query modules, and it is now used every week across the replenishment team. Below is
          a working copy of three of those modules on made-up data. Try a SKU or store from the placeholder text,
          switch between Lines and Summary, and double-click any cell to filter by it.
        </p>
      </header>

      <section className={styles.demo}>
        <QuerySandbox />
      </section>

      <section className={styles.section}>
        <h2>How it is built</h2>
        <p>
          Each module is a canned BigQuery query with its own filter form. The form validates before anything is sent,
          so a query without a filter or a date never reaches the warehouse, and results come back as lines or as a
          summary by SKU that can be filtered, sorted and exported to Excel.
        </p>
        <p>
          Every run writes a row to a usage log in BigQuery: who ran which module, with which filters, how long it
          took, how many rows came back and which version of the app they were on. At start-up the app checks its
          version against a release table and prompts people to update.
        </p>
      </section>

      <section className={styles.section}>
        <h2>What the usage log showed</h2>
        <p>
          Four months of the log, from the beta in June through the first two months after launch, shaped most of
          the changes since.
        </p>
        <UsageCharts />
        <ul className={styles.findings}>
          <li>Each filter added to Open POs made an empty result more likely, and occasional users hit empty results more than twice as often as everyone else. The filter layout was rebuilt around the inputs people actually use, with everything else behind Add filter.</li>
          <li>183 of 207 Stops were followed by a successful re-run of the same module, in a median of 6.7 seconds. Stop means &ldquo;fix my input&rdquo;, not &ldquo;this failed&rdquo;, so it is not counted as an error.</li>
          <li>The &ldquo;taking longer than usual&rdquo; warning fired at each module&apos;s median runtime, so half of all runs turned amber. It now fires at the slowest 10%.</li>
          <li>One of the heaviest users was still on a build from before the update check, which no prompt could reach, so a version mix is worth watching after every release.</li>
          <li>Use peaks from 9 to 11 AM, Tuesday to Thursday, so releases go out on Friday afternoons or before 8 AM.</li>
        </ul>
      </section>

      <footer className={styles.footer}>
        <p>&copy; {new Date().getFullYear()} Anne Zeng. All rights reserved.</p>
      </footer>
    </div>
  );
}
