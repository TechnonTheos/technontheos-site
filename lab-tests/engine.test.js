import { test, ok, eq, has } from './t.js';
import { Network } from '../lab/js/network.js';
import { applyLines, execConfig, applyOffline } from '../lab/js/commands.js';
import { diffConfig } from '../lab/js/config.js';
import { ping, trace, web, remote } from '../lab/js/packet.js';
import { ip2n, n2ip, parseIfRange, fmtVlans, parseVlans } from '../lab/js/util.js';

const cfg = (net, id, text) => {
  const bad = applyLines(net.get(id), text.split('\n'));
  net.touch();
  eq(bad, [], id);
};
const one = (dev, st, line) => execConfig(dev, st, line);
const D = (net, id) => net.S.d.get(id);
const go = (net, a, ip) => ping(net.S, D(net, a), ip2n(ip));
const pc = (net, id, o = {}) => net.addDevice('PC', id, { id, host: o });
const logs = (net, id) => net.get(id).rt.log.map(l => l.text).join('\n');
const F = n => 'FastEthernet0/' + n, G = n => 'GigabitEthernet0/' + n;
const trunk = p => `interface ${p}\n switchport trunk encapsulation dot1q\n switchport mode trunk`;
const trunkA = p => `interface ${p}\n switchport mode trunk`;

test('ranges and VLAN lists', () => {
  eq(parseIfRange('fa0/1 - 4, gi0/1-2'), [F(1), F(2), F(3), F(4), G(1), G(2)]);
  eq(parseIfRange('FastEthernet0/21 - 22'), [F(21), F(22)]);
  eq(parseIfRange('fa0/4 - 1'), null);
  eq(fmtVlans(parseVlans('10,20,30-32,5')), '5,10,20,30-32');
});
test('short commands, ambiguity and the error position', () => {
  const net = new Network(), d = net.addDevice('3560-24PS', 'S1', { id: 'S1' }), st = { mode: 'g', secs: [''] };
  one(d, st, 'int fa0/1');
  eq(st, { mode: 'if', secs: ['interface FastEthernet0/1'] });
  one(d, st, 'sw tr en do');
  eq(one(d, st, 'sw mo tr').out, []);
  ok(d.cfg.has('interface FastEthernet0/1', 'switchport mode trunk'));
  const e = one(d, st, 'sw mo xx').err;
  eq([e.type, e.pos], ['invalid', 6]);
  eq(one(d, st, 's').err.type, 'ambiguous');
  eq(one(d, st, 'switchport access').err.type, 'incomplete');
  one(d, st, 'interface vlan 10');
  eq(st.secs, ['interface Vlan10']);
  one(d, st, 'int range fa 0/1 - 3');
  eq(st.secs.length, 3);
  has(one(d, st, 'router bgp 65000').unsup, "doesn't support");
  eq(one(d, st, 'snmp-server community X RO').stored, 'snmp-server community X RO');
});
test('a Layer 2 switch refuses routed ports and trunk encapsulation', () => {
  const net = new Network(), d = net.addDevice('2960-24TT', 'S1', { id: 'S1' }), st = { mode: 'g', secs: [''] };
  one(d, st, 'interface fa0/1');
  eq(one(d, st, 'switchport trunk encapsulation dot1q').err.type, 'invalid');
  ok(one(d, st, 'no switchport').bad);
  eq(one(d, st, 'switchport mode trunk').out, []);
});
test('3560 needs trunk encapsulation first', () => {
  const net = new Network(), d = net.addDevice('3560-24PS', 'S1', { id: 'S1' }), st = { mode: 'g', secs: [''] };
  one(d, st, 'interface fa0/1');
  has(one(d, st, 'switchport mode trunk').out[0], 'Auto');
});
test('allowed VLAN add, remove, except and all', () => {
  const net = new Network(), d = net.addDevice('2960-24TT', 'S1', { id: 'S1' }), st = { mode: 'g', secs: [''] }, s = 'interface GigabitEthernet0/1';
  const now = () => d.cfg.get(s, 'switchport trunk allowed vlan');
  one(d, st, 'int gi0/1');
  one(d, st, 'switchport trunk allowed vlan 10,20'); eq(now(), '10,20');
  one(d, st, 'switchport trunk allowed vlan add 40'); eq(now(), '10,20,40');
  one(d, st, 'switchport trunk allowed vlan remove 10'); eq(now(), '20,40');
  one(d, st, 'switchport trunk allowed vlan except 5'); eq(now(), '1-4,6-4094');
  one(d, st, 'no switchport trunk allowed vlan'); eq(now(), undefined);
});
test('"no switchport" clears Layer 2 lines, and access lists keep their numbering', () => {
  const net = new Network(), d = net.addDevice('3560-24PS', 'S1', { id: 'S1' });
  cfg(net, 'S1', 'vlan 10\ninterface fa0/1\nswitchport access vlan 10\nno switchport\nip address 10.0.0.1 255.255.255.252');
  eq(d.cfg.lines('interface FastEthernet0/1'), ['no switchport', 'ip address 10.0.0.1 255.255.255.252']);
  cfg(net, 'S1', 'ip access-list standard A\npermit 10.1.0.0 0.0.255.255\npermit host 10.2.2.2\n15 deny 10.3.3.0 0.0.0.255\nno 10\ndeny any');
  eq(d.cfg.lines('ip access-list standard A'), ['15 deny 10.3.3.0 0.0.0.255', '20 permit 10.2.2.2', '30 deny any']);
});
test('pasted text with Windows line ends, comments and indents', () => {
  const net = new Network();
  net.addDevice('3560-24PS', 'S1', { id: 'S1' });
  cfg(net, 'S1', '!\r\nvlan 10\r\n name SALES\r\n!\r\ninterface FastEthernet0/1\r\n switchport access vlan 10\r\n switchport mode access\r\n!\r\nend\r\n');
  eq(net.get('S1').cfg.get('vlan 10', 'name'), 'SALES');
});

