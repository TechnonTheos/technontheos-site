// Ties the page together: modes, saving, cabling, and redrawing after every change.
import { h, $, fill, btn, toast, dialog, confirmBox, closePop, store, download } from './ui.js';
import { MODELS } from './models.js';
import { Network } from './network.js';
import { buildTsLab, upgradeLab } from './tslab.js';
import { TICKETS, PACKS, DAYS, dayOf, ticket, buildTickets, checkTicket } from './tickets.js';
import { Dock } from './dock.js';
import { renderRacks, drawCables, siteOf, portLabel, portState } from './racks.js';
import { renderMap } from './map.js';
import { renderPanel, testText } from './panels.js';
import { shareable } from './exporter.js';
import { deviceCard, portPicker, portCard, cableCard, groupCard, settings, explain, exportDialog, about, welcome } from './dialogs.js';

const SET = 20; // which version of the lab saved work came from
const MODES = [['tickets', 'Tickets'], ['explore', 'Explore'], ['build', 'Build']];
const SITES = [['hq', 'HQ'], ['br', 'Branch'], ['dc', 'Data Center'], ['wan', 'WAN']];
const EXPLORE_TESTS = [['HQ-SALES-01', 'http://intranet.corp.local', 'web', true], ['HQ-ENG-01', 'www.internet.lab', 'ping', true], ['BR-OPS-01', 'DC-IT-01', 'ping', true], ['HOME-USER', 'http://www.corp-public.lab', 'web', true], ['BR-GUEST-01', '10.30.200.12', 'ping', false]].map(([from, to, kind, expect]) => ({ from, to, kind, expect }));
const baseOf = net => Object.fromEntries([...net.devices.values()].filter(d => d.cfg).map(d => [d.id, d.cfg.toJSON()]));

// Cables, power and host settings, to notice work that isn't in a configuration.
const shapeOf = net => JSON.stringify([net.links.map(l => [l.a.id, l.a.port, l.b.id, l.b.port].join()).sort(), [...net.devices.values()].map(d => [d.id, d.power, d.host])]);

