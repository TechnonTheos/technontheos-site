// Every configuration command, by mode, in one of three groups:
//   simulated (default)  changes how the network behaves
//   STORED               kept in the running config, has no effect here, and the console says so
//   UNSUP                a real IOS command this simulator refuses, in plain words
import { ip2n, n2ip, ip6n, n6ip, mask2len, len2mask, netOf, parseVlans, fmtVlans, parseIfRange, isPhys, subOf,
  fakeSecret, shortIf } from './util.js';
import { capsOf, portSpeed } from './models.js';
import { Grammar } from './grammar.js';
import { L2_LINE, L3_LINE } from './config.js';
import { net6, isLL } from './v6.js';

const STORED = 'stored', UNSUP = 'unsup';

// Handlers get x = {c: config, sec, a: args, w: words, no, cmd, caps, dev, out, quiet}.
// They return nothing, an error string, {enter: {mode, secs}} or {banner}.
const ifName = x => x.sec.slice(10);
const hostBits = (ip, mask) => (ip & ~mask) >>> 0;
const enter = (mode, secs) => ({ enter: { mode, secs } });

function needSw(x) {
  if (/^interface (Vlan|Loopback)/.test(x.sec)) return 'Command rejected: this command applies only to a switch port.';
  if (x.c.has(x.sec, 'no switchport')) return `Command rejected: ${ifName(x)} not a switching port.`;
}
function members(x) {
  const m = /^interface Port-channel(\d+)$/.exec(x.sec);
  return m ? x.c.secs('interface ').filter(s => x.c.lines(s).some(l => l.startsWith(`channel-group ${m[1]} `))) : [];
}
function generic(x) {
  const line = x.w.join(' '), { neg, single } = x.cmd;
  const one = s => {
    if (x.no) {
      if (neg) x.c.set(s, 'no ' + line);
      else if (single) x.c.delKey(s, line);
      else x.c.del(s, line);
    } else if (neg) x.c.delKey(s, line);
    else x.c.set(s, line);
  };
  one(x.sec);
  // Port-channel settings are copied to the member ports, as on a real switch.
  if (/^switchport/.test(line)) members(x).forEach(one);
}
const sw = x => needSw(x) || generic(x);
const asDefault = x => generic({ ...x, no: true });

// --- global ---------------------------------------------------------------------------------
function hostname(x) {
  if (x.no) { x.c.set('', 'hostname ' + (x.caps === 'R' ? 'Router' : 'Switch')); return; }
  if (!/^[A-Za-z][A-Za-z0-9-]{0,62}$/.test(x.a.name)) return '% Hostname contains one or more illegal characters.';
  generic(x);
}
function enableSecret(x) {
  if (x.no) { x.c.del('', 'enable secret'); return; }
  if (x.a[5] && !x.a.pw.startsWith('$1$')) return '% Invalid encrypted secret.';
  x.c.set('', 'enable secret 5 ' + (x.a[5] ? x.a.pw : fakeSecret(x.a.pw)));
}
function username(x) {
  const u = 'username ' + x.a.name;
  if (x.no) { x.c.del('', u); return; }
  if (x.a[5] && !x.a.pw.startsWith('$1$')) return '% Invalid encrypted secret.';
  const old = x.c.get('', u) || '';
  const lvl = x.a.lvl ?? /privilege (\d+)/.exec(old)?.[1];
  const sec = x.a.pw ? (x.a[5] ? x.a.pw : fakeSecret(x.a.pw)) : /secret 5 (\S+)/.exec(old)?.[1];
  x.c.set('', u + (lvl && lvl !== '1' ? ` privilege ${lvl}` : '') + (sec ? ` secret 5 ${sec}` : ''));
}
function rsaKey(x) {
  if (x.a.zeroize) { x.c.rsa = 0; x.c.ver++; x.out.push('% All RSA keys will be removed.'); return; }
  const h = x.c.get('', 'hostname'), d = x.c.get('', 'ip domain-name');
  if (/^(Router|Switch)$/.test(h)) return `% Please define a hostname other than ${h}.`;
  if (!d) return '% Please define a domain-name first.';
  x.c.rsa = +(x.a.bits || 1024);
  x.c.ver++;
  if (!x.quiet) x.out.push(`The name for the keys will be: ${h}.${d}\n% The key modulus size is ${x.c.rsa} bits\n% Generating ${x.c.rsa} bit RSA keys, keys will be non-exportable...[OK]`);
}
function banner(x) {
  if (x.no) { x.c.del('', 'banner motd'); return; }
  let t = x.a.t;
  const d = t.startsWith('^C') ? '^C' : t[0], end = t.indexOf(d, d.length);
  if (end < 0) return { banner: { delim: d, text: t.slice(d.length) } };
  x.c.set('', 'banner motd ^C' + t.slice(d.length, end) + '^C');
}
function openVlan(x) {
  const v = [...parseVlans(x.a.v)];
  if (x.no) {
    if (v.includes(1)) return '%Default VLAN 1 may not be deleted.';
    v.forEach(n => x.c.delSec('vlan ' + n));
    return;
  }
  if (v.some(n => n >= 1002 && n <= 1005)) return '% VLANs 1002 to 1005 are reserved.';
  if (v.length > 200) return '% Create at most 200 VLANs at a time in this simulator.';
  v.filter(n => n !== 1).forEach(n => x.c.addSec('vlan ' + n));
  return enter('vlan', v.map(n => 'vlan ' + n));
}
function stpPriority(x) {
  let p = x.a.n === undefined ? 32768 : +x.a.n;
  if (x.a.secondary) p = 28672;
  if (p % 4096) return '% Bridge Priority must be in increments of 4096.\n% Allowed values are:\n  0     4096  8192  12288 16384 20480 24576 28672\n  32768 36864 40960 45056 49152 53248 57344 61440';
  const map = new Map();
  for (const l of x.c.lines('')) {
    const m = /^spanning-tree vlan (\S+) priority (\d+)$/.exec(l);
    if (m) for (const v of parseVlans(m[1])) map.set(v, +m[2]);
  }
  for (const v of parseVlans(x.a.v)) {
    // "root primary" takes 24576, or 4096 less than the current root when that isn't low enough.
    if (x.a.primary && !x.no) {
      const N = x.net?.S.d.get(x.dev.id)?.stp.get(v), cur = N ? N.root.bid[0] - N.root.v : 32768;
      p = N && N.root === N ? Math.min(cur, 24576) : cur > 24576 ? 24576 : cur - 4096;
      if (p < 0) return `% Failed to make the bridge root for vlan ${v}\n% It may be possible to make the bridge root by setting the priority\n% for some (or all) of these instances to zero.`;
    }
    if (x.no || p === 32768) map.delete(v); else map.set(v, p);
  }
  x.c.filter('', l => !l.startsWith('spanning-tree vlan '));
  for (const pr of [...new Set(map.values())].sort((a, b) => a - b)) {
    x.c.set('', `spanning-tree vlan ${fmtVlans([...map].filter(e => e[1] === pr).map(e => e[0]))} priority ${pr}`);
  }
}
function snoopVlans(x) {
  const cur = parseVlans(x.c.get('', 'ip dhcp snooping vlan') || '') || new Set();
  if (x.no && !x.a.v) cur.clear();
  for (const v of x.a.v ? parseVlans(x.a.v) : []) x.no ? cur.delete(v) : cur.add(v);
  if (cur.size) x.c.set('', 'ip dhcp snooping vlan ' + fmtVlans(cur));
  else x.c.del('', 'ip dhcp snooping vlan');
}
function ipRoute(x) {
  if (hostBits(ip2n(x.a.net), ip2n(x.a.mask))) return '%Inconsistent address and mask';
  const base = ['ip', 'route', x.a.net, x.a.mask, x.a.if, x.a.nh].filter(Boolean).join(' ');
  if (x.no) return x.c.del('', base) ? undefined : '%No matching route to delete';
  if (x.a.if && x.a.if !== 'Null0' && !x.c.sec.has('interface ' + x.a.if)) return '% Invalid interface type and number';
  x.c.del('', base);
  x.c.set('', base + (x.a.ad && x.a.ad !== '1' ? ' ' + x.a.ad : '') + (x.a.nm ? ' name ' + x.a.nm : ''));
}
function openOspf(x) {
  const s = 'router ospf ' + x.a.pid;
  if (x.no) { x.c.delSec(s); return; }
  if (!x.c.sec.has(s) && x.c.secs('router ospf ').length) return '% This simulator runs one OSPF process on each device. Remove the other one first.';
  if (x.caps === 'SM' && !x.c.has('', 'ip routing')) return 'IP routing not enabled';
  x.c.addSec(s);
  return enter('ospf', [s]);
}
function excluded(x) {
  const l = x.w.join(' ');
  if (!x.no) {
    if (x.a.b && ip2n(x.a.b) < ip2n(x.a.a)) return '% Invalid address range.';
    x.c.set('', l);
  } else if (!x.c.filter('', y => y !== l)) return `% Range [${x.a.a || ''}, ${x.a.b || x.a.a || ''}] is not in the database.`;
}
function openPool(x) {
  const s = 'ip dhcp pool ' + x.a.name;
  if (x.no) { x.c.delSec(s); return; }
  x.c.addSec(s);
  return enter('pool', [s]);
}
function natList(x) {
  if (!x.no && !x.c.sec.has('interface ' + x.a.if)) return '% Invalid interface type and number';
  x.c.filter('', l => !l.startsWith(`ip nat inside source list ${x.a.l} `));
  if (!x.no) x.c.set('', x.w.join(' '));
}
// One public address can be given to one inside host only.
function natStatic(x) {
  const l = x.w.join(' '), port = !!x.a.lp;
  if (x.no) return x.c.filter('', y => y !== l) ? undefined : '%Translation not found';
  for (const y of x.c.lines('')) {
    const m = /^ip nat inside source static (?:(tcp|udp) )?(\S+)(?: (\S+))? (\S+)(?: (\S+))?$/.exec(y);
    if (!m || y === l) continue;
    const ig = m[4], clash = ig === x.a.ig && (!port || !m[1] || (m[1] === x.w[5] && m[5] === x.a.gp));
    if (clash || (!port && !m[1] && m[2] === x.a.il)) return `% similar static entry (${m[2]} -> ${ig}) already exists`;
  }
  x.c.set('', l);
}
function ntpServer(x) {
  x.c.filter('', l => !(l === `ntp server ${x.a.a}` || l.startsWith(`ntp server ${x.a.a} `)));
  if (!x.no) x.c.set('', x.w.join(' ')); else if (!x.a.a) x.c.filter('', l => !l.startsWith('ntp server '));
}
// "logging X" and "logging host X" are the same setting.
function logHost(x) {
  if (!x.a.a) return '% Incomplete command.';
  const had = x.c.filter('', l => l !== `logging ${x.a.a}` && l !== `logging host ${x.a.a}`);
  if (!x.no) x.c.set('', `logging ${x.a.a}`);
  if (x.net && x.dev && (x.no ? had : !had)) x.net.log(x.dev, `%SYS-6-LOGGINGHOST_STARTSTOP: Logging to host ${x.a.a} port 514 ${x.no ? 'stopped' : 'started'} - CLI initiated`);
}
function openLine(x) {
  if (x.w[1] === 'console') return enter('line', ['line con 0']);
  const a = +x.a.a, b = +(x.a.b ?? a), hit = [];
  if (b < a) return '% Invalid line range.';
  if (a <= 4) hit.push('line vty 0 4');
  if (b >= 5) {
    hit.push('line vty 5 15');
    if (!x.c.sec.has('line vty 5 15')) x.c.put('line vty 5 15', ['login']);
  }
  if (!((a === 0 || a === 5) && (b === 4 || b === 15))) x.out.push('% Note: this simulator groups VTY lines as 0-4 and 5-15. Your change applies to the whole group.');
  return enter('line', hit);
}

