// Controller LAG: works with "mode on", survives losing a cable, and says why when the two sides don't match.
import { test, ok, eq, has } from './t.js';
import { buildTsLab } from '../lab/js/tslab.js';
import { applyLines } from '../lab/js/commands.js';
import { health, acceptance } from '../lab/js/checks.js';
import { Network } from '../lab/js/network.js';
import { IosSession } from '../lab/js/cli.js';

const FA = n => 'FastEthernet0/' + n, GI = n => 'GigabitEthernet' + n;
const cfg = (net, id, ...l) => { const bad = applyLines(net.get(id), l); net.touch(); eq(bad, []); };
const PORTS = ['interface range fa0/10 - 11', 'no channel-group'];
function lab(mode, lag = true) {
  const net = buildTsLab();
  cfg(net, 'HQ-DIST1', ...PORTS, ...(mode ? [`channel-group 2 mode ${mode}`] : []));
  net.get('HQ-WLC').host.lag = lag; net.touch();
  return net;
}
const D = net => net.S.d.get('HQ-WLC'), wifi = net => acceptance(net).find(r => r.id === 'AT-02').pass, joined = net => [...net.S.aps.values()].filter(a => a.joined).length;
const D8 = net => net.S.d.get('W');
const bad = net => health(net).filter(r => !r.pass).flatMap(r => r.items).join('\n');
const show = (net, id, cmd) => { const out = [], s = new IosSession(net, id, t => out.push(t), { priv: true }); s.input(cmd); return out.join('\n'); };

test('the lab starts with LAG on HQ-WLC', () => { const net = buildTsLab(); eq(D(net).lag, { on: true, up: [GI(1), GI(2)], speed: 200, why: '' }); ok(wifi(net)); eq(bad(net), ''); });
test('LAG with "mode on": both ports bundled, Wi-Fi works, nothing wrong', () => {
  const net = lab('on');
  eq(D(net).lag, { on: true, up: [GI(1), GI(2)], speed: 200, why: '' }); ok(wifi(net)); eq(bad(net), '');
  has(show(net, 'HQ-DIST1', 'show etherchannel summary'), /Po2\(SU\) +- +Fa0\/10\(P\) +Fa0\/11\(P\)/); has(show(net, 'HQ-DIST1', 'show mac address-table'), /50 .*Po2/);
});
test('LAG keeps working when either cable is pulled', () => {
  for (const p of [1, 2]) { const net = lab('on'); net.settle(); net.disconnect(net.linkAt('HQ-WLC', GI(p)).id); eq(D(net).lag.why, ''); ok(wifi(net), 'without port ' + p); }
});
test('a switch side that negotiates, or has no channel, stops the Wi-Fi and says why', () => {
  for (const [m, re] of [['active', /HQ-DIST1 uses "mode active".*mode on/], ['desirable', /mode desirable/], ['passive', /mode passive/], [null, /doesn't bundle every port/]]) {
    const net = lab(m); eq(joined(net), 0, String(m)); has(D(net).lag.why, re); has(bad(net), 'HQ-WLC: LAG is on'); has(net.S.aps.get('HQ-LAP1').why, re);
  }
});
test('a port-channel on the switch with LAG off on the controller fails too', () => { const net = lab('on', false); has(D(net).lag.why, 'LAG is off'); eq(joined(net), 0); net.get('HQ-WLC').host.lag = true; net.touch(); eq(joined(net), 2); });
test('cables to two switches are refused as one LAG', () => {
  const net = buildTsLab(); net.disconnect(net.linkAt('HQ-WLC', GI(2)).id); cfg(net, 'HQ-DIST2', 'interface fa0/10', 'switchport access vlan 50', 'switchport mode access', 'no shutdown');
  net.connect('HQ-DIST2', FA(10), 'HQ-WLC', GI(2)); net.get('HQ-WLC').host.lag = true; net.touch(); has(D(net).lag.why, 'HQ-DIST1 and HQ-DIST2');
});
test('one cable works with LAG on or off, as in the guide', () => { for (const lag of [false, true]) { const net = lab(null); net.disconnect(net.linkAt('HQ-WLC', GI(2)).id); cfg(net, 'HQ-DIST1', 'interface fa0/11', 'shutdown'); net.get('HQ-WLC').host.lag = lag; net.touch(); ok(wifi(net)); eq(bad(net), ''); } });
test('LAG over a trunk, on a 5508 with eight cables', () => {
  const net = new Network(); net.addDevice('3560-48TS', 'SW', { id: 'SW' }); net.addDevice('5508', 'W', { id: 'W', host: { ip: '10.9.0.5', mask: '255.255.255.0', gw: '10.9.0.1', lag: true } }); net.addDevice('PC', 'P', { id: 'P', host: { dhcp: false, ip: '10.9.0.9', mask: '255.255.255.0' } });
  cfg(net, 'SW', 'vlan 9', 'interface range fa0/1 - 8', 'switchport trunk encapsulation dot1q', 'switchport trunk native vlan 9', 'switchport mode trunk', 'channel-group 1 mode on', 'interface fa0/20', 'switchport mode access', 'switchport access vlan 9');
  for (let i = 1; i <= 8; i++) net.connect('SW', FA(i), 'W', GI(i)); net.connect('P', 'FastEthernet0', 'SW', FA(20));
  eq([D8(net).lag.up.length, D8(net).lag.why, D8(net).l3[0].vlan], [8, '', 9]);
});

test('the LAG setting is saved and loaded', () => { const b = Network.fromJSON(JSON.parse(JSON.stringify(lab('on').toJSON()))); eq(D(b).lag.on, true); ok(wifi(b)); });
