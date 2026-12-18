// IPv6: addresses, address autoconfiguration from router advertisements, static routes, and packets.
// Addresses are BigInt here. IPv4 addresses are ordinary numbers, so the two never mix.
import { ip6n, n6ip, hash, shortIf } from './util.js';

const top = (ip, len) => ip >> BigInt(128 - len);
export const net6 = (ip, len) => top(ip, len) << BigInt(128 - len);
export const isLL = ip => top(ip, 10) === 0x3fan;
// Interface ID made from a MAC address: insert FF:FE and flip the seventh bit.
export function eui(prefix, mac) {
  const b = BigInt('0x' + mac.slice(0, 6) + 'fffe' + mac.slice(6)) ^ (1n << 57n);
  return net6(prefix, 64) | b;
}
const FE80 = ip6n('FE80::');

export function solve6(S) {
  for (const D of S.d.values()) for (const I of D.l3) {
    I.v6 = [];
    I.ll = null;
    I.gw6 = null;
    if (D.c) {
      const f = I.f;
      if (!f.v6.length && !f.v6on) continue;
      I.ll = f.v6.find(a => a.ll)?.ip ?? eui(FE80, I.mac);
      I.v6 = f.v6.filter(a => !a.ll).map(a => ({ ip: a.eui ? eui(a.ip, I.mac) : a.ip, len: a.len }));
    } else if (['pc', 'laptop', 'server'].includes(D.kind) && D.dev.host.v6 !== 'off') I.ll = eui(FE80, I.mac);
  }
  for (const D of S.d.values()) {
    const I = D.l3[0], h = D.dev.host;
    if (D.c || !I?.ll || !I.up) continue;
    if (h.v6 === 'static') {
      const m = /^(.+)\/(\d+)$/.exec(h.ip6 || ''), ip = m && ip6n(m[1]);
      if (ip !== null && ip !== undefined) I.v6 = [{ ip, len: +m[2] }];
      I.gw6 = h.gw6 ? ip6n(h.gw6) : null;
    } else if (I.seg) {
      // A router advertises its /64 networks only when "ipv6 unicast-routing" is on.
      const R = S.segs.get(I.seg).ifs.filter(x => x.D.c?.v6routing && x.up && x.v6?.some(a => a.len === 64));
      for (const x of R) for (const a of x.v6) if (a.len === 64) I.v6.push({ ip: eui(a.ip, I.mac), len: 64, auto: true });
      I.gw6 = R[0]?.ll ?? null;
    }
  }
  for (const D of S.d.values()) {
    D.rib6 = [];
    if (!D.on) continue;
    for (const I of D.l3) if (I.up) for (const a of I.v6) {
      D.rib6.push({ net: net6(a.ip, a.len), len: a.len, proto: 'C', ad: 0, nhs: [{ ip: null, if: I }] }, { net: a.ip, len: 128, proto: 'L', ad: 0, nhs: [{ ip: null, if: I }] });
    }
    if (!D.c) { const I = D.l3[0]; if (I?.gw6) D.rib6.push({ net: 0n, len: 0, proto: 'G', ad: 1, nhs: [{ ip: I.gw6, if: I }] }); } else statics(D);
    D.rib6.sort((a, b) => b.len - a.len || (a.net < b.net ? -1 : 1));
  }
}
function statics(D) {
  const todo = new Set(D.c.statics6);
  for (let i = 0; i < 6 && todo.size; i++) {
    const add = [];
    for (const s of todo) {
      let nhs = null;
      if (s.if === 'Null0') nhs = [{ ip: null, if: { name: 'Null0', null0: true }, via: null }];
      else if (s.if) { const I = D.l3.find(x => x.name === s.if); if (I?.up && I.ll) nhs = [{ ip: s.nh, if: I, via: s.nh }]; } else {
        const v = lookup6(D.rib6, s.nh);
        if (v && v.len > 0 && v.proto !== 'L' && !(v.net === s.net && v.len === s.len)) nhs = v.nhs.map(h => ({ ip: v.proto === 'C' ? s.nh : h.ip, if: h.if, via: s.nh }));
      }
      if (nhs) { todo.delete(s); add.push({ net: s.net, len: s.len, proto: 'S', ad: s.ad, nhs }); }
    }
    if (!add.length) break;
    for (const r of add) {
      const j = D.rib6.findIndex(o => o.net === r.net && o.len === r.len), o = D.rib6[j];
      if (!o) D.rib6.push(r);
      else if (r.ad < o.ad) D.rib6[j] = r;
      else if (r.ad === o.ad && o.proto === 'S') o.nhs.push(...r.nhs);
    }
    D.rib6.sort((a, b) => b.len - a.len);
  }
}
export const lookup6 = (rib, ip) => rib.find(r => r.len === 0 || top(ip, r.len) === top(r.net, r.len)) || null;
const local = (D, ip) => ip === 1n || D.l3.some(I => I.up && (I.ll === ip || I.v6.some(a => a.ip === ip)));
export function owner6(S, I, ip) {
  return (I.seg && S.segs.get(I.seg)?.ifs.find(x => x !== I && x.up && (x.ll === ip || x.v6?.some(a => a.ip === ip)))) || null;
}
const srcOf = (I, dst) => (isLL(dst) ? I.ll : I.v6[0]?.ip ?? I.ll);

