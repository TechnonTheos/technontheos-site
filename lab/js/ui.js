// Small page helpers: building elements, dialogs, short messages, icons. Text always goes in as
// text, never as HTML, so nothing a visitor types or imports can run.
export function h(tag, props, ...kids) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(props || {})) {
    if (v === null || v === undefined || v === false) continue;
    if (k === 'class') el.className = v;
    else if (k.startsWith('on')) el.addEventListener(k.slice(2), v);
    else if (k === 'style') el.style.cssText = v;
    else if (k === 'value' || k === 'checked' || k === 'disabled' || k === 'selected') el[k] = v;
    else el.setAttribute(k, v === true ? '' : v);
  }
  add(el, kids);
  return el;
}
const add = (el, kids) => { for (const k of kids.flat(9)) if (k !== null && k !== undefined && k !== false) el.append(k); };
const NS = 'http://www.w3.org/2000/svg';
export function s(tag, props, ...kids) {
  const el = document.createElementNS(NS, tag);
  for (const [k, v] of Object.entries(props || {})) {
    if (v === null || v === undefined || v === false) continue;
    if (k.startsWith('on')) el.addEventListener(k.slice(2), v); else el.setAttribute(k, v === true ? '' : v);
  }
  add(el, kids);
  return el;
}
export const $ = q => document.querySelector(q);
export function fill(el, ...kids) { el.replaceChildren(); add(el, kids); return el; }
export const btn = (text, onclick, o = {}) => h('button', { type: 'button', ...o, class: 'btn ' + (o.class || ''), onclick }, text);

// --- dialogs ---
export function dialog(title, body, o = {}) {
  const d = h('dialog', { class: 'dlg ' + (o.class || ''), 'aria-label': title });
  // Finish at once when closed from the page. The browser's own close event, used for Escape, comes a little later.
  let done = false;
  const finish = () => { if (done) return; done = true; d.remove(); o.onclose?.(); };
  const close = () => { d.close(); finish(); };
  d.append(h('div', { class: 'dlg-head' }, h('h2', null, title), o.locked ? null : h('button', { type: 'button', class: 'x', 'aria-label': 'Close', onclick: close }, '\u00d7')), h('div', { class: 'dlg-body' }, body), o.foot ? h('div', { class: 'dlg-foot' }, o.foot(close)) : '');
  d.addEventListener('close', finish);
  d.addEventListener('click', e => { if (e.target === d && !o.locked) close(); });
  document.body.append(d);
  d.showModal();
  return { el: d, close };
}
export function confirmBox(title, text, yes, o = {}) {
  return new Promise(done => {
    let r = false;
    dialog(title, h('p', null, text), { class: 'small', onclose: () => done(r), foot: close => [btn(o.no || 'Cancel', close), btn(yes, () => { r = true; close(); }, { class: o.danger ? 'danger' : 'primary' })] });
  });
}
let toastT, held = 0;
// hold: keep this message for a moment, so a routine one such as "Saved." can't replace it.
export function toast(text, kind = '', hold = false) {
  if (!hold && Date.now() < held) return;
  held = hold ? Date.now() + 600 : 0;
  const el = $('#toast');
  el.textContent = text;
  el.className = 'show ' + kind;
  clearTimeout(toastT);
  toastT = setTimeout(() => { el.className = ''; }, 5200);
}

// --- a card that opens beside what was clicked ---
let pop = null;
export function closePop() { if (pop) { const p = pop; pop = null; p.remove(); } }
export function popover(anchor, title, kids) {
  closePop();
  const r = anchor.getBoundingClientRect ? anchor.getBoundingClientRect() : anchor;
  pop = h('div', { class: 'pop', role: 'dialog', 'aria-label': title, tabindex: '-1' }, h('div', { class: 'pop-head' }, h('strong', null, title), h('button', { type: 'button', class: 'x', 'aria-label': 'Close', onclick: closePop }, '\u00d7')), kids);
  document.body.append(pop);
  const b = pop.getBoundingClientRect(), W = innerWidth, H = innerHeight;
  pop.style.left = Math.max(8, Math.min(r.left, W - b.width - 8)) + 'px';
  const y = r.bottom + b.height + 10 < H ? r.bottom + 6 : r.top - b.height - 6;
  pop.style.top = Math.max(8, Math.min(y, H - b.height - 8)) + 'px';
  (pop.querySelector('button.btn') || pop).focus({ preventScroll: true });
  return pop;
}
addEventListener('pointerdown', e => { if (pop && !pop.contains(e.target)) closePop(); }, true);
addEventListener('keydown', e => { if (e.key === 'Escape' && pop) { closePop(); e.stopPropagation(); } }, true);

// --- icons, drawn for this page ---
const P = {
  router: ['M4 12a8 8 0 1 0 16 0a8 8 0 1 0-16 0', 'M8 12h8M12 8v8M10 6l2-2 2 2M10 18l2 2 2-2'],
  l3switch: ['M4 4h16v16H4z', 'M8 12h8M12 8v8M8.5 8.5l7 7M15.500 8.500l-7 7'],
  l2switch: ['M3 7h18v10H3z', 'M7 10.500h9l-2-1.500M17 13.500H8l2 1.500'],
  wlc: ['M3 8h18v9H3z', 'M8 13a5 5 0 0 1 8 0M10 14.500a2.500 2.500 0 0 1 4 0'],
  ap: ['M5 14h14v4H5z', 'M7 11a7 7 0 0 1 10 0M9.500 12.500a4 4 0 0 1 5 0'],
  server: ['M6 3h12v18H6z', 'M9 7h6M9 10h6M9 17h.01'],
  pc: ['M3 5h18v11H3z', 'M9 20h6M12 16v4'],
  laptop: ['M5 6h14v9H5z', 'M2 18h20'],
  group: ['M2 6h11v8H2z', 'M15 9h7v6h-7M6 18h3M17 19h3'],
  injector: ['M4 8h16v8H4z', 'M13 9l-3 3.500h3L10.500 15'],
};
export const icon = (kind, o = {}) => s('svg', { viewBox: '0 0 24 24', class: 'ico', 'aria-hidden': 'true', ...o }, (P[kind] || P.pc).map(d => s('path', { d })));

// --- safe browser storage ---
export const store = {
  ok: true,
  get(k) { try { return localStorage.getItem('tslab1:' + k); } catch { return null; } },
  set(k, v) { try { localStorage.setItem('tslab1:' + k, v); this.ok = true; return true; } catch { this.ok = false; return false; } },
  del(k) { try { localStorage.removeItem('tslab1:' + k); } catch { /* storage is blocked */ } },
};
export function download(name, data, type = 'text/plain') {
  const url = URL.createObjectURL(data instanceof Blob ? data : new Blob([data], { type }));
  h('a', { href: url, download: name }).click();
  setTimeout(() => URL.revokeObjectURL(url), 5000);
}