// Two access switches and a distribution switch in a triangle.
function triangle() {
  const net = new Network();
  for (const [m, n] of [['3560-24PS', 'S1'], ['2960-24TT', 'S2'], ['2960-24TT', 'S3']]) net.addDevice(m, n, { id: n });
  for (const s of ['S1', 'S2', 'S3']) cfg(net, s, 'vlan 10\nvlan 20\nspanning-tree mode rapid-pvst');
  cfg(net, 'S1', 'spanning-tree vlan 10,20 priority 4096\n' + trunk(F(1)) + '\n' + trunk(F(2)));
  for (const s of ['S2', 'S3']) cfg(net, s, trunkA(F(1)) + '\n' + trunkA(F(2)) + `\ninterface ${F(5)}\nswitchport mode access\nswitchport access vlan 10\nspanning-tree portfast`);
  net.connect('S1', F(1), 'S2', F(1));
  net.connect('S1', F(2), 'S3', F(1));
  net.connect('S2', F(2), 'S3', F(2));
  for (const [p, s, ip] of [['P1', 'S2', '10.0.10.11'], ['P2', 'S3', '10.0.10.12']]) {
    pc(net, p, { dhcp: false, ip, mask: '255.255.255.0' });
    net.connect(p, 'FastEthernet0', s, F(5));
  }
  return net;
}
test('spanning tree picks the root and blocks one port in a triangle', () => {
  const net = triangle(), N = id => D(net, id).stp.get(10);
  eq(N('S2').root.D.dev.id, 'S1');
  const blocked = ['S1', 'S2', 'S3'].flatMap(s => [...N(s).ports.values()].filter(e => !e.fwd).map(e => s + e.port));
  eq(blocked.length, 1, blocked.join());
  ok(go(net, 'P1', '10.0.10.12').ok);
  net.disconnect(net.linkAt('S1', F(2)).id);
  ok(go(net, 'P1', '10.0.10.12').ok, 'after losing a link');
});
test('a trunk that does not allow the VLAN stops traffic', () => {
  const net = triangle();
  cfg(net, 'S1', `interface range ${F(1)} - 2\nswitchport trunk allowed vlan 20`);
  cfg(net, 'S2', `interface ${F(2)}\nswitchport trunk allowed vlan 20`);
  ok(!go(net, 'P1', '10.0.10.12').ok);
});
test('native VLAN mismatch blocks that VLAN and is logged', () => {
  const net = triangle();
  cfg(net, 'S2', `interface ${F(1)}\nswitchport trunk native vlan 20`);
  net.settle();
  ok(D(net, 'S2').stp.get(20).ports.get(F(1)).inc);
  has(logs(net, 'S2'), 'NATIVE_VLAN_MISMATCH');
});
test('dynamic ports: two autos stay access, desirable makes a trunk', () => {
  const net = new Network();
  for (const s of ['A', 'B']) net.addDevice('2960-24TT', s, { id: s });
  net.connect('A', F(1), 'B', F(1));
  eq(D(net, 'A').l2.get(F(1)).trunk, false);
  cfg(net, 'A', `interface ${F(1)}\nswitchport mode dynamic desirable`);
  eq([D(net, 'A').l2.get(F(1)).trunk, D(net, 'B').l2.get(F(1)).trunk], [true, true]);
});

