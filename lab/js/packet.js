// Packets over the settled network: routing, access lists, NAT, ARP, DHCP, DNS, web and SSH.
import { ip2n, ip6n, n2ip, sameNet, netOf, hash, shortIf } from './util.js';
import { isSwitch } from './models.js';
import { aclCheck } from './compile.js';
import { lookup, nodeKey } from './solve.js';
import { trip6 } from './v6.js';

let nextPort = 1025;

// Who answers ARP for this address on a segment?
export function owner(S, I, ip) {
  const s = I.seg && S.segs.get(I.seg);
  if (!s) return null;
  for (const x of s.ifs) if (x.ip === ip && x !== I) return x;
  const v = s.vips.find(h => h.ip === ip && h.I !== I);
  if (v) return v.I;
  // A router answers for its static NAT addresses, and (proxy ARP) for networks it reaches another way.
  for (const x of s.ifs) if (x !== I && x.D.c && x.nat === 'outside' && x.D.c.natStatic.some(t => t.ig === ip)) return x;
  for (const x of s.ifs) if (x !== I && x.D.c?.routing && x.ip !== null) {
    const r = lookup(x.D.rib, ip);
    if (r && r.len > 0 && !r.nhs.some(h => h.if === x || h.if.null0)) return x;
  }
  return null;
}
export function localTo(S, D, ip) {
  if (ip >>> 24 === 127) return true;
  if (D.l3.some(I => I.up && I.ip === ip)) return true;
  return D.hsrp.some(h => h.state === 'Active' && h.vip === ip);
}
const natHit = (t, p, side) => t.proto === null || (t.proto === p.proto && (side === 'in' ? t.lp === p.sport : t.gp === p.dport));

