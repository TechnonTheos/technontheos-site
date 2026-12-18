// Command matcher. Patterns such as "ip address <ip:ip> <mask:mask> [secondary]" become a small
// state machine, so abbreviations, ambiguity, "?", Tab and the error caret all come from one place.
import { ip2n, n2ip, ip6n, n6ip, mask2len, parseVlans, fmtVlans, parseIf, parseMac, macDots, ifTypeOf } from './util.js';

const PORT_NAMES = { bootps: 67, bootpc: 68, domain: 53, www: 80, ftp: 21, 'ftp-data': 20, telnet: 23,
  smtp: 25, tftp: 69, snmp: 161, ntp: 123, syslog: 514, pop3: 110 };
export const portNum = p => (p in PORT_NAMES ? PORT_NAMES[p] : +p);
const PROTOS = ['ip', 'tcp', 'udp', 'icmp', 'ospf', 'gre', 'esp', 'igmp'];

const TYPES = {
  ip: { show: 'A.B.C.D', test: t => (ip2n(t) === null ? null : n2ip(ip2n(t))) },
  mask: { show: 'A.B.C.D', test: t => { const n = ip2n(t); return n === null || mask2len(n) === null ? null : n2ip(n); } },
  wild: { show: 'A.B.C.D', test: t => (ip2n(t) === null ? null : n2ip(ip2n(t))) },
  word: { show: 'WORD', test: t => t },
  line: { show: 'LINE', rest: true },
  vlans: { show: 'WORD', test: t => { const v = parseVlans(t); return v ? fmtVlans(v) : null; } },
  if: { show: 'INTERFACE', test: t => parseIf(t) },
  mac: { show: 'H.H.H', test: t => { const m = parseMac(t); return m ? macDots(m) : null; } },
  port: { show: '<0-65535>', test: t => {
    const l = t.toLowerCase();
    if (l in PORT_NAMES) return l;
    if (!/^\d{1,5}$/.test(t) || +t > 65535) return null;
    return Object.keys(PORT_NAMES).find(k => PORT_NAMES[k] === +t) || String(+t);
  } },
  proto: { show: '{ip|tcp|udp|icmp|ospf}', test: t => {
    const hit = PROTOS.filter(p => p.startsWith(t.toLowerCase()));
    return hit.includes(t.toLowerCase()) ? t.toLowerCase() : hit.length === 1 ? hit[0] : null;
  } },
  ip6: { show: 'X:X:X:X::X', test: t => { const n = ip6n(t); return n === null ? null : n6ip(n); } },
  ip6p: { show: 'X:X:X:X::X/<0-128>', test: t => { const m = /^(.+)\/(\d{1,3})$/.exec(t), n = m && ip6n(m[1]); return n === null || +m[2] > 128 ? null : `${n6ip(n)}/${+m[2]}`; } },
  plen: { show: '/nn', test: t => (/^\/\d{1,2}$/.test(t) && +t.slice(1) <= 32 ? t : null) },
};
function typeOf(t) {
  if (TYPES[t]) return TYPES[t];
  const m = /^(\d+)-(\d+)$/.exec(t);
  if (!m) throw new Error('unknown type ' + t);
  return (TYPES[t] = { show: `<${t}>`, test: x => (/^\d+$/.test(x) && +x >= +m[1] && +x <= +m[2] ? String(+x) : null) });
}

// --- pattern text -> syntax tree ---
function parsePattern(src) {
  const toks = src.match(/<[^>]+>|[[\]{}|]|[^\s[\]{}|<>]+/g);
  let i = 0;
  const seq = stop => {
    const out = [];
    while (i < toks.length && !stop.includes(toks[i])) {
      const t = toks[i++];
      if (t === '[') { out.push({ opt: alts(']') }); i++; }
      else if (t === '{') { out.push({ alt: alts('}') }); i++; }
      else if (t[0] === '<') {
        const m = /^<([\w-]+):([\w-]+)>$/.exec(t);
        out.push({ arg: m[1], type: typeOf(m[2]) });
      } else out.push({ kw: t });
    }
    return out;
  };
  const alts = close => {
    const a = [seq([close, '|'])];
    while (toks[i] === '|') { i++; a.push(seq([close, '|'])); }
    return a;
  };
  return seq([]);
}

// --- syntax tree -> states ---
const newState = () => ({ edges: [], eps: [], accept: null });
function build(tree, from, to, hidden, cmd) {
  let cur = from;
  tree.forEach((el, n) => {
    const next = n === tree.length - 1 ? to : newState();
    if (el.kw || el.arg) cur.edges.push({ el, to: next, hidden, cmd });
    else {
      for (const a of el.alt || el.opt) a.length ? build(a, cur, next, hidden, cmd) : cur.eps.push(next);
      if (el.opt) cur.eps.push(next);
    }
    cur = next;
  });
  if (!tree.length) from.eps.push(to);
}

export class Grammar {
  // cmds: [{p, ...anything}]
  constructor(cmds) {
    this.root = newState();
    for (const c of cmds) {
      const end = newState();
      end.accept = c;
      const start = newState();
      start.cmd = c;
      // Commands this simulator refuses are recognised when typed, but "?" and Tab don't offer them.
      const tree = parsePattern(c.p), n = tree.findIndex(e => !e.kw);
      c.lead = c.single && !c.full ? (n < 0 ? tree.length : n) : 99; // fixed words before the first value
      build(tree, start, end, c.g === 'unsup' || c.unsup !== undefined || !!c.quietHelp, c);
      this.root.eps.push(start);
    }
  }
  static closure(state, out = new Set()) {
    if (out.has(state)) return out;
    out.add(state);
    for (const e of state.eps) Grammar.closure(e, out);
    return out;
  }

