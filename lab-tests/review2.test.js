// One test for each problem found in the review of the second batch of tickets.
import { test, ok, eq, has, hasNot } from './t.js';
import { Network } from '../lab/js/network.js';
import { buildTsLab, upgradeLab } from '../lab/js/tslab.js';
import { buildTickets, checkTicket } from '../lab/js/tickets.js';
import { acceptance, health, reach } from '../lab/js/checks.js';
import { ping } from '../lab/js/packet.js';
import { shareable } from '../lab/js/exporter.js';
import { ip6n, n2ip } from '../lab/js/util.js';
import { IosSession, PcSession } from '../lab/js/cli.js';

function term(net, id) {
  const out = [], s = new (net.get(id).cfg ? IosSession : PcSession)(net, id, (t, k) => { if (k !== 'echo') out.push(t); });
  const type = (...l) => { out.length = 0; for (const x of l) s.input(x); net.S; return out.join('\n'); };
  if (net.get(id).cfg) type('enable', 'Cisco123');
  return { s, type, conf: (...l) => type('configure terminal', ...l, 'end') };
}
const D = (net, id) => net.S.d.get(id), at = (net, id) => acceptance(net).find(r => r.id === id).pass;
const why = (net, id) => checkTicket(net, id, true).rows.filter(r => !r.pass).map(r => r.label + ': ' + r.why).join('\n');

