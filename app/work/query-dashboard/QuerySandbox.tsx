'use client';
import { useEffect, useRef, useState } from 'react';
import s from './query.module.css';

// ─── Made-up data ────────────────────────────────────────────────────────────
type Val = string | number;
type Rec = Record<string, Val>;
type Col = { key: string; label: string; num?: boolean; money?: boolean; title?: string };

const VENDORS: Record<number, string> = {
  20114: 'Northwind Supply', 20237: 'Harbour Office Co.', 20352: 'Lakeshore Tech',
  20418: 'Maple Paper Mills', 20561: 'Summit Furniture',
};
// sku, description, dept, vendor, price
const ITEMS: [number, string, string, number, number][] = [
  [4410215, 'USB-C 30W charger, white', 'Tech', 20352, 29.99],
  [4410223, 'USB-C to Lightning cable, 2 m', 'Tech', 20352, 24.99],
  [4410231, 'Wireless mouse, grey', 'Tech', 20352, 34.99],
  [4410249, 'Power bank 20,000 mAh', 'Tech', 20352, 59.99],
  [4410257, 'Noise-cancelling headphones', 'Tech', 20114, 149.99],
  [4410265, 'Webcam 1080p', 'Tech', 20114, 79.99],
  [5520116, 'Black ink cartridge, high yield', 'Ink & Toner', 20114, 44.99],
  [5520124, 'Colour ink 3-pack', 'Ink & Toner', 20114, 54.99],
  [5520132, 'Laser toner, black', 'Ink & Toner', 20114, 119.99],
  [6630217, 'Copy paper, 8.5 x 11, 500 sheets', 'Paper', 20418, 9.99],
  [6630225, 'Copy paper, case of 10 reams', 'Paper', 20418, 79.99],
  [6630233, 'Cardstock, white, 250 sheets', 'Paper', 20418, 21.99],
  [6630241, 'Sticky notes, 12 pads', 'Paper', 20418, 12.49],
  [7740318, 'Mesh task chair, black', 'Furniture', 20561, 249.99],
  [7740326, 'Sit-stand desk, 48 in', 'Furniture', 20561, 499.99],
  [7740334, 'Monitor arm, single', 'Furniture', 20561, 89.99],
  [8850419, 'Gel pens, 12 pack', 'Supplies', 20237, 14.99],
  [8850427, 'Highlighters, 6 assorted', 'Supplies', 20237, 7.99],
  [8850435, 'Stapler, full strip', 'Supplies', 20237, 18.99],
  [8850443, 'Binder, 2 in, black', 'Supplies', 20237, 8.49],
  [8850451, 'Shipping boxes, 25 pack', 'Supplies', 20237, 32.99],
  [8850469, 'Packing tape, 6 rolls', 'Supplies', 20237, 19.99],
];
const STORES = [3, 8, 14, 21, 27, 35, 42, 48, 56, 63, 71, 77, 84, 90, 102, 118, 126, 133, 147, 152];
const CHANNELS = ['Retail', 'Delivery', 'Business'];
const PO_TYPES = ['Regular', 'Promo', 'Seasonal', 'Direct'];
const STATUSES = ['Open', 'Received', 'Canceled'];

function iso(d: Date) {
  const p = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}
function daysAgo(n: number) { const d = new Date(); d.setDate(d.getDate() - n); return d; }
function mmmd(d: Date) { return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }); }

type DB = { pos: Rec[]; inv: Rec[]; sales: Rec[]; weeks: { label: string; start: string }[] };

