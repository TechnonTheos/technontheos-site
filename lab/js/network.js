// The network being worked on: devices, cables, power, saved configs, logs, save and load.
// Change something, call touch(), and read .S for the settled result.
import { makeMac, n2ip, shortIf, macDots } from './util.js';
import { MODELS, isIos, isHost } from './models.js';
import { Config } from './config.js';
import { solve } from './solve.js';
import { renew, service } from './packet.js';

const MAX_LOG = 160;
export const freshRt = () => ({ err: {}, ps: {}, arp: {}, log: [], lease: null, leases: {}, snoop: {}, nat: [], acl: {}, hsrp: {}, flap: {}, nd: {}, files: [], msgs: [], up: false, dhcpWhy: null, boot: Date.now() });

const V6 = { v6: 'auto', ip6: '', gw6: '' }; // v6: auto, static or off
export function defaultHost(kind) {
  if (kind === 'pc') return { dhcp: true, ip: '', mask: '', gw: '', dns: '', ...V6 };
  if (kind === 'laptop') return { dhcp: true, ip: '', mask: '', gw: '', dns: '', ssid: '', psk: '', ...V6 };
  if (kind === 'ap') return { dhcp: true, adapter: false };
  if (kind === 'wlc') return { dhcp: false, ip: '', mask: '', gw: '', ssid: '', psk: '', lag: false };
  if (kind === 'server') {
    return { dhcp: false, ip: '', mask: '', gw: '', dns: '', ...V6,
      services: { tftp: { on: false }, ntp: { on: false }, syslog: { on: false }, dhcp: { on: false, pools: [] }, dns: { on: false, records: [] }, http: { on: false, title: '', text: '' } } };
  }
  return null;
}

export class Network {
  constructor() {
    this.devices = new Map();
    this.links = [];
    this.racks = [];
    this.n = 1;
    this.dirty = true;
    this._S = null;
    this.prev = null;
    this.subs = new Set();
    this.out = new Map(); // log lines waiting to go to a syslog server
  }

  // --- building ---
  addDevice(model, name, o = {}) {
    const m = MODELS[model];
    if (!m) throw new Error('Unknown equipment: ' + model);
    const id = o.id || `${name}#${this.n++}`;
    if (this.devices.has(id)) throw new Error('Two devices have the same ID: ' + id);
    const dev = { id, name, model, kind: m.kind, power: o.power ?? true, mac: o.mac || makeMac(id), cfg: null, startup: null, host: null, provider: !!o.provider, group: o.group || null, rt: freshRt() };
    if (isIos(m.kind)) {
      dev.cfg = o.cfg || Config.factory(model);
      if (!o.cfg) dev.cfg.set('', 'hostname ' + name);
      dev.startup = o.startup || dev.cfg.clone();
    } else if (isHost(m.kind)) dev.host = Object.assign(defaultHost(m.kind), o.host);
    this.devices.set(id, dev);
    this.touch();
    return dev;
  }
  removeDevice(id) {
    this.links = this.links.filter(l => l.a.id !== id && l.b.id !== id);
    this.devices.delete(id);
    for (const r of this.racks) r.slots = r.slots.filter(s => s.id !== id);
    this.touch();
  }
  get(id) { return this.devices.get(id); }
  linkAt(id, port) { return this.links.find(l => (l.a.id === id && l.a.port === port) || (l.b.id === id && l.b.port === port)) || null; }
  // Returns the new cable, or a string saying why it can't be plugged in.
  connect(a, ap, b, bp) {
    const A = this.get(a), B = this.get(b);
    if (!A || !B) return 'That device isn\'t here any more.';
    for (const [D, p] of [[A, ap], [B, bp]]) {
      if (!MODELS[D.model].ports.includes(p)) return `${D.name} has no port ${p}.`;
      if (this.linkAt(D.id, p)) return `${shortIf(p)} on ${D.name} already has a cable. Unplug it first.`;
    }
    if (a === b && ap === bp) return 'A cable needs two different ports.';
    const link = { id: 'c' + this.n++, a: { id: a, port: ap }, b: { id: b, port: bp } };
    this.links.push(link);
    this.touch();
    return link;
  }
  disconnect(id) {
    const l = this.links.find(x => x.id === id);
    this.links = this.links.filter(x => x.id !== id);
    this.touch();
    return l;
  }
  portMac(dev, port) {
    const ports = MODELS[dev.model].ports;
    if (ports.length <= 1) return dev.mac;
    const n = (parseInt(dev.mac.slice(6), 16) + ports.indexOf(port) + 1) & 0xffffff;
    return dev.mac.slice(0, 6) + n.toString(16).padStart(6, '0');
  }