// via: the interface to use for a link-local destination, when the sender is a router.
function walk6(S, D, pkt, via = null) {
  const hops = [];
  let cur = D, inI = null;
  pkt = { ...pkt, ttl: pkt.ttl ?? 64 };
  const fail = (code, reason) => ({ ok: false, at: cur, I: inI, pkt, hops, code, reason, from: inI ? srcOf(inI, 0n) : null });
  for (let n = 0; n < 40; n++) {
    const name = cur.dev.name, h = { id: cur.dev.id, name, in: inI?.name || null, out: null, notes: [] };
    hops.push(h);
    if (!cur.on) return fail('down', `${name} is powered off`);
    if (local(cur, pkt.dst)) return { ok: true, at: cur, I: inI, pkt, hops };
    if (inI && !cur.c) return fail('notrouting', `${name} isn't a router`);
    if (inI && !cur.c.v6routing) return fail('notrouting', `${name} isn't routing IPv6 (no "ipv6 unicast-routing"), so it drops the packet`);
    if (inI && --pkt.ttl <= 0) return fail('ttl', `The packet ran out of hops at ${name}`);
    let nh, out;
    if (isLL(pkt.dst)) {
      out = cur === D && via ? via : cur.c ? null : cur.l3[0];
      if (!out && inI) return fail('noroute', `${name} never forwards a link-local address to another network`);
      if (!out) return fail('noroute', `${name} needs to know which interface to use for a link-local address`);
      nh = { ip: null, if: out };
      if (!out?.up) return fail('noroute', `${name} has no working connection`);
    } else {
      const r = lookup6(cur.rib6, pkt.dst);
      if (!r) {
        const I = cur.l3[0];
        return fail('noroute', cur.c ? `${name} has no IPv6 route to ${n6ip(pkt.dst)}` : !I?.up ? `${name} has no working connection` : !I.ll ? `IPv6 is off on ${name}`
          : I.v6.length ? `${name} has no IPv6 gateway` : `${name} has only a link-local IPv6 address, because no router on its network is advertising a prefix`);
      }
      nh = r.nhs[r.nhs.length > 1 ? hash(`${pkt.dst}-${name}`) % r.nhs.length : 0];
      out = nh.if;
      h.route = r;
      if (out.null0) { h.out = 'Null0'; return fail('noroute', `${name} has a route for ${n6ip(pkt.dst)} that points to Null0, so it discards the packet`); }
    }
    if (pkt.src === null || pkt.src === undefined) pkt.src = srcOf(out, pkt.dst);
    h.out = out.name;
    h.nh = nh.ip;
    const target = nh.ip ?? pkt.dst, N = owner6(S, out, target);
    if (!N) return fail('arp', `Nothing answers for ${nh.ip !== null ? 'the next hop ' : ''}${n6ip(target)} on ${shortIf(out.name)} of ${name}${out.l2why ? `: ${out.l2why}` : ''}`);
    cur.dev.rt.nd[n6ip(target)] = { mac: N.mac, if: out.name };
    cur = N.D;
    inI = N;
  }
  return fail('ttl', 'The packet went round in a loop until it ran out of hops');
}

// There and back, in the same shape packet.js returns for IPv4.
export function trip6(S, D, dst, o = {}) {
  const f = walk6(S, D, { src: o.src ?? null, dst, ttl: o.ttl }, o.via);
  const out = { ok: false, fwd: f.hops, back: [], reason: f.reason || '', stage: 'out', code: f.code, icmpFrom: null, at: f.at, last: f };
  if (!f.ok) {
    if (['noroute', 'ttl'].includes(f.code) && f.at !== D && f.from !== null && f.pkt.src !== null) {
      const b = walk6(S, f.at, { src: f.from, dst: f.pkt.src }, f.I);
      if (b.ok && b.at === D) out.icmpFrom = f.from;
    }
    return out;
  }
  if (o.accept) { const why = o.accept(f.at, f); if (why) return { ...out, reason: why.reason, code: why.code, stage: 'service' }; }
  if (f.at === D) return { ...out, ok: true, replyFrom: dst, ttl: 128 };
  const b = walk6(S, f.at, { src: dst, dst: f.pkt.src }, f.I); // a link-local reply leaves the way the request came in
  out.back = b.hops;
  out.stage = 'back';
  if (!b.ok) return { ...out, code: b.code, backFail: true, reason: `The request arrived at ${f.at.dev.name}, but the reply was lost. ${b.reason}` };
  if (b.at !== D) return { ...out, code: 'lost', backFail: true, reason: `The reply went to ${b.at.dev.name} instead of back to ${D.dev.name}` };
  return { ...out, ok: true, replyFrom: dst, ttl: 128 - (b.hops.length - 1) };
}