function buildData(): DB {
  let seed = 7;
  const r = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
  const pick = <T,>(a: T[]) => a[Math.floor(r() * a.length)];

  const pos: Rec[] = [];
  for (let i = 0; i < 420; i++) {
    const [sku, desc, , vendor] = pick(ITEMS);
    const age = Math.floor(r() * 120);
    const x = r();
    const status = age > 30 ? (x < 0.8 ? 'Received' : x < 0.85 ? 'Canceled' : 'Open') : (x < 0.7 ? 'Open' : x < 0.95 ? 'Received' : 'Canceled');
    const qty = 1 + Math.floor(r() * 24) * (r() < 0.2 ? 4 : 1);
    const c = r();
    pos.push({
      po_no: 37210000 + i * 7, status, sku, desc, store: pick(STORES),
      channel: c < 0.7 ? 'Retail' : c < 0.9 ? 'Delivery' : 'Business',
      type: pick(PO_TYPES), vendor_no: vendor, vendor: VENDORS[vendor], released: iso(daysAgo(age)),
      ordered: qty, received: status === 'Received' ? qty : 0,
    });
  }

  const inv: Rec[] = [];
  for (const [sku, desc, dept] of ITEMS) {
    for (const store of STORES) {
      const onHand = r() < 0.18 ? 0 : Math.floor(r() * 40);
      const onOrder = pos.filter(p => p.sku === sku && p.store === store && p.status === 'Open').reduce((a, p) => a + (p.ordered as number), 0);
      inv.push({ sku, desc, dept, store, on_hand: onHand, on_order: onOrder, min: 2 + Math.floor(r() * 6), in_stock: onHand > 0 ? 'Y' : 'N' });
    }
  }

  // Fiscal weeks: the last 8 complete Sunday-to-Saturday weeks.
  const lastSun = daysAgo(new Date().getDay() + 7);
  const fyStart = new Date(lastSun.getFullYear() - (lastSun.getMonth() < 1 ? 1 : 0), 1, 1);
  const weeks = Array.from({ length: 8 }, (_, k) => {
    const d = new Date(lastSun); d.setDate(d.getDate() - 7 * (7 - k));
    const w = Math.floor((d.getTime() - fyStart.getTime()) / (7 * 864e5)) + 1;
    return { label: `W${w}`, start: iso(d) };
  });
  const sales: Rec[] = [];
  for (const [sku, desc, , , price] of ITEMS) {
    for (const store of STORES) {
      for (const w of weeks) {
        if (r() < 0.45) continue;
        const units = 1 + Math.floor(r() * r() * 9);
        sales.push({ week: w.label, week_start: w.start, sku, desc, store, units, sales: Math.round(units * price * 100) / 100 });
      }
    }
  }
  return { pos, inv, sales, weeks };
}

// ─── Modules ─────────────────────────────────────────────────────────────────
type Mod = 'po' | 'inv' | 'sales';
const TITLES: Record<Mod, string> = { po: 'Purchase Orders', inv: 'Inventory', sales: 'Sales' };
const MENU: [string, Mod][] = [['Orders & transfers', 'po'], ['Product & inventory', 'inv'], ['Sales & replenishment', 'sales']];

const LINE_COLS: Record<Mod, Col[]> = {
  po: [
    { key: 'po_no', label: 'PO #' }, { key: 'status', label: 'Status' }, { key: 'sku', label: 'SKU' },
    { key: 'desc', label: 'Description' }, { key: 'store', label: 'Store', num: true }, { key: 'channel', label: 'Channel' },
    { key: 'type', label: 'PO type' }, { key: 'vendor_no', label: 'Vendor #' }, { key: 'vendor', label: 'Vendor' },
    { key: 'released', label: 'Released' }, { key: 'ordered', label: 'Ordered', num: true }, { key: 'received', label: 'Received', num: true },
  ],
  inv: [
    { key: 'sku', label: 'SKU' }, { key: 'desc', label: 'Description' }, { key: 'dept', label: 'Dept' },
    { key: 'store', label: 'Store', num: true }, { key: 'on_hand', label: 'On hand', num: true },
    { key: 'on_order', label: 'On order', num: true }, { key: 'min', label: 'Min', num: true }, { key: 'in_stock', label: 'In stock' },
  ],
  sales: [
    { key: 'week', label: 'Week' }, { key: 'week_start', label: 'Week of' }, { key: 'sku', label: 'SKU' },
    { key: 'desc', label: 'Description' }, { key: 'store', label: 'Store', num: true },
    { key: 'units', label: 'Units', num: true }, { key: 'sales', label: 'Sales', num: true, money: true },
  ],
};

