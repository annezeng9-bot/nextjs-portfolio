'use client';
import { Area, AreaChart, Bar, BarChart, CartesianGrid, LabelList, Line, ComposedChart, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import s from './query.module.css';

// Aggregates from the real usage log, June 8 to October 9, 2026. No per-person data.
// [week, active users, queries, people who had used it by the end of that week]
const WEEKS: [string, number, number, number][] = [
  ['Jun 8', 3, 25, 3], ['Jun 15', 3, 115, 3], ['Jun 22', 3, 77, 3], ['Jun 29', 3, 59, 3], ['Jul 6', 2, 18, 3], ['Jul 13', 3, 45, 3],
  ['Jul 20', 4, 61, 4], ['Jul 27', 4, 120, 4], ['Aug 3', 15, 161, 16], ['Aug 10', 21, 450, 22], ['Aug 17', 19, 608, 24], ['Aug 24', 21, 541, 24],
  ['Aug 31', 24, 698, 25], ['Sep 7', 19, 385, 26], ['Sep 14', 21, 547, 27], ['Sep 21', 20, 735, 27], ['Sep 28', 27, 637, 29], ['Oct 5', 26, 790, 29],
];
const MODULES: [string, number][] = [
  ['Open POs', 1052], ['Inventory', 841], ['Sales', 691], ['Replenishment', 667],
  ['SKU Lookup', 645], ['Received POs', 422], ['PO List Lookup', 407], ['Product master', 345],
  ['Store Inventory Pivot', 184], ['Open Transfers', 158], ['Reference PO', 71], ['Received Transfers', 55],
];
const GROUPS = [
  { g: 'Power users, batch (6)', share: 42 }, { g: 'Power users, lookups (4)', share: 27 },
  { g: 'Regulars (12)', share: 28 }, { g: 'Occasional (7)', share: 3 },
];
const HOURS = [[4, 6], [5, 25], [6, 17], [7, 121], [8, 352], [9, 826], [10, 685], [11, 727], [12, 464], [13, 614], [14, 676], [15, 644], [16, 446], [17, 216], [18, 95], [19, 46], [20, 37], [21, 36], [22, 24], [23, 15]]
  .map(([h, q]) => ({ h: h === 12 ? '12p' : h > 12 ? `${h - 12}p` : `${h}a`, q }));
const DAYS = [['Sun', 56], ['Mon', 1141], ['Tue', 1247], ['Wed', 1382], ['Thu', 1298], ['Fri', 880], ['Sat', 68]].map(([d, q]) => ({ d, q }));

const INK = '#111111';
const MUTED = '#888888';
const BLUE = '#1d6fa4';
const axis = { fontSize: 11, fill: MUTED };
const tip = { contentStyle: { fontSize: 12, border: '0.5px solid #d8d8d8', borderRadius: 4 }, cursor: { fill: 'rgba(0,0,0,0.04)' } };

export default function UsageCharts() {
  const weeks = WEEKS.map(([week, users, queries, total]) => ({ week, users, queries, total }));
  const mods = MODULES.map(([name, runs]) => ({ name, runs }));

  return (
    <div className={s.charts}>
      <div className={s.stats}>
        <div><b>29</b><span>people using it</span></div>
        <div><b>6,072</b><span>queries in four months</span></div>
        <div><b>19–27</b><span>active users every week since launch</span></div>
        <div><b>0</b><span>query errors</span></div>
      </div>

      <figure className={s.fig}>
        <figcaption>Weekly queries (bars) and active users (line)</figcaption>
        <ResponsiveContainer width="100%" height={240}>
          <ComposedChart data={weeks} margin={{ top: 16, right: 4, bottom: 0, left: -18 }}>
            <CartesianGrid vertical={false} stroke="#ebebeb" />
            <XAxis dataKey="week" tick={axis} tickLine={false} axisLine={{ stroke: '#d8d8d8' }} interval={2} />
            <YAxis yAxisId="q" tick={axis} tickLine={false} axisLine={false} />
            <YAxis yAxisId="u" orientation="right" tick={axis} tickLine={false} axisLine={false} width={28} />
            <Tooltip {...tip} />
            <ReferenceLine yAxisId="q" x="Aug 3" stroke={MUTED} strokeDasharray="3 3" label={{ value: 'Launch', position: 'top', fontSize: 11, fill: MUTED }} />
            <Bar yAxisId="q" dataKey="queries" name="Queries" fill="#a9c9ea" radius={[2, 2, 0, 0]} />
            <Line yAxisId="u" dataKey="users" name="Active users" stroke={INK} strokeWidth={1.5} dot={false} />
          </ComposedChart>
        </ResponsiveContainer>
      </figure>

      <div className={s.chartGrid}>
        <figure className={s.fig}>
          <figcaption>People who have used it</figcaption>
          <ResponsiveContainer width="100%" height={220}>
            <AreaChart data={weeks} margin={{ top: 16, right: 4, bottom: 0, left: -18 }}>
              <CartesianGrid vertical={false} stroke="#ebebeb" />
              <XAxis dataKey="week" tick={axis} tickLine={false} axisLine={{ stroke: '#d8d8d8' }} interval={3} />
              <YAxis tick={axis} tickLine={false} axisLine={false} domain={[0, 30]} ticks={[0, 10, 20, 30]} />
              <Tooltip {...tip} />
              <ReferenceLine x="Aug 3" stroke={MUTED} strokeDasharray="3 3" label={{ value: 'Launch', position: 'top', fontSize: 11, fill: MUTED }} />
              <Area type="stepAfter" dataKey="total" name="People" stroke={BLUE} fill="#dcebf6" strokeWidth={1.5} />
            </AreaChart>
          </ResponsiveContainer>
        </figure>

        <figure className={s.fig}>
          <figcaption>Share of queries by type of user</figcaption>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={GROUPS} layout="vertical" margin={{ top: 4, right: 40, bottom: 0, left: 0 }}>
              <XAxis type="number" hide domain={[0, 50]} />
              <YAxis type="category" dataKey="g" tick={{ ...axis, fill: '#555555' }} tickLine={false} axisLine={false} width={150} />
              <Tooltip {...tip} formatter={(v) => [`${v}%`, 'Share of queries']} />
              <Bar dataKey="share" fill={BLUE} radius={[0, 2, 2, 0]} barSize={14}>
                <LabelList dataKey="share" position="right" formatter={(v) => `${v}%`} style={{ fontSize: 11, fill: INK }} />
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </figure>
      </div>

      <div className={s.chartGrid}>
        <figure className={s.fig}>
          <figcaption>Queries by hour of day</figcaption>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={HOURS} margin={{ top: 8, right: 4, bottom: 0, left: -18 }}>
              <CartesianGrid vertical={false} stroke="#ebebeb" />
              <XAxis dataKey="h" tick={axis} tickLine={false} axisLine={{ stroke: '#d8d8d8' }} interval={1} />
              <YAxis tick={axis} tickLine={false} axisLine={false} />
              <Tooltip {...tip} />
              <Bar dataKey="q" name="Queries" fill="#a9c9ea" radius={[2, 2, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </figure>

        <figure className={s.fig}>
          <figcaption>Queries by weekday</figcaption>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={DAYS} margin={{ top: 8, right: 4, bottom: 0, left: -18 }}>
              <CartesianGrid vertical={false} stroke="#ebebeb" />
              <XAxis dataKey="d" tick={axis} tickLine={false} axisLine={{ stroke: '#d8d8d8' }} />
              <YAxis tick={axis} tickLine={false} axisLine={false} />
              <Tooltip {...tip} />
              <Bar dataKey="q" name="Queries" fill="#a9c9ea" radius={[2, 2, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </figure>
      </div>

      <figure className={s.fig}>
        <figcaption>Queries by module</figcaption>
        <ResponsiveContainer width="100%" height={340}>
          <BarChart data={mods} layout="vertical" margin={{ top: 4, right: 40, bottom: 0, left: 0 }}>
            <XAxis type="number" hide />
            <YAxis type="category" dataKey="name" tick={{ ...axis, fill: '#555555' }} tickLine={false} axisLine={false} width={160} />
            <Tooltip {...tip} formatter={(v) => [Number(v).toLocaleString(), 'Queries']} />
            <Bar dataKey="runs" fill={BLUE} radius={[0, 2, 2, 0]} barSize={14}>
              <LabelList dataKey="runs" position="right" formatter={(v) => Number(v).toLocaleString()} style={{ fontSize: 11, fill: INK }} />
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </figure>
    </div>
  );
}
