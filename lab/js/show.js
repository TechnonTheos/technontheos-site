// Every "show" command. All output is worked out from the settled network.
// Handlers get x = {net, S, D, dev, c: compiled config, a: args, w: words} and return text.
import { n2ip, ip2n, ip6n, len2mask, shortIf, macDots, pad, lpad, clip, fmtVlans, stamp, upTime, cmpIf, parseVlans } from './util.js';
import { MODELS, portSpeed } from './models.js';
import { lookup, vMac, chProto, portNo } from './solve.js';
import { lookup6, net6 } from './v6.js';
import { macTable, ntpSource, service } from './packet.js';

const since = x => upTime(Date.now() - x.dev.rt.boot);
const physical = x => MODELS[x.dev.model].ports;
const table = (cols, rows) => [cols.map(([t, n]) => pad(t, n)).join('').trimEnd(), ...rows.map(r => r.map((v, i) => pad(v, cols[i][1])).join('').trimEnd())].join('\n');

function running(x, cfg = x.dev.cfg) {
  const body = cfg.render();
  const size = body.length + 120;
  return `Building configuration...\n\nCurrent configuration : ${size} bytes\n!\n${body}\n!\nend`;
}
function runIf(x) {
  const s = 'interface ' + x.a.if;
  if (!x.dev.cfg.sec.has(s)) return "% Invalid interface type and number";
  return `Building configuration...\n\nCurrent configuration : ${x.dev.cfg.body(s).join('\n').length + 60} bytes\n!\n${s}\n${x.dev.cfg.body(s).map(l => ' ' + l + '\n').join('')}end`;
}

// --- interfaces ---
function ifState(x, name) {
  const f = x.c.ifs.get(name), P = x.D.ports.get(name), I = x.D.l3.find(i => i.name === name), po = x.D.pos.get(name);
  if (f.shut || (name.includes('.') && x.c.ifs.get(name.split('.')[0])?.shut)) return ['administratively down', 'down'];
  if (P) return P.up ? ['up', P.member?.flag === 's' ? 'down (suspended)' : 'up'] : ['down', P.state === 'err-disabled' ? 'down (err-disabled)' : 'down'];
  if (po) return po.up ? ['up', 'up'] : ['down', 'down'];
  if (I) return I.up ? ['up', 'up'] : name.startsWith('Vlan') ? ['up', 'down'] : ['down', 'down'];
  return ['down', 'down'];
}
const allIfs = x => [...x.c.ifs.keys()].sort((a, b) => (x.D.kind === 'router' ? 0 : (a.startsWith('Vlan') ? 0 : 1) - (b.startsWith('Vlan') ? 0 : 1)) || cmpIf(a, b));
function ipBrief(x) {
  const rows = allIfs(x).map(n => {
    const f = x.c.ifs.get(n), [s, p] = ifState(x, n);
    return [n, f.ip !== null ? n2ip(f.ip) : 'unassigned', 'YES', f.ip !== null ? 'manual' : 'unset', s, p.split(' ')[0]];
  });
  return table([['Interface', Math.max(23, ...rows.map(r => r[0].length + 1))], ['IP-Address', 16], ['OK? ', 4], ['Method ', 7], ['Status', 22], ['Protocol', 8]], rows.map(r => [r[0], r[1], r[2] + ' ', r[3] + ' ', r[4], r[5]]));
}
function description(x) {
  return table([['Interface', 31], ['Status', 15], ['Protocol ', 9], ['Description', 0]], allIfs(x).map(n => {
    const [s, p] = ifState(x, n);
    return [shortIf(n), s === 'administratively down' ? 'admin down' : s, p.split(' ')[0], x.c.ifs.get(n).desc];
  }));
}
function status(x, only) {
  const rows = [];
  for (const n of [...physical(x), ...x.D.pos.keys()].sort(cmpIf)) {
    const f = x.c.ifs.get(n), P = x.D.ports.get(n), po = x.D.pos.get(n), L = x.D.l2.get(n);
    const st = po ? (po.up ? 'connected' : 'notconnect') : P.state === 'connected' && P.member?.flag === 's' ? 'suspended' : P.state;
    if ((only && st !== 'err-disabled') || (x.a.if && x.a.if !== n)) continue;
    const vlan = !f.l2 ? 'routed' : (L ? L.trunk : f.mode === 'trunk') ? 'trunk' : String(f.access);
    const up = po ? po.up : P.up, sp = po ? po.speed : P?.speed;
    rows.push([shortIf(n), clip(f.desc, 18), st, vlan, up ? 'a-full' : 'auto', up ? 'a-' + sp : 'auto', po ? '' : portSpeed(n) >= 1000 ? '10/100/1000BaseTX' : '10/100BaseTX', only ? x.dev.rt.err[n]?.cause : '']);
  }
  if (only) return rows.length ? table([['Port', 10], ['Name', 19], ['Status', 13], ['Reason', 0]], rows.map(r => [r[0], r[1], r[2], r[7]])) : '';
  return '\n' + ['Port      Name               Status       Vlan       Duplex  Speed Type', ...rows.map(r => `${pad(r[0], 10)}${pad(r[1], 19)}${pad(r[2], 13)}${pad(r[3], 10)}${lpad(r[4], 7)}${lpad(r[5], 7)} ${r[6]}`)].join('\n');
}
function oneIf(x, n) {
  const f = x.c.ifs.get(n);
  if (!f) return '% Invalid interface type and number';
  const [s, p] = ifState(x, n), P = x.D.ports.get(n), I = x.D.l3.find(i => i.name === n), po = x.D.pos.get(n);
  const mac = P ? x.net.portMac(x.dev, n) : x.dev.mac, sp = P?.speed || po?.speed || portSpeed(n);
  const out = [`${n} is ${s}, line protocol is ${p}${P?.up && x.D.kind !== 'router' && !p.includes('(') ? ' (connected)' : ''}`];
  if (n.startsWith('Loopback')) out.push('  Hardware is Loopback'); else out.push(`  Hardware is ${/^(Vlan|Port)/.test(n) ? 'EtherSVI' : 'Ethernet'}, address is ${macDots(mac)} (bia ${macDots(mac)})`);
  if (f.desc) out.push(`  Description: ${f.desc}`);
  if (f.ip !== null) out.push(`  Internet address is ${n2ip(f.ip)}/${f.len}`);
  out.push(`  MTU 1500 bytes, BW ${f.bw || (n.startsWith('Loop') ? 8000000 : sp * 1000)} Kbit/sec`);
  if (P) out.push(P.up ? `  Full-duplex, ${sp}Mb/s` : '  Auto-duplex, Auto-speed');
  if (po) out.push(`  Members in this channel: ${po.members.filter(m => m.flag === 'P').map(m => shortIf(m.port)).join(' ') || 'none'}`);
  const why = P && !P.up ? P.why : I && !I.up ? I.why : P?.member && P.member.why;
  if (why) out.push(`  [simulator] ${why}`);
  return out.join('\n');
}
function ipIf(x, n) {
  const f = x.c.ifs.get(n);
  if (!f) return '% Invalid interface type and number';
  const [s, p] = ifState(x, n), out = [`${n} is ${s}, line protocol is ${p}`];
  if (f.ip === null) return out[0] + '\n  Internet protocol processing disabled';
  out.push(`  Internet address is ${n2ip(f.ip)}/${f.len}`, '  Broadcast address is 255.255.255.255');
  out.push(f.helpers.length ? `  Helper address${f.helpers.length > 1 ? 'es are' : ' is'} ${f.helpers.map(n2ip).join(' ')}` : '  Helper address is not set');
  out.push(`  Outgoing access list is ${f.aclOut || 'not set'}`, `  Inbound  access list is ${f.aclIn || 'not set'}`);
  return out.join('\n');
}
function trunks(x) {
  const t = [...x.c.ifs.values()].filter(f => (!x.a.if || f.name === x.a.if) && f.l2 && (x.D.l2.get(f.name)?.trunk)).sort((a, b) => cmpIf(a.name, b.name));
  if (!t.length) return '';
  const row = (f, v) => `${pad(shortIf(f.name), 12)}${v}`;
  const L = f => x.D.l2.get(f.name), all = f => (f.allowed ? fmtVlans(f.allowed) || 'none' : '1-4094');
  const fwd = f => fmtVlans([...L(f).vlans].filter(v => x.D.stp.get(v).ports.get(f.name)?.fwd)) || 'none';
  return ['', 'Port        Mode             Encapsulation  Status        Native vlan', ...t.map(f => row(f, `${pad(f.mode === 'trunk' ? 'on' : f.mode.replace('dynamic ', ''), 17)}${pad('802.1q', 15)}${pad('trunking', 14)}${f.nativeVlan}`)),
    '', 'Port        Vlans allowed on trunk', ...t.map(f => row(f, all(f))),
    '', 'Port        Vlans allowed and active in management domain', ...t.map(f => row(f, fmtVlans(L(f).vlans) || 'none')),
    '', 'Port        Vlans in spanning tree forwarding state and not pruned', ...t.map(f => row(f, fwd(f)))].join('\n');
}
function switchportInfo(x, n) {
  const f = x.c.ifs.get(n);
  if (!f) return '% Invalid interface type and number';
  if (!f.l2) return `Name: ${shortIf(n)}\nSwitchport: Disabled`;
  const L = x.D.l2.get(n), vn = v => `${v} (${x.c.vlans.get(v) || 'Inactive'})`;
  return [`Name: ${shortIf(n)}`, 'Switchport: Enabled', `Administrative Mode: ${f.mode === 'access' ? 'static access' : f.mode}`, `Operational Mode: ${L ? (L.trunk ? 'trunk' : 'static access') : 'down'}`,
    `Administrative Trunking Encapsulation: ${f.encap || (x.D.kind === 'l2switch' ? 'dot1q' : 'negotiate')}`, `Negotiation of Trunking: ${f.noneg || f.mode === 'access' ? 'Off' : 'On'}`,
    `Access Mode VLAN: ${vn(f.access)}`, `Trunking Native Mode VLAN: ${vn(f.nativeVlan)}`, `Voice VLAN: ${f.voice ? vn(f.voice) : 'none'}`, `Trunking VLANs Enabled: ${f.allowed ? fmtVlans(f.allowed) || 'NONE' : 'ALL'}`].join('\n');
}

