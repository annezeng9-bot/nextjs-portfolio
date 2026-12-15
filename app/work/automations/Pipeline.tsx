'use client';
import { useEffect, useState } from 'react';
import s from './automations.module.css';

// Illustrative times for one day of the pipeline. Names are made up.
const STEPS = [
  { name: 'SharePoint Excel', what: 'Team keeps the list', log: '4:12 PM   Workbook saved by Paige Bueckers' },
  { name: 'Power Automate', what: 'Copies it on save', log: '4:13 PM   Flow copies the workbook to the shared drive' },
  { name: 'Shared drive', what: 'Holds the latest copy', log: '4:13 PM   Copy saved, previous one replaced' },
  { name: 'Task Scheduler', what: 'Runs Python overnight', log: '6:00 AM   Python script reads the copy and checks columns' },
  { name: 'BigQuery', what: 'Table replaced daily', log: '6:01 AM   1,284 rows loaded, table replaced' },
  { name: 'Power BI', what: 'Refreshes every morning', log: '7:00 AM   Scheduled refresh, dashboard up to date' },
];

export default function Pipeline() {
  const [step, setStep] = useState(-1);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    if (!playing) return;
    const id = setInterval(() => setStep((i) => Math.min(i + 1, STEPS.length - 1)), 900);
    return () => clearInterval(id);
  }, [playing]);
  useEffect(() => { if (step === STEPS.length - 1) setPlaying(false); }, [step]);

  const play = () => { setStep(0); setPlaying(true); };

  return (
    <div className={s.pipe}>
      <ol className={s.nodes}>
        {STEPS.map((n, i) => (
          <li key={n.name} className={i < step || (i === step && !playing) ? s.done : i === step ? s.active : undefined}>
            <span className={s.dot} aria-hidden />
            <b>{n.name}</b>
            <span>{n.what}</span>
          </li>
        ))}
      </ol>
      <div className={s.pipeFoot}>
        <pre className={s.log} aria-live="polite">
          {step < 0 ? 'Press Run to follow one day through the pipeline.' : STEPS.slice(0, step + 1).map((n) => n.log).join('\n')}
        </pre>
        <button className={s.run} onClick={play} disabled={playing}>{step < 0 ? 'Run' : playing ? 'Running…' : 'Run again'}</button>
      </div>
    </div>
  );
}
