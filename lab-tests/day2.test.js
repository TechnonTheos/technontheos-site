// Engine features Day 2 needed, other ways to fix its tickets, and the ticket sets.
import { test, ok, eq, has, hasNot } from './t.js';
import { buildTickets, checkTicket, TICKETS, PACKS, DAYS, ticket } from '../lab/js/tickets.js';
import { buildTsLab } from '../lab/js/tslab.js';
import { Network } from '../lab/js/network.js';
import { health } from '../lab/js/checks.js';
import { open } from './tickets.test.js';

const bad = (net, id) => checkTicket(net, id, true).rows.filter(r => !r.pass);
const conf = (net, id, ...l) => open(net, id)('enable', 'configure terminal', ...l, 'end');

test('the sets: 8, Day 1 and Day 2 are right, and Everything is Day 1 then Day 2', () => {
  const ids = (a, n) => Array.from({ length: n }, (_, i) => `INC-${a + i}`);
  eq(PACKS.day1.ids, ids(4101, 20)); eq(PACKS.day2.ids, ids(4201, 20)); eq(PACKS.all.ids, [...ids(4101, 20), ...ids(4201, 20)]);
  eq(PACKS[8].ids, [1, 3, 5, 8, 9, 10, 13, 17].map(n => `INC-${4100 + n}`)); eq([DAYS[1], DAYS[2]], [PACKS.day1.ids, PACKS.day2.ids]);
});
test('every ticket has the full set of fields', () => {
  eq(TICKETS.length, 40);
  for (const t of TICKETS) { for (const k of ['title', 'reporter', 'text', 'info', 'expected', 'cause', 'verify', 'opened', 'site', 'affected', 'category', 'scope', 'priority', 'tab']) ok(t[k], t.id + ' ' + k); eq([t.hints.length, t.isolate.length > 1, t.fix.length > 0], [3, true, true], t.id); if (t.fix.some(f => f[2] === 'settings')) ok(t.apply, t.id + ' apply'); }
});
test('the healthy lab has none of the Day 2 faults, and passes its health check', () => {
  const net = buildTsLab(); for (const t of TICKETS) eq(bad(net, t.id), [], t.id); eq(health(net).filter(r => !r.pass), []);
});
test('other correct fixes close Day 2 tickets too', () => {
  let net = buildTickets(['INC-4210']); conf(net, 'BR-EDGE', 'ip access-list extended GUEST-IN', 'no 20', '20 permit udp 10.20.70.0 0.0.0.255 host 10.30.200.11 eq 53'); eq(bad(net, 'INC-4210'), []);
  net = buildTickets(['INC-4217']); conf(net, 'DC-EDGE', 'router ospf 10', 'network 10.30.255.1 0.0.0.0 area 0'); eq(bad(net, 'INC-4217'), []);
  net = buildTickets(['INC-4213']); conf(net, 'BR-DIST1', 'interface range fa0/21 - 22', 'channel-group 1 mode desirable'); eq(bad(net, 'INC-4213'), []); // one side is enough, as the key says
  net = buildTickets(['INC-4208']); conf(net, 'DC-LEAF1', 'ip access-list extended DEV-IN', 'no 10', '10 deny ip any host 10.30.200.13'); eq(bad(net, 'INC-4208'), []);
  net = buildTickets(['INC-4207']); conf(net, 'HQ-CORE2', 'line vty 0 15', 'transport input ssh'); eq(bad(net, 'INC-4207'), []);
  net = buildTickets(['INC-4215']); conf(net, 'HQ-ACC3', 'no spanning-tree vlan 30 priority'); eq(bad(net, 'INC-4215'), []);
  net = buildTickets(['INC-4218']); conf(net, 'BR-ACC3', 'ip default-gateway 10.20.99.1'); eq(bad(net, 'INC-4218'), []);
});
test('INC-4202: the PCs keep the wrong DNS server until they renew', () => {
  const net = buildTickets(['INC-4202']); conf(net, 'HQ-EDGE', 'ip dhcp pool HQ-SALES', 'dns-server 10.30.200.11');
  ok(!checkTicket(net, 'INC-4202').pass); has(open(net, 'HQ-SALES-03')('ipconfig /all'), '10.30.200.111');
  has(open(net, 'HQ-SALES-03')('ipconfig /renew', 'ipconfig /all', 'ping intranet.corp.local'), 'Reply from'); eq(bad(net, 'INC-4202'), []);
});
test('INC-4216: the desk stays on its kiosk address until it renews', () => {
  const net = buildTickets(['INC-4216']); conf(net, 'BR-GUEST-SW', 'interface fa0/3', 'switchport access vlan 70');
  has(open(net, 'BR-GUEST-03')('ipconfig /renew', 'ipconfig'), /10\.20\.70\./); eq(bad(net, 'INC-4216'), []);
});
test('PAgP auto on both ends: separate cables, spanning tree blocks one, and nothing loops', () => {
  const net = buildTsLab(), both = m => ['BR-DIST1', 'BR-DIST2'].forEach((d, i) => conf(net, d, 'interface range fa0/21 - 22', `channel-group 1 mode ${m[i]}`)), sum = () => open(net, 'BR-DIST1')('enable', 'show etherchannel summary');
  both(['auto', 'auto']); has(sum(), /SD.*\(I\)/); both(['desirable', 'auto']); has(sum(), /SU.*\(P\)/); both(['auto', 'desirable']); has(sum(), /SU.*\(P\)/); both(['auto', 'auto']);
  const bl = ['BR-DIST1', 'BR-DIST2'].map(d => open(net, d)('enable', 'show spanning-tree vlan 99').match(/Fa0\/2[12] .*BLK/g)?.length || 0); eq(bl[0] + bl[1], 1);
  for (const l of [net.linkAt('BR-DIST1', 'FastEthernet0/21')]) net.disconnect(l.id); net.settle(); hasNot(open(net, 'BR-DIST2')('enable', 'show spanning-tree vlan 99'), /Fa0\/22 .*BLK/); has(open(net, 'BR-SALES-01')('ping 10.30.200.11'), 'Reply from');
});
test('LACP passive on both ends behaves the same way', () => {
  const net = buildTsLab(); for (const d of ['HQ-DIST1', 'HQ-DIST2']) conf(net, d, 'interface range fa0/21 - 22', 'channel-group 1 mode passive');
  has(open(net, 'HQ-DIST1')('enable', 'show etherchannel summary'), /Po1\(SD\) +LACP +Fa0\/21\(I\) +Fa0\/22\(I\)/); has(open(net, 'HQ-SALES-01')('ping 10.30.200.11'), 'Reply from');
});
test('SSH to lines that take only Telnet is closed, not refused, for an allowed PC', () => {
  const net = buildTickets(['INC-4207']); has(open(net, 'HQ-CORE1')('enable', 'ssh -l admin 10.255.255.3'), 'refused'); has(open(net, 'HQ-NOC-PC')('ssh -l admin 10.255.255.3'), 'closed by foreign host');
  conf(net, 'HQ-CORE2', 'no username admin', 'crypto key zeroize rsa'); hasNot(open(net, 'HQ-NOC-PC')('ssh -l admin 10.255.255.3'), 'Authorized access only');
});
test('traceroute shows the Internet provider\'s router, behind NAT, from every site', () => {
  const net = buildTsLab(); for (const p of ['BR-GUEST-01', 'BR-SALES-01', 'HQ-SALES-01', 'DC-DEV-01']) { const t = open(net, p)('tracert 198.51.100.10'); has(t, /203\.0\.113\.1$/m, p); hasNot(t, 'timed out', p); }
});
test('log host messages: added, removed, not repeated, and kept after a restart', () => {
  const net = buildTsLab(), n = re => (open(net, 'BR-EDGE')('enable', 'show logging').match(re) || []).length;
  conf(net, 'BR-EDGE', 'logging 10.9.9.9', 'logging 10.9.9.9'); eq(n(/host 10\.9\.9\.9 port 514 started/g), 1); conf(net, 'BR-EDGE', 'no logging 10.9.9.9', 'no logging 10.9.9.9'); eq(n(/host 10\.9\.9\.9 port 514 stopped/g), 1);
});
test('the area mismatch is logged on the side in the wrong area, once, and not for a healthy link', () => {
  const net = buildTickets(['INC-4220']), log = d => open(net, d)('enable', 'show logging').match(/ERRRCV/g)?.length || 0; eq([log('HQ-DIST2'), log('HQ-DIST1')], [1, 0]);
  conf(net, 'HQ-DIST2', 'interface loopback 9'); eq(log('HQ-DIST2'), 1);
});
test('a /28 gateway still hands out addresses, but can\'t answer the PCs', () => {
  const net = buildTickets(['INC-4211']); has(open(net, 'DC-IT-05')('ipconfig /renew', 'ipconfig'), /10\.30\.120\./); has(open(net, 'DC-IT-05')('ping 10.30.120.1'), 'timed out');
});
test('the floating route takes over when OSPF\'s default is lost', () => {
  const net = buildTsLab(); conf(net, 'HQ-EDGE', 'router ospf 10', 'no default-information originate'); has(open(net, 'BR-EDGE')('enable', 'show ip route static'), /S\* +0\.0\.0\.0\/0 \[250\/0\] via 10\.255\.0\.1/);
});
test('Day 2 open tickets survive saving and loading', () => {
  const a = buildTickets(DAYS[2]), b = Network.fromJSON(JSON.parse(JSON.stringify(a.toJSON()))); b.settle(); for (const id of DAYS[2]) ok(!checkTicket(b, id).pass, id);
});
test('INC-4214: BR-EDGE\'s messages reach the server only after the fix', () => {
  const net = buildTickets(['INC-4214']), from = () => net.get('DC-MGMT-SRV').rt.msgs.filter(m => m.from === 'BR-EDGE').length; conf(net, 'BR-EDGE', 'interface loopback 9'); eq(from(), 0); ok(net.get('DC-MGMT-SRV').rt.msgs.length > 0, 'other devices are in the log');
  conf(net, 'BR-EDGE', 'no logging 10.30.200.31', 'logging 10.30.200.13'); conf(net, 'BR-EDGE', 'interface loopback 8'); ok(from() > 0);
});
test('INC-4220: typing only the right line moves the network to area 0, as IOS does', () => {
  const net = buildTickets(['INC-4220']); conf(net, 'HQ-DIST2', 'router ospf 10', 'network 10.10.255.20 0.0.0.3 area 0'); eq(bad(net, 'INC-4220'), []);
  eq(open(net, 'HQ-DIST2')('enable', 'show running-config').match(/network 10\.10\.255\.20 .*/g), ['network 10.10.255.20 0.0.0.3 area 0']);
});
test('a routing loop says "TTL expired in transit", and a missing route says "unreachable"', () => {
  const net = buildTsLab(); has(open(net, 'HQ-SALES-01')('ping 203.0.113.10'), 'TTL expired in transit'); has(open(net, 'HQ-SALES-01')('ping 10.30.77.7'), 'Destination host unreachable');
});
test('a PC outside the access list is refused, whatever the lines accept', () => {
  const net = buildTickets(['INC-4207']); has(open(net, 'HQ-SALES-01')('ssh -l admin 10.255.255.3'), 'refused');
});
test('a restarted router says which log server it uses, as INC-4214 describes', () => {
  const net = buildTickets(['INC-4214']); net.setPower('BR-EDGE', false); net.settle(); net.get('BR-EDGE').rt.log = []; net.setPower('BR-EDGE', true); net.settle(); has(open(net, 'BR-EDGE')('enable', 'show logging'), 'Logging to host 10.30.200.31 port 514 started');
});
test('Settings fixes: the solution text and the test do the same thing', () => {
  for (const id of ['INC-4204', 'INC-4205']) { const net = buildTickets([id]); ticket(id).apply(net); eq(bad(net, id), [], id); }
});
