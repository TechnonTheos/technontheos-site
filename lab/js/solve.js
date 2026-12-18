// Works out the state the whole network settles into: links, channels, spanning tree, VLAN
// segments, Wi-Fi, HSRP, OSPF and routing tables. It reads the network and returns a new result.
// The only things it changes are what real ports remember: err-disable and secure MAC addresses.
import { netOf, sameNet, len2mask, ip2n, n2ip, shortIf, macDots, cmpIf } from './util.js';
import { MODELS, isSwitch, isIos, portSpeed, capsOf } from './models.js';
import { compile, aclCheck } from './compile.js';
import { solve6 } from './v6.js';

export const nodeKey = (id, v) => id + '#' + v;
const key = (id, port) => id + '|' + port;

export function solve(net) {
  const S = { d: new Map(), far: new Map(), segs: new Map(), adj: new Map(), ev: [], poe: new Map() };
  for (const dev of net.devices.values()) {
    const kind = MODELS[dev.model].kind;
    let c = null;
    if (isIos(kind)) {
      if (!dev._c || dev._c.ver !== dev.cfg.ver || dev._cfg !== dev.cfg) { dev._c = compile(dev.cfg, capsOf(dev.model)); dev._cfg = dev.cfg; }
      c = dev._c;
    }
    S.d.set(dev.id, { dev, kind, c, on: dev.power, why: dev.power ? null : 'It is powered off', ports: new Map(), pos: new Map(), l2: new Map(), l3: [], rib: [], stp: new Map(), hsrp: [], ospf: null });
  }
  cables(net, S);
  power(net, S);
  for (let i = 0; i < 8; i++) {
    links(net, S);
    if (!protect(net, S)) break;
  }
  channels(S);
  layer2(S);
  spanningTree(S);
  segments(S);
  interfaces(net, S);
  hsrp(S);
  routing(S);
  solve6(S);
  return S;
}

// --- cables and power ---
function cables(net, S) {
  const at = new Map();
  for (const l of net.links) {
    at.set(key(l.a.id, l.a.port), { link: l, id: l.b.id, port: l.b.port });
    at.set(key(l.b.id, l.b.port), { link: l, id: l.a.id, port: l.a.port });
  }
  S.cable = at;
  for (const D of S.d.values()) for (const p of MODELS[D.dev.model].ports) {
    let f = at.get(key(D.dev.id, p)), n = 0;
    // A power injector passes data straight through.
    while (f && S.d.get(f.id)?.kind === 'injector' && n++ < 8) {
      f = at.get(key(f.id, f.port === 'Data-In' ? 'Power-Out' : 'Data-In'));
    }
    if (f && n && f.id === D.dev.id && f.port === p) f = null;
    S.far.set(key(D.dev.id, p), f || null);
  }
}
function power(net, S) {
  const used = new Map();
  for (const D of S.d.values()) {
    if (D.kind !== 'ap' || !D.on) continue;
    const need = MODELS[D.dev.model].needs;
    if (D.dev.host.adapter) { D.powerBy = 'power adapter'; continue; }
    const near = S.cable.get(key(D.dev.id, MODELS[D.dev.model].ports[0]));
    const src = near && S.d.get(near.id), poe = src && MODELS[src.dev.model].poe;
    const no = why => { D.on = false; D.why = why; };
    if (!near) { no('It has no power adapter and no cable to a PoE port'); continue; }
    if (!poe) { no(`${src.dev.name} doesn't supply power on its ports, and there is no power adapter`); continue; }
    if (!src.on) { no(`${src.dev.name} is powered off`); continue; }
    if (src.kind === 'injector') {
      if (near.port !== 'Power-Out') { no('It is plugged into the injector\'s data port. Use the Power-Out port'); continue; }
    } else {
      const f = src.c.ifs.get(near.port), idx = MODELS[src.dev.model].ports.indexOf(near.port);
      if (idx >= poe.ports) { no(`${shortIf(near.port)} on ${src.dev.name} is an uplink port without PoE`); continue; }
      if (f.shut) { no(`${shortIf(near.port)} on ${src.dev.name} is shut down, so it supplies no power`); continue; }
      if (!f.poe) { no(`${shortIf(near.port)} on ${src.dev.name} is set to "power inline never"`); continue; }
    }
    if (need > poe.std) { no(`It needs ${need} W, and ${shortIf(near.port)} on ${src.dev.name} supplies ${poe.std} W at most. Use an 802.3at injector or a power adapter`); continue; }
    const grant = need > 15.4 ? 30 : 15.4, sum = (used.get(near.id) || 0) + grant;
    if (sum > poe.budget) { no(`${src.dev.name} has no PoE budget left`); continue; }
    used.set(near.id, sum);
    D.powerBy = src.dev.name + ' PoE';
    S.poe.set(key(near.id, near.port), { watts: grant, dev: D.dev });
  }
}

function links(net, S) {
  const end = (D, port) => {
    if (!D.on) return 'off';
    const f = D.c?.ifs.get(port);
    if (D.dev.rt.err[port]) return f?.shut ? 'shut' : 'err';
    return f?.shut ? 'shut' : null;
  };
  for (const D of S.d.values()) for (const p of MODELS[D.dev.model].ports) {
    const f = S.far.get(key(D.dev.id, p)), cable = S.cable.get(key(D.dev.id, p)) || null;
    const P = { name: p, link: cable?.link || null, far: f, up: false, state: 'notconnect', why: '', speed: 0 };
    D.ports.set(p, P);
    const mine = end(D, p), E = f && S.d.get(f.id), theirs = f && end(E, f.port);
    if (mine === 'off') P.why = D.why;
    else if (mine === 'shut') { P.state = 'disabled'; P.why = 'This port is shut down'; }
    else if (mine === 'err') { P.state = 'err-disabled'; P.why = `This port is err-disabled (${D.dev.rt.err[p].cause})`; }
    else if (!cable) P.why = 'No cable is plugged in';
    else if (!f) P.why = 'The other end of the injector has no cable';
    else if (theirs === 'off') P.why = `${E.dev.name} has no power`;
    else if (theirs === 'shut') P.why = `${shortIf(f.port)} on ${E.dev.name} is shut down`;
    else if (theirs === 'err') P.why = `${shortIf(f.port)} on ${E.dev.name} is err-disabled`;
    else {
      const sa = D.c?.ifs.get(p)?.speed, sb = E.c?.ifs.get(f.port)?.speed, ma = sa || portSpeed(p), mb = sb || portSpeed(f.port);
      if ((sa && sb && sa !== sb) || (sa && sa > portSpeed(f.port)) || (sb && sb > portSpeed(p))) {
        P.why = `The speeds don't match: ${sa || 'auto'} here, ${sb || 'auto'} on ${E.dev.name}`;
      } else { P.up = true; P.state = 'connected'; P.speed = Math.min(ma, mb); }
    }
  }
}