  // --- power and saved configs ---
  setPower(id, on) {
    const d = this.get(id);
    if (!d || d.power === on) return;
    d.power = on;
    if (on && d.cfg) this.boot(d);
    if (!on) { const { leases, files, msgs } = d.rt; d.rt = Object.assign(freshRt(), { leases, files, msgs }); }
    this.touch();
  }
  boot(d) {
    d.cfg = d.startup ? d.startup.clone() : Config.factory(d.model);
    const leases = d.rt.leases;
    d.rt = freshRt();
    d.rt.leases = leases; // addresses handed out stay the same after a restart, so clients keep working
    this.log(d, '%SYS-5-RESTART: System restarted --');
    this.touch();
  }
  save(d) { d.startup = d.cfg.clone(); }
  unsaved(d) { return !!d.cfg && (!d.startup || d.startup.canon() !== d.cfg.canon()); }

  // --- settling ---
  touch() { this.dirty = true; }
  get S() { if (this.dirty) this.settle(); else if (this.out.size) this.sendLogs(); return this._S; }
  on(fn) { this.subs.add(fn); return () => this.subs.delete(fn); }
  settle() {
    let S;
    const ev = [];
    for (let i = 0; i < 6; i++) {
      S = solve(this);
      ev.push(...S.ev);
      for (const d of this.devices.values()) if (d.cfg) d.name = d.cfg.get('', 'hostname') || d.name;
      if (!this.askDhcp(S)) break;
    }
    this._S = S;
    this.dirty = false;
    for (const D of S.d.values()) {
      const rt = D.dev.rt;
      rt.hsrp = Object.fromEntries(D.hsrp.map(h => [h.I.name + ':' + h.g.g, h.state]));
      rt.flap = {};
    }
    const now = brief(S);
    for (const e of ev) { const d = this.get(e.id); if (d) this.log(d, e.t); }
    // Saved work picks up where it left off, so nothing is logged as if it had just happened.
    if (this.prev || !this.restored) this.compare(this.prev, now, S);
    this.prev = now;
    this.sendLogs();
    for (const fn of this.subs) fn(S);
    return S;
  }
  // PCs ask for an address when their link comes up. Access points keep trying.
  askDhcp(S) {
    const ask = [];
    let lost = false;
    for (const D of S.d.values()) {
      const d = D.dev;
      if (!d.host?.dhcp) continue;
      const I = D.l3[0], P = D.ports.get(I.name);
      const bounced = P?.far && S.d.get(P.far.id).dev.rt.flap[P.far.port];
      if (!I.up) {
        d.rt.up = false;
        if (d.rt.lease) { d.rt.lease = null; lost = true; }
        d.rt.dhcpWhy = null;
      } else if (!d.rt.up || (bounced && !d.rt.bounced) || (D.kind === 'ap' && !d.rt.lease)) ask.push(D);
      d.rt.bounced = !!bounced && I.up;
    }
    if (!ask.length) return lost;
    const ap = ask.filter(D => D.kind === 'ap');
    let got = lost;
    for (const D of ap.length && ap.some(x => !x.dev.rt.up) ? ap : ask) {
      const before = D.dev.rt.lease?.ip;
      D.dev.rt.up = true;
      const r = renew(S, D);
      if (r.ok || before) got = got || r.lease?.ip !== before;
    }
    return got || (ap.length > 0 && ask.length > ap.length && ap.every(x => x.dev.rt.up));
  }
  // ipconfig /renew. Returns {ok, lease, why}
  renew(id) {
    const r = renew(this.S, this.S.d.get(id));
    this.touch();
    return r;
  }
  renewAll(ids) {
    const S = this.S, out = ids.map(id => renew(S, S.d.get(id)));
    this.touch();
    return out;
  }