test('1: INC-4118 stays open until the IPv6 server really answers, and AT-10 can fail', () => {
  const net = buildTickets(['INC-4118']); has(why(net, 'INC-4118'), 'BR-GUEST-01 can\'t reach it'); eq(at(net, 'AT-10'), false);
  term(net, 'BR-EDGE').conf('no ipv6 route ::/0 2001:DB8:FFFF::1', 'ipv6 unicast-routing');
  has(term(net, 'BR-GUEST-01').type('ping 2001:DB8:CAFE:100::10'), 'unreachable'); has(why(net, 'INC-4118'), 'can\'t reach it'); eq(at(net, 'AT-10'), false);
  term(net, 'BR-EDGE').conf('ipv6 route ::/0 2001:DB8:FFFF::1'); eq(why(net, 'INC-4118'), ''); eq(at(net, 'AT-10'), true);
  eq(reach(net, 'BR-GUEST-01', '2001:DB8:DEAD::1').ok, false);
  for (const bad of [null, undefined, NaN + '']) { let t = false; try { ping(net.S, D(net, 'BR-GUEST-01'), bad); } catch { t = true; } ok(t, 'a missing address must not look like a success'); }
});
test('2: work saved by the first version gains the new services and keeps its changes', () => {
  const o = JSON.parse(JSON.stringify(buildTsLab().toJSON()));
  for (const d of o.devices) {
    if (d.host) { for (const k of ['v6', 'ip6', 'gw6']) delete d.host[k]; if (d.host.services) for (const k of ['tftp', 'ntp', 'syslog']) delete d.host.services[k]; }
    if (d.id === 'ISP-RTR') for (const c of [d.cfg, d.startup]) c.sec = c.sec.map(([k, v]) => [k, v.filter(l => !l.startsWith('ipv6'))]);
  }
  const net = Network.fromJSON(o); net.get('HQ-CORE1').cfg.set('interface Loopback0', 'description mine');
  eq(at(net, 'AT-20'), false); upgradeLab(net); eq(acceptance(net).filter(r => !r.pass), []); eq(health(net).filter(r => !r.pass), []); has(net.get('HQ-CORE1').cfg.render(), 'description mine');
});
test('3: a PC never prints the hidden reason', () => {
  const a = term(buildTickets(['INC-4111']), 'HOME-USER').type('curl http://www.corp-public.lab'); has(a, 'Timed out'); hasNot(a, /10\.30\.200|LEAF4|Vlan/);
  const b = term(buildTickets(['INC-4107']), 'HQ-NOC-PC').type('curl http://intranet.corp.local'); has(b, 'Timed out'); hasNot(b, /10\.30\.200\.21|LEAF/);
  const c = term(buildTsLab(), 'HQ-NOC-PC'); has(c.type('curl http://nope.lab'), 'Could not resolve host: nope.lab'); has(c.type('curl http://10.30.200.13'), 'refused');
});
test('4: link-local addresses answer, and a router asks for the interface', () => {
  const net = buildTsLab(), g = D(net, 'BR-GUEST-01').l3[0].gw6, t = term(net, 'BR-GUEST-01'); ok(g);
  has(t.type('ping ' + n2ip(g)), 'Reply from FE80::'); has(t.type('tracert ' + n2ip(g)), 'Trace complete');
  const h = term(net, 'HQ-EDGE'), ll = n2ip(D(net, 'BR-EDGE').l3.find(I => I.name === 'GigabitEthernet0/0/0').ll);
  h.type('ping ' + ll); eq(h.s.prompt, 'Output Interface: '); has(h.type('gi0/0/1'), '100 percent'); has(h.type('ping ' + ll, 'fa9/9'), 'Invalid interface');
});
test('5: a second static NAT entry for the same public address is refused', () => {
  const net = buildTickets(['INC-4111']), t = term(net, 'HQ-EDGE');
  has(t.conf('ip nat inside source static 10.30.200.20 203.0.113.9'), '% similar static entry (10.30.200.21 -> 203.0.113.9) already exists');
  t.conf('no ip nat inside source static 10.30.200.21 203.0.113.9', 'ip nat inside source static 10.30.200.20 203.0.113.9'); eq(why(net, 'INC-4111'), '');
  hasNot(t.conf('ip nat inside source static tcp 10.1.1.1 80 203.0.113.8 80', 'ip nat inside source static tcp 10.1.1.2 22 203.0.113.8 22'), 'similar'); has(t.conf('ip nat inside source static tcp 10.1.1.3 8080 203.0.113.8 80'), 'similar');
});
test('6: fixes that leave the design broken don\'t close their tickets', () => {
  const run = (id, dev, ...l) => { const net = buildTickets([id]); term(net, dev).conf(...l); return why(net, id); };
  const up = ['interface gi0/2', 'no spanning-tree bpduguard enable', 'shutdown', 'no shutdown'];
  has(run('INC-4112', 'HQ-ACC1', ...up, 'switchport trunk allowed vlan 10'), 'standard allowed list'); has(run('INC-4112', 'HQ-ACC1', ...up, 'no switchport trunk native vlan'), 'native VLAN'); eq(run('INC-4112', 'HQ-ACC1', ...up), '');
  const net = buildTickets(['INC-4116']); for (const d of ['HQ-DIST1', 'HQ-DIST2']) term(net, d).conf('interface vlan 30', 'ip helper-address 10.255.255.1'); has(why(net, 'INC-4116'), 'still has another helper');
  has(run('INC-4119', 'BR-CORE', 'ip access-list standard NOC-ACCESS', '5 permit host 10.10.99.200'), 'design standard'); has(run('INC-4119', 'BR-CORE', 'line vty 0 15', 'access-class MGMT-ONLY in', 'transport input all'), 'Telnet');
  has(run('INC-4111', 'HQ-EDGE', 'no ip nat inside source static 10.30.200.21 203.0.113.9', 'ip nat inside source static tcp 10.30.200.20 80 203.0.113.9 80'), 'Only some ports');
});
test('7: "logging X" and "logging host X" are one setting', () => {
  const net = buildTsLab(), t = term(net, 'HQ-EDGE'), n = () => net.get('HQ-EDGE').cfg.lines('').filter(l => l.startsWith('logging')).length;
  t.conf('logging host 10.30.200.13'); eq(n(), 1); net.get('DC-MGMT-SRV').rt.msgs = []; t.conf('hostname HQ-EDGE'); eq(net.get('DC-MGMT-SRV').rt.msgs.length, 1); t.conf('no logging host 10.30.200.13'); eq(n(), 0);
});
test('8 and 9: management and IPv6 commands are understood or refused in plain words', () => {
  const net = buildTsLab(), t = term(net, 'HQ-EDGE');
  hasNot(t.conf('no ntp'), 'no effect'); has(t.type('show ntp status'), 'No NTP server'); eq(t.conf('ntp server 10.30.200.13 prefer').replace(/Enter configuration.*/, '').trim(), ''); has(t.type('show ntp status'), 'stratum 2');
  for (const c of ['ntp server ntp.corp.local', 'ntp server 10.1.1.1 key 1', 'logging host 10.1.1.1 transport udp port 514']) has(t.conf(c), "doesn't support", c);
  t.conf('ipv6 route 2001:DB8:BAD::/48 null0'); has(t.type('ping 2001:DB8:BAD::1'), '0 percent'); has(t.type('show ipv6 route static'), 'Null0');
  for (const c of ['show ipv6 route connected', 'show ipv6 route 2001:DB8:20::/48', 'clear ipv6 neighbors', 'ping ipv6 2001:DB8:CAFE:100::10 source gi0/0/1 repeat 3', 'ping ipv6 2001:DB8:CAFE:100::10 repeat 3', 'traceroute ipv6 2001:DB8:CAFE:100::10 source gi0/0/1']) hasNot(t.type(c), /Invalid|Incomplete|Ambiguous/, c);
  has(t.type('show ipv6 route'), /L +FF00::\/8/); has(t.type('copy tftp://10.30.200.13/x running-config'), "doesn't support");
  const p = term(net, 'BR-GUEST-01'); has(p.type('ping -6 2001:DB8:CAFE:100::10'), 'Reply from'); has(p.type('ping ::1'), 'Reply from ::1'); has(p.type('ping 127.0.0.1'), 'Reply from 127.0.0.1');
});
test('10: the log server starts INC-4115 with no messages', () => { for (const l of [['INC-4115'], ['INC-4112', 'INC-4115']]) eq(buildTickets(l).get('DC-MGMT-SRV').rt.msgs.length, 0); });
test('12: a shared setup carries no activity history', () => {
  const net = buildTsLab(), t = term(net, 'HQ-EDGE'); t.type('copy running-config tftp:', '10.30.200.13', 'CustomerX-Secret99'); t.conf('interface loopback 9'); ok(net.get('DC-MGMT-SRV').rt.files.length && net.get('DC-MGMT-SRV').rt.msgs.length);
  const s = JSON.stringify(shareable(net.toJSON())); hasNot(s, 'CustomerX'); hasNot(s, 'CONFIG_I');
});
test('"no" with its value left off is incomplete, not an error', () => {
  const net = buildTsLab(), t = term(net, 'HQ-DIST1'); t.type('configure terminal');
  for (const c of ['no vlan', 'no interface range', 'no username', 'no access-list', 'no ip route', 'no router ospf', 'no ip dhcp pool', 'no ipv6 route', 'no interface']) has(t.type(c), 'Incomplete', c);
  for (const c of ['no banner motd', 'no enable secret', 'no ip dhcp snooping vlan', 'no ntp server', 'no spanning-tree vlan 10 priority']) hasNot(t.type(c), /Incomplete|Invalid/, c);
  t.type('interface vlan 10'); for (const c of ['no ip address', 'no ip access-group', 'no description', 'no ip helper-address']) hasNot(t.type(c), /Incomplete|Invalid/, c);
});