// --- BPDU Guard and port security. Returns true when a port was disabled. ---
function protect(net, S) {
  let hit = false;
  const disable = (D, p, cause, extra) => {
    D.dev.rt.err[p] = { cause, ...extra };
    hit = true;
  };
  for (const D of S.d.values()) {
    if (!isSwitch(D.kind) || !D.on) continue;
    for (const P of D.ports.values()) {
      const f = D.c.ifs.get(P.name), ps = (D.dev.rt.ps[P.name] ||= { dyn: [], viol: 0, last: null, link: null });
      if (!P.up) { ps.dyn = []; if (P.state !== 'err-disabled') ps.viol = 0; continue; }
      const E = S.d.get(P.far.id);
      if (!f.l2) continue;
      const guard = f.bpduguard ?? (D.c.bgDefault && (f.portfast || (D.c.pfDefault && f.mode === 'access')));
      if (guard && isSwitch(E.kind) && E.c.ifs.get(P.far.port).l2) {
        S.ev.push({ id: D.dev.id, t: `%SPANTREE-2-BLOCK_BPDUGUARD: Received BPDU on port ${P.name} with BPDU Guard enabled. Disabling port.` });
        S.ev.push({ id: D.dev.id, t: `%PM-4-ERR_DISABLE: bpduguard error detected on ${shortIf(P.name)}, putting ${shortIf(P.name)} in err-disable state` });
        disable(D, P.name, 'bpduguard');
        continue;
      }
      if (!f.ps.on) continue;
      if (ps.link !== P.link.id) { ps.link = P.link.id; ps.dyn = []; ps.viol = 0; }
      const mac = net.portMac(E.dev, P.far.port), known = [...f.ps.macs, ...f.ps.stickyMacs, ...ps.dyn];
      const taken = [...D.c.ifs.values()].find(o => o !== f && o.ps.on && o.access === f.access && (o.ps.macs.includes(mac) || o.ps.stickyMacs.includes(mac)));
      P.psBlock = false;
      ps.last = mac;
      if (known.includes(mac)) continue;
      if (!taken && known.length < f.ps.max) {
        if (f.ps.sticky) {
          D.dev.cfg.set('interface ' + P.name, 'switchport port-security mac-address sticky ' + macDots(mac));
          f.ps.stickyMacs.push(mac);
          D.c.ver = D.dev.cfg.ver;
        } else ps.dyn.push(mac);
        continue;
      }
      if (f.ps.viol === 'protect') { P.psBlock = true; continue; }
      const msg = `%PORT_SECURITY-2-PSECURE_VIOLATION: Security violation occurred, caused by MAC address ${macDots(mac)} on port ${P.name}.`;
      if (f.ps.viol === 'restrict') {
        if (!ps.viol) S.ev.push({ id: D.dev.id, t: msg });
        ps.viol = Math.max(1, ps.viol);
        P.psBlock = true;
        continue;
      }
      ps.viol = 1;
      S.ev.push({ id: D.dev.id, t: `%PM-4-ERR_DISABLE: psecure-violation error detected on ${shortIf(P.name)}, putting ${shortIf(P.name)} in err-disable state` });
      S.ev.push({ id: D.dev.id, t: msg });
      disable(D, P.name, 'psecure-violation', { mac });
    }
  }
  return hit;
}

