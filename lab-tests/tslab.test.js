import { test, ok, eq } from './t.js';
import { buildTsLab, buildErrors, IOS_DEVICES, LAG_LINK } from '../lab/js/tslab.js';
import { LINKS, CONFIGS } from '../lab/js/tslab-data.js';
import { acceptance, health, pcList } from '../lab/js/checks.js';
import { n2ip } from '../lab/js/util.js';

const net = buildTsLab();
const D = id => net.S.d.get(id);

test('the guide configs load without a single refused line', () => eq(buildErrors.slice(0, 5), []));
test('device, client and cable counts match the guide', () => {
  const kinds = {};
  for (const d of net.devices.values()) kinds[d.model] = (kinds[d.model] || 0) + 1;
  eq([IOS_DEVICES.length, pcList().length, LINKS.length], [24, 200, 46]);
  eq(kinds, { ISR4331: 4, '3560-24PS': 13, '2960-24TT': 10, 'WLC-3504': 1, LAP: 2, PC: 202, Laptop: 4, Server: 6 });
});
// Section 5 of the guide, typed separately from Appendix A, so a scrambled config shows up here.
test('point-to-point addresses match the addressing table on both ends of each cable', () => {
  const T = `HQ-EDGE G0/0/0 203.0.113.2 ISP-RTR G0/0/0 203.0.113.1|HQ-EDGE G0/0/2 10.10.255.1 HQ-CORE1 G0/1 10.10.255.2|HQ-CORE1 G0/2 10.10.255.5 HQ-CORE2 G0/2 10.10.255.6|HQ-CORE1 F0/1 10.10.255.9 HQ-DIST1 G0/1 10.10.255.10|HQ-CORE1 F0/2 10.10.255.13 HQ-DIST2 G0/1 10.10.255.14|HQ-CORE2 F0/1 10.10.255.17 HQ-DIST1 G0/2 10.10.255.18|HQ-CORE2 F0/2 10.10.255.21 HQ-DIST2 G0/2 10.10.255.22|BR-EDGE G0/0/1 10.20.255.1 BR-CORE G0/1 10.20.255.2|BR-CORE F0/1 10.20.255.5 BR-DIST1 G0/1 10.20.255.6|BR-CORE F0/2 10.20.255.9 BR-DIST2 G0/1 10.20.255.10|DC-EDGE G0/0/1 10.30.255.1 DC-LEAF4 F0/24 10.30.255.2|DC-EDGE G0/0/2 10.30.255.5 DC-LEAF3 F0/24 10.30.255.6`.split('|');
  for (let i = 0; i < 4; i++) {
    T.push(`DC-SPINE1 F0/${i + 1} 10.30.254.${i * 4 + 1} DC-LEAF${i + 1} G0/1 10.30.254.${i * 4 + 2}`, `DC-SPINE2 F0/${i + 1} 10.30.254.${i * 4 + 17} DC-LEAF${i + 1} G0/2 10.30.254.${i * 4 + 18}`);
  }
  const full = p => p.replace(/^G/, 'GigabitEthernet').replace(/^F/, 'FastEthernet');
  const ip = (id, p) => n2ip(D(id).l3.find(I => I.name === full(p)).ip);
  for (const r of T) {
    const [a, ap, ai, b, bp, bi] = r.split(' ');
    eq([ip(a, ap), ip(b, bp)], [ai, bi], r);
    const f = D(a).ports.get(full(ap)).far;
    eq([f.id, f.port], [b, full(bp)], r);
  }
});
test('loopbacks, management addresses and gateways match the addressing table', () => {
  const lo = { 'HQ-EDGE': 1, 'HQ-CORE1': 2, 'HQ-CORE2': 3, 'HQ-DIST1': 4, 'HQ-DIST2': 5, 'BR-EDGE': 11, 'BR-CORE': 12, 'BR-DIST1': 13, 'BR-DIST2': 14, 'DC-EDGE': 21, 'DC-SPINE1': 22, 'DC-SPINE2': 23, 'DC-LEAF1': 24, 'DC-LEAF2': 25, 'DC-LEAF3': 26, 'DC-LEAF4': 27 };
  for (const [id, n] of Object.entries(lo)) eq([n2ip(D(id).l3.find(I => I.name === 'Loopback0').ip), n2ip(D(id).ospf.rid)], [`10.255.255.${n}`, `10.255.255.${n}`], id);
  for (const s of ['HQ', 'BR']) for (let i = 1; i <= (s === 'HQ' ? 4 : 3); i++) eq(n2ip(D(`${s}-ACC${i}`).l3.find(I => I.name === 'Vlan99').ip), `10.${s === 'HQ' ? 10 : 20}.99.1${i}`);
  for (const [a, b, o, vl, act2] of [['HQ-DIST1', 'HQ-DIST2', 10, [10, 20, 30, 40, 50, 99, 150], [20, 40]], ['BR-DIST1', 'BR-DIST2', 20, [10, 20, 99], [20]]]) for (const v of vl) {
    const h = id => D(id).hsrp.find(x => x.I.name === 'Vlan' + v);
    eq([n2ip(h(a).I.ip), n2ip(h(b).I.ip), n2ip(h(a).vip), n2ip(h(b).vip)], [2, 3, 1, 1].map(n => `10.${o}.${v}.${n}`));
    eq([h(a).state, h(b).state], act2.includes(v) ? ['Standby', 'Active'] : ['Active', 'Standby'], `${a} VLAN ${v}`);
  }
});
// The guide leaves the spare ports on the cores and the spines' Gi0/1-2 at their defaults.
test('every used access port matches the port map, and every unused port is shut in VLAN 999', () => {
  const used = new Map();
  for (const p of pcList()) used.set(p.sw + p.port, p.vlan);
  used.set('HQ-ACC4FastEthernet0/23', 99); used.set('HQ-ACC1FastEthernet0/24', 50); used.set('HQ-ACC3FastEthernet0/24', 50); used.set('HQ-DIST1FastEthernet0/10', 50); used.set('HQ-DIST1FastEthernet0/11', 50);
  for (let i = 1; i <= 5; i++) used.set('DC-LEAF4FastEthernet0/' + i, 200);
  const links = new Set(LINKS.flatMap(([a, b, c, d]) => [a + b, c + d]));
  for (const id of IOS_DEVICES) {
    const c = D(id).c;
    if (D(id).kind === 'router') continue;
    for (const p of D(id).ports.values()) {
      const f = c.ifs.get(p.name), k = id + p.name;
      if (used.has(k)) eq([f.mode, f.access, f.shut, c.vlans.has(f.access)], ['access', used.get(k), false, true], k);
      else if (!links.has(k)) ok((f.shut && f.access === 999) || /CORE|SPINE/.test(id), `${k} should be shut in VLAN 999`);
    }
  }
});
test('reference VLAN lists on trunks', () => {
  for (const [a, b, c, d] of LINKS) for (const [x, p] of [[a, b], [c, d]]) {
    const f = CONFIGS[x] && D(x).c.ifs.get(p);
    if (!f || !f.l2 || f.mode !== 'trunk') continue;
    eq([f.nativeVlan, f.noneg, [...f.allowed].join()], [1000, true, x === 'BR-GUEST-SW' ? '70,80,1000' : x.startsWith('HQ') ? '10,20,30,40,50,99,150,1000' : '10,20,99,1000'], x + p);
  }
});
for (const r of acceptance(net)) test(r.label, () => eq(r.items, []));
test('the health check finds nothing wrong', () => eq(health(net).filter(r => !r.pass), []));

