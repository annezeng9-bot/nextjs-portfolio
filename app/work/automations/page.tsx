import styles from './automations.module.css';
import Pipeline from './Pipeline';
import SampleDashboard from './SampleDashboard';

export const metadata = { title: 'Automations — Anne Zeng' };

export default function AutomationsPage() {
  return (
    <div className={styles.page}>
      <header className={styles.head}>
        <a href="/work" className={styles.back}>← Work</a>
        <h1 className={styles.title}>Automations</h1>
        <p className={styles.intro}>
          The pipelines that keep the team&apos;s Power BI dashboards current without anyone exporting or pasting
          data. A list the team maintains in Excel ends up in BigQuery overnight and in Power BI by the start of the
          day. Below, run one day through the pipeline, then use a sample dashboard built on made-up data.
        </p>
      </header>

      <section className={styles.demo}>
        <Pipeline />
      </section>

      <section className={styles.section}>
        <h2>Sample dashboard</h2>
        <p>Filter by region to update every visual at once.</p>
        <SampleDashboard />
      </section>

      <section className={styles.notes}>
        <div>
          <h2>How it is built</h2>
          <p>
            The team keeps working where they already work: an Excel workbook in SharePoint. When it is saved, a
            Power Automate flow copies it to a shared drive. Overnight, Task Scheduler runs a Python script that
            reads the copy, checks the columns are what it expects, and replaces a BigQuery table. Power BI refreshes
            from that table every morning.
          </p>
          <p>
            Each step does one thing, so when something breaks it is clear where: a flow that did not run, a file
            that did not arrive, or a load that stopped on an unexpected column.
          </p>
        </div>
        <div>
          <h2>Other automations</h2>
          <p>
            Other files, such as marketplace data sheets, follow a shorter path: Task Scheduler runs a Python script
            that downloads each file from SharePoint and uploads it to a BigQuery table, so it can be queried
            alongside everything else.
          </p>
          <p>
            A weekly vendor report starts from a BigQuery query I wrote. It pulls metrics such as on-hand units and
            in-stock rate for every SKU from one manufacturer, writes them to an Excel file, and drafts an email to
            the vendor with the file attached and a summary table of the metrics in the body.
          </p>
        </div>
      </section>

      <footer className={styles.footer}>
        <p>&copy; {new Date().getFullYear()} Anne Zeng. All rights reserved.</p>
      </footer>
    </div>
  );
}