// --- EtherChannel ---
const lacp = m => m === 'active' || m === 'passive', pagp = m => m === 'desirable' || m === 'auto';
export const chProto = m => (lacp(m) ? 'LACP' : pagp(m) ? 'PAgP' : '-');
function negotiates(a, b) {
  if (a === 'on' && b === 'on') return true;
  if (lacp(a) && lacp(b)) return a === 'active' || b === 'active';
  if (pagp(a) && pagp(b)) return a === 'desirable' || b === 'desirable';
  return false;
}
function sameL2(f, p) {
  if (f.l2 !== p.l2) return 'one is a switch port and the other is a routed port';
  if (!f.l2) return null;
  if (f.mode !== p.mode) return 'the switchport mode is different';
  if (f.mode === 'access') return f.access === p.access ? null : 'the access VLAN is different';
  if (f.nativeVlan !== p.nativeVlan) return 'the native VLAN is different';
  const s = x => (x.allowed ? [...x.allowed].sort((a, b) => a - b).join() : 'all');
  return s(f) === s(p) ? null : 'the allowed VLAN list is different';
}
function channels(S) {
  for (const D of S.d.values()) {
    if (!isSwitch(D.kind)) continue;
    for (const f of D.c.ifs.values()) {
      if (!f.ch) continue;
      const name = 'Port-channel' + f.ch.n;
      if (!D.pos.has(name)) D.pos.set(name, { name, n: f.ch.n, mode: f.ch.mode, members: [], up: false, speed: 0, peer: null });
      const P = D.ports.get(f.name), m = { port: f.name, mode: f.ch.mode, flag: 'D', held: true, why: P.why };
      D.pos.get(name).members.push(m);
      P.member = m;
      if (!P.up) continue;
      const E = S.d.get(P.far.id), g = isSwitch(E.kind) ? E.c.ifs.get(P.far.port) : null;
      const po = D.c.ifs.get(name), bad = po && sameL2(f, po);
      if (bad) { m.flag = 's'; m.why = `Suspended: compared with ${name}, ${bad}`; continue; }
      if (!g?.ch) {
        if (f.ch.mode === 'on') { m.flag = 'P'; m.held = false; m.peer = key(P.far.id, 'none'); m.why = ''; }
        else { m.flag = 'I'; m.held = false; m.why = `${E.dev.name} isn't running a channel on this cable, so the port works on its own`; }
        continue;
      }
      if (negotiates(f.ch.mode, g.ch.mode)) { m.flag = 'P'; m.held = false; m.peer = key(P.far.id, 'Port-channel' + g.ch.n); m.why = ''; continue; }
      m.flag = 'I';
      if (chProto(f.ch.mode) === chProto(g.ch.mode) && f.ch.mode !== 'on') { // both wait to be asked, so each cable works on its own
        m.held = false;
        m.why = `${chProto(f.ch.mode)} "${f.ch.mode}" on both ends only answers and never starts, so the cables aren't bundled and run separately`;
        continue;
      }
      m.why = `${chProto(f.ch.mode)} ${f.ch.mode} here and ${chProto(g.ch.mode)} ${g.ch.mode} on ${E.dev.name} can't form a channel`;
    }
  }
  // Both ends have to agree, and every member has to lead to the same channel.
  for (let pass = 0; pass < 2; pass++) for (const D of S.d.values()) for (const po of D.pos.values()) {
    const first = po.members.find(m => m.flag === 'P');
    for (const m of po.members) {
      if (m.flag !== 'P') continue;
      const P = D.ports.get(m.port), E = S.d.get(P.far.id), o = E.ports.get(P.far.port).member;
      const off = why => { m.flag = 's'; m.held = true; m.why = why; };
      if (m.peer !== first.peer) off('Suspended: it leads to a different channel than the other members');
      else if (P.speed !== D.ports.get(first.port).speed) off('Suspended: its speed is different from the other members');
      else if (o && o.flag !== 'P') off(`Suspended: ${E.dev.name} isn't bundling its end`);
    }
  }
  for (const D of S.d.values()) for (const po of D.pos.values()) {
    const ok = po.members.filter(m => m.flag === 'P');
    po.up = ok.length > 0 && !D.c.ifs.get(po.name)?.shut;
    po.speed = ok.reduce((s, m) => s + D.ports.get(m.port).speed, 0);
  }
}
// The interface that actually carries traffic for a physical port: itself, its channel, or none.
export function carrier(D, port) {
  const P = D.ports.get(port);
  if (!P.up) return null;
  if (!P.member) return port;
  if (P.member.held) return null;
  return P.member.flag === 'P' ? (D.c.ifs.get(port).ch && D.pos.get('Port-channel' + D.c.ifs.get(port).ch.n).up ? 'Port-channel' + D.c.ifs.get(port).ch.n : null) : port;
}

// --- switch ports: trunk or access, and which VLANs they carry ---
function layer2(S) {
  for (const D of S.d.values()) {
    if (!isSwitch(D.kind) || !D.on) continue;
    for (const P of D.ports.values()) {
      const name = carrier(D, P.name);
      if (!name) continue;
      const f = D.c.ifs.get(name);
      if (!f?.l2) continue;
      let L = D.l2.get(name);
      if (!L) {
        const E = S.d.get(P.far.id), far = isSwitch(E.kind) ? carrier(E, P.far.port) : P.far.port;
        const g = isSwitch(E.kind) && far ? E.c.ifs.get(far) : null;
        L = { name, f, phys: [], far: far ? { id: P.far.id, name: far } : null, sw: !!g?.l2, g, speed: 0, blocked: !!P.psBlock };
        L.trunk = f.mode === 'trunk' || (f.mode !== 'access' && !!g?.l2 && (g.mode === 'trunk' ? !g.noneg
          : g.mode === 'dynamic desirable' || (g.mode === 'dynamic auto' && f.mode === 'dynamic desirable')));
        const has = v => D.c.vlans.has(v);
        L.vlans = new Set(L.blocked ? [] : L.trunk ? [...D.c.vlans.keys()].filter(v => !f.allowed || f.allowed.has(v)) : has(f.access) ? [f.access] : []);
        D.l2.set(name, L);
      }
      L.phys.push(P.name);
      L.speed += P.speed;
    }
  }
}
export const untagged = L => (L.trunk ? L.f.nativeVlan : L.f.access);
// VLAN on the other side of a frame leaving L in VLAN v (null when the far side drops it).
function cross(L, v, M) {
  const tag = L.trunk && v !== L.f.nativeVlan ? v : 0;
  const w = tag === 0 ? untagged(M) : M.trunk ? (tag === M.f.nativeVlan ? null : tag) : null;
  return w !== null && M.vlans.has(w) ? w : null;
}