function summarize(mod: Mod, rows: Rec[], db: DB, nWeeks: number): { cols: Col[]; rows: Rec[] } {
  const by = new Map<Val, Rec[]>();
  rows.forEach(r => by.set(r.sku, [...(by.get(r.sku) ?? []), r]));
  const sum = (rs: Rec[], k: string) => rs.reduce((a, r) => a + (r[k] as number), 0);
  const base = (sku: Val, rs: Rec[]): Rec => ({ sku, desc: rs[0].desc });
  if (mod === 'po') {
    return {
      cols: [{ key: 'sku', label: 'SKU' }, { key: 'desc', label: 'Description' }, { key: 'pos', label: 'POs', num: true },
        { key: 'stores', label: 'Stores', num: true }, { key: 'ordered', label: 'Ordered', num: true }, { key: 'received', label: 'Received', num: true }],
      rows: [...by].map(([sku, rs]) => ({ ...base(sku, rs), pos: rs.length, stores: new Set(rs.map(r => r.store)).size, ordered: sum(rs, 'ordered'), received: sum(rs, 'received') })),
    };
  }
  if (mod === 'inv') {
    return {
      cols: [{ key: 'sku', label: 'SKU' }, { key: 'desc', label: 'Description' }, { key: 'stores', label: 'Stores', num: true },
        { key: 'on_hand', label: 'On hand', num: true }, { key: 'on_order', label: 'On order', num: true }, { key: 'instock', label: 'In-stock %', num: true }],
      rows: [...by].map(([sku, rs]) => ({ ...base(sku, rs), stores: rs.length, on_hand: sum(rs, 'on_hand'), on_order: sum(rs, 'on_order'),
        instock: `${Math.round((100 * rs.filter(r => r.in_stock === 'Y').length) / rs.length)}%` })),
    };
  }
  const weeks = db.weeks.slice(-nWeeks); // every week in the range, including weeks with no sales
  return {
    cols: [{ key: 'sku', label: 'SKU' }, { key: 'desc', label: 'Description' }, { key: 'units', label: 'Units', num: true },
      ...weeks.map(w => ({ key: w.label, label: w.label, num: true, title: `Week of ${mmmd(new Date(w.start + 'T00:00'))}` })),
      { key: 'sales', label: 'Sales', num: true, money: true }],
    rows: [...by].map(([sku, rs]) => {
      const rec: Rec = { ...base(sku, rs), units: sum(rs, 'units'), sales: Math.round(sum(rs, 'sales') * 100) / 100 };
      weeks.forEach(w => { rec[w.label] = sum(rs.filter(r => r.week === w.label), 'units'); });
      return rec;
    }),
  };
}

