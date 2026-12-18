import { test, ok, eq, has, hasNot } from './t.js';
import { TICKETS, DAYS, PACKS, buildTickets, checkTicket, ticket } from '../lab/js/tickets.js';
import { EVIDENCE2, AFTER2, SHORT2 } from './day2.evidence.js';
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
export const fix = (net, id) => { const t = ticket(id); for (const [dev, lines, how] of t.fix) { if (how === 'settings') t.apply(net); else open(net, dev)(...lines); } };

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
Object.assign(EVIDENCE, {
  'INC-4102': [['HQ-SALES-15', 'ipconfig', /169\.254\./], ['HQ-ACC2', 'show vlan brief', /Fa0\/3\b/, 1], ['HQ-ACC2', 'show vlan brief', /10 +SALES +active +Fa0\/1, Fa0\/2, Fa0\/4/], ['HQ-ACC2', 'show interfaces FastEthernet0/3 switchport', /Access Mode VLAN: 11 \(Inactive\)/], ['HQ-ACC2', 'show interfaces status', /Fa0\/3 .* connected +11/]],
  'INC-4104': [['DC-SUP-01', 'ipconfig', /169\.254\./], ['DC-SUP-16', 'ipconfig /renew', /unable to contact/], ['DC-LEAF3', 'show ip interface brief', /Vlan130 +10\.30\.130\.1 .* up +up/], ['DC-LEAF3', 'show ip protocols', /Routing for Networks:[^]*10\.30\.254\.8/], ['DC-LEAF3', 'show ip protocols', /10\.30\.130\.0/, 1], ['DC-SPINE1', 'show ip route', /O +10\.30\.110\.0\/24[^]*O +10\.30\.120\.0\/24/], ['DC-SPINE1', 'show ip route', /10\.30\.130\.0/, 1], ['DC-IT-01', 'ipconfig', /10\.30\.120\./]],
  'INC-4106': [['BR-KIOSK-01', 'ipconfig', /169\.254\./], ['BR-GUEST-01', 'ipconfig', /10\.20\.70\./], ['BR-GUEST-SW', 'show vlan brief', /80 +KIOSK +active +Fa0\/5, Fa0\/6/], ['BR-GUEST-SW', 'show interfaces trunk', /allowed on trunk\nGi0\/1 +70,80,1000/], ['BR-EDGE', 'show vlans', /Virtual LAN ID: +81[^]*GigabitEthernet0\/0\/2\.80/], ['BR-EDGE', 'show running-config', /GigabitEthernet0\/0\/2\.80\n[^!]*encapsulation dot1Q 81/]],
  'INC-4107': [['HQ-NOC-PC', 'nslookup intranet.corp.local', /Address: +10\.30\.200\.21/], ['HQ-NOC-PC', 'curl http://10.30.200.12', /CORP INTRANET/], ['HQ-NOC-PC', 'curl http://intranet.corp.local', /CORP INTRANET/, 1], ['BR-SALES-01', 'curl http://www.internet.lab', /www\.internet\.lab/], ['DC-WEB', 'ipconfig', /10\.30\.200\.12/]],
  'INC-4111': [['HOME-USER', 'nslookup www.corp-public.lab', /203\.0\.113\.9/], ['HOME-USER', 'curl http://www.corp-public.lab', /CORP PUBLIC/, 1], ['HQ-SALES-01', 'curl http://10.30.200.20', /CORP PUBLIC WEBSITE/], ['HQ-EDGE', 'show ip nat translations', /203\.0\.113\.9 +10\.30\.200\.21/], ['DC-PUBWEB', 'ipconfig', /10\.30\.200\.20/]],
  'INC-4112': [['HQ-DIST2', 'show interfaces status', /Fa0\/1 .*notconnect/], ['HQ-ACC1', 'show interfaces status', /Gi0\/2 .*err-disabled/], ['HQ-ACC1', 'show logging', /SPANTREE-2-BLOCK_BPDUGUARD: Received BPDU on port GigabitEthernet0\/2 with BPDU Guard enabled\. Disabling port/], ['HQ-ACC1', 'show running-config interface GigabitEthernet0/2', /spanning-tree bpduguard enable/], ['HQ-ACC1', 'show running-config interface GigabitEthernet0/1', /bpduguard/, 1], ['HQ-SALES-01', 'ping 10.30.200.11', /Reply from/]],
  'INC-4114': [['HQ-WIFI-01', 'ipconfig', /disconnected/], ['HQ-DIST1', 'ping 10.10.50.5', /0 percent/], ['HQ-DIST1', 'show vlan brief', /99 +MANAGEMENT +active +Po2/], ['HQ-ACC1', 'show vlan brief', /50 +WIRELESS +active +Fa0\/24/], ['HQ-SALES-01', 'ping 10.30.200.11', /Reply from/]],
  'INC-4115': [['HQ-NOC-PC', 'ping 10.30.200.13', /timed out/], ['HQ-NOC-PC', 'ping 10.30.200.12', /Reply from/], ['DC-LEAF4', 'ping 10.30.200.13', /100 percent/], ['HQ-EDGE', 'show ntp status', /unsynchronized, stratum 16/], ['DC-MGMT-SRV', 'ipconfig', /10\.30\.200\.254/]],
  'INC-4116': [['HQ-FIN-01', 'ipconfig', /169\.254\./], ['HQ-FIN-23', 'ipconfig', /169\.254\./], ['HQ-HR-01', 'ipconfig', /10\.10\.40\./], ['HQ-DIST1', 'show ip interface Vlan30', /Helper address is 10\.255\.255\.100/], ['HQ-DIST2', 'show ip interface Vlan30', /10\.255\.255\.100/], ['HQ-DIST1', 'show ip interface Vlan10', /Helper address is 10\.255\.255\.1$/m], ['HQ-EDGE', 'show ip dhcp binding', /10\.10\.30\./, 1], ['HQ-EDGE', 'show ip dhcp binding', /10\.10\.10\.21/]],
  'INC-4118': [['BR-GUEST-01', 'ipconfig', /Link-local IPv6 Address[ .]*: FE80::/], ['BR-GUEST-01', 'ipconfig', /2001:DB8/, 1], ['BR-GUEST-01', 'ping 2001:DB8:CAFE:100::10', /Reply/, 1], ['BR-GUEST-01', 'curl http://www.internet.lab', /www\.internet\.lab/], ['BR-EDGE', 'show ipv6 interface GigabitEthernet0/0/2.70', /2001:DB8:20:70::1, subnet is 2001:DB8:20:70::\/64/], ['BR-EDGE', 'show running-config', /unicast-routing/, 1], ['HQ-EDGE', 'show running-config | include unicast-routing', /^ipv6 unicast-routing$/m]],
  'INC-4119': [['HQ-NOC-PC', 'ssh -l admin 10.255.255.12', /% Connection refused by remote host/], ['HQ-NOC-PC', 'ping 10.255.255.12', /Reply from/], ['HQ-NOC-PC', 'ssh -l admin 10.255.255.13', /Authorized access only/], ['BR-CORE', 'show access-lists', /MGMT-ONLY\n +10 permit 10\.10\.99\.0[^]*NOC-ACCESS\n +10 permit 10\.10\.90\.0/], ['BR-CORE', 'show running-config | section line vty', /line vty 0 4\n access-class NOC-ACCESS in[^]*line vty 5 15\n access-class NOC-ACCESS in/]],
  'INC-4120': [['DC-SPINE2', 'show ip ospf neighbor', /10\.255\.255\.24 /], ['DC-SPINE2', 'show ip ospf neighbor', /10\.255\.255\.27 /], ['DC-SPINE2', 'show ip ospf neighbor', /10\.255\.255\.25 /, 1], ['DC-SPINE2', 'show ip interface brief', /FastEthernet0\/2 +10\.30\.254\.33 .* up +up/], ['DC-LEAF2', 'show ip interface brief', /GigabitEthernet0\/2 +10\.30\.254\.22 /], ['DC-IT-01', 'ping 10.10.99.200', /Reply from/]],
});
const AFTER = {
  'INC-4102': [['HQ-ACC2', 'show vlan brief', /10 +SALES +active +Fa0\/1, Fa0\/2, Fa0\/3/]], 'INC-4104': [['DC-SPINE1', 'show ip route', /O +10\.30\.130\.0\/24/]], 'INC-4106': [['BR-EDGE', 'show ip interface brief', /GigabitEthernet0\/0\/2\.80 +10\.20\.80\.1 .* up +up/]],
  'INC-4107': [['HQ-NOC-PC', 'nslookup intranet.corp.local', /10\.30\.200\.12/]], 'INC-4111': [['HOME-USER', 'curl http://www.corp-public.lab', /CORP PUBLIC WEBSITE/]], 'INC-4112': [['HQ-ACC1', 'show interfaces trunk', /Gi0\/1 .*trunking[^]*Gi0\/2 .*trunking/], ['HQ-DIST2', 'show interfaces status', /Fa0\/1 .* connected/]],
  'INC-4114': [['HQ-DIST1', 'ping 10.10.50.5', /100 percent/], ['HQ-WIFI-01', 'ipconfig', /10\.10\.50\./]], 'INC-4115': [['HQ-EDGE', 'show ntp status', /synchronized, stratum 2, reference is 10\.30\.200\.13/]], 'INC-4116': [['HQ-EDGE', 'show ip dhcp binding', /10\.10\.30\.21/]],
  'INC-4118': [['BR-GUEST-01', 'ipconfig', /IPv6 Address[ .]*: 2001:DB8:20:70:/], ['BR-GUEST-01', 'ping 2001:DB8:CAFE:100::10', /Reply from 2001:DB8:CAFE:100::10/]], 'INC-4119': [['HQ-NOC-PC', 'ssh -l admin 10.255.255.12', /Authorized access only/], ['BR-CORE', 'show access-lists', /MGMT-ONLY\n +10 permit .*match/]], 'INC-4120': [['DC-SPINE2', 'show ip ospf neighbor', /10\.255\.255\.25 .*FULL/]],
  'INC-4101': [['DC-LEAF2', 'show interfaces status', /Fa0\/9 .* connected +120/]], 'INC-4103': [['HQ-EDGE', 'show access-lists NAT-INSIDE', /10\.20\.0\.0, wildcard bits 0\.0\.255\.255/]],
  'INC-4105': [['HQ-DIST1', 'show standby brief', /Vl20 .*10\.10\.20\.1\b/], ['HQ-DIST2', 'show standby brief', /Vl20 .*10\.10\.20\.1$/m]], 'INC-4108': [['HQ-ACC1', 'show port-security interface FastEthernet0/7', /Secure-up[^]*Maximum MAC Addresses +: 2[^]*Violation Count +: 0/]],
  'INC-4109': [['BR-DIST2', 'show ip ospf neighbor', /10\.255\.255\.12 .*FULL/], ['HQ-NOC-PC', 'ssh -l admin 10.255.255.14', /Authorized access only/]], 'INC-4110': [['HQ-ACC4', 'show interfaces trunk', /Gi0\/2 +10,20,30,40,50,99,150,1000/]],
  'INC-4113': [['BR-ACC2', 'show ip dhcp snooping binding', /10\.20\.10\.\d+ /]], 'INC-4117': [['HQ-DIST1', 'show etherchannel summary', /Po1\(SU\) +LACP +Fa0\/21\(P\) +Fa0\/22\(P\)/]],
};
Object.assign(EVIDENCE, EVIDENCE2);
Object.assign(AFTER, AFTER2);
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
    for (const [id, cmd, , how] of t.isolate) {
      ok(net.get(id), id + ' exists'); if (how === 'look') continue;
      const o = open(net, id)(...(net.get(id).cfg ? ['enable', cmd] : [cmd])); ok(!/Invalid input|Incomplete|not recognized|Ambiguous/.test(o), `${id}: ${cmd}\n${o}`); }
    ok(t.start.every(id => net.get(id)), 'devices to open exist');
  });
}
test('only the one ticket\'s fault is present in single mode', () => {
  for (const t of TICKETS) {
    const net = buildTickets([t.id]);
    for (const o of TICKETS) if (o !== t && o.id[5] === t.id[5]) eq(checkTicket(net, o.id).rows.filter(r => !r.pass), [], `${o.id} while ${t.id} is open`);
  }
});
for (const [name, ids] of [['Day 1', DAYS[1]], ['Day 2', DAYS[2]], ['8', PACKS[8].ids]]) test(`all at once, ${name}: every fault shows, and any order of fixes works`, () => {
  const orders = [ids, [...ids].reverse(), ...[3, 7, 11].slice(0, ids.length > 8 ? 3 : 2).map(k => ids.map((_, i) => ids[(i * k) % ids.length]))];
  eq(new Set(orders[2]).size, ids.length);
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
  ['INC-4102', 'HQ-ACC2', ['vlan 11'], /no address/],
  ['INC-4104', 'DC-SPINE1', ['ip route 10.30.130.0 255.255.255.0 10.30.254.10'], /no OSPF route/],
  ['INC-4106', 'BR-GUEST-SW', ['vlan 81', 'interface range fa0/5 - 6', 'switchport access vlan 81', 'interface gi0/1', 'switchport trunk allowed vlan add 81'], /design standard is VLAN 80/],
  ['INC-4112', 'HQ-ACC1', ['interface range fa0/1 - 24, gi0/1 - 2', 'no spanning-tree bpduguard enable', 'interface gi0/2', 'shutdown', 'no shutdown'], /no BPDU Guard/],
  ['INC-4114', 'HQ-DIST1', ['interface fa0/10', 'switchport access vlan 50'], /Port-channel2/],
  ['INC-4116', 'HQ-DIST1', ['interface vlan 30', 'ip helper-address 10.255.255.1'], /HQ-DIST2 Vlan30/],
  ['INC-4119', 'BR-CORE', ['line vty 0 15', 'no access-class NOC-ACCESS in'], /HQ-SALES-01 can open SSH/],
  ['INC-4119', 'BR-CORE', ['ip access-list standard NOC-ACCESS', '5 permit any'], /HQ-SALES-01 can open SSH/],
  ['INC-4120', 'DC-SPINE2', ['router ospf 10', 'network 10.30.254.32 0.0.0.3 area 0'], /It has 3/],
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
for (const [id, dev, lines, why] of [...SHORT, ...SHORT2]) test(`${id}: shortcut "${lines.at(-1)}" on ${dev} doesn't close it`, () => {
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
test('INC-4111 and INC-4115: moving the server, or adding a wrong gateway, doesn\'t close them', () => {
  let net = buildTickets(['INC-4111']); Object.assign(net.get('DC-PUBWEB').host, { ip: '10.30.200.21' }); net.touch(); ok(!checkTicket(net, 'INC-4111', true).pass);
  net = buildTickets(['INC-4115']); net.get('DC-MGMT-SRV').host.gw = '10.30.200.12'; net.touch(); ok(!checkTicket(net, 'INC-4115', true).pass);
});
test('INC-4104 also closes when the network is redistributed, and INC-4119 when NOC-ACCESS is corrected', () => {
  let net = buildTickets(['INC-4104']); open(net, 'DC-LEAF3')('enable', 'configure terminal', 'router ospf 10', 'redistribute connected subnets', 'end'); eq(checkTicket(net, 'INC-4104', true).rows.filter(r => !r.pass), []);
  net = buildTickets(['INC-4119']); open(net, 'BR-CORE')('enable', 'configure terminal', 'ip access-list standard NOC-ACCESS', 'no 10', '10 permit 10.10.99.0 0.0.0.255', 'end'); eq(checkTicket(net, 'INC-4119', true).rows.filter(r => !r.pass), []);
});