// --- spanning tree, one tree per VLAN ---
const stpCost = s => (s >= 10000 ? 2 : s >= 2000 ? 3 : s >= 1000 ? 4 : s >= 400 ? 8 : s >= 300 ? 9 : s >= 200 ? 12 : s >= 100 ? 19 : 100);
export function portNo(D, name) {
  const i = MODELS[D.dev.model].ports.indexOf(name);
  return i >= 0 ? i + 1 : 64 + +name.slice(12);
}
const cmp = (a, b) => { for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) return a[i] < b[i] ? -1 : 1; return 0; };
function spanningTree(S) {
  const nodes = new Map();
  S.pvid = [];
  for (const D of S.d.values()) if (isSwitch(D.kind) && D.on) for (const v of D.c.vlans.keys()) {
    nodes.set(nodeKey(D.dev.id, v), { D, v, bid: [(D.c.stpPrio.get(v) ?? 32768) + v, D.dev.mac], edges: [], ports: new Map(), rc: Infinity });
  }
  S.nodes = nodes;
  for (const N of nodes.values()) for (const L of N.D.l2.values()) if (L.vlans.has(N.v)) {
    const cost = L.f.cost ?? stpCost(L.speed);
    const E = { port: L.name, pid: [L.f.pprio, portNo(N.D, L.name)], cost, role: 'Desg', fwd: true, L, to: null };
    N.ports.set(L.name, E);
    if (!L.sw) continue;
    const X = S.d.get(L.far.id), M = X.l2.get(L.far.name);
    if (!M) continue;
    // Two trunks with different native VLANs: spanning tree blocks both of those VLANs.
    if (L.trunk && M.trunk && L.f.nativeVlan !== M.f.nativeVlan && (N.v === L.f.nativeVlan || N.v === M.f.nativeVlan)) {
      E.role = 'Desg'; E.fwd = false; E.inc = true;
      if (N.v === L.f.nativeVlan) S.pvid.push({ id: N.D.dev.id, port: L.name, mine: L.f.nativeVlan, theirs: M.f.nativeVlan, far: X.dev.name, farPort: M.name });
      continue;
    }
    const w = cross(L, N.v, M);
    if (w !== null) { E.to = { key: nodeKey(X.dev.id, w), port: M.name }; N.edges.push(E); }
  }
  const seen = new Set();
  for (const [k0, N0] of nodes) {
    if (seen.has(k0)) continue;
    const comp = [], st = [k0];
    seen.add(k0);
    while (st.length) {
      const N = nodes.get(st.pop());
      comp.push(N);
      for (const e of N.edges) if (!seen.has(e.to.key)) { seen.add(e.to.key); st.push(e.to.key); }
    }
    const root = comp.reduce((a, b) => (cmp(b.bid, a.bid) < 0 ? b : a));
    root.rc = 0;
    for (let ch = true; ch;) { // settle the cheapest cost to the root
      ch = false;
      for (const N of comp) for (const e of N.edges) {
        const c = nodes.get(e.to.key).rc + e.cost;
        if (c < N.rc) { N.rc = c; ch = true; }
      }
    }
    for (const N of comp) {
      N.root = root;
      let best = null;
      if (N !== root) for (const e of N.edges) {
        const M = nodes.get(e.to.key);
        if (M === N) continue;
        const t = [M.rc + e.cost, ...M.bid, ...M.ports.get(e.to.port).pid, ...e.pid];
        if (!best || cmp(t, best.t) < 0) best = { t, e };
      }
      N.rp = best?.e || null;
    }
    for (const N of comp) for (const e of N.edges) {
      const M = nodes.get(e.to.key), o = M.ports.get(e.to.port);
      const mine = cmp([N.rc, ...N.bid, ...e.pid], [M.rc, ...M.bid, ...o.pid]) < 0;
      if (mine) e.role = 'Desg';
      else if (N.rp === e) e.role = 'Root';
      else { e.role = M === N ? 'Back' : 'Altn'; e.fwd = false; }
    }
  }
  for (const N of nodes.values()) N.D.stp.set(N.v, N);
}

// --- segments: every place that shares one broadcast domain ---
function segments(S) {
  const par = new Map();
  const find = k => { while (par.get(k) !== k) { par.set(k, par.get(par.get(k))); k = par.get(k); } return k; };
  for (const k of S.nodes.keys()) { par.set(k, k); S.adj.set(k, []); }
  for (const [k, N] of S.nodes) for (const e of N.edges) {
    if (!e.fwd) continue;
    const o = S.nodes.get(e.to.key).ports.get(e.to.port);
    if (!o.fwd) continue;
    S.adj.get(k).push({ to: e.to.key, port: e.port, peerPort: e.to.port });
    par.set(find(k), find(e.to.key));
  }
  S.segOf = k => (par.has(k) ? find(k) : k);
}
function seg(S, id) {
  if (!S.segs.has(id)) S.segs.set(id, { id, ifs: [], vips: [] });
  return S.segs.get(id);
}
// Join an interface to its segment. tag: VLAN tag sent, or 0 for untagged.
function attach(S, D, I, port, tag) {
  const P = D.ports.get(port), E = S.d.get(P.far.id);
  if (isSwitch(E.kind)) {
    const name = carrier(E, P.far.port);
    if (!name) { I.why = `${shortIf(P.far.port)} on ${E.dev.name} isn't passing traffic`; return; }
    const L = E.l2.get(name);
    if (L) {
      const v = tag === 0 ? untagged(L) : L.trunk && tag !== L.f.nativeVlan ? tag : null;
      if (v === null || !L.vlans.has(v)) {
        I.l2why = v === null ? `${shortIf(name)} on ${E.dev.name} drops frames tagged for VLAN ${tag}`
          : L.blocked ? `Port security on ${E.dev.name} is blocking this device`
            : !E.c.vlans.has(v) ? `VLAN ${v} doesn't exist on ${E.dev.name}` : `VLAN ${v} isn't allowed on ${shortIf(name)} of ${E.dev.name}`;
        return;
      }
      I.node = nodeKey(E.dev.id, v);
      I.swPort = name;
      I.vlan = v;
      I.seg = S.segOf(I.node);
      seg(S, I.seg).ifs.push(I);
      return;
    }
  }
  const mine = isSwitch(D.kind) ? carrier(D, port) : port, theirs = isSwitch(E.kind) ? carrier(E, P.far.port) : P.far.port;
  I.seg = 'w:' + [key(D.dev.id, mine), key(E.dev.id, theirs)].sort().join('=') + ':' + tag;
  seg(S, I.seg).ifs.push(I);
}