  // --- log messages ---
  log(d, text) {
    d.rt.log.push({ t: Date.now(), text });
    if (d.rt.log.length > MAX_LOG) d.rt.log.splice(0, d.rt.log.length - MAX_LOG);
    if (this.onLog) this.onLog(d, text);
    if (d.cfg) this.out.set(d.id, [...(this.out.get(d.id) || []), text].slice(-20));
  }
  // Messages reach a syslog server only if the device can reach it once the network has settled.
  sendLogs() {
    const S = this._S, all = [...this.out];
    this.out.clear();
    for (const [id, list] of all) {
      const D = S.d.get(id);
      if (!D?.on || !D.c) continue;
      for (const a of D.c.syslog) {
        const r = service(S, D, a, 'syslog');
        if (r.ok) { const m = r.at.dev.rt.msgs; m.push(...list.map(text => ({ t: Date.now(), from: D.dev.name, text }))); if (m.length > 200) m.splice(0, m.length - 200); }
      }
    }
  }
  compare(a, b, S) {
    for (const [id, n] of b) {
      const d = this.get(id), o = a?.get(id), say = t => this.log(d, t);
      if (!d.cfg || !n.on) continue;
      const was = o?.on ? o : { ifs: {}, nbr: {}, hsrp: {}, once: {} };
      for (const [i, s] of Object.entries(n.ifs)) {
        const p = was.ifs[i];
        if (p === s || (p === undefined && s !== 'up')) continue;
        if (/^(Vlan|Loop|Port)/.test(i) || i.includes('.')) { say(`%LINEPROTO-5-UPDOWN: Line protocol on Interface ${i}, changed state to ${s === 'up' ? 'up' : 'down'}`); continue; }
        if (s === 'shut') say(`%LINK-5-CHANGED: Interface ${i}, changed state to administratively down`);
        else if (s === 'up' || p === 'up') say(`%LINK-3-UPDOWN: Interface ${i}, changed state to ${s === 'up' ? 'up' : 'down'}`);
        if (s === 'up' || p === 'up') say(`%LINEPROTO-5-UPDOWN: Line protocol on Interface ${i}, changed state to ${s === 'up' ? 'up' : 'down'}`);
      }
      for (const k in was.nbr) if (!n.nbr[k] && was.nbr[k].st === 'FULL') {
        const x = was.nbr[k];
        say(`%OSPF-5-ADJCHG: Process ${x.pid}, Nbr ${x.rid} on ${x.if} from FULL to DOWN, Neighbor Down: ${n.ifs[x.if] === 'up' ? 'Dead timer expired' : 'Interface down or detached'}`);
      }
      for (const k in n.nbr) if (n.nbr[k].st === 'FULL' && was.nbr[k]?.st !== 'FULL') {
        const x = n.nbr[k];
        say(`%OSPF-5-ADJCHG: Process ${x.pid}, Nbr ${x.rid} on ${x.if} from LOADING to FULL, Loading Done`);
      }
      for (const k in n.hsrp) {
        const [i, g] = k.split(':'), p = was.hsrp[k] || 'Init', s = n.hsrp[k];
        if (p !== s) say(`%HSRP-5-STATECHANGE: ${i} Grp ${g} state ${p} -> ${s}`);
      }
      for (const k in n.once) if (!was.once[k]) say(k);
      if (!o?.on) for (const h of S.d.get(id).c.syslog) say(`%SYS-6-LOGGINGHOST_STARTSTOP: Logging to host ${n2ip(h)} port 514 started`);
    }
  }