// --- interfaces -----------------------------------------------------------------------------
function openIf(x) {
  const n = x.a.name, s = 'interface ' + n, exists = x.c.sec.has(s), bad = '% Invalid interface type and number';
  if (x.no) {
    if (!exists) return bad;
    if (isPhys(n)) return '% Removal of physical interfaces is not permitted';
    const po = /^Port-channel(\d+)$/.exec(n);
    if (po) for (const k of x.c.secs('interface ')) if (x.c.get(k, 'channel-group')?.startsWith(po[1] + ' ')) x.c.del(k, 'channel-group');
    if (n === 'Vlan1') { x.c.put(s, ['shutdown']); return; }
    x.c.delSec(s);
    return;
  }
  if (!exists) {
    const isR = x.caps === 'R', num = +(/\d+$/.exec(n)[0]);
    if (subOf(n)) { if (!isR || !x.c.sec.has('interface ' + subOf(n))) return bad; }
    else if (isPhys(n)) return bad;
    else if (n.startsWith('Port-channel')) { if (isR || num < 1 || num > 48) return bad; }
    else if (n.startsWith('Vlan')) { if (isR || num < 1 || num > 4094) return bad; }
    else if (x.caps === 'SA') return bad;
    x.c.addSec(s);
  }
  return enter('if', [s]);
}
function openRange(x) {
  const names = parseIfRange(x.a.r);
  if (!names) return '% Invalid input in the interface range.';
  for (const n of names) {
    const r = openIf({ ...x, no: false, a: { name: n } });
    if (typeof r === 'string') return `${r}: ${n}`;
  }
  return enter('if', names.map(n => 'interface ' + n));
}
function defaultIf(x) {
  const s = 'interface ' + x.a.name;
  if (!x.c.sec.has(s)) return '% Invalid interface type and number';
  x.c.put(s, x.caps === 'R' && isPhys(x.a.name) ? ['shutdown'] : []);
  bounce(x, x.a.name);
  x.out.push(`Interface ${x.a.name} set to default configuration`);
}
// Shutting a port clears err-disable and what port security learned.
function bounce(x, n) {
  const rt = x.dev?.rt;
  if (!rt) return;
  delete rt.err[n];
  delete rt.ps[n];
  rt.flap[n] = true;
}
function shutdown(x) {
  generic(x);
  for (const s of members(x)) x.no ? x.c.del(s, 'shutdown') : x.c.set(s, 'shutdown');
  if (!x.no) [x.sec, ...members(x)].forEach(s => bounce(x, s.slice(10)));
}
function setAddress(x) {
  const n = ifName(x);
  if (x.no) { x.c.del(x.sec, 'ip address'); return; }
  if (x.c.isL2(n)) return '% IP addresses may not be configured on L2 links.';
  const ip = ip2n(x.a.ip), mask = ip2n(x.a.mask), len = mask2len(mask);
  if (len < 31 && (hostBits(ip, mask) === 0 || hostBits(ip, mask) === (~mask >>> 0))) return `Bad mask /${len} for address ${x.a.ip}`;
  if (ip >>> 24 === 127 || ip >>> 24 === 0 || ip >>> 28 >= 14) return `Not a valid host address - ${x.a.ip}`;
  for (const o of x.c.secs('interface ')) {
    const m = o !== x.sec && /^(\S+) (\S+)/.exec(x.c.get(o, 'ip address') || '');
    if (!m) continue;
    const small = Math.min(ip2n(m[2]), mask);
    if (netOf(ip2n(m[1]), small) === netOf(ip, small)) return `% ${n2ip(netOf(ip, mask))} overlaps with ${o.slice(10)}`;
  }
  if (subOf(n) && !x.c.get(x.sec, 'encapsulation')) {
    return '% Configuring IP routing on a LAN subinterface is only allowed if that\nsubinterface is already configured as part of an IEEE 802.1Q VLAN.';
  }
  generic(x);
}
function v6Address(x) {
  const n = ifName(x), p = x.a.p || x.a.a;
  if (x.no) { x.c.del(x.sec, ['ipv6', 'address', p].filter(Boolean).join(' ')); return; }
  if (!p) return '% Incomplete command.';
  if (x.c.isL2(n)) return '% IPv6 addresses may not be configured on L2 links.';
  const [a, len] = p.split('/'), ip = ip6n(a);
  if (x.a['link-local']) {
    if (!isLL(ip)) return `%${n}: Error: ${p} is an invalid link-local address`;
    x.c.filter(x.sec, l => !/^ipv6 address .* link-local$/.test(l));
    x.c.set(x.sec, `ipv6 address ${p} link-local`);
    return;
  }
  if (isLL(ip) || ip === 0n || ip >> 120n === 0xffn) return `%${n}: Error: ${p} is an invalid address`;
  if (subOf(n) && !x.c.get(x.sec, 'encapsulation')) return '% Give the subinterface a VLAN tag first, with "encapsulation dot1Q".';
  for (const o of x.c.secs('interface ')) if (o !== x.sec) for (const l of x.c.lines(o)) {
    const m = /^ipv6 address (\S+)\/(\d+)/.exec(l), s = m && Math.min(+m[2], +len);
    if (m && net6(ip6n(m[1]), s) === net6(ip, s)) return `%${n}: Error: ${n6ip(net6(ip, +len))}/${len} is overlapping with ${n6ip(net6(ip6n(m[1]), +m[2]))}/${m[2]} on ${o.slice(10)}`;
  }
  x.c.filter(x.sec, l => !(l === `ipv6 address ${p}` || l.startsWith(`ipv6 address ${p} `)));
  x.c.set(x.sec, `ipv6 address ${p}${x.a['eui-64'] ? ' eui-64' : ''}`);
}
function v6Route(x) {
  const [a, len] = x.a.p.split('/'), base = ['ipv6', 'route', `${n6ip(net6(ip6n(a), +len))}/${len}`, x.a.if, x.a.nh].filter(Boolean).join(' ');
  if (x.no) return x.c.del('', base) ? undefined : '%No matching route to delete';
  if (x.a.if && x.a.if !== 'Null0' && !x.c.sec.has('interface ' + x.a.if)) return '% Invalid interface type and number';
  if (!x.a.if && isLL(ip6n(x.a.nh))) return '% Interface has to be specified for a link-local nexthop';
  x.c.del('', base);
  x.c.set('', base + (x.a.ad && x.a.ad !== '1' ? ' ' + x.a.ad : ''));
}
function accessGroup(x) {
  if (x.no) { x.c.filter(x.sec, l => !(l.startsWith('ip access-group ') && (!x.a.l || l.startsWith(x.w.join(' '))))); return; }
  if (x.c.isL2(ifName(x))) return '% This simulator applies access lists to routed interfaces, not Layer 2 ports.';
  generic(x);
}
function switchport(x) {
  if (/^interface (Vlan|Loopback)/.test(x.sec)) return 'Command rejected: this command applies only to a physical port or port-channel.';
  for (const s of [x.sec, ...members(x)]) {
    if (x.no === x.c.has(s, 'no switchport')) continue;
    x.c.filter(s, l => !(x.no ? L2_LINE : L3_LINE).test(l) && l !== 'no switchport');
    if (x.no) x.c.set(s, 'no switchport');
  }
}
function swMode(x) {
  const e = needSw(x);
  if (e) return e;
  if (!x.no && x.a.trunk && x.caps === 'SM' && !x.c.get(x.sec, 'switchport trunk encapsulation')) {
    return 'Command rejected: An interface whose trunk encapsulation is "Auto" can not be configured to "trunk" mode.';
  }
  if ((x.no || x.a.dynamic) && x.c.has(x.sec, 'switchport nonegotiate')) return "Command rejected: Conflict between 'nonegotiate' and 'dynamic' status.";
  return x.a.auto ? asDefault(x) : generic(x); // "dynamic auto" is the default
}
function accessVlan(x) {
  const e = needSw(x);
  if (e) return e;
  if (x.no || x.a.v === '1') return asDefault(x);
  if (!x.c.sec.has('vlan ' + x.a.v)) {
    x.c.addSec('vlan ' + x.a.v);
    x.out.push(`% Access VLAN does not exist. Creating vlan ${x.a.v}`);
  }
  generic(x);
}
function allowedVlans(x) {
  const e = needSw(x);
  if (e) return e;
  const all = () => new Set(Array.from({ length: 4094 }, (_, i) => i + 1));
  const v = x.a.v ? parseVlans(x.a.v) : new Set();
  for (const s of [x.sec, ...members(x)]) {
    const t = x.c.get(s, 'switchport trunk allowed vlan');
    let cur = t === undefined ? all() : t === 'none' ? new Set() : parseVlans(t);
    if (x.no || x.a.all) cur = all();
    else if (x.a.none) cur = new Set();
    else if (x.a.add) v.forEach(y => cur.add(y));
    else if (x.a.remove) v.forEach(y => cur.delete(y));
    else if (x.a.except) { cur = all(); v.forEach(y => cur.delete(y)); } else cur = v;
    if (cur.size === 4094) x.c.del(s, 'switchport trunk allowed vlan');
    else x.c.set(s, 'switchport trunk allowed vlan ' + (cur.size ? fmtVlans(cur) : 'none'));
  }
}
function dynMode(x) {
  const m = x.c.get(x.sec, 'switchport mode');
  return !m || m.startsWith('dynamic');
}
function nonegotiate(x) {
  const e = needSw(x);
  if (e) return e;
  if (!x.no && dynMode(x)) return "Command rejected: Conflict between 'nonegotiate' and 'dynamic' status.";
  generic(x);
}
function portSecurity(x) {
  const e = needSw(x);
  if (e) return e;
  if (!x.no && dynMode(x)) return `Command rejected: ${ifName(x)} is a dynamic port.`;
  x.c.filter(x.sec, l => l !== 'switchport port-security');
  if (!x.no) x.c.set(x.sec, 'switchport port-security');
}
function stickyMac(x) {
  const e = needSw(x);
  if (e) return e;
  if (!x.no && !x.c.has(x.sec, 'switchport port-security mac-address sticky')) return '% Turn on sticky learning on this port first.';
  return secureMac(x);
}
function secureMac(x) {
  const e = needSw(x), l = x.w.join(' ');
  if (e) return e;
  const n = x.c.lines(x.sec).filter(y => /^switchport port-security mac-address (sticky )?\S+\./.test(y)).length + (x.dev?.rt.ps[ifName(x)]?.dyn.length || 0);
  if (!x.no && !x.c.has(x.sec, l) && n >= +(x.c.get(x.sec, 'switchport port-security maximum') || 1)) return `Total secure mac-addresses on interface ${ifName(x)} has reached maximum limit.`;
  generic(x);
}
function portfast(x) {
  const e = needSw(x);
  if (e) return e;
  generic(x);
  if (!x.no && !x.quiet) {
    x.out.push('%Warning: portfast should only be enabled on ports connected to a single\n host. Connecting hubs, concentrators, switches, bridges, etc... to this\n interface  when portfast is enabled, can cause temporary bridging loops.\n Use with CAUTION');
  }
}
const protoOf = m => (/active|passive/.test(m) ? 'LACP' : /desirable|auto/.test(m) ? 'PAgP' : 'on');
function channelGroup(x) {
  if (x.no) { x.c.del(x.sec, 'channel-group'); return; }
  if (!x.a.mode) return '% Incomplete command.';
  if (!isPhys(ifName(x))) return 'Command rejected: only physical ports can join a channel group.';
  const n = x.a.n, mode = x.w[3];
  for (const s of x.c.secs('interface ')) {
    const g = s !== x.sec && x.c.get(s, 'channel-group')?.split(' ');
    if (g && g[0] === n && protoOf(g[2]) !== protoOf(mode)) {
      return { stop: `Command rejected (Channel protocol mismatch for interface ${shortIf(ifName(x))} in group ${n}): the interface can not be added to the channel group\n% Range command terminated because it failed on ${ifName(x)}` };
    }
  }
  const po = 'interface Port-channel' + n;
  if (!x.c.sec.has(po)) {
    x.c.addSec(po);
    for (const l of x.c.lines(x.sec)) if (/^(no )?switchport(?! port-security| voice)/.test(l)) x.c.set(po, l);
    x.out.push(`Creating a port-channel interface Port-channel ${n}`);
  }
  x.c.set(x.sec, x.w.join(' '));
}
function hsrp(x) {
  if (x.c.isL2(ifName(x))) return '% Use a VLAN interface or a routed port for HSRP.';
  const g = x.a.g, what = x.w[2];
  if (x.no) { x.c.del(x.sec, ['standby', g, what].filter(Boolean).join(' ')); return; }
  if (!what) return '% Incomplete command.';
  if (+g > 255 && x.c.get(x.sec, 'standby version') !== '2') return '% Group numbers above 255 need "standby version 2".';
  const own = /^(\S+) (\S+)/.exec(x.c.get(x.sec, 'ip address') || '');
  if (what === 'ip' && x.a.a && own) {
    if (own[1] === x.a.a) return '% address is the same as the interface address';
    if (netOf(ip2n(own[1]), ip2n(own[2])) !== netOf(ip2n(x.a.a), ip2n(own[2]))) return '% Warning: address is not within a subnet on this interface';
  }
  if (what === 'priority' && x.a.n === '100') { x.c.del(x.sec, `standby ${g} priority`); return; }
  x.c.set(x.sec, x.w.join(' '));
}
function encapsulation(x) {
  const par = subOf(ifName(x));
  if (!par) return '% Only a subinterface, such as GigabitEthernet0/0/1.10, can have a VLAN tag.';
  if (!x.no) for (const s of x.c.secs(`interface ${par}.`)) {
    if (s !== x.sec && x.c.get(s, 'encapsulation')?.split(' ')[1] === x.a.v) {
      return `%Configuration of multiple subinterfaces of the same main\ninterface with the same VID (${x.a.v}) is not permitted.\nThis VID is already configured on ${s.slice(10)}.`;
    }
  }
  generic(x);
}