// Send one packet from D. Returns {ok, at, I, pkt, hops, reason, code, from}
// code: noroute | acl | ttl | arp | notrouting | down; from: address an ICMP error would come from.
export function walk(S, D, pkt, opt = {}) {
  const hops = [];
  let cur = D, inI = null;
  pkt = { ...pkt, ttl: pkt.ttl ?? 64 };
  const fail = (code, reason) => ({ ok: false, at: cur, I: inI, pkt, hops, code, reason, from: inI?.ip ?? null });
  const note = t => { hops[hops.length - 1].notes.push(t); };
  for (let n = 0; n < 40; n++) {
    const name = cur.dev.name, h = { id: cur.dev.id, name, in: inI?.name || null, inIp: inI?.ip ?? null, out: null, notes: [] };
    hops.push(h);
    const c = cur.c;
    if (!cur.on) return fail('down', `${name} is powered off`);
    if (inI && c) {
      if (inI.f?.aclIn) {
        const a = c.acls.get(inI.f.aclIn), r = aclCheck(a, pkt);
        if (r.ace && opt.count !== false) count(cur, a.name, r.ace.seq);
        if (!r.permit) return fail('acl', `${name} drops it inbound on ${inI.name}: access list ${inI.f.aclIn} ${r.ace ? `line ${r.ace.seq} (${r.ace.text})` : 'has no matching permit line'}`);
      }
      if (inI.nat === 'outside') {
        const q = pkt.inner || pkt; // an ICMP error is matched by the packet it quotes
        const st = c.natStatic.find(t => t.ig === pkt.dst && natHit(t, q, 'out'));
        const dy = !st && cur.dev.rt.nat.find(t => t.ig === pkt.dst && t.gp === q.dport && t.proto === q.proto);
        const to = st ? { ip: st.il, port: st.proto ? st.lp : pkt.dport } : dy ? { ip: dy.il, port: dy.lp } : null;
        if (to) { note(`NAT changes the destination from ${n2ip(pkt.dst)} to ${n2ip(to.ip)}`); pkt = { ...pkt, dst: to.ip, dport: to.port }; }
      }
    }
    if (localTo(S, cur, pkt.dst)) return { ok: true, at: cur, I: inI, pkt, hops };
    if (inI && c && !c.routing) return fail('notrouting', `${name} isn't routing (no "ip routing"), so it drops a packet meant for ${n2ip(pkt.dst)}`);
    if (inI && !c) return fail('notrouting', `${name} isn't a router`);
    if (inI && --pkt.ttl <= 0) return fail('ttl', `The packet ran out of hops at ${name}`);
    const r = lookup(cur.rib, pkt.dst);
    if (!r) {
      const why = !cur.l3.some(I => I.up && I.ip !== null) ? (cur.l3[0]?.why ? `${name} has no working connection: ${cur.l3[0].why}` : `${name} has no address`)
        : `${name} has no route to ${n2ip(pkt.dst)}`;
      return fail('noroute', why);
    }
    const nh = r.nhs[r.nhs.length > 1 ? hash(`${Math.min(pkt.src ?? 0, pkt.dst)}-${Math.max(pkt.src ?? 0, pkt.dst)}-${name}`) % r.nhs.length : 0], out = nh.if;
    if (out.null0) { h.out = 'Null0'; return fail('noroute', `${name} has a route for ${n2ip(pkt.dst)} that points to Null0, so it discards the packet`); }
    if (pkt.src === null || pkt.src === undefined) pkt.src = out.ip;
    h.out = out.name;
    h.route = r;
    const target = nh.ip ?? pkt.dst;
    h.nh = nh.ip;
    if (c && inI?.nat === 'inside' && out.nat === 'outside') {
      const t = natOut(S, cur, pkt, out, opt);
      if (t) { note(`NAT changes the source from ${n2ip(pkt.src)} to ${n2ip(t.src)}`); pkt = { ...pkt, ...t }; }
      else if (c.natList.length) note(`No NAT rule matches ${n2ip(pkt.src)}, so it leaves with its inside address`);
    }
    if (c && inI && out.f?.aclOut) {
      const a = c.acls.get(out.f.aclOut), x = aclCheck(a, pkt);
      if (x.ace && opt.count !== false) count(cur, a.name, x.ace.seq);
      if (!x.permit) return fail('acl', `${name} drops it outbound on ${out.name}: access list ${out.f.aclOut} ${x.ace ? `line ${x.ace.seq} (${x.ace.text})` : 'has no matching permit line'}`);
    }
    const N = owner(S, out, target);
    if (!N) {
      const what = nh.ip ? (r.proto === 'G' ? `its gateway ${n2ip(target)}` : `the next hop ${n2ip(target)}`) : n2ip(target);
      return fail('arp', `Nothing answers for ${what} on ${shortIf(out.name)} of ${name}${out.l2why ? `: ${out.l2why}` : ''}`);
    }
    arp(cur, target, N, out);
    if (pkt.src && sameNet(pkt.src, N.ip ?? 0, N.mask ?? 0xffffffff)) arp(N.D, pkt.src, out, N);
    cur = N.D;
    inI = N;
  }
  return fail('ttl', 'The packet went round in a loop until it ran out of hops');
}
function count(D, acl, seq) {
  const m = (D.dev.rt.acl[acl] ||= {});
  m[seq] = (m[seq] || 0) + 1;
}
function arp(D, ip, N, I) {
  D.dev.rt.arp[n2ip(ip)] = { mac: N.mac, if: I.name, t: Date.now() };
}
function natOut(S, D, pkt, out, opt) {
  const c = D.c, st = c.natStatic.find(t => t.il === pkt.src && natHit(t, pkt, 'in'));
  if (st) return { src: st.ig, sport: st.proto ? st.gp : pkt.sport };
  for (const l of c.natList) {
    if (l.if !== out.name) continue;
    const a = c.acls.get(l.acl), r = a && a.aces.length ? aclCheck(a, pkt) : { permit: false };
    if (r.ace && opt.count !== false) count(D, a.name, r.ace.seq);
    if (!r.permit) continue;
    const tab = D.dev.rt.nat;
    let e = tab.find(t => t.il === pkt.src && t.lp === pkt.sport && t.proto === pkt.proto && t.og === pkt.dst && t.op === pkt.dport);
    if (!e) {
      let gp = pkt.sport;
      while (tab.some(t => t.proto === pkt.proto && t.gp === gp)) gp++;
      e = { proto: pkt.proto, il: pkt.src, lp: pkt.sport, ig: out.ip, gp, og: pkt.dst, op: pkt.dport };
      tab.push(e);
      if (tab.length > 200) tab.shift();
    }
    e.ig = out.ip;
    return { src: e.ig, sport: e.gp };
  }
  return null;
}

// Could an ICMP error sent by the failing device reach the sender?
function errorReaches(S, r, src, to) {
  if (r.from === null || !r.at.c) return false;
  const b = walk(S, r.at, { src: r.from, dst: to, proto: 'icmp', icmp: r.code === 'ttl' ? 'time-exceeded' : 'unreachable', inner: { proto: r.pkt.proto, dport: r.pkt.sport } }, { count: false });
  return b.ok && b.at === src;
}