  // --- save and load ---
  toJSON() {
    return {
      app: 'ts-lab', v: 1, n: this.n, racks: this.racks, links: this.links,
      devices: [...this.devices.values()].map(d => ({
        id: d.id, name: d.name, model: d.model, power: d.power, mac: d.mac, provider: d.provider, group: d.group, host: d.host,
        cfg: d.cfg?.toJSON() || null, startup: d.startup?.toJSON() || null,
        rt: { err: d.rt.err, ps: d.rt.ps, lease: d.rt.lease, leases: d.rt.leases, snoop: d.rt.snoop, hsrp: d.rt.hsrp, up: d.rt.up, dhcpWhy: d.rt.dhcpWhy, log: d.rt.log, files: d.rt.files, msgs: d.rt.msgs },
      })),
    };
  }
  // Checks everything before building, so a bad file changes nothing. Throws an Error in plain words.
  static fromJSON(o) {
    const bad = t => { throw new Error(t); };
    if (!o || typeof o !== 'object' || o.app !== 'ts-lab') bad('This isn\'t a TS Lab setup file.');
    if (o.v !== 1) bad('This file was made by a different version of the lab.');
    if (!Array.isArray(o.devices) || !Array.isArray(o.links) || !Array.isArray(o.racks || [])) bad('The file is missing its devices, cables or racks.');
    if (o.devices.length > 600 || o.links.length > 2000) bad('The file is too big for this simulator.');
    const net = new Network(), str = (x, n = 120) => String(x ?? '').slice(0, n), obj = x => (x && typeof x === 'object' && !Array.isArray(x) ? x : {});
    for (const d of o.devices) {
      const m = Object.hasOwn(MODELS, d?.model) ? MODELS[d.model] : null;
      if (!m || !d.id || !d.name) bad('The file has a device this simulator doesn\'t know.');
      const cfg = isIos(m.kind) ? Config.fromJSON(d.cfg) : null;
      if (cfg) for (const p of m.ports) if (!cfg.sec.has('interface ' + p)) bad(`The configuration of ${str(d.name)} doesn't fit its model.`);
      const dev = net.addDevice(d.model, str(d.name, 64), { id: str(d.id), power: d.power !== false, mac: /^[0-9a-f]{12}$/.test(d.mac) ? d.mac : undefined,
        provider: d.provider === true, group: d.group ? str(d.group) : null, cfg, startup: cfg && d.startup ? Config.fromJSON(d.startup) : undefined });
      if (dev.host) dev.host = cleanHost(m.kind, obj(d.host), str);
      if (cfg && !d.startup) dev.startup = null;
      const r = obj(d.rt);
      for (const k of ['err', 'ps', 'leases', 'snoop', 'hsrp']) dev.rt[k] = obj(r[k]);
      if (r.lease && Number.isInteger(r.lease.ip)) dev.rt.lease = { ip: r.lease.ip, mask: r.lease.mask >>> 0, gw: r.lease.gw ?? null, dns: r.lease.dns ?? null, domain: str(r.lease.domain), server: r.lease.server >>> 0, t: +r.lease.t || 0 };
      dev.rt.up = r.up === true;
      dev.rt.dhcpWhy = Array.isArray(r.dhcpWhy) ? r.dhcpWhy.map(x => str(x, 300)) : null;
      dev.rt.log = Array.isArray(r.log) ? r.log.slice(-MAX_LOG).map(x => ({ t: +x?.t || 0, text: str(x?.text, 400) })) : [];
      dev.rt.files = (Array.isArray(r.files) ? r.files : []).slice(0, 100).map(f => ({ name: str(f?.name, 80), from: str(f?.from, 64), size: +f?.size || 0, t: +f?.t || 0 }));
      dev.rt.msgs = (Array.isArray(r.msgs) ? r.msgs : []).slice(-200).map(m => ({ t: +m?.t || 0, from: str(m?.from, 64), text: str(m?.text, 400) }));
      for (const k in dev.rt.ps) { const p = obj(dev.rt.ps[k]); dev.rt.ps[k] = { dyn: Array.isArray(p.dyn) ? p.dyn.map(x => str(x, 12)) : [], viol: +p.viol || 0, last: p.last ? str(p.last, 12) : null, link: p.link ? str(p.link) : null }; }
      for (const k in dev.rt.err) dev.rt.err[k] = { cause: str(obj(dev.rt.err[k]).cause, 60), mac: dev.rt.err[k].mac ? str(dev.rt.err[k].mac, 12) : undefined };
    }
    for (const l of o.links) {
      const r = net.connect(str(l?.a?.id), str(l?.a?.port), str(l?.b?.id), str(l?.b?.port));
      if (typeof r === 'string') bad('The file has a cable that can\'t be plugged in. ' + r);
      if (l.id) r.id = str(l.id, 20);
    }
    net.racks = (o.racks || []).map(r => ({ id: str(r?.id, 40), name: str(r?.name, 60), u: Math.min(42, Math.max(6, +r?.u || 24)),
      slots: (Array.isArray(r?.slots) ? r.slots : []).filter(s => net.devices.has(s?.id)).map(s => ({ id: s.id, u: Math.max(1, +s.u || 1) })) }));
    net.n = Math.max(+o.n || 1, net.n, o.devices.length + o.links.length + 1);
    return net;
  }
}

