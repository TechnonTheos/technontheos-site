import { test, ok, eq, has, hasNot } from './t.js';
import { Network } from '../lab/js/network.js';
import { buildTsLab, IOS_DEVICES } from '../lab/js/tslab.js';
import { buildTickets, TICKETS, DAYS, ticket } from '../lab/js/tickets.js';
import { exportFiles, changesFor, layout, zip } from '../lab/js/exporter.js';
import { applyLines, applyOffline } from '../lab/js/commands.js';
import { Config, diffConfig } from '../lab/js/config.js';
import { health, runUserTest, copy } from '../lab/js/checks.js';
import { web, ping } from '../lab/js/packet.js';
import { ip2n } from '../lab/js/util.js';

const baseOf = net => Object.fromEntries([...net.devices.values()].filter(d => d.cfg).map(d => [d.id, d.cfg.toJSON()]));
const put = (net, id, text) => { const bad = applyLines(net.get(id), text.split('\n')); net.touch(); eq(bad, [], id); };

const TOUCHED = { 1: ['BR-ACC2', 'BR-CORE', 'BR-DIST2', 'BR-EDGE', 'DC-LEAF2', 'DC-LEAF3', 'DC-SPINE2', 'HQ-ACC1', 'HQ-ACC2', 'HQ-ACC4', 'HQ-DIST1', 'HQ-DIST2', 'HQ-EDGE'],
  2: ['BR-ACC3', 'BR-DIST1', 'BR-DIST2', 'BR-EDGE', 'BR-GUEST-SW', 'DC-EDGE', 'DC-LEAF1', 'DC-LEAF2', 'HQ-ACC2', 'HQ-ACC3', 'HQ-CORE2', 'HQ-DIST1', 'HQ-DIST2', 'HQ-EDGE'] };
for (const day of [1, 2]) test(`changes then rollback returns the start, for all the Day ${day} ticket fixes`, () => {
  const net = buildTickets(DAYS[day]), base = baseOf(net);
  for (const t of TICKETS.filter(x => DAYS[day].includes(x.id))) for (const [id, l] of t.fix) if (net.get(id).cfg) applyLines(net.get(id), l.filter(x => !/^(enable|configure|copy|end)/.test(x)));
  net.touch(); net.settle();
  const n = [];
  for (const [id, b] of Object.entries(base)) {
    const d = net.get(id), c = changesFor(d, b);
    ok(c.apply.exact && c.undo.exact, id);
    if (!c.apply.lines.length) continue;
    n.push(id);
    // Prove it with the text that is actually exported.
    const a = { model: d.model, cfg: Config.fromJSON(b) };
    eq(applyOffline(a, layout(c.apply.lines)), []); eq(a.cfg.canon(), d.cfg.canon(), id + ' apply');
    eq(applyOffline(a, layout(c.undo.lines)), []); eq(a.cfg.canon(), Config.fromJSON(b).canon(), id + ' undo');
  }
  eq(n.sort(), TOUCHED[day]);
});

