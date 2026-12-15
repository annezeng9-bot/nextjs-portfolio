'use client';
import { useState } from 'react';
import { Bar, BarChart, CartesianGrid, LabelList, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import s from './automations.module.css';

// Made-up data in the shape of a replenishment dashboard.
const REGIONS = ['East', 'Central', 'West'] as const;
const WEEKS = Array.from({ length: 10 }, (_, i) => `Wk ${i + 1}`);
const BASE: Record<string, number> = { East: 94.1, Central: 91.6, West: 92.8 };
const VENDORS = ['Harbour Supply', 'Northline Goods', 'Cedar & Co', 'Maple Distribution', 'Bluewater Trading'];

const instock = (r: string, w: number) => +(BASE[r] + Math.sin(w * 0.9 + r.length) * 1.4 + w * 0.15).toFixed(1);
const openUnits = (r: string, v: number) => Math.round(((v * 37 + r.length * 11) % 23 + 4) * 410);
const latePos = (r: string, v: number) => (v * 5 + r.length * 3) % 7;

export default function SampleDashboard() {
  const [region, setRegion] = useState<'All' | (typeof REGIONS)[number]>('All');
  const regs = region === 'All' ? [...REGIONS] : [region];

  const trend = WEEKS.map((week, w) => ({ week, pct: +(regs.reduce((a, r) => a + instock(r, w), 0) / regs.length).toFixed(1) }));
  const vendors = VENDORS.map((name, v) => ({
    name,
    units: regs.reduce((a, r) => a + openUnits(r, v), 0),
    late: regs.reduce((a, r) => a + latePos(r, v), 0),
  })).sort((a, b) => b.units - a.units);

  const latest = trend[trend.length - 1].pct;
  const change = +(latest - trend[trend.length - 2].pct).toFixed(1);
  const totalUnits = vendors.reduce((a, v) => a + v.units, 0);
  const totalLate = vendors.reduce((a, v) => a + v.late, 0);

  return (
    <div className={s.dash}>
      <div className={s.dashHead}>
        <b>Replenishment overview</b>
        <span className={s.grow} />
        <div className={s.slicer} role="group" aria-label="Region">
          {(['All', ...REGIONS] as const).map((r) => (
            <button key={r} className={r === region ? s.on : undefined} onClick={() => setRegion(r)}>{r}</button>
          ))}
        </div>
      </div>

      <div className={s.kpis}>
        <div><span>In-stock rate</span><b>{latest}%</b><small className={change >= 0 ? s.up : s.down}>{change >= 0 ? '▲' : '▼'} {Math.abs(change)} pts vs last week</small></div>
        <div><span>Open PO units</span><b>{totalUnits.toLocaleString()}</b><small>across {VENDORS.length} vendors</small></div>
        <div><span>Late POs</span><b>{totalLate}</b><small>past expected arrival</small></div>
      </div>

      <div className={s.dashGrid}>
        <figure className={s.fig}>
          <figcaption>In-stock rate by week</figcaption>
          <ResponsiveContainer width="100%" height={220}>
            <LineChart data={trend} margin={{ top: 8, right: 8, bottom: 0, left: -18 }}>
              <CartesianGrid vertical={false} stroke="#ebebeb" />
              <XAxis dataKey="week" tick={{ fontSize: 11, fill: '#888' }} tickLine={false} axisLine={{ stroke: '#d8d8d8' }} interval={1} />
              <YAxis domain={[88, 98]} ticks={[88, 90, 92, 94, 96, 98]} tick={{ fontSize: 11, fill: '#888' }} tickLine={false} axisLine={false} unit="%" />
              <Tooltip formatter={(v) => [`${v}%`, 'In stock']} contentStyle={{ fontSize: 12 }} />
              <Line dataKey="pct" stroke="#1d6fa4" strokeWidth={2} dot={{ r: 2.5 }} />
            </LineChart>
          </ResponsiveContainer>
        </figure>
        <figure className={s.fig}>
          <figcaption>Open PO units by vendor</figcaption>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={vendors} layout="vertical" margin={{ top: 4, right: 48, bottom: 0, left: 0 }}>
              <XAxis type="number" hide />
              <YAxis type="category" dataKey="name" width={124} tick={{ fontSize: 11, fill: '#555' }} tickLine={false} axisLine={false} />
              <Tooltip formatter={(v) => [Number(v).toLocaleString(), 'Open units']} contentStyle={{ fontSize: 12 }} cursor={{ fill: 'rgba(0,0,0,0.04)' }} />
              <Bar dataKey="units" fill="#1d6fa4" barSize={14} radius={[0, 2, 2, 0]}>
                <LabelList dataKey="units" position="right" formatter={(v) => Number(v).toLocaleString()} style={{ fontSize: 11, fill: '#111' }} />
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </figure>
      </div>
    </div>
  );
}