// --- access lists ---------------------------------------------------------------------------
function openAcl(x) {
  const type = x.w[2], name = x.a.name, n = +name, s = `ip access-list ${type} ${name}`;
  if (/^\d+$/.test(name)) {
    const std = n <= 99 || (n >= 1300 && n <= 1999), ext = (n >= 100 && n <= 199) || (n >= 2000 && n <= 2699);
    if (n < 1 || (type === 'standard' ? !std : !ext)) return '% Invalid access list name.';
  }
  if (x.no) { x.c.delSec(s); return; }
  const other = type === 'standard' ? 'extended' : 'standard';
  if (x.c.sec.has(`ip access-list ${other} ${name}`)) return `%Error: an ${other} access list with this name already exists`;
  x.c.addSec(s);
  return enter(type === 'standard' ? 'acls' : 'acle', [s]);
}
function numberedAcl(x) {
  if (!x.a.num) return '% Incomplete command.';
  const n = +x.a.num, ext = (n >= 100 && n <= 199) || (n >= 2000 && n <= 2699);
  if (!ext && n > 99 && n < 1300) return '% Invalid access list number.';
  const s = `ip access-list ${ext ? 'extended' : 'standard'} ${n}`;
  if (x.no) { x.c.delSec(s); return; }
  const m = configGrammar(ext ? 'acle' : 'acls', 'R').match(x.a.rest);
  if (m.err || !m.cmd.h || m.cmd.h === delSeq) return '% Invalid input in the access-list entry.';
  x.c.addSec(s);
  return m.cmd.h({ ...x, sec: s, cmd: m.cmd, a: m.args, w: m.words });
}
const ANY = /(^| )0\.0\.0\.0 255\.255\.255\.255(?= |$)/g;
function ace(x) {
  const std = x.sec.includes(' standard ');
  const seq0 = x.a.seq ? +x.a.seq : null;
  let t = (x.a.seq ? x.w.slice(1) : x.w).join(' ').replace(ANY, '$1any');
  t = std ? t.replace(/host /, '').replace(/ 0\.0\.0\.0(?= |$)/, '') : t.replace(/(\d+\.\d+\.\d+\.\d+) 0\.0\.0\.0(?= |$)/g, 'host $1');
  const words = t.split(' ');
  for (let i = 1; i < words.length - 1; i++) { // keep network bits only
    const a = ip2n(words[i]), w = ip2n(words[i + 1]);
    if (a !== null && w !== null && words[i - 1] !== 'host') { words[i] = n2ip((a & ~w) >>> 0); i++; }
  }
  const text = words.join(' '), arr = [...x.c.lines(x.sec)];
  const seqOf = l => +(/^(\d+) /.exec(l)?.[1] ?? NaN), txt = l => l.replace(/^\d+ /, '');
  if (x.no) { x.c.filter(x.sec, l => l.startsWith('remark') || txt(l) !== text || (seq0 !== null && seqOf(l) !== seq0)); return; }
  if (arr.some(l => !l.startsWith('remark') && txt(l) === text)) return; // IOS ignores a repeated entry
  const nums = arr.map(seqOf).filter(n => !isNaN(n));
  const seq = seq0 ?? (nums.length ? Math.floor(Math.max(...nums) / 10) * 10 + 10 : 10);
  if (nums.includes(seq)) return '% Duplicate sequence number';
  let at = arr.findIndex(l => seqOf(l) > seq);
  if (at < 0) at = arr.length;
  arr.splice(at, 0, `${seq} ${text}`);
  x.c.put(x.sec, arr);
}
function remark(x) {
  const l = 'remark ' + x.a.t;
  if (x.no) x.c.filter(x.sec, y => y !== l);
  else x.c.put(x.sec, [...x.c.lines(x.sec), l]);
}
function delSeq(x) {
  if (!x.no) return '% Incomplete command.';
  x.c.filter(x.sec, l => !l.startsWith(x.a.seq + ' '));
}