// A repeatable random source, so a failure can be run again.
function rng(seed) { return () => { seed = (Math.imul(seed, 1103515245) + 12345) & 0x7fffffff; return seed / 0x7fffffff; }; }
const EDITS = {
  S: ['vlan 77\nname X', 'no vlan 30', 'vlan 88', 'interface fa0/9\nswitchport access vlan 88', 'interface fa0/9\nno switchport access vlan', 'interface range fa0/5 - 7\nshutdown', 'interface fa0/6\nno shutdown', 'interface fa0/21\ndescription changed here', 'interface fa0/21\nno description',
    'interface gi0/1\nswitchport trunk allowed vlan add 77', 'interface gi0/1\nswitchport trunk allowed vlan remove 10', 'interface gi0/1\nno switchport trunk native vlan', 'spanning-tree vlan 10,88 priority 4096', 'no spanning-tree vlan 20 priority', 'interface fa0/9\nspanning-tree bpduguard enable', 'interface fa0/9\nno spanning-tree bpduguard enable', 'interface fa0/9\nno spanning-tree portfast',
    'interface fa0/8\nno switchport port-security', 'interface fa0/8\nswitchport port-security maximum 3', 'interface fa0/8\nswitchport port-security violation restrict', 'ip dhcp snooping', 'no ip dhcp snooping', 'ip dhcp snooping vlan 10,77', 'no ip dhcp snooping vlan 10', 'ip dhcp snooping information option', 'no ip dhcp snooping information option', 'interface vlan 99\nshutdown', 'interface vlan 88\nip address 10.88.0.1 255.255.255.0', 'no interface vlan 88', 'default interface fa0/9', 'ip default-gateway 10.1.1.1', 'no ip default-gateway'],
  M: ['interface range fa0/21 - 22\nno channel-group', 'interface range fa0/15 - 16\nswitchport trunk encapsulation dot1q\nswitchport mode trunk\nchannel-group 3 mode active', 'interface range fa0/15 - 16\nno channel-group\nchannel-group 3 mode on', 'no interface port-channel 3', 'interface fa0/17\nno switchport\nip address 10.77.1.1 255.255.255.252', 'interface fa0/17\nswitchport', 'interface port-channel 1\nswitchport trunk allowed vlan 10,20', 'interface vlan 10\nno standby 10 preempt', 'interface vlan 10\nstandby 10 priority 120', 'interface vlan 10\nno standby 10', 'ip route 10.5.0.0 255.255.0.0 10.10.10.9 200', 'no ip route 10.5.0.0 255.255.0.0 10.10.10.9', 'interface loopback 7\nip address 10.7.7.7 255.255.255.255', 'no interface loopback 7'],
  R: ['interface gi0/0/2\nshutdown', 'interface gi0/0/2\nno shutdown', 'interface gi0/0/2\nno ip address', 'interface gi0/0/1\nip ospf cost 50', 'interface gi0/0/1\nno ip ospf cost', 'ip nat inside source static 10.1.1.1 203.0.113.10', 'no ip nat inside source list NAT-INSIDE interface gi0/0/0 overload', 'ip dhcp pool NEW\nnetwork 172.20.0.0 /24\ndefault-router 172.20.0.1', 'no ip dhcp pool HQ-SALES', 'ip dhcp excluded-address 172.20.0.1 172.20.0.9', 'interface gi0/0/2.55\nencapsulation dot1Q 55\nip address 10.55.0.1 255.255.255.0', 'no interface gi0/0/2.55'],
  ALL: ['hostname NEWNAME', 'ip access-list standard MGMT-ONLY\nno 10\npermit 10.9.0.0 0.0.255.255', 'ip access-list standard MGMT-ONLY\n5 permit host 10.1.1.1', 'ip access-list extended E1\nremark one\npermit tcp any host 10.1.1.1 eq 443\nremark two\ndeny ip any any', 'no ip access-list extended E1', 'ip access-list extended E1\n15 permit udp any any range 100 200', 'access-list 10 permit 10.0.0.0 0.255.255.255', 'no access-list 10', 'line vty 0 4\nno access-class MGMT-ONLY in', 'line vty 0 4\ntransport input all', 'line vty 0 4\nno login', 'username bob secret abc', 'no username bob', 'no username admin', 'no enable secret', 'enable secret other', 'banner motd #hello#', 'no banner motd', 'ntp server 10.1.1.2', 'no logging 10.30.200.13', 'ip name-server 10.30.200.11', 'ip domain-lookup', 'no cdp run', 'cdp run', 'crypto key zeroize rsa', 'crypto key generate rsa modulus 2048'],
  O: ['router ospf 10\npassive-interface default', 'router ospf 10\nno passive-interface default', 'router ospf 10\nno network 10.255.0.0 0.0.0.7 area 0', 'router ospf 10\nredistribute static subnets', 'router ospf 10\nno redistribute static', 'router ospf 10\nmaximum-paths 2', 'router ospf 10\ndefault-information originate always', 'router ospf 10\nrouter-id 9.9.9.9', 'no router ospf 10', 'router ospf 10\nnetwork 10.0.0.0 0.255.255.255 area 0'],
};
test('300 random sets of edits: changes then rollback always returns the start', () => {
  const net = buildTsLab(), r = rng(4109), pick = a => a[Math.floor(r() * a.length)];
  let total = 0;
  for (let i = 0; i < 300; i++) {
    const d = net.get(pick(IOS_DEVICES)), start = d.cfg.clone(), w = { model: d.model, cfg: d.cfg.clone() };
    const pool = [...EDITS.ALL, ...(d.model === 'ISR4331' ? [...EDITS.R, ...EDITS.O] : EDITS.S), ...(d.model === '3560-24PS' ? [...EDITS.M, ...EDITS.O] : [])], did = [];
    for (let k = 0; k < 1 + r() * 9; k++) { const e = pick(pool); did.push(e); applyOffline(w, e.split('\n')); }
    const go = diffConfig(d.model, start, w.cfg, applyOffline), back = diffConfig(d.model, w.cfg, start, applyOffline);
    total += go.lines.length;
    if (!go.exact || !back.exact) throw new Error(`set ${i} on ${d.name}: ${go.exact ? 'rollback' : 'change'} isn't exact after:\n${did.join('\n')}\n--- lines:\n${(go.exact ? back : go).lines.join('\n')}`);
  }
  ok(total > 1000);
});
test('no secret in any exported file', () => {
  const net = buildTickets(['INC-4103']), base = baseOf(net);
  put(net, 'HQ-EDGE', 'enable secret Hunter2x\nusername eve privilege 15 secret Pa55word\nsnmp-server community TopSecretRW RW');
  const all = exportFiles(net, base, null).map(f => f.name + '\n' + f.text).join('\n');
  for (const s of ['Cisco123', 'CorpWiFi2026', 'CorpRO', 'Hunter2x', 'Pa55word', 'TopSecretRW', '$1$']) hasNot(all, s);
  has(all, '<ENABLE-SECRET>'); has(all, 'username eve privilege 15 secret <USER-PASSWORD>'); has(all, '<SNMP-COMMUNITY>');
});
test('export file list, cabling and the simulator note', () => {
  const net = buildTickets(['INC-4109']), base = baseOf(net);
  put(net, 'BR-DIST2', 'interface gi0/1\nno ip ospf hello-interval');
  const f = Object.fromEntries(exportFiles(net, base, [{ title: 'Pre-check', rows: health(net) }]).map(x => [x.name, x.text]));
  has(f['changes/BR-DIST2.txt'], 'interface GigabitEthernet0/1\n no ip ospf hello-interval');
  has(f['rollback/BR-DIST2.txt'], ' ip ospf hello-interval 5');
  eq(Object.keys(f).filter(k => k.startsWith('changes/')), ['changes/BR-DIST2.txt']);
  has(f['cabling.csv'], 'HQ-EDGE,ISR 4331 router,GigabitEthernet0/0/0,ISP-RTR');
  ok(!Object.keys(f).some(k => /ISP-RTR/.test(k)), 'provider devices stay out');
  has(f['full/HQ-EDGE.txt'], 'Review it before'); has(f['ansible/apply.yml'], '--check'); has(f['README.txt'], 'PASS  No duplicate addresses');
});
test('spreadsheet formulas in device names are made harmless', () => {
  const net = new Network(); net.addDevice('PC', '=cmd()', { id: 'a' }); net.addDevice('PC', 'b,"c', { id: 'b' }); net.connect('a', 'FastEthernet0', 'b', 'FastEthernet0');
  has(exportFiles(net, {}, null).find(f => f.name === 'cabling.csv').text, "'=cmd(),PC,FastEthernet0,\"b,\"\"c\",PC");
});
test('zip file has a valid layout', () => { ok(zip([{ name: 'a.txt', text: 'hi' }]).size === 30 + 5 + 2 + 46 + 5 + 22); });