function interfaces(net, S) {
  const add = (D, o) => {
    const I = { id: D.dev.id, D, up: false, why: '', l2why: '', seg: null, node: null, swPort: null, vlan: null, ip: null, mask: null, len: null, f: null, nat: null, mac: D.dev.mac, speed: 0, ...o };
    if (I.f) { I.ip = I.f.ip; I.mask = I.f.mask; I.len = I.f.len; I.nat = I.f.nat; }
    D.l3.push(I);
    return I;
  };
  for (const D of S.d.values()) {
    if (D.c) {
      for (const f of [...D.c.ifs.values()].sort((a, b) => cmpIf(a.name, b.name))) {
        const n = f.name;
        if (f.l2) continue;
        if (n.startsWith('Loopback')) { const I = add(D, { name: n, kind: 'loop', f }); I.up = D.on && !f.shut; I.why = f.shut ? 'It is shut down' : ''; continue; }
        if (n.startsWith('Vlan')) {
          const v = +n.slice(4), N = S.nodes.get(nodeKey(D.dev.id, v)), I = add(D, { name: n, kind: 'svi', f, vlan: v, speed: 1000 });
          if (!D.on) I.why = 'The switch is powered off';
          else if (f.shut) I.why = 'It is shut down';
          else if (!N) I.why = `VLAN ${v} doesn't exist on this switch`;
          else if (![...N.ports.values()].some(e => e.fwd)) I.why = `No active port carries VLAN ${v}`;
          else {
            I.up = true;
            I.node = nodeKey(D.dev.id, v);
            I.seg = S.segOf(I.node);
            seg(S, I.seg).ifs.push(I);
          }
          continue;
        }
        if (n.startsWith('Port-channel')) {
          const po = D.pos.get(n), I = add(D, { name: n, kind: 'phys', f, speed: po?.speed || 0 });
          I.up = D.on && !!po?.up;
          I.why = I.up ? '' : 'No member port is bundled';
          if (I.up) attach(S, D, I, po.members.find(m => m.flag === 'P').port, 0);
          continue;
        }
        const base = n.split('.')[0], P = D.ports.get(base), sub = n !== base;
        if (P.member && P.member.flag !== 'I') continue;
        const I = add(D, { name: n, kind: sub ? 'sub' : 'phys', f, mac: net.portMac(D.dev, base), speed: P.speed });
        I.up = P.up && !f.shut && !(P.member?.held);
        I.why = I.up ? '' : f.shut ? 'It is shut down' : P.why || P.member?.why;
        if (sub && !f.tag) { I.up = false; I.why = 'It has no VLAN tag (encapsulation dot1Q)'; }
        if (I.up) attach(S, D, I, base, sub && !f.native ? f.tag : 0);
      }
      continue;
    }
    if (D.kind === 'injector' || D.kind === 'laptop') continue;
    // PCs, servers, access points and controllers have one address.
    const h = D.dev.host, P = [...D.ports.values()].find(p => p.up) || [...D.ports.values()][0];
    const a = h.dhcp ? D.dev.rt.lease : h.ip ? { ip: ip2n(h.ip), mask: ip2n(h.mask), gw: h.gw ? ip2n(h.gw) : null, dns: h.dns ? ip2n(h.dns) : null } : null;
    const I = add(D, { name: P.name, kind: 'host', mac: net.portMac(D.dev, P.name), speed: P.speed, up: P.up, why: P.why });
    if (a) Object.assign(I, { ip: a.ip, mask: a.mask, gw: a.gw, dns: a.dns });
    if (D.kind === 'wlc') {
      D.lag = lagState(S, D);
      if (h.lag) { I.mac = net.portMac(D.dev, MODELS[D.dev.model].ports[0]); I.speed = D.lag.speed; }
      if (I.up && D.lag.why) { I.l2why = D.lag.why; continue; }
    }
    if (I.up) attach(S, D, I, P.name, 0);
  }
  wifi(net, S, add);
}

// A controller with LAG on uses all its ports as one link. It can't negotiate, so the switch needs
// "channel-group ... mode on". Returns the ports in use, and why it can't work if it can't.
function lagState(S, D) {
  const on = !!D.dev.host.lag, up = [...D.ports.values()].filter(p => p.up), r = { on, up: up.map(p => p.name), speed: up.reduce((n, p) => n + p.speed, 0), why: '' };
  const ends = up.map(p => { const E = S.d.get(p.far.id), sw = isSwitch(E.kind); return { E, name: sw ? carrier(E, p.far.port) : p.far.port, ch: sw ? E.c.ifs.get(p.far.port).ch : null }; });
  if (on && up.length > 1) {
    const sw = new Set(ends.map(e => e.E)), bad = ends.find(e => !e.name?.startsWith('Port-channel'));
    if (sw.size > 1) r.why = `LAG is on, but the cables go to ${[...sw].map(E => E.dev.name).join(' and ')}. All of them have to go to one switch`;
    else if (bad) r.why = bad.ch ? `LAG is on, but ${bad.E.dev.name} uses "mode ${bad.ch.mode}". The controller can't negotiate, so the switch needs "channel-group ${bad.ch.n} mode on"`
      : `LAG is on, but ${bad.E.dev.name} doesn't bundle every port to it. Put them all in one channel group with "mode on"`;
    else if (new Set(ends.map(e => e.name)).size > 1) r.why = `LAG is on, but the cables go to different port-channels on ${bad?.E.dev.name || ends[0].E.dev.name}`;
  } else if (!on && up.length > 1) {
    const po = ends.find((e, i) => e.name?.startsWith('Port-channel') && ends.some((o, j) => j !== i && o.E === e.E && o.name === e.name));
    if (po) r.why = `${po.E.dev.name} bundles its ports to the controller in ${po.name}, but LAG is off on the controller, so traffic is lost`;
  }
  return r;
}

