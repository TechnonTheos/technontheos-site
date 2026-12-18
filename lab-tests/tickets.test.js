import { test, ok, eq, has, hasNot } from './t.js';
import { TICKETS, buildTickets, checkTicket, ticket } from '../lab/js/tickets.js';
import { IosSession, PcSession } from '../lab/js/cli.js';
import { acceptance, health } from '../lab/js/checks.js';

// A person at a keyboard: types lines, answers the enable password, returns what was printed.
export function open(net, id) {
  const out = [], w = (t, k) => { if (k !== 'echo') out.push(t); };
  const s = net.get(id).cfg ? new IosSession(net, id, w) : new PcSession(net, id, w);
  return (...lines) => {
    out.length = 0;
    for (const l of lines) { s.input(l); if (s.hidden) s.input('Cisco123'); }
    net.S;
    s.check();
    return out.join('\n');
  };
}
export const fix = (net, id) => { for (const [dev, lines] of ticket(id).fix) open(net, dev)(...lines); };

// What each isolation command has to show, from the published answer key.
const EVIDENCE = {
  'INC-4101': [['DC-IT-09', 'ipconfig', /Media disconnected/], ['DC-LEAF2', 'show interfaces status', /Fa0\/9 .*disabled/], ['DC-LEAF2', 'show interfaces status', /Fa0\/8 .* connected +120/], ['DC-LEAF2', 'show running-config interface FastEthernet0/9', /^ shutdown$/m]],
  'INC-4103': [['BR-SALES-01', 'ping 10.30.200.11', /Reply from 10\.30\.200\.11/], ['BR-SALES-01', 'ping 198.51.100.10', /Request timed out/], ['HQ-SALES-01', 'ping 198.51.100.10', /Reply from/], ['HQ-EDGE', 'show access-lists NAT-INSIDE', /10\.10\.0\.0[^]*10\.30\.0\.0/], ['HQ-EDGE', 'show access-lists NAT-INSIDE', /10\.20\.0\.0/, 1], ['HQ-EDGE', 'show ip nat translations', /10\.20\./, 1]],
  'INC-4105': [['HQ-ENG-01', 'ipconfig', /10\.10\.20\.\d+[^]*10\.10\.20\.1\b/], ['HQ-ENG-01', 'ping 10.10.20.1', /Request timed out/], ['HQ-ENG-01', 'ping 10.10.20.2', /Reply from/], ['HQ-ENG-01', 'ping 10.10.20.3', /Reply from/], ['HQ-DIST1', 'show logging', /HSRP-4-DIFFVIP1: Vlan20 Grp 20 active routers virtual IP address 10\.10\.20\.254 is different to the locally configured address 10\.10\.20\.1/], ['HQ-DIST2', 'show standby brief', /Vl20 .*Active .*10\.10\.20\.254/], ['HQ-DIST2', 'show standby brief', /Vl40 .*Active .*10\.10\.40\.1/]],
  'INC-4108': [['HQ-ACC1', 'show logging', /PORT_SECURITY-2-PSECURE_VIOLATION.*FastEthernet0\/7/], ['HQ-ACC1', 'show logging', /PM-4-ERR_DISABLE: psecure-violation/], ['HQ-ACC1', 'show port-security interface FastEthernet0/7', /Port Status +: Secure-shutdown[^]*Maximum MAC Addresses +: 1\n[^]*Security Violation Count +: 1/], ['HQ-ACC1', 'show interfaces status', /Fa0\/7 .*err-disabled/], ['HQ-SALES-07', 'ipconfig', /Media disconnected/]],
  'INC-4109': [['BR-OPS-01', 'ping 10.30.200.11', /Reply from 10\.20\.20\.3: Destination host unreachable/], ['BR-SALES-01', 'ping 10.30.200.11', /Reply from 10\.30\.200\.11/], ['HQ-NOC-PC', 'ssh -l admin 10.255.255.14', /timed out/], ['HQ-NOC-PC', 'ssh -l admin 10.255.255.13', /Authorized access only/], ['BR-DIST2', 'show ip ospf neighbor', /10\.255/, 1], ['BR-DIST2', 'show ip ospf interface GigabitEthernet0/1', /Timer intervals configured, Hello 5/], ['BR-CORE', 'show ip ospf interface FastEthernet0/2', /Hello 10/], ['BR-CORE', 'show ip ospf neighbor', /10\.255\.255\.11 /], ['BR-CORE', 'show ip ospf neighbor', /10\.255\.255\.13 /], ['BR-CORE', 'show ip ospf neighbor', /10\.255\.255\.14/, 1]],
  'INC-4110': [['HQ-HR-12', 'ipconfig', /169\.254\./], ['HQ-HR-01', 'ipconfig', /10\.10\.40\./], ['HQ-ACC4', 'show vlan brief', /40 +HR +active +Fa0\/12/], ['HQ-ACC4', 'show interfaces trunk', /allowed on trunk\nGi0\/1 +10,20,30,50,99,150,1000\nGi0\/2 +10,20,30,50,99,150,1000/]],
  'INC-4113': [['BR-SALES-10', 'ipconfig', /169\.254\./], ['BR-OPS-18', 'ipconfig', /169\.254\./], ['BR-SALES-01', 'ipconfig', /10\.20\.10\./], ['BR-ACC2', 'show ip dhcp snooping', /enabled[^]*10,20/], ['BR-ACC2', 'show ip dhcp snooping', /GigabitEthernet0\/1 +yes/, 1], ['BR-ACC1', 'show ip dhcp snooping', /GigabitEthernet0\/1 +yes[^]*GigabitEthernet0\/2 +yes/]],
  'INC-4117': [['HQ-DIST1', 'show etherchannel summary', /Po1\(SD\) +LACP +Fa0\/21\(I\) +Fa0\/22\(I\)/], ['HQ-DIST2', 'show etherchannel summary', /Po1\(SD\) +PAgP/], ['HQ-DIST2', 'show running-config', /interface FastEthernet0\/21\n[^!]*channel-group 1 mode desirable/], ['HQ-DIST1', 'show interfaces status', /Fa0\/21 .*connected/], ['HQ-SALES-01', 'ping 10.30.200.11', /Reply from/]],
};
const AFTER = {
  'INC-4101': [['DC-LEAF2', 'show interfaces status', /Fa0\/9 .* connected +120/]], 'INC-4103': [['HQ-EDGE', 'show access-lists NAT-INSIDE', /10\.20\.0\.0, wildcard bits 0\.0\.255\.255/]],
  'INC-4105': [['HQ-DIST1', 'show standby brief', /Vl20 .*10\.10\.20\.1\b/], ['HQ-DIST2', 'show standby brief', /Vl20 .*10\.10\.20\.1$/m]], 'INC-4108': [['HQ-ACC1', 'show port-security interface FastEthernet0/7', /Secure-up[^]*Maximum MAC Addresses +: 2[^]*Violation Count +: 0/]],
  'INC-4109': [['BR-DIST2', 'show ip ospf neighbor', /10\.255\.255\.12 .*FULL/], ['HQ-NOC-PC', 'ssh -l admin 10.255.255.14', /Authorized access only/]], 'INC-4110': [['HQ-ACC4', 'show interfaces trunk', /Gi0\/2 +10,20,30,40,50,99,150,1000/]],
  'INC-4113': [['BR-ACC2', 'show ip dhcp snooping binding', /10\.20\.10\.\d+ /]], 'INC-4117': [['HQ-DIST1', 'show etherchannel summary', /Po1\(SU\) +LACP +Fa0\/21\(P\) +Fa0\/22\(P\)/]],
};
const look = (net, list, tag) => { for (const [id, cmd, re, not] of list) { const t = open(net, id)(...(net.get(id).cfg ? ['enable', cmd] : [cmd])); (not ? hasNot : has)(t, re, `${tag} ${id}: ${cmd}`); } };