// --- VLANs, MAC table, spanning tree, channels ---
function vlanBrief(x, only) {
  const out = ['', 'VLAN Name                             Status    Ports', '---- -------------------------------- --------- -------------------------------'];
  const list = [...x.c.vlans].sort((a, b) => a[0] - b[0]).filter(([v]) => !only || only.has(v));
  if (only && !list.length) return `VLAN id ${fmtVlans(only)} not found in current VLAN database`;
  for (const [v, name] of list) {
    const ports = [...x.c.ifs.values()].filter(f => f.l2 && !f.ch && f.mode !== 'trunk' && !x.D.l2.get(f.name)?.trunk && f.access === v).map(f => shortIf(f.name)).sort((a, b) => 0);
    ports.sort((a, b) => a.slice(0, 2).localeCompare(b.slice(0, 2)) || +a.split('/').pop() - +b.split('/').pop());
    const rows = [];
    for (let i = 0; i < ports.length; i += 4) rows.push(ports.slice(i, i + 4).join(', '));
    out.push(`${pad(v, 5)}${pad(clip(name, 32), 33)}${pad('active', 10)}${rows[0] || ''}`, ...rows.slice(1).map(r => ' '.repeat(48) + r));
  }
  if (!only) for (const [v, n] of [[1002, 'fddi-default'], [1003, 'token-ring-default'], [1004, 'fddinet-default'], [1005, 'trnet-default']]) out.push(`${pad(v, 5)}${pad(n, 33)}act/unsup`);
  return out.join('\n');
}
function macs(x) {
  let rows = macTable(x.S, x.D).sort((a, b) => a.vlan - b.vlan || cmpIf(a.port, b.port));
  if (x.a.v) rows = rows.filter(r => r.vlan === +x.a.v);
  if (x.a.if) rows = rows.filter(r => r.port === x.a.if);
  if (x.a.m) rows = rows.filter(r => macDots(r.mac) === x.a.m);
  if (x.a.dynamic) rows = rows.filter(r => r.type === 'DYNAMIC');
  return ['          Mac Address Table', '-------------------------------------------', '', 'Vlan    Mac Address       Type        Ports', '----    -----------       --------    -----',
    ...rows.map(r => `${lpad(r.vlan, 4)}    ${macDots(r.mac)}    ${pad(r.type, 12)}${shortIf(r.port)}`), `Total Mac Addresses for this criterion: ${rows.length}`].join('\n');
}
const STS = { Desg: 'Desg', Root: 'Root', Altn: 'Altn', Back: 'Back' };
function stpVlan(x, v) {
  const N = x.D.stp.get(v);
  if (!N) return `Spanning tree instance(s) for vlan ${v} does not exist.`;
  const R = N.root, isRoot = R === N, rp = N.rp;
  const out = ['', `VLAN${String(v).padStart(4, '0')}`, `  Spanning tree enabled protocol ${x.c.stpMode === 'rapid-pvst' ? 'rstp' : 'ieee'}`,
    `  Root ID    Priority    ${R.bid[0]}`, `             Address     ${macDots(R.D.dev.mac)}`];
  if (isRoot) out.push('             This bridge is the root');
  else out.push(`             Cost        ${N.rc}`, `             Port        ${portNo(x.D, rp.port)} (${rp.port})`);
  out.push('             Hello Time   2 sec  Max Age 20 sec  Forward Delay 15 sec', '',
    `  Bridge ID  Priority    ${N.bid[0]}  (priority ${N.bid[0] - v} sys-id-ext ${v})`, `             Address     ${macDots(x.dev.mac)}`, '             Hello Time   2 sec  Max Age 20 sec  Forward Delay 15 sec', '',
    'Interface           Role Sts Cost      Prio.Nbr Type', '------------------- ---- --- --------- -------- --------------------------------');
  for (const e of [...N.ports.values()].sort((a, b) => cmpIf(a.port, b.port))) {
    const f = e.L.f, edge = !e.L.sw && (f.portfast || (x.c.pfDefault && !e.L.trunk));
    out.push(`${pad(shortIf(e.port), 20)}${STS[e.role]} ${e.fwd ? 'FWD' : e.inc ? 'BKN' : 'BLK'} ${pad(e.cost, 10)}${lpad(e.pid[0], 3)}.${pad(e.pid[1], 5)}P2p${edge ? ' Edge' : ''}${e.inc ? ' *PVID_Inc' : ''}`);
  }
  return out.join('\n');
}
const stpAll = x => [...x.D.stp.keys()].filter(v => x.D.stp.get(v).ports.size).sort((a, b) => a - b).map(v => stpVlan(x, v)).join('\n') || '\nNo spanning tree instance exists.';
function stpRoot(x) {
  const out = ['', '                                        Root    Hello Max Fwd', 'Vlan                   Root ID          Cost    Time  Age Dly  Root Port', '---------------- -------------------- --------- ----- --- ---  ------------'];
  for (const v of [...x.D.stp.keys()].filter(k => x.D.stp.get(k).ports.size).sort((a, b) => a - b)) {
    const N = x.D.stp.get(v);
    out.push(`VLAN${pad(String(v).padStart(4, '0'), 13)}${lpad(N.root.bid[0], 5)} ${macDots(N.root.D.dev.mac)} ${lpad(N.root === N ? 0 : N.rc, 9)}    2   20  15  ${N.rp ? shortIf(N.rp.port) : ''}`);
  }
  return out.join('\n');
}
function stpIf(x, n) {
  const rows = [...x.D.stp.values()].filter(N => N.ports.has(n)).sort((a, b) => a.v - b.v);
  if (!rows.length) return `no spanning tree info available for ${n}`;
  return ['', 'Vlan                Role Sts Cost      Prio.Nbr Type', '------------------- ---- --- --------- -------- --------------------------------', ...rows.map(N => {
    const e = N.ports.get(n);
    return `VLAN${pad(String(N.v).padStart(4, '0'), 16)}${STS[e.role]} ${e.fwd ? 'FWD' : e.inc ? 'BKN' : 'BLK'} ${pad(e.cost, 10)}${lpad(e.pid[0], 3)}.${pad(e.pid[1], 5)}P2p`;
  })].join('\n');
}
function stpBlocked(x) {
  const m = new Map();
  for (const N of x.D.stp.values()) for (const e of N.ports.values()) if (!e.fwd) m.set(N.v, [...(m.get(N.v) || []), shortIf(e.port)]);
  return ['', 'Name                 Blocked Interfaces List', '-------------------- ------------------------------------', ...[...m].sort((a, b) => a[0] - b[0]).map(([v, p]) => `VLAN${pad(String(v).padStart(4, '0'), 17)}${p.join(', ')}`), '', `Number of blocked ports (segments) in the system : ${[...m.values()].flat().length}`].join('\n');
}
function stpSummary(x) {
  const v = [...x.D.stp.values()].filter(N => N.ports.size), roots = v.filter(N => N.root === N).map(N => 'VLAN' + String(N.v).padStart(4, '0'));
  const b = v.reduce((s, N) => s + [...N.ports.values()].filter(e => !e.fwd).length, 0), f = v.reduce((s, N) => s + [...N.ports.values()].filter(e => e.fwd).length, 0);
  return [`Switch is in ${x.c.stpMode} mode`, `Root bridge for: ${roots.join(', ') || 'none'}`, `Portfast Default             is ${x.c.pfDefault ? 'enabled' : 'disabled'}`, `PortFast BPDU Guard Default  is ${x.c.bgDefault ? 'enabled' : 'disabled'}`, '', `${v.length} vlans: ${b} blocking, ${f} forwarding`].join('\n');
}
function ethSummary(x) {
  const pos = [...x.D.pos.values()].filter(p => !x.a.n || p.n === +x.a.n).sort((a, b) => a.n - b.n);
  const out = ['Flags:  D - down        P - bundled in port-channel', '        I - stand-alone s - suspended', '        H - Hot-standby (LACP only)', '        R - Layer3      S - Layer2', '        U - in use      f - failed to allocate aggregator', '',
    `Number of channel-groups in use: ${pos.length}`, `Number of aggregators:           ${pos.length}`, '', 'Group  Port-channel  Protocol    Ports', '------+-------------+-----------+-----------------------------------------------'];
  for (const p of pos) {
    const l2 = x.c.ifs.get(p.name)?.l2 !== false;
    out.push(`${pad(p.n, 7)}${pad(`Po${p.n}(${l2 ? 'S' : 'R'}${p.up ? 'U' : 'D'})`, 14)}${pad(chProto(p.mode), 12)}${p.members.map(m => pad(`${shortIf(m.port)}(${m.flag})`, 12)).join('').trimEnd()}`);
  }
  for (const p of pos) for (const m of p.members) if (m.why && m.flag !== 'D') out.push('', `[simulator] ${shortIf(m.port)}: ${m.why}`);
  return out.join('\n');
}
function ethDetail(x) {
  const pos = [...x.D.pos.values()];
  if (!pos.length) return '';
  return pos.map(p => `                Port-channels in the group:\n                ----------------------\n\nPort-channel: Po${p.n}\n------------\n\nPort state          = Port-channel ${p.up ? 'Ag-Inuse' : 'Ag-Not-Inuse'}\nProtocol            =   ${chProto(p.mode)}\n\nPorts in the Port-channel:\n\nPort     EC state\n------+------------------\n${p.members.filter(m => m.flag === 'P').map(m => `${pad(shortIf(m.port), 9)}${m.mode[0].toUpperCase() + m.mode.slice(1)}`).join('\n') || 'none'}`).join('\n');
}

