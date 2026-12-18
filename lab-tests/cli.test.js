import { test, ok, eq, has, hasNot } from './t.js';
import { buildTsLab, IOS_DEVICES } from '../lab/js/tslab.js';
import { IosSession, PcSession } from '../lab/js/cli.js';
import { SHOW } from '../lab/js/show.js';
import { COMMANDS, applyOffline } from '../lab/js/commands.js';
import { Grammar } from '../lab/js/grammar.js';
import { Config } from '../lab/js/config.js';
import { Network } from '../lab/js/network.js';
import { capsOf } from '../lab/js/models.js';

function term(net, id, o) {
  const out = [], kinds = [];
  const s = net.get(id).cfg ? new IosSession(net, id, (t, k) => { if (k !== 'echo') { out.push(t); kinds.push(k); } }, o) : new PcSession(net, id, (t, k) => { if (k !== 'echo') { out.push(t); kinds.push(k); } });
  const type = (...l) => { out.length = kinds.length = 0; for (const x of l) s.input(x); net.S; s.check(); return out.join('\n'); };
  return { s, type, kinds, paste: t => { out.length = 0; s.paste(t); net.S; return out.join('\n'); } };
}
const priv = t => { t.type('enable', 'Cisco123'); return t; };

test('modes and prompts', () => {
  const { s, type } = term(buildTsLab(), 'HQ-ACC1');
  eq(s.prompt, 'HQ-ACC1>');
  type('en'); eq([s.prompt, s.hidden], ['Password: ', true]);
  type('wrong'); eq(s.prompt, 'Password: ');
  type('Cisco123'); eq([s.prompt, s.hidden], ['HQ-ACC1#', false]);
  type('conf t'); eq(s.prompt, 'HQ-ACC1(config)#');
  type('int fa0/1'); eq(s.prompt, 'HQ-ACC1(config-if)#');
  type('int range fa0/1 - 2'); eq(s.prompt, 'HQ-ACC1(config-if-range)#');
  type('vlan 10'); eq(s.prompt, 'HQ-ACC1(config-vlan)#');
  type('exit'); eq(s.prompt, 'HQ-ACC1(config)#');
  has(type('do show vlan brief'), 'SALES');
  type('end'); eq(s.prompt, 'HQ-ACC1#');
  type('disable'); eq(s.prompt, 'HQ-ACC1>');
  has(type('show running-config'), 'needs privileged mode');
});
test('errors look like IOS: caret, incomplete, ambiguous', () => {
  const t = priv(term(buildTsLab(), 'HQ-EDGE'));
  eq(t.type('show ip rute').split('\n')[0], ' '.repeat('HQ-EDGE#show ip '.length) + '^');
  has(t.type('show ip'), 'Incomplete'); has(t.type('c'), 'Ambiguous');
  t.type('conf t');
  eq(t.type('hostnme X').split('\n')[0], ' '.repeat('HQ-EDGE(config)#'.length) + '^');
});
test('stored-only and unsupported commands always say so', () => {
  const t = priv(term(buildTsLab(), 'HQ-EDGE'));
  t.type('conf t');
  has(t.type('snmp-server community X RO'), 'no effect'); has(t.type('router bgp 1'), "doesn't support"); has(t.type('interface gi0/0/1', 'ip ospf authentication'), "doesn't support");
  has(t.type('end', 'debug ip ospf'), "doesn't support"); has(t.type('show snmp'), "isn't simulated");
  has(t.type('copy tftp: running-config'), "doesn't support");
});
test('help and Tab', () => {
  const t = priv(term(buildTsLab(), 'HQ-DIST1')), { s } = t;
  eq(s.complete('sh run'), 'sh running-config '); eq(s.complete('show ip int'), 'show ip interface '); eq(s.complete('s'), 's');
  const h = x => { const b = []; const w = s.write; s.write = y => b.push(y); s.help(x); s.write = w; return b.join('\n'); };
  has(h('show ip '), /route/); has(h('sh'), /show/); has(h('show ip route '), '<cr>');
  t.type('conf t', 'interface vlan 10');
  hasNot(h(''), 'service-policy'); hasNot(h('standby 10 '), 'track');
  eq(s.complete('sta'), 'standby '); eq(s.complete('no sta'), 'no standby '); eq(s.complete('do sh'), 'do show '); has(h('standby 10 '), 'preempt'); has(h(''), 'exit');
});
test('pipes', () => {
  const t = priv(term(buildTsLab(), 'HQ-DIST1'));
  has(t.type('show running-config | section router ospf'), 'router ospf 10\n router-id 10.255.255.4');
  eq(t.type('sh run | inc hostname'), 'hostname HQ-DIST1');
  hasNot(t.type('show ip interface brief | exclude down'), 'down'); ok(t.type('show run | begin router').startsWith('router ospf 10'));
  has(t.type('show run | include ['), ''); // an odd pattern must not crash
});
test('every show command runs on every device that has it', () => {
  const net = buildTsLab(), arg = { if: null, ip: '10.10.10.0', vlans: '10', word: 'MGMT-ONLY', line: 'x', mac: '0001.4263.9a7c', ip6: '2001:DB8::1', ip6p: '::/0' };
  const expand = p => { // one plain example of each pattern
    let s = p; for (let i = 0; i < 6; i++) s = s.replace(/\{([^{}|[\]]*)\|[^{}]*\}/g, '$1'); return s;
  };
  let n = 0;
  for (const id of IOS_DEVICES) {
    const caps = capsOf(net.get(id).model), t = priv(term(net, id)), port = net.get(id).cfg.secs('interface ').map(x => x.slice(10));
    for (const c of SHOW) {
      if (c.c && ![...c.c].some(x => caps.includes(x))) continue;
      const base = expand(c.p), forms = [base.replace(/\s*\[[^\]]*\](?:\])?/g, ''), base.replace(/[[\]]/g, '')];
      for (const f of new Set(forms)) for (const i of [port[0], port.at(-1)]) {
        const cmd = f.replace(/<\w+:([\w-]+)>/g, (_, ty) => (ty === 'if' ? i : /^\d+-/.test(ty) ? '10' : arg[ty]));
        const o = t.type(cmd); n++;
        if (/Invalid input detected|Incomplete|Ambiguous|undefined|NaN|\[object/.test(o)) throw new Error(`${id}: ${cmd}\n${o.slice(0, 500)}`);
      }
    }
  }
  return `${n} runs`;
});
test('each device\'s own running config, pasted into a blank one, gives the same config', () => {
  const net = buildTsLab();
  for (const id of IOS_DEVICES) {
    const d = net.get(id), x = { model: d.model, cfg: Config.factory(d.model) };
    eq(applyOffline(x, d.cfg.render(true).split('\n')), [], id);
    eq(x.cfg.render(), d.cfg.render(), id);
  }
});
test('a whole config pasted at the prompt lands in the right modes, with one notice', () => {
  const src = buildTsLab().get('BR-ACC1').cfg.render().replace(/\n/g, '\r\n'), net = new Network();
  net.addDevice('2960-24TT', 'SW', { id: 'SW' });
  const t = term(net, 'SW'); t.type('enable', 'conf t');
  const o = t.paste(src + '\r\nend\r\n');
  hasNot(o, /Invalid|Incomplete|rejected/); eq(o.match(/no effect/g).length, 1);
  eq(net.get('SW').cfg.render(), src.replace(/\r/g, '')); eq(t.s.prompt, 'BR-ACC1#');
});
test('a banner typed over several lines', () => {
  const t = priv(term(buildTsLab(), 'HQ-EDGE')); t.type('conf t', 'banner motd #', 'line one', 'line two', '#'); eq(t.s.prompt, 'HQ-EDGE(config)#');
  has(t.type('do show run | include line one'), 'line one');
});
test('save, reload and unsaved changes', () => {
  const net = buildTsLab(), t = priv(term(net, 'HQ-ACC2'));
  t.type('conf t', 'hostname TEMP', 'end'); eq(t.s.prompt, 'TEMP#'); eq(net.get('HQ-ACC2').name, 'TEMP');
  t.type('reload'); has(t.s.prompt, 'Save?'); t.type('no'); has(t.s.prompt, 'confirm'); t.type('');
  eq(t.s.prompt, 'HQ-ACC2>');
  priv(t); t.type('conf t', 'hostname KEPT', 'end', 'write memory', 'reload', ''); eq(t.s.prompt, 'KEPT>');
});
test('PC commands', () => {
  const net = buildTsLab(), { type, kinds } = term(net, 'HQ-SALES-01');
  has(type('ipconfig /all'), /DHCP Server.*10\.255\.255\.1/); has(type('ping intranet.corp.local'), 'Reply from 10.30.200.12'); has(type('nslookup intranet.corp.local'), '10.30.200.12');
  has(type('tracert 10.30.200.11'), 'Trace complete'); has(type('ping nowhere.lab'), 'could not find'); has(type('curl http://intranet.corp.local'), 'CORP INTRANET');
  has(type('ping 10.30.77.7'), 'Reply from 203.0.113.1: Destination host unreachable'); ok(kinds.includes('explain')); has(type('frob'), 'not recognized'); has(type('arp -a'), '10.10.10.1');
});
test('SSH from the NOC: login, wrong password, exit, refusal from a user PC', () => {
  const net = buildTsLab(), n = term(net, 'HQ-NOC-PC');
  n.type('ssh -l admin 10.255.255.22'); eq(n.s.hidden, true);
  has(n.type('nope'), 'invalid'); has(n.type('Cisco123'), 'Authorized access only'); eq(n.s.prompt, 'DC-SPINE1#');
  has(n.type('show ip ospf neighbor'), 'FULL'); has(n.type('exit'), 'closed'); eq(n.s.prompt, 'C:\\>');
  has(term(net, 'HQ-SALES-01').type('ssh -l admin 10.255.255.22'), 'refused');
});
test('an SSH session that cuts its own path is closed, and the console still works', () => {
  const net = buildTsLab(), n = term(net, 'HQ-NOC-PC');
  n.type('ssh -l admin 10.255.255.14', 'Cisco123', 'conf t'); eq(n.s.prompt, 'BR-DIST2(config)#');
  has(n.type('interface gi0/1', 'shutdown'), 'was lost'); eq(n.s.prompt, 'C:\\>');
  const c = priv(term(net, 'BR-DIST2')); c.type('conf t', 'interface gi0/1', 'no shutdown', 'end'); n.type('ssh -l admin 10.255.255.14', 'Cisco123'); eq(n.s.prompt, 'BR-DIST2#');
});
test('SSH from one device to another, and through a chain', () => {
  const net = buildTsLab(), n = term(net, 'HQ-NOC-PC');
  n.type('ssh -l admin 10.10.99.2', 'Cisco123'); eq(n.s.prompt, 'HQ-DIST1#');
  has(n.type('ssh -l admin 10.10.99.3'), ''); n.type('Cisco123'); eq(n.s.prompt, 'HQ-DIST2#'); n.type('exit'); eq(n.s.prompt, 'HQ-DIST1#');
});
test('a device without power says so, and starts again from its saved config', () => {
  const net = buildTsLab(), t = priv(term(net, 'HQ-CORE2')); t.type('conf t', 'interface fa0/1', 'shutdown', 'end');
  net.setPower('HQ-CORE2', false); has(t.type('show version'), 'no power'); net.setPower('HQ-CORE2', true);
  t.type(''); eq(t.s.prompt, 'HQ-CORE2>'); ok(net.S.d.get('HQ-CORE2').ports.get('FastEthernet0/1').up);
});
test('odd input never throws', () => {
  const net = buildTsLab(), t = priv(term(net, 'HQ-DIST2'));
  for (const x of ['?', '|', 'show |', 'show run |', 'show run | ', 'ping', 'ping ...', 'no', 'conf t', 'no', 'no no', 'interface', 'interface range', 'interface range fa0/1 -', 'interface vlan 99999', 'ip address', 'vlan', 'vlan 0', 'vlan 5000', 'no vlan 1', 'ip route 1.1.1.1', 'interface vlan 10', 'ip address 1.2.3.4 255.0.255.0', 'ip address 999.1.1.1 255.255.255.0', 'standby', 'standby 10 ip 1.1.1.1', '\u0000', 'é'.repeat(300), 'end', 'x'.repeat(5000), 'ssh -l', 'ssh -l a', 'traceroute 0.0.0.0', 'ping 255.255.255.255', 'show ip route 999.1.1.1']) t.type(x);
  eq(t.s.prompt, 'HQ-DIST2#');
});
test('every config command that changes something is either simulated, stored or refused', () => {
  for (const [m, l] of Object.entries(COMMANDS)) for (const c of l) ok(!c.g || ['stored', 'unsup'].includes(c.g), `${m}: ${c.p}`);
  ok(new Grammar([{ p: 'a {b|c} [d]' }]).match('a c d').cmd);
});
