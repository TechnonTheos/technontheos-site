// The console area at the bottom: one tab per open device, plus a log of events from all of them.
import { h, fill, $, btn } from './ui.js';
import { IosSession, PcSession } from './cli.js';
import { logLine } from './show.js';

const MAX = 1500;
export class Dock {
  constructor(app) {
    this.app = app;
    this.tabs = [];
    this.cur = 'events';
    this.events = h('div', { class: 'out ev', tabindex: '0', role: 'log', 'aria-label': 'Events from every device' });
    this.evCount = 0;
    this.draw();
  }
  reset() {
    this.tabs = [];
    this.cur = 'events';
    this.events.replaceChildren();
    this.evCount = 0;
    this.draw();
  }
  // Log lines appear in the events list and on that device's open console.
  onLog(d, text) {
    const line = logLine({ t: Date.now(), text });
    this.events.append(h('div', null, h('b', null, d.name + ' '), text));
    while (this.events.childElementCount > 400) this.events.firstChild.remove();
    this.evCount++;
    if (this.evCount === 1 && this.cur === 'events') this.draw();
    this.events.scrollTop = this.events.scrollHeight;
    const t = this.tabs.find(x => x.id === d.id);
    if (t && d.cfg) this.print(t, line, 'log');
  }
  open(id) {
    const d = this.app.net.get(id);
    if (!d) return;
    let t = this.tabs.find(x => x.id === id);
    if (!t) {
      t = { id, hist: -1, draft: '' };
      t.out = h('div', { class: 'out', role: 'log', 'aria-live': 'polite', 'aria-label': d.name + ' output' });
      t.pr = h('span', { class: 'prompt' });
      t.in = h('input', { type: 'text', class: 'cli', autocomplete: 'off', autocapitalize: 'off', autocorrect: 'off', spellcheck: 'false', enterkeyhint: 'send', 'aria-label': `Command line for ${d.name}`, onbeforeinput: e => this.ask(t, e), onkeydown: e => this.key(t, e), onpaste: e => this.paste(t, e) });
      t.el = h('div', { class: 'term', onmouseup: () => { if (!String(getSelection())) t.in.focus(); } }, t.out, h('div', { class: 'inrow' }, t.pr, t.in));
      const write = (text, kind, data) => this.print(t, text, kind, data);
      t.s = d.cfg ? new IosSession(this.app.net, id, write) : new PcSession(this.app.net, id, write);
      this.tabs.push(t);
      if (d.cfg) {
        this.print(t, `${d.name} con0 is now available`, 'note');
        for (const l of d.rt.log.slice(-12)) this.print(t, logLine(l), 'log');
        t.s.banner();
      } else this.print(t, `${d.name} command prompt. Type help for the list of commands.`, 'note');
    }
    this.cur = id;
    this.draw();
    t.in.focus({ preventScroll: true });
  }
  close(id) {
    const i = this.tabs.findIndex(t => t.id === id);
    if (i < 0) return;
    this.tabs.splice(i, 1);
    if (this.cur === id) this.cur = this.tabs[Math.min(i, this.tabs.length - 1)]?.id || 'events';
    this.draw();
  }
  print(t, text, kind, data) {
    if (kind === 'explain') t.out.append(h('div', { class: 'xp' }, btn('Explain why', () => this.app.explain(data), { class: 'mini' })));
    else if (text || kind === undefined) t.out.append(h('div', { class: kind || null }, text === '' ? '\u00a0' : text));
    while (t.out.childElementCount > MAX) t.out.firstChild.remove();
    t.out.scrollTop = t.out.scrollHeight;
  }
  prompt(t) {
    t.pr.textContent = t.s.prompt;
    t.in.classList.toggle('secret', t.s.hidden);
  }
  run(t, line) {
    this.print(t, t.s.prompt + (t.s.hidden ? '' : line), 'echo');
    t.hist = -1;
    this.guard(t, () => t.s.input(line));
  }
  // A fault in one command must never take the page down in front of someone.
  guard(t, fn) {
    try { fn(); } catch (e) { console.error(e); this.print(t, '% The simulator hit a problem with that command. Nothing else is affected.', 'note'); }
    this.app.afterInput();
    this.prompt(t);
    t.out.scrollTop = t.out.scrollHeight;
  }
  key(t, e) {
    const v = t.in.value, ios = t.s instanceof IosSession || t.s.child;
    if (e.key === 'Enter') { e.preventDefault(); t.in.value = ''; this.run(t, v); } else if (e.key === 'Tab' && !e.shiftKey && v) { e.preventDefault(); t.in.value = t.s.complete(v); } else if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
      if (t.s.hidden) return;
      e.preventDefault();
      const H = (t.s.child ? t.s.top : t.s).history;
      if (t.hist < 0) { t.draft = v; t.hist = H.length; }
      t.hist = Math.max(0, Math.min(H.length, t.hist + (e.key === 'ArrowUp' ? -1 : 1)));
      t.in.value = t.hist === H.length ? t.draft : H[t.hist];
    } else if (e.ctrlKey && e.key.toLowerCase() === 'z' && ios && t.s.top.st) { e.preventDefault(); t.in.value = ''; this.run(t, 'end'); } else if (e.ctrlKey && e.key.toLowerCase() === 'c' && !String(getSelection()) && t.in.selectionStart === t.in.selectionEnd) {
      e.preventDefault();
      this.print(t, t.s.prompt + v + '^C', 'echo');
      t.in.value = '';
      if (t.s.top.ask) t.s.top.ask = null; else if (t.s.top.st) { this.run(t, 'end'); return; }
      this.prompt(t);
    }
  }
  // "?" shows help at once, as on a real console. beforeinput also covers phone keyboards.
  ask(t, e) {
    const v = t.in.value;
    if (e.data !== '?' || !(t.s instanceof IosSession || t.s.child) || t.s.hidden || /^\s*(no\s+)?(description|banner|remark)\s/i.test(v)) return;
    e.preventDefault();
    this.print(t, t.s.prompt + v + '?', 'echo');
    t.s.help(v);
    t.out.scrollTop = t.out.scrollHeight;
  }
  paste(t, e) {
    const x = e.clipboardData.getData('text');
    if (!/[\r\n]/.test(x.trim())) return;
    e.preventDefault();
    const text = (t.in.value + x).slice(0, 200000);
    t.in.value = '';
    this.guard(t, () => t.s.paste(text));
  }
  // Type a command for the visitor, such as from a "try this" button.
  type(id, line) { this.open(id); const t = this.tabs.find(x => x.id === id); this.run(t, line); }
  check() {
    for (const t of [...this.tabs]) {
      if (!this.app.net.get(t.id)) { this.close(t.id); continue; }
      t.s.sync?.();
      t.s.check();
      this.prompt(t);
    }
    this.heads();
  }
  heads() {
    const tab = (key, label, x) => h('span', { class: 'tab' + (this.cur === key ? ' on' : '') }, h('button', { type: 'button', role: 'tab', 'aria-selected': String(this.cur === key), onclick: () => { this.cur = key; this.draw(); this.tabs.find(t => t.id === key)?.in.focus(); } }, label), x ? h('button', { type: 'button', class: 'x', 'aria-label': `Close ${label}`, onclick: () => this.close(key) }, '\u00d7') : null);
    fill($('#tabs'), tab('events', 'Events'), this.tabs.map(t => tab(t.id, this.app.net.get(t.id)?.name || t.id, true)));
  }
  draw() {
    this.heads();
    $('#dock').classList.toggle('used', this.tabs.length > 0);
    const t = this.tabs.find(x => x.id === this.cur);
    fill($('#term'), t ? t.el : [this.evCount ? null : h('p', { class: 'mut pad' }, 'Nothing has changed yet. Open a device to get its console. Link, OSPF, HSRP and security messages show up here.'), this.events]);
    if (t) { this.prompt(t); t.out.scrollTop = t.out.scrollHeight; } else this.events.scrollTop = this.events.scrollHeight;
  }
}