function pair(modeA, modeB) {
  const net = new Network();
  for (const s of ['A', 'B']) {
    net.addDevice('3560-24PS', s, { id: s });
    cfg(net, s, `vlan 10\ninterface range ${F(21)} - 22\nswitchport trunk encapsulation dot1q\nswitchport mode trunk\nchannel-group 1 mode ${s === 'A' ? modeA : modeB}`);
  }
  for (const n of [21, 22]) net.connect('A', F(n), 'B', F(n));
  const po = id => D(net, id).pos.get('Port-channel1');
  return { net, po };
}
test('EtherChannel negotiation', () => {
  for (const [a, b, up] of [['active', 'active', 1], ['active', 'passive', 1], ['passive', 'passive', 0], ['desirable', 'auto', 1], ['auto', 'auto', 0], ['active', 'desirable', 0], ['on', 'on', 1], ['on', 'active', 0]]) {
    const { po } = pair(a, b);
    eq([po('A').up, po('B').up], [!!up, !!up], `${a}/${b}`);
  }
  const { net, po } = pair('active', 'active');
  eq(po('A').members.map(m => m.flag).join(''), 'PP');
  cfg(net, 'A', `interface ${F(21)}\nshutdown`);
  eq([po('A').up, po('A').members.map(m => m.flag).join('')], [true, 'DP']);
});
test('a channel group refuses a second protocol, and settings copy to members', () => {
  const { net, po } = pair('active', 'active'), st = { mode: 'g', secs: [''] }, d = net.get('B');
  one(d, st, 'interface range fa0/21 - 22');
  ok(one(d, st, 'channel-group 1 mode desirable').bad);
  cfg(net, 'A', 'interface Port-channel1\nswitchport trunk allowed vlan 10');
  eq(net.get('A').cfg.get('interface ' + F(22), 'switchport trunk allowed vlan'), '10');
  ok(po('A').up);
  cfg(net, 'A', `interface ${F(22)}\nswitchport trunk allowed vlan 10,20`);
  eq(po('A').members.map(m => m.flag).join(''), 'Ps');
});
test('BPDU Guard disables a port facing a switch until it is reset', () => {
  const net = triangle();
  cfg(net, 'S2', `interface ${F(2)}\nspanning-tree bpduguard enable`);
  eq(D(net, 'S2').ports.get(F(2)).state, 'err-disabled');
  has(logs(net, 'S2'), 'BLOCK_BPDUGUARD');
  cfg(net, 'S2', `interface ${F(2)}\nno spanning-tree bpduguard`);
  eq(D(net, 'S2').ports.get(F(2)).state, 'err-disabled');
  cfg(net, 'S2', `interface ${F(2)}\nshutdown\nno shutdown`);
  eq(D(net, 'S2').ports.get(F(2)).state, 'connected');
});
test('port security: sticky learning, violation and recovery', () => {
  const net = triangle();
  cfg(net, 'S2', `interface ${F(5)}\nswitchport port-security\nswitchport port-security mac-address sticky`);
  ok(go(net, 'P1', '10.0.10.12').ok);
  has(net.get('S2').cfg.render(), 'mac-address sticky 02');
  net.disconnect(net.linkAt('P1', 'FastEthernet0').id);
  pc(net, 'P3', { dhcp: false, ip: '10.0.10.13', mask: '255.255.255.0' });
  net.connect('P3', 'FastEthernet0', 'S2', F(5));
  eq(D(net, 'S2').ports.get(F(5)).state, 'err-disabled');
  cfg(net, 'S2', `interface ${F(5)}\nswitchport port-security maximum 2\nshutdown\nno shutdown`);
  eq(D(net, 'S2').ports.get(F(5)).state, 'connected');
});