for (const t of TICKETS) {
  test(`${t.id}: symptom, evidence, check fails, published fix closes it`, () => {
    const net = buildTickets([t.id]);
    look(net, EVIDENCE[t.id], 'before');
    ok(!checkTicket(net, t.id, true).pass, 'the check must fail before the fix');
    open(net, 'HQ-CORE1')('enable', 'configure terminal', 'interface Loopback5', 'ip address 10.99.5.1 255.255.255.0', 'end');
    ok(!checkTicket(net, t.id, true).pass, 'an unrelated change must not close it');
    fix(net, t.id);
    eq(checkTicket(net, t.id, true).rows.filter(r => !r.pass), []);
    look(net, AFTER[t.id], 'after');
    const at = acceptance(net).filter(r => !r.pass);
    // INC-4103 and others leave the lab as healthy as the reference.
    eq(at, []);
  });
  test(`${t.id}: every isolation step in the solution runs`, () => {
    const net = buildTickets([t.id]);
    for (const [id, cmd] of t.isolate) { const o = open(net, id)(...(net.get(id).cfg ? ['enable', cmd] : [cmd])); ok(!/Invalid input|Incomplete|not recognized|Ambiguous/.test(o), `${id}: ${cmd}\n${o}`); }
    ok(t.start.every(id => net.get(id)), 'devices to open exist');
  });
}
test('only the one ticket\'s fault is present in single mode', () => {
  for (const t of TICKETS) {
    const net = buildTickets([t.id]);
    for (const o of TICKETS) if (o !== t) eq(checkTicket(net, o.id).rows.filter(r => !r.pass), [], `${o.id} while ${t.id} is open`);
  }
});
test('full queue: all eight faults show, and any order of fixes works', () => {
  const ids = TICKETS.map(t => t.id);
  const orders = [ids, [...ids].reverse(), ...[3, 5, 7].map(k => ids.map((_, i) => ids[(i * k) % 8])), [...ids].sort((a, b) => (a.slice(-1) < b.slice(-1) ? -1 : 1))];
  for (const ord of orders) {
    const net = buildTickets(ids);
    for (const id of ids) ok(!checkTicket(net, id, true).pass, `${id} is open at the start`);
    ord.forEach((id, i) => {
      fix(net, id);
      const r = checkTicket(net, id, true);
      ok(r.pass, `${id} in ${ord.join()}: ${r.rows.filter(x => !x.pass).map(x => x.why).join('; ')}`);
      for (const later of ord.slice(i + 1)) ok(!checkTicket(net, later, true).pass, `${later} still open after ${id}`);
    });
    eq(health(net).filter(r => !r.pass), []);
  }
});
const SHORT = [
  ['INC-4108', 'HQ-ACC1', ['interface fa0/7', 'no switchport port-security', 'shutdown', 'no shutdown'], /Port security is off/],
  ['INC-4108', 'HQ-ACC1', ['interface fa0/7', 'switchport port-security maximum 50', 'shutdown', 'no shutdown'], /design standard is 2/],
  ['INC-4113', 'BR-ACC2', ['no ip dhcp snooping'], /turned off/],
  ['INC-4113', 'BR-ACC2', ['interface range fa0/1 - 24, gi0/1 - 2', 'ip dhcp snooping trust'], /user port/],
  ['INC-4103', 'HQ-EDGE', ['ip access-list standard NAT-INSIDE', 'permit any'], /permits more/],
  ['INC-4110', 'HQ-ACC4', ['interface range gi0/1 - 2', 'switchport trunk allowed vlan all'], /design standard/],
  ['INC-4110', 'HQ-ACC4', ['interface range gi0/1 - 2', 'switchport trunk allowed vlan 40'], /design standard/],
  ['INC-4105', 'HQ-DIST2', ['interface vlan 20', 'shutdown'], /both run HSRP/],
  ['INC-4109', 'BR-DIST2', ['interface vlan 20', 'shutdown'], /no full OSPF/],
  ['INC-4109', 'BR-DIST2', ['ip route 0.0.0.0 0.0.0.0 10.20.255.9'], /no full OSPF/],
];
for (const [id, dev, lines, why] of SHORT) test(`${id}: shortcut "${lines.at(-1)}" on ${dev} doesn't close it`, () => {
  const net = buildTickets([id]);
  open(net, dev)('enable', 'configure terminal', ...lines, 'end');
  const r = checkTicket(net, id, true);
  ok(!r.pass); has(r.rows.filter(x => !x.pass).map(x => x.why).join('; '), why);
});
test('a different correct fix also closes INC-4109: changing the other end', () => {
  const net = buildTickets(['INC-4109']);
  open(net, 'BR-CORE')('enable', 'configure terminal', 'interface fa0/2', 'ip ospf hello-interval 5', 'end');
  eq(checkTicket(net, 'INC-4109', true).rows.filter(r => !r.pass), []);
});
