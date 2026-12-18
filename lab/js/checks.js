// Health checks for any network, the visitor's own tests, and the TS Lab acceptance tests.
import { ip2n, ip6n, n2ip, sameNet, shortIf, fmtVlans } from './util.js';
import { Network } from './network.js';
import { applyLines } from './commands.js';
import { ping, web, resolve, remote, service, ntpSource } from './packet.js';
import { lookup } from './solve.js';
import { PC_BLOCKS, IOS_DEVICES } from './tslab.js';

const D = (net, id) => net.S.d.get(id);
const q = { count: false };
export const addrOf = (net, id) => D(net, id)?.l3[0]?.ip ?? null;
// ip: text such as '10.1.1.1', or a parsed IPv4 or IPv6 address.
export const reach = (net, from, ip) => ping(net.S, D(net, from), typeof ip === 'string' ? ip2n(ip) ?? ip6n(ip) : ip, q);

// --- any network. Each row: {label, pass, items: [what is wrong]} ---
export function health(net) {
  const S = net.S, rows = [], add = (label, items) => rows.push({ label, pass: !items.length, items });
  const list = [...S.d.values()], nm = (X, p) => `${X.dev.name} ${shortIf(p)}`;

  const dup = [];
  for (const s of S.segs.values()) {
    const by = new Map();
    for (const I of s.ifs) if (I.ip !== null) by.set(I.ip, [...(by.get(I.ip) || []), I]);
    for (const [ip, l] of by) if (l.length > 1) dup.push(`${n2ip(ip)} is used by ${l.map(I => I.D.dev.name).join(' and ')}`);
  }
  const rid = new Map();
  for (const X of list) if (X.ospf && X.ospf.rid !== null) rid.set(X.ospf.rid, [...(rid.get(X.ospf.rid) || []), X.dev.name]);
  for (const [r, l] of rid) if (l.length > 1) dup.push(`OSPF router ID ${n2ip(r)} is used by ${l.join(' and ')}`);
  add('No duplicate addresses', dup);

  const vl = [], seen = new Set();
  for (const X of list) for (const L of X.l2.values()) {
    if (!L.sw) continue;
    const E = S.d.get(L.far.id), M = E.l2.get(L.far.name), k = [X.dev.id + L.name, E.dev.id + L.far.name].sort().join('|');
    if (!M || seen.has(k)) continue;
    seen.add(k);
    const pair = `${nm(X, L.name)} and ${nm(E, M.name)}`;
    if (L.trunk !== M.trunk) vl.push(`${pair}: one end is a trunk and the other is an access port`);
    else if (!L.trunk) { if (L.f.access !== M.f.access) vl.push(`${pair}: access VLAN ${L.f.access} on one end, ${M.f.access} on the other`); } else {
      if (L.f.nativeVlan !== M.f.nativeVlan) vl.push(`${pair}: native VLAN ${L.f.nativeVlan} on one end, ${M.f.nativeVlan} on the other`);
      const t = f => (f.allowed ? fmtVlans(f.allowed) : 'all');
      if (t(L.f) !== t(M.f)) vl.push(`${pair}: allowed VLANs ${t(L.f)} on one end, ${t(M.f)} on the other`);
    }
  }
  for (const X of list) if (X.c && X.on) for (const P of X.ports.values()) {
    const f = X.c.ifs.get(P.name);
    if (P.up && f.l2 && f.mode === 'access' && !X.c.vlans.has(f.access)) vl.push(`${nm(X, P.name)} is in VLAN ${f.access}, which doesn't exist on that switch`);
  }
  add('VLANs match at both ends of every cable', vl);

  const dn = [];
  for (const X of list) {
    if (!X.on && X.dev.power) dn.push(`${X.dev.name} has no power: ${X.why}`);
    for (const P of X.ports.values()) if (P.link && !P.up) {
      if (P.state === 'err-disabled') dn.push(`${nm(X, P.name)} is err-disabled (${X.dev.rt.err[P.name].cause})`);
      else if (X.on && !(P.far && S.d.get(P.far.id).dev.rt.err[P.far.port]) && !(P.far && P.state !== 'disabled' && S.d.get(P.far.id).ports.get(P.far.port).state === 'disabled')) dn.push(`${nm(X, P.name)} is down: ${P.why}`);
    }
  }
  add('Every cabled port is up', dn);

  const ch = [];
  for (const X of list) for (const po of X.pos.values()) for (const m of po.members) if (m.flag !== 'P') ch.push(`${nm(X, m.port)} isn't bundled in ${shortIf(po.name)}: ${m.why || 'the port is down'}`);
  for (const X of list) if (X.lag?.why) ch.push(`${X.dev.name}: ${X.lag.why}`);
  add('EtherChannel and controller LAG links are bundled', ch);

  const os = new Set();
  for (const X of list) for (const i of X.ospf?.issues || []) {
    const a = `${X.dev.name} ${shortIf(i.X.I.name)}`, b = `${i.peer.D.dev.name} ${shortIf(i.peer.I.name)}`;
    if (a < b) os.add(`${a} and ${b}: ${i.why}`);
  }
  add('OSPF neighbors that share a link are up', [...os]);

  const sn = [];
  for (const s of S.segs.values()) {
    const l = s.ifs.filter(I => I.D.c && I.kind === 'phys' && I.ip !== null);
    if (l.length === 2 && s.ifs.length === 2 && !(sameNet(l[0].ip, l[1].ip, l[0].mask) && sameNet(l[0].ip, l[1].ip, l[1].mask))) sn.push(`${l.map(I => `${nm(I.D, I.name)} (${n2ip(I.ip)}/${I.len})`).join(' and ')} aren't in the same subnet`);
  }
  add('Both ends of every routed cable are in one subnet', sn);

  const hs = [];
  for (const X of list) for (const h of X.hsrp) if (h.diff) hs.push(`${X.dev.name} ${h.I.name} uses ${n2ip(h.vip)}, but the active router uses ${n2ip(h.diff)}`);
  add('HSRP partners agree on the gateway address', hs);

  const pc = [];
  for (const X of list) {
    if (!['pc', 'laptop', 'server'].includes(X.kind) || !X.on) continue;
    const I = X.l3[0];
    if (!I?.up) { if (X.kind === 'laptop' || [...X.ports.values()].some(p => p.link)) pc.push(`${X.dev.name} isn't connected: ${I?.why}`); continue; }
    if (I.ip === null) { pc.push(`${X.dev.name} has no address${X.dev.rt.dhcpWhy ? `: ${X.dev.rt.dhcpWhy[0]}` : ''}`); continue; }
    if (!I.gw) continue;
    const r = reach(net, X.dev.id, I.gw);
    if (!r.ok && r.code !== 'acl') pc.push(`${X.dev.name} can't reach its gateway ${n2ip(I.gw)}: ${r.reason}`);
  }
  add('PCs and servers reach their gateway', pc);
  add('Commands refer to things that exist', list.flatMap(X => (X.c?.warn || []).map(w => `${X.dev.name}: ${w}`)));
  return rows;
}