// There and back. pkt fields: proto, dport, icmp. Returns a plain result for the CLI and Explain.
export function trip(S, D, dst, o = {}) {
  if (typeof dst === 'bigint') return trip6(S, D, dst, o);
  if (typeof dst !== 'number') throw new Error('trip() needs a parsed address'); // a missing address must never look like a success
  const proto = o.proto || 'icmp', sport = o.sport || nextPort++ % 60000 + 1024;
  const base = { src: o.src ?? null, dst, proto, sport, ttl: o.ttl, icmp: proto === 'icmp' ? 'echo' : undefined };
  base.dport = proto === 'icmp' ? sport : o.dport;
  const f = walk(S, D, base, o);
  const out = { ok: false, fwd: f.hops, back: [], reason: '', stage: 'out', code: f.code, icmpFrom: null, at: f.at, last: f };
  if (!f.ok) {
    out.reason = f.reason;
    if (['noroute', 'acl', 'ttl'].includes(f.code) && f.at !== D && f.pkt.src !== null) {
      // The error goes to the address the failing router saw, which may be a translated one.
      if (errorReaches(S, f, D, f.pkt.src)) out.icmpFrom = f.from;
    }
    return out;
  }
  if (o.accept) {
    const why = o.accept(f.at, f);
    if (why) return { ...out, reason: why.reason, code: why.code, stage: 'service' };
  }
  if (o.oneWay) return { ...out, ok: true };
  if (f.at === D) return { ...out, ok: true };
  const b = walk(S, f.at, { src: f.pkt.dst, dst: f.pkt.src, proto, sport: f.pkt.dport, dport: f.pkt.sport, icmp: proto === 'icmp' ? 'echo-reply' : undefined, est: proto === 'tcp' }, o);
  out.back = b.hops;
  out.stage = 'back';
  out.srcIp = f.hops.length ? base.src ?? null : null;
  if (!b.ok) return { ...out, code: b.code, reason: `The request arrived at ${f.at.dev.name}, but the reply was lost. ${b.reason}`, backFail: true };
  if (b.at !== D) return { ...out, code: 'lost', reason: `The reply went to ${b.at.dev.name} instead of back to ${D.dev.name}`, backFail: true };
  return { ...out, ok: true, replyFrom: b.pkt.src, ttl: 128 - (b.hops.length - 1) };
}
export const ping = (S, D, dst, o = {}) => trip(S, D, dst, { ...o, proto: 'icmp' });

// Hop list for traceroute: the address each router answers with, or null for no answer.
export function trace(S, D, dst, src = null, max = 30) {
  const out = [];
  for (let t = 1; t <= max; t++) {
    const r = ping(S, D, dst, { ttl: t, src, count: false });
    if (r.ok) { out.push({ ip: r.replyFrom ?? dst, done: true }); return { hops: out, ok: true, last: r }; }
    if (r.code === 'ttl' && !r.backFail) { out.push({ ip: r.icmpFrom }); continue; }
    if (r.icmpFrom) { out.push({ ip: r.icmpFrom, bad: true }); return { hops: out, ok: false, last: r }; }
    out.push({ ip: null });
    return { hops: out, ok: false, last: r };
  }
  return { hops: out, ok: false, last: null };
}