const app = {
  article: 'https://www.linkedin.com/pulse/troubleshooting-lab-nathan-treadway-rhxcc/',
  mode: 'tickets', slots: {}, sel: null, site: 'hq', view: 'racks', cabling: null, openGroups: new Set(), testOpen: false,
  draft: { from: '', to: '', kind: 'ping', expect: true },
  get slot() { return this.slots[this.mode]; },
  get net() { return this.slot.net; },
  get S() { return this.net.S; },
  get tests() { return this.slot.tests; },
  testText: t => testText(app, t),

  // --- modes and saving ---
  fresh(mode) {
    if (mode === 'explore') { const net = buildTsLab(); return { net, set: SET, base: baseOf(net), tests: EXPLORE_TESTS.map(t => ({ ...t })) }; }
    if (mode === 'build') { const net = new Network(); net.racks = [{ id: 'r1', name: 'Rack 1', u: 12, slots: [] }]; return { net, base: {}, tests: [], name: '' }; }
    const net = buildTsLab();
    return { net, base: baseOf(net), tests: [], set: SET, pack: null, day: 1, id: null, queue: false, done: {}, doneQ: {}, hints: {}, solution: null, result: null };
  },
  load(mode) {
    const raw = store.get(mode);
    if (!raw) return this.fresh(mode);
    try {
      const o = JSON.parse(raw);
      const flags = x => Object.fromEntries(TICKETS.filter(t => x?.[t.id]).map(t => [t.id, x[t.id] === true ? true : Math.min(9, +x[t.id] || 0)]));
      const net = Network.fromJSON(o.net);
      if (mode !== 'build' && o.set !== SET) upgradeLab(net);
      net.restored = true;
      net.settle();
      const tests = Array.isArray(o.tests) ? o.tests.filter(t => t && typeof t.from === 'string' && typeof t.to === 'string' && ['ping', 'web', 'ssh'].includes(t.kind)).slice(0, 50).map(t => ({ from: t.from, to: t.to.slice(0, 100), kind: t.kind, expect: t.expect !== false })) : [];
      const s = { ...this.fresh2(mode), net, set: SET, base: o.base && typeof o.base === 'object' ? o.base : {}, tests, loose: Array.isArray(o.loose) ? o.loose.slice(-100) : [] };
      if (mode === 'tickets') {
        Object.assign(s, { shape: String(o.shape || ''), fixed: o.fixed === true, id: ticket(o.id) ? o.id : null, queue: o.queue === true, day: o.day === 2 ? 2 : 1,
          // Work saved before there were sets: the first full queue had the eight tickets, the next one Day 1.
          pack: Object.hasOwn(PACKS, String(o.pack)) ? String(o.pack) : o.queue === true ? (o.set === SET ? 'day1' : '8') : o.id ? 'day1' : null, set: SET, done: flags(o.done), doneQ: flags(o.doneQ), hints: flags(o.hints) });
      }
      if (mode === 'tickets' && (s.id || s.queue)) {
        const day = s.id && dayOf(s.id), done = s.queue ? s.doneQ : s.done;
        // Damaged work: no ticket, one from another set, or Day 2 before Day 1 is done. Keep what was closed and start again.
        if (!s.id || !PACKS[s.pack].ids.includes(s.id) || (s.pack === 'all' && ((s.queue && day > s.day) || (Math.max(day, s.queue ? s.day : 1) === 2 && DAYS[1].some(id => !done[id]))))) return { ...this.fresh(mode), pack: s.pack, done: { ...s.done, ...s.doneQ } };
      }
      if (mode === 'build') s.name = String(o.name || '').slice(0, 60);
      return s;
    } catch (e) {
      console.warn('Saved work could not be read:', e.message);
      store.del(mode);
      setTimeout(() => toast('Your saved work in this mode couldn\'t be read, so it starts fresh.', 'bad'), 400);
      return this.fresh(mode);
    }
  },
  fresh2: mode => (mode === 'tickets' ? { hints: {}, solution: null, result: null } : {}),
  saveSoon() { clearTimeout(this.saveT); this.saveT = setTimeout(() => this.save(), 700); },
  save() {
    clearTimeout(this.saveT);
    const s = this.slot;
    if (!s) return;
    const { net, result, explained, solution, ...rest } = s, was = store.ok;
    if (!store.set(this.mode, JSON.stringify({ ...rest, net: net.toJSON() })) && was) toast('This browser isn\'t letting the page save. Your work will be lost when you close it.', 'bad');
    store.set('ui', JSON.stringify({ mode: this.mode, site: this.site, view: this.view, seen: this.seen }));
  },
  attach() {
    this.net.S; // settle before listening, so start-up messages don't fill the events list
    this.net.onLog = (d, t) => this.dock.onLog(d, t);
    this.sel = null;
    this.cabling = null;
    closePop();
    $('#toast').className = '';
    this.dock.reset();
  },
  setMode(mode) {
    if (this.slots[this.mode]) this.save();
    this.mode = mode;
    if (!this.slots[mode]) this.slots[mode] = this.load(mode);
    if (mode === 'tickets' && this.slot.id) this.site = ticket(this.slot.id).tab;
    else if (mode !== 'build' && !SITES.some(x => x[0] === this.site) && this.site !== 'all') this.site = 'hq';
    this.attach();
    this.draw();
    this.saveSoon();
  },
  async reset() {
    const S = this.slot, what = { tickets: S.queue ? `All ${this.loaded().length} faults come back and ${S.pack === 'all' ? `every Day ${S.day} ticket` : 'every ticket'} opens again.` : S.id ? `${S.id} starts again from the beginning.${S.done[S.id] ? ' It still counts as closed.' : ''}` : 'The lab goes back to the start.', explore: 'The healthy network comes back. Everything you changed is lost.', build: 'Everything in this setup is removed. Setups you saved by name are kept.' }[this.mode];
    if (!await confirmBox('Reset?', what, 'Reset', { danger: true })) return;
    if (this.mode === 'tickets' && (S.id || S.queue)) this.startTicket(S.queue && dayOf(S.id) !== S.day && S.pack === 'all' ? DAYS[S.day][0] : S.id, S.queue, true);
    else { const keep = this.mode === 'tickets' ? { done: S.done, pack: S.pack } : {}; this.slots[this.mode] = Object.assign(this.fresh(this.mode), keep); this.attach(); this.draw(); this.saveSoon(); }
    toast('Reset.');
  },

  // --- tickets ---
  // The tickets whose faults are in the lab now.
  loaded() { const S = this.slot; return !S.queue ? [S.id].filter(Boolean) : S.pack === 'all' ? DAYS[S.day] : PACKS[S.pack].ids; },
  dayLeft() { const S = this.slot, done = S.queue ? S.doneQ : S.done; return DAYS[1].filter(id => !done[id]).length; },
  isLocked(id) { return this.slot.pack === 'all' && dayOf(id) === 2 && this.dayLeft() > 0; },
  startTicket(id, queue, again, o = {}) {
    const old = this.slots.tickets ||= this.load('tickets'), pack = o.pack || old.pack || (PACKS[8].ids.includes(id) ? '8' : `day${dayOf(id)}`), day = dayOf(id);
    const ids = !queue ? [id] : pack === 'all' ? DAYS[day] : PACKS[pack].ids, net = buildTickets(ids);
    const hints = { ...old.hints }, same = queue && pack === old.pack, doneQ = o.doneQ || (same ? { ...old.doneQ } : {});
    const done = same ? { ...old.done } : { ...old.done, ...old.doneQ }; // leaving a run: what was closed in it still counts
    if (again) for (const x of ids) { delete hints[x]; delete doneQ[x]; }
    this.slots.tickets = { net, base: baseOf(net), shape: shapeOf(net), fixed: false, tests: [], pack, day, id, queue, set: SET, done, doneQ, hints, solution: null, result: null };
    this.mode = 'tickets';
    this.site = ticket(id).tab;
    this.attach();
    this.draw();
    this.saveSoon();
  },
  async pickTicket(id) {
    const S = this.slot;
    if (S.id === id || this.isLocked(id)) return;
    if (S.queue && (S.pack !== 'all' || dayOf(id) === S.day || S.doneQ[id])) { S.id = id; S.solution = null; S.result = null; this.site = ticket(id).tab; this.draw(); this.saveSoon(); return; }
    if (S.queue) { this.startTicket(id, true); return; } // Everything, all at once: Day 1 is done, so load Day 2
    if (S.id && !S.fixed && this.changed() && !await confirmBox(`Leave ${S.id}?`, `${id} starts with a new copy of the lab. What you changed for ${S.id} is lost.`, `Open ${id}`)) return;
    this.startTicket(id, false);
  },
  // Choose Everything, 8, Day 1 or Day 2.
  async setPack(pack) {
    const S = this.slot;
    if (pack === S.pack) return;
    const ids = PACKS[pack].ids, locked = id => pack === 'all' && dayOf(id) === 2 && !this.day1Done();
    if (!S.queue && S.id && ids.includes(S.id) && !locked(S.id)) { S.pack = pack; this.draw(); this.saveSoon(); return; } // the open ticket is in the new set too
    if ((S.queue || S.id) && !S.fixed && this.changed() && !await confirmBox(`Switch to ${pack === '8' ? 'the 8 tickets' : PACKS[pack].name}?`, this.lostText(), 'Switch')) { this.drawPanel(); return; }
    if (S.queue) { this.startRun(pack); return; }
    this.slots.tickets = { ...this.fresh('tickets'), pack, done: S.done, hints: S.hints };
    this.attach();
    this.draw();
    this.saveSoon();
  },
  async clearProgress() {
    const S = this.slot;
    if (!await confirmBox('Clear progress?', `Every ticket opens again and hints are hidden.${S.pack === 'all' ? ' Day 2 is locked until Day 1 is done.' : ''} This can't be undone.`, 'Clear', { danger: true })) return;
    this.slots.tickets = { ...this.fresh('tickets'), pack: S.pack };
    if (S.queue) this.startTicket(PACKS[S.pack].ids[0], true, true); else { this.attach(); this.draw(); this.saveSoon(); }
    toast('Progress cleared.');
    document.querySelector('.packseg .on')?.focus();
  },
  changed() { return JSON.stringify(baseOf(this.net)) !== JSON.stringify(this.slot.base) || shapeOf(this.net) !== this.slot.shape; },
  // A ticket is closed when this copy of the lab is fixed. "Done" remembers tickets closed earlier.
  isClosed(id) { const S = this.slot; return S.queue ? !!S.doneQ[id] : id === S.id ? !!S.fixed : false; },
  async setQueue(on) {
    const S = this.slot;
    if ((S.id || S.queue) && !S.fixed && this.changed() && !await confirmBox(on ? 'Start all the faults at once?' : 'Go back to one ticket at a time?', this.lostText(), 'Start')) { this.drawPanel(); return; }
    if (on) this.startRun(S.pack, S.id); else this.startTicket(S.id, false);
  },
  lostText() { const S = this.slot; return `This starts a new copy of the lab. Your current changes are lost.${Object.keys({ ...S.done, ...S.doneQ }).length ? ' Tickets you closed still count.' : ''}`; },
  // Has every Day 1 ticket been closed, one at a time or in a run?
  day1Done() { const S = this.slot; return DAYS[1].every(id => S.done[id] || S.doneQ[id]); },
  // All the faults of a set at once. Everything starts with Day 2 when Day 1 is already done.
  startRun(pack, id) {
    const two = pack === 'all' && this.day1Done() && (!id || dayOf(id) === 2);
    this.startTicket(id || (two ? DAYS[2][0] : PACKS[pack].ids[0]), true, false, { pack, doneQ: two ? Object.fromEntries(DAYS[1].map(x => [x, true])) : {} });
  },
  demo() { this.slots.tickets ||= this.load('tickets'); this.startTicket('INC-4109', false, true, { pack: ['all', 'day1'].includes(this.slots.tickets.pack) ? this.slots.tickets.pack : '8' }); this.openFrom('BR-OPS-01'); this.dock.type('BR-OPS-01', 'ping 10.30.200.11'); },
  hint(id) { this.slot.hints[id] = (this.slot.hints[id] || 0) + 1; this.drawPanel(); this.saveSoon(); },
  showSolution(id) { this.slot.solution = id; this.drawPanel(); },
  check() {
    const S = this.slot, r = checkTicket(this.net, S.id, true);
    S.result = { id: S.id, ...r };
    this.refresh();
    if (r.pass) this.closeTicket(S.id); else toast('Not fixed yet. The list in the ticket says what is still wrong.', 'bad');
  },
  closeTicket(id) {
    const S = this.slot;
    if (this.isClosed(id)) return;
    (S.queue ? S.doneQ : S.done)[id] = true;
    if (!S.queue) S.fixed = true;
    S.result = null;
    this.drawPanel();
    document.querySelector('.win')?.scrollIntoView({ block: 'nearest' });
    this.saveSoon();
    toast(`\u2713 ${id} is fixed and closed.`, 'good', true);
  },
  // Tickets close by themselves once everything in the check passes.
  autoCheck() {
    const S = this.slot;
    if (this.mode !== 'tickets') return;
    for (const id of this.loaded()) if (!this.isClosed(id) && checkTicket(this.net, id).pass) this.closeTicket(id);
    if (S.result && !this.isClosed(S.result.id)) S.result = { id: S.result.id, ...checkTicket(this.net, S.result.id) };
  },

  // --- every change comes through here ---
  change(fn) {
    const r = fn();
    this.refresh();
    return r;
  },
  refresh() {
    if (this.cabling && !this.net.get(this.cabling.id)) { this.cabling = null; this.bar(); }
    try { this.net.S; } catch (e) {
      console.error(e);
      toast('That change confused the simulator. Use Reset if the network looks wrong.', 'bad');
      return;
    }
    this.autoCheck();
    this.dock.check();
    this.drawLoose();
    this.drawView();
    this.drawPanel();
    this.saveSoon();
  },
  // Show commands don't change the network, so they don't redraw it.
  afterInput() { if (this.net.dirty) this.refresh(); else { this.dock.heads(); this.saveSoon(); } },

  // --- devices and cables ---
  select(id) {
    this.sel = this.sel === id ? this.sel : id;
    for (const e of document.querySelectorAll('[data-dev]')) e.classList.toggle('sel', e.dataset.dev === id);
    if (this.view === 'racks') for (const e of document.querySelectorAll('.port')) { const [d, p] = e.dataset.key.split('|'); e.classList.toggle('hot', this.S.far.get(`${d}|${p}`)?.id === id); }
    for (const e of document.querySelectorAll('.map .cable')) e.classList.toggle('hot', e.dataset.ends.split('\n').includes(id));
    if (this.view === 'racks') drawCables(this, $('#view'));
  },
  show(id) {
    const d = this.net.get(id);
    if (!d) return;
    this.sel = id;
    if (this.mode !== 'build') this.site = siteOf(d);
    if (d.group) this.openGroups.add(d.group);
    this.draw();
    const el = document.querySelector(`[data-dev="${CSS.escape(id)}"]`);
    el?.scrollIntoView({ block: 'center', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  },
  openConsole(id) {
    const d = this.net.get(id);
    if (!d) return;
    if (d.provider && d.cfg) { toast(`${d.name} is managed by the provider.`); return; }
    if (!d.cfg && !['pc', 'laptop', 'server'].includes(d.kind)) { settings(this, id); return; }
    closePop();
    this.sel = id;
    this.dock.open(id);
    if (innerWidth <= 820) $('#dock').scrollIntoView({ block: 'end' });
  },
  openFrom(id) { this.show(id); this.openConsole(id); },
  deviceCard(id, el) { if (this.cabling) portPicker(this, id, el); else deviceCard(this, id, el); },
  groupCard(n, el) { groupCard(this, n, el); },
  cableCard(l, e) { if (!this.cabling) cableCard(this, l, e); },
  portClick(id, port, el) {
    const used = this.net.linkAt(id, port);
    if (!this.cabling) { if (used) portCard(this, id, port, el); else this.startCable(id, port); return; }
    const a = this.cabling;
    if (a.id === id && a.port === port) { this.stopCable(); return; }
    const r = this.net.connect(a.id, a.port, id, port);
    if (typeof r === 'string') { toast(r, 'bad'); return; }
    this.cabling = null;
    this.refresh();
    this.bar();
    const A = portState(this, a.id, a.port), B = portState(this, id, port), n = `${this.net.get(a.id).name} ${portLabel(a.port)} to ${this.net.get(id).name} ${portLabel(port)}`;
    const bad = [A, B].find(x => x.cls !== 'up');
    toast(bad ? `Connected ${n}. The link isn't passing traffic: ${bad.text.replace(/^down\. /, '')}.` : `Connected ${n}. The link is up.`, bad ? 'bad' : 'good');
  },
  startCable(id, port) { this.cabling = { id, port }; this.drawView(); this.bar(); document.querySelector(`[data-key="${CSS.escape(`${id}|${port}`)}"]`)?.focus(); },
  stopCable() { this.cabling = null; this.drawView(); this.bar(); },
  bar() {
    const c = this.cabling, el = $('#cablebar');
    el.hidden = !c;
    if (c) fill(el, h('span', null, `Cable from ${this.net.get(c.id).name} ${portLabel(c.port)}. Now choose the port for the other end.`), btn('Stop', () => this.stopCable(), { class: 'mini' }));
  },
  unplug(id) {
    const l = this.net.links.find(x => x.id === id);
    if (!l) return;
    const at = [l.a, l.b].map(x => `${this.net.get(x.id).name} ${portLabel(x.port)}`);
    this.change(() => this.net.disconnect(id));
    this.slot.loose = [...this.loose(), { a: { ...l.a }, b: { ...l.b } }].slice(-100);
    this.drawLoose();
    toast(`Unplugged ${at.join(' from ')}.`);
  },
  // Cables that were unplugged and could go back exactly where they were.
  loose() {
    const free = x => this.net.get(x?.id) && MODELS[this.net.get(x.id).model].ports.includes(x.port) && !this.net.linkAt(x.id, x.port);
    return (this.slot.loose || []).filter(l => free(l?.a) && free(l?.b));
  },
  replug(list) {
    for (const l of list) this.net.connect(l.a.id, l.a.port, l.b.id, l.b.port);
    this.refresh();
    const bad = list.flatMap(l => [l.a, l.b]).map(x => portState(this, x.id, x.port)).find(x => x.cls === 'down' || x.cls === 'err' || x.cls.startsWith('shut'));
    toast(bad ? `Plugged back in, but a link isn't up: ${bad.text.replace(/^down\. /, '')}.` : list.length > 1 ? `${list.length} cables are plugged back in.` : 'The cable is plugged back in.', bad ? 'bad' : 'good');
  },
  drawLoose() {
    const l = this.slot.loose = this.loose(), el = $('#loosebar'), n = x => `${this.net.get(x.id).name} ${portLabel(x.port)}`;
    el.hidden = !l.length;
    fill(el, h('b', null, l.length === 1 ? 'Unplugged:' : `${l.length} cables unplugged:`), l.slice(-3).reverse().map(c => h('span', null, `${n(c.a)} to ${n(c.b)}`, btn('Plug it back in', () => this.replug([c]), { class: 'mini', 'data-key': `replug:${c.a.id}|${c.a.port}` }))),
      l.length > 1 ? btn('Plug all back in', () => this.replug(l), { class: 'mini', 'data-key': 'replug:all' }) : null);
  },
  ideaCable(id, port) { const l = this.net.linkAt(id, port); this.show(id); if (l) this.unplug(l.id); else toast('That cable is already unplugged.'); },
  power(id, on) {
    const d = this.net.get(id);
    if (!on && d.cfg && this.net.unsaved(d)) { confirmBox(`Power off ${d.name}?`, 'It has changes that aren\'t saved. They are lost when it loses power, as on real equipment.', 'Power off', { danger: true }).then(y => { if (y) this.doPower(id, on); }); return; }
    this.doPower(id, on);
  },
  doPower(id, on) { this.show(id); this.change(() => this.net.setPower(id, on)); const D = this.S.d.get(id); toast(on ? (D.on ? `${D.dev.name} is on.` : `${D.dev.name} still has no power. ${D.why}.`) : `${D.dev.name} is off.`, on && !D.on ? 'bad' : ''); },
  renew(ids) { const r = this.net.renewAll(ids), ok = r.filter(x => x.ok).length; this.refresh(); toast(ids.length === 1 ? (ok ? `${this.net.get(ids[0]).name} has an address.` : `No address: ${r[0].why[0]}.`) : `${ok} of ${ids.length} got an address.${ok < ids.length ? ' ' + r.find(x => !x.ok).why[0] + '.' : ''}`, ok < ids.length ? 'bad' : 'good'); },
  renewGroup(ids) { this.renew(ids); },
  toggleGroup(g, open) { if (open) this.openGroups.add(g); else { this.openGroups.delete(g); if (this.sel && this.net.get(this.sel)?.group === g) this.sel = null; } this.drawView(); },
  setHost(id, o) { this.change(() => { const d = this.net.get(id); Object.assign(d.host, o); d.rt.lease = null; d.rt.up = false; this.net.touch(); }); toast('Saved.'); },
  explain(data) { explain(this, data); },

  // --- build ---
  freeName(model) {
    const p = { router: 'R', l3switch: 'SW', l2switch: 'SW', wlc: 'WLC', ap: 'AP', server: 'SRV', pc: 'PC', laptop: 'LAPTOP', injector: 'INJ' }[MODELS[model].kind];
    const used = new Set([...this.net.devices.values()].map(d => d.name));
    let n = 1;
    while (used.has(p + n)) n++;
    return p + n;
  },
  place(id, rackId, u) {
    const need = Math.max(1, MODELS[this.net.get(id).model].u);
    const free = (r, at) => at >= 1 && at + need - 1 <= r.u && !r.slots.some(s => { if (s.id === id) return false; const n = Math.max(1, MODELS[this.net.get(s.id).model].u); return s.u <= at + need - 1 && s.u + n - 1 >= at; });
    const racks = rackId ? this.net.racks.filter(r => r.id === rackId) : this.net.racks;
    for (const r of racks) for (const at of u ? [u] : Array.from({ length: r.u }, (_, i) => i + 1)) if (free(r, at)) {
      for (const x of this.net.racks) x.slots = x.slots.filter(s => s.id !== id);
      r.slots.push({ id, u: at });
      return true;
    }
    return false;
  },
  addModel(model, rackId = null, u = 0) {
    if (this.net.devices.size >= 400) { toast('This setup is full. 400 devices is the limit.', 'bad'); return; }
    const m = MODELS[model], d = this.net.addDevice(model, this.freeName(model));
    if (m.u && !this.place(d.id, rackId, u)) { this.net.removeDevice(d.id); toast(u ? 'There isn\'t enough room there.' : 'No rack has room. Add a rack first.', 'bad'); this.refresh(); return; }
    this.refresh();
    toast(`Added ${d.name}, ${m.label}.`);
  },
  drop(text, rackId, u) {
    const [what, v] = [text.slice(0, text.indexOf(':')), text.slice(text.indexOf(':') + 1)];
    if (what === 'new' && Object.hasOwn(MODELS, v)) { if (!rackId && MODELS[v].u) toast('That goes in a rack.'); else this.addModel(v, MODELS[v].u ? rackId : null, u); }
    if (what === 'move' && this.net.get(v) && rackId) { if (!this.place(v, rackId, u)) toast('There isn\'t enough room there.', 'bad'); this.refresh(); }
  },
  renameDevice(id, name) {
    const d = this.net.get(id);
    if (!name) return 'Type a name.';
    if ([...this.net.devices.values()].some(x => x !== d && x.name.toLowerCase() === name.toLowerCase())) return 'Another device has that name.';
    if (d.cfg) { if (!/^[A-Za-z][A-Za-z0-9-]{0,39}$/.test(name)) return 'Use letters, numbers and hyphens, starting with a letter.'; d.cfg.set('', 'hostname ' + name); }
    d.name = name;
    this.net.touch();
    this.refresh();
    return null;
  },
  async remove(id) {
    const d = this.net.get(id);
    if (!await confirmBox(`Delete ${d.name}?`, 'Its configuration and cables are removed too.', 'Delete', { danger: true })) return;
    this.slot.tests = this.tests.filter(t => t.from !== id);
    this.change(() => this.net.removeDevice(id));
  },
  addRack() {
    if (this.net.racks.length >= 12) { toast('Twelve racks is the limit.', 'bad'); return; }
    const name = h('input', { type: 'text', value: `Rack ${this.net.racks.length + 1}`, maxlength: 40 }), u = h('select', null, [12, 18, 24, 42].map(n => h('option', { value: n }, `${n}U`)));
    const dl = dialog('Add a rack', h('form', { onsubmit: e => { e.preventDefault(); this.net.racks.push({ id: 'r' + this.net.n++, name: name.value.trim() || 'Rack', u: +u.value, slots: [] }); dl.close(); this.refresh(); } }, h('label', null, 'Name', name), h('label', null, 'Height', u), h('button', { class: 'btn primary' }, 'Add rack')), { class: 'small' });
    name.select();
  },
  renameRack(r) {
    const name = h('input', { type: 'text', value: r.name, maxlength: 40 }), dl = dialog('Rename rack', h('form', { onsubmit: e => { e.preventDefault(); r.name = name.value.trim() || r.name; dl.close(); this.refresh(); } }, h('label', null, 'Name', name), h('button', { class: 'btn primary' }, 'Rename')), { class: 'small' });
    name.select();
  },
  async removeRack(r) {
    if (r.slots.length && !await confirmBox(`Remove ${r.name}?`, `The ${r.slots.length} device${r.slots.length > 1 ? 's' : ''} in it are deleted too.`, 'Remove', { danger: true })) return;
    this.change(() => { for (const s of [...r.slots]) this.net.removeDevice(s.id); this.net.racks = this.net.racks.filter(x => x !== r); this.slot.tests = this.tests.filter(t => this.net.get(t.from)); });
  },
  listSetups() { try { const l = JSON.parse(store.get('setups') || '[]'); return Array.isArray(l) ? l.filter(x => x && typeof x.name === 'string' && typeof x.data === 'string') : []; } catch { return []; } },
  pack(share = false) { return JSON.stringify({ app: 'ts-lab-setup', v: 1, name: this.slot.name, tests: this.tests, net: share ? shareable(this.net.toJSON()) : this.net.toJSON() }); },
  // Everything is checked before anything is replaced, so a bad file changes nothing.
  unpack(text) {
    let o;
    try { o = JSON.parse(text); } catch { throw new Error('This isn\'t a TS Lab setup file.'); }
    if (o?.app !== 'ts-lab-setup') throw new Error('This isn\'t a TS Lab setup file.');
    const net = Network.fromJSON(o.net);
    net.restored = true;
    try { net.settle(); } catch { throw new Error('The file has settings this simulator can\'t read.'); }
    const tests = (Array.isArray(o.tests) ? o.tests : []).filter(t => net.get(t?.from) && typeof t.to === 'string' && ['ping', 'web', 'ssh'].includes(t.kind)).slice(0, 50).map(t => ({ from: t.from, to: t.to.slice(0, 100), kind: t.kind, expect: t.expect !== false }));
    this.slots.build = { net, base: {}, tests, name: String(o.name || '').slice(0, 60) };
    this.attach();
    this.draw();
    this.saveSoon();
  },
  setups() {
    const name = h('input', { type: 'text', value: this.slot.name || '', placeholder: 'Name for this setup', maxlength: 60, 'aria-label': 'Name for this setup' }), box = h('div'), err = h('p', { class: 'err', role: 'alert' });
    const put = l => { if (!store.set('setups', JSON.stringify(l))) err.textContent = 'This browser has no room to save that setup. Use "Save as a file" instead.'; else err.textContent = ''; draw(); };
    const replace = async (text, what) => { if (this.net.devices.size && !await confirmBox(`Open ${what}?`, 'It replaces what is in your racks now. Save that first if you want to keep it.', 'Open')) return; try { this.unpack(text); dl.close(); toast(`Opened ${what}.`, 'good'); } catch (e) { err.textContent = `${e.message} Nothing was changed.`; } };
    const draw = () => { const l = this.listSetups(); fill(box, l.length ? h('ul', { class: 'setups' }, l.map((s, i) => h('li', null, h('b', null, s.name), btn('Open', () => replace(s.data, s.name), { class: 'mini' }), btn('Duplicate', () => put([...l, { name: s.name + ' copy', data: s.data }]), { class: 'mini' }), btn('Delete', async () => { if (await confirmBox(`Delete ${s.name}?`, 'This can\'t be undone.', 'Delete', { danger: true })) put(l.filter((_, j) => j !== i)); }, { class: 'mini' })))) : h('p', { class: 'mut' }, 'No saved setups yet.')); };
    const file = h('input', { type: 'file', accept: '.json,application/json', hidden: true, onchange: async () => { const f = file.files[0]; file.value = ''; if (!f) return; if (f.size > 5e6) { err.textContent = 'That file is too big to be a setup. Nothing was changed.'; return; } replace(await f.text(), f.name); } });
    draw();
    const dl = dialog('Setups', [h('form', { class: 'url', onsubmit: e => { e.preventDefault(); const n = name.value.trim(); if (!n) { err.textContent = 'Type a name first.'; return; } this.slot.name = n; const l = this.listSetups().filter(x => x.name !== n); put([...l, { name: n, data: this.pack() }]); } }, name, h('button', { class: 'btn primary' }, 'Save')), err, h('h3', null, 'Saved in this browser'), box,
      h('h3', null, 'Files'), h('div', { class: 'acts' }, btn('Save as a file', () => download(`${(this.slot.name || 'lab-setup').replace(/[^\w-]+/g, '-')}.json`, this.pack(true), 'application/json')), btn('Open a file', () => file.click()), file), h('p', { class: 'mut' }, 'A setup file leaves out the passwords you typed. Device logins in it use the lab password, Cisco123, and Wi-Fi passphrases are replaced.')], { class: 'mid' });
  },

  // --- tests ---
  addTest() {
    const D = this.draft, from = D.from || document.querySelector('.tform select')?.value, to = D.to.trim();
    if (!from || !to) { toast('Say where the test should go.', 'bad'); return; }
    if (this.tests.length >= 50) { toast('Fifty tests is the limit.', 'bad'); return; }
    this.tests.push({ from, to, kind: D.kind, expect: D.expect });
    D.to = '';
    this.drawPanel();
    this.saveSoon();
  },
  removeTest(i) { this.tests.splice(i, 1); this.drawPanel(); this.saveSoon(); },

  // --- drawing ---
  keep(fn) { // redraw without losing the keyboard focus
    const k = document.activeElement?.dataset?.key;
    fn();
    if (k && !document.activeElement?.dataset?.key && document.activeElement === document.body) document.querySelector(`[data-key="${CSS.escape(k)}"]`)?.focus({ preventScroll: true });
  },
  drawView() { this.keep(() => { const v = $('#view'), y = v.scrollTop, x = v.scrollLeft; if (this.view === 'map') renderMap(this, v); else renderRacks(this, v); v.scrollTop = y; v.scrollLeft = x; }); },
  drawPanel() { this.keep(() => renderPanel(this, $('#panel'))); },
  draw() {
    document.body.dataset.mode = this.mode;
    const seg = (el, list, cur, fn, label) => fill(el, list.map(([k, t]) => h('button', { type: 'button', class: k === cur ? 'on' : '', 'aria-pressed': String(k === cur), 'data-key': `${label}:${k}`, onclick: () => fn(k) }, t)));
    this.keep(() => {
      seg($('#modes'), MODES, this.mode, m => this.setMode(m), 'mode');
      seg($('#views'), [['racks', 'Racks'], ['map', 'Map']], this.view, v => { this.view = v; if (v === 'racks' && this.site === 'all') this.site = 'hq'; this.draw(); this.saveSoon(); }, 'view');
      const build = this.mode === 'build';
      $('#sites').hidden = build;
      if (!build) seg($('#sites'), this.view === 'map' ? [['all', 'Everything'], ...SITES] : SITES, this.site, x => { this.site = x; this.draw(); this.saveSoon(); }, 'site');
    });
    this.drawLoose();
    this.drawView();
    this.drawPanel();
    this.bar();
  },
  welcomed() { this.seen = true; this.saveSoon(); },
};

// --- theme: follows the device until the visitor chooses ---
function theme(next) {
  const root = document.documentElement, cur = root.dataset.theme;
  if (next) { root.dataset.theme = cur === 'dark' ? 'light' : 'dark'; store.set('theme', root.dataset.theme); }
  const t = root.dataset.theme === 'dark' ? 'light' : 'dark';
  $('#theme').setAttribute('aria-label', `Switch to ${t} mode`);
  $('#theme').title = `Switch to ${t} mode`;
  $('#theme').textContent = t === 'light' ? '\u2600' : '\u263e';
}

function start() {
  theme();
  $('#theme').addEventListener('click', () => theme(true));
  matchMedia('(prefers-color-scheme: dark)').addEventListener('change', e => { if (!store.get('theme')) { document.documentElement.dataset.theme = e.matches ? 'dark' : 'light'; theme(); } });
  $('#reset').addEventListener('click', () => app.reset());
  $('#export').addEventListener('click', () => exportDialog(app));
  $('#about').addEventListener('click', () => about(app));
  addEventListener('keydown', e => { if (e.key === 'Escape' && app.cabling) app.stopCable(); });
  addEventListener('pagehide', () => app.save());
  let rt;
  new ResizeObserver(() => { clearTimeout(rt); rt = setTimeout(() => { if (app.view === 'racks') drawCables(app, $('#view')); }, 60); }).observe($('#view'));
  sizer();
  let ui = {};
  try { ui = JSON.parse(store.get('ui') || '{}') || {}; } catch { /* start with the defaults */ }
  app.seen = ui.seen === true;
  app.view = ui.view === 'map' || (!ui.view && innerWidth <= 820) ? 'map' : 'racks';
  if ([...SITES.map(x => x[0]), 'all'].includes(ui.site)) app.site = ui.site;
  app.dock = new Dock({ get net() { return app.net; }, explain: d => app.explain(d), afterInput: () => app.afterInput() });
  app.setMode(MODES.some(m => m[0] === ui.mode) ? ui.mode : 'tickets');
  if (location.hash === '#demo') { history.replaceState(null, '', location.pathname); app.seen = true; app.demo(); } // once, so a refresh keeps the work
  else if (!app.seen) welcome(app);
}
// Drag, or use the arrow keys, to make the console area taller.
function sizer() {
  const g = $('#grip'), set = v => document.documentElement.style.setProperty('--dock', `${Math.max(120, Math.min(innerHeight - 220, v))}px`);
  g.addEventListener('pointerdown', e => { g.setPointerCapture(e.pointerId); const y = e.clientY, hgt = $('#dock').offsetHeight, mv = m => set(hgt + y - m.clientY); g.addEventListener('pointermove', mv); g.addEventListener('pointerup', () => g.removeEventListener('pointermove', mv), { once: true }); });
  g.addEventListener('keydown', e => { const d = { ArrowUp: 24, ArrowDown: -24 }[e.key]; if (d) { e.preventDefault(); set($('#dock').offsetHeight + d); } });
}
window.tslab = app;
start();
