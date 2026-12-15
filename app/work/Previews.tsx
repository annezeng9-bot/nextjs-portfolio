import s from './previews.module.css';

// Mini drawings of each tool's screen for the Work cards. Made-up data, same as the sandboxes.
export function QueryPreview() {
  return (
    <div className={`${s.p} ${s.query}`} aria-hidden="true">
      <div className={s.form}>
        <i /><i /><i />
        <b>Run</b>
      </div>
      <div className={s.table}>
        {[72, 48, 90, 35, 64, 81].map((w, i) => (
          <div key={i}><span>SKU {41020 + i * 17}</span><em style={{ width: `${w}%` }} /></div>
        ))}
      </div>
    </div>
  );
}

export function TransfersPreview() {
  const rows: [string, string, string][] = [
    ['1042', '→ 2210', 'ok'], ['1042', '→ 3318', 'ok'], ['7731', '→ 2210', 'err'],
    ['1042', '→ 3318', 'dup'], ['5520', '→ 1104', 'ok'], ['8806', '→ 4471', 'err'],
  ];
  return (
    <div className={`${s.p} ${s.sheet}`} aria-hidden="true">
      {rows.map(([from, to, st], i) => (
        <div key={i} className={s[st]}><span>{from}</span><span>{to}</span><span>{24 + i * 6}</span><b>{st === 'ok' ? '✓' : st === 'dup' ? 'dup' : '✕'}</b></div>
      ))}
    </div>
  );
}

export function TerminalPreview() {
  return (
    <div className={`${s.p} ${s.term}`} aria-hidden="true">
      <p>PURCHASE ORDER ENTRY            PO100R</p>
      <p>Vendor . . . : 004417</p>
      <p>Item    Qty   Cost    Whse</p>
      <p>310228  48    12.40   01</p>
      <p>310231  24    9.85    01</p>
      <p className={s.ok}>7,375 rows · 50s<span className={s.cur}>█</span></p>
      <p className={s.keys}>F3=Exit  F12=Cancel</p>
    </div>
  );
}

export function PipelinePreview() {
  return (
    <div className={`${s.p} ${s.pipe}`} aria-hidden="true">
      {['Excel', 'BigQuery', 'Power BI'].map((n, i) => (
        <span key={n} className={s.node}>{n}{i < 2 && <span className={s.wire}><i /></span>}</span>
      ))}
      <p className={s.clock}>Every morning, 6:00</p>
    </div>
  );
}