// --- OSPF and DHCP pools --------------------------------------------------------------------
function ospfNetwork(x) {
  // A subnet mask typed by habit is turned into a wildcard mask, as IOS does.
  const len = mask2len(ip2n(x.a.w));
  if (len !== null && len > 0 && len < 32) { x.a.w = n2ip(~ip2n(x.a.w) >>> 0); x.w[2] = x.a.w; }
  x.w[1] = n2ip((ip2n(x.a.n) & ~ip2n(x.a.w)) >>> 0);
  if (!x.no) x.c.filter(x.sec, l => !l.startsWith(`network ${x.w[1]} ${x.w[2]} area `)); // the same network in another area moves, as in IOS
  generic(x);
}
function passive(x) {
  const def = x.c.has(x.sec, 'passive-interface default'), l = 'passive-interface ' + x.a.if;
  x.c.filter(x.sec, y => y !== l && y !== 'no ' + l);
  if (def ? x.no : !x.no) x.c.put(x.sec, [...x.c.lines(x.sec), (def ? 'no ' : '') + l]);
}
function passiveAll(x) {
  x.c.filter(x.sec, l => !/passive-interface/.test(l));
  if (!x.no) x.c.set(x.sec, 'passive-interface default');
}
function poolNet(x) {
  if (x.no) { x.c.del(x.sec, 'network'); return; }
  const m = x.a.m || (x.a.l ? n2ip(len2mask(+x.a.l.slice(1))) : '255.255.255.0');
  x.c.set(x.sec, `network ${n2ip(netOf(ip2n(x.a.n), ip2n(m)))} ${m}`);
}

