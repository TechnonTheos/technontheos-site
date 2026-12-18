// Runs every test file and writes a plain report. Open ?only=engine to run one file.
import { results, setFile } from './t.js';

const FILES = ['engine', 'cli', 'tslab', 'tickets', 'export', 'review', 'lag', 'day1', 'day2', 'review2', 'ui', 'picker'];
const q = new URLSearchParams(location.search), only = (q.get('only') || '').split(',').filter(Boolean);
const out = document.getElementById('out');
for (const f of FILES) {
  if (only.length && !only.includes(f)) continue;
  setFile(f);
  try { await import(`./${f}.test.js`); } catch (e) { results.push({ file: f, name: 'loads', ok: false, err: e.stack || String(e) }); }
}
const bad = results.filter(r => !r.ok);
out.textContent = [
  ...(q.has('v') ? results.map(r => (r.ok ? 'ok    ' : 'FAIL  ') + `[${r.file}] ${r.name}`) : []),
  ...results.filter(r => r.note).map(r => `note  [${r.file}] ${r.name}: ${r.note}`),
  ...bad.map(r => `FAIL  [${r.file}] ${r.name}\n      ${r.err}`),
  `${results.length - bad.length} passed, ${bad.length} failed`, 'DONE',
].join('\n');
document.title = bad.length ? 'FAIL' : 'PASS';