// --- port security ---
const psState = (x, f) => (x.dev.rt.err[f.name]?.cause === 'psecure-violation' ? 'Secure-shutdown' : !f.ps.on ? 'Secure-down' : x.D.ports.get(f.name).up ? 'Secure-up' : 'Secure-down');
const psCount = (x, f) => f.ps.macs.length + f.ps.stickyMacs.length + (x.dev.rt.ps[f.name]?.dyn.length || 0);
const cap = s => s[0].toUpperCase() + s.slice(1);
function portSec(x) {
  const rows = [...x.c.ifs.values()].filter(f => f.ps.on).sort((a, b) => cmpIf(a.name, b.name));
  return ['Secure Port  MaxSecureAddr  CurrentAddr  SecurityViolation  Security Action', '                (Count)       (Count)          (Count)', '---------------------------------------------------------------------------',
    ...rows.map(f => `${lpad(shortIf(f.name), 11)}${lpad(f.ps.max, 13)}${lpad(psCount(x, f), 14)}${lpad(x.dev.rt.ps[f.name]?.viol || 0, 19)}${lpad(cap(f.ps.viol), 17)}`), '---------------------------------------------------------------------------',
    `Total Addresses in System (excluding one mac per port)     : ${rows.reduce((s, f) => s + Math.max(0, psCount(x, f) - 1), 0)}`].join('\n');
}
function portSecIf(x) {
  const f = x.c.ifs.get(x.a.if);
  if (!f || !x.D.ports.has(f.name)) return '% Invalid interface type and number';
  const rt = x.dev.rt.ps[f.name], l = (k, v) => `${pad(k, 27)}: ${v}`;
  return [l('Port Security', f.ps.on ? 'Enabled' : 'Disabled'), l('Port Status', psState(x, f)), l('Violation Mode', cap(f.ps.viol)), l('Aging Time', '0 mins'), l('Aging Type', 'Absolute'), l('SecureStatic Address Aging', 'Disabled'),
    l('Maximum MAC Addresses', f.ps.max), l('Total MAC Addresses', psCount(x, f)), l('Configured MAC Addresses', f.ps.macs.length), l('Sticky MAC Addresses', f.ps.stickyMacs.length),
    l('Last Source Address:Vlan', `${rt?.last ? macDots(rt.last) : '0000.0000.0000'}:${rt?.last ? f.access : 0}`), l('Security Violation Count', rt?.viol || 0)].join('\n');
}
function portSecAddr(x) {
  const out = ['               Secure Mac Address Table', '-----------------------------------------------------------------------------', 'Vlan    Mac Address       Type                          Ports   Remaining Age', '                                                                   (mins)', '----    -----------       ----                          -----   -------------'];
  let n = 0;
  for (const f of [...x.c.ifs.values()].sort((a, b) => cmpIf(a.name, b.name))) if (f.ps.on) {
    for (const [list, t] of [[f.ps.macs, 'SecureConfigured'], [f.ps.stickyMacs, 'SecureSticky'], [x.dev.rt.ps[f.name]?.dyn || [], 'SecureDynamic']]) for (const m of list) { n++; out.push(`${lpad(f.access, 4)}    ${macDots(m)}    ${pad(t, 30)}${pad(shortIf(f.name), 14)}-`); }
  }
  return [...out, '-----------------------------------------------------------------------------', `Total Addresses in System : ${n}`].join('\n');
}