// P1 - R1 - R2 - P2
function routers(extra1 = '', extra2 = '') {
  const net = new Network(), g = n => 'GigabitEthernet0/0/' + n;
  net.addDevice('ISR4331', 'R1', { id: 'R1' });
  net.addDevice('ISR4331', 'R2', { id: 'R2' });
  cfg(net, 'R1', `interface ${g(0)}\nip address 10.1.0.1 255.255.255.0\nno shutdown\ninterface ${g(1)}\nip address 10.0.12.1 255.255.255.252\nno shutdown\n${extra1}`);
  cfg(net, 'R2', `interface ${g(0)}\nip address 10.2.0.1 255.255.255.0\nno shutdown\ninterface ${g(1)}\nip address 10.0.12.2 255.255.255.252\nno shutdown\n${extra2}`);
  pc(net, 'P1', { dhcp: false, ip: '10.1.0.10', mask: '255.255.255.0', gw: '10.1.0.1' });
  pc(net, 'P2', { dhcp: false, ip: '10.2.0.10', mask: '255.255.255.0', gw: '10.2.0.1' });
  net.connect('P1', 'FastEthernet0', 'R1', g(0));
  net.connect('P2', 'FastEthernet0', 'R2', g(0));
  net.connect('R1', g(1), 'R2', g(1));
  return net;
}
const O = (n, x = '') => `router ospf 1\nnetwork 10.0.0.0 0.255.255.255 area ${n}\n${x}`;
test('static routes, and a missing return route', () => {
  const net = routers('ip route 10.2.0.0 255.255.255.0 10.0.12.2');
  const r = go(net, 'P1', '10.2.0.10');
  ok(!r.ok && r.backFail, r.reason);
  cfg(net, 'R2', 'ip route 10.1.0.0 255.255.255.0 10.0.12.1');
  ok(go(net, 'P1', '10.2.0.10').ok);
  eq(trace(net.S, D(net, 'P1'), ip2n('10.2.0.10')).hops.map(h => n2ip(h.ip)), ['10.1.0.1', '10.0.12.2', '10.2.0.10']);
});
test('no route gives an unreachable message from the router', () => {
  const r = go(routers(), 'P1', '10.2.0.10');
  eq([r.ok, r.code, n2ip(r.icmpFrom)], [false, 'noroute', '10.1.0.1']);
});
test('OSPF: neighbours, timers, area, passive, network type', () => {
  const nb = net => D(net, 'R1').ospf.ifs.flatMap(x => x.nbrs.map(n => n.state));
  let net = routers(O(0), O(0));
  eq(nb(net), ['FULL']);
  ok(go(net, 'P1', '10.2.0.10').ok);
  cfg(net, 'R1', 'interface gi0/0/1\nip ospf hello-interval 5');
  eq(nb(net), []);
  has(D(net, 'R1').ospf.issues[0].why, 'hello timer');
  has(logs(net, 'R1'), 'FULL to DOWN');
  cfg(net, 'R1', 'interface gi0/0/1\nno ip ospf hello-interval');
  eq(nb(net), ['FULL']);
  eq(nb(routers(O(0), O(1))), []);
  eq(nb(routers(O(0, 'passive-interface gi0/0/1'), O(0))), []);
  net = routers(O(0) + '\ninterface gi0/0/1\nip ospf network point-to-point', O(0));
  eq(nb(net), ['FULL']);
  ok(!go(net, 'P1', '10.2.0.10').ok, 'type mismatch carries no routes');
});
test('OSPF default route, and a floating static behind it', () => {
  const net = routers(O(0, 'default-information originate') + '\nip route 0.0.0.0 0.0.0.0 10.1.0.10', O(0) + '\nip route 0.0.0.0 0.0.0.0 10.2.0.10 250');
  const d = () => D(net, 'R2').rib.find(r => r.len === 0);
  eq(d().proto, 'O*E2');
  net.disconnect(net.linkAt('R1', 'GigabitEthernet0/0/1').id);
  eq([d().proto, d().ad], ['S', 250]);
});
test('access lists, inbound and outbound', () => {
  const net = routers(O(0) + '\nip access-list extended T\ndeny icmp host 10.1.0.10 any echo\npermit ip any any\ninterface gi0/0/0\nip access-group T in', O(0));
  const r = go(net, 'P1', '10.2.0.10');
  eq(r.code, 'acl'); has(r.reason, 'line 10');
  ok(go(net, 'P2', '10.1.0.10').ok, 'echo replies still pass');
  cfg(net, 'R1', 'interface gi0/0/0\nno ip access-group T in\ninterface gi0/0/1\nip access-group T out');
  eq(go(net, 'P1', '10.2.0.10').code, 'acl');
});
test('PAT and static NAT', () => {
  const net = routers('ip route 0.0.0.0 0.0.0.0 10.0.12.2\nip access-list standard IN\npermit 10.1.0.0 0.0.0.255\ninterface gi0/0/0\nip nat inside\ninterface gi0/0/1\nip nat outside\nexit\nip nat inside source list IN interface gi0/0/1 overload');
  ok(go(net, 'P1', '10.2.0.10').ok, 'PAT');
  eq(n2ip(net.get('R1').rt.nat[0].ig), '10.0.12.1');
  ok(!go(net, 'P2', '10.1.0.10').ok, 'inside address is not reachable from outside');
  cfg(net, 'R1', 'ip nat inside source static 10.1.0.10 10.0.12.9');
  cfg(net, 'R2', 'ip route 10.0.12.9 255.255.255.255 10.0.12.1');
  const r = go(net, 'P2', '10.0.12.9');
  ok(r.ok, r.reason); eq(n2ip(r.replyFrom), '10.0.12.9');
});