  // Walk the tokens. Returns the live threads, or the first error.
  run(toks, text) {
    let th = [{ s: this.root, words: [], args: {} }];
    for (let i = 0; i < toks.length; i++) {
      const tk = toks[i], low = tk.t.toLowerCase();
      const exact = [], pre = [], par = [], rest = [];
      for (const t of th) for (const st of Grammar.closure(t.s)) for (const e of st.edges) {
        if (e.el.kw) {
          const k = e.el.kw.toLowerCase();
          if (k === low) exact.push([t, e, e.el.kw]);
          else if (k.startsWith(low)) pre.push([t, e, e.el.kw]);
        } else if (e.el.type.rest) rest.push([t, e]);
        else {
          const v = e.el.type.test(tk.t);
          if (v !== null && v !== undefined) par.push([t, e, v]);
        }
      }
      let use = exact;
      if (!use.length && pre.length) {
        const names = new Set(pre.map(x => x[2]));
        if (names.size > 1 && !par.length) return { err: 'ambiguous', at: i, pos: tk.i, names: [...names], words: th[0].words };
        if (names.size === 1) use = pre;
      }
      if (!use.length) use = par;
      if (!use.length && rest.length) {
        const tail = text.slice(tk.i).trimEnd();
        return { th: rest.map(([t, e]) => ({ s: e.to, words: [...t.words, tail], args: { ...t.args, [e.el.arg]: tail } })), rest: true };
      }
      if (!use.length) return { err: 'invalid', at: i, pos: tk.i, words: th[0].words };
      th = use.map(([t, e, v]) => ({
        s: e.to, cmd: e.cmd, words: [...t.words, v],
        args: e.el.kw ? { ...t.args, [e.el.kw]: true } : { ...t.args, [e.el.arg]: v },
      }));
      // A LINE argument competing with keywords keeps its chance through "rest" at this position only.
    }
    return { th };
  }

  // neg: the line began with "no", so trailing arguments may be left off.
  match(text, neg = false) {
    const toks = tokenize(text);
    const r = this.run(toks, text);
    if (r.err) return r;
    let part = null;
    for (const t of r.th) for (const st of Grammar.closure(t.s)) {
      if (st.accept) return { cmd: st.accept, words: t.words, args: t.args };
      if (neg) {
        const c = Grammar.endByArgs(st);
        if (c && !part) part = { cmd: c, words: t.words, args: t.args, short: true };
      }
    }
    const short = neg && r.th.find(t => t.cmd && t.words.length >= t.cmd.lead);
    return part || (short ? { cmd: short.cmd, words: short.words, args: short.args, short: true } : { err: 'incomplete', words: r.th[0].words });
  }
  // The command reached from here through arguments alone (no more keywords needed).
  static endByArgs(st, depth = 0) {
    if (st.accept) return st.accept;
    if (depth > 8) return null;
    for (const n of st.eps) { const c = Grammar.endByArgs(n, depth + 1); if (c) return c; }
    for (const e of st.edges) if (e.el.arg) { const c = Grammar.endByArgs(e.to, depth + 1); if (c) return c; }
    return null;
  }

  // Choices for "?" and Tab. partial = the word being typed ('' after a space).
  next(text) {
    const toks = tokenize(text);
    const partial = /\s$/.test(text) || !toks.length ? '' : toks.pop().t;
    const r = this.run(toks, text);
    if (r.err) return { err: r.err, pos: r.pos, names: r.names, partial };
    if (r.rest) return { items: [{ show: 'LINE' }], partial };
    const items = new Map();
    let cr = false;
    for (const t of r.th) for (const st of Grammar.closure(t.s)) {
      if (st.accept) cr = true;
      for (const e of st.edges) {
        if (e.hidden) continue;
        if (e.el.kw) {
          if (e.el.kw.toLowerCase().startsWith(partial.toLowerCase())) items.set(e.el.kw, { kw: e.el.kw, edge: e });
        } else if (!partial || e.el.type.rest || e.el.type.test(partial)) items.set(e.el.type.show, { show: e.el.type.show, name: e.el.arg });
      }
    }
    const list = [...items.values()].sort((a, b) => (a.kw ? 0 : 1) - (b.kw ? 0 : 1) || (a.kw || a.show).localeCompare(b.kw || b.show));
    if (cr && !partial) list.push({ show: '<cr>' });
    return { items: list, partial };
  }
}

// Split a line into words with their positions. "fa 0/1" and "interface vlan 10" become one word.
export function tokenize(text) {
  const raw = [];
  const re = /\S+/g;
  let m;
  while ((m = re.exec(text))) raw.push({ t: m[0], i: m.index });
  const out = [];
  for (let k = 0; k < raw.length; k++) {
    const a = raw[k], b = raw[k + 1];
    if (b && k > 0 && /^[a-z-]+$/i.test(a.t) && /^\d[\d/.]*$/.test(b.t) && a.t.length > 1) {
      const type = ifTypeOf(a.t);
      const prev = raw[k - 1].t.toLowerCase();
      const ctx = prev.length >= 3 && ('interfaces'.startsWith(prev) || 'passive-interface'.startsWith(prev)) || prev === 'source';
      if (type && (ctx || (b.t.includes('/') && /Ethernet/.test(type)))) {
        out.push({ t: a.t + b.t, i: a.i });
        k++;
        continue;
      }
    }
    out.push(a);
  }
  return out;
}