// --- routing ---
const CODE = { C: 'C', L: 'L', S: 'S', O: 'O', 'O E2': 'O E2', 'O*E2': 'O*E2' };
function viaText(x, r) {
  const one = v => (r.proto === 'C' || r.proto === 'L' ? `is directly connected, ${v.if.name}` : r.proto === 'S' ? (v.via === null ? `is directly connected, ${v.if.name}` : `[${r.ad}/0] via ${n2ip(v.via)}`)
    : `[${r.ad}/${r.metric}] via ${n2ip(v.ip)}, ${since(x)}, ${v.if.name}`);
  return r.nhs.map(one).filter((t, i, a) => a.indexOf(t) === i);
}
const codeOf = r => (r.proto === 'S' && r.len === 0 ? 'S*' : CODE[r.proto]);
const CODES = `Codes: L - local, C - connected, S - static, O - OSPF, E2 - OSPF external type 2
       * - candidate default`;
function routes(x, filter) {
  if (!x.c.routing) return x.c.gw ? `Default gateway is ${n2ip(x.c.gw)}\n\nHost               Gateway           Last Use    Total Uses  Interface\nICMP redirect cache is empty` : 'Default gateway is not set\n\nICMP redirect cache is empty';
  const rib = x.D.rib.filter(r => !filter || filter(r)), d = x.D.rib.find(r => r.len === 0);
  const out = [CODES, '', d ? `Gateway of last resort is ${n2ip(d.nhs[0].via ?? d.nhs[0].ip ?? 0)} to network 0.0.0.0` : 'Gateway of last resort is not set', ''];
  const major = n => { const a = n >>> 24, l = a < 128 ? 8 : a < 192 ? 16 : 24; return { net: (n & len2mask(l)) >>> 0, l }; };
  const row = (r, ind) => {
    const v = viaText(x, r), head = `${pad(codeOf(r), 6)}${ind}${n2ip(r.net)}/${r.len} `;
    out.push(head + v[0], ...v.slice(1).map(t => ' '.repeat(head.length) + t));
  };
  if (rib.some(r => r.len === 0)) row(rib.find(r => r.len === 0), '');
  const groups = new Map();
  for (const r of rib) if (r.len > 0) { const m = major(r.net), k = m.net + '/' + m.l; if (!groups.has(k)) groups.set(k, { m, list: [] }); groups.get(k).list.push(r); }
  for (const { m, list } of [...groups.values()].sort((a, b) => a.m.net - b.m.net)) {
    const masks = new Set(list.map(r => r.len));
    out.push(`      ${n2ip(m.net)}/${masks.size > 1 ? m.l : [...masks][0]} is ${masks.size > 1 ? 'variably ' : ''}subnetted, ${list.length} subnets${masks.size > 1 ? `, ${masks.size} masks` : ''}`);
    for (const r of list.sort((a, b) => a.net - b.net || a.len - b.len)) row(r, '   ');
  }
  return out.join('\n');
}
function oneRoute(x) {
  const ip = ip2n(x.a.ip), r = x.a.ip === '0.0.0.0' ? x.D.rib.find(q => q.len === 0) : x.D.rib.find(q => q.net === ip && q.len > 0 && q.len < 32) || lookup(x.D.rib.filter(q => q.len > 0), ip);
  if (!r) return x.a.ip === '0.0.0.0' ? '% Network not in table' : '% Subnet not in table';
  const how = r.proto[0] === 'O' ? `"ospf ${x.D.ospf.pid}", distance 110, metric ${r.metric}${r.proto === 'O' ? ', type intra area' : `${r.len === 0 ? ', candidate default path' : ''}, type extern 2, forward metric ${r.fwd}`}` : r.proto === 'S' ? `"static", distance ${r.ad}, metric 0` : '"connected", distance 0, metric 0 (connected, via interface)';
  const d = r.nhs.map((v, i) => (v.ip === null ? `  ${i ? ' ' : '*'} directly connected, via ${v.if.name}` : `  ${i ? ' ' : '*'} ${n2ip(v.ip)}${r.proto[0] === 'O' ? `, ${since(x)} ago` : ''}, via ${v.if.name}`) + `\n      Route metric is ${r.metric}, traffic share count is 1`);
  return `Routing entry for ${n2ip(r.net)}/${r.len}${r.len === 0 ? ', supernet' : ''}\n  Known via ${how}\n  Routing Descriptor Blocks:\n${d.join('\n')}`;
}

function routeSummary(x) {
  const n = f => x.D.rib.filter(f).length;
  return `IP routing table name is default (0x0)\nRoute Source    Networks\n${[['connected', r => r.proto === 'C' || r.proto === 'L'], ['static', r => r.proto === 'S'], [`ospf ${x.D.ospf?.pid || ''}`, r => r.proto[0] === 'O']].map(([k, f]) => `${pad(k, 16)}${n(f)}`).join('\n')}\nTotal           ${x.D.rib.length}`;
}