// Build mode: from nothing to a working office network.
export function office() {
  const net = new Network(), add = (m, n, o) => net.addDevice(m, n, { id: n, ...o });
  add('2811', 'R1'); add('3750V2-48PS', 'SW1'); add('2960-24TT', 'SW2'); add('Server', 'SRV', { host: { ip: '10.50.10.5', mask: '255.255.255.0', gw: '10.50.10.1', dns: '10.50.10.5', services: { dhcp: { on: false, pools: [] }, dns: { on: true, records: [{ name: 'www.office.lab', ip: '10.50.10.5' }] }, http: { on: true, title: 'OFFICE', text: '' } } } });
  add('PC', 'PC1'); add('PC', 'PC2'); add('5508', 'WLC1', { host: { ip: '10.50.20.5', mask: '255.255.255.0', gw: '10.50.20.1', ssid: 'OFFICE', psk: 'longpassword' } }); add('3502I', 'AP1'); add('Laptop', 'LT1', { host: { ssid: 'OFFICE', psk: 'longpassword' } });
  put(net, 'R1', 'interface fa0/0\nno shutdown\ninterface fa0/0.10\nencapsulation dot1Q 10\nip address 10.50.10.1 255.255.255.0\ninterface fa0/0.20\nencapsulation dot1Q 20\nip address 10.50.20.1 255.255.255.0\nip dhcp excluded-address 10.50.10.1 10.50.10.20\nip dhcp excluded-address 10.50.20.1 10.50.20.20\nip dhcp pool USERS\nnetwork 10.50.10.0 /24\ndefault-router 10.50.10.1\ndns-server 10.50.10.5\nip dhcp pool WIFI\nnetwork 10.50.20.0 /24\ndefault-router 10.50.20.1\ndns-server 10.50.10.5');
  put(net, 'SW1', 'vlan 10\nvlan 20\ninterface range gi1/0/1 - 2\nswitchport trunk encapsulation dot1q\nswitchport mode trunk\ninterface fa1/0/48\nswitchport trunk encapsulation dot1q\nswitchport mode trunk\ninterface range fa1/0/1 - 10\nswitchport mode access\nswitchport access vlan 10\ninterface range fa1/0/11 - 20\nswitchport mode access\nswitchport access vlan 20');
  put(net, 'SW2', 'vlan 10\nvlan 20\ninterface range gi0/1 - 2\nswitchport mode trunk\ninterface range fa0/1 - 10\nswitchport mode access\nswitchport access vlan 10');
  for (const [a, b, c, d] of [['R1', 'FastEthernet0/0', 'SW1', 'FastEthernet1/0/48'], ['SW1', 'GigabitEthernet1/0/1', 'SW2', 'GigabitEthernet0/1'], ['SRV', 'FastEthernet0', 'SW1', 'FastEthernet1/0/1'], ['PC1', 'FastEthernet0', 'SW1', 'FastEthernet1/0/2'], ['PC2', 'FastEthernet0', 'SW2', 'FastEthernet0/1'], ['WLC1', 'GigabitEthernet1', 'SW1', 'FastEthernet1/0/11'], ['AP1', 'GigabitEthernet0', 'SW1', 'FastEthernet1/0/12']]) ok(typeof net.connect(a, b, c, d) === 'object', `${a} to ${c}`);
  return net;
}
test('a small office built from empty racks works, passes its pre-check and exports', () => {
  const net = office();
  eq(health(net).filter(r => !r.pass), []);
  eq(web(net.S, net.S.d.get('PC2'), 'www.office.lab').title, 'OFFICE');
  ok(ping(net.S, net.S.d.get('LT1'), ip2n('10.50.10.5')).ok, 'Wi-Fi laptop to the server');
  ok(runUserTest(net, { from: 'PC1', to: 'LT1', kind: 'ping', expect: true }).pass);
  ok(runUserTest(net, { from: 'PC1', to: '10.9.9.9', kind: 'ping', expect: false }).pass);
  ok(!runUserTest(net, { from: 'PC1', to: 'SRV', kind: 'ssh', expect: true }).pass);
  const f = exportFiles(net, {}, null);
  ok(f.some(x => x.name === 'changes/SW1.txt') && f.some(x => x.name === 'rollback/R1.txt'));
  const c = copy(net); c.settle(); eq(health(c).filter(r => !r.pass), []);
});
test('the pre-check names real problems', () => {
  const net = office(), bad = () => health(net).filter(r => !r.pass).map(r => r.label + ': ' + r.items.join('; ')).join('\n');
  net.get('PC1').host = { dhcp: false, ip: '10.50.10.5', mask: '255.255.255.0', gw: '10.50.10.1', dns: '' }; net.touch();
  has(bad(), '10.50.10.5 is used by');
  put(net, 'SW2', 'interface gi0/1\nswitchport trunk native vlan 20');
  has(bad(), 'native VLAN 1 on one end, 20 on the other');
  put(net, 'SW1', 'interface gi1/0/1\nshutdown');
  has(bad(), 'Gi1/0/1 is down: This port is shut down'); has(bad(), "PC2 can't reach its gateway");
});
