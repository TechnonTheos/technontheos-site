// Turns a device's configuration lines into typed settings for the solver.
import { ip2n, ip6n, parseVlans, mask2len, parseMac } from './util.js';
import { portNum } from './grammar.js';

// --- access lists ---
function parseAce(line, ext) {
  const w = line.split(' '), seq = +w.shift(), e = { seq, text: line.replace(/^\d+ /, ''), permit: w.shift() === 'permit', proto: 'ip' };
  const addr = () => {
    const a = w.shift();
    if (a === 'any') return { n: 0, w: 0xffffffff };
    if (a === 'host') return { n: ip2n(w.shift()), w: 0 };
    const n = ip2n(a);
    if (w.length && ip2n(w[0]) !== null) return { n, w: ip2n(w.shift()) };
    return { n, w: 0 };
  };
  const ports = () => {
    if (!/^(eq|gt|lt|neq|range)$/.test(w[0] || '')) return null;
    const op = w.shift(), a = portNum(w.shift());
    return op === 'range' ? { op, a, b: portNum(w.shift()) } : { op, a };
  };
  if (ext) {
    e.proto = w.shift();
    e.src = addr(); e.sp = ports(); e.dst = addr(); e.dp = ports();
  } else e.src = addr();
  for (const x of w) {
    if (x === 'established') e.est = true;
    else if (/^(echo|echo-reply|unreachable|time-exceeded)$/.test(x)) e.icmp = x;
  }
  return e;
}
const hit = (a, ip) => ((ip ^ a.n) & ~a.w) >>> 0 === 0;
function portHit(p, v) {
  if (!p) return true;
  if (v === undefined) return false;
  if (p.op === 'eq') return v === p.a;
  if (p.op === 'neq') return v !== p.a;
  if (p.op === 'gt') return v > p.a;
  if (p.op === 'lt') return v < p.a;
  return v >= p.a && v <= p.b;
}
// pkt: {src, dst, proto, sport, dport, icmp, est}. Returns {permit, ace|null}.
// An access list that isn't defined, or has no entries, permits everything on an interface.
export function aclCheck(acl, pkt) {
  if (!acl || !acl.aces.length) return { permit: true, ace: null, undefinedAcl: true };
  for (const e of acl.aces) {
    if (e.proto !== 'ip' && e.proto !== pkt.proto) continue;
    if (!hit(e.src, pkt.src) || (e.dst && !hit(e.dst, pkt.dst))) continue;
    if (!portHit(e.sp, pkt.sport) || !portHit(e.dp, pkt.dport)) continue;
    if (e.est && !pkt.est) continue;
    if (e.icmp && e.icmp !== pkt.icmp) continue;
    return { permit: e.permit, ace: e };
  }
  return { permit: false, ace: null };
}

