// One test for each problem found in the independent review, plus a random-typing test.
import { test, ok, eq, has, hasNot } from './t.js';
import { Network } from '../lab/js/network.js';
import { buildTsLab, IOS_DEVICES } from '../lab/js/tslab.js';
import { buildTickets, checkTicket } from '../lab/js/tickets.js';
import { applyLines, applyOffline, COMMANDS } from '../lab/js/commands.js';
import { exportFiles, shareable } from '../lab/js/exporter.js';
import { Config } from '../lab/js/config.js';
import { ping } from '../lab/js/packet.js';
import { acceptance, health } from '../lab/js/checks.js';
import { ip2n } from '../lab/js/util.js';
import { IosSession, PcSession } from '../lab/js/cli.js';
import { SHOW } from '../lab/js/show.js';

function term(net, id) {
  const out = [], w = (t, k) => { if (k !== 'echo') out.push(t); };
  const s = net.get(id).cfg ? new IosSession(net, id, w) : new PcSession(net, id, w);
  const type = (...l) => { out.length = 0; for (const x of l) s.input(x); net.S; s.check(); return out.join('\n'); };
  return { s, type, conf: (...l) => { type('end'); if (!s.priv) type('enable', 'Cisco123'); return type('configure terminal', ...l, 'end'); } };
}
const priv = t => { t.type('enable', 'Cisco123'); return t; };
const go = (net, a, ip) => ping(net.S, net.S.d.get(a), ip2n(ip));

