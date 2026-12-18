// The other 12 Day 1 tickets. Same sources and rules as tickets.js.
// A fix marked 'settings' is made in a server's Settings window; apply(net) does the same for the tests.
import { ip2n, ip6n, n2ip, fmtVlans, shortIf } from './util.js';
import { run, reach, leaseProblem } from './checks.js';
import { remote, resolve, service, web, ntpSource } from './packet.js';
import { aclCheck } from './compile.js';
import { lookup } from './solve.js';
import { D, FA, GI, DNS, pcs, row, go, leases, portOf } from './ticket-tools.js';

const END = ['end', 'copy running-config startup-config'], CONF = ['enable', 'configure terminal'];
const MGMT = '10.30.200.13';
const name = (net, id, n) => resolve(net.S, D(net, id), n);
const full = (net, id) => (D(net, id).ospf?.ifs || []).flatMap(x => x.nbrs).filter(n => n.state === 'FULL').length;
const setHost = (net, id, o) => { Object.assign(net.get(id).host, o); net.touch(); };

export const MORE = [
  {
    id: 'INC-4102', priority: 'P3', scope: 'Single user', opened: '09/24/2026 07:55', category: 'Wired connectivity', site: 'HQ campus, Sales, 1st floor', tab: 'hq',
    title: 'My computer has a 169.254 address and I can\'t get to anything', reporter: 'Marcus Webb (Sales)', affected: 'HQ-SALES-15',
    text: 'My computer has a 169.254 address and I can\'t get to anything. The network light on the back of the PC is on. Everyone else in Sales around me is working.',
    info: 'Desk was re-patched yesterday during the Sales move.', expected: 'HQ-SALES-15 receives a normal Sales address and can reach company resources.',
    start: ['HQ-SALES-15', 'HQ-ACC2'], users: () => pcs('HQ-SALES', 15, 15),
    fault: net => { net.get('HQ-ACC2').cfg.set('interface ' + FA(3), 'switchport access vlan 11'); net.touch(); },
    check: net => {
      const p = pcs('HQ-SALES', 15, 15)[0], { f } = portOf(net, p.id);
      return [row('HQ-SALES-15 has an address in the Sales range', leaseProblem(net, p)), row('It reaches DC-DNS (10.30.200.11)', go(net, p.id, DNS)), row('Its switch port is an access port in VLAN 10', f?.mode === 'access' && f.access === 10 ? null : `Its port is in VLAN ${f?.access ?? 'none'}`)];
    },
    hints: ['The link light is on, so the cable is fine. The PC asks for an address and nothing answers. Which VLAN is it asking in?', 'HQ-SALES-15 is on HQ-ACC2 Fa0/3. Run "show vlan brief" and look for Fa0/3 next to the other Sales ports.', 'Run "show interfaces FastEthernet0/3 switchport" and read the Access Mode VLAN line.'],
    cause: 'HQ-ACC2 Fa0/3 was put in VLAN 11, which doesn\'t exist on the switch. The port passes no traffic, so the PC\'s DHCP requests never reach the Sales VLAN.',
    isolate: [['HQ-SALES-15', 'ipconfig', 'A 169.254.x.x address, although the link is up.'], ['HQ-ACC2', 'show vlan brief', 'Fa0/3 is missing from VLAN 10 and from every other VLAN.'], ['HQ-ACC2', 'show interfaces FastEthernet0/3 switchport', 'Access Mode VLAN: 11 (Inactive).']],
    fix: [['HQ-ACC2', [...CONF, 'interface FastEthernet0/3', 'switchport access vlan 10', ...END]], ['HQ-SALES-15', ['ipconfig /renew']]],
    verify: 'Fa0/3 is listed under VLAN 10, and HQ-SALES-15 gets a 10.10.10.x address and pings 10.30.200.11.',
  },
  {
    id: 'INC-4104', priority: 'P1', scope: 'Department down', opened: '09/24/2026 08:10', category: 'Wired connectivity', site: 'Data Center campus, Support floor', tab: 'dc',
    title: 'The whole Support floor is down', reporter: 'Tom Alvarez (Support Team Lead)', affected: 'DC-SUP-01 to DC-SUP-16 (all 16 Support users)',
    text: 'The whole Support floor is down. Every PC shows a 169.254 address. The switch lights look normal.',
    info: 'Dev and IT floors in the data center are working normally. Help desk tried ipconfig /renew on two PCs - still 169.254.', expected: 'All Support users receive addresses and can work.',
    start: ['DC-SUP-01', 'DC-LEAF3', 'DC-SPINE1'], users: () => pcs('DC-SUP', 1, 16),
    fault: net => run(net, 'DC-LEAF3', ['router ospf 10', 'no network 10.30.130.0 0.0.0.255 area 0']),
    check: net => {
      const r = lookup(D(net, 'DC-SPINE1').rib, ip2n('10.30.130.1'));
      return [row('All 16 Support users have addresses', leases(net, pcs('DC-SUP', 1, 16))), row('Support reaches HQ (10.10.99.200)', go(net, ['DC-SUP-01', 'DC-SUP-16'], '10.10.99.200')),
        row('The rest of the network learns 10.30.130.0/24 from OSPF', r?.len === 24 && r.proto[0] === 'O' ? null : 'DC-SPINE1 has no OSPF route to 10.30.130.0/24')];
    },
    hints: ['DHCP needs two directions. The request has to reach DC-DHCP, and the answer has to find its way back.', 'DC-LEAF3 relays the requests from its own address, 10.30.130.1. Can the rest of the data center reach that address? Look at "show ip route" on DC-SPINE1.', 'Run "show ip protocols" on DC-LEAF3 and check the list under "Routing for Networks".'],
    cause: 'DC-LEAF3 doesn\'t advertise 10.30.130.0/24 in OSPF. Its gateway and DHCP relay work, but no other router has a route back to it, so DC-DHCP\'s offers are lost.',
    isolate: [['DC-SUP-01', 'ipconfig', 'A 169.254.x.x address.'], ['DC-LEAF3', 'show ip interface brief', 'Vlan130 is up with 10.30.130.1, so the gateway is fine.'], ['DC-LEAF3', 'show ip protocols', 'The networks list has no 10.30.130.0.'], ['DC-SPINE1', 'show ip route', 'There are routes to 10.30.110.0 and 10.30.120.0, but none to 10.30.130.0.']],
    fix: [['DC-LEAF3', [...CONF, 'router ospf 10', 'network 10.30.130.0 0.0.0.255 area 0', ...END]], ['DC-SUP-01', ['ipconfig /renew']]],
    verify: 'DC-SPINE1 has an O route to 10.30.130.0/24, and the Support PCs renew to 10.30.130.x and reach 10.10.99.200.',
  },
  {
    id: 'INC-4106', priority: 'P3', scope: 'Small group', opened: '09/24/2026 08:20', category: 'Wired connectivity', site: 'Branch office, Lobby kiosks', tab: 'br',
    title: 'Both lobby kiosks show "No network"', reporter: 'Front Desk (Branch)', affected: 'BR-KIOSK-01 and BR-KIOSK-02',
    text: 'Both lobby kiosks show "No network". They have 169.254 addresses. The guest PCs on the same little switch are working.',
    info: 'Kiosks were fine before last night\'s change window at the branch.', expected: 'Kiosks get Kiosk-VLAN addresses and can reach their gateway.',
    start: ['BR-KIOSK-01', 'BR-GUEST-SW', 'BR-EDGE'], users: () => pcs('BR-KIOSK', 1, 2),
    fault: net => run(net, 'BR-EDGE', [`interface ${GI('0/2.80')}`, 'encapsulation dot1Q 81']),
    check: net => {
      const f = D(net, 'BR-EDGE').c.ifs.get(GI('0/2.80'));
      return [row('Both kiosks have addresses in the Kiosk range', leases(net, pcs('BR-KIOSK', 1, 2))), row('They reach their gateway (10.20.80.1)', go(net, ['BR-KIOSK-01', 'BR-KIOSK-02'], '10.20.80.1')),
        row('The kiosk subinterface and the switch both use VLAN 80', f?.tag === 80 && pcs('BR-KIOSK', 1, 2).every(p => portOf(net, p.id).f?.access === 80) ? null : `BR-EDGE tags the kiosk network as VLAN ${f?.tag ?? 'none'}. The design standard is VLAN 80 at both ends`)];
    },
    hints: ['The guests on the same switch and the same uplink work, so the cable is fine. What is different about the kiosks?', 'The router handles guests and kiosks on separate subinterfaces of one cable. Check the switch first: "show vlan brief" and "show interfaces trunk" on BR-GUEST-SW.', 'On BR-EDGE, run "show vlans". Compare the VLAN ID of the kiosk subinterface with the one the switch uses.'],
    cause: 'BR-GUEST-SW tags kiosk traffic with VLAN 80, but the kiosk subinterface on BR-EDGE (G0/0/2.80) listens for VLAN 81. The router never receives the kiosks\' frames.',
    isolate: [['BR-KIOSK-01', 'ipconfig', 'A 169.254.x.x address.'], ['BR-GUEST-SW', 'show vlan brief', 'Fa0/5-6 are in VLAN 80.'], ['BR-GUEST-SW', 'show interfaces trunk', 'VLAN 80 is allowed on Gi0/1, so the switch side is right.'], ['BR-EDGE', 'show vlans', 'GigabitEthernet0/0/2.80 has Virtual LAN ID 81.']],
    fix: [['BR-EDGE', [...CONF, 'interface GigabitEthernet0/0/2.80', 'encapsulation dot1Q 80', 'ip address 10.20.80.1 255.255.255.0', ...END]], ['BR-KIOSK-01', ['ipconfig /renew']], ['BR-KIOSK-02', ['ipconfig /renew']]],
    verify: 'Both kiosks renew to 10.20.80.x and ping 10.20.80.1.',
    caveat: 'Some IOS versions clear the IP address when the VLAN tag changes, so the fix enters it again.',
  },
  {
    id: 'INC-4107', priority: 'P2', scope: 'Company-wide', opened: '09/24/2026 08:26', category: 'Applications, name resolution', site: 'All sites', tab: 'dc',
    title: 'The intranet portal won\'t load', reporter: 'Service Desk (multiple callers)', affected: 'Everyone browsing http://intranet.corp.local',
    text: 'The intranet portal won\'t load - the browser just times out. One of the engineers said it works if he types the server\'s IP address instead of the name.',
    info: 'Other sites (www.internet.lab, www.corp-public.lab) open normally.', expected: 'http://intranet.corp.local loads the CORP INTRANET page.',
    start: ['HQ-NOC-PC', 'DC-DNS', 'DC-WEB'], users: () => [],
    fault: net => { net.get('DC-DNS').host.services.dns.records.find(r => r.name === 'intranet.corp.local').ip = '10.30.200.21'; net.touch(); },
    check: net => {
      const rec = net.get('DC-DNS').host.services.dns, w = ['HQ-SALES-01', 'BR-SALES-01', 'DC-IT-01'].map(p => [p, web(net.S, D(net, p), 'http://intranet.corp.local')]).find(([, r]) => r.title !== 'CORP INTRANET');
      const others = ['www.internet.lab', 'www.corp-public.lab', 'tftp.corp.local', 'hq-wlc.corp.local'].find(n => !rec.on || !rec.records.some(r => r.name === n));
      return [row('http://intranet.corp.local opens at every site', w ? `${w[0]}: ${w[1].reason || 'it opens the wrong page'}` : null), row('The name points to DC-WEB (10.30.200.12)', n2ip(name(net, 'HQ-NOC-PC', 'intranet.corp.local').ip ?? 0) === '10.30.200.12' ? null : 'DC-DNS gives a different address for intranet.corp.local'),
        row('The other names still work', others ? `DC-DNS no longer answers for ${others}` : null)];
    },
    hints: ['The page opens by address but not by name. Which service turns names into addresses?', 'On HQ-NOC-PC, run "nslookup intranet.corp.local" and compare the answer with the real address of DC-WEB.', 'The records are kept on DC-DNS. Click DC-DNS, choose Settings and look under DNS.'],
    cause: 'The DNS record for intranet.corp.local on DC-DNS points to 10.30.200.21, where there is no server. The intranet runs on DC-WEB, 10.30.200.12.',
    isolate: [['HQ-NOC-PC', 'nslookup intranet.corp.local', 'The answer is 10.30.200.21.'], ['HQ-NOC-PC', 'curl http://10.30.200.12', 'The page opens, so the web server is fine.'], ['DC-WEB', 'ipconfig', 'Its address is 10.30.200.12.']],
    fix: [['DC-DNS', ['Click DC-DNS and choose Settings', 'Under DNS, find intranet.corp.local', 'Change its address to 10.30.200.12', 'Save'], 'settings']],
    apply: net => { net.get('DC-DNS').host.services.dns.records.find(r => r.name === 'intranet.corp.local').ip = '10.30.200.12'; net.touch(); },
    verify: 'nslookup gives 10.30.200.12, and http://intranet.corp.local shows CORP INTRANET.',
  },
  {
    id: 'INC-4111', priority: 'P2', scope: 'Customer facing', opened: '09/24/2026 08:52', category: 'Public services', site: 'Internet (customer report)', tab: 'wan',
    title: 'Your public website www.corp-public.lab won\'t open from home', reporter: 'Remote customer, through HOME-USER', affected: 'Public website www.corp-public.lab',
    text: 'Your public website www.corp-public.lab won\'t open from home. The browser says "Request Timeout".',
    info: 'From HOME-USER, www.corp-public.lab resolves to 203.0.113.9. Internal staff can open the web server at 10.30.200.20.', expected: 'www.corp-public.lab is reachable from the Internet.',
    start: ['HOME-USER', 'HQ-EDGE', 'DC-PUBWEB'], users: () => [],
    fault: net => run(net, 'HQ-EDGE', ['no ip nat inside source static 10.30.200.20 203.0.113.9', 'ip nat inside source static 10.30.200.21 203.0.113.9']),
    check: net => {
      const r = web(net.S, D(net, 'HOME-USER'), 'http://www.corp-public.lab'), st = D(net, 'HQ-EDGE').c.natStatic.filter(t => t.ig === ip2n('203.0.113.9'));
      return [row('HOME-USER opens www.corp-public.lab', r.title === 'CORP PUBLIC WEBSITE' ? null : r.reason), row('203.0.113.9 is translated to DC-PUBWEB (10.30.200.20)', !st.length || st.some(t => t.il !== ip2n('10.30.200.20')) ? 'The static NAT entry for 203.0.113.9 doesn\'t point to 10.30.200.20' : st.some(t => t.proto) ? 'Only some ports are translated. The design standard is a full one-to-one entry' : null),
        row('DC-PUBWEB still has its own address', net.get('DC-PUBWEB').host.ip === '10.30.200.20' ? null : 'DC-PUBWEB should keep 10.30.200.20')];
    },
    hints: ['The name resolves to 203.0.113.9, which is right. That address belongs to the company. Who answers for it?', 'HQ-EDGE translates 203.0.113.9 to a server inside. Run "show ip nat translations" and read the inside local address.', 'Compare it with the real address of DC-PUBWEB: run "ipconfig" on the server.'],
    cause: 'The static NAT entry on HQ-EDGE sends 203.0.113.9 to 10.30.200.21, where there is no server. The public website is DC-PUBWEB, 10.30.200.20.',
    isolate: [['HOME-USER', 'nslookup www.corp-public.lab', 'It resolves to 203.0.113.9.'], ['HOME-USER', 'curl http://www.corp-public.lab', 'The page doesn\'t open.'], ['HQ-EDGE', 'show ip nat translations', 'Inside global 203.0.113.9 goes to inside local 10.30.200.21.'], ['DC-PUBWEB', 'ipconfig', 'Its address is 10.30.200.20.']],
    fix: [['HQ-EDGE', [...CONF, 'no ip nat inside source static 10.30.200.21 203.0.113.9', 'ip nat inside source static 10.30.200.20 203.0.113.9', 'end', 'clear ip nat translation *', 'copy running-config startup-config']]],
    verify: 'The static entry shows 10.30.200.20, and HOME-USER opens CORP PUBLIC WEBSITE.',
  },
  {
    id: 'INC-4112', priority: 'P3', scope: 'Redundancy lost', opened: '09/24/2026 06:58', category: 'Network monitoring alert', site: 'HQ campus, Access layer', tab: 'hq',
    title: 'ALERT: Link down - HQ-DIST2 FastEthernet0/1 (to HQ-ACC1)', reporter: 'NOC monitoring (automated)', affected: 'HQ-ACC1 uplink to HQ-DIST2 (HQ-DIST2 Fa0/1)',
    text: 'ALERT: Link down - HQ-DIST2 FastEthernet0/1 (to HQ-ACC1). HQ-ACC1 is running on a single uplink.',
    info: 'No user complaints yet. The cable between the switches was tested and is good.', expected: 'HQ-ACC1 has both uplinks forwarding again.',
    start: ['HQ-DIST2', 'HQ-ACC1'], users: () => [],
    fault: net => run(net, 'HQ-ACC1', [`interface ${GI('2')}`, 'spanning-tree bpduguard enable']),
    check: net => {
      const X = D(net, 'HQ-ACC1'), down = [1, 2].find(n => !X.ports.get(GI(String(n))).up || !X.l2.get(GI(String(n)))?.trunk), off = pcs('HQ-SALES', 1, 12).concat(pcs('HQ-ENG', 1, 11)).find(p => !X.c.ifs.get(p.port).bpduguard);
      const far = D(net, 'HQ-DIST2').ports.get(FA(1)), odd = [1, 2].find(n => { const f = X.c.ifs.get(GI(String(n))); return f.nativeVlan !== 1000 || !f.allowed || fmtVlans(f.allowed) !== '10,20,30,40,50,99,150,1000'; });
      return [row('Both uplinks on HQ-ACC1 are up and trunking', down ? `${shortIf(GI(String(down)))} isn't trunking` : null), row('HQ-DIST2 Fa0/1 is connected to HQ-ACC1', far.up && far.far.id === 'HQ-ACC1' ? null : 'The link is still down'),
        row('Both uplinks carry the standard VLANs', odd ? `${shortIf(GI(String(odd)))} doesn't have the standard allowed list and native VLAN` : null), row('User ports on HQ-ACC1 still have BPDU Guard', off ? `${shortIf(off.port)} has no BPDU Guard` : null)];
    },
    hints: ['The cable is good and HQ-DIST2 sees no link. So look at the other end of that cable.', 'On HQ-ACC1, run "show interfaces status". One uplink isn\'t just down. Read its exact status, then "show logging" for the reason.', 'BPDU Guard shuts a port that hears another switch. That is right on a user port and wrong on an uplink. After you remove it, the port has to be shut and reopened.'],
    cause: 'BPDU Guard was turned on for HQ-ACC1 Gi0/2, the uplink to HQ-DIST2. The first spanning tree message from HQ-DIST2 made the switch err-disable the port.',
    isolate: [['HQ-DIST2', 'show interfaces status', 'Fa0/1 is notconnect.'], ['HQ-ACC1', 'show interfaces status', 'Gi0/2 is err-disabled.'], ['HQ-ACC1', 'show logging', '%SPANTREE-2-BLOCK_BPDUGUARD on GigabitEthernet0/2.'], ['HQ-ACC1', 'show running-config interface GigabitEthernet0/2', 'It has "spanning-tree bpduguard enable". Gi0/1 doesn\'t.']],
    fix: [['HQ-ACC1', [...CONF, 'interface GigabitEthernet0/2', 'no spanning-tree bpduguard enable', 'shutdown', 'no shutdown', ...END]]],
    verify: 'Gi0/1 and Gi0/2 are both in "show interfaces trunk" on HQ-ACC1, and HQ-DIST2 Fa0/1 is connected.',
  },
  {
    id: 'INC-4114', priority: 'P2', scope: 'Service down', opened: '09/24/2026 09:10', category: 'Wireless', site: 'HQ campus, all floors', tab: 'hq',
    title: 'None of the laptops can connect to HQ-CORP', reporter: 'Jordan Kim (HQ Facilities)', affected: 'HQ-CORP wireless (HQ-WIFI-01 to HQ-WIFI-04)',
    text: 'None of the laptops can connect to HQ-CORP. The network doesn\'t show up at all this morning.',
    info: 'Wired users at HQ are working. Both access points have power.', expected: 'HQ-CORP is available and wireless clients get addresses.',
    start: ['HQ-WIFI-01', 'HQ-DIST1'], users: () => [1, 2, 3, 4].map(n => ({ id: `HQ-WIFI-0${n}`, net: '10.10.50' })),
    fault: net => run(net, 'HQ-DIST1', ['interface Port-channel2', 'switchport access vlan 99']),
    check: net => {
      const X = D(net, 'HQ-DIST1'), po = X.pos.get('Port-channel2'), aps = [...net.S.aps].filter(([id, a]) => id.startsWith('HQ-') && a.joined === 'HQ-WLC').length, used = [...X.ports.values()].filter(p => p.up && p.far.id === 'HQ-WLC');
      return [row('Both access points have joined HQ-WLC', aps === 2 ? null : `${aps} of 2 have joined`), row('All four laptops have Wi-Fi addresses', leases(net, [1, 2, 3, 4].map(n => ({ id: `HQ-WIFI-0${n}`, net: '10.10.50' })))),
        row('The controller\'s ports are in VLAN 50', used.length && used.every(p => X.c.ifs.get(p.name).access === 50) ? null : 'A port to HQ-WLC isn\'t in VLAN 50'), row('Both controller cables are still bundled', po?.up && po.members.filter(m => m.flag === 'P').length === 2 ? null : 'Port-channel2 doesn\'t have both members bundled')];
    },
    hints: ['No laptop even sees the network name, so the access points aren\'t broadcasting. They only do that after they join the controller.', 'Access points find HQ-WLC (10.10.50.5) in their own VLAN. From HQ-DIST1, try "ping 10.10.50.5".', 'On HQ-DIST1, run "show vlan brief". Which VLAN is the controller\'s port-channel, Po2, in? Compare it with the access point ports on HQ-ACC1 and HQ-ACC3. Change the port-channel, so both members follow.'],
    cause: 'The port-channel to HQ-WLC on HQ-DIST1 (Po2, ports Fa0/10 and Fa0/11) was moved to VLAN 99. The controller and the access points belong in VLAN 50, so the access points can\'t find it and never broadcast HQ-CORP.',
    isolate: [['HQ-WIFI-01', 'ipconfig', 'Not connected to any network.'], ['HQ-DIST1', 'ping 10.10.50.5', 'The controller doesn\'t answer.'], ['HQ-DIST1', 'show vlan brief', 'Po2 is listed in VLAN 99.'], ['HQ-ACC1', 'show vlan brief', 'The access point port, Fa0/24, is in VLAN 50.']],
    fix: [['HQ-DIST1', [...CONF, 'interface Port-channel2', 'switchport access vlan 50', ...END]], ['HQ-WIFI-01', ['ipconfig /renew']]],
    verify: 'HQ-DIST1 pings 10.10.50.5, both access points join, and the laptops get 10.10.50.x addresses.',
    caveat: 'The published ticket has one cable to the controller, on Fa0/10. This lab bundles two, so the fault and the fix are on the port-channel.',
  },
  {
    id: 'INC-4115', priority: 'P3', scope: 'Operations', opened: '09/24/2026 06:30', category: 'Network management', site: 'All sites', tab: 'dc',
    title: 'Last night\'s config backups failed for every site', reporter: 'NOC (network engineering)', affected: 'Config backups (TFTP), NTP and syslog on 10.30.200.13',
    text: 'Last night\'s config backups to the TFTP server 10.30.200.13 failed for every site. Device clocks are not synchronized and the syslog server has no new messages.',
    info: 'From HQ-NOC-PC, ping 10.30.200.13 times out. Other servers in the same DC subnet (10.30.200.10-12) answer.', expected: 'Backups, NTP and syslog work again.',
    start: ['HQ-NOC-PC', 'DC-MGMT-SRV', 'HQ-EDGE'], users: () => [],
    fault: net => setHost(net, 'DC-MGMT-SRV', { gw: '10.30.200.254' }),
    check: net => {
      const from = ['HQ-EDGE', 'BR-EDGE', 'DC-EDGE'], bad = what => { const d = from.find(id => !service(net.S, D(net, id), ip2n(MGMT), what).ok); return d ? `${d} gets no answer` : null; };
      const unsync = from.find(id => ntpSource(net.S, D(net, id)) === null);
      return [row('HQ-NOC-PC reaches 10.30.200.13', go(net, 'HQ-NOC-PC', MGMT)), row('Every site can back up by TFTP', bad('tftp')), row('Clocks are synchronized', unsync ? `${unsync} isn't synchronized` : null), row('Syslog messages arrive', bad('syslog')),
        row('DC-MGMT-SRV uses the subnet\'s gateway, 10.30.200.1', net.get('DC-MGMT-SRV').host.gw === '10.30.200.1' ? null : `Its gateway is ${net.get('DC-MGMT-SRV').host.gw || 'not set'}`)];
    },
    hints: ['Three services fail at once on one server, and its neighbors are fine. What do the three have in common?', 'Try "ping 10.30.200.13" from DC-LEAF4, which is in the same subnet, and then from HQ-NOC-PC. What does the difference tell you?', 'The server answers its own subnet but nobody else. Check its gateway: run "ipconfig" on DC-MGMT-SRV, then open its Settings.'],
    cause: 'DC-MGMT-SRV has the default gateway 10.30.200.254, which doesn\'t exist. It can talk to its own subnet only, so every request from another network goes unanswered.',
    isolate: [['HQ-NOC-PC', 'ping 10.30.200.13', 'It times out, while 10.30.200.12 answers.'], ['DC-LEAF4', 'ping 10.30.200.13', 'It answers, so the server is up.'], ['HQ-EDGE', 'show ntp status', 'Clock is unsynchronized.'], ['DC-MGMT-SRV', 'ipconfig', 'Default Gateway 10.30.200.254.']],
    fix: [['DC-MGMT-SRV', ['Click DC-MGMT-SRV and choose Settings', 'Change the gateway to 10.30.200.1', 'Save'], 'settings']],
    apply: net => setHost(net, 'DC-MGMT-SRV', { gw: '10.30.200.1' }),
    verify: '"copy running-config tftp:" on HQ-EDGE ends with [OK], and "show ntp status" says synchronized, reference 10.30.200.13.',
  },
  {
    id: 'INC-4116', priority: 'P1', scope: 'Department down', opened: '09/24/2026 09:18', category: 'Wired connectivity', site: 'HQ campus, Finance (both floors)', tab: 'hq',
    title: 'All of Finance is offline', reporter: 'Hannah Cole (Finance Director)', affected: 'HQ-FIN-01 to HQ-FIN-23',
    text: 'All of Finance is offline - every PC has a 169.254 address. It\'s month-end close and we need this fixed now.',
    info: 'Finance PCs are on two different switches. HR users on the same switches have normal addresses.', expected: 'Finance PCs receive addresses from the Finance scope.',
    start: ['HQ-FIN-01', 'HQ-DIST1', 'HQ-DIST2'], users: () => pcs('HQ-FIN', 1, 23),
    fault: net => ['HQ-DIST1', 'HQ-DIST2'].forEach(id => run(net, id, ['interface Vlan30', 'no ip helper-address', 'ip helper-address 10.255.255.100'])),
    check: net => {
      const no = ['HQ-DIST1', 'HQ-DIST2'].find(id => !D(net, id).c.ifs.get('Vlan30')?.helpers.includes(ip2n('10.255.255.1')));
      const extra = ['HQ-DIST1', 'HQ-DIST2'].find(id => D(net, id).c.ifs.get('Vlan30')?.helpers.some(h => h !== ip2n('10.255.255.1')));
      return [row('All 23 Finance PCs have addresses', leases(net, pcs('HQ-FIN', 1, 23))), row('Finance reaches DC-DNS (10.30.200.11)', go(net, ['HQ-FIN-01', 'HQ-FIN-23'], DNS)), row('Both distribution switches relay Finance to HQ-EDGE (10.255.255.1)', no ? `${no} Vlan30 doesn't relay to 10.255.255.1` : null), row('No relay points to an address that doesn\'t exist', extra ? `${extra} Vlan30 still has another helper address` : null)];
    },
    hints: ['Only Finance is affected, on two switches at once. So look at what those switches share for VLAN 30.', 'HQ PCs get addresses from HQ-EDGE, and the distribution switches relay the requests. Run "show ip interface Vlan30" on HQ-DIST1.', 'Compare the helper address with Vlan10 or Vlan40. Both distribution switches need the fix.'],
    cause: 'HQ-DIST1 and HQ-DIST2 relay Finance\'s DHCP requests to 10.255.255.100, which doesn\'t exist. The DHCP server is HQ-EDGE, 10.255.255.1, which every other HQ VLAN uses.',
    isolate: [['HQ-FIN-01', 'ipconfig', 'A 169.254.x.x address.'], ['HQ-DIST1', 'show ip interface Vlan30', 'Helper address is 10.255.255.100.'], ['HQ-DIST2', 'show ip interface Vlan30', 'The same wrong address.'], ['HQ-EDGE', 'show ip dhcp binding', 'There are no 10.10.30.x addresses.']],
    fix: [...['HQ-DIST1', 'HQ-DIST2'].map(d => [d, [...CONF, 'interface Vlan30', 'no ip helper-address 10.255.255.100', 'ip helper-address 10.255.255.1', ...END]]), ['HQ-FIN-01', ['ipconfig /renew']]],
    verify: 'Vlan30 uses 10.255.255.1 on both switches, and the Finance PCs renew to 10.10.30.x.',
  },
  {
    id: 'INC-4118', priority: 'P4', scope: 'Low', opened: '09/24/2026 09:25', category: 'IPv6', site: 'Branch office, Guest area', tab: 'br',
    title: 'I can\'t reach the IPv6 test server from the guest network', reporter: 'Branch visitor, through the front desk', affected: 'BR-GUEST-01 to BR-GUEST-04',
    text: 'I\'m testing an IPv6 app on the guest network and can\'t reach the IPv6 test server 2001:DB8:CAFE:100::10. Regular (IPv4) web browsing works.',
    info: 'ipconfig on BR-GUEST-01 shows only an FE80:: link-local IPv6 address.', expected: 'Guest PCs obtain a 2001:DB8:20:70::/64 address (SLAAC) and reach the IPv6 test server.',
    start: ['BR-GUEST-01', 'BR-EDGE'], users: () => [],
    fault: net => run(net, 'BR-EDGE', ['no ipv6 unicast-routing']),
    check: net => {
      const ids = [1, 2, 3, 4].map(n => `BR-GUEST-0${n}`), pre = ip6n('2001:DB8:20:70::') >> 64n, none = ids.find(id => !D(net, id).l3[0].v6.some(a => a.auto && a.ip >> 64n === pre)), bad = ids.find(id => !reach(net, id, ip6n('2001:DB8:CAFE:100::10')).ok);
      return [row('All four guest PCs have a 2001:DB8:20:70:: address from autoconfiguration', none ? `${none} has only a link-local address` : null), row('They reach 2001:DB8:CAFE:100::10', bad ? `${bad} can't reach it` : null)];
    },
    hints: ['IPv4 works on the same cable, so this is about IPv6 alone. Where does a PC get the first half of its IPv6 address?', 'The router announces the prefix. On BR-EDGE, "show ipv6 interface GigabitEthernet0/0/2.70" shows that the address is there.', 'A router announces prefixes only when IPv6 routing is on. Look for "ipv6 unicast-routing" in the running config, and compare with HQ-EDGE.'],
    cause: 'IPv6 routing is off on BR-EDGE: the line "ipv6 unicast-routing" is missing. The router sends no advertisements, so guest PCs can\'t build an address, and it won\'t forward IPv6.',
    isolate: [['BR-GUEST-01', 'ipconfig', 'Only a link-local FE80:: address.'], ['BR-EDGE', 'show ipv6 interface GigabitEthernet0/0/2.70', '2001:DB8:20:70::1 is configured.'], ['BR-EDGE', 'show running-config | include unicast-routing', 'Nothing. HQ-EDGE and DC-EDGE have the line.']],
    fix: [['BR-EDGE', [...CONF, 'ipv6 unicast-routing', ...END]]],
    verify: 'BR-GUEST-01 shows a 2001:DB8:20:70:: address and pings 2001:DB8:CAFE:100::10.',
  },
  {
    id: 'INC-4119', priority: 'P3', scope: 'Operations', opened: '09/24/2026 09:31', category: 'Device management', site: 'Branch office, Core', tab: 'br',
    title: 'I can SSH to every network device except BR-CORE', reporter: 'Network Engineering', affected: 'BR-CORE (10.255.255.12)',
    text: 'From HQ-NOC-PC I can SSH to every network device except BR-CORE. I get "% Connection refused by remote host". Ping to 10.255.255.12 works.',
    info: 'Same username and password work on BR-DIST1 and BR-EDGE.', expected: 'SSH from the NOC management VLAN to BR-CORE is accepted.',
    start: ['HQ-NOC-PC', 'BR-CORE'], users: () => [],
    fault: net => run(net, 'BR-CORE', ['ip access-list standard NOC-ACCESS', 'permit 10.10.90.0 0.0.0.255', 'deny any', 'line vty 0 15', 'access-class NOC-ACCESS in']),
    check: net => {
      const X = D(net, 'BR-CORE'), ssh = id => remote(net.S, D(net, id), ip2n('10.255.255.12'), 'ssh', null, { count: false });
      const ok = (v, ip) => aclCheck(X.c.acls.get(v.acl), { src: ip2n(ip), proto: 'ip' }).permit, vty = X.c.vty.find(v => !v.acl || v.telnet || !['10.10.99.1', '10.10.99.200', '10.10.99.254'].every(ip => ok(v, ip)) || ['10.10.10.21', '10.10.90.5', '10.20.10.21', '192.0.2.1'].some(ip => ok(v, ip)));
      const r = ssh('HQ-NOC-PC');
      return [row('SSH from HQ-NOC-PC to BR-CORE is accepted', r.ok ? null : r.reason), row('SSH from a user PC is still refused', ssh('HQ-SALES-01').ok ? 'HQ-SALES-01 can open SSH to BR-CORE' : null), row('All VTY lines accept SSH from the management network (10.10.99.0/24) and nothing else', vty ? (vty.telnet ? 'Some VTY lines also accept Telnet' : 'The access list on some VTY lines doesn\'t match the design standard') : null)];
    },
    hints: ['Ping works, so routing is fine. "Refused" means BR-CORE got the request and said no.', 'You can\'t use SSH, so open the console of BR-CORE. Which access list protects its VTY lines? Try "show running-config | section line vty".', 'Run "show access-lists" and compare that list with the address of HQ-NOC-PC, 10.10.99.200. There is another list on this switch that fits.'],
    cause: 'The VTY lines on BR-CORE use the access list NOC-ACCESS, which permits 10.10.90.0/24. The management network is 10.10.99.0/24. The right list, MGMT-ONLY, is there but isn\'t applied.',
    isolate: [['HQ-NOC-PC', 'ssh -l admin 10.255.255.12', '% Connection refused by remote host.'], ['BR-CORE', 'show access-lists', 'NOC-ACCESS permits 10.10.90.0. MGMT-ONLY permits 10.10.99.0.'], ['BR-CORE', 'show running-config | section line vty', 'access-class NOC-ACCESS in.']],
    fix: [['BR-CORE', [...CONF, 'line vty 0 15', 'access-class MGMT-ONLY in', 'exit', 'no ip access-list standard NOC-ACCESS', ...END]]],
    verify: 'HQ-NOC-PC logs in to 10.255.255.12, and "show access-lists" counts matches on MGMT-ONLY.',
  },
  {
    id: 'INC-4120', priority: 'P3', scope: 'Redundancy lost', opened: '09/24/2026 06:52', category: 'Network monitoring alert', site: 'Data Center campus, Fabric', tab: 'dc',
    title: 'ALERT: OSPF neighbor count on DC-SPINE2 is 3 (expected 4)', reporter: 'NOC monitoring (automated)', affected: 'Fabric link between DC-SPINE2 and DC-LEAF2',
    text: 'ALERT: OSPF neighbor count on DC-SPINE2 is 3 (expected 4). DC-LEAF2 has lost one of its two fabric paths.',
    info: 'Both link lights are green. No user impact reported.', expected: 'Every leaf has a FULL adjacency with both spines.',
    start: ['DC-SPINE2', 'DC-LEAF2'], users: () => [],
    fault: net => run(net, 'DC-SPINE2', [`interface ${FA(2)}`, 'ip address 10.30.254.33 255.255.255.252']),
    check: net => {
      const r = lookup(D(net, 'DC-LEAF2').rib, ip2n('10.10.10.0')), ip = (id, p) => { const I = D(net, id).l3.find(x => x.name === p); return I?.ip ? `${n2ip(I.ip)}/${I.len}` : 'none'; };
      return [row('DC-SPINE2 has 4 full OSPF neighbors', full(net, 'DC-SPINE2') === 4 ? null : `It has ${full(net, 'DC-SPINE2')}`), row('DC-LEAF2 uses both spines', r?.nhs.length === 2 ? null : `It has ${r?.nhs.length || 0} path to HQ`),
        row('The link uses its planned addresses (10.30.254.21 and .22)', ip('DC-SPINE2', FA(2)) === '10.30.254.21/30' && ip('DC-LEAF2', GI('2')) === '10.30.254.22/30' ? null : `DC-SPINE2 Fa0/2 is ${ip('DC-SPINE2', FA(2))} and DC-LEAF2 Gi0/2 is ${ip('DC-LEAF2', GI('2'))}`)];
    },
    hints: ['The link is up, so this is above the cable. Which neighbor is missing from "show ip ospf neighbor" on DC-SPINE2?', 'Two OSPF routers on a cable must be in the same subnet. Run "show ip interface brief" on both ends.', 'The other fabric ports on DC-SPINE2 end in .17, .25 and .29, four apart. What should Fa0/2 be?'],
    cause: 'DC-SPINE2 Fa0/2 has 10.30.254.33/30, while DC-LEAF2 Gi0/2 has 10.30.254.22/30. The two ends are in different subnets, so OSPF never forms a neighbor there.',
    isolate: [['DC-SPINE2', 'show ip ospf neighbor', 'Three neighbors. 10.255.255.25 (DC-LEAF2) is missing.'], ['DC-SPINE2', 'show ip interface brief', 'Fa0/2 is 10.30.254.33, while its other fabric ports follow .17, .25 and .29.'], ['DC-LEAF2', 'show ip interface brief', 'Gi0/2 is 10.30.254.22, so the other end should be .21.']],
    fix: [['DC-SPINE2', [...CONF, 'interface FastEthernet0/2', 'ip address 10.30.254.21 255.255.255.252', ...END]]],
    verify: 'DC-SPINE2 has four FULL neighbors, and DC-LEAF2 has two next hops to the rest of the network.',
  },
];
