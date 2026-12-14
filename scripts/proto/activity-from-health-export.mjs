#!/usr/bin/env node
/**
 * PROTOTYPE — Apple Health export → src/components/proto/interests/data/activity.ts
 *
 * Reads only the <ActivitySummary> lines of export.xml (one line each; the file can be several GB, so it is
 * streamed line by line) and keeps DAILY TOTALS ONLY: the date, Move / Exercise / Stand and their goals.
 * Nothing else from the export (workouts, heart rate, locations, device names, …) is read or written.
 *
 * Usage:
 *   node scripts/proto/activity-from-health-export.mjs <path/to/apple_health_export/export.xml> [--days 365] [--out <file>]
 *
 *   --days N   keep the last N days that have a summary (default 365)
 *   --out F    output file (default src/components/proto/interests/data/activity.ts)
 */
import fs from 'node:fs';
import path from 'node:path';
import readline from 'node:readline';

const args = process.argv.slice(2);
const opt = (name, def) => { const i = args.indexOf(name); return i >= 0 && args[i + 1] ? args[i + 1] : def; };
const input = args.find((a, i) => !a.startsWith('--') && !(i > 0 && args[i - 1].startsWith('--')));
if (!input) {
  console.error('usage: node scripts/proto/activity-from-health-export.mjs <export.xml> [--days 365] [--out file]');
  process.exit(1);
}
const keepDays = Math.max(1, parseInt(opt('--days', '365'), 10) || 365);
const out = path.resolve(opt('--out', path.join(path.dirname(new URL(import.meta.url).pathname), '../../src/components/proto/interests/data/activity.ts')));

const attr = (line, name) => { const m = line.match(new RegExp(`\\s${name}="([^"]*)"`)); return m ? m[1] : undefined; };
const num = (v) => { const n = parseFloat(v ?? ''); return Number.isFinite(n) ? n : 0; };

const byDate = new Map();
const rl = readline.createInterface({ input: fs.createReadStream(input, { encoding: 'utf8' }), crlfDelay: Infinity });
for await (const line of rl) {
  if (!line.includes('<ActivitySummary')) continue;
  const date = attr(line, 'dateComponents');
  if (!date || !/^\d{4}-\d{2}-\d{2}$/.test(date)) continue;
  // energy can be exported in kJ on some settings — convert to kcal
  const kj = (attr(line, 'activeEnergyBurnedUnit') || '').toLowerCase() === 'kj';
  const e = (v) => Math.round(kj ? num(v) / 4.184 : num(v));
  const day = {
    dateComponents: date,
    activeEnergyBurned: e(attr(line, 'activeEnergyBurned')),
    activeEnergyBurnedGoal: e(attr(line, 'activeEnergyBurnedGoal')),
    appleExerciseTime: Math.round(num(attr(line, 'appleExerciseTime'))),
    appleExerciseTimeGoal: Math.round(num(attr(line, 'appleExerciseTimeGoal')) || 30),
    appleStandHours: Math.round(num(attr(line, 'appleStandHours'))),
    appleStandHoursGoal: Math.round(num(attr(line, 'appleStandHoursGoal')) || 12),
  };
  // days the watch was not worn come out as all zeros — skip them
  if (day.activeEnergyBurned === 0 && day.appleExerciseTime === 0 && day.appleStandHours === 0) continue;
  if (day.activeEnergyBurnedGoal <= 0) continue;
  byDate.set(date, day);
}

const days = [...byDate.values()].sort((a, b) => a.dateComponents.localeCompare(b.dateComponents)).slice(-keepDays);
if (days.length === 0) { console.error('No <ActivitySummary> found (is this export.xml from an Apple Watch user?).'); process.exit(1); }

const row = (d) => `    {dateComponents: '${d.dateComponents}', activeEnergyBurned: ${d.activeEnergyBurned}, activeEnergyBurnedGoal: ${d.activeEnergyBurnedGoal}, appleExerciseTime: ${d.appleExerciseTime}, appleExerciseTimeGoal: ${d.appleExerciseTimeGoal}, appleStandHours: ${d.appleStandHours}, appleStandHoursGoal: ${d.appleStandHoursGoal}},`;
fs.writeFileSync(out, `// Generated from an Apple Health export by scripts/proto/activity-from-health-export.mjs
// Daily totals only (<ActivitySummary>), ${days[0].dateComponents} – ${days[days.length - 1].dateComponents}.

export type ActivitySummary = {
  /** YYYY-MM-DD */
  dateComponents: string;
  /** Move, kcal */
  activeEnergyBurned: number;
  activeEnergyBurnedGoal: number;
  /** Exercise, minutes */
  appleExerciseTime: number;
  appleExerciseTimeGoal: number;
  /** Stand, hours */
  appleStandHours: number;
  appleStandHoursGoal: number;
};

export type ActivityData = { sample: boolean; days: ActivitySummary[] };

export const activity: ActivityData = {
  sample: false,
  days: [
${days.map(row).join('\n')}
  ],
};
`);
console.log(`Wrote ${days.length} days (${days[0].dateComponents} – ${days[days.length - 1].dateComponents}) → ${path.relative(process.cwd(), out)}`);