// --- OSPF ---
const noOspf = x => (!x.D.ospf ? '%OSPF: No router process is configured' : x.D.ospf.rid === null ? '%OSPF: Router process is not running, no router ID can be found' : null);
const dead = X => upTime((X.dead - 1 - (Math.floor(Date.now() / 1000) % Math.max(1, X.hello))) * 1000);
function ospfNbr(x) {
  if (noOspf(x)) return '';
  const rows = x.D.ospf.ifs.filter(o => !x.a.if || o.I.name === x.a.if).flatMap(o => o.nbrs.map(n => [n2ip(n.X.D.ospf.rid), lpad(n.X.prio, 3), `${n.state}/${n.role === '-' ? '  -' : n.role}`, dead(n.X), n2ip(n.X.I.ip), o.I.name]));
  if (!rows.length) return '';
  return '\n' + table([['Neighbor ID', 16], ['Pri', 6], ['State', 16], ['Dead Time', 12], ['Address', 16], ['Interface', 0]], rows);
}
function ospfNbrDetail(x) {
  if (noOspf(x)) return '';
  return x.D.ospf.ifs.flatMap(o => o.nbrs.map(n => ` Neighbor ${n2ip(n.X.D.ospf.rid)}, interface address ${n2ip(n.X.I.ip)}\n    In the area ${o.area} via interface ${o.I.name}\n    Neighbor priority is ${n.X.prio}, State is ${n.state}\n    DR is ${o.dr ? n2ip(o.dr.I.ip) : '0.0.0.0'} BDR is ${o.bdr ? n2ip(o.bdr.I.ip) : '0.0.0.0'}\n    Dead timer due in ${dead(n.X)}\n    Neighbor is up for ${since(x)}`)).join('\n');
}
const NET = { p2p: 'POINT_TO_POINT', broadcast: 'BROADCAST', loop: 'LOOPBACK' };
const ST = { P2P: 'POINT_TO_POINT', LOOP: 'LOOPBACK' };
function ospfIf(x) {
  if (noOspf(x)) return noOspf(x);
  const l = x.D.ospf.ifs.filter(o => !x.a.if || o.I.name === x.a.if);
  if (!l.length) return x.a.if ? `%OSPF: OSPF not enabled on ${x.a.if}` : '';
  return l.map(o => {
    const out = [`${o.I.name} is ${o.I.up ? 'up' : 'down'}, line protocol is ${o.I.up ? 'up' : 'down'}`, `  Internet Address ${n2ip(o.I.ip)}/${o.I.len}, Area ${o.area}`,
      `  Process ID ${x.D.ospf.pid}, Router ID ${n2ip(x.D.ospf.rid)}, Network Type ${NET[o.type]}, Cost: ${o.cost}`];
    if (o.type === 'loop') { out.push('  Loopback interface is treated as a stub Host'); return out.join('\n'); }
    out.push(`  Transmit Delay is 1 sec, State ${ST[o.state] || o.state}${o.type === 'broadcast' ? `, Priority ${o.prio}` : ''}`);
    if (o.type === 'broadcast') {
      out.push(o.dr ? `  Designated Router (ID) ${n2ip(o.dr.D.ospf.rid)}, Interface address ${n2ip(o.dr.I.ip)}` : '  No designated router on this network');
      out.push(o.bdr ? `  Backup Designated router (ID) ${n2ip(o.bdr.D.ospf.rid)}, Interface address ${n2ip(o.bdr.I.ip)}` : '  No backup designated router on this network');
    }
    out.push(`  Timer intervals configured, Hello ${o.hello}, Dead ${o.dead}, Wait ${o.dead}, Retransmit 5`);
    if (o.passive) { out.push('    No Hellos (Passive interface)'); return out.join('\n'); }
    const full = o.nbrs.filter(n => n.state === 'FULL');
    out.push(`    Hello due in 00:00:0${Math.min(9, o.hello - 1)}`, `  Neighbor Count is ${o.nbrs.length}, Adjacent neighbor count is ${full.length}`);
    for (const n of full) out.push(`    Adjacent with neighbor ${n2ip(n.X.D.ospf.rid)}${n.role === 'DR' ? '  (Designated Router)' : n.role === 'BDR' ? '  (Backup Designated Router)' : ''}`);
    return out.join('\n');
  }).join('\n');
}
function ospfIfBrief(x) {
  if (noOspf(x)) return noOspf(x);
  return table([['Interface', 13], ['PID', 6], ['Area', 16], ['IP Address/Mask', 19], ['Cost', 6], ['State', 8], ['Nbrs F/C', 0]], x.D.ospf.ifs.map(o => [shortIf(o.I.name), x.D.ospf.pid, o.area, `${n2ip(o.I.ip)}/${o.I.len}`, o.cost, { DROTHER: 'DROTH' }[o.state] || o.state, `${o.nbrs.filter(n => n.state === 'FULL').length}/${o.nbrs.length}`]));
}
function ospfInfo(x) {
  if (noOspf(x)) return noOspf(x);
  const o = x.D.ospf, areas = new Set(o.ifs.map(i => i.area));
  return [` Routing Process "ospf ${o.pid}" with ID ${n2ip(o.rid)}`, ...(o.asbr ? [' It is an autonomous system boundary router'] : []), ` Reference bandwidth unit is ${x.c.ospf.ref} mbps`, ` Number of areas in this router is ${areas.size}`,
    ...[...areas].map(a => `    Area ${a === 0 ? 'BACKBONE(0)' : a}\n        Number of interfaces in this area is ${o.ifs.filter(i => i.area === a).length}`)].join('\n');
}
function ospfDb(x) {
  if (noOspf(x)) return noOspf(x);
  const seen = new Set([x.D]), q = [x.D], head = 'Link ID         ADV Router      Link count';
  while (q.length) for (const o of q.shift().ospf.ifs) for (const n of o.nbrs) if (n.state === 'FULL' && !seen.has(n.X.D)) { seen.add(n.X.D); q.push(n.X.D); }
  const rs = [...seen].sort((a, b) => a.ospf.rid - b.ospf.rid), nets = x.S.ospfNets.filter(N => N.members.some(m => seen.has(m.D)));
  const ext = rs.filter(D => D.ospf.asbr);
  return [`\n            OSPF Router with ID (${n2ip(x.D.ospf.rid)}) (Process ID ${x.D.ospf.pid})`, '\n                Router Link States (Area 0)\n', head, ...rs.map(D => `${pad(n2ip(D.ospf.rid), 16)}${pad(n2ip(D.ospf.rid), 16)}${D.ospf.ifs.filter(i => i.I.up).length}`),
    ...(nets.length ? ['\n                Net Link States (Area 0)\n', 'Link ID         ADV Router', ...nets.map(N => { const dr = N.members.find(m => m.state === 'DR'); return `${pad(n2ip(dr.I.ip), 16)}${n2ip(dr.D.ospf.rid)}`; })] : []),
    ...(ext.length ? ['\n                Type-5 AS External Link States\n', 'Link ID         ADV Router', ...ext.map(D => `${pad(D.c.ospf.dflt ? '0.0.0.0' : 'redistributed', 16)}${n2ip(D.ospf.rid)}`)] : [])].join('\n');
}
function protocols(x) {
  if (noOspf(x)) return '*** IP Routing is NSF aware ***';
  const o = x.c.ospf;
  return [`Routing Protocol is "ospf ${o.pid}"`, `  Router ID ${n2ip(x.D.ospf.rid)}`, ...(x.D.ospf.asbr ? ['  It is an autonomous system boundary router'] : []), `  Maximum path: ${o.paths}`, '  Routing for Networks:', ...o.nets.map(n => `    ${n2ip(n.n)} ${n2ip(n.w)} area ${n.area}`),
    ...(o.passive.size || o.passiveDef ? ['  Passive Interface(s):', ...x.D.ospf.ifs.filter(i => i.passive).map(i => `    ${i.I.name}`)] : []), '  Distance: (default is 110)'].join('\n');
}

// --- HSRP ---
function standbyBrief(x) {
  const head = ['                     P indicates configured to preempt.', '                     |', 'Interface   Grp  Pri P State   Active          Standby         Virtual IP'];
  return [...head, ...x.D.hsrp.map(h => {
    const a = h.state === 'Active' ? 'local' : h.active ? n2ip(h.active.I.ip) : 'unknown', s = h.state === 'Standby' ? 'local' : h.standby ? n2ip(h.standby.I.ip) : 'unknown';
    return `${pad(h.I.name.replace('Vlan', 'Vl').replace(/^(Fa|Gi)\w+?net/, '$1'), 12)}${pad(h.g.g, 5)}${lpad(h.g.prio, 3)} ${h.g.preempt ? 'P' : ' '} ${pad(h.state, 8)}${pad(a, 16)}${pad(s, 16)}${h.g.vip ? n2ip(h.g.vip) : h.vip ? n2ip(h.vip) : 'unknown'}`;
  })].join('\n');
}
function standby(x) {
  return x.D.hsrp.filter(h => !x.a.if || h.I.name === x.a.if).map(h => [`${h.I.name} - Group ${h.g.g}${h.v === 2 ? ' (version 2)' : ''}`, `  State is ${h.state}`, `  Virtual IP address is ${h.vip ? n2ip(h.vip) : 'unknown'}${h.diff ? ` (the active router uses ${n2ip(h.diff)})` : ''}`,
    `  Active virtual MAC address is ${macDots(vMac(h.v, h.g.g))}`, '  Hello time 3 sec, hold time 10 sec', `  Preemption ${h.g.preempt ? 'enabled' : 'disabled'}`,
    `  Active router is ${h.state === 'Active' ? 'local' : h.active ? `${n2ip(h.active.I.ip)}, priority ${h.active.g.prio}` : 'unknown'}`, `  Standby router is ${h.state === 'Standby' ? 'local' : h.standby ? `${n2ip(h.standby.I.ip)}, priority ${h.standby.g.prio}` : 'unknown'}`, `  Priority ${h.g.prio} (configured ${h.g.prio})`].join('\n')).join('\n');
}