// Two multilayer switches with HSRP, one access switch, DHCP pool on M1.
function hsrpNet() {
  const net = new Network();
  for (const n of ['M1', 'M2']) net.addDevice('3560-24PS', n, { id: n });
  net.addDevice('2960-24TT', 'A1', { id: 'A1' });
  const svi = (n, p) => `ip routing\nvlan 10\n${trunk(F(1))}\ninterface vlan 10\nip address 10.0.10.${n} 255.255.255.0\nstandby version 2\nstandby 10 ip 10.0.10.1\nstandby 10 priority ${p}\nstandby 10 preempt\ninterface lo0\nip address 10.9.9.${n} 255.255.255.255`;
  cfg(net, 'M1', svi(2, 110) + '\nip dhcp excluded-address 10.0.10.1 10.0.10.20\nip dhcp pool P\nnetwork 10.0.10.0 255.255.255.0\ndefault-router 10.0.10.1');
  cfg(net, 'M2', svi(3, 100));
  cfg(net, 'A1', `vlan 10\n${trunkA(G(1))}\n${trunkA(G(2))}\ninterface range fa0/1 - 5\nswitchport mode access\nswitchport access vlan 10`);
  net.connect('A1', G(1), 'M1', F(1));
  net.connect('A1', G(2), 'M2', F(1));
  for (const i of [1, 2]) { pc(net, 'P' + i); net.connect('P' + i, 'FastEthernet0', 'A1', F(i)); }
  return net;
}
const hs = (net, id) => D(net, id).hsrp[0].state;
test('HSRP: active, failover, preempt, and an address mismatch', () => {
  const net = hsrpNet();
  eq([hs(net, 'M1'), hs(net, 'M2')], ['Active', 'Standby']);
  ok(go(net, 'P1', '10.0.10.1').ok);
  cfg(net, 'M1', 'interface vlan 10\nshutdown');
  eq(hs(net, 'M2'), 'Active');
  ok(go(net, 'P1', '10.0.10.1').ok);
  cfg(net, 'M1', 'interface vlan 10\nno shutdown\nstandby 10 ip 10.0.10.254');
  eq(hs(net, 'M1'), 'Active');
  ok(!go(net, 'P1', '10.0.10.1').ok);
  has(logs(net, 'M2'), 'DIFFVIP1: Vlan10 Grp 10 active routers virtual IP address 10.0.10.254');
});
test('without preempt the working router stays active', () => {
  const net = hsrpNet();
  cfg(net, 'M1', 'interface vlan 10\nno standby 10 preempt\nshutdown');
  eq(hs(net, 'M2'), 'Active');
  cfg(net, 'M1', 'interface vlan 10\nno shutdown');
  eq(hs(net, 'M2'), 'Active');
});
test('DHCP: pool order, exclusions, snooping and option 82', () => {
  const net = hsrpNet(), L = id => net.S && net.get(id).rt.lease && n2ip(net.get(id).rt.lease.ip);
  eq([L('P1'), L('P2')], ['10.0.10.21', '10.0.10.22']);
  cfg(net, 'A1', 'ip dhcp snooping\nip dhcp snooping vlan 10\nno ip dhcp snooping information option');
  ok(!net.renew('P1').ok); has(net.get('P1').rt.dhcpWhy[0], "isn't trusted");
  cfg(net, 'A1', 'interface range gi0/1 - 2\nip dhcp snooping trust');
  ok(net.renew('P1').ok); eq(L('P1'), '10.0.10.21');
  eq(Object.keys(net.get('A1').rt.snoop).length, 1);
  cfg(net, 'A1', 'ip dhcp snooping information option');
  ok(!net.renew('P1').ok); has(net.get('P1').rt.dhcpWhy[0], 'option 82');
});
test('DHCP: an exhausted pool says so, and unplugging clears the address', () => {
  const net = hsrpNet();
  net.settle();
  cfg(net, 'M1', 'ip dhcp excluded-address 10.0.10.23 10.0.10.254');
  pc(net, 'P3'); net.connect('P3', 'FastEthernet0', 'A1', F(3));
  net.settle();
  eq(net.get('P3').rt.lease, null);
  has(net.get('P3').rt.dhcpWhy.join(), 'no free address');
  net.disconnect(net.linkAt('P1', 'FastEthernet0').id);
  net.settle();
  eq(net.get('P1').rt.lease, null);
});
test('a duplicate address and a switch cabled to itself both settle', () => {
  const net = triangle();
  net.get('P2').host.ip = '10.0.10.11';
  net.connect('S2', F(9), 'S2', F(10));
  net.settle();
  ok(D(net, 'S2').ports.get(F(9)).up);
  eq([F(9), F(10)].filter(p => !D(net, 'S2').stp.get(1).ports.get(p).fwd).length, 1);
});
test('SSH needs a key, login local and a permitted source', () => {
  const net = routers(O(0), O(0)), ssh = () => remote(net.S, D(net, 'P1'), ip2n('10.2.0.1'));
  has(ssh().reason, 'no RSA key');
  cfg(net, 'R2', 'ip domain-name x.lab\ncrypto key generate rsa modulus 1024\nline vty 0 4\ntransport input ssh\nlogin local');
  ok(ssh().ok, ssh().reason);
  cfg(net, 'R2', 'ip access-list standard V\npermit 10.9.0.0 0.0.255.255\nline vty 0 4\naccess-class V in');
  has(ssh().reason, 'VTY access list V');
});
test('web page through DNS', () => {
  const net = routers(O(0), O(0));
  net.get('P1').host.dns = '10.2.0.5';
  net.removeDevice('P2');
  const s = net.addDevice('Server', 'SV', { id: 'SV', host: { ip: '10.2.0.5', mask: '255.255.255.0', gw: '10.2.0.1' } });
  net.connect('SV', 'FastEthernet0', 'R2', 'GigabitEthernet0/0/0');
  s.host.services.dns = { on: true, records: [{ name: 'www.x.lab', ip: '10.2.0.5' }] };
  net.touch();
  has(web(net.S, D(net, 'P1'), 'http://www.x.lab').reason, 'refused');
  s.host.services.http = { on: true, title: 'HELLO', text: '' };
  eq(web(net.S, D(net, 'P1'), 'http://www.x.lab/a').title, 'HELLO');
  has(web(net.S, D(net, 'P1'), 'nope.x.lab').reason, 'no record');
});
test('power over Ethernet: 3502I runs from the switch, 3802I needs an injector', () => {
  const net = new Network();
  net.addDevice('3750V2-48PS', 'S', { id: 'S' });
  net.addDevice('3502I', 'A', { id: 'A' }); net.addDevice('3802I', 'B', { id: 'B' }); net.addDevice('Injector', 'J', { id: 'J' });
  net.connect('A', 'GigabitEthernet0', 'S', 'FastEthernet1/0/1');
  const l = net.connect('B', 'GigabitEthernet0', 'S', 'FastEthernet1/0/2');
  eq([D(net, 'A').on, D(net, 'B').on], [true, false]);
  has(D(net, 'B').why, '802.3at');
  net.disconnect(l.id);
  net.connect('S', 'FastEthernet1/0/2', 'J', 'Data-In'); net.connect('J', 'Power-Out', 'B', 'GigabitEthernet0');
  ok(D(net, 'B').on && D(net, 'B').l3[0].up);
});
test('save and load gives the same network; damaged files are refused', () => {
  const net = hsrpNet();
  net.settle();
  const j = JSON.parse(JSON.stringify(net.toJSON())), b = Network.fromJSON(j);
  b.settle();
  const sum = n => n.toJSON().devices.map(d => [d.id, d.cfg, d.rt.lease?.ip]);
  eq(sum(b), sum(net));
  for (const x of [null, {}, { app: 'ts-lab', v: 1 }, { ...j, devices: [{ id: 'x', name: 'x', model: '__proto__' }] }, { ...j, links: [{ a: {}, b: {} }] }]) {
    let t = '';
    try { Network.fromJSON(x); } catch (e) { t = e.message; }
    ok(t.length > 10, 'should be refused');
  }
});
test('difference between two configs turns one into the other', () => {
  const net = hsrpNet(), d = net.get('M1'), a = d.cfg.clone();
  cfg(net, 'M1', 'interface fa0/1\nno switchport\nip address 10.5.5.1 255.255.255.0\ninterface range fa0/3 - 4\nswitchport trunk encapsulation dot1q\nswitchport mode trunk\nchannel-group 2 mode desirable\nno interface vlan 10\nvlan 77\nname X\nspanning-tree vlan 10,77 priority 8192\nno ip dhcp pool P\nip access-list extended Q\nremark hi\npermit tcp any any eq 22\nrouter ospf 3\npassive-interface default\nno passive-interface fa0/1\nline vty 0 15\ntransport input ssh');
  const there = diffConfig(d.model, a, d.cfg, applyOffline), back = diffConfig(d.model, d.cfg, a, applyOffline);
  ok(there.exact, there.lines.join('\n')); ok(back.exact, back.lines.join('\n'));
});
