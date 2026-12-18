export const results = [];
let file = '';
export const setFile = f => { file = f; };
export function test(name, fn) {
  try {
    const note = fn();
    results.push({ file, name, ok: true, note: typeof note === 'string' ? note : '' });
  } catch (e) {
    results.push({ file, name, ok: false, err: (e.stack || String(e)).split('\n').slice(0, 25).join('\n      ') });
  }
}
export function ok(v, msg) { if (!v) throw new Error(msg || 'expected a true value'); }
export function eq(a, b, msg) {
  const x = JSON.stringify(a), y = JSON.stringify(b);
  if (x !== y) throw new Error(`${msg ? msg + ': ' : ''}got ${String(x).slice(0, 900)}, wanted ${String(y).slice(0, 900)}`);
}
const find = (text, re) => (re instanceof RegExp ? re.test(text) : String(text).includes(re));
export function has(text, re, msg) {
  if (!find(text, re)) throw new Error(`${msg ? msg + ': ' : ''}${re} not found in:\n${String(text).slice(0, 1500)}`);
}
export function hasNot(text, re, msg) {
  if (find(text, re)) throw new Error(`${msg ? msg + ': ' : ''}${re} should not be in:\n${String(text).slice(0, 1500)}`);
}
export async function testAsync(name, fn) {
  let r;
  try { r = { note: await fn() }; } catch (e) { r = { e }; }
  test(name, () => { if (r.e) throw r.e; return r.note; });
}