// --- services ---
export function dnsQuery(S, D, name, server) {
  if (!server) return { ok: false, reason: `${D.dev.name} has no DNS server set` };
  const r = trip(S, D, server, { proto: 'udp', dport: 53, accept: X => {
    if (X.kind === 'server' && X.dev.host.services.dns.on) return null;
    return { code: 'noservice', reason: `${X.dev.name} isn't running DNS` };
  } });
  if (!r.ok) return { ok: false, reason: `DNS server ${n2ip(server)} didn't answer. ${r.reason}`, trip: r };
  const X = r.at, rec = X.dev.host.services.dns.records.find(x => x.name.toLowerCase() === name.toLowerCase().replace(/\.$/, ''));
  if (!rec) return { ok: false, nx: true, reason: `${X.dev.name} has no record for ${name}`, trip: r, server: X.dev.name };
  return { ok: true, ip: ip2n(rec.ip), trip: r, server: X.dev.name };
}
export function resolve(S, D, text) {
  const n = ip2n(text) ?? ip6n(text);
  if (n !== null) return { ok: true, ip: n };
  const servers = D.c ? (D.c.lookup ? D.c.dnsServers : []) : [D.l3[0]?.dns].filter(Boolean);
  if (!servers.length) return { ok: false, reason: D.c ? 'No name server is set' : `${D.dev.name} has no DNS server` };
  let last = null;
  for (const s of servers) { last = dnsQuery(S, D, text, s); if (last.ok) return last; }
  return last;
}
export function web(S, D, url) {
  const bare = url.trim().replace(/^https?:\/\//i, ''), v6 = /^\[([^\]]+)\]/.exec(bare), host = v6 ? v6[1] : bare.replace(/[/:].*$/, '');
  if (!host) return { ok: false, reason: 'Type an address or a name.' };
  if (/^https:/i.test(url.trim())) return { ok: false, reason: 'This simulator serves web pages over http:// only.' };
  const a = resolve(S, D, host);
  if (!a.ok) return { ok: false, stage: 'dns', reason: a.reason, trip: a.trip };
  const r = trip(S, D, a.ip, { proto: 'tcp', dport: 80, accept: X => {
    if (X.kind === 'server' && X.dev.host.services.http.on) return null;
    return { code: 'refused', reason: `${X.dev.name} refused the connection, because it isn't running a web server` };
  } });
  if (!r.ok) return { ok: false, stage: 'tcp', ip: a.ip, reason: r.reason, trip: r };
  const h = r.at.dev.host.services.http;
  return { ok: true, ip: a.ip, title: h.title, text: h.text, server: r.at.dev.name, trip: r };
}

// Management services on a server: NTP (123), syslog (514) and TFTP (69).
const UDP = { ntp: 123, syslog: 514, tftp: 69 };
export function service(S, D, dst, what) {
  return trip(S, D, dst, { proto: 'udp', dport: UDP[what], count: false, accept: X => (X.kind === 'server' && X.dev.host.services[what]?.on ? null : { code: 'noservice', reason: `${X.dev.name} isn't running ${what === 'syslog' ? 'a syslog server' : what.toUpperCase()}` }) });
}
export const ntpSource = (S, D) => D.c.ntp.find(a => service(S, D, a, 'ntp').ok) ?? null;

// SSH or Telnet to a network device. The caller still has to log in.
export function remote(S, D, dst, proto = 'ssh', src = null, o = {}) {
  return trip(S, D, dst, { ...o, proto: 'tcp', dport: proto === 'ssh' ? 22 : 23, src, accept: (X, f) => {
    const no = reason => ({ code: 'refused', reason });
    if (!X.c) return no(`${X.dev.name} doesn't accept ${proto.toUpperCase()}`);
    if (X.dev.provider) return no(`${X.dev.name} is managed by the provider`);
    if (proto === 'ssh' && !X.c.rsa) return no(`${X.dev.name} has no RSA key, so SSH is off`);
    const v = X.c.vty[0];
    const closed = { code: 'closed', reason: `The VTY lines on ${X.dev.name} don't allow ${proto.toUpperCase()}` };
    if (!v) return closed;
    if (v.acl && typeof dst !== 'bigint') { // an IPv4 access class doesn't filter IPv6
      const a = X.c.acls.get(v.acl), r = aclCheck(a, f.pkt);
      if (r.ace && o.count !== false) count(X, v.acl, r.ace.seq);
      if (!r.permit) return no(`${X.dev.name} refuses ${n2ip(f.pkt.src)}: VTY access list ${v.acl} permits other addresses only`);
    }
    if (!v[proto]) return closed;
    if (proto === 'ssh' && v.login !== 'local') return no(`The VTY lines on ${X.dev.name} need "login local" for SSH`);
    return null;
  } });
}

// --- Layer 2 path between two switch nodes: [{key, in, out}] ---
export function l2path(S, from, to) {
  if (from === to) return [{ key: from, in: null, out: null }];
  const prev = new Map([[from, null]]), q = [from];
  while (q.length) {
    const k = q.shift();
    for (const e of S.adj.get(k) || []) {
      if (prev.has(e.to)) continue;
      prev.set(e.to, { k, e });
      if (e.to === to) {
        const path = [];
        for (let x = to, out = null; x;) {
          const p = prev.get(x);
          path.unshift({ key: x, in: p ? p.e.peerPort : null, out });
          out = p ? p.e.port : null;
          x = p?.k;
        }
        return path;
      }
      q.push(e.to);
    }
  }
  return null;
}

// --- DHCP ---
// Look for a server that can answer this client. Doesn't change anything.
export function discover(S, D) {
  const I = D.l3[0], why = [];
  if (!I || !I.up) return { ok: false, why: [I?.why || 'It has no working connection'] };
  if (!I.seg) return { ok: false, why: [I.l2why || 'Its switch port isn\'t passing traffic'] };
  const sg = S.segs.get(I.seg), req = { src: 0, dst: 0xffffffff, proto: 'udp', sport: 68, dport: 67 };
  const cand = [];
  for (const X of sg.ifs) {
    if (X === I) continue;
    if (X.D.kind === 'server' && X.D.dev.host.services.dhcp.on && X.ip) cand.push({ X, type: 'server', order: 0 });
    else if (X.D.c && X.ip) {
      if (X.D.c.pools.some(p => p.net !== null && sameNet(p.net, X.ip, p.mask) )) cand.push({ X, type: 'pool', order: 1 });
      if (X.f?.helpers.length && X.D.c.routing) cand.push({ X, type: 'relay', order: 2 });
    }
  }
  cand.sort((a, b) => a.order - b.order);
  if (!cand.length) why.push(`No DHCP server or relay is on its network${I.vlan ? ` (VLAN ${I.vlan})` : ''}`);
  for (const { X, type } of cand) {
    const blocked = snoopBlock(S, I, X, type !== 'server');
    if (blocked) { if (!why.includes(blocked)) why.push(blocked); continue; }
    if (X.f?.aclIn) {
      const r = aclCheck(X.D.c.acls.get(X.f.aclIn), req);
      if (!r.permit) { why.push(`Access list ${X.f.aclIn} on ${X.D.dev.name} drops DHCP requests`); continue; }
    }
    if (type === 'server') {
      const p = serverPool(X.D, X.ip);
      if (p) { const ip = pickIp(S, X.D, p, I.mac); if (ip) return offer(X.D, p, ip, X.ip, null); why.push(`${X.D.dev.name} has no free address in ${p.name}`); } else why.push(`${X.D.dev.name} has no scope for this network`);
    } else if (type === 'pool') {
      const p = X.D.c.pools.find(q => q.net !== null && sameNet(q.net, X.ip, q.mask)), ip = pickIp(S, X.D, p, I.mac);
      if (ip) return offer(X.D, p, ip, X.ip, null);
      why.push(`Pool ${p.name} on ${X.D.dev.name} has no free address`);
    } else for (const h of X.f.helpers) {
      const f = walk(S, X.D, { src: X.ip, dst: h, proto: 'udp', sport: 67, dport: 67 }, { count: false });
      const say = `${X.D.dev.name} relays to ${n2ip(h)}`;
      if (!f.ok) { why.push(`${say}, but it never gets there. ${f.reason}`); continue; }
      const p = f.at.kind === 'server' ? (f.at.dev.host.services.dhcp.on ? serverPool(f.at, X.ip) : null) : f.at.c?.pools.find(q => q.net !== null && sameNet(q.net, X.ip, q.mask));
      if (!p) { why.push(`${say}, but ${f.at.dev.name} has no scope for ${n2ip(netOf(X.ip, X.mask))}`); continue; }
      const b = walk(S, f.at, { src: h, dst: X.ip, proto: 'udp', sport: 67, dport: 67 }, { count: false });
      if (!b.ok || b.at !== X.D) { why.push(`${say}, but the answer can't get back. ${b.reason || ''}`); continue; }
      const ip = pickIp(S, f.at, p, I.mac);
      if (!ip) { why.push(`Pool ${p.name} on ${f.at.dev.name} has no free address`); continue; }
      return offer(f.at, p, ip, h, X);
    }
  }
  return { ok: false, why };
}
const offer = (D, p, ip, server, relay) => ({ ok: true, D, pool: p, ip, server, relay });
const serverPool = (D, ip) => {
  const p = D.dev.host.services.dhcp.pools.find(q => sameNet(ip2n(q.net), ip, ip2n(q.mask)));
  return p && { name: p.name, net: ip2n(p.net), mask: ip2n(p.mask), gw: ip2n(p.gw), dns: p.dns ? [ip2n(p.dns)] : [], domain: p.domain || '', start: ip2n(p.start), max: p.max };
};
function pickIp(S, D, p, mac) {
  const L = D.dev.rt.leases, had = L[mac];
  const lo = p.start ?? netOf(p.net, p.mask) + 1, hi = p.start ? p.start + (p.max || 254) - 1 : (p.net | ~p.mask) >>> 0;
  const last = Math.min(hi, ((p.net | ~p.mask) >>> 0) - 1), ex = D.c?.excluded || [];
  const free = n => !ex.some(([a, b]) => n >= a && n <= b) && n !== p.gw;
  if (had && had.pool === p.name && had.ip >= lo && had.ip <= last && free(had.ip)) return had.ip;
  const used = new Set(Object.values(L).map(x => x.ip));
  // A server pings an address before offering it, so one that is already in use is skipped.
  const taken = S.inUse ||= new Map([...S.d.values()].flatMap(X => X.l3.filter(I => I.up && I.ip !== null).map(I => [I.ip, I.mac])));
  for (let n = lo; n <= last; n++) if (free(n) && !used.has(n) && (taken.get(n) ?? mac) === mac) return n;
  return null;
}
// DHCP snooping drops server answers that arrive on an untrusted port.
function snoopBlock(S, I, X, ios) {
  if (!I.node || !X.node) return null;
  const path = l2path(S, X.node, I.node);
  if (!path) return 'There is no Layer 2 path to the DHCP server';
  for (let i = 0; i < path.length; i++) {
    const [id, v] = path[i].key.split('#'), D = S.d.get(id), c = D.c;
    if (!c.snoop || !c.snoopVlans.has(+v)) continue;
    const port = path[i].in || (X.node === path[i].key ? X.swPort : null);
    if (port && !c.ifs.get(port).trust) return `DHCP snooping on ${D.dev.name} drops the server's answer, because ${shortIf(port)} isn't trusted`;
    if (ios && c.opt82 && path[i].key === I.node && !(X.D.c.relayTrustAll || X.f?.relayTrust)) {
      return `${D.dev.name} adds option 82 to DHCP requests and ${X.D.dev.name} rejects them. Use "no ip dhcp snooping information option" on ${D.dev.name}`;
    }
  }
  return null;
}

// Ask for an address and store the answer. Returns {ok, lease, why}
export function renew(S, D) {
  const r = discover(S, D), dev = D.dev;
  for (const X of S.d.values()) if (X.c?.snoop) delete X.dev.rt.snoop[D.l3[0].mac];
  if (!r.ok) { dev.rt.lease = null; dev.rt.dhcpWhy = r.why; return { ok: false, why: r.why }; }
  const mac = D.l3[0].mac, I = D.l3[0];
  r.D.dev.rt.leases[mac] = { ip: r.ip, pool: r.pool.name, client: dev.id, t: Date.now() };
  dev.rt.lease = { ip: r.ip, mask: r.pool.mask, gw: r.pool.gw, dns: r.pool.dns[0] ?? null, domain: r.pool.domain, server: r.server, t: Date.now() };
  dev.rt.dhcpWhy = null;
  if (I.node && I.swPort) {
    const [id, v] = I.node.split('#'), X = S.d.get(id);
    if (X.c?.snoop && X.c.snoopVlans.has(+v) && !X.c.ifs.get(I.swPort)?.trust) X.dev.rt.snoop[mac] = { ip: r.ip, vlan: +v, port: I.swPort, t: Date.now() };
  }
  return { ok: true, lease: dev.rt.lease };
}

// Which port leads to each device on a switch: the MAC address table.
export function macTable(S, D) {
  const out = [];
  if (!isSwitch(D.kind) || !D.on) return out;
  for (const v of D.stp.keys()) {
    const k = nodeKey(D.dev.id, v), sg = S.segs.get(S.segOf(k));
    if (!sg) continue;
    const toward = new Map(), q = [];
    for (const e of S.adj.get(k)) { toward.set(e.to, e.port); q.push(e.to); }
    toward.set(k, null);
    while (q.length) {
      const x = q.shift();
      for (const e of S.adj.get(x)) if (!toward.has(e.to)) { toward.set(e.to, toward.get(x)); q.push(e.to); }
    }
    for (const I of sg.ifs) {
      const own = I.node === k ? I.swPort : toward.get(I.node);
      if (I.D === D || !own) continue;
      const f = D.c.ifs.get(own), st = f.ps.on ? 'STATIC' : 'DYNAMIC';
      out.push({ vlan: v, mac: I.mac, type: st, port: own, id: I.id });
    }
    for (const h of sg.vips) {
      const I = h.I, own = I.node === k ? I.swPort : toward.get(I.node);
      if (I.D !== D && own) out.push({ vlan: v, mac: h.mac, type: 'DYNAMIC', port: own, id: I.id });
    }
  }
  return out;
}
