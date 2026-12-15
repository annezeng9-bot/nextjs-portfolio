'use client';
import { useEffect, useRef, useState } from 'react';
import type { ChangeEvent, ClipboardEvent, MouseEvent } from 'react';
import s from './metro.module.css';

// ─── Made-up reference data ──────────────────────────────────────────────────
const DAYS = ['MON', 'TUE', 'WED', 'THU', 'FRI'];
const STORES: Record<number, { dc: number; day: string }> = {
  5: { dc: 410, day: 'FRI' }, 7: { dc: 410, day: 'THU' }, 12: { dc: 410, day: 'MON' },
  16: { dc: 410, day: 'MON' }, 23: { dc: 420, day: 'TUE' }, 31: { dc: 420, day: 'WED' },
  44: { dc: 410, day: 'WED' }, 58: { dc: 420, day: 'THU' }, 99: { dc: 420, day: 'WED' },
  112: { dc: 410, day: 'TUE' }, 145: { dc: 420, day: 'FRI' }, 203: { dc: 420, day: 'MON' },
  361: { dc: 420, day: 'TUE' }, 377: { dc: 410, day: 'THU' },
};
const SKUS: Record<string, string> = {
  '4810226': 'M14', '4810234': 'M14', '5127703': 'M22', '5127711': 'M22',
  '6039148': 'M31', '6039156': 'M31', '7215502': 'M07', '7215510': 'M07',
  '7731864': 'M22', '8402317': 'M14', '8402325': 'M31', '9150041': 'M07',
};
const ME = 'You';
const FIELDS = ['sku', 'store', 'qty', 'date', 'note'] as const;
type Field = (typeof FIELDS)[number];

type Row = { id: number; sku: string; store: string; qty: string; date: string; note: string; file?: string };
type Transfer = { id: number; sku: string; store: number; qty: number; date: string; note: string; by: string; on: string; released?: string };
type Doc = { rows: Row[]; pending: Transfer[] };
type Check = { ok: boolean; msg: string; kind?: 'dup' | 'pend'; pendId?: number };

let nextId = 1;
const newId = () => nextId++;

function iso(d: Date) {
  const p = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}
function daysFromNow(n: number) { const d = new Date(); d.setDate(d.getDate() + n); return d; }
function short(d: Date) { return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }); }

const blankRow = (): Row => ({ id: newId(), sku: '', store: '', qty: '', date: '', note: '' });
const isBlank = (r: Row) => FIELDS.every(f => !r[f].trim());
function withBlank(rows: Row[]) {
  return rows.length && isBlank(rows[rows.length - 1]) ? rows : [...rows, blankRow()];
}

// '' = no date, null = invalid. Accepts 2026-12-31, 2026/12/31 or 20261231.
function normDate(v: string): string | null {
  const t = v.trim();
  if (!t) return '';
  const m = t.match(/^(\d{4})[-/]?(\d{2})[-/]?(\d{2})$/);
  return m ? `${m[1]}-${m[2]}-${m[3]}` : null;
}

function checkRows(rows: Row[], pending: Transfer[], today: string): Check[] {
  const seen = new Map<string, number>();
  return rows.map((r, i) => {
    if (isBlank(r)) return { ok: false, msg: '' };
    const sku = r.sku.trim(), storeText = r.store.trim(), store = Number(storeText), qty = r.qty.trim();
    if (!sku) return { ok: false, msg: 'SKU is missing' };
    if (!SKUS[sku]) return { ok: false, msg: `SKU ${sku} not found` };
    if (!storeText) return { ok: false, msg: 'Store is missing' };
    if (!STORES[store]) return { ok: false, msg: `Store ${storeText} not found` };
    if (!qty) return { ok: false, msg: 'Qty is missing' };
    if (!/^\d+$/.test(qty)) return { ok: false, msg: 'Qty must be a whole number' };
    if (Number(qty) === 0) return { ok: false, msg: 'Qty cannot be 0' };
    const date = normDate(r.date);
    if (date === null) return { ok: false, msg: 'Future date must be YYYY-MM-DD' };
    if (date && date <= today) return { ok: false, msg: 'Future date must be after today' };
    const key = `${sku}|${store}|${date}`;
    if (seen.has(key)) return { ok: false, msg: `Duplicate of row ${seen.get(key)! + 1}`, kind: 'dup' };
    seen.set(key, i);
    const p = pending.find(t => t.sku === sku && t.store === store && t.date === date);
    if (p) return { ok: false, msg: `Already pending: Qty ${p.qty}, submitted by ${p.by} on ${p.on}`, kind: 'pend', pendId: p.id };
    return { ok: true, msg: 'Ready' };
  });
}

