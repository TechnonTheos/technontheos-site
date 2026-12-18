// Features the second batch of tickets needed: IPv6, NTP, syslog and TFTP backups.
import { test, ok, eq, has, hasNot } from './t.js';
import { Network } from '../lab/js/network.js';
import { buildTsLab, IOS_DEVICES } from '../lab/js/tslab.js';
import { buildTickets, TICKETS } from '../lab/js/tickets.js';
import { applyLines, applyOffline } from '../lab/js/commands.js';
import { diffConfig } from '../lab/js/config.js';
import { ip6n, n6ip, n2ip } from '../lab/js/util.js';
import { IosSession, PcSession } from '../lab/js/cli.js';
import { remote, web, ping } from '../lab/js/packet.js';
import { problem } from '../lab/js/dialogs.js';

function term(net, id) {
  const out = [], s = new (net.get(id).cfg ? IosSession : PcSession)(net, id, (t, k) => { if (k !== 'echo') out.push(t); });
  const type = (...l) => { out.length = 0; for (const x of l) s.input(x); net.S; return out.join('\n'); };
  if (net.get(id).cfg) type('enable', 'Cisco123');
  return { s, type };
}
const D = (net, id) => net.S.d.get(id);

test('IPv6 text: compressed, upper case, and bad addresses refused', () => {
  for (const [a, b] of [['2001:db8:cafe:1:0:0:0:1', '2001:DB8:CAFE:1::1'], ['::', '::'], ['::1', '::1'], ['fe80::1', 'FE80::1'], ['2001:0db8::', '2001:DB8::'], ['1:0:0:2:0:0:0:3', '1:0:0:2::3'], ['1:2:3:4:5:6:7:8', '1:2:3:4:5:6:7:8'], ['2001:db8:0:1:1:1:1:1', '2001:DB8:0:1:1:1:1:1']]) eq(n6ip(ip6n(a)), b);
  for (const x of ['', ':', ':::', '1::2::3', '12345::', 'g::1', '1:2:3', '10.1.1.1', '1:2:3:4:5:6:7:8:9', '1:2:3:4:5:6:7::8', undefined]) eq(ip6n(x), null, String(x));
  eq(n2ip(167772161), '10.0.0.1');
});
test('IPv6 in the healthy lab: autoconfiguration, path, routes', () => {
  const net = buildTsLab(), g = term(net, 'BR-GUEST-01');
  has(g.type('ipconfig'), /IPv6 Address[ .]*: 2001:DB8:20:70:/); has(g.type('ping 2001:db8:cafe:100::10'), 'Reply from 2001:DB8:CAFE:100::10');
  const t = g.type('tracert 2001:DB8:CAFE:100::10'); for (const x of ['2001:DB8:20:70::1', '2001:DB8:FFFF::1', '2001:DB8:CAFE:1::1', 'Trace complete']) has(t, x);
  has(term(net, 'BR-KIOSK-01').type('ipconfig'), 'FE80::'); hasNot(term(net, 'BR-KIOSK-01').type('ipconfig'), '2001:'); has(term(net, 'BR-KIOSK-01').type('ping 2001:DB8:CAFE:100::10'), 'General failure');
  const h = term(net, 'HQ-EDGE'); has(h.type('show ipv6 route'), /S +::\/0 \[1\/0\]\n +via 2001:DB8:CAFE:1::1/); has(h.type('show ipv6 route'), /S +2001:DB8:20::\/48 \[1\/0\]\n +via 2001:DB8:FFFF::2/);
  has(h.type('show ipv6 interface brief'), /GigabitEthernet0\/0\/1 +\[up\/up\]\n +FE80::.*\n +2001:DB8:FFFF::1/); has(h.type('ping ipv6 2001:DB8:CAFE:100::10'), '100 percent'); has(h.type('show ipv6 neighbors'), '2001:DB8:CAFE:1::1');
  eq(web(net.S, D(net, 'BR-GUEST-01'), 'http://[2001:DB8:CAFE:100::10]/').title, 'www.internet.lab');
});
test('IPv6 stops where routing is off, and a missing return route is explained', () => {
  const net = buildTsLab(), go = () => ping(net.S, D(net, 'BR-GUEST-01'), ip6n('2001:DB8:CAFE:100::10'));
  applyLines(net.get('HQ-EDGE'), ['no ipv6 route 2001:DB8:20::/48 2001:DB8:FFFF::2']); net.touch(); let r = go(); ok(r.backFail, r.reason);
  applyLines(net.get('HQ-EDGE'), ['ipv6 route 2001:DB8:20::/48 2001:DB8:FFFF::3']); net.touch(); has(go().reason, 'loop'); // the loop the guide warns about
  applyLines(net.get('HQ-EDGE'), ['no ipv6 unicast-routing']); net.touch(); r = go(); has(r.reason, "HQ-EDGE isn't routing IPv6");
});
test('IPv6 commands: eui-64, link-local, overlap, switches, refused ones', () => {
  const net = new Network(); net.addDevice('ISR4331', 'R', { id: 'R' }); net.addDevice('3560-24PS', 'M', { id: 'M' }); net.addDevice('2960-24TT', 'A', { id: 'A' });
  const r = term(net, 'R'); r.type('configure terminal', 'interface gi0/0/0'); eq(r.type('ipv6 address 2001:db8:1::/64 eui-64', 'no shutdown', 'ipv6 address fe80::1 link-local'), '');
  const a = net.S.d.get('R').l3.find(I => I.name.endsWith('0/0/0')); eq(n2ip(a.ll), 'FE80::1'); ok(/^2001:DB8:1::?.*:/.test(n2ip(a.v6[0].ip)) && a.v6[0].ip !== ip6n('2001:db8:1::'));
  has(r.type('interface gi0/0/1', 'ipv6 address 2001:db8:1::5/64'), 'overlapping'); has(r.type('ipv6 address fe80::2/64'), 'invalid'); has(r.type('ipv6 traffic-filter X in'), "doesn't support"); has(r.type('ipv6 address 2001:db8:zz::1/64'), 'Invalid input'); has(r.type('ipv6 router ospf 1'), "doesn't support"); has(r.type('ipv6 route ::/0 fe80::9'), 'Interface has to be specified');
  has(term(net, 'M').type('configure terminal', 'interface fa0/1', 'ipv6 address 2001:db8:2::1/64'), 'L2 links'); has(term(net, 'A').type('configure terminal', 'interface vlan 1', 'ipv6 address 2001:db8:3::1/64'), "doesn't support");
});
test('TFTP backups: prompts, file list, wrong server, and the URL form', () => {
  const net = buildTsLab(), t = term(net, 'HQ-EDGE');
  t.type('copy running-config tftp:'); eq(t.s.prompt, 'Address or name of remote host []? '); t.type('10.30.200.13'); eq(t.s.prompt, 'Destination filename [HQ-EDGE-confg]? '); has(t.type(''), /!!\n\[OK - \d+ bytes\]/); eq(t.s.prompt, 'HQ-EDGE#');
  has(t.type('copy run tftp://10.30.200.13/mine'), '[OK'); has(t.type('copy startup-config tftp:', '10.30.200.12', ''), 'Timed out'); has(t.type('copy running-config tftp:', '10.99.99.99', 'x'), 'Error opening tftp://10.99.99.99/x');
  eq(net.get('DC-MGMT-SRV').rt.files.map(f => f.name), ['HQ-EDGE-confg', 'mine']); hasNot(JSON.stringify(net.get('DC-MGMT-SRV').rt.files), '$1$');
  for (const id of IOS_DEVICES) { const x = term(net, id); const o = x.type('copy running-config tftp:', '10.30.200.13', ''); (id === 'BR-GUEST-SW' ? has(o, 'Timed out', id) : has(o, '[OK', id)); }
  eq(net.get('DC-MGMT-SRV').rt.files.length, 24);
  const b = Network.fromJSON(JSON.parse(JSON.stringify(net.toJSON()))); eq(b.get('DC-MGMT-SRV').rt.files.length, 24);
});
test('syslog: messages arrive only from devices that can reach the server', () => {
  const net = buildTsLab(), m = () => net.get('DC-MGMT-SRV').rt.msgs.map(x => x.from + ' ' + x.text).join('\n');
  net.S; net.get('DC-MGMT-SRV').rt.msgs = [];
  term(net, 'HQ-CORE1').type('configure terminal', 'interface loopback 5', 'shutdown', 'end'); has(m(), 'HQ-CORE1 %SYS-5-CONFIG_I');
  net.disconnect(net.linkAt('BR-EDGE', 'GigabitEthernet0/0/0').id); net.settle(); has(m(), 'HQ-EDGE %OSPF-5-ADJCHG'); hasNot(m(), 'BR-EDGE %');
  has(term(net, 'BR-EDGE').type('show logging'), 'not answering'); has(term(net, 'BR-EDGE').type('show ntp status'), 'unsynchronized'); has(term(net, 'HQ-ACC1').type('show ntp associations'), /\*~10\.30\.200\.13/);
});
test('NTP and syslog lines now count as simulated, and "no" removes them', () => {
  const net = buildTsLab(), t = term(net, 'HQ-EDGE'); hasNot(t.type('configure terminal', 'ntp server 10.1.1.1', 'logging host 10.1.1.2'), 'no effect'); has(t.type('logging buffered 8192'), 'no effect');
  t.type('no ntp server 10.1.1.1', 'no ntp server 10.30.200.13', 'end'); has(t.type('show ntp status'), 'No NTP server is set');
});
test('SSH over IPv6, and an IPv4 access class that doesn\'t cover it', () => {
  const net = buildTsLab(); ok(remote(net.S, D(net, 'BR-GUEST-01'), ip6n('2001:DB8:20:70::1')).ok);
});
test('changes and rollback cover IPv6, NTP and logging', () => {
  const net = buildTsLab(), d = net.get('BR-EDGE'), a = d.cfg.clone();
  eq(applyLines(d, ['no ipv6 unicast-routing', 'no ntp server 10.30.200.13', 'logging host 10.9.9.9', 'interface gi0/0/2.70', 'no ipv6 address', 'ipv6 address 2001:DB8:20:99::1/64', 'ipv6 address FE80::70 link-local', 'ipv6 route 2001:DB8:5::/48 2001:DB8:FFFF::3 20']), []);
  const go = diffConfig(d.model, a, d.cfg, applyOffline), back = diffConfig(d.model, d.cfg, a, applyOffline); ok(go.exact && back.exact);
});
test('PC and server settings check IPv6 addresses', () => {
  eq(problem('pc', { dhcp: true, v6: 'static', ip6: '2001:db8::5/64', gw6: '' }), null); has(problem('pc', { dhcp: true, v6: 'static', ip6: '2001:db8::5', gw6: '' }), 'prefix length'); has(problem('pc', { dhcp: true, v6: 'static', ip6: '2001:db8::5/64', gw6: 'zz' }), "isn't a valid");
});
test('old saved setups without the new settings still load', () => {
  const o = JSON.parse(JSON.stringify(buildTsLab().toJSON())); for (const d of o.devices) { if (d.host) { delete d.host.v6; delete d.host.ip6; delete d.host.gw6; if (d.host.services) for (const k of ['tftp', 'ntp', 'syslog']) delete d.host.services[k]; } delete d.rt.files; delete d.rt.msgs; }
  const net = Network.fromJSON(o); net.settle(); eq(net.get('HQ-SALES-01').host.v6, 'auto'); eq(net.get('DC-MGMT-SRV').host.services.tftp.on, false);
});
test('there are 20 tickets, each with the full set of fields', () => {
  eq(TICKETS.map(t => t.id), Array.from({ length: 20 }, (_, i) => `INC-${4101 + i}`));
  for (const t of TICKETS) { for (const k of ['title', 'reporter', 'text', 'info', 'expected', 'cause', 'verify', 'opened', 'site', 'affected', 'category', 'scope', 'priority']) ok(t[k], t.id + ' ' + k); eq([t.hints.length, t.isolate.length > 1, t.fix.length > 0], [3, true, true], t.id); }
});
test('a fault never leaves a trace of old leases', () => { const net = buildTickets(['INC-4116']); eq(Object.values(net.get('HQ-EDGE').rt.leases).filter(l => l.pool === 'HQ-FINANCE').length, 0); });