const SRC = '{any|host <sh:ip>|<sa:ip> <sw:wild>}', DST = '{any|host <dh:ip>|<da:ip> <dw:wild>}';
const PORTS = n => `[{eq <${n}p:port>|gt <${n}p:port>|lt <${n}p:port>|neq <${n}p:port>|range <${n}p:port> <${n}q:port>}]`;

// p pattern; g group; c capabilities (R router, S switch, M multilayer, A Layer 2 only); h handler
// neg: on by default, so "no ..." is what gets stored; single: "no" ignores the old value;
// bare: "no" works without the value
export const COMMANDS = {
  g: [
    { p: 'hostname <name:word>', h: hostname, single: 1 },
    { p: 'enable secret [5] <pw:word>', h: enableSecret, bare: 1 },
    { p: 'enable password <rest:line>', g: UNSUP, why: 'Use "enable secret" instead.' },
    { p: 'username <name:word> [privilege <lvl:0-15>] [secret [{0|5}] <pw:word>]', h: username },
    { p: 'username <name:word> password <rest:line>', g: UNSUP, why: 'Use "secret" instead of "password".' },
    { p: 'username <name:word> [privilege <lvl:0-15>] {secret {4|8|9}|algorithm-type|view|nopassword|autocommand} [<rest:line>]', g: UNSUP, why: 'Use "secret" followed by the password.' },
    { p: 'ip ssh {source-interface|rsa|dh|server|client|maxstartups|logging|pubkey-chain} <rest:line>', g: UNSUP },
    { p: 'service <rest:line>', g: STORED }, { p: 'clock <rest:line>', g: STORED },
    { p: 'ip domain-lookup', neg: 1 }, { p: 'ip domain lookup', neg: 1, h: x => generic({ ...x, w: ['ip', 'domain-lookup'] }) },
    { p: 'ip domain-name <d:word>', single: 1 }, { p: 'ip domain name <d:word>', single: 1, h: x => generic({ ...x, w: ['ip', 'domain-name', x.a.d || ''] }) },
    { p: 'ip name-server <a:ip>' },
    { p: 'crypto key generate rsa [general-keys] [modulus <bits:360-4096>]', h: rsaKey }, { p: 'crypto key zeroize rsa', h: rsaKey },
    { p: 'ip ssh version {1|2}', g: STORED, single: 1 }, { p: 'ip ssh {time-out|authentication-retries} <n:1-120>', g: STORED, single: 1 },
    { p: 'banner motd <t:line>', h: banner, bare: 1 }, { p: 'banner {login|exec|incoming|config-save} <rest:line>', g: UNSUP, why: 'Use "banner motd".' },
    { p: 'ip access-list {standard|extended} <name:word>', h: openAcl }, { p: 'access-list <num:1-2699> <rest:line>', h: numberedAcl, bare: 1 },
    { p: 'interface <name:if>', h: openIf }, { p: 'interface range <r:line>', h: openRange }, { p: 'default interface <name:if>', h: defaultIf },
    { p: 'vlan <v:vlans>', c: 'S', h: openVlan },
    { p: 'vtp mode {transparent|server|client|off}', c: 'S', g: STORED, single: 1 }, { p: 'vtp {domain|password|version} <w:word>', c: 'S', g: STORED },
    { p: 'spanning-tree mode {rapid-pvst|pvst}', c: 'S', single: 1, h: x => (x.no ? x.c.set('', 'spanning-tree mode pvst') : generic(x)) },
    { p: 'spanning-tree mode mst', c: 'S', g: UNSUP, why: 'Rapid PVST+ and PVST+ are supported.' },
    { p: 'spanning-tree vlan <v:vlans> priority <n:0-61440>', c: 'S', h: stpPriority, bare: 1 },
    { p: 'spanning-tree vlan <v:vlans> root {primary|secondary}', c: 'S', h: stpPriority },
    { p: 'spanning-tree vlan <v:vlans>', c: 'S', g: UNSUP, why: 'Spanning tree stays on for every VLAN here.' },
    { p: 'spanning-tree portfast [edge] default', c: 'S', h: x => generic({ ...x, w: ['spanning-tree', 'portfast', 'default'] }) },
    { p: 'spanning-tree portfast [edge] bpduguard default', c: 'S', h: x => generic({ ...x, w: ['spanning-tree', 'portfast', 'bpduguard', 'default'] }) },
    { p: 'spanning-tree extend system-id', c: 'S', g: STORED },
    { p: 'ip routing', c: 'M', h: x => { generic(x); if (x.no) x.c.secs('router ').forEach(s => x.c.delSec(s)); } },
    { p: 'ip routing', c: 'R', neg: 1 },
    { p: 'ip default-gateway <a:ip>', single: 1 },
    { p: 'ip route <net:ip> <mask:mask> {<nh:ip>|<if:if> [<nh:ip>]} [<ad:1-255>] [name <nm:word>]', c: 'RM', h: ipRoute },
    { p: 'ip route <net:ip> <mask:mask> {<nh:ip>|<if:if> [<nh:ip>]} [<ad:1-255>] {track|tag|permanent|multicast|dhcp} [<rest:line>]', c: 'RM', g: UNSUP }, { p: 'ip route vrf <rest:line>', c: 'RM', g: UNSUP },
    { p: 'router ospf <pid:1-65535>', c: 'RM', h: openOspf },
    { p: 'ip dhcp excluded-address <a:ip> [<b:ip>]', c: 'RM', h: excluded }, { p: 'ip dhcp pool <name:word>', c: 'RM', h: openPool },
    { p: 'ip dhcp snooping', c: 'S', h: x => (x.no ? x.c.filter('', l => l !== 'ip dhcp snooping') : x.c.set('', 'ip dhcp snooping'), undefined) },
    { p: 'ip dhcp snooping vlan <v:vlans>', c: 'S', h: snoopVlans, bare: 1 },
    { p: 'ip dhcp snooping information option', c: 'S', neg: 1 },
    { p: 'ip dhcp relay information trust-all', c: 'RM' },
    { p: 'ip nat inside source list <l:word> interface <if:if> overload', c: 'R', h: natList },
    { p: 'ip nat inside source static <il:ip> <ig:ip>', c: 'R', h: natStatic },
    { p: 'ip nat inside source static {tcp|udp} <il:ip> <lp:port> <ig:ip> <gp:port>', c: 'R', h: natStatic },
    { p: 'ip nat inside source list <l:word> pool <rest:line>', c: 'R', g: UNSUP, why: 'Overload on an interface is supported.' },
    { p: 'ip nat {pool|outside|translation} <rest:line>', c: 'R', g: UNSUP, why: 'Overload on an interface and static NAT are supported.' },
    { p: 'cdp run', neg: 1 }, { p: 'lldp run', g: STORED },
    { p: 'ntp server <a:ip> [prefer]', h: ntpServer, bare: 1 }, { p: 'ntp', h: x => (x.no ? void x.c.filter('', l => !l.startsWith('ntp ')) : '% Incomplete command.') },
    { p: 'ntp server <a:ip> {version|key|source|burst|iburst|minpoll|maxpoll} [<rest:line>]', g: UNSUP, why: 'Use "ntp server" with the address.' }, { p: 'ntp server <n:word> [<rest:line>]', g: UNSUP, why: 'Use the server\'s address, not its name.' }, { p: 'ntp <rest:line>', g: STORED },
    { p: 'logging <a:ip>', h: logHost }, { p: 'logging host <a:ip>', h: logHost }, { p: 'logging', h: () => '% Incomplete command.' }, { p: 'logging host <a:ip> {transport|vrf|discriminator|session-id|sequence-num-session} [<rest:line>]', g: UNSUP, why: 'Messages always go to UDP port 514 here.' }, { p: 'logging <rest:line>', g: STORED }, { p: 'snmp-server <rest:line>', g: STORED },
    { p: 'ipv6 unicast-routing', c: 'RM' }, { p: 'ipv6 route <p:ip6p> {<nh:ip6>|<if:if> [<nh:ip6>]} [<ad:1-254>]', c: 'RM', h: v6Route },
    { p: 'ipv6 {router|access-list|dhcp|nat|prefix-list|inspect|ospf|eigrp|local|multicast-routing|general-prefix} [<rest:line>]', c: 'RM', g: UNSUP, why: 'IPv6 addresses, autoconfiguration and static routes are supported.' },
    { p: 'ipv6 {cef|hop-limit|icmp|host|source-route|nd} [<rest:line>]', c: 'RM', g: STORED }, { p: 'ipv6 <rest:line>', c: 'A', g: UNSUP, why: 'IPv6 runs on the routers and multilayer switches here.' },
    { p: 'ip http <rest:line>', g: STORED }, { p: 'ip cef', g: STORED }, { p: 'ip classless', g: STORED },
    { p: 'errdisable <rest:line>', c: 'S', g: STORED }, { p: 'system <rest:line>', c: 'S', g: STORED }, { p: 'version <rest:line>', g: STORED },
    { p: 'line console <a:0-0>', h: openLine }, { p: 'line vty <a:0-15> [<b:0-15>]', h: openLine },
    { p: 'router {eigrp|bgp|rip|isis} [<rest:line>]', g: UNSUP, why: 'OSPFv2 and static routes are supported.' },
    { p: '{aaa|radius|tacacs|key|class-map|policy-map|route-map|track|archive|alias|monitor|tacacs-server|radius-server|mls|lacp|port-channel|macro|power|cluster|stack|boot|license|voice|dial-peer|telephony-service|parser|event|flow|zone|object-group|time-range|arp|mac|udld|sdm} <rest:line>', g: UNSUP },
    { p: 'crypto {isakmp|ipsec|map|ikev2|pki} <rest:line>', g: UNSUP },
    { p: 'ip {prefix-list|multicast-routing|pim|sla|vrf|arp|source-route|verify|flow-export|ftp|tftp|host|local|radius|tacacs} <rest:line>', g: UNSUP },
  ],
  if: [
    { p: 'description <t:line>', single: 1 },
    { p: 'shutdown', h: shutdown },
    { p: 'ip address <ip:ip> <mask:mask>', h: setAddress, bare: 1 },
    { p: 'ip address <ip:ip> <mask:mask> secondary', g: UNSUP, why: 'Each interface has one address here.' },
    { p: 'ip address dhcp', g: UNSUP, why: 'Give the interface a static address.' },
    { p: 'ip helper-address <a:ip>', c: 'RM' },
    { p: 'ip access-group <l:word> {in|out}', c: 'RM', h: accessGroup, bare: 1 }, { p: 'ip access-group', c: 'RM', h: x => (x.no ? accessGroup(x) : '% Incomplete command.') },
    { p: 'ip nat {inside|outside}', c: 'R', single: 1, full: 1 },
    { p: 'ip ospf cost <n:1-65535>', c: 'RM', single: 1 }, { p: 'ip ospf priority <n:0-255>', c: 'RM', single: 1 },
    { p: 'ip ospf hello-interval <n:1-65535>', c: 'RM', single: 1 }, { p: 'ip ospf dead-interval <n:1-65535>', c: 'RM', single: 1 },
    { p: 'ip ospf network {point-to-point|broadcast}', c: 'RM', single: 1 },
    { p: 'ip ospf <pid:1-65535> area <ar:0-4294967295>', c: 'RM' },
    { p: 'ip ospf {authentication|authentication-key|message-digest-key|bfd|mtu-ignore|retransmit-interval|database-filter} [<rest:line>]', c: 'RM', g: UNSUP },
    { p: 'standby version {1|2}', c: 'RM', single: 1 },
    { p: 'standby <g:0-4095> ip [<a:ip>]', c: 'RM', h: hsrp }, { p: 'standby <g:0-4095> priority <n:0-255>', c: 'RM', h: hsrp },
    { p: 'standby <g:0-4095> preempt', c: 'RM', h: hsrp }, { p: 'standby <g:0-4095>', c: 'RM', h: hsrp },
    { p: 'standby <g:0-4095> {track|authentication|timers|name|preempt delay|follow|mac-address} <rest:line>', c: 'RM', g: UNSUP },
    { p: 'standby {ip|priority|preempt|track|timers|authentication|name} [<rest:line>]', c: 'RM', g: UNSUP, why: 'Give a group number, such as "standby 1 ip".' },
    { p: '{vrrp|glbp|ip pim|ip flow|ip policy|ip verify|ip rip|ip summary-address|ip igmp|service-policy|crypto|tunnel|ip inspect|ip arp|ip source|ip vrf|xconnect|bfd|priority-queue|srr-queue|macro|authentication|dot1x|mab|udld|lacp|pagp|auto|medium|media-type} [<rest:line>]', g: UNSUP },
    { p: 'bandwidth <n:1-10000000>', single: 1 },
    { p: 'switchport', c: 'M', h: switchport },
    { p: 'switchport', c: 'A', h: x => (x.no ? "% This switch has Layer 2 ports only, so they can't become routed ports." : undefined) },
    { p: 'switchport mode {access|trunk|dynamic auto|dynamic desirable}', c: 'S', single: 1, h: swMode },
    { p: 'switchport access vlan <v:1-4094>', c: 'S', single: 1, h: accessVlan },
    { p: 'switchport voice vlan <v:1-4094>', c: 'S', g: STORED, single: 1, h: sw },
    { p: 'switchport trunk encapsulation dot1q', c: 'M', single: 1, h: x => needSw(x) || (x.no && x.c.has(x.sec, 'switchport mode trunk')
      ? 'Command rejected: An interface in "trunk" mode can not be changed to trunk encapsulation "Auto".' : generic(x)) },
    { p: 'switchport trunk encapsulation {isl|negotiate}', c: 'M', g: UNSUP, why: 'Use dot1q.' },
    { p: 'switchport trunk native vlan <v:1-4094>', c: 'S', single: 1, h: x => needSw(x) || (x.a.v === '1' ? asDefault(x) : generic(x)) },
    { p: 'switchport trunk allowed vlan {<v:vlans>|add <v:vlans>|remove <v:vlans>|except <v:vlans>|all|none}', c: 'S', h: allowedVlans },
    { p: 'switchport trunk allowed vlan', c: 'S', h: x => (x.no ? allowedVlans(x) : '% Incomplete command.') },
    { p: 'switchport nonegotiate', c: 'S', h: nonegotiate },
    { p: 'switchport port-security', c: 'S', h: portSecurity },
    { p: 'switchport port-security maximum <n:1-132>', c: 'S', single: 1, h: x => needSw(x) || (x.a.n === '1' ? asDefault(x) : generic(x)) },
    { p: 'switchport port-security violation {shutdown|restrict|protect}', c: 'S', single: 1, h: x => needSw(x) || (x.a.shutdown ? asDefault(x) : generic(x)) },
    { p: 'switchport port-security violation', c: 'S', single: 1, h: x => (x.no ? sw(x) : '% Incomplete command.') },
    { p: 'switchport port-security mac-address sticky', c: 'S', h: sw },
    { p: 'switchport port-security mac-address sticky <m:mac>', c: 'S', h: stickyMac },
    { p: 'switchport port-security mac-address <m:mac>', c: 'S', h: secureMac },
    { p: 'switchport port-security aging <rest:line>', c: 'S', g: UNSUP },
    { p: 'switchport {block|protected|host|priority|backup|private-vlan|trunk pruning} [<rest:line>]', c: 'S', g: UNSUP },
    { p: 'spanning-tree portfast', c: 'S', h: portfast },
    { p: 'spanning-tree portfast {trunk|disable|edge}', c: 'S', g: UNSUP, why: 'Use "spanning-tree portfast".' },
    { p: 'spanning-tree bpduguard {enable|disable}', c: 'S', single: 1, h: sw }, { p: 'spanning-tree bpduguard', c: 'S', single: 1, h: x => (x.no ? sw(x) : '% Incomplete command.') },
    { p: 'spanning-tree cost <n:1-200000000>', c: 'S', single: 1, h: sw }, { p: 'spanning-tree port-priority <n:0-240>', c: 'S', single: 1, h: sw },
    { p: 'spanning-tree {bpdufilter|guard|link-type|vlan|loopguard} <rest:line>', c: 'S', g: UNSUP },
    { p: 'channel-group [<n:1-48>]', c: 'S', h: channelGroup },
    { p: 'channel-group <n:1-48> mode {active|passive|on|desirable|auto}', c: 'S', h: channelGroup },
    { p: 'ip dhcp snooping trust', c: 'S', h: sw }, { p: 'ip dhcp snooping limit rate <n:1-2048>', c: 'S', g: STORED, single: 1, h: sw },
    { p: 'ip dhcp relay information trusted', c: 'RM' },
    { p: 'encapsulation dot1Q <v:1-4094> [native]', c: 'R', single: 1, h: encapsulation },
    { p: 'speed {10|100|1000|auto}', single: 1, h: x => (x.a[1000] && portSpeed(ifName(x)) < 1000 ? '% This port runs at 100 Mb/s at most.' : x.a.auto ? asDefault(x) : generic(x)) },
    { p: 'duplex {auto|full|half}', g: STORED, single: 1 },
    { p: 'power inline {auto|never}', c: 'M', single: 1, h: x => (x.a.auto ? asDefault(x) : generic(x)) },
    { p: 'power inline {static|consumption|police|port} [<rest:line>]', c: 'M', g: UNSUP },
    { p: 'cdp enable', neg: 1 }, { p: 'lldp {transmit|receive}', g: STORED },
    { p: 'ipv6 address <p:ip6p> [{eui-64|anycast}]', c: 'RM', h: v6Address }, { p: 'ipv6 address <a:ip6> link-local', c: 'RM', h: v6Address }, { p: 'ipv6 address', c: 'RM', h: v6Address }, { p: 'ipv6 enable', c: 'RM' },
    { p: 'ipv6 address {autoconfig|dhcp}', c: 'RM', g: UNSUP, why: 'Give the interface an address, or "eui-64" with a prefix.' },
    { p: 'ipv6 {nd|mtu|redirects|unreachables} [<rest:line>]', c: 'RM', g: STORED }, { p: 'ipv6 {ospf|traffic-filter|dhcp|eigrp|rip|nat|inspect|verify|pim|mld} [<rest:line>]', c: 'RM', g: UNSUP }, { p: 'ipv6 <rest:line>', c: 'A', g: UNSUP, why: 'IPv6 runs on the routers and multilayer switches here.' },
    { p: '{mtu|ip mtu|delay|keepalive|load-interval|carrier-delay|negotiation|mdix|mls|storm-control|logging event|snmp trap|ip proxy-arp|ip redirects|ip unreachables|ip route-cache} [<rest:line>]', g: STORED },
  ],
  vlan: [
    { p: 'name <n:word>', single: 1, h: x => (x.sec === 'vlan 1' ? '%Default VLAN 1 may not have its name changed.' : generic(x)) },
    { p: '{state|shutdown|mtu|private-vlan|remote-span} [<rest:line>]', g: UNSUP },
  ],
  ospf: [
    { p: 'router-id <a:ip>', single: 1 },
    { p: 'network <n:ip> <w:wild> area <ar:0-4294967295>', h: ospfNetwork },
    { p: 'passive-interface <if:if>', h: passive }, { p: 'passive-interface default', h: passiveAll },
    { p: 'auto-cost reference-bandwidth <n:1-4294967>', single: 1 },
    { p: 'default-information originate [always]', single: 1 },
    { p: 'default-information originate {metric|metric-type|route-map} <rest:line>', g: UNSUP },
    { p: 'maximum-paths <n:1-16>', single: 1 },
    { p: 'redistribute {static|connected} [subnets]', h: x => generic({ ...x, w: x.no ? x.w.slice(0, 2) : [...x.w.slice(0, 2), 'subnets'] }) },
    { p: 'redistribute {eigrp|bgp|rip|ospf} <rest:line>', g: UNSUP },
    { p: 'log-adjacency-changes [detail]', h: x => (x.no ? '% Adjacency changes are always logged here.' : undefined) },
    { p: '{area|distance|timers|summary-address|distribute-list|neighbor|max-metric|bfd|ispf|capability|nsf|compatible|default-metric|shutdown} [<rest:line>]', g: UNSUP },
  ],
  pool: [
    { p: 'network <n:ip> [{<m:mask>|<l:plen>}]', single: 1, h: poolNet },
    { p: 'default-router <a:ip>', single: 1 }, { p: 'dns-server <a:ip> [<b:ip>]', single: 1 }, { p: 'domain-name <d:word>', single: 1 },
    { p: 'lease <rest:line>', g: STORED, single: 1 },
    { p: '{host|client-identifier|hardware-address|option|netbios-name-server|bootfile|next-server|import|class} <rest:line>', g: UNSUP },
  ],
  acls: [
    { p: '[<seq:1-2147483647>] {permit|deny} {any|host <h:ip>|<a:ip> [<w:wild>]} [log]', h: ace },
    { p: 'remark <t:line>', h: remark }, { p: '<seq:1-2147483647>', h: delSeq },
  ],
  acle: [
    { p: `[<seq:1-2147483647>] {permit|deny} {tcp|udp} ${SRC} ${PORTS('s')} ${DST} ${PORTS('d')} [established] [log]`, h: ace },
    { p: `[<seq:1-2147483647>] {permit|deny} {ip|ospf|gre|esp} ${SRC} ${DST} [log]`, h: ace },
    { p: `[<seq:1-2147483647>] {permit|deny} icmp ${SRC} ${DST} [{echo|echo-reply|unreachable|time-exceeded}] [log]`, h: ace },
    { p: 'remark <t:line>', h: remark }, { p: '<seq:1-2147483647>', h: delSeq },
  ],
  line: [
    { p: 'access-class <l:word> {in|out}', single: 1, h: x => {
      if (x.no) { x.c.del(x.sec, 'access-class'); return; }
      if (x.sec === 'line con 0') return '% An access class applies to the VTY lines. The console doesn\'t use one.';
      if (x.a.out) return '% This simulator supports "access-class ... in" only.';
      generic(x);
    } },
    { p: 'login [local]', single: 1, h: x => (x.sec === 'line con 0' && !x.no && !x.a.local ? '% This simulator supports "login local" on the console, not a line password.' : x.no ? x.c.set(x.sec, 'no login') : generic(x)) },
    { p: 'transport input {ssh|telnet|all|none|ssh telnet|telnet ssh}', single: 1, h: x => x.sec === 'line con 0' ? '% "transport input" applies to the VTY lines here.' : generic(x.a.ssh && x.a.telnet ? { ...x, w: ['transport', 'input', 'all'] } : x) },
    { p: 'password <rest:line>', g: UNSUP, why: 'Use "login local" with a username.' },
    { p: 'logging synchronous', g: STORED }, { p: 'exec-timeout <m:0-35791> [<s:0-2147483>]', g: STORED, single: 1 },
    { p: 'history size <n:0-256>', g: STORED, single: 1 }, { p: 'transport output <rest:line>', g: STORED, single: 1 },
    { p: '{privilege|stopbits|session-timeout|length|width|rotary|autocommand|speed|no-exec|exec|ipv6|authorization|accounting} [<rest:line>]', g: UNSUP },
  ],
};