// --- access lists, NAT, DHCP ---
function acls(x) {
  const l = [...x.c.acls.values()].filter(a => !x.a.l || a.name === x.a.l);
  return l.map(a => `${a.ext ? 'Extended' : 'Standard'} IP access list ${a.name}\n` + a.aces.map(e => {
    const n = x.dev.rt.acl[a.name]?.[e.seq], t = a.ext ? e.text : e.text.replace(/^(permit|deny) (\S+) (\d\S+)$/, '$1 $2, wildcard bits $3');
    return `    ${e.seq} ${t}${n ? ` (${n} match${n > 1 ? 'es' : ''})` : ''}`;
  }).join('\n')).join('\n');
}
function natTable(x) {
  const ip = (a, p) => (p === undefined || p === null ? n2ip(a) : `${n2ip(a)}:${p}`);
  const rows = [...x.dev.rt.nat.map(t => [t.proto, ip(t.ig, t.gp), ip(t.il, t.lp), ip(t.og, t.op), ip(t.og, t.op)]), ...x.c.natStatic.map(t => [t.proto || '---', ip(t.ig, t.proto ? t.gp : null), ip(t.il, t.proto ? t.lp : null), '---', '---'])];
  return rows.length ? table([['Pro', 5], ['Inside global', 22], ['Inside local', 22], ['Outside local', 22], ['Outside global', 0]], rows) : '';
}
function natStats(x) {
  const f = k => [...x.c.ifs.values()].filter(i => i.nat === k).map(i => i.name).join(', ') || 'none';
  return [`Total active translations: ${x.dev.rt.nat.length + x.c.natStatic.length} (${x.c.natStatic.length} static, ${x.dev.rt.nat.length} dynamic; ${x.dev.rt.nat.length} extended)`, 'Outside interfaces:', '  ' + f('outside'), 'Inside interfaces:', '  ' + f('inside'), 'Dynamic mappings:', ...x.c.natList.map(n => `-- Inside Source\naccess-list ${n.acl} interface ${n.if} refcount ${x.dev.rt.nat.length}`)].join('\n');
}
function dhcpBinding(x) {
  const rows = Object.entries(x.dev.rt.leases).sort((a, b) => a[1].ip - b[1].ip).filter(([, l]) => !x.a.b || n2ip(l.ip) === x.a.b);
  return ['Bindings from all pools not associated with VRF:', 'IP address          Client-ID/              Lease expiration        Type', '                    Hardware address', ...rows.map(([m, l]) => `${pad(n2ip(l.ip), 20)}${pad('01' + m.slice(0, 2) + '.' + m.slice(2, 6) + '.' + m.slice(6, 10) + '.' + m.slice(10), 24)}${pad(stamp(l.t + 864e5, false), 24)}Automatic`)].join('\n');
}
function dhcpPool(x) {
  return x.c.pools.filter(p => !x.a.n || p.name === x.a.n).map(p => {
    const used = Object.values(x.dev.rt.leases).filter(l => l.pool === p.name).length;
    if (p.net === null) return `Pool ${p.name} :\n No network is set`;
    const total = ((~p.mask) >>> 0) - 1, ex = x.c.excluded.reduce((s, [a, b]) => s + (((a ^ p.net) & p.mask) === 0 ? b - a + 1 : 0), 0);
    return `Pool ${p.name} :\n Total addresses                : ${total}\n Leased addresses               : ${used}\n Excluded addresses             : ${ex}\n Subnet                         : ${n2ip(p.net)} ${n2ip(p.mask)}`;
  }).join('\n\n');
}
function snooping(x) {
  const rows = [...x.c.ifs.values()].filter(f => f.trust).sort((a, b) => cmpIf(a.name, b.name));
  return [`Switch DHCP snooping is ${x.c.snoop ? 'enabled' : 'disabled'}`, 'DHCP snooping is configured on following VLANs:', fmtVlans(x.c.snoopVlans) || 'none', 'DHCP snooping is operational on following VLANs:', x.c.snoop ? fmtVlans([...x.c.snoopVlans].filter(v => x.c.vlans.has(v))) || 'none' : 'none',
    `Insertion of option 82 is ${x.c.opt82 ? 'enabled' : 'disabled'}`, 'DHCP snooping trust/rate is configured on the following Interfaces:', '', 'Interface                  Trusted    Allow option    Rate limit (pps)', '-----------------------    -------    ------------    ----------------', ...rows.map(f => `${pad(f.name, 27)}${pad('yes', 11)}${pad('yes', 16)}unlimited`)].join('\n');
}
function snoopBind(x) {
  const rows = Object.entries(x.dev.rt.snoop).sort((a, b) => a[1].vlan - b[1].vlan || a[1].ip - b[1].ip);
  return ['MacAddress          IpAddress        Lease(sec)  Type           VLAN  Interface', '------------------  ---------------  ----------  -------------  ----  --------------------', ...rows.map(([m, b]) => `${pad(m.toUpperCase().match(/../g).join(':'), 20)}${pad(n2ip(b.ip), 17)}${pad(Math.max(0, 86400 - Math.floor((Date.now() - b.t) / 1000)), 12)}${pad('dhcp-snooping', 15)}${pad(b.vlan, 6)}${b.port}`), `Total number of bindings: ${rows.length}`].join('\n');
}