function wifi(net, S, add) {
  S.aps = new Map();
  const wlcs = [...S.d.values()].filter(D => D.kind === 'wlc' && D.on);
  for (const D of S.d.values()) {
    if (D.kind !== 'ap') continue;
    const I = D.l3[0], r = { joined: null, why: '' };
    S.aps.set(D.dev.id, r);
    if (!D.on) r.why = D.why;
    else if (!I.up) r.why = I.why || 'Its cable has no link';
    else if (!I.seg) r.why = I.l2why;
    else if (!I.ip) r.why = 'It has no address yet, because DHCP gave it no answer';
    else {
      const w = wlcs.find(W => W.l3[0].up && W.l3[0].seg === I.seg && W.l3[0].ip && sameNet(W.l3[0].ip, I.ip, I.mask));
      if (w) r.joined = w.dev.id;
      else r.why = wlcs.find(W => W.lag.why)?.lag.why || (wlcs.length ? 'No controller is in its VLAN' : 'There is no controller with power');
    }
  }
  for (const D of S.d.values()) {
    if (D.kind !== 'laptop') continue;
    const h = D.dev.host, I = add(D, { name: 'Wireless0', kind: 'host', speed: 300 });
    const ap = [...S.aps].find(([, r]) => r.joined && S.d.get(r.joined).dev.host.ssid === h.ssid && h.ssid);
    const W = ap && S.d.get(ap[1].joined);
    if (!D.on) I.why = 'It is powered off';
    else if (!h.ssid) I.why = 'No Wi-Fi name is set';
    else if (!ap) I.why = `No access point is broadcasting "${h.ssid}"`;
    else if (W.dev.host.psk !== h.psk) I.why = `The passphrase for "${h.ssid}" is wrong`;
    else {
      const w = W.l3[0];
      I.up = true;
      I.ap = ap[0];
      Object.assign(I, { seg: w.seg, node: w.node, swPort: w.swPort, vlan: w.vlan });
      if (I.seg) seg(S, I.seg).ifs.push(I);
      const a = h.dhcp ? D.dev.rt.lease : h.ip ? { ip: ip2n(h.ip), mask: ip2n(h.mask), gw: h.gw ? ip2n(h.gw) : null, dns: h.dns ? ip2n(h.dns) : null } : null;
      if (a) Object.assign(I, { ip: a.ip, mask: a.mask, gw: a.gw, dns: a.dns });
    }
  }
}

// --- HSRP ---
const permits = (I, pkt) => !I.f?.aclIn || aclCheck(I.D.c.acls.get(I.f.aclIn), pkt).permit;
export const vMac = (v, g) => (v === 2 ? '00000c9ff' + g.toString(16).padStart(3, '0') : '00000c07ac' + g.toString(16).padStart(2, '0'));
function hsrp(S) {
  for (const D of S.d.values()) for (const I of D.l3) if (I.f) for (const g of I.f.hsrp.values()) {
    if (!g.on) continue;
    D.hsrp.push({ I, g, v: I.f.hsrpV, state: 'Init', vip: g.vip, active: null, standby: null, diff: null });
  }
  for (const s of S.segs.values()) {
    const groups = new Map();
    for (const I of s.ifs) for (const h of I.D.hsrp) if (h.I === I && I.ip) {
      const k = h.v + ':' + h.g.g;
      if (!groups.has(k)) groups.set(k, []);
      groups.get(k).push(h);
    }
    for (const all of groups.values()) {
      // A router that hears nobody better is Active. An access list can make a router deaf in one direction only.
      const hears = (a, b) => permits(a.I, { src: b.I.ip, dst: ip2n(a.v === 2 ? '224.0.0.102' : '224.0.0.2'), proto: 'udp', sport: 1985, dport: 1985 });
      all.sort((x, y) => y.g.prio - x.g.prio || y.I.ip - x.I.ip);
      // Without preempt, the router that was Active keeps the role.
      const was = all.find(h => h.I.D.dev.rt.hsrp[h.I.name + ':' + h.g.g] === 'Active');
      if (was && was !== all[0] && !all[0].g.preempt) all.unshift(...all.splice(all.indexOf(was), 1));
      const known = all.find(h => h.vip)?.vip;
      if (!known) { all.forEach(h => { h.state = 'Learn'; }); continue; }
      for (const h of all) {
        const act = all.find(o => o !== h && o.state === 'Active' && hears(h, o));
        if (!act) {
          h.state = 'Active';
          h.vip ||= known;
          h.active = h;
          s.vips.push({ ip: h.vip, I: h.I, h, mac: vMac(h.v, h.g.g) });
          continue;
        }
        h.active = act;
        h.vip ||= act.vip;
        if (h.vip !== act.vip) h.diff = act.vip;
        h.state = act.standby ? 'Listen' : 'Standby';
        act.standby ||= h;
      }
      for (const h of all) if (h.state === 'Standby') h.standby = h; else if (h.state === 'Listen') h.standby = h.active.standby;
    }
  }
}

// --- OSPF and routing tables ---
export function lookup(rib, ip) {
  for (const r of rib) if (((ip ^ r.net) & len2mask(r.len)) >>> 0 === 0) return r;
  return null;
}
const ribSort = (a, b) => b.len - a.len || a.net - b.net;