// --- the visitor's own tests: {from, to, kind: ping|web|ssh, expect: true|false} ---
export function runUserTest(net, t) {
  const X = D(net, t.from);
  if (!X) return { pass: false, ok: false, detail: 'The starting device isn\'t here any more' };
  let r;
  if (t.kind === 'web') r = web(net.S, X, t.to);
  else {
    const target = [...net.devices.values()].find(d => d.name.toLowerCase() === t.to.trim().toLowerCase());
    const a = target ? { ok: D(net, target.id).l3.some(i => i.ip !== null), ip: (D(net, target.id).l3.find(i => i.kind === 'loop') || D(net, target.id).l3.find(i => i.ip !== null))?.ip, reason: `${t.to} has no address` } : resolve(net.S, X, t.to.trim());
    r = !a.ok ? a : t.kind === 'ssh' ? remote(net.S, X, a.ip, 'ssh', null, q) : ping(net.S, X, a.ip, q);
  }
  return { pass: !!r.ok === !!t.expect, ok: !!r.ok, detail: r.ok ? 'It works' : r.reason };
}

// --- TS Lab acceptance tests from section 10 of the build guide ---
export const mgmtIp = (net, id) => { const X = D(net, id), I = X.l3.find(i => i.name === 'Loopback0') || X.l3.find(i => i.name === 'Vlan99'); return I?.ip ?? null; };
const two = n => String(n).padStart(2, '0');
export const pcList = () => PC_BLOCKS.flatMap(([sw, p0, name, n0, count, vlan]) => Array.from({ length: count }, (_, i) => ({ id: `${name}-${two(n0 + i)}`, sw, port: 'FastEthernet0/' + (p0 + i), vlan, net: `10.${{ HQ: 10, BR: 20, DC: 30 }[name.slice(0, 2)]}.${vlan}` })));
export function leaseProblem(net, p) {
  const a = net.get(p.id).rt.lease;
  if (!a) return `${p.id} has no address`;
  const ip = n2ip(a.ip);
  if (!ip.startsWith(p.net + '.') || +ip.split('.')[3] < 21) return `${p.id} has ${ip}, which is outside ${p.net}.21 and up`;
  if (n2ip(a.gw) !== p.net + '.1') return `${p.id} has gateway ${n2ip(a.gw)}`;
  if (a.dns === null || n2ip(a.dns) !== '10.30.200.11') return `${p.id} has the wrong DNS server`;
  return null;
}
const NBRS = { 'HQ-EDGE': 3, 'HQ-CORE1': 4, 'HQ-CORE2': 3, 'HQ-DIST1': 2, 'HQ-DIST2': 2, 'BR-EDGE': 3, 'BR-CORE': 3, 'BR-DIST1': 1, 'BR-DIST2': 1, 'DC-EDGE': 4, 'DC-SPINE1': 4, 'DC-SPINE2': 4, 'DC-LEAF1': 2, 'DC-LEAF2': 2, 'DC-LEAF3': 3, 'DC-LEAF4': 3 };
const MGMT_SRV = '10.30.200.13', MANAGED = IOS_DEVICES.filter(n => n !== 'BR-GUEST-SW'); // BR-GUEST-SW has no address by design
const ROOTS = { 'HQ-DIST1': [10, 30, 50, 99, 150], 'HQ-DIST2': [20, 40], 'BR-DIST1': [10, 99], 'BR-DIST2': [20] };