// Tab- or comma-separated text into cells. Drops a header line if it names SKU.
function parseText(text: string): string[][] {
  const lines = text.replace(/\r/g, '').split('\n');
  while (lines.length && !lines[lines.length - 1].trim()) lines.pop();
  const sep = text.includes('\t') ? '\t' : ',';
  const cells = lines.map(l => l.split(sep).map(c => c.trim()));
  return cells.length && /sku/i.test(cells[0][0] ?? '') ? cells.slice(1) : cells;
}

function parseFile(text: string, file: string): Row[] {
  const lines = text.replace(/\r/g, '').split('\n').filter(l => l.trim());
  if (!lines.length) return [];
  const sep = lines[0].includes('\t') ? '\t' : ',';
  const head = lines[0].split(sep).map(h => h.trim().toLowerCase());
  const hasHead = head.includes('sku');
  const col = (names: string[], fallback: number) => {
    const i = head.findIndex(h => names.includes(h));
    return hasHead ? i : fallback;
  };
  const idx = {
    sku: col(['sku'], 0), store: col(['store'], 1), qty: col(['qty', 'quantity'], 2),
    date: col(['future date', 'date'], 3), note: col(['note', 'notes'], 4),
  };
  return (hasHead ? lines.slice(1) : lines).map(l => {
    const c = l.split(sep).map(v => v.trim());
    const get = (k: Field) => (idx[k] >= 0 ? c[idx[k]] ?? '' : '');
    return { id: newId(), sku: get('sku'), store: get('store'), qty: get('qty'), date: get('date'), note: get('note'), file };
  });
}

function seed(): { doc: Doc; completed: Transfer[] } {
  const t = (sku: string, store: number, qty: number, by: string, ago: number, note = ''): Transfer =>
    ({ id: newId(), sku, store, qty, date: '', note, by, on: short(daysFromNow(-ago)) });
  const pending = [
    t('4810226', 361, 4, 'Paige Bueckers', 6),
    t('6039148', 99, 2, "A'ja Wilson", 3, 'Reset'),
    t('7215510', 12, 3, 'Caitlin Clark', 2),
    t('5127711', 23, 6, 'Napheesa Collier', 1),
    t('8402325', 145, 1, 'Breanna Stewart', 1),
    t('9150041', 377, 2, 'Sabrina Ionescu', 0),
  ];
  const done = (sku: string, store: number, qty: number, by: string, ago: number): Transfer =>
    ({ ...t(sku, store, qty, by, ago + 2), released: short(daysFromNow(-ago)) });
  const completed = [
    done('5127703', 31, 2, 'Aliyah Boston', 3),
    done('4810234', 16, 5, 'Kelsey Plum', 4),
    done('7731864', 58, 1, 'Jackie Young', 5),
    done('6039156', 203, 8, 'Arike Ogunbowale', 7),
  ];
  const sample: [string, string, string, string, string][] = [
    ['4810226', '5', '2', '', ''],
    ['4810226', '16', '2', '', ''],
    ['4810226', '5', '2', '', ''],
    ['5127703', '7', '0', '', ''],
    ['4810226', '361', '1', '', ''],
    ['1', '12', '5', '', ''],
    ['6039148', '99', '2', '', 'Reset'],
    ['7215502', '44', '6', '', ''],
    ['8402317', '600', '3', '', ''],
    ['9150041', '23', '1', iso(daysFromNow(14)), 'Holiday set'],
    ['7731864', '31', '4', iso(daysFromNow(-5)), ''],
    ['5127711', '58', '12', '', ''],
  ];
  const rows = sample.map(([sku, store, qty, date, note]) => ({ id: newId(), sku, store, qty, date, note }));
  return { doc: { rows: withBlank(rows), pending }, completed };
}

// ─── Component ───────────────────────────────────────────────────────────────
type Tab = 'new' | 'pending' | 'completed' | 'release';