function routing(S) {
  const R = [...S.d.values()].filter(D => D.on && D.c && D.c.routing);
  for (const D of S.d.values()) {
    if (!D.on) continue;
    D.conn = [];
    for (const I of D.l3) {
      if (!I.up || I.ip === null) continue;
      const n = netOf(I.ip, I.mask), len = I.len ?? [...Array(33).keys()].find(l => len2mask(l) === I.mask);
      if (len < 32) D.conn.push({ net: n, len, proto: 'C', ad: 0, metric: 0, nhs: [{ ip: null, if: I }] });
      if (D.c) D.conn.push({ net: I.ip, len: 32, proto: len === 32 ? 'C' : 'L', ad: 0, metric: 0, nhs: [{ ip: null, if: I }] });
    }
    if (D.c && D.c.routing) { D.base = withStatics(D, D.conn); continue; }
    // Anything that isn't routing uses its default gateway.
    const I = D.l3.find(x => x.up && x.ip !== null), gw = D.c ? D.c.gw : I?.gw;
    D.rib = [...D.conn];
    if (gw) {
      const out = D.l3.find(x => x.up && x.ip !== null && sameNet(x.ip, gw, x.mask));
      if (out) D.rib.push({ net: 0, len: 0, proto: 'G', ad: 1, metric: 0, nhs: [{ ip: gw, if: out }] });
    }
    D.rib.sort(ribSort);
  }
  ospf(S, R);
  for (const D of R) D.rib = withStatics(D, [...D.conn, ...(D.ospf?.routes || [])]);
}
// Add static routes whose next hop can be reached, then keep the best route to each network.
function withStatics(D, start) {
  const best = list => {
    const m = new Map();
    for (const r of list) {
      const k = r.net + '/' + r.len, o = m.get(k);
      if (!o || r.ad < o.ad) m.set(k, r);
      else if (r.ad === o.ad && r.proto === 'S' && o.proto === 'S') m.set(k, { ...o, nhs: [...o.nhs, ...r.nhs], texts: [...(o.texts || []), ...(r.texts || [])] });
    }
    return [...m.values()].sort(ribSort);
  };
  let rib = best(start);
  const done = new Set();
  for (let i = 0; i < 6; i++) {
    const add = [];
    for (const s of D.c.statics) {
      if (done.has(s)) continue;
      let nhs = null;
      if (s.if) {
        const I = D.l3.find(x => x.name === s.if);
        if (s.if === 'Null0') nhs = [{ ip: null, if: { name: 'Null0', D, ip: null, null0: true } }];
        else if (I?.up && I.ip !== null) nhs = [{ ip: s.nh, if: I }];
      } else {
        const v = lookup(rib, s.nh);
        if (v && v.len > 0 && v.proto !== 'L' && !(v.net === s.net && v.len === s.len)) nhs = v.proto === 'C' ? [{ ip: s.nh, if: v.nhs[0].if }] : v.nhs;
      }
      if (!nhs) continue;
      done.add(s);
      add.push({ net: s.net, len: s.len, proto: 'S', ad: s.ad, metric: 0, nhs: nhs.map(h => ({ ...h, via: s.nh })), texts: [s.text] });
    }
    if (!add.length) break;
    rib = best([...rib, ...add]);
  }
  return rib;
}

function ospf(S, R) {
  const all = [];
  for (const D of R) {
    const o = D.c.ospf;
    const direct = [...D.c.ifs.values()].some(f => f.ospf.area !== undefined);
    if (!o) { if (direct) D.ospfNote = 'ip ospf area lines need a router ospf process'; continue; }
    const ips = k => D.l3.filter(I => I.ip !== null && I.up && (k ? I.kind === 'loop' : true)).map(I => I.ip);
    const rid = o.rid ?? (ips(true).length ? Math.max(...ips(true)) : ips(false).length ? Math.max(...ips(false)) : null);
    D.ospf = { pid: o.pid, rid, ifs: [], routes: [], issues: [], asbr: false, o };
    if (rid === null) continue;
    for (const I of D.l3) {
      if (I.ip === null) continue;
      let area = I.f.ospf.pid === o.pid ? I.f.ospf.area : undefined;
      if (area === undefined) area = o.nets.find(n => ((I.ip ^ n.n) & ~n.w) >>> 0 === 0)?.area;
      if (area === undefined) continue;
      const bw = I.f.bw ? I.f.bw / 1000 : I.kind === 'loop' ? 8000 : I.kind === 'svi' ? 1000 : I.speed || portSpeed(I.name);
      const hello = I.f.ospf.hello ?? 10;
      const X = { I, D, area, cost: I.f.ospf.cost ?? (I.kind === 'loop' ? 1 : Math.max(1, Math.floor(o.ref / bw))), type: I.kind === 'loop' ? 'loop' : I.f.ospf.net || 'broadcast',
        hello, dead: I.f.ospf.dead ?? hello * 4, prio: I.f.ospf.prio ?? 1, passive: o.passiveDef ? !o.active.has(I.name) : o.passive.has(I.name), nbrs: [], dr: null, bdr: null, state: I.up ? 'DR' : 'DOWN', net: null };
      if (I.kind === 'loop') X.state = 'LOOP'; else if (I.up && X.type === 'p2p') X.state = 'P2P';
      D.ospf.ifs.push(X);
      all.push(X);
    }
  }
  const bySeg = new Map();
  for (const X of all) if (X.I.up && X.I.seg && X.type !== 'loop') {
    if (!bySeg.has(X.I.seg)) bySeg.set(X.I.seg, []);
    bySeg.get(X.I.seg).push(X);
  }
  const graph = new Map(), nets = [];
  for (const D of R) graph.set(D, []);
  for (const list of bySeg.values()) {
    const live = list.filter(X => !X.passive);
    const why = (a, b) => {
      if (a.D.ospf.rid === b.D.ospf.rid) return `both routers use router ID ${n2ip(a.D.ospf.rid)}`;
      if (a.area !== b.area) return `area ${a.area} here, area ${b.area} there`;
      if (!sameNet(a.I.ip, b.I.ip, a.I.mask) || (a.I.mask !== b.I.mask && a.type !== 'p2p')) return 'the two addresses aren\'t in the same subnet';
      if (a.hello !== b.hello) return `hello timer ${a.hello} here, ${b.hello} there`;
      if (a.dead !== b.dead) return `dead timer ${a.dead} here, ${b.dead} there`;
      const p = (x, y) => permits(x.I, { src: y.I.ip, dst: ip2n('224.0.0.5'), proto: 'ospf' });
      if (!p(a, b)) return `access list ${a.I.f.aclIn} on ${a.I.name} blocks OSPF`;
      if (!p(b, a)) return `access list ${b.I.f.aclIn} on ${b.D.dev.name} blocks OSPF`;
      return null;
    };
    const ok = new Map(live.map(x => [x, []]));
    for (let i = 0; i < live.length; i++) for (let j = i + 1; j < live.length; j++) {
      const a = live[i], b = live[j], w = why(a, b);
      if (w) { a.D.ospf.issues.push({ X: a, peer: b, why: w }); b.D.ospf.issues.push({ X: b, peer: a, why: why(b, a) || w }); } else { ok.get(a).push(b); ok.get(b).push(a); }
    }
    for (const a of live) for (const b of ok.get(a)) {
      if (a.type === 'p2p' && b.type === 'p2p') {
        a.nbrs.push({ X: b, state: 'FULL', role: '-' });
        graph.get(a.D).push({ to: b.D, cost: a.cost, nh: { ip: b.I.ip, if: a.I } });
      } else if (a.type !== b.type) {
        a.nbrs.push({ X: b, state: 'FULL', role: a.type === 'p2p' ? '-' : 'DR' });
        a.D.ospf.issues.push({ X: a, peer: b, why: 'one side is point-to-point and the other is broadcast, so no routes are exchanged' });
      }
    }
    // Broadcast links elect a DR and BDR. Always worked out from a cold start: highest priority, then highest router ID.
    const bc = live.filter(x => x.type === 'broadcast'), seen = new Set();
    for (const x0 of bc) {
      if (seen.has(x0)) continue;
      const g = [], st = [x0];
      seen.add(x0);
      while (st.length) { const x = st.pop(); g.push(x); for (const y of ok.get(x)) if (y.type === 'broadcast' && !seen.has(y)) { seen.add(y); st.push(y); } }
      const el = g.filter(x => x.prio > 0).sort((a, b) => b.prio - a.prio || b.D.ospf.rid - a.D.ospf.rid);
      const dr = el[0] || null, bdr = el[1] || null;
      for (const x of g) {
        x.dr = dr; x.bdr = bdr;
        x.state = x === dr ? 'DR' : x === bdr ? 'BDR' : 'DROTHER';
        for (const y of ok.get(x)) if (y.type === 'broadcast') {
          const full = dr && [x, y].some(z => z === dr || z === bdr);
          x.nbrs.push({ X: y, state: full ? 'FULL' : '2WAY', role: y === dr ? 'DR' : y === bdr ? 'BDR' : 'DROTHER' });
        }
      }
      if (dr && g.length > 1) {
        const N = { net: netOf(dr.I.ip, dr.I.mask), len: dr.I.len, members: g };
        nets.push(N);
        for (const x of g) { x.net = N; graph.get(x.D).push({ to: N, cost: x.cost, nh: { ip: null, if: x.I } }); }
      }
    }
  }
  for (const X of all) if (X.passive && X.I.up && X.type === 'broadcast') { X.state = 'DR'; X.dr = X; }
  // External routes
  const ext = [];
  for (const D of R) {
    if (!D.ospf || D.ospf.rid === null) continue;
    const o = D.c.ospf, d0 = D.base.find(r => r.len === 0);
    if (o.dflt && (o.dflt === 'always' || d0)) ext.push({ D, net: 0, len: 0, metric: 1, dflt: true });
    if (o.redist.includes('static')) for (const r of D.base) if (r.proto === 'S' && r.len > 0) ext.push({ D, net: r.net, len: r.len, metric: 20 });
    if (o.redist.includes('connected')) for (const r of D.conn) if (r.proto === 'C' && !D.ospf.ifs.some(x => x.I === r.nhs[0].if)) ext.push({ D, net: r.net, len: r.len, metric: 20 });
    D.ospf.asbr = ext.some(e => e.D === D);
  }
  S.ospfNets = nets;
  for (const D of R) if (D.ospf && D.ospf.rid !== null) D.ospf.routes = spf(D, graph, ext);
}