// --- one interface ---
function compileIf(name, lines, c) {
  const f = {
    name, desc: '', shut: false, l2: c.isL2(name), ip: null, mask: null, len: null, helpers: [], aclIn: null, aclOut: null, nat: null,
    relayTrust: false, ospf: {}, hsrpV: 1, hsrp: new Map(), bw: null, speed: null, tag: null, native: false, noCdp: false, poe: true,
    mode: 'dynamic auto', access: 1, nativeVlan: 1, allowed: null, noneg: false, encap: null, voice: null,
    ps: { on: false, max: 1, viol: 'shutdown', sticky: false, stickyMacs: [], macs: [] },
    v6: [], v6on: false, portfast: false, bpduguard: null, cost: null, pprio: 128, ch: null, trust: false,
  };
  const grp = g => { if (!f.hsrp.has(+g)) f.hsrp.set(+g, { g: +g, vip: null, prio: 100, preempt: false, on: false }); return f.hsrp.get(+g); };
  for (const l of lines) {
    const w = l.split(' ');
    switch (w[0]) {
      case 'description': f.desc = l.slice(12); break;
      case 'shutdown': f.shut = true; break;
      case 'bandwidth': f.bw = +w[1]; break;
      case 'speed': f.speed = +w[1]; break;
      case 'encapsulation': f.tag = +w[2]; f.native = w[3] === 'native'; break;
      case 'channel-group': f.ch = { n: +w[1], mode: w[3] }; break;
      case 'power': f.poe = w[2] !== 'never'; break;
      case 'no': if (l === 'no cdp enable') f.noCdp = true; break;
      case 'ip':
        if (w[1] === 'address') { f.ip = ip2n(w[2]); f.mask = ip2n(w[3]); f.len = mask2len(f.mask); }
        else if (w[1] === 'helper-address') f.helpers.push(ip2n(w[2]));
        else if (w[1] === 'access-group') { if (w[3] === 'in') f.aclIn = w[2]; else f.aclOut = w[2]; }
        else if (w[1] === 'nat') f.nat = w[2];
        else if (l === 'ip dhcp snooping trust') f.trust = true;
        else if (l === 'ip dhcp relay information trusted') f.relayTrust = true;
        else if (w[1] === 'ospf') {
          if (w[3] === 'area') { f.ospf.pid = +w[2]; f.ospf.area = +w[4]; }
          else if (w[2] === 'network') f.ospf.net = w[3] === 'broadcast' ? 'broadcast' : 'p2p';
          else f.ospf[{ cost: 'cost', priority: 'prio', 'hello-interval': 'hello', 'dead-interval': 'dead' }[w[2]]] = +w[3];
        }
        break;
      case 'ipv6':
        if (l === 'ipv6 enable') f.v6on = true;
        else if (w[1] === 'address') { const [a, n] = w[2].split('/'); f.v6.push({ ip: ip6n(a), len: n === undefined ? 64 : +n, ll: w[3] === 'link-local', eui: w[3] === 'eui-64' }); }
        break;
      case 'standby': {
        if (w[1] === 'version') { f.hsrpV = +w[2]; break; }
        const g = grp(w[1]);
        if (w[2] === 'ip') { g.on = true; g.vip = w[3] ? ip2n(w[3]) : null; }
        else if (w[2] === 'priority') g.prio = +w[3];
        else if (w[2] === 'preempt') g.preempt = true;
        break;
      }
      case 'switchport':
        if (w[1] === 'mode') f.mode = w.slice(2).join(' ');
        else if (w[1] === 'access') f.access = +w[3];
        else if (w[1] === 'voice') f.voice = +w[3];
        else if (w[1] === 'nonegotiate') f.noneg = true;
        else if (w[1] === 'trunk') {
          if (w[2] === 'native') f.nativeVlan = +w[4];
          else if (w[2] === 'allowed') f.allowed = w[4] === 'none' ? new Set() : parseVlans(w[4]);
          else f.encap = w[3];
        } else if (w[1] === 'port-security') {
          if (w.length === 2) f.ps.on = true;
          else if (w[2] === 'maximum') f.ps.max = +w[3];
          else if (w[2] === 'violation') f.ps.viol = w[3];
          else if (w[3] === 'sticky') { if (w[4]) f.ps.stickyMacs.push(parseMac(w[4])); else f.ps.sticky = true; }
          else f.ps.macs.push(parseMac(w[3]));
        }
        break;
      case 'spanning-tree':
        if (w[1] === 'portfast') f.portfast = true;
        else if (w[1] === 'bpduguard') f.bpduguard = w[2] === 'enable';
        else if (w[1] === 'cost') f.cost = +w[2];
        else if (w[1] === 'port-priority') f.pprio = +w[2];
        break;
      default:
    }
  }
  return f;
}