// --- neighbours, ARP, system ---
function cdpRows(x) {
  if (!x.c.cdp) return null;
  const rows = [];
  for (const P of x.D.ports.values()) {
    if (!P.up || (x.a.if && x.a.if !== P.name)) continue;
    const E = x.S.d.get(P.far.id);
    if (!E.c || !E.c.cdp || x.c.ifs.get(P.name).noCdp || E.c.ifs.get(P.far.port).noCdp) continue;
    rows.push({ P, E });
  }
  return rows;
}
const capLetter = k => (k === 'router' ? 'R S I' : k === 'l3switch' ? 'R S I' : 'S I');
function cdp(x) {
  const r = cdpRows(x);
  if (!r) return '% CDP is not enabled';
  return ['Capability Codes: R - Router, S - Switch, I - IGMP', '', 'Device ID        Local Intrfce     Holdtme    Capability  Platform  Port ID', ...r.map(({ P, E }) => `${pad(E.dev.name, 17)}${pad(shortIf(P.name).replace(/(\D+)/, '$1 '), 18)}${pad(140 + (E.dev.name.length % 30), 11)}${pad(capLetter(E.kind), 12)}${pad(E.dev.model.slice(0, 9), 10)}${shortIf(P.far.port).replace(/(\D+)/, '$1 ')}`), '', `Total cdp entries displayed : ${r.length}`].join('\n');
}
function cdpDetail(x) {
  const r = cdpRows(x);
  if (!r) return '% CDP is not enabled';
  return r.map(({ P, E }) => {
    const I = E.l3.find(i => i.name === P.far.port && i.ip) || E.l3.find(i => i.ip !== null && i.up);
    const f = E.c.ifs.get(P.far.port);
    return `-------------------------\nDevice ID: ${E.dev.name}\nEntry address(es):\n${I ? `  IP address: ${n2ip(I.ip)}\n` : ''}Platform: ${E.dev.model},  Capabilities: ${E.kind === 'router' ? 'Router' : E.kind === 'l3switch' ? 'Router Switch' : 'Switch'}\nInterface: ${P.name},  Port ID (outgoing port): ${P.far.port}\nHoldtime : 150 sec${f.l2 ? `\nNative VLAN: ${f.nativeVlan}` : ''}`;
  }).join('\n');
}
function arpTable(x) {
  const own = x.D.l3.filter(I => I.up && I.ip !== null && I.kind !== 'loop').map(I => [n2ip(I.ip), '-', I.mac, I.name]);
  const t = Object.entries(x.dev.rt.arp).filter(([, v]) => x.D.l3.some(I => I.name === v.if && I.up)).map(([ip, v]) => [ip, String(Math.floor((Date.now() - v.t) / 60000)), v.mac, v.if]);
  const peers = (x.D.ospf?.ifs || []).flatMap(o => o.nbrs.map(n => [n2ip(n.X.I.ip), '0', n.X.I.mac, o.I.name]));
  const seen = new Set(), rows = [...own, ...t, ...peers].filter(r => !seen.has(r[0]) && seen.add(r[0]) && (!x.a.a || r[0] === x.a.a)).sort((a, b) => ip2n(a[0]) - ip2n(b[0]));
  return table([['Protocol', 10], ['Address', 17], ['Age (min)', 11], ['Hardware Addr', 17], ['Type', 7], ['Interface', 0]], rows.map(r => ['Internet', r[0], lpad(r[1], 6), macDots(r[2]), 'ARPA', r[3]]));
}
// --- time, subinterface VLANs, IPv6 ---
function ntpStatus(x) {
  const a = x.c.ntp.length ? ntpSource(x.S, x.D) : null;
  return a !== null ? `Clock is synchronized, stratum 2, reference is ${n2ip(a)}` : `Clock is unsynchronized, stratum 16, no reference clock${x.c.ntp.length ? '' : '\n[simulator] No NTP server is set on this device.'}`;
}
function ntpAssoc(x) {
  const src = ntpSource(x.S, x.D);
  return ['  address         ref clock       st   when   poll reach', ...x.c.ntp.map(a => `${a === src ? '*' : ' '}~${pad(n2ip(a), 15)} ${pad(a === src ? '127.127.1.1' : '.INIT.', 15)} ${lpad(a === src ? 1 : 16, 2)}   ${a === src ? '  12     64   377' : '   -     64     0'}`), ' * sys.peer, # selected, + candidate, - outlyer, x falseticker, ~ configured'].join('\n');
}
function subVlans(x) {
  const l = [...x.c.ifs.values()].filter(f => f.tag).sort((a, b) => a.tag - b.tag);
  return l.map(f => `Virtual LAN ID:  ${f.tag} (IEEE 802.1Q Encapsulation)${f.native ? '\n\n  This is configured as native Vlan for the following interface(s) :\n' + f.name.split('.')[0] : ''}\n\n   vLAN Trunk Interface:   ${f.name}\n\n   Protocols Configured:   Address:\n           IP              ${f.ip !== null ? n2ip(f.ip) : 'unassigned'}`).join('\n\n');
}
const v6Ifs = x => x.D.l3.filter(I => I.ll !== null && (!x.a.if || I.name === x.a.if));
function v6If(x) {
  if (x.a.if && !x.c.ifs.has(x.a.if)) return '% Invalid interface type and number';
  return v6Ifs(x).map(I => { const [s, p] = ifState(x, I.name); return [`${I.name} is ${s}, line protocol is ${p}`, `  IPv6 is enabled, link-local address is ${n2ip(I.ll)}`, I.v6.length ? '  Global unicast address(es):' : '  No global unicast address is configured', ...I.v6.map(a => `    ${n2ip(a.ip)}, subnet is ${n2ip(net6(a.ip, a.len))}/${a.len}`),
    ...(x.c.v6routing && I.v6.some(a => a.len === 64) && !I.name.startsWith('Loop') ? ['  ND router advertisements are sent every 200 seconds', '  Hosts use stateless autoconfig for addresses.'] : [])].join('\n'); }).join('\n');
}
const v6Brief = x => allIfs(x).map(n => { const I = x.D.l3.find(i => i.name === n), [s, p] = ifState(x, n); return `${pad(n, 23)}[${s}/${p.split(' ')[0]}]\n${I?.ll ? [I.ll, ...I.v6.map(a => a.ip)].map(a => '    ' + n2ip(a)).join('\n') : '    unassigned'}`; }).join('\n');
function v6Routes(x) {
  const all = x.D.rib6, kind = x.a.static ? r => r.proto === 'S' : x.a.connected ? r => r.proto === 'C' : null;
  const one = x.a.a ? lookup6(all, ip6n(x.a.a)) : x.a.q ? all.find(r => `${n2ip(r.net)}/${r.len}` === x.a.q) : null, asked = x.a.a || x.a.q, rib = asked ? (one ? [one] : []) : kind ? all.filter(kind) : all;
  if (asked && !one) return '% Route not found';
  const multi = !asked && !kind && all.length ? ['L   FF00::/8 [0/0]\n     via Null0, receive'] : [];
  return [`IPv6 Routing Table - default - ${all.length + (all.length ? 1 : 0)} entries`, 'Codes: C - Connected, L - Local, S - Static', ...[...rib].sort((a, b) => (a.net < b.net ? -1 : a.net > b.net ? 1 : a.len - b.len)).map(r => `${pad(r.proto, 4)}${n2ip(r.net)}/${r.len} [${r.ad}/0]\n${r.nhs.map(h => (r.proto === 'S' ? (h.via ? `     via ${n2ip(h.via)}` : `     via ${h.if.name}, directly connected`) : `     via ${h.if.name}, ${r.proto === 'L' ? 'receive' : 'directly connected'}`)).join('\n')}`), ...multi].join('\n');
}
const v6Nbrs = x => table([['IPv6 Address', 42], ['Age', 4], ['Link-layer Addr', 16], ['State', 6], ['Interface', 0]], Object.entries(x.dev.rt.nd).map(([a, v]) => [a, '0', macDots(v.mac), 'REACH', shortIf(v.if)]));
function version(x) {
  const m = MODELS[x.dev.model], n = t => m.ports.filter(p => p.startsWith(t)).length;
  return `TS Lab simulator, IOS-style command line. This is not Cisco software.\nModel simulated: ${m.label}\n\n${x.dev.name} uptime is ${since(x)}\nSystem returned to ROM by power-on\n\n${n('Fast') ? `${n('Fast')} FastEthernet interfaces\n` : ''}${n('Gig') ? `${n('Gig')} Gigabit Ethernet interfaces\n` : ''}Base ethernet MAC Address       : ${macDots(x.dev.mac)}\nConfiguration register is 0x2102`;
}
export function logLine(l) { return `*${stamp(l.t)}: ${l.text}`; }
const logging = x => `Syslog logging: enabled\n    Console logging: level debugging\n    Buffer logging:  level debugging, ${x.dev.rt.log.length} messages logged\n${x.c.syslog.map(a => `    Trap logging: level informational\n        Logging to ${n2ip(a)} (udp port 514)${service(x.S, x.D, a, 'syslog').ok ? '' : ', the server is not answering'}\n`).join('')}\nLog Buffer (4096 bytes):\n\n${x.dev.rt.log.map(logLine).join('\n')}`;
function poe(x) {
  const m = MODELS[x.dev.model].poe;
  if (!m) return '% This model has no Power over Ethernet ports.';
  let used = 0;
  const rows = physical(x).slice(0, m.ports).map(p => { const g = x.S.poe.get(x.dev.id + '|' + p); if (g) used += g.watts; return `${pad(shortIf(p), 10)}${pad(x.c.ifs.get(p).poe ? 'auto' : 'off', 7)}${pad(g ? 'on' : 'off', 11)}${pad(g ? g.watts.toFixed(1) : '0.0', 8)}${pad(g ? clip(g.dev.model, 19) : 'n/a', 20)}${m.std}`; });
  return `Available:${m.budget.toFixed(1)}(w)  Used:${used.toFixed(1)}(w)  Remaining:${(m.budget - used).toFixed(1)}(w)\n\nInterface Admin  Oper       Power   Device              Max\n                            (Watts)\n--------- ------ ---------- ------- ------------------- ----\n${rows.join('\n')}`;
}
const SIMNOTE = what => () => `% ${what} isn't simulated here, so there is nothing to show.`;

