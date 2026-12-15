'use client';
import { useEffect, useMemo, useRef, useState } from 'react';
import s from './toolkit.module.css';

// Rates measured on the real host: cell-by-cell typing ran at 8 rows a second;
// a 7,375-row upload written a page at a time took about 50 seconds of typing.
const CELL_RATE = 8;
const PAGE_RATE = 7375 / 50;
const PAGE = 12;
const CAP = 9000;

const SIZES = [
  { label: '8 rows', skus: 2, stores: 4 },
  { label: '7,375 rows', skus: 25, stores: 295 },
  { label: '12,000 rows', skus: 40, stores: 300 },
];
const REASONS = ['Not assorted', 'Parent SKU', 'Invalid pack'];

type Row = { sku: string; store: string; qty: string; bad?: string };

// Made-up rows: every SKU to every store, with a few the host would reject.
function makeRows(skus: number, stores: number): Row[] {
  const rows: Row[] = [];
  for (let k = 0; k < skus; k++) {
    const sku = String(4410000 + k * 3719).slice(0, 7);
    for (let st = 0; st < stores; st++) {
      const i = rows.length;
      rows.push({
        sku,
        store: String(10 + ((st * 37) % 980)),
        qty: String(6 * (1 + ((i * 7) % 5))),
        bad: skus > 2 && i % 211 === 97 ? REASONS[i % 3] : undefined,
      });
    }
  }
  return rows;
}

const fmt = (sec: number) => `${Math.floor(sec / 60)}:${(sec % 60).toFixed(1).padStart(4, '0')}`;
const pad = (v: string, n: number) => v.padEnd(n, ' ');

function Screen({ title, rows, done, partial, sec, total }: { title: string; rows: Row[]; done: number; partial: number; sec: number; total: number }) {
  const finished = total > 0 && done >= total;
  const page = Math.min(Math.floor(done / PAGE), Math.max(0, Math.ceil(total / PAGE) - 1));
  const lines = Array.from({ length: PAGE }, (_, j) => {
    const i = page * PAGE + j;
    const r = rows[i];
    if (!r) return `${String(j + 1).padStart(2)}  ${'_'.repeat(7)}  ${'_'.repeat(5)}  ${'_'.repeat(5)}`;
    const typed = i < done ? 3 : i === done ? partial : 0;
    const f = [r.sku, r.store, r.qty].map((v, n) => (n < typed ? v : ''));
    return `${String(j + 1).padStart(2)}  ${pad(f[0], 7).replace(/ /g, f[0] ? ' ' : '_')}  ${pad(f[1], 5).replace(/ /g, f[1] ? ' ' : '_')}  ${pad(f[2], 5).replace(/ /g, f[2] ? ' ' : '_')}`;
  });
  return (
    <div className={s.side}>
      <div className={s.sideHead}>
        <span>{title}</span>
        <b className={finished ? s.done : undefined}>{fmt(sec)}</b>
      </div>
      <pre className={s.screen} aria-label={`${title}: ${done.toLocaleString()} of ${total.toLocaleString()} rows`}>
{`NEW PO FROM LIST              DEVELOPMENT
Page ${String(page + 1).padStart(3)} of ${String(Math.max(1, Math.ceil(total / PAGE))).padEnd(3)}

Ln  SKU      Store  Qty
${lines.join('\n')}

${finished ? 'All rows accepted. F7=Submit' : 'F3=Exit   F7=Submit'}`}
      </pre>
      <div className={s.progress}><i style={{ width: `${total ? (100 * done) / total : 0}%` }} /></div>
      <div className={s.count}>{done.toLocaleString()} of {total.toLocaleString()} rows</div>
    </div>
  );
}