test('1: show ip dhcp binding lists the leases', () => {
  const net = buildTsLab(), t = priv(term(net, 'HQ-EDGE'));
  has(t.type('show ip dhcp binding'), '10.10.10.21'); eq(t.type('show ip dhcp binding').match(/Automatic/g).length, 96);
  const one = t.type('show ip dhcp binding 10.10.10.21'); has(one, '10.10.10.21'); hasNot(one, '10.10.10.22');
  has(priv(term(net, 'BR-EDGE')).type('show ip dhcp binding'), '10.20.70.21');
});
test('3: saving and loading keeps the log and adds nothing to it', () => {
  const net = buildTickets(['INC-4108']), b = Network.fromJSON(JSON.parse(JSON.stringify(net.toJSON())));
  b.restored = true; b.settle();
  has(priv(term(b, 'HQ-ACC1')).type('show logging'), 'PSECURE_VIOLATION');
  for (const id of IOS_DEVICES) eq(b.get(id).rt.log.length, net.get(id).rt.log.length, id);
  term(b, 'HQ-CORE1').conf('interface fa0/1', 'shutdown');
  has(b.get('HQ-CORE1').rt.log.map(l => l.text).join(), 'administratively down');
});
test('4: an access list that blocks hellos at one end only', () => {
  const net = buildTsLab(), st = id => net.S.d.get(id).hsrp.find(h => h.I.name === 'Vlan20').state;
  term(net, 'HQ-DIST2').conf('access-list 120 permit tcp any any eq 443', 'interface vlan 20', 'ip access-group 120 in');
  eq([st('HQ-DIST1'), st('HQ-DIST2')], ['Standby', 'Active']); eq(go(net, 'HQ-ENG-01', '10.30.200.11').code, 'acl');
  term(net, 'HQ-DIST1').conf('access-list 120 permit tcp any any eq 443', 'interface vlan 20', 'ip access-group 120 in');
  eq([st('HQ-DIST1'), st('HQ-DIST2')], ['Active', 'Active'], 'both deaf');
});
test('5: root primary goes below the current root', () => {
  const net = buildTsLab();
  term(net, 'HQ-DIST1').conf('spanning-tree vlan 20 root primary');
  has(net.get('HQ-DIST1').cfg.render(), 'spanning-tree vlan 20 priority 20480'); eq(net.S.d.get('HQ-DIST1').stp.get(20).root.D.dev.id, 'HQ-DIST1');
});
test('6: a global command typed in a submode is never read as another command', () => {
  const net = buildTsLab(), t = priv(term(net, 'HQ-EDGE'));
  t.type('configure terminal', 'interface gi0/0/1'); t.type('ip route 10.0.0.0 255.0.0.0 null0');
  ok(net.get('HQ-EDGE').cfg.has('', 'ip route 10.0.0.0 255.0.0.0 Null0'));
  t.type('interface gi0/0/1'); has(t.type('ip route 0.0.0.0 0.0.0.0 203.0.113.1 track 1'), "doesn't support");
  t.type('line vty 0 4'); has(t.type('ip ssh source-interface lo0'), '"ip ssh source-interface lo0" is a real');
  has(t.type('mac address-table static 1.1.1'), '"mac address-table'); hasNot(net.get('HQ-EDGE').cfg.render(), 'route-cache');
});
test('7: secrets stay out of exports however they were typed', () => {
  const net = buildTsLab(), base = {};
  term(net, 'HQ-EDGE').conf('snmp-server comm SuperSecret RW', 'snmp-server COMMUNITY Hush1 RO', 'snmp-server host 10.1.1.1 version 2c Hush2', 'snmp-server user bob grp v3 auth sha Hush3', 'ntp authentication-k 1 md5 Hush4', 'ntp authentication-key 2 MD5 Hush5', 'snmp-server location Closet', 'username eve secret Hush6');
  const all = exportFiles(net, base, null).map(f => f.text).join('\n');
  for (const s of ['SuperSecret', 'Hush1', 'Hush2', 'Hush3', 'Hush4', 'Hush5', 'Hush6', 'CorpRO']) hasNot(all, s);
  has(all, 'snmp-server community <SNMP-COMMUNITY> RW'); has(all, 'location Closet');
  const o = shareable(net.toJSON()), t = JSON.stringify(o); for (const s of ['SuperSecret', 'Hush', 'CorpWiFi2026', 'CorpRO']) hasNot(t, s);
  const b = Network.fromJSON(o); b.settle(); eq(acceptance(b).filter(r => !r.pass), [], 'the shared file still works');
  const x = priv(term(b, 'HQ-EDGE')); eq(x.s.prompt, 'HQ-EDGE#');
});
test('8: Null0 and exit-interface static routes', () => {
  const net = buildTsLab(), t = term(net, 'HQ-EDGE');
  t.conf('no ip route 0.0.0.0 0.0.0.0 203.0.113.1', 'ip route 0.0.0.0 0.0.0.0 gi0/0/0'); ok(go(net, 'HQ-SALES-01', '198.51.100.10').ok, 'proxy ARP at the provider');
  t.conf('ip route 172.16.0.0 255.240.0.0 null0'); has(go(net, 'HQ-SALES-01', '172.16.1.1').reason, 'Null0'); has(t.type('show ip route static'), 'is directly connected, Null0');
});
test('9: both equal-cost static routes are shown', () => {
  const net = buildTsLab(), t = term(net, 'HQ-CORE1');
  t.conf('ip route 172.16.0.0 255.255.0.0 10.10.255.1', 'ip route 172.16.0.0 255.255.0.0 10.10.255.10');
  has(t.type('show ip route'), /172\.16\.0\.0\/16 \[1\/0\] via 10\.10\.255\.1\n +\[1\/0\] via 10\.10\.255\.10/);
});
test('10: subinterface names keep their column, and follow a shut parent', () => {
  const net = buildTsLab(), t = priv(term(net, 'BR-EDGE'));
  has(t.type('show ip interface brief'), /GigabitEthernet0\/0\/2\.70 +10\.20\.70\.1 /);
  t.conf('interface gi0/0/2', 'shutdown'); has(t.type('show ip interface brief'), /2\.70 .*administratively down/);
});
test('11: static NAT with a spare address in the outside subnet', () => {
  const net = new Network(), add = (m, n, host) => net.addDevice(m, n, { id: n, host });
  add('ISR4331', 'R1'); add('PC', 'IN', { dhcp: false, ip: '10.0.0.10', mask: '255.255.255.0', gw: '10.0.0.1' }); add('PC', 'OUT', { dhcp: false, ip: '203.0.113.50', mask: '255.255.255.0', gw: '203.0.113.1' });
  eq(applyLines(net.get('R1'), 'interface gi0/0/0\nip address 10.0.0.1 255.255.255.0\nip nat inside\nno shutdown\ninterface gi0/0/1\nip address 203.0.113.1 255.255.255.0\nip nat outside\nno shutdown\nip nat inside source static 10.0.0.10 203.0.113.10'.split('\n')), []);
  net.connect('IN', 'FastEthernet0', 'R1', 'GigabitEthernet0/0/0'); net.connect('OUT', 'FastEthernet0', 'R1', 'GigabitEthernet0/0/1');
  ok(go(net, 'OUT', '203.0.113.10').ok); ok(go(net, 'IN', '203.0.113.50').ok);
});
test('12: INC-4103 accepts a second NAT rule', () => {
  const net = buildTickets(['INC-4103']);
  term(net, 'HQ-EDGE').conf('access-list 1 permit 10.20.0.0 0.0.255.255', 'ip nat inside source list 1 interface gi0/0/0 overload');
  eq(checkTicket(net, 'INC-4103', true).rows.filter(r => !r.pass), []);
});
test('13: real commands are either understood or refused in plain words', () => {
  const net = buildTsLab(), sw = priv(term(net, 'HQ-DIST1')), r = priv(term(net, 'HQ-EDGE'));
  for (const c of ['show interfaces fa0/1 trunk', 'show interfaces fa0/1 status', 'show ip route summary', 'show spanning-tree detail', 'show etherchannel 1 summary', 'show cdp neighbors gi0/1 detail', 'show ip arp 10.10.10.2', 'ping 10.30.200.11 source g0/1', 'ping 10.30.200.11 source vlan10', 'ping 10.30.200.11 source loop0', 'traceroute 10.30.200.11 source vlan10']) hasNot(sw.type(c), /Invalid|Incomplete|Ambiguous/, c);
  ok(sw.type('ping 10.30.200.11 repeat 1000').includes('(1000/1000)'));
  sw.type('configure terminal', 'interface fa0/24');
  for (const c of ['no switchport mode', 'no speed', 'no duplex', 'no ip ospf network']) hasNot(sw.type(c), /Invalid|Incomplete/, c);
  has(sw.type('standby ip 10.1.1.1'), "doesn't support"); hasNot(sw.type('line vty 0 4', 'no transport input'), 'Incomplete');
  r.type('configure terminal');
  for (const c of ['ip nat inside source list X pool P overload', 'banner login #x#', 'username bob secret 9 $9$abc']) has(r.type(c), "doesn't support", c);
  r.type('end'); has(r.type('show ip rute'), "simulator doesn't have it");
});
test('14: lines that used to do nothing now work or say why', () => {
  const net = buildTsLab(), t = term(net, 'HQ-CORE1');
  t.conf('line console 0', 'login local'); t.type('disable', 'exit'); eq(t.s.prompt, 'Username: '); t.type('admin', 'Cisco123'); eq(t.s.prompt, 'HQ-CORE1#');
  has(t.conf('line console 0', 'access-class X in'), 'VTY lines');
  const e = term(net, 'HQ-EDGE'); e.conf('ip dhcp excluded-address 10.10.10.1'); has(e.conf('no ip dhcp excluded-address 10.10.10.9'), 'not in the database');
  e.conf('no ip dhcp excluded-address 10.10.10.1'); ok(net.get('HQ-EDGE').cfg.has('', 'ip dhcp excluded-address 10.10.10.1 10.10.10.20'));
  t.conf('router ospf 10', 'network 10.77.0.0 255.255.0.0 area 0'); has(net.get('HQ-CORE1').cfg.render(), 'network 10.77.0.0 0.0.255.255 area 0');
  has(term(net, 'HQ-ACC1').conf('interface fa0/1', 'switchport port-security mac-address 0001.0001.0001', 'switchport port-security mac-address 0001.0001.0002'), 'maximum limit');
});
test('15: losing power at the SSH password prompt, and a full export that uses Vlan1', () => {
  const net = buildTsLab(), n = term(net, 'HQ-NOC-PC');
  n.type('ssh -l admin 10.255.255.2'); net.setPower('HQ-CORE1', false); has(n.type('Cisco123'), 'was lost'); eq(n.s.prompt, 'C:\\>');
  const s = new Network(); s.addDevice('2960-24TT', 'SW', { id: 'SW' }); applyLines(s.get('SW'), ['interface vlan 1', 'ip address 10.1.1.2 255.255.255.0', 'no shutdown']);
  const x = { model: '2960-24TT', cfg: Config.factory('2960-24TT') }; applyOffline(x, exportFiles(s, {}, null).find(f => f.name === 'full/SW.txt').text.split('\n')); ok(!x.cfg.has('interface Vlan1', 'shutdown'));
});
// Types thousands of real and broken lines. Nothing may throw, and the network must keep settling.
test('random typing never breaks the simulator', () => {
  let seed = 7;
  const r = () => { seed = (Math.imul(seed, 1103515245) + 12345) & 0x7fffffff; return seed / 0x7fffffff; }, pick = a => a[Math.floor(r() * a.length)];
  const val = { ip: ['10.10.10.1', '10.10.20.3', '0.0.0.0', '203.0.113.9', '10.30.200.11'], mask: ['255.255.255.0', '255.255.255.252', '0.0.0.0'], wild: ['0.0.0.255', '0.0.0.0', '255.255.255.255'], word: ['NAT-INSIDE', 'MGMT-ONLY', 'X', '*', 'admin'], line: ['x', '#', 'fa0/1 - 4', 'vlan 10'], vlans: ['10', '20-30', '1'], if: ['fa0/1', 'gi0/1', 'vlan10', 'lo0', 'po1', 'gi0/0/1'], mac: ['0001.0001.0001'], port: ['22', 'www'], plen: ['/24'], ip6: ['2001:DB8::1', 'FE80::1', '::'], ip6p: ['2001:DB8:1::1/64', '::/0', 'FE80::1/64'], proto: ['ip'] };
  const line = p => { for (let i = 0; i < 8; i++) p = p.replace(/\{([^{}[\]]*)\}/g, (_, a) => pick(a.split('|'))).replace(/\[([^{}[\]]*)\]/g, (_, a) => (r() < 0.5 ? a : '')); return p.replace(/<\w+:([\w-]+)>/g, (_, t) => { const m = /^(\d+)-(\d+)$/.exec(t); return m ? String(+m[1] + Math.floor(r() * Math.min(50, m[2] - m[1] + 1))) : pick(val[t]); }); };
  const modes = Object.values(COMMANDS).flat(), net = buildTsLab(); let n = 0;
  for (const id of ['HQ-EDGE', 'HQ-DIST1', 'HQ-ACC1', 'BR-EDGE', 'DC-LEAF4', 'BR-DIST2']) {
    const t = priv(term(net, id)); t.type('configure terminal');
    for (let i = 0; i < 500; i++) {
      let l = line(pick(modes).p); if (r() < 0.35) l = 'no ' + l; if (r() < 0.15) l = l.slice(0, Math.floor(r() * l.length));
      if (/^(no )?(enable|username|hostname)/.test(l)) continue;
      if (t.s.st === null) { if (t.s.ask) t.s.ask = null; if (!t.s.priv) t.type('enable', 'Cisco123'); t.type('configure terminal'); }
      try { t.type(l); n++; if (i % 25 === 0) { t.s.run(line(pick(SHOW).p)); net.S; } } catch (e) { throw new Error(`${id}: "${l}" ${e.stack}`); }
    }
  }
  health(net); Network.fromJSON(JSON.parse(JSON.stringify(net.toJSON()))).settle();
  return `${n} lines`;
});