const cache = new Map();
export function configGrammar(mode, caps) {
  const k = mode + '|' + caps;
  if (!cache.has(k)) cache.set(k, new Grammar(COMMANDS[mode].filter(c => !c.c || [...c.c].some(l => caps.includes(l)))));
  return cache.get(k);
}
export const MODE_PROMPT = { g: 'config', if: 'config-if', vlan: 'config-vlan', ospf: 'config-router', pool: 'dhcp-config', acls: 'config-std-nacl', acle: 'config-ext-nacl', line: 'config-line' };

// Run one configuration line. st = {mode, secs} is updated in place.
// Returns {out: string[], err: null | {type, pos, names}, stored, unsup, banner, bad}
export function execConfig(dev, st, text, opt = {}) {
  const caps = capsOf(dev.model), res = { out: [], err: null, stored: null, unsup: null, bad: false };
  let off = /^\s*/.exec(text)[0].length, body = text.slice(off), no = false;
  const nm = /^no(\s+|$)/i.exec(body);
  if (nm) { no = true; off += nm[0].length; body = body.slice(nm[0].length); }
  if (!body.trim()) { res.err = { type: 'incomplete' }; return res; }
  let mode = st.mode, m = configGrammar(mode, caps).match(body, no);
  if (mode !== 'g') {
    // Global commands also work from a submode. The closer spelling wins, even when the rest of the line is wrong,
    // so "ip route ..." is never read as "ip route-cache ...".
    const g = configGrammar('g', caps).match(body, no), typed = body.trim().toLowerCase().split(/\s+/);
    const close = r => { let n = 0; while (n < typed.length && r.words?.[n]?.toLowerCase() === typed[n]) n++; return n; };
    if ((m.err && !g.err) || close(g) > close(m)) { m = g; mode = 'g'; }
  }
  if (m.err) { res.err = { type: m.err, pos: m.pos === undefined ? undefined : m.pos + off, names: m.names }; return res; }
  // "no" with its value left off. Only commands that can do without it accept that.
  if (m.short && m.cmd.h && !m.cmd.single && !m.cmd.bare && m.cmd.g !== UNSUP) { res.err = { type: 'incomplete' }; return res; }
  const word = (no ? 'no ' : '') + m.words.join(' ');
  if (m.cmd.g === UNSUP) {
    res.unsup = `% "${text.trim()}" is a real IOS command, but this simulator doesn't support it.${m.cmd.why ? ' ' + m.cmd.why : ''} Nothing was changed.`;
    return res;
  }
  if (mode === 'g' && st.mode !== 'g') { st.mode = 'g'; st.secs = ['']; }
  let first = true;
  for (const sec of [...st.secs]) {
    const x = { c: dev.cfg, sec, a: m.args, w: [...m.words], no, cmd: m.cmd, caps, dev: opt.offline ? null : dev, net: opt.net, out: res.out, quiet: opt.quiet || !first };
    const r = (m.cmd.h || generic)(x);
    first = false;
    if (typeof r === 'string') { res.out.push(r); res.bad = true; continue; }
    if (r?.stop) { res.out.push(r.stop); res.bad = true; break; }
    if (r?.enter) { st.mode = r.enter.mode; st.secs = r.enter.secs; break; }
    if (r?.banner) res.banner = r.banner;
  }
  if (m.cmd.g === STORED && !res.bad) res.stored = word;
  return res;
}

// Apply many lines: reference configs, rollback proof, file import. Returns the lines that failed.
export function applyLines(dev, lines, opt = {}) {
  const st = { mode: 'g', secs: [''] }, bad = [];
  for (const raw of lines) {
    const t = raw.trim();
    if (!t || t[0] === '!') continue;
    if (t === 'end' || t === 'exit') { st.mode = 'g'; st.secs = ['']; continue; }
    const r = execConfig(dev, st, t, { quiet: true, ...opt });
    if (r.err || r.unsup || r.bad) bad.push({ line: t, why: r.err ? r.err.type : r.unsup || r.out.join(' ') });
  }
  return bad;
}
export const applyOffline = (dev, lines) => applyLines(dev, lines, { offline: true });