const AT = {
  'AT-01|DHCP for every wired PC (200)': net => pcList().map(p => leaseProblem(net, p)).filter(Boolean),
  'AT-02|Wireless: 2 access points, 4 laptops': net => [
    ...['HQ-LAP1', 'HQ-LAP2'].filter(a => net.S.aps.get(a)?.joined !== 'HQ-WLC').map(a => `${a} hasn't joined: ${net.S.aps.get(a)?.why}`),
    ...[1, 2, 3, 4].map(i => `HQ-WIFI-0${i}`).filter(i => !(net.get(i).rt.lease && n2ip(net.get(i).rt.lease.ip).startsWith('10.10.50.'))).map(i => `${i} has no 10.10.50.x address`)],
  'AT-03|Inter-VLAN routing at HQ': net => pings(net, [['HQ-SALES-01', 'HQ-HR-12']]),
  'AT-04|Cross-site reachability': net => pings(net, [['BR-OPS-01', 'DC-IT-01'], ['BR-OPS-01', 'HQ-FIN-01']]),
  'AT-05|Name resolution': net => ['HQ-SALES-01', 'BR-SALES-01', 'DC-SUP-01'].filter(p => resolve(net.S, D(net, p), 'intranet.corp.local').ip !== ip2n('10.30.200.12')).map(p => `${p} can't look up intranet.corp.local`),
  'AT-06|Intranet page': net => ['HQ-FIN-01', 'BR-OPS-01', 'DC-IT-01'].map(p => [p, web(net.S, D(net, p), 'http://intranet.corp.local')]).filter(([, r]) => r.title !== 'CORP INTRANET').map(([p, r]) => `${p}: ${r.reason}`),
  'AT-07|Internet from every site': net => ['HQ-SALES-01', 'BR-SALES-01', 'DC-IT-01'].map(p => [p, resolve(net.S, D(net, p), 'www.internet.lab')]).flatMap(([p, a]) => { const r = a.ok ? reach(net, p, a.ip) : a; return r.ok ? [] : [`${p}: ${r.reason}`]; }),
  'AT-08|Public website through static NAT': net => { const r = web(net.S, D(net, 'HOME-USER'), 'http://www.corp-public.lab'); return r.title === 'CORP PUBLIC WEBSITE' ? [] : [r.reason]; },
  'AT-09|Guest isolation': net => {
    const g = 'BR-GUEST-01', a = resolve(net.S, D(net, g), 'www.internet.lab'), out = [];
    if (!a.ok) out.push(`DNS fails: ${a.reason}`); else if (!reach(net, g, a.ip).ok) out.push('The guest can\'t reach the Internet');
    if (reach(net, g, '10.30.200.12').code !== 'acl') out.push('The guest isn\'t blocked from 10.30.200.12');
    return out;
  },
  'AT-10|Guest IPv6': net => { const r = reach(net, 'BR-GUEST-01', ip6n('2001:DB8:CAFE:100::10')); return r.ok ? [] : [r.reason]; },
  'AT-11|Developer policy': net => [...(reach(net, 'DC-DEV-01', '10.30.200.11').ok ? [] : ['DC-DEV-01 can\'t reach 10.30.200.11']), ...(reach(net, 'DC-DEV-01', '10.30.200.13').code === 'acl' ? [] : ['DC-DEV-01 isn\'t blocked from 10.30.200.13'])],
  'AT-12|Management access by SSH': net => {
    const out = [];
    for (const id of MANAGED) {
      const r = mgmtIp(net, id) && remote(net.S, D(net, 'HQ-NOC-PC'), mgmtIp(net, id), 'ssh', null, q);
      if (!r || !r.ok || r.at.dev.id !== id) out.push(`HQ-NOC-PC can't open SSH to ${id}${r ? `: ${r.reason}` : ''}`);
      if (mgmtIp(net, id) && remote(net.S, D(net, 'HQ-SALES-01'), mgmtIp(net, id), 'ssh', null, q).ok) out.push(`${id} accepts SSH from a user PC`);
    }
    return out;
  },
  'AT-13|OSPF neighbor counts': net => Object.entries(NBRS).map(([id, n]) => [id, n, (D(net, id).ospf?.ifs || []).flatMap(x => x.nbrs).filter(x => x.state === 'FULL').length]).filter(([, a, b]) => a !== b).map(([id, a, b]) => `${id} has ${b} full neighbors, not ${a}`),
  'AT-14|Metro-E DR and BDR': net => {
    const o = D(net, 'HQ-EDGE').ospf?.ifs.find(x => x.I.name === 'GigabitEthernet0/0/1'), r = x => x && n2ip(x.D.ospf.rid);
    return r(o?.dr) === '10.255.255.1' && r(o?.bdr) === '10.255.255.21' ? [] : [`DR is ${r(o?.dr) || 'none'}, BDR is ${r(o?.bdr) || 'none'}`];
  },
  'AT-15|HSRP failover': net => {
    const c = copy(net), st = id => D(c, id).hsrp.find(h => h.I.name === 'Vlan10')?.state, out = [];
    run(c, 'HQ-DIST1', ['interface Vlan10', 'shutdown']);
    if (st('HQ-DIST2') !== 'Active') out.push('HQ-DIST2 doesn\'t take over');
    if (!reach(c, 'HQ-SALES-01', '10.10.10.1').ok) out.push('The gateway stops answering during failover');
    run(c, 'HQ-DIST1', ['interface Vlan10', 'no shutdown']);
    if (st('HQ-DIST1') !== 'Active') out.push('HQ-DIST1 doesn\'t take the role back');
    return out;
  },
  'AT-16|EtherChannel resilience': net => {
    const c = copy(net), po = () => D(c, 'HQ-DIST1').pos.get('Port-channel1'), out = [];
    run(c, 'HQ-DIST1', ['interface FastEthernet0/21', 'shutdown']);
    if (!po()?.up || po().members.filter(m => m.flag === 'P').length !== 1) out.push('Po1 doesn\'t stay up on one link');
    run(c, 'HQ-DIST1', ['interface FastEthernet0/21', 'no shutdown']);
    if (!po()?.up || po().members.filter(m => m.flag === 'P').length !== 2) out.push('The second link doesn\'t come back');
    return out;
  },
  'AT-17|Spanning tree roots': net => Object.entries(ROOTS).flatMap(([id, v]) => v.filter(x => { const N = D(net, id).stp.get(x); return !N || N.root !== N; }).map(x => `${id} isn't the root for VLAN ${x}`)),
  'AT-18|Default routing at the Branch': net => {
    const r = D(net, 'BR-EDGE').rib.find(x => x.len === 0);
    return r?.proto === 'O*E2' && net.get('BR-EDGE').cfg.has('', 'ip route 0.0.0.0 0.0.0.0 10.255.0.1 250') ? [] : ['BR-EDGE doesn\'t use the OSPF default route with a floating static behind it'];
  },
  'AT-19|Equal-cost paths in the data center': net => { const r = lookup(D(net, 'DC-LEAF1').rib, ip2n('10.10.10.0')); return r?.nhs.length === 2 && r.len === 24 ? [] : [`DC-LEAF1 has ${r?.nhs.length || 0} next hops to 10.10.10.0`]; },
  'AT-20|Time and logging': net => MANAGED.flatMap(id => [ntpSource(net.S, D(net, id)) === null ? `${id} isn't synchronized` : null, service(net.S, D(net, id), ip2n(MGMT_SRV), 'syslog').ok ? null : `${id} can't send syslog messages`]).filter(Boolean),
  'AT-21|Backups by TFTP from every managed device (23)': net => MANAGED.filter(id => !service(net.S, D(net, id), ip2n(MGMT_SRV), 'tftp').ok).map(id => `${id} can't reach the TFTP server`),
  'AT-22|Port security on user ports': net => pcList().filter(p => p.sw.startsWith('HQ')).filter(p => { const f = D(net, p.sw).c.ifs.get(p.port); return !f.ps.on || !D(net, p.sw).ports.get(p.port).up || net.get(p.sw).rt.ps[p.port]?.viol; }).map(p => `${p.sw} ${shortIf(p.port)} isn't Secure-up`),
  'AT-23|DHCP snooping bindings': net => ['BR-ACC1', 'BR-ACC2', 'BR-ACC3'].map(s => [s, Object.keys(net.get(s).rt.snoop).length]).filter(([, n]) => n !== 18).map(([s, n]) => `${s} has ${n} bindings, not 18`),
};
const pings = (net, l) => l.flatMap(([a, b]) => { const r = addrOf(net, b) === null ? { reason: `${b} has no address` } : reach(net, a, addrOf(net, b)); return r.ok ? [] : [`${a} to ${b}: ${r.reason}`]; });
export const copy = net => Network.fromJSON(JSON.parse(JSON.stringify(net.toJSON())));
export function run(net, id, lines) { const bad = applyLines(net.get(id), lines); net.touch(); return bad; }
export function acceptance(net) {
  return Object.entries(AT).map(([k, fn]) => {
    const [id, label] = k.split('|');
    let items;
    try { items = fn(net); } catch { items = ['The devices this test needs aren\'t all here']; }
    return { id, label: `${id} ${label}`, pass: !items.length, items };
  });
}