const state = n => JSON.stringify([...n.S.d.values()].map(X => [X.dev.id, X.on, X.dev.cfg?.canon(), X.dev.rt.lease?.ip, Object.keys(X.dev.rt.err), [...X.ports.values()].map(p => p.state), X.rib.map(r => [r.net, r.len, r.proto, r.metric, r.nhs.map(h => [h.ip, h.if?.name])]), X.hsrp.map(h => h.state), [...X.stp].map(([v, N]) => [v, N.root.D.dev.id, [...N.ports.values()].map(e => e.port + e.role + e.fwd).sort()])]));
test('pulling and reconnecting each of the 46 cables, and the LAG cable, returns the same state', () => {
  const n = buildTsLab(), before = state(n);
  for (const [a, b, c, d] of [...LINKS, LAG_LINK]) {
    n.disconnect(n.linkAt(a, b).id);
    n.settle();
    n.connect(a, b, c, d);
    n.settle();
    if (state(n) !== before) throw new Error(`${a} ${b} to ${c} ${d} leaves the network different`);
  }
});
test('turning every device off and on again returns the same state', () => {
  const n = buildTsLab(), before = state(n);
  for (const id of IOS_DEVICES) { n.setPower(id, false); n.settle(); n.setPower(id, true); n.settle(); if (state(n) !== before) throw new Error(id + ' leaves the network different'); }
});