function spf(src, graph, ext) {
  const dist = new Map([[src, 0]]), via = new Map([[src, []]]), open = new Set([src]), done = new Set();
  const isNet = n => !!n.members;
  const merge = (a, b) => { const o = [...a]; for (const x of b) if (!o.some(y => y.if === x.if && y.ip === x.ip)) o.push(x); return o; };
  while (open.size) {
    let cur = null;
    for (const n of open) if (!cur || dist.get(n) < dist.get(cur) || (dist.get(n) === dist.get(cur) && isNet(n) && !isNet(cur))) cur = n;
    open.delete(cur);
    done.add(cur);
    const edges = isNet(cur) ? cur.members.map(x => ({ to: x.D, cost: 0, x })) : graph.get(cur);
    for (const e of edges) {
      if (done.has(e.to)) continue;
      const d = dist.get(cur) + e.cost;
      let nh;
      if (cur === src) nh = [e.nh];
      else if (isNet(cur) && via.get(cur).some(v => v.ip === null)) nh = via.get(cur).map(v => (v.ip === null ? { ip: e.x.I.ip, if: v.if } : v));
      else nh = via.get(cur);
      if (!dist.has(e.to) || d < dist.get(e.to)) { dist.set(e.to, d); via.set(e.to, nh); open.add(e.to); }
      else if (d === dist.get(e.to)) via.set(e.to, merge(via.get(e.to), nh));
    }
  }
  const out = new Map();
  const put = (net, len, proto, metric, nhs, extra) => {
    nhs = nhs.filter(v => v.ip !== null);
    if (!nhs.length) return;
    const k = net + '/' + len, o = out.get(k);
    if (!o || (o.proto !== 'O' && proto === 'O') || (o.proto === proto && (metric < o.metric || (metric === o.metric && extra?.fwd < o.fwd)))) out.set(k, { net, len, proto, ad: 110, metric, nhs, ...extra });
    else if (o.proto === proto && o.metric === metric && (extra?.fwd ?? 0) === (o.fwd ?? 0)) o.nhs = merge(o.nhs, nhs);
  };
  for (const [n, d] of dist) {
    if (n === src) continue;
    if (isNet(n)) { put(n.net, n.len, 'O', d, via.get(n)); continue; }
    for (const x of n.ospf.ifs) {
      if (!x.I.up || x.net) continue;
      const host = x.type === 'loop';
      put(host ? x.I.ip : netOf(x.I.ip, x.I.mask), host ? 32 : x.I.len, 'O', d + x.cost, via.get(n), { area: x.area });
    }
  }
  for (const e of ext) if (e.D !== src && dist.has(e.D)) put(e.net, e.len, e.dflt ? 'O*E2' : 'O E2', e.metric, via.get(e.D), { fwd: dist.get(e.D) });
  const max = src.c.ospf.paths;
  return [...out.values()].map(r => ({ ...r, nhs: r.nhs.sort((a, b) => cmpIf(a.if.name, b.if.name)).slice(0, max) }));
}