export const SHOW = [
  { p: 'show running-config', h: x => running(x) }, { p: 'show running-config interface <if:if>', h: runIf },
  { p: 'show startup-config', h: x => (x.dev.startup ? `Using ${x.dev.startup.render().length} bytes\n!\n${x.dev.startup.render()}\n!\nend` : 'startup-config is not present') },
  { p: 'show version', h: version }, { p: 'show logging', h: logging }, { p: 'show clock', h: x => `${x.c.ntp.length && ntpSource(x.S, x.D) !== null ? '' : '*'}${stamp(Date.now())}` },
  { p: 'show ntp status', h: ntpStatus }, { p: 'show ntp associations', h: ntpAssoc }, { p: 'show vlans', c: 'R', h: subVlans },
  { p: 'show ipv6 interface [<if:if>]', c: 'RM', h: v6If }, { p: 'show ipv6 interface brief', c: 'RM', h: v6Brief }, { p: 'show ipv6 route [<a:ip6>]', c: 'RM', h: v6Routes }, { p: 'show ipv6 route <q:ip6p>', c: 'RM', h: v6Routes }, { p: 'show ipv6 route {static|connected}', c: 'RM', h: v6Routes }, { p: 'show ipv6 neighbors', c: 'RM', h: v6Nbrs },
  { p: 'show privilege', h: x => `Current privilege level is ${x.priv}` }, { p: 'show history', h: x => x.history.join('\n') },
  { p: 'show users', h: () => '    Line       User       Host(s)              Idle       Location\n*   0 con 0               idle                 00:00:00' },
  { p: 'show interfaces', h: x => allIfs(x).map(n => oneIf(x, n)).join('\n') }, { p: 'show interfaces <if:if>', h: x => oneIf(x, x.a.if) },
  { p: 'show interfaces description', h: description }, { p: 'show interfaces status', c: 'S', h: x => status(x) }, { p: 'show interfaces status err-disabled', c: 'S', h: x => status(x, true) },
  { p: 'show interfaces trunk', c: 'S', h: trunks }, { p: 'show interfaces <if:if> trunk', c: 'S', h: trunks }, { p: 'show interfaces <if:if> status', c: 'S', h: x => status(x) }, { p: 'show interfaces switchport', c: 'S', h: x => physical(x).map(p => switchportInfo(x, p)).join('\n\n') }, { p: 'show interfaces <if:if> switchport', c: 'S', h: x => switchportInfo(x, x.a.if) },
  { p: 'show ip interface brief', h: ipBrief }, { p: 'show ip interface', h: x => allIfs(x).map(n => ipIf(x, n)).join('\n') }, { p: 'show ip interface <if:if>', h: x => ipIf(x, x.a.if) },
  { p: 'show vlan [brief]', c: 'S', h: x => vlanBrief(x) }, { p: 'show vlan id <v:vlans>', c: 'S', h: x => vlanBrief(x, parseVlans(x.a.v)) },
  { p: 'show mac address-table [dynamic] [{vlan <v:1-4094>|interface <if:if>|address <m:mac>}]', c: 'S', h: macs },
  { p: 'show spanning-tree', c: 'S', h: stpAll }, { p: 'show spanning-tree vlan <v:vlans>', c: 'S', h: x => [...parseVlans(x.a.v)].slice(0, 50).map(v => stpVlan(x, v)).join('\n') },
  { p: 'show spanning-tree root', c: 'S', h: stpRoot }, { p: 'show spanning-tree summary', c: 'S', h: stpSummary }, { p: 'show spanning-tree blockedports', c: 'S', h: stpBlocked }, { p: 'show spanning-tree interface <if:if>', c: 'S', h: x => stpIf(x, x.a.if) },
  { p: 'show etherchannel [<n:1-48>] summary', c: 'S', h: ethSummary }, { p: 'show etherchannel [port-channel]', c: 'S', h: ethDetail },
  { p: 'show port-security', c: 'S', h: portSec }, { p: 'show port-security interface <if:if>', c: 'S', h: portSecIf }, { p: 'show port-security address', c: 'S', h: portSecAddr },
  { p: 'show vtp status', c: 'S', h: x => `VTP Operating Mode                : ${cap(x.dev.cfg.get('', 'vtp mode') || 'server')}\nNumber of existing VLANs          : ${x.c.vlans.size + 4}\n[simulator] VLANs are never copied between switches here, whatever the VTP mode.` },
  { p: 'show power inline', c: 'M', h: poe },
  { p: 'show ip route', h: x => routes(x) }, { p: 'show ip route <ip:ip>', h: oneRoute }, { p: 'show ip route ospf', c: 'RM', h: x => routes(x, r => r.proto[0] === 'O') },
  { p: 'show ip route summary', c: 'RM', h: routeSummary }, { p: 'show spanning-tree detail', c: 'S', quietHelp: 1, h: () => '% "show spanning-tree detail" isn\'t available here. Use "show spanning-tree vlan" with a VLAN number.' },
  { p: 'show ip route static', c: 'RM', h: x => routes(x, r => r.proto === 'S') }, { p: 'show ip route connected', c: 'RM', h: x => routes(x, r => r.proto === 'C' || r.proto === 'L') },
  { p: 'show ip protocols', c: 'RM', h: protocols }, { p: 'show ip ospf', c: 'RM', h: ospfInfo }, { p: 'show ip ospf neighbor [<if:if>]', c: 'RM', h: ospfNbr }, { p: 'show ip ospf neighbor detail', c: 'RM', h: ospfNbrDetail },
  { p: 'show ip ospf interface [<if:if>]', c: 'RM', h: ospfIf }, { p: 'show ip ospf interface brief', c: 'RM', h: ospfIfBrief }, { p: 'show ip ospf database', c: 'RM', h: ospfDb },
  { p: 'show standby [<if:if>]', c: 'RM', h: standby }, { p: 'show standby brief', c: 'RM', h: standbyBrief },
  { p: 'show access-lists [<l:word>]', h: acls }, { p: 'show ip access-lists [<l:word>]', h: acls },
  { p: 'show ip nat translations', c: 'R', h: natTable }, { p: 'show ip nat statistics', c: 'R', h: natStats },
  { p: 'show ip dhcp binding [<b:ip>]', c: 'RM', h: dhcpBinding }, { p: 'show ip dhcp pool [<n:word>]', c: 'RM', h: dhcpPool }, { p: 'show ip dhcp conflict', c: 'RM', h: () => 'IP address        Detection method   Detection time          VRF' },
  { p: 'show ip dhcp snooping', c: 'S', h: snooping }, { p: 'show ip dhcp snooping binding', c: 'S', h: snoopBind },
  { p: 'show {arp|ip arp} [<a:ip>]', h: arpTable }, { p: 'show cdp neighbors [<if:if>]', h: cdp }, { p: 'show cdp neighbors [<if:if>] detail', h: cdpDetail },
  { p: 'show ip ssh', h: x => (x.c.rsa ? `SSH Enabled - version ${x.dev.cfg.get('', 'ip ssh version') || '1.99'}\nAuthentication timeout: 120 secs; Authentication retries: 3` : 'SSH Disabled - version 1.99\n%Please create RSA keys to enable SSH.') },
  { p: 'show {ntp|lldp|snmp|ipv6|inventory|flash|processes|environment|controllers|tech-support|archive|monitor|crypto|policy-map|class-map|users all|debugging|aaa|license|platform|memory|sessions|errdisable|udld|lacp|pagp|boot|file|hosts|line} [<rest:line>]', quietHelp: 1, h: x => SIMNOTE(`"show ${x.w[1]}"`)() },
];
