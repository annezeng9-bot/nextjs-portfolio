// Hevy CSV export -> workouts.json for the workout page.
// Update: replace workouts.csv with a fresh Hevy export, then `node app/data/workout/build-data.mjs`.
import { readFileSync, writeFileSync } from 'node:fs';

const dir = new URL('.', import.meta.url);
const text = readFileSync(new URL('workouts.csv', dir), 'utf8');

// RFC 4180-ish: quoted fields, "" escapes, newlines inside quotes.
const rows = [];
let row = [], f = '', q = false;
for (let i = 0; i < text.length; i++) {
  const c = text[i];
  if (q) {
    if (c === '"' && text[i + 1] === '"') { f += '"'; i++; }
    else if (c === '"') q = false;
    else f += c;
  } else if (c === '"') q = true;
  else if (c === ',') { row.push(f); f = ''; }
  else if (c === '\n' || c === '\r') {
    if (c === '\r' && text[i + 1] === '\n') i++;
    row.push(f); f = '';
    if (row.length > 1) rows.push(row);
    row = [];
  } else f += c;
}
if (f || row.length) { row.push(f); rows.push(row); }

const [head, ...data] = rows;
const col = Object.fromEntries(head.map((h, i) => [h, i]));
const MONTHS = { Jan: 0, Feb: 1, Mar: 2, Apr: 3, May: 4, Jun: 5, Jul: 6, Aug: 7, Sep: 8, Oct: 9, Nov: 10, Dec: 11 };
const parse = s => {
  const [, d, mon, y, h, m] = s.match(/(\d+) (\w+) (\d+), (\d+):(\d+)/);
  return new Date(+y, MONTHS[mon], +d, +h, +m);
};
const iso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

const sessions = new Map();
for (const r of data) {
  const key = r[col.start_time] + '|' + r[col.title];
  if (!sessions.has(key)) {
    const start = parse(r[col.start_time]), end = parse(r[col.end_time]);
    sessions.set(key, { date: iso(start), title: r[col.title].trim(), duration: Math.round((end - start) / 60000), exercises: [], notes: [] });
  }
  const s = sessions.get(key);
  const name = r[col.exercise_title];
  let ex = s.exercises.find(e => e.name === name);
  if (!ex) {
    ex = { name, sets: [] };
    s.exercises.push(ex);
    const note = r[col.exercise_notes].replace(/\\n/g, '\n').trim();
    if (note) s.notes.push(note);
  }
  const set = { r: +r[col.reps] || 0 };
  const w = +r[col.weight_lbs];
  if (w) set.w = w;
  if (r[col.set_type] !== 'normal') set.type = r[col.set_type];
  ex.sets.push(set);
}

const out = [...sessions.values()].sort((a, b) => a.date.localeCompare(b.date));
writeFileSync(new URL('workouts.json', dir), JSON.stringify(out) + '\n');
console.log(`${out.length} sessions, ${out[0].date} to ${out.at(-1).date}`);