export default function ToolkitSandbox() {
  const [size, setSize] = useState(1);
  const [speed, setSpeed] = useState(10);
  const [simT, setSimT] = useState(0);
  const [running, setRunning] = useState(false);
  const [checked, setChecked] = useState(false);
  const last = useRef(0);

  const all = useMemo(() => makeRows(SIZES[size].skus, SIZES[size].stores), [size]);
  const flagged = useMemo(() => all.filter((r) => r.bad), [all]);
  const rows = useMemo(() => all.filter((r) => !r.bad), [all]);
  const n = rows.length;
  const tooBig = all.length > CAP;

  const cellExact = Math.min(n, simT * CELL_RATE);
  const cellDone = Math.floor(cellExact);
  const pageDone = Math.min(n, Math.floor((simT * PAGE_RATE) / PAGE) * PAGE);
  const cellSec = cellDone >= n ? n / CELL_RATE : simT;
  const pageSec = pageDone >= n ? n / PAGE_RATE : simT;

  useEffect(() => {
    if (!running) return;
    let id = 0;
    last.current = performance.now();
    const tick = (now: number) => {
      const dt = (now - last.current) / 1000;
      last.current = now;
      setSimT((t) => Math.min(n / CELL_RATE, t + dt * speed));
      id = requestAnimationFrame(tick);
    };
    id = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(id);
  }, [running, speed, n]);

  const finished = n > 0 && cellDone >= n;
  useEffect(() => { if (finished) setRunning(false); }, [finished]);

  const reset = (nextSize = size) => { setRunning(false); setSimT(0); setChecked(false); setSize(nextSize); };
  return (
    <div className={s.app}>
      <div className={s.bar}>
        <span className={s.appName}>AS/400 Toolkit</span>
        <span className={s.barSub}>Multi-SKU PO upload</span>
        <span className={s.grow} />
        <span className={s.env}>Development</span>
      </div>

      <div className={s.body}>
        <div className={s.controls}>
          <div className={s.group} role="group" aria-label="Upload size">
            <span className={s.label}>Upload</span>
            {SIZES.map((z, i) => (
              <button key={z.label} className={i === size ? s.on : undefined} onClick={() => reset(i)}>{z.label}</button>
            ))}
          </div>
          <div className={s.group} role="group" aria-label="Replay speed">
            <span className={s.label}>Replay</span>
            {[1, 10, 60].map((x) => (
              <button key={x} className={x === speed ? s.on : undefined} onClick={() => setSpeed(x)}>{x}×</button>
            ))}
          </div>
          <span className={s.grow} />
          {!checked ? (
            <button className={s.primary} onClick={() => setChecked(true)}>Check rows</button>
          ) : (
            <button className={s.primary} disabled={tooBig || finished} onClick={() => setRunning((r) => !r)}>
              {finished ? 'Done' : running ? 'Pause' : simT > 0 ? 'Resume' : 'Upload'}
            </button>
          )}
          <button onClick={() => reset()}>Reset</button>
        </div>

        <div className={s.check} aria-live="polite">
          {!checked ? (
            <span>{all.length.toLocaleString()} rows loaded. Check them against BigQuery before anything is typed.</span>
          ) : tooBig ? (
            <span className={s.err}>
              {all.length.toLocaleString()} rows is over the {CAP.toLocaleString()}-line limit. The host errors above about
              10,000 lines in one upload, so split this into {Math.ceil(all.length / CAP)} uploads.
            </span>
          ) : flagged.length ? (
            <span>
              <b className={s.warn}>{flagged.length} rows flagged</b> and held back:{' '}
              {REASONS.map((r) => `${r} ${flagged.filter((f) => f.bad === r).length}`).join(', ')}.
              {' '}{n.toLocaleString()} rows ready to upload.
            </span>
          ) : (
            <span>All {n.toLocaleString()} rows pass. Ready to upload.</span>
          )}
        </div>

        <div className={s.sides}>
          <Screen title="Cell by cell" rows={rows} done={cellDone} partial={Math.floor((cellExact - cellDone) * 3)} sec={cellSec} total={checked && !tooBig ? n : 0} />
          <Screen title="Page at a time" rows={rows} done={pageDone} partial={0} sec={pageSec} total={checked && !tooBig ? n : 0} />
        </div>
      </div>
    </div>
  );
}