export function compile(cfg, caps) {
  const g = cfg.lines(''), isR = caps === 'R';
  const c = {
    ver: cfg.ver, name: cfg.get('', 'hostname') || '', ifs: new Map(), vlans: new Map([[1, 'default']]),
    routing: isR ? !g.includes('no ip routing') : g.includes('ip routing'), gw: null, statics: [], acls: new Map(), ospf: null,
    pools: [], excluded: [], snoop: g.includes('ip dhcp snooping'), snoopVlans: new Set(), opt82: !g.includes('no ip dhcp snooping information option'),
    relayTrustAll: g.includes('ip dhcp relay information trust-all'), natList: [], natStatic: [], cdp: !g.includes('no cdp run'), lldp: g.includes('lldp run'),
    stpMode: cfg.get('', 'spanning-tree mode') || 'pvst', stpPrio: new Map(), pfDefault: g.includes('spanning-tree portfast default'),
    bgDefault: g.includes('spanning-tree portfast bpduguard default'), dnsServers: [], lookup: !g.includes('no ip domain-lookup'), domain: cfg.get('', 'ip domain-name') || '',
    enable: cfg.get('', 'enable secret 5') || null, users: new Map(), v6routing: g.includes('ipv6 unicast-routing'), statics6: [], ntp: [], syslog: [], rsa: cfg.rsa, vty: [], conLogin: cfg.has('line con 0', 'login local'), banner: null, warn: [],
  };
  for (const l of g) {
    const w = l.split(' ');
    if (l.startsWith('username ')) c.users.set(w[1], { priv: +(/privilege (\d+)/.exec(l)?.[1] ?? 1), secret: /secret 5 (\S+)/.exec(l)?.[1] || null });
    else if (l.startsWith('ip default-gateway ')) c.gw = ip2n(w[2]);
    else if (l.startsWith('ip name-server ')) c.dnsServers.push(ip2n(w[2]));
    else if (l.startsWith('ip dhcp excluded-address ')) c.excluded.push([ip2n(w[3]), ip2n(w[4] || w[3])]);
    else if (l.startsWith('ip dhcp snooping vlan ')) c.snoopVlans = parseVlans(w[4]) || new Set();
    else if (l.startsWith('spanning-tree vlan ')) for (const v of parseVlans(w[2])) c.stpPrio.set(v, +w[4]);
    else if (l.startsWith('banner motd ')) c.banner = l.slice(12).replace(/^\^C|\^C$/g, '');
    else if (l.startsWith('ipv6 route ')) {
      const [n, len] = w[2].split('/'), r = { net: ip6n(n), len: +len, nh: null, if: null, ad: 1 };
      let i = 3;
      if (ip6n(w[i]) === null) r.if = w[i++];
      if (w[i] && ip6n(w[i]) !== null) r.nh = ip6n(w[i++]);
      if (w[i]) r.ad = +w[i];
      c.statics6.push(r);
    } else if (l.startsWith('ntp server ')) c.ntp.push(ip2n(w[2]));
    else if (/^logging (host )?\d+\.\d+\.\d+\.\d+$/.test(l)) c.syslog.push(ip2n(w.at(-1)));
    else if (l.startsWith('ip route ')) {
      const r = { net: ip2n(w[2]), mask: ip2n(w[3]), len: mask2len(ip2n(w[3])), nh: null, if: null, ad: 1, text: l };
      let i = 4;
      if (ip2n(w[i]) === null) r.if = w[i++];
      if (w[i] && ip2n(w[i]) !== null) r.nh = ip2n(w[i++]);
      if (w[i] && /^\d+$/.test(w[i])) r.ad = +w[i];
      c.statics.push(r);
    } else if (l.startsWith('ip nat inside source list ')) c.natList.push({ acl: w[5], if: w[7], text: l });
    else if (l.startsWith('ip nat inside source static ')) {
      if (/^(tcp|udp)$/.test(w[5])) c.natStatic.push({ proto: w[5], il: ip2n(w[6]), lp: portNum(w[7]), ig: ip2n(w[8]), gp: portNum(w[9]) });
      else c.natStatic.push({ proto: null, il: ip2n(w[5]), ig: ip2n(w[6]) });
    }
  }
  for (const [s, lines] of cfg.sec) {
    if (s.startsWith('interface ')) { const n = s.slice(10); c.ifs.set(n, compileIf(n, lines, cfg)); }
    else if (s.startsWith('vlan ')) { const v = +s.slice(5); c.vlans.set(v, cfg.get(s, 'name') || 'VLAN' + String(v).padStart(4, '0')); }
    else if (s.startsWith('ip access-list ')) {
      const [, , type, name] = s.split(' '), ext = type === 'extended';
      c.acls.set(name, { name, ext, aces: lines.filter(l => !l.startsWith('remark')).map(l => parseAce(l, ext)) });
    } else if (s.startsWith('ip dhcp pool ')) {
      const p = { name: s.slice(13), net: null, mask: null, gw: null, dns: [], domain: cfg.get(s, 'domain-name') || '' };
      const n = cfg.get(s, 'network')?.split(' ');
      if (n) { p.net = ip2n(n[0]); p.mask = ip2n(n[1]); }
      const gw = cfg.get(s, 'default-router');
      if (gw) p.gw = ip2n(gw);
      p.dns = (cfg.get(s, 'dns-server') || '').split(' ').filter(Boolean).map(ip2n);
      c.pools.push(p);
    } else if (s.startsWith('router ospf ')) {
      const o = { pid: +s.slice(12), rid: null, nets: [], passive: new Set(), active: new Set(), passiveDef: false, ref: 100, dflt: null, paths: 4, redist: [] };
      for (const l of lines) {
        const w = l.split(' ');
        if (w[0] === 'router-id') o.rid = ip2n(w[1]);
        else if (w[0] === 'network') o.nets.push({ n: ip2n(w[1]), w: ip2n(w[2]), area: +w[4] });
        else if (l === 'passive-interface default') o.passiveDef = true;
        else if (w[0] === 'passive-interface') o.passive.add(w[1]);
        else if (w[0] === 'no') o.active.add(w[2]);
        else if (w[0] === 'auto-cost') o.ref = +w[2];
        else if (w[0] === 'default-information') o.dflt = w[2] === 'always' ? 'always' : 'route';
        else if (w[0] === 'maximum-paths') o.paths = +w[1];
        else if (w[0] === 'redistribute') o.redist.push(w[1]);
      }
      c.ospf = o;
    } else if (s.startsWith('line vty ')) {
      const t = cfg.get(s, 'transport input');
      c.vty.push({ acl: cfg.get(s, 'access-class')?.split(' ')[0] || null, login: lines.includes('login local') ? 'local' : lines.includes('no login') ? 'none' : 'line',
        ssh: t === 'ssh' || t === 'all' || (t === undefined && !isR), telnet: t === 'telnet' || t === 'all' || (t === undefined && !isR) });
    }
  }
  // Commands that refer to something that isn't there. Shown in the pre-check.
  for (const f of c.ifs.values()) for (const a of [f.aclIn, f.aclOut]) if (a && !c.acls.has(a)) c.warn.push(`${f.name} uses access list ${a}, which doesn't exist`);
  return c;
}