const list = (v: string) => v.split(/[\s,]+/).filter(Boolean);
const fmt = (v: Val, c: Col) =>
  c.money ? `$${(v as number).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
    : typeof v === 'number' && c.num ? v.toLocaleString('en-US') : String(v);

type Status = { kind: 'ready' | 'running' | 'ok' | 'empty' | 'invalid' | 'stopped'; text: string };
type Result = { mod: Mod; rows: Rec[]; ms: number; weeks: number };

// ─── Component ───────────────────────────────────────────────────────────────
export default function QuerySandbox() {
  const [db, setDb] = useState<DB | null>(null);
  const [mod, setMod] = useState<Mod>('po');
  const [menu, setMenu] = useState(false);
  const [sku, setSku] = useState('');
  const [store, setStore] = useState('');
  const [vendor, setVendor] = useState('');
  const [dept, setDept] = useState('');
  const [channels, setChannels] = useState<Set<string>>(new Set(CHANNELS));
  const [statuses, setStatuses] = useState<Set<string>>(new Set(['Open']));
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [weeks, setWeeks] = useState(4);
  const [bad, setBad] = useState<Set<string>>(new Set());
  const [status, setStatus] = useState<Status>({ kind: 'ready', text: 'Ready' });
  const [result, setResult] = useState<Result | null>(null);
  const [view, setView] = useState<'lines' | 'summary'>('lines');
  const [chips, setChips] = useState<{ key: string; label: string; value: Val }[]>([]);
  const [sort, setSort] = useState<{ key: string; dir: 1 | -1 } | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const runRef = useRef<() => void>(() => {});
  const stopRef = useRef<() => void>(() => {});

  useEffect(() => {
    setDb(buildData());
    setFrom(iso(daysAgo(30)));
    setTo(iso(new Date()));
    const h = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') { e.preventDefault(); runRef.current(); }
      else if (e.key === 'Escape') stopRef.current();
    };
    document.addEventListener('keydown', h);
    return () => { document.removeEventListener('keydown', h); if (timer.current) clearTimeout(timer.current); };
  }, []);

  if (!db) return <div className={s.app} style={{ minHeight: 560 }} />;

  function clearBad(k: string) { if (bad.has(k)) { const n = new Set(bad); n.delete(k); setBad(n); } }

  function switchTo(m: Mod) {
    setMenu(false);
    if (m === mod) return;
    stop(true);
    setMod(m);
    setResult(null);
    setChips([]);
    setSort(null);
    setView('lines');
    setBad(new Set());
    setStatus({ kind: 'ready', text: 'Ready' });
  }

  function run() {
    if (status.kind === 'running') return;
    const need = new Set<string>();
    if (mod === 'po') {
      if (!sku.trim() && !store.trim() && !vendor.trim()) ['sku', 'store', 'vendor'].forEach(k => need.add(k));
      if (!from && !to) ['from', 'to'].forEach(k => need.add(k));
    } else if (!sku.trim() && !store.trim()) ['sku', 'store'].forEach(k => need.add(k));
    if (need.size) {
      setBad(need);
      setStatus({ kind: 'invalid', text: mod === 'po' && (need.has('from') && need.size === 2) ? 'Add a Released date' : 'Add at least one filter' });
      return;
    }
    setBad(new Set());
    setStatus({ kind: 'running', text: 'Running' });
    const t0 = performance.now();
    const m = mod;
    timer.current = setTimeout(() => {
      const skus = list(sku), stores = list(store), vendors = list(vendor);
      const has = (l: string[], v: Val) => !l.length || l.includes(String(v));
      let rows: Rec[];
      if (m === 'po') {
        rows = db!.pos.filter(p => statuses.has(p.status as string) && channels.has(p.channel as string) && has(skus, p.sku)
          && has(stores, p.store) && has(vendors, p.vendor_no) && (!from || p.released >= from) && (!to || p.released <= to));
      } else if (m === 'inv') {
        rows = db!.inv.filter(p => has(skus, p.sku) && has(stores, p.store) && (!dept || p.dept === dept));
      } else {
        const wk = new Set(db!.weeks.slice(-weeks).map(w => w.label));
        rows = db!.sales.filter(p => wk.has(p.week as string) && has(skus, p.sku) && has(stores, p.store));
      }
      const ms = performance.now() - t0;
      setResult({ mod: m, rows, ms, weeks });
      setChips([]);
      setSort(null);
      if (!rows.length) setView('lines');
      setStatus(rows.length
        ? { kind: 'ok', text: `${rows.length.toLocaleString()} rows · ${(ms / 1000).toFixed(1)}s` }
        : { kind: 'empty', text: 'No rows · check your filters' });
      timer.current = null;
    }, 500 + Math.random() * 1100);
  }
  runRef.current = run;
  stopRef.current = () => stop();

  function stop(silent = false) {
    if (!timer.current) return;
    clearTimeout(timer.current);
    timer.current = null;
    if (!silent) setStatus({ kind: 'stopped', text: 'Stopped' });
  }

  function reset() {
    stop(true);
    setSku(''); setStore(''); setVendor(''); setDept('');
    setChannels(new Set(CHANNELS)); setStatuses(new Set(['Open']));
    setFrom(iso(daysAgo(30))); setTo(iso(new Date())); setWeeks(4);
    setBad(new Set()); setResult(null); setChips([]); setSort(null); setView('lines');
    setStatus({ kind: 'ready', text: 'Ready' });
  }

  function quick(days: number) { setFrom(iso(daysAgo(days))); setTo(iso(new Date())); clearBad('from'); clearBad('to'); }
  function toggle(set: Set<string>, v: string, fn: (s: Set<string>) => void) {
    const n = new Set(set); n.has(v) ? n.delete(v) : n.add(v);
    if (n.size) fn(n);
  }

  // Results after double-click filters, then the current view and sort.
  const lines = result ? result.rows.filter(r => chips.every(c => r[c.key] === c.value)) : [];
  const shown = result && lines.length
    ? (view === 'summary' ? summarize(result.mod, lines, db, result.weeks) : { cols: LINE_COLS[result.mod], rows: lines })
    : null;
  const rows = shown && sort
    ? [...shown.rows].sort((a, b) => {
        const x = a[sort.key], y = b[sort.key];
        const n = parseFloat(String(x)), m = parseFloat(String(y));
        return (isNaN(n) || isNaN(m) ? String(x).localeCompare(String(y)) : n - m) * sort.dir;
      })
    : shown?.rows ?? [];
  const LIMIT = 500;

  const totals = (() => {
    if (!result || !lines.length) return null;
    const sum = (k: string) => lines.reduce((a, r) => a + (r[k] as number), 0);
    if (result.mod === 'po') return [['POs', new Set(lines.map(r => r.po_no)).size.toLocaleString()], ['Ordered', sum('ordered').toLocaleString()]];
    if (result.mod === 'inv') return [['On hand', sum('on_hand').toLocaleString()], ['On order', sum('on_order').toLocaleString()]];
    return [['Units', sum('units').toLocaleString()], ['Sales', `$${Math.round(sum('sales')).toLocaleString()}`]];
  })();

  function addChip(c: Col, v: Val) {
    if (view !== 'lines' || chips.some(x => x.key === c.key)) return;
    setChips([...chips, { key: c.key, label: c.label, value: v }]);
  }

  function exportCsv() {
    if (!shown) return;
    const esc = (v: Val) => /[",\n]/.test(String(v)) ? `"${String(v).replace(/"/g, '""')}"` : String(v);
    const csv = [shown.cols.map(c => esc(c.label)).join(','), ...rows.map(r => shown.cols.map(c => esc(r[c.key] ?? '')).join(','))].join('\n');
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv' }));
    a.download = `${TITLES[result!.mod].toLowerCase().replace(/ /g, '_')}_${view}.csv`;
    a.click();
    URL.revokeObjectURL(a.href);
  }

  const field = (k: string, label: string, value: string, set: (v: string) => void, ph: string) => (
    <label className={s.row}>
      <span className={s.k}>{label}</span>
      <input className={bad.has(k) ? s.inWarn : s.in} value={value} placeholder={ph}
        onChange={e => { set(e.target.value); clearBad(k); }} />
    </label>
  );

  return (
    <div className={s.app}>
      <div className={s.hdr}>
        <span className={s.title}>{TITLES[mod]}</span>
        {mod === 'po' && STATUSES.map(st => (
          <button key={st} className={statuses.has(st) ? s.tile : s.tileOff} onClick={() => toggle(statuses, st, setStatuses)} aria-pressed={statuses.has(st)}>
            <span className={s.bx} />{st}
          </button>
        ))}
        <span className={s.grow} />
        <span className={s.rel}>
          <button className={s.sw} onClick={() => setMenu(m => !m)} aria-expanded={menu}>Switch query ▾</button>
          {menu && (
            <div className={s.menu} role="menu">
              {MENU.map(([group, m]) => (
                <div key={m}>
                  <div className={s.menuH}>{group}</div>
                  <button role="menuitem" className={m === mod ? s.menuOn : undefined} onClick={() => switchTo(m)}>{TITLES[m]}</button>
                </div>
              ))}
              <div className={s.menuNote}>10 more queries in the real app</div>
            </div>
          )}
        </span>
      </div>

      <div className={s.form}>
        <div className={s.col}>
          {field('sku', 'SKU', sku, setSku, 'e.g. 4410215, 6630217')}
          {field('store', 'Store #', store, setStore, 'e.g. 14, 90')}
          {mod === 'po' && field('vendor', 'Vendor #', vendor, setVendor, 'e.g. 20352')}
          {mod === 'inv' && (
            <label className={s.row}>
              <span className={s.k}>Dept</span>
              <select className={s.in} value={dept} onChange={e => setDept(e.target.value)}>
                <option value="">All departments</option>
                {[...new Set(ITEMS.map(i => i[2]))].map(d => <option key={d}>{d}</option>)}
              </select>
            </label>
          )}
        </div>
        <div className={s.col}>
          {mod === 'po' && (
            <>
              <div className={s.row}>
                <span className={s.k}>Channel</span>
                {CHANNELS.map(c => (
                  <button key={c} className={channels.has(c) ? s.pillOn : s.pill} onClick={() => toggle(channels, c, setChannels)} aria-pressed={channels.has(c)}>{c}</button>
                ))}
              </div>
              <div className={s.row}>
                <span className={s.k}>Released</span>
                <input type="date" className={bad.has('from') ? s.deWarn : s.de} value={from} onChange={e => { setFrom(e.target.value); clearBad('from'); clearBad('to'); }} aria-label="Released from" />
                <span className={s.to}>to</span>
                <input type="date" className={bad.has('to') ? s.deWarn : s.de} value={to} onChange={e => { setTo(e.target.value); clearBad('from'); clearBad('to'); }} aria-label="Released to" />
              </div>
              <div className={s.row}>
                <span className={s.k} />
                {[[7, '7 days'], [30, '30 days'], [90, '90 days']].map(([d, l]) => (
                  <button key={d} className={s.qr} onClick={() => quick(d as number)}>Last {l}</button>
                ))}
              </div>
            </>
          )}
          {mod === 'sales' && (
            <div className={s.row}>
              <span className={s.k}>Fiscal weeks</span>
              {[4, 8].map(n => (
                <button key={n} className={weeks === n ? s.pillOn : s.pill} onClick={() => setWeeks(n)}>Last {n}</button>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className={s.actions}>
        {status.kind === 'running'
          ? <button className={s.runStop} onClick={() => stop()}>Stop <em>Esc</em></button>
          : <button className={s.run} onClick={run}>Run query <em>Ctrl+Enter</em></button>}
        <button className={s.ob} onClick={reset}>Reset</button>
        <span className={s.grow} />
        <span className={`${s.chip} ${s['c_' + status.kind]}`}>● {status.text}</span>
        <button className={s.exp} disabled={!shown} onClick={exportCsv}>Export</button>
      </div>

      <div className={s.rb}>
        <span className={shown ? s.lseg : s.lsegOff} title={shown ? undefined : 'Run a query first'}>
          {(['lines', 'summary'] as const).map(v => (
            <button key={v} disabled={!shown} className={view === v ? s.lsegOn : undefined} onClick={() => { setView(v); setSort(null); }}>
              {v === 'lines' ? 'Lines' : 'Summary'}
            </button>
          ))}
        </span>
        {chips.map(c => (
          <span key={c.key} className={s.fchip}>{c.label} {String(c.value)}
            <button aria-label={`Remove ${c.label} filter`} onClick={() => setChips(chips.filter(x => x.key !== c.key))}>×</button>
          </span>
        ))}
        <span className={s.grow} />
        {totals && <span className={s.totals}><b>TOTAL</b>{totals.map(([k, v]) => <span key={k}>{k} <b>{v}</b></span>)}</span>}
      </div>

      <div className={s.results}>
        {shown ? (
          <div className={s.scroll}>
            <table className={s.tbl}>
              <thead>
                <tr>
                  {shown.cols.map(c => (
                    <th key={c.key} className={c.num ? s.r : undefined} title={c.title}
                      onClick={() => setSort(sort?.key === c.key ? { key: c.key, dir: sort.dir === 1 ? -1 : 1 } : { key: c.key, dir: c.num ? -1 : 1 })}>
                      {c.label}{sort?.key === c.key ? (sort.dir === 1 ? ' ▲' : ' ▼') : ''}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {rows.slice(0, LIMIT).map((r, i) => (
                  <tr key={i}>
                    {shown.cols.map(c => (
                      <td key={c.key} className={c.num ? s.r : undefined} onDoubleClick={() => addChip(c, r[c.key])}>{fmt(r[c.key] ?? '', c)}</td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
            {rows.length > LIMIT && <p className={s.more}>First {LIMIT} of {rows.length.toLocaleString()} rows shown. Export has all of them.</p>}
          </div>
        ) : (
          <div className={s.ctr}>
            {status.kind === 'running' ? (
              <><span className={s.spin} /><b>Running {TITLES[mod]}</b></>
            ) : status.kind === 'empty' ? (
              <><b>No rows matched your filters</b><span>Try a wider date range or fewer filters.</span></>
            ) : (
              <><b>{mod === 'po' ? 'Set at least one filter and a date, then Run' : 'Set a SKU or store, then Run'}</b><span>Or press <kbd>Ctrl</kbd> + <kbd>Enter</kbd>.</span></>
            )}
          </div>
        )}
      </div>
      <div className={s.foot}>Double-click a cell in Lines to filter by it. Click a heading to sort.</div>
    </div>
  );
}