export default function MetroSandbox() {
  const [doc, setDoc] = useState<Doc | null>(null);
  const [completed, setCompleted] = useState<Transfer[]>([]);
  const [hist, setHist] = useState<Doc[]>([]);
  const [tab, setTab] = useState<Tab>('new');
  const [filter, setFilter] = useState<'all' | 'ready' | 'errors'>('all');
  const [selected, setSelected] = useState<Set<number>>(new Set());
  const [dupOpen, setDupOpen] = useState(false);
  const [toast, setToast] = useState<{ msg: string; undo: boolean } | null>(null);
  const [onlyMine, setOnlyMine] = useState(false);
  const [day, setDay] = useState('MON');
  const anchor = useRef(0);
  const editing = useRef(false);
  const fileInput = useRef<HTMLInputElement>(null);
  const appRef = useRef<HTMLDivElement>(null);
  const keyHandler = useRef<(e: KeyboardEvent) => void>(() => {});

  // Listen on the document: after a menu closes, focus falls back to <body>.
  useEffect(() => {
    const h = (e: KeyboardEvent) => keyHandler.current(e);
    document.addEventListener('keydown', h);
    return () => document.removeEventListener('keydown', h);
  }, []);

  // Dates depend on the visitor's clock, so seed on the client only.
  useEffect(() => {
    const { doc, completed } = seed();
    setDoc(doc);
    setCompleted(completed);
    const wd = new Date().getDay();
    setDay(DAYS[wd >= 1 && wd <= 5 ? wd - 1 : 0]);
  }, []);

  if (!doc) return <div className={s.app} style={{ minHeight: 520 }} />;

  const today = iso(new Date());
  const checks = checkRows(doc.rows, doc.pending, today);
  const filled = doc.rows.map((r, i) => ({ r, i, c: checks[i] })).filter(x => !isBlank(x.r));
  const ready = filled.filter(x => x.c.ok);
  const errors = filled.filter(x => !x.c.ok);
  const dups = filled.filter(x => x.c.kind);
  const pendDups = dups.filter(x => x.c.kind === 'pend');
  const files = [...new Set(doc.rows.map(r => r.file).filter(Boolean))] as string[];

  const shown = doc.rows
    .map((r, i) => ({ r, i, c: checks[i] }))
    .filter(x => filter === 'all' || (!isBlank(x.r) && (filter === 'ready' ? x.c.ok : !x.c.ok)));

  // Every change goes through here so it can be undone.
  function change(next: Doc, msg?: string) {
    setHist(h => [...h.slice(-49), doc!]);
    setDoc({ ...next, rows: withBlank(next.rows) });
    setToast(msg ? { msg, undo: true } : null);
  }
  function undo() {
    if (!hist.length) return;
    setDoc(hist[hist.length - 1]);
    setHist(h => h.slice(0, -1));
    setSelected(new Set());
    setToast({ msg: 'Undone.', undo: false });
  }

  function editCell(id: number, f: Field, v: string) {
    const rows = doc!.rows.map(r => (r.id === id ? { ...r, [f]: v } : r));
    if (!editing.current) {
      editing.current = true;
      change({ ...doc!, rows });
    } else {
      setDoc({ ...doc!, rows: withBlank(rows) });
    }
  }

  function applyCells(cells: string[][], at: number, col: number) {
    const rows = [...doc!.rows];
    cells.forEach((line, j) => {
      const k = at + j;
      if (!rows[k]) rows[k] = blankRow();
      const r = { ...rows[k] };
      line.forEach((v, n) => { const f = FIELDS[col + n]; if (f) r[f] = v; });
      rows[k] = r;
    });
    change({ ...doc!, rows }, `${cells.length} ${cells.length === 1 ? 'row' : 'rows'} pasted.`);
  }

  function onPaste(e: ClipboardEvent, at: number, col: number) {
    const text = e.clipboardData.getData('text');
    if (!/[\t\n]/.test(text.trim())) return; // single value: let the input handle it
    e.preventDefault();
    applyCells(parseText(text), at, col);
  }

  async function pasteButton() {
    try {
      const text = await navigator.clipboard.readText();
      const cells = parseText(text);
      if (cells.length) applyCells(cells, doc!.rows.length - 1, 0);
    } catch {
      setToast({ msg: 'Clipboard access was blocked. Click a SKU cell and press Ctrl+V instead.', undo: false });
    }
  }

  async function addFiles(e: ChangeEvent<HTMLInputElement>) {
    const list = Array.from(e.target.files ?? []);
    e.target.value = '';
    const added: Row[] = [];
    for (const f of list) added.push(...parseFile(await f.text(), f.name));
    if (!added.length) return;
    const rows = doc!.rows.filter(r => !isBlank(r));
    change({ ...doc!, rows: [...rows, ...added] }, `${added.length} rows added from ${list.length === 1 ? list[0].name : `${list.length} files`}.`);
  }

  function removeFile(name: string) {
    const n = doc!.rows.filter(r => r.file === name).length;
    change({ ...doc!, rows: doc!.rows.filter(r => r.file !== name) }, `${n} rows from ${name} removed.`);
  }

  function deleteRows(ids: Set<number>, msg?: string) {
    if (!ids.size) return;
    change({ ...doc!, rows: doc!.rows.filter(r => !ids.has(r.id)) }, msg ?? `${ids.size} ${ids.size === 1 ? 'row' : 'rows'} deleted.`);
    setSelected(new Set());
  }

  function clickRowNum(e: MouseEvent, pos: number, id: number) {
    const ids = shown.map(x => x.r.id);
    if (e.shiftKey) {
      const [a, b] = [Math.min(anchor.current, pos), Math.max(anchor.current, pos)];
      setSelected(new Set(ids.slice(a, b + 1)));
    } else if (e.ctrlKey || e.metaKey) {
      const next = new Set(selected);
      next.has(id) ? next.delete(id) : next.add(id);
      setSelected(next);
      anchor.current = pos;
    } else {
      setSelected(new Set([id]));
      anchor.current = pos;
    }
  }

  function onKey(e: KeyboardEvent) {
    const t = e.target as Node;
    if (t !== document.body && !appRef.current?.contains(t)) return;
    const inInput = (e.target as HTMLElement).tagName === 'INPUT';
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z' && !e.shiftKey) {
      e.preventDefault();
      undo();
    } else if ((e.key === 'Delete' || e.key === 'Backspace') && !inInput && selected.size) {
      e.preventDefault();
      deleteRows(selected);
    } else if (e.key === 'Escape') {
      setSelected(new Set());
      setDupOpen(false);
    }
  }

  function deleteDupRows() {
    setDupOpen(false);
    deleteRows(new Set(dups.map(x => x.r.id)), `${dups.length} rows deleted from this submission.`);
  }
  function deleteFromPending() {
    setDupOpen(false);
    const ids = new Set(pendDups.map(x => x.c.pendId));
    change({ ...doc!, pending: doc!.pending.filter(t => !ids.has(t.id)) },
      `${ids.size} matching ${ids.size === 1 ? 'transfer' : 'transfers'} deleted from Pending. Your rows will replace them.`);
  }

  function submit() {
    const on = short(new Date());
    const added = ready.map(({ r }) => ({
      id: newId(), sku: r.sku.trim(), store: Number(r.store.trim()), qty: Number(r.qty.trim()),
      date: normDate(r.date) || '', note: r.note.trim(), by: ME, on,
    }));
    const keep = new Set(ready.map(x => x.r.id));
    setDoc({ rows: withBlank(doc!.rows.filter(r => !keep.has(r.id))), pending: [...doc!.pending, ...added] });
    setHist([]);
    setSelected(new Set());
    setFilter('all');
    setToast({ msg: `${added.length} ${added.length === 1 ? 'transfer' : 'transfers'} submitted to Pending.`, undo: false });
  }

  function release() {
    const out = doc!.pending.filter(t => STORES[t.store].day === day && (!t.date || t.date <= today));
    const ids = new Set(out.map(t => t.id));
    const on = short(new Date());
    setDoc({ ...doc!, pending: doc!.pending.filter(t => !ids.has(t.id)) });
    setCompleted(c => [...out.map(t => ({ ...t, released: on })), ...c]);
    setHist([]);
    setToast({ msg: `${out.length} ${out.length === 1 ? 'transfer' : 'transfers'} released to the ERP.`, undo: false });
  }

  function reset() {
    const { doc, completed } = seed();
    setDoc(doc);
    setCompleted(completed);
    setHist([]);
    setSelected(new Set());
    setFilter('all');
    setTab('new');
    setToast(null);
  }

  keyHandler.current = onKey;

  const pendingShown = doc.pending.filter(t => !onlyMine || t.by === ME);
  const releaseRows = doc.pending.filter(t => STORES[t.store].day === day && (!t.date || t.date <= today));
  const releaseStores = [...new Set(releaseRows.map(t => t.store))].sort((a, b) => a - b);

  const transferTable = (list: Transfer[], released: boolean) => (
    <div className={s.scroll}>
      <table className={s.list}>
        <thead>
          <tr>
            <th>SKU</th><th className={s.num}>Store</th><th className={s.num}>Qty</th><th>Future date</th><th>Note</th>
            <th>Submitted by</th><th>Submitted</th>{released && <th>Released</th>}
          </tr>
        </thead>
        <tbody>
          {list.length === 0 && <tr><td colSpan={released ? 8 : 7} className={s.empty}>Nothing here.</td></tr>}
          {list.map(t => (
            <tr key={t.id} className={t.by === ME ? s.mine : undefined}>
              <td>{t.sku}</td><td className={s.num}>{t.store}</td><td className={s.num}>{t.qty}</td><td>{t.date}</td><td>{t.note}</td>
              <td>{t.by}</td><td>{t.on}</td>{released && <td>{t.released}</td>}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );

  return (
    <div className={s.app} ref={appRef}>
      <div className={s.bar}>
        <span className={s.appName}>Metro Transfers</span>
        <span className={s.grow} />
        <span className={s.user}>Signed in as guest</span>
        <button className={s.barBtn} onClick={reset}>Reset demo</button>
      </div>

      <div className={s.tabs} role="tablist">
        {([['new', '+ New Transfers'], ['pending', `Pending (${doc.pending.length})`], ['completed', 'Completed'], ['release', 'Release to ERP']] as [Tab, string][]).map(([k, label]) => (
          <button key={k} role="tab" aria-selected={tab === k} className={tab === k ? s.tabOn : s.tab} onClick={() => { setTab(k); setDupOpen(false); }}>
            {label}
          </button>
        ))}
      </div>

      {tab === 'new' && (
        <div className={s.body}>
          <div className={s.toolbar}>
            <button className={s.btn} onClick={() => fileInput.current?.click()}>Add files…</button>
            <button className={s.btn} onClick={pasteButton}>Paste from clipboard</button>
            <button className={s.btnGhost} onClick={() => change({ ...doc, rows: [] }, 'All rows cleared.')} disabled={!filled.length}>Clear all</button>
            <input ref={fileInput} type="file" accept=".csv,.tsv,.txt" multiple hidden onChange={addFiles} />
          </div>

          {files.length > 0 && (
            <div className={s.files}>
              {files.map(f => (
                <div key={f} className={s.file}>
                  <span className={s.fileName}>{f}</span>
                  <span className={s.pill}>{doc.rows.filter(r => r.file === f).length} rows</span>
                  <button className={s.x} aria-label={`Remove ${f}`} onClick={() => removeFile(f)}>✕</button>
                </div>
              ))}
            </div>
          )}

          <div className={s.summaryRow}>
            <span className={s.summary}>
              {filled.length === 0 ? 'No rows yet.' : (
                <>
                  {filled.length} rows:{' '}
                  <button className={filter === 'ready' ? s.countOn : s.count} onClick={() => setFilter(filter === 'ready' ? 'all' : 'ready')}>{ready.length} ready</button>,{' '}
                  <button className={filter === 'errors' ? s.countOn : s.count} onClick={() => setFilter(filter === 'errors' ? 'all' : 'errors')}>{errors.length} with errors</button>
                  {filter !== 'all' && <button className={s.link} onClick={() => setFilter('all')}>Show all</button>}
                </>
              )}
            </span>
            <span className={s.grow} />
            {selected.size > 0 && <button className={s.btn} onClick={() => deleteRows(selected)}>Delete {selected.size} {selected.size === 1 ? 'row' : 'rows'}</button>}
            <span className={s.rel}>
              <button className={s.btn} disabled={!dups.length} onClick={() => setDupOpen(o => !o)} aria-expanded={dupOpen}>
                Duplicates ({dups.length}) ▾
              </button>
              {dupOpen && (
                <div className={s.menu} role="menu">
                  <button role="menuitem" onClick={deleteDupRows}>
                    <b>Delete {dups.length} {dups.length === 1 ? 'row' : 'rows'} from this submission</b>
                    <small>Rows {dups.map(x => x.i + 1).join(', ')}. Pending is not changed.</small>
                  </button>
                  <button role="menuitem" disabled={!pendDups.length} onClick={deleteFromPending}>
                    <b>Delete {pendDups.length} matching {pendDups.length === 1 ? 'transfer' : 'transfers'} from Pending</b>
                    <small>Your rows then replace them. This applies to everyone&apos;s view of Pending.</small>
                  </button>
                </div>
              )}
            </span>
            <button className={s.primary} disabled={!ready.length} onClick={submit}>
              Submit {ready.length} to Pending
            </button>
          </div>

          <div className={s.scroll}>
            <table className={s.grid}>
              <thead>
                <tr>
                  <th className={s.rn} />
                  <th className={s.in}>SKU</th><th className={s.in}>Store</th><th className={s.in}>Qty</th>
                  <th className={s.in}>Future date</th><th className={s.in}>Note</th>
                  <th className={s.look}>DC</th><th className={s.look}>Merch</th><th className={s.look}>Release day</th>
                  <th className={s.look}>Check</th>
                </tr>
              </thead>
              <tbody>
                {shown.map(({ r, i, c }, pos) => {
                  const st = STORES[Number(r.store.trim())];
                  const merch = SKUS[r.sku.trim()];
                  const cls = [selected.has(r.id) ? s.picked : '', !isBlank(r) && !c.ok ? s.bad : ''].join(' ');
                  return (
                    <tr key={r.id} className={cls}>
                      <td className={s.rn}>
                        <button onClick={e => clickRowNum(e, pos, r.id)} aria-label={`Select row ${i + 1}`}>{i + 1}</button>
                      </td>
                      {FIELDS.map((f, col) => (
                        <td key={f} className={f === 'note' ? s.cellWide : s.cell}>
                          <input
                            value={r[f]}
                            inputMode={f === 'sku' || f === 'store' || f === 'qty' ? 'numeric' : undefined}
                            aria-label={`Row ${i + 1} ${f}`}
                            onFocus={() => { editing.current = false; setSelected(new Set()); }}
                            onChange={e => editCell(r.id, f, e.target.value)}
                            onPaste={e => onPaste(e, i, col)}
                          />
                        </td>
                      ))}
                      <td className={s.lk}>{st?.dc ?? ''}</td>
                      <td className={s.lk}>{merch ?? ''}</td>
                      <td className={s.lk}>{st?.day ?? ''}</td>
                      <td className={c.ok ? s.ok : s.err}>{c.msg}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === 'pending' && (
        <div className={s.body}>
          <div className={s.summaryRow}>
            <span className={s.summary}>{doc.pending.length} transfers waiting for release.</span>
            <span className={s.grow} />
            <label className={s.check}><input type="checkbox" checked={onlyMine} onChange={e => setOnlyMine(e.target.checked)} /> Only mine</label>
          </div>
          {transferTable(pendingShown, false)}
        </div>
      )}

      {tab === 'completed' && (
        <div className={s.body}>
          <div className={s.summaryRow}><span className={s.summary}>Released in the last 30 days.</span></div>
          {transferTable(completed, true)}
        </div>
      )}

      {tab === 'release' && (
        <div className={s.body}>
          <div className={s.summaryRow}>
            <span className={s.summary}>Release day</span>
            {DAYS.map(d => (
              <button key={d} className={d === day ? s.countOn : s.count} onClick={() => setDay(d)}>{d}</button>
            ))}
            <span className={s.grow} />
            <button className={s.primary} disabled={!releaseRows.length} onClick={release}>
              Release {releaseRows.length} to ERP
            </button>
          </div>
          <p className={s.para}>
            {releaseRows.length
              ? `${releaseRows.length} pending ${releaseRows.length === 1 ? 'transfer' : 'transfers'} for ${releaseStores.length === 1 ? 'store' : 'stores'} ${releaseStores.join(', ')}. Transfers with a later future date wait for that date.`
              : `No pending transfers for stores that release on ${day}.`}
          </p>
          {transferTable(releaseRows, false)}
        </div>
      )}

      {toast ? (
        <div className={s.toast}>
          <span>{toast.msg}</span>
          {toast.undo && hist.length > 0 && <button className={s.link} onClick={undo}>Undo</button>}
        </div>
      ) : (
        <div className={s.foot}>Ctrl+V pastes from Excel. Ctrl+Z undoes. Click row numbers to select, then Delete.</div>
      )}
    </div>
  );
}