function cleanHost(kind, h, str) {
  const out = defaultHost(kind);
  for (const k of Object.keys(out)) {
    if (k === 'services') continue;
    if (typeof out[k] === 'boolean') out[k] = h[k] === true; else out[k] = str(h[k], 64);
  }
  if ('v6' in out && !['auto', 'static', 'off'].includes(out.v6)) out.v6 = 'auto';
  if (kind === 'server') {
    const s = h.services || {}, list = (x, f) => (Array.isArray(x) ? x.slice(0, 100).map(f) : []);
    out.services = {
      tftp: { on: s.tftp?.on === true }, ntp: { on: s.ntp?.on === true }, syslog: { on: s.syslog?.on === true },
      dhcp: { on: s.dhcp?.on === true, pools: list(s.dhcp?.pools, p => ({ name: str(p?.name, 40), net: str(p?.net, 15), mask: str(p?.mask, 15), gw: str(p?.gw, 15), dns: str(p?.dns, 15), domain: str(p?.domain, 60), start: str(p?.start, 15), max: Math.min(1000, +p?.max || 200) })) },
      dns: { on: s.dns?.on === true, records: list(s.dns?.records, r => ({ name: str(r?.name, 100), ip: str(r?.ip, 15) })) },
      http: { on: s.http?.on === true, title: str(s.http?.title, 120), text: str(s.http?.text, 300) },
    };
  }
  return out;
}

// What the log compares between two settled states.
function brief(S) {
  const m = new Map();
  for (const D of S.d.values()) {
    if (!D.c) continue;
    const b = { on: D.on, ifs: {}, nbr: {}, hsrp: {}, once: {} };
    for (const P of D.ports.values()) b.ifs[P.name] = P.state === 'disabled' ? 'shut' : P.up ? 'up' : 'down';
    for (const I of D.l3) if (I.kind === 'svi' || I.kind === 'loop' || I.kind === 'sub') b.ifs[I.name] = I.up ? 'up' : 'down';
    for (const po of D.pos.values()) b.ifs[po.name] = po.up ? 'up' : 'down';
    for (const x of D.ospf?.ifs || []) for (const n of x.nbrs) b.nbr[x.I.name + '|' + n.X.D.ospf.rid] = { st: n.state, rid: n2ip(n.X.D.ospf.rid), if: x.I.name, pid: D.ospf.pid };
    for (const h of D.hsrp) {
      b.hsrp[h.I.name + ':' + h.g.g] = h.state;
      if (h.diff) b.once[`%HSRP-4-DIFFVIP1: ${h.I.name} Grp ${h.g.g} active routers virtual IP address ${n2ip(h.diff)} is different to the locally configured address ${n2ip(h.vip)}`] = 1;
    }
    for (const i of D.ospf?.issues || []) if (i.X.area !== 0 && i.peer.area === 0) b.once[`%OSPF-4-ERRRCV: Received invalid packet: mismatch area ID, from backbone area must be virtual-link but not found from ${n2ip(i.peer.I.ip)}, ${i.X.I.name}`] = 1;
    for (const p of S.pvid) if (p.id === D.dev.id) b.once[`%CDP-4-NATIVE_VLAN_MISMATCH: Native VLAN mismatch discovered on ${p.port} (${p.mine}), with ${p.far} ${p.farPort} (${p.theirs}).`] = 1;
    for (const I of D.l3) if (I.up && I.seg && I.ip !== null) {
      const o = S.segs.get(I.seg).ifs.find(x => x !== I && x.ip === I.ip);
      if (o) b.once[`%IP-4-DUPADDR: Duplicate address ${n2ip(I.ip)} on ${I.name}, sourced by ${macDots(o.mac)}`] = 1;
    }
    for (const po of D.pos.values()) for (const x of po.members) if (x.flag === 's') b.once[`%EC-5-CANNOT_BUNDLE2: ${shortIf(x.port)} is not compatible with ${shortIf(po.name)} and will be suspended (${x.why.replace('Suspended: ', '')})`] = 1;
    m.set(D.dev.id, b);
  }
  return m;
}
