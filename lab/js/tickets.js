// All 40 tickets: the first eight are here, the other 12 of Day 1 in tickets-more.js and Day 2 in tickets-day2.js. Wording, fault,
// isolation and fix follow the published TS-Tickets and TS-20items documents. Checks look at the
// result, never at the commands that were typed.
import { ip2n, fmtVlans, shortIf } from './util.js';
import { run, leaseProblem } from './checks.js';
import { aclCheck } from './compile.js';
import { buildTsLab } from './tslab.js';
import { D, FA, GI, DNS, WEB, pcs, row, first, go, leases, portOf } from './ticket-tools.js';
import { MORE } from './tickets-more.js';
import { DAY2 } from './tickets-day2.js';

const hsrpOf = (net, id, v) => D(net, id).hsrp.find(h => h.I.name === 'Vlan' + v);
const HQ_VLANS = '10,20,30,40,50,99,150,1000';

const FIRST = [
  {
    id: 'INC-4101', priority: 'P3', scope: 'Single user', opened: '09/24/2026 07:42', category: 'Wired connectivity', site: 'Data Center campus, IT area', tab: 'dc',
    title: 'My PC says the network cable is unplugged', reporter: 'Priya Natarajan (IT Analyst)', affected: 'DC-IT-09',
    text: 'My PC says the network cable is unplugged. I swapped the patch cable at my desk and it still says the same thing. DC-IT-08 next to me is working fine.',
    info: 'User has already rebooted twice. No other DC IT users have called in.', expected: 'DC-IT-09 connects and gets an address in the IT range.',
    start: ['DC-IT-09', 'DC-LEAF2'], users: () => pcs('DC-IT', 9, 9),
    fault: net => run(net, 'DC-LEAF2', [`interface ${FA(9)}`, 'shutdown']),
    check: net => {
      const p = pcs('DC-IT', 9, 9)[0], { f } = portOf(net, p.id);
      return [row('DC-IT-09 has an address in the IT range', leaseProblem(net, p)), row('It reaches DC-DNS (10.30.200.11)', go(net, p.id, DNS)),
        row('Its switch port is an access port in VLAN 120', f?.mode === 'access' && f.access === 120 ? null : 'The port it uses isn\'t an access port in VLAN 120')];
    },
    hints: ['The user says the cable looks unplugged. Which switch and port does DC-IT-09 use? Compare it with the port next to it.', 'On DC-LEAF2, run "show interfaces status". Look for the port that isn\'t connected.', 'The word "disabled" means someone turned that port off on purpose.'],
    cause: 'FastEthernet0/9 on DC-LEAF2, the port for DC-IT-09, was shut down, so the link never comes up.',
    isolate: [['DC-IT-09', 'ipconfig', 'The cable shows as disconnected.'], ['DC-LEAF2', 'show interfaces status', 'Fa0/9 is disabled while the ports beside it are connected.'], ['DC-LEAF2', 'show running-config interface FastEthernet0/9', 'The port has the line "shutdown".']],
    fix: [['DC-LEAF2', ['enable', 'configure terminal', 'interface FastEthernet0/9', 'no shutdown', 'end', 'copy running-config startup-config']], ['DC-IT-09', ['ipconfig /renew']]],
    verify: 'Fa0/9 is connected in VLAN 120, and DC-IT-09 gets a 10.30.120.x address and pings 10.30.200.11.',
  },
  {
    id: 'INC-4103', priority: 'P2', scope: 'Site-wide', opened: '09/24/2026 08:05', category: 'Internet access', site: 'Branch office, all users', tab: 'br',
    title: 'Nobody at the branch can get to outside websites', reporter: 'Dana Reyes (Branch Manager)', affected: 'All Branch users (BR-SALES, BR-OPS, BR-GUEST)',
    text: 'Nobody at the branch can get to outside websites like www.internet.lab. Our internal apps in the data center still work. HQ says their internet is fine.',
    info: 'Help desk confirmed: from BR-SALES-01, ping 10.30.200.11 works but ping 198.51.100.10 times out.', expected: 'Branch users can browse the Internet again.',
    start: ['BR-SALES-01', 'HQ-EDGE'], users: () => [],
    fault: net => run(net, 'HQ-EDGE', ['ip access-list standard NAT-INSIDE', 'no permit 10.20.0.0 0.0.255.255']),
    check: net => {
      const c = D(net, 'HQ-EDGE').c, lists = c.natList.map(l => c.acls.get(l.acl)).filter(a => a?.aces.length);
      const ok = ip => lists.some(a => aclCheck(a, { src: ip2n(ip), proto: 'ip' }).permit);
      return [row('Branch users reach the Internet', go(net, ['BR-SALES-01', 'BR-SALES-27', 'BR-GUEST-01'], WEB)), row('HQ and the data center still do too', go(net, ['HQ-SALES-01', 'DC-IT-01'], WEB)),
        row('NAT covers the company\'s address blocks and nothing else', !lists.length ? 'HQ-EDGE has no PAT rule that uses an access list' : !['10.10.10.21', '10.20.10.21', '10.30.120.21'].every(ok) ? 'The NAT access list doesn\'t cover all three sites'
          : ['192.0.2.1', '172.16.0.1', '10.99.0.1'].some(ok) ? 'The NAT access list permits more than 10.10.0.0/16, 10.20.0.0/16 and 10.30.0.0/16' : null)];
    },
    hints: ['Internal apps work, so routing is fine. What happens to a packet only when it leaves for the Internet?', 'All Internet traffic is translated on HQ-EDGE. Which addresses does it agree to translate?', 'On HQ-EDGE, run "show access-lists NAT-INSIDE" and look for each site\'s address block.'],
    cause: 'HQ-EDGE translates addresses for all three sites. Its access list NAT-INSIDE has no line for the Branch (10.20.0.0/16), so Branch packets leave untranslated and the replies can\'t come back.',
    isolate: [['BR-SALES-01', 'ping 198.51.100.10', 'The ping times out, while 10.30.200.11 answers.'], ['HQ-EDGE', 'show access-lists NAT-INSIDE', 'Only 10.10.0.0 and 10.30.0.0 are permitted.'], ['HQ-EDGE', 'show ip nat translations', 'No entry has a 10.20.x.x inside local address.']],
    fix: [['HQ-EDGE', ['enable', 'configure terminal', 'ip access-list standard NAT-INSIDE', 'permit 10.20.0.0 0.0.255.255', 'end', 'copy running-config startup-config']]],
    verify: 'A Branch PC pings 198.51.100.10, and "show ip nat translations" now has 10.20.x.x entries.',
  },
  {
    id: 'INC-4105', priority: 'P1', scope: 'Department down', opened: '09/24/2026 08:14', category: 'Wired connectivity', site: 'HQ campus, Engineering', tab: 'hq',
    title: 'Engineering can\'t reach the intranet, the data center or the Internet', reporter: 'Lena Brooks (Engineering Manager)', affected: 'All HQ Engineering users (HQ-ENG-01 to HQ-ENG-22)',
    text: 'Engineering can\'t reach the intranet, the data center, or the Internet. Our PCs have normal-looking addresses and we can ping each other, but nothing past that.',
    info: 'Help desk: HQ-ENG-01 has 10.10.20.x with gateway 10.10.20.1, but ping 10.10.20.1 times out.', expected: 'Engineering users can reach resources outside their subnet.',
    start: ['HQ-ENG-01', 'HQ-DIST2'], users: () => [],
    fault: net => run(net, 'HQ-DIST2', ['interface Vlan20', 'standby 20 ip 10.10.20.254']),
    check: net => {
      const a = hsrpOf(net, 'HQ-DIST1', 20), b = hsrpOf(net, 'HQ-DIST2', 20), vip = ip2n('10.10.20.1');
      return [row('Engineering reaches its gateway', go(net, ['HQ-ENG-01', 'HQ-ENG-22'], '10.10.20.1')), row('Engineering reaches the Internet', go(net, ['HQ-ENG-01', 'HQ-ENG-22'], WEB)),
        row('Both distribution switches share 10.10.20.1 with HSRP', a?.g.vip === vip && b?.g.vip === vip && [a.state, b.state].sort().join() === 'Active,Standby' ? null : 'HQ-DIST1 and HQ-DIST2 don\'t both run HSRP group 20 with 10.10.20.1'),
        row('HQ-DIST2 is the active gateway for VLAN 20, as designed', b?.state === 'Active' ? null : 'HQ-DIST2 isn\'t the active router for VLAN 20')];
    },
    hints: ['The PCs have good addresses and can reach each other, so look at the gateway itself.', 'The gateway 10.10.20.1 is shared by HQ-DIST1 and HQ-DIST2 with HSRP. Which one should be answering?', 'Run "show standby brief" on both switches and compare the virtual IP for group 20.'],
    cause: 'HQ-DIST2 is the active HSRP router for VLAN 20, but its virtual address is 10.10.20.254. The PCs use 10.10.20.1 as their gateway, and nothing answers for it.',
    isolate: [['HQ-ENG-01', 'ping 10.10.20.1', 'The gateway doesn\'t answer, but 10.10.20.2 and .3 do.'], ['HQ-DIST1', 'show logging', '%HSRP-4-DIFFVIP1 says the active router uses 10.10.20.254.'], ['HQ-DIST2', 'show standby brief', 'Vl20 is Active with 10.10.20.254. Every other group uses .1.']],
    fix: [['HQ-DIST2', ['enable', 'configure terminal', 'interface Vlan20', 'standby 20 ip 10.10.20.1', 'end', 'copy running-config startup-config']]],
    verify: 'Both switches show 10.10.20.1 for group 20, and HQ-ENG-01 pings 10.10.20.1 and 198.51.100.10.',
  },
  {
    id: 'INC-4108', priority: 'P3', scope: 'Single user', opened: '09/24/2026 08:31', category: 'Wired connectivity', site: 'HQ campus, Sales, 1st floor', tab: 'hq',
    title: 'Desktop support swapped my PC and the new one has never connected', reporter: 'Aisha Grant (Sales)', affected: 'HQ-SALES-07',
    text: 'Desktop support swapped my PC for a new one this morning. The new PC has never connected. The link light came on for a second and then went off.',
    info: 'The old PC worked in this same port yesterday.', expected: 'The replacement PC connects normally.',
    start: ['HQ-SALES-07', 'HQ-ACC1'], users: () => pcs('HQ-SALES', 7, 7),
    fault: net => {
      const s = 'interface ' + FA(7), d = net.get('HQ-ACC1');
      d.cfg.filter(s, l => !/^switchport port-security (mac-address sticky \S|maximum)/.test(l));
      d.cfg.set(s, 'switchport port-security mac-address sticky 0001.4263.9a7c');
      delete d.rt.ps[FA(7)];
      net.touch();
    },
    check: net => {
      const p = pcs('HQ-SALES', 7, 7)[0], { P, X, f } = portOf(net, p.id);
      return [row('HQ-SALES-07 has an address in the Sales range', leaseProblem(net, p)), row('It reaches DC-DNS (10.30.200.11)', go(net, p.id, DNS)),
        row('Port security is still on: 2 devices at most, learned addresses kept, shut down on violation', !f?.ps.on ? 'Port security is off on the port it uses' : f.ps.max !== 2 ? `The port allows ${f.ps.max} device${f.ps.max === 1 ? '' : 's'}. The design standard is 2` : !f.ps.sticky ? 'Sticky learning is off' : f.ps.viol !== 'shutdown' ? `The violation action is ${f.ps.viol}, not shutdown` : null),
        row('The port is secure and up', X && P.up ? null : 'The port isn\'t up')];
    },
    hints: ['The old PC worked in this port and the new one doesn\'t. What would a switch remember about the old PC?', 'On HQ-ACC1, run "show interfaces status" and "show logging".', 'Run "show port-security interface FastEthernet0/7". Compare the maximum with the neighboring ports. After you fix it, the port has to be shut and reopened.'],
    cause: 'Fa0/7 on HQ-ACC1 allows one device and remembers the old PC\'s MAC address (0001.4263.9a7c). The new PC was a violation, so the switch err-disabled the port.',
    isolate: [['HQ-ACC1', 'show logging', '%PORT_SECURITY-2-PSECURE_VIOLATION and %PM-4-ERR_DISABLE for Fa0/7.'], ['HQ-ACC1', 'show port-security interface FastEthernet0/7', 'Secure-shutdown, maximum 1, violation count 1.'], ['HQ-ACC1', 'show interfaces status', 'Fa0/7 is err-disabled.']],
    fix: [['HQ-ACC1', ['enable', 'configure terminal', 'interface FastEthernet0/7', 'no switchport port-security mac-address sticky 0001.4263.9A7C', 'switchport port-security maximum 2', 'shutdown', 'no shutdown', 'end', 'copy running-config startup-config']], ['HQ-SALES-07', ['ipconfig /renew']]],
    verify: 'The port is Secure-up with a maximum of 2 and no violations, and HQ-SALES-07 gets a 10.10.10.x address.',
  },
  {
    id: 'INC-4109', priority: 'P1', scope: 'Department down', opened: '09/24/2026 08:40', category: 'Wired connectivity', site: 'Branch office, Operations', tab: 'br',
    title: 'Operations can\'t reach the data center apps, HQ or the Internet', reporter: 'Kevin Osei (Branch Operations)', affected: 'Branch Operations users (BR-OPS)',
    text: 'Operations can\'t reach the data center apps, HQ, or the Internet. Our PCs have 10.20.20.x addresses. The Sales people sitting next to us are fine.',
    info: 'From BR-OPS-01: ping 10.30.200.11 returns "Destination host unreachable" from 10.20.20.3.', expected: 'Operations users reach off-site resources again.',
    start: ['BR-OPS-01', 'HQ-NOC-PC', 'BR-DIST2'], users: () => [],
    fault: net => run(net, 'BR-DIST2', [`interface ${GI(1)}`, 'ip ospf hello-interval 5']),
    check: net => {
      const n = (D(net, 'BR-DIST2').ospf?.ifs || []).flatMap(x => x.nbrs), h = hsrpOf(net, 'BR-DIST2', 20);
      return [row('Operations reaches the data center (10.30.200.11)', go(net, ['BR-OPS-01', 'BR-OPS-27'], DNS)), row('Operations reaches HQ', go(net, 'BR-OPS-01', '10.255.255.1', 'HQ-EDGE')),
        row('BR-DIST2 and BR-CORE are full OSPF neighbors', n.some(x => x.state === 'FULL' && x.X.D.dev.id === 'BR-CORE') ? null : 'BR-DIST2 has no full OSPF neighbor on its link to BR-CORE'),
        row('BR-DIST2 is the active gateway for VLAN 20, as designed', h?.state === 'Active' ? null : 'BR-DIST2 isn\'t the active router for VLAN 20')];
    },
    hints: ['The "unreachable" message comes from 10.20.20.3. Which device is that? Try to reach it from HQ-NOC-PC first.', 'SSH to BR-DIST2 fails, because it has no route back to you. Open its console and check "show ip route" and "show ip ospf neighbor".', 'Two OSPF routers must agree on their timers. Compare "show ip ospf interface" on BR-DIST2 Gi0/1 and BR-CORE Fa0/2.'],
    cause: 'BR-DIST2 Gi0/1 sends OSPF hellos every 5 seconds, while BR-CORE uses 10. The timers must match, so they never become neighbors. BR-DIST2 is the gateway for Operations and has no routes beyond its own networks. That is also why SSH to it fails and you need the console.',
    isolate: [['BR-OPS-01', 'ping 10.30.200.11', '10.20.20.3 answers "Destination host unreachable".'], ['HQ-NOC-PC', 'ssh -l admin 10.255.255.14', 'The connection times out, so a console visit is needed.'], ['BR-DIST2', 'show ip ospf neighbor', 'The list is empty.'], ['BR-DIST2', 'show ip ospf interface GigabitEthernet0/1', 'Hello 5. BR-CORE Fa0/2 shows Hello 10.'], ['BR-CORE', 'show ip ospf neighbor', 'Only 10.255.255.11 and 10.255.255.13 are listed.']],
    fix: [['BR-DIST2', ['enable', 'configure terminal', 'interface GigabitEthernet0/1', 'no ip ospf hello-interval', 'end', 'copy running-config startup-config']]],
    verify: 'BR-DIST2 shows 10.255.255.12 as FULL, and BR-OPS-01 pings 10.30.200.11.',
  },
  {
    id: 'INC-4110', priority: 'P1', scope: 'Department down', opened: '09/24/2026 08:44', category: 'Wired connectivity', site: 'HQ campus, HR, 2nd floor', tab: 'hq',
    title: 'Everyone in HR on the second floor has no network', reporter: 'Rosa Delgado (HR)', affected: 'HQ-HR-12 to HQ-HR-22',
    text: 'Everyone in HR on the second floor has no network - our PCs show 169.254 addresses. The HR people on the first floor are working.',
    info: 'Switch closet on the 2nd floor was worked on yesterday afternoon.', expected: '2nd-floor HR users get HR addresses and can work.',
    start: ['HQ-HR-12', 'HQ-ACC4'], users: () => pcs('HQ-HR', 12, 22),
    fault: net => run(net, 'HQ-ACC4', [`interface range ${GI(1)} - 2`, 'switchport trunk allowed vlan remove 40']),
    check: net => {
      const bad = [1, 2].map(n => { const f = D(net, 'HQ-ACC4').c.ifs.get(GI(n)), v = f.allowed ? fmtVlans(f.allowed) : 'all'; return f.mode !== 'trunk' ? `${shortIf(GI(n))} isn't a trunk` : v !== HQ_VLANS ? `${shortIf(GI(n))} allows ${v}. The design standard is ${HQ_VLANS}` : null; });
      return [row('All 11 HR users on the 2nd floor have HR addresses', leases(net, pcs('HQ-HR', 12, 22))), row('HR reaches DC-DNS (10.30.200.11)', go(net, ['HQ-HR-12', 'HQ-HR-22'], DNS)), row('HQ-NOC-PC on the same switch still works', go(net, 'HQ-NOC-PC', DNS)), row('Both uplinks allow the standard VLAN list', first(bad))];
    },
    hints: ['HR on the first floor works, so the HR network itself is fine. What do the second-floor users have in common?', 'All of them are on HQ-ACC4. Their ports are in VLAN 40 ("show vlan brief"). Can VLAN 40 leave the switch?', 'Run "show interfaces trunk" on HQ-ACC4 and read the list of allowed VLANs. When you add one, use the word "add", or you will replace the whole list.'],
    cause: 'Both uplinks on HQ-ACC4 leave VLAN 40 (HR) out of their allowed list, so HR traffic never leaves the switch and DHCP requests go nowhere.',
    isolate: [['HQ-HR-12', 'ipconfig', 'A 169.254.x.x address.'], ['HQ-ACC4', 'show vlan brief', 'VLAN 40 exists and Fa0/12-22 are in it.'], ['HQ-ACC4', 'show interfaces trunk', 'VLAN 40 is missing from "Vlans allowed on trunk" on Gi0/1 and Gi0/2.']],
    fix: [['HQ-ACC4', ['enable', 'configure terminal', 'interface range GigabitEthernet0/1 - 2', 'switchport trunk allowed vlan add 40', 'end', 'copy running-config startup-config']], ['HQ-HR-12', ['ipconfig /renew']]],
    verify: 'Both uplinks allow 10,20,30,40,50,99,150,1000, and the HR PCs renew to 10.10.40.x.',
  },
  {
    id: 'INC-4113', priority: 'P1', scope: 'Group down', opened: '09/24/2026 09:02', category: 'Wired connectivity', site: 'Branch office, middle bay', tab: 'br',
    title: 'About eighteen of us in the middle bay have 169.254 addresses', reporter: 'Samir Haddad (Branch Sales)', affected: 'BR-SALES-10 to 18 and BR-OPS-10 to 18',
    text: 'About eighteen of us in the middle bay have 169.254 addresses - both Sales and Operations. People in the other two bays are fine.',
    info: 'All affected PCs connect to the same access switch.', expected: 'Middle-bay users receive addresses.',
    start: ['BR-SALES-10', 'BR-ACC2', 'BR-ACC1'], users: () => [...pcs('BR-SALES', 10, 18), ...pcs('BR-OPS', 10, 18)],
    fault: net => run(net, 'BR-ACC2', [`interface range ${GI(1)} - 2`, 'no ip dhcp snooping trust']),
    check: net => {
      const c = D(net, 'BR-ACC2').c, up = [1, 2].filter(n => !c.ifs.get(GI(n)).trust), usr = [...c.ifs.values()].find(f => f.trust && f.name.startsWith('Fast'));
      return [row('All 18 middle-bay users have addresses', leases(net, [...pcs('BR-SALES', 10, 18), ...pcs('BR-OPS', 10, 18)])), row('They reach DC-DNS (10.30.200.11)', go(net, ['BR-SALES-10', 'BR-SALES-18'], DNS)),
        row('DHCP snooping is still on for VLANs 10 and 20', c.snoop && c.snoopVlans.has(10) && c.snoopVlans.has(20) ? null : 'DHCP snooping has been turned off'),
        row('Both uplinks are trusted, and no user port is', up.length ? `${shortIf(GI(up[0]))} isn't trusted` : usr ? `${shortIf(usr.name)} is a user port and is trusted` : null)];
    },
    hints: ['Two VLANs are affected on one switch, so the fault is probably on BR-ACC2 and not in one VLAN.', 'DHCP is failing and everything else looks normal. What on this switch inspects DHCP messages?', 'Run "show ip dhcp snooping" on BR-ACC2 and on BR-ACC1, and compare the list of trusted interfaces.'],
    cause: 'DHCP snooping is on for VLANs 10 and 20 on BR-ACC2, but its uplinks aren\'t trusted. The switch drops the server\'s answers when they arrive on those uplinks.',
    isolate: [['BR-SALES-10', 'ipconfig', 'A 169.254.x.x address.'], ['BR-ACC2', 'show ip dhcp snooping', 'On for VLANs 10,20, with no trusted interfaces.'], ['BR-ACC1', 'show ip dhcp snooping', 'For comparison: Gi0/1 and Gi0/2 are trusted.']],
    fix: [['BR-ACC2', ['enable', 'configure terminal', 'interface range GigabitEthernet0/1 - 2', 'ip dhcp snooping trust', 'end', 'copy running-config startup-config']], ['BR-SALES-10', ['ipconfig /renew']]],
    verify: 'Gi0/1 and Gi0/2 are trusted, and "show ip dhcp snooping binding" lists the users as they renew.',
  },
  {
    id: 'INC-4117', priority: 'P3', scope: 'Redundancy lost', opened: '09/24/2026 06:45', category: 'Network monitoring alert', site: 'HQ campus, Distribution', tab: 'hq',
    title: 'ALERT: Port-channel1 on HQ-DIST1 is DOWN', reporter: 'NOC monitoring (automated)', affected: 'Port-channel1 between HQ-DIST1 and HQ-DIST2',
    text: 'ALERT: Port-channel1 on HQ-DIST1 is DOWN. Member links Fa0/21 and Fa0/22 are physically up.',
    info: 'Users are not affected; traffic between the distribution switches is taking the long way through the access layer.', expected: 'Po1 is bundled (in use) with both members active.',
    start: ['HQ-DIST1', 'HQ-DIST2'], users: () => [],
    fault: net => run(net, 'HQ-DIST2', [`interface range ${FA(21)} - 22`, 'no channel-group 1', 'channel-group 1 mode desirable']),
    check: net => {
      const po = id => D(net, id).pos.get('Port-channel1'), st = id => { const p = po(id), n = p?.members.filter(m => m.flag === 'P').length || 0; return p?.up && n === 2 ? null : `Po1 on ${id} has ${n} of 2 members bundled`; };
      const lacp = id => (po(id)?.members.every(m => /active|passive/.test(m.mode)) ? null : `${id} isn't using LACP`);
      return [row('Po1 is up with both members on HQ-DIST1', st('HQ-DIST1')), row('Po1 is up with both members on HQ-DIST2', st('HQ-DIST2')), row('Both ends use LACP, the design standard for HQ', first([lacp('HQ-DIST1'), lacp('HQ-DIST2')]))];
    },
    hints: ['The cables are fine and both ports are up, so the two switches disagree about something.', 'Run "show etherchannel summary" on both switches and compare the Protocol column.', 'LACP and PAgP can\'t talk to each other. The design standard for HQ is LACP. Take the ports out of the group before you change the protocol.'],
    cause: 'HQ-DIST1 uses LACP ("mode active") and HQ-DIST2 uses PAgP ("mode desirable"). The two protocols can\'t negotiate, so the ports never bundle.',
    isolate: [['HQ-DIST1', 'show etherchannel summary', 'Po1(SD), LACP, Fa0/21(I) and Fa0/22(I).'], ['HQ-DIST2', 'show etherchannel summary', 'Po1 uses PAgP.'], ['HQ-DIST2', 'show running-config interface FastEthernet0/21', 'channel-group 1 mode desirable.']],
    fix: [['HQ-DIST2', ['enable', 'configure terminal', 'interface range FastEthernet0/21 - 22', 'no channel-group 1', 'channel-group 1 mode active', 'end', 'copy running-config startup-config']]],
    verify: 'Both switches show Po1(SU) with Fa0/21(P) and Fa0/22(P).',
    caveat: 'What the two ports do while the channel is down can vary by platform. On some Catalyst software they keep forwarding as separate links. This lab follows the published ticket, where traffic takes the long way.',
  },
];
export const TICKETS = [...FIRST, ...MORE, ...DAY2].sort((a, b) => (a.id < b.id ? -1 : 1));
export const dayOf = id => +id[5];
const idsOf = f => TICKETS.filter(f).map(t => t.id);
export const DAYS = { 1: idsOf(t => dayOf(t.id) === 1), 2: idsOf(t => dayOf(t.id) === 2) };
// The sets a visitor can choose. In "Everything", Day 2 opens only when all of Day 1 is closed,
// because Day 2 starts the next morning from a repaired network.
export const PACKS = {
  all: { name: 'Everything', ids: [...DAYS[1], ...DAYS[2]], about: 'All 40. Day 2 opens once every Day 1 ticket is closed.' },
  8: { name: '8', ids: idsOf(t => FIRST.includes(t)), about: 'A short set with one of each main skill. Good for a first look.' },
  day1: { name: 'Day 1', ids: DAYS[1], about: '20 tickets from the first morning.' },
  day2: { name: 'Day 2', ids: DAYS[2], about: '20 different faults from the next morning.' },
};
export const ticket = id => TICKETS.find(t => t.id === id);

// The lab with these faults in it, as if it had started that way.
export function buildTickets(ids) {
  const net = buildTsLab();
  for (const id of ids) ticket(id).fault(net);
  for (const d of net.devices.values()) {
    if (d.host?.dhcp) { d.rt.lease = null; d.rt.up = false; }
    d.rt.leases = {}; // everyone asks again, so the server's list matches who really got an address
    if (d.cfg) { d.rt.snoop = {}; d.rt.log = []; }
  }
  net.touch();
  net.settle();
  for (const d of net.devices.values()) { if (ids.includes('INC-4115')) d.rt.msgs = []; if (d.cfg) net.save(d); } // INC-4115 says no new messages arrived
  return net;
}
// renew: first let affected PCs without an address try again, so a good fix isn't marked wrong for that.
export function checkTicket(net, id, renew = false) {
  const t = ticket(id);
  if (renew) {
    const ids = t.users().filter(p => leaseProblem(net, p)).map(p => p.id);
    if (ids.length) net.renewAll(ids);
  }
  let rows;
  try { rows = t.check(net); } catch { rows = [row('The devices in this ticket are all in place', 'A device or cable this ticket needs is missing')]; }
  return { pass: rows.every(r => r.pass), rows };
}
