// Running configuration: IOS lines grouped by section, and the difference between two
// configurations as commands. The commands themselves are in commands.js.
import { parseVlans, fmtVlans, cmpIf } from './util.js';
import { MODELS, isSwitch } from './models.js';

// Order and identity of lines. Each entry: [regex, single, key].
// single = only one line with this start can exist in a section.
const ORDER = {
  '': [
    [/^version/, 1], [/^service timestamps log/, 1], [/^service timestamps debug/, 1], [/^service password-encryption/, 1], [/^service/],
    [/^hostname/, 1], [/^logging (?:buffered|console|monitor|trap|source-interface)/, 1], [/^enable secret/, 1], [/^username \S+/, 1],
    [/^clock/, 1], [/^system/, 1], [/^ip routing/, 1], [/^ip cef/, 1], [/^ip domain-lookup/, 1], [/^ip domain-name/, 1], [/^ip name-server/],
    [/^ip dhcp excluded-address/], ['ip dhcp pool '], [/^ip dhcp relay information trust-all/, 1],
    [/^ip dhcp snooping vlan/, 1], [/^ip dhcp snooping information option/, 1], [/^ip dhcp snooping$/, 1],
    [/^ipv6 unicast-routing/, 1], [/^vtp mode/, 1], [/^vtp domain/, 1], [/^vtp/], [/^errdisable/],
    [/^spanning-tree mode/, 1], [/^spanning-tree portfast default/, 1], [/^spanning-tree portfast bpduguard default/, 1],
    [/^spanning-tree extend/, 1], [/^spanning-tree vlan/], ['vlan '],
    [/^ip ssh version/, 1], [/^ip ssh time-out/, 1], [/^ip ssh authentication-retries/, 1],
    ['interface '], ['router '], [/^ip default-gateway/, 1], [/^ip classless/, 1], [/^ip http/], [/^ip nat inside/],
    [/^ip route/], ['ip access-list '], [/^logging/], [/^ipv6/], [/^snmp-server/], [/^cdp run/, 1], [/^lldp run/, 1],
    [/^banner motd/, 1], ['line '], [/^ntp/],
  ],
  interface: [
    [/^description/, 1], [/^switchport$/, 1], [/^switchport access vlan/, 1], [/^switchport trunk encapsulation/, 1], [/^switchport trunk native vlan/, 1],
    [/^switchport trunk allowed vlan/, 1], [/^switchport mode/, 1], [/^switchport nonegotiate/, 1], [/^switchport voice vlan/, 1],
    [/^switchport port-security maximum/, 1], [/^switchport port-security$/, 1], [/^switchport port-security violation/, 1],
    [/^switchport port-security mac-address sticky$/, 1], [/^switchport port-security mac-address/],
    [/^bandwidth/, 1], [/^encapsulation/, 1], [/^ip address/, 1], [/^ip access-group \S+ in/, 1, 'ip access-group in'],
    [/^ip access-group \S+ out/, 1, 'ip access-group out'], [/^ip helper-address/], [/^ip nat/, 1], [/^ip dhcp relay/, 1],
    [/^ip ospf network/, 1], [/^ip ospf hello-interval/, 1], [/^ip ospf dead-interval/, 1], [/^ip ospf priority/, 1], [/^ip ospf cost/, 1], [/^ip ospf \d+ area/, 1],
    [/^standby version/, 1], [/^standby \d+ ip/, 1], [/^standby \d+ priority/, 1], [/^standby \d+ preempt/, 1],
    [/^speed/, 1], [/^duplex/, 1], [/^power inline/, 1], [/^ipv6/], [/^channel-group/, 1], [/^cdp enable/, 1],
    [/^spanning-tree portfast/, 1], [/^spanning-tree bpduguard/, 1], [/^spanning-tree cost/, 1], [/^spanning-tree port-priority/, 1],
    [/^ip dhcp snooping trust/, 1], [/^ip dhcp snooping limit/, 1], [/^shutdown/, 1],
  ],
  vlan: [[/^name/, 1]],
  router: [[/^router-id/, 1], [/^auto-cost/, 1], [/^redistribute \S+/, 1], [/^passive-interface/], [/^network/], [/^maximum-paths/, 1], [/^default-information/, 1]],
  'ip dhcp pool': [[/^network/, 1], [/^default-router/, 1], [/^dns-server/, 1], [/^domain-name/, 1], [/^lease/, 1]],
  'ip access-list': [],
  line: [[/^access-class/, 1], [/^exec-timeout/, 1], [/^logging synchronous/, 1], [/^login/, 1], [/^history/, 1], [/^transport input/, 1], [/^transport output/, 1]],
};
export function secType(sec) {
  if (!sec) return '';
  return Object.keys(ORDER).find(k => k && sec.startsWith(k + ' ')) || '';
}
const bare = l => (l.startsWith('no ') ? l.slice(3) : l);
function rank(type, line) {
  const b = bare(line), o = ORDER[type];
  for (let i = 0; i < o.length; i++) if (o[i][0] instanceof RegExp && o[i][0].test(b)) return i;
  return o.length;
}
function keyOf(type, line) {
  const b = bare(line);
  for (const [re, single, name] of ORDER[type]) {
    if (!(re instanceof RegExp)) continue;
    const m = re.exec(b);
    if (m) return single ? name || m[0] : b;
  }
  return b;
}

// Lines that only make sense on a switch port, or only on a routed port.
export const L2_LINE = /^(no )?(switchport|spanning-tree|ip dhcp snooping)/;
export const L3_LINE = /^(no )?(ip (address|ospf|access-group|helper-address|nat|dhcp relay)|standby|ipv6)/;

export class Config {
  constructor() {
    this.sec = new Map([['', []]]);
    this.rsa = 0; // size of the SSH key; IOS doesn't print it in the running config
    this.ver = 1;
  }
  static factory(model) {
    const m = MODELS[model], c = new Config();
    c.set('', `hostname ${m.defName}`);
    for (const p of m.ports) c.sec.set('interface ' + p, m.kind === 'router' ? ['shutdown'] : []);
    if (isSwitch(m.kind)) {
      c.sec.set('interface Vlan1', ['shutdown']);
      c.set('', 'spanning-tree mode pvst');
    }
    c.sec.set('line con 0', []);
    c.sec.set('line vty 0 4', ['login']);
    if (isSwitch(m.kind)) c.sec.set('line vty 5 15', ['login']);
    return c;
  }
  lines(s) { return this.sec.get(s) || []; }
  has(s, line) { return this.lines(s).includes(line); }
  // Text after the given start: get('interface X', 'switchport access vlan') -> '10'
  get(s, start) {
    const l = this.lines(s).find(x => x === start || x.startsWith(start + ' '));
    return l === undefined ? undefined : l.slice(start.length + 1);
  }
  set(s, line) {
    if (!this.sec.has(s)) this.sec.set(s, []);
    const a = this.sec.get(s), t = secType(s), k = keyOf(t, line), i = a.findIndex(x => keyOf(t, x) === k);
    if (i >= 0) {
      if (a[i] === line) return;
      a[i] = line;
    } else a.push(line);
    this.ver++;
  }
  filter(s, fn) {
    const a = this.sec.get(s);
    if (!a) return 0;
    const keep = a.filter(fn), n = a.length - keep.length;
    if (n) { this.sec.set(s, keep); this.ver++; }
    return n;
  }
  // Remove every line equal to, or starting with, the given words.
  del(s, start) { return this.filter(s, x => !(x === start || x.startsWith(start + ' '))); }
  delKey(s, line) {
    const t = secType(s), k = keyOf(t, line);
    return this.filter(s, x => keyOf(t, x) !== k);
  }
  put(s, lines) { this.sec.set(s, lines); this.ver++; }
  addSec(s) { if (!this.sec.has(s)) this.put(s, []); }
  delSec(s) { if (this.sec.delete(s)) this.ver++; }
  secs(start) { return [...this.sec.keys()].filter(k => k.startsWith(start)); }
  clone() {
    const c = new Config();
    c.sec = new Map([...this.sec].map(([k, v]) => [k, [...v]]));
    c.rsa = this.rsa;
    return c;
  }
  toJSON() { return { sec: [...this.sec].map(([k, v]) => [k, [...v]]), rsa: this.rsa }; }
  static fromJSON(o) {
    if (!o || !Array.isArray(o.sec)) throw new Error('A saved configuration is missing or damaged.');
    const c = new Config();
    c.sec = new Map();
    for (const e of o.sec) {
      if (!Array.isArray(e) || typeof e[0] !== 'string' || !Array.isArray(e[1]) || e[1].some(x => typeof x !== 'string')) {
        throw new Error('A saved configuration is damaged.');
      }
      c.sec.set(e[0], [...e[1]]);
    }
    if (!c.sec.has('')) c.sec.set('', []);
    c.rsa = +o.rsa || 0;
    return c;
  }

  isL2(name) {
    return this.sec.has('interface Vlan1') && !/^(Vlan|Loopback)/.test(name) && !this.has('interface ' + name, 'no switchport');
  }
  // Section text in the order IOS prints it.
  body(s) {
    const t = secType(s), a = this.lines(s);
    if (t === 'ip access-list') return a.map(l => l.replace(/^\d+ /, ''));
    const out = a.map((l, i) => [rank(t, l), i, l]).sort((x, y) => x[0] - y[0] || x[1] - y[1]).map(x => x[2]);
    if (t === 'interface' && !this.isL2(s.slice(10)) && !a.some(x => /^(ip address|channel-group)/.test(x))) {
      const at = out.findIndex(x => !/^(description|no switchport|encapsulation)/.test(x));
      out.splice(at < 0 ? out.length : at, 0, 'no ip address');
    }
    return out;
  }
  // forBlank: add the "no shutdown" a factory-default router needs. IOS doesn't print it.
  render(forBlank = false) {
    const out = [], glob = this.body(''), o = ORDER[''];
    const secsFor = start => {
      const k = this.secs(start);
      if (start === 'interface ') k.sort((a, b) => cmpIf(a.slice(10), b.slice(10)));
      if (start === 'vlan ') k.sort((a, b) => +a.slice(5) - +b.slice(5));
      return k;
    };
    o.forEach(([re], i) => {
      if (re instanceof RegExp) {
        const l = glob.filter(x => rank('', x) === i);
        if (l.length) out.push(...l, ...(i < 4 ? [] : ['!']));
        return;
      }
      for (const s of secsFor(re)) {
        const num = /^ip access-list (standard|extended) (\d+)$/.exec(s);
        if (num) out.push(...this.body(s).map(l => `access-list ${num[2]} ${l}`), '!');
        else {
          const up = forBlank && !this.has(s, 'shutdown') && (s === 'interface Vlan1' || (/^interface \w+Ethernet[\d/]+$/.test(s) && !this.sec.has('interface Vlan1')));
          out.push(s, ...this.body(s).map(l => ' ' + l), ...(up ? [' no shutdown'] : []), '!');
        }
      }
    });
    out.push(...glob.filter(x => rank('', x) === o.length));
    return out.filter((l, i) => !(l === '!' && out[i - 1] === '!')).join('\n');
  }
  // Comparable text. Access-list order matters; the order of other lines doesn't.
  canon() {
    return JSON.stringify([this.rsa, [...this.sec].map(([k, v]) => [k, k.startsWith('ip access-list') ? v : [...v].sort()])
      .sort((a, b) => (a[0] < b[0] ? -1 : 1))]);
  }
}

// --- difference between two configurations ------------------------------------------------------
const undo = l => (l.startsWith('no ') ? l.slice(3) : 'no ' + l);
function stpPrio(c) {
  const m = new Map();
  for (const l of c.lines('')) {
    const x = /^spanning-tree vlan (\S+) priority (\d+)$/.exec(l);
    if (x) for (const v of parseVlans(x[1])) m.set(v, x[2]);
  }
  return m;
}
const snoopSet = c => parseVlans(c.get('', 'ip dhcp snooping vlan') || '') || new Set();

function step(a, b) {
  const out = [];
  // Channel members leave their group first, because one group can't mix protocols.
  for (const s of a.secs('interface ')) {
    const g = a.get(s, 'channel-group');
    if (g && b.sec.has(s) && b.get(s, 'channel-group') !== g) out.push(s, 'no channel-group', '!');
  }
  const sec = (s, skip = () => false) => {
    const t = secType(s), al = a.lines(s), bl = b.lines(s), bk = new Set(bl.map(l => keyOf(t, l)));
    const gone = al.filter(l => !bl.includes(l) && !bk.has(keyOf(t, l)) && !skip(l));
    const add = bl.filter(l => !al.includes(l) && !skip(l));
    const by = (x, y) => rank(t, x) - rank(t, y);
    return [...gone.sort((x, y) => by(y, x)).map(undo), ...add.sort(by)];
  };
  const g = sec('', l => /^(spanning-tree vlan|ip dhcp snooping vlan) /.test(l));
  const pa = stpPrio(a), pb = stpPrio(b), goneP = [...pa.keys()].filter(v => !pb.has(v));
  if (goneP.length) g.push(`no spanning-tree vlan ${fmtVlans(goneP)} priority`);
  for (const p of new Set(pb.values())) {
    const v = [...pb].filter(([k, q]) => q === p && pa.get(k) !== p).map(e => e[0]);
    if (v.length) g.push(`spanning-tree vlan ${fmtVlans(v)} priority ${p}`);
  }
  const sa = snoopSet(a), sb = snoopSet(b), off = [...sa].filter(v => !sb.has(v)), on = [...sb].filter(v => !sa.has(v));
  if (off.length) g.push('no ip dhcp snooping vlan ' + fmtVlans(off));
  if (on.length) g.push('ip dhcp snooping vlan ' + fmtVlans(on));

  // "ip routing" has to be on before routing lines, and new VLANs exist before the ports that use them.
  out.push(...g.filter(l => l === 'ip routing'));
  for (const s of b.secs('vlan ')) {
    const l = sec(s);
    if (!a.sec.has(s) || l.length) out.push(s, ...l, '!');
  }
  for (const s of b.secs('ip access-list ')) {
    const al = a.lines(s), bl = b.lines(s);
    if (a.sec.has(s) && JSON.stringify(al) === JSON.stringify(bl)) continue;
    const rem = l => l.filter(x => x.startsWith('remark')).join('\n');
    if (a.sec.has(s) && rem(al) === rem(bl)) {
      out.push(s, ...al.filter(l => !bl.includes(l) && !l.startsWith('remark')).map(l => 'no ' + l.split(' ')[0]), ...bl.filter(l => !al.includes(l)), '!');
    } else out.push(...(a.sec.has(s) ? ['no ' + s] : []), s, ...bl, '!');
  }
  // Port-channels come before ports, since their settings are copied to the members.
  const isPo = s => (s.startsWith('interface Port-channel') ? 0 : 1);
  for (const s of b.secs('interface ').sort((x, y) => isPo(x) - isPo(y) || cmpIf(x.slice(10), y.slice(10)))) {
    const isNew = !a.sec.has(s), l3a = a.has(s, 'no switchport'), l3b = b.has(s, 'no switchport');
    const body = sec(s, x => x === 'no switchport').filter(x => {
      if (!x.startsWith('no ') || l3a === l3b) return true;
      return !(l3b ? L2_LINE : L3_LINE).test(x.slice(3));
    });
    if (l3a !== l3b) body.unshift(l3b ? 'no switchport' : 'switchport');
    if (body.length || isNew) out.push(s, ...body, '!');
  }
  for (const s of a.secs('interface ')) if (!b.sec.has(s)) out.push('no ' + s);
  for (const t of ['ip dhcp pool ', 'router ']) {
    for (const s of a.secs(t)) if (!b.sec.has(s)) out.push('no ' + s);
    for (const s of b.secs(t)) {
      const l = sec(s);
      if (!a.sec.has(s) || l.length) out.push(s, ...l, '!');
    }
  }
  for (const s of b.secs('line ')) {
    const l = sec(s);
    if (l.length) out.push(s.replace('line con ', 'line console '), ...l, '!');
  }
  out.push(...g.filter(l => l !== 'ip routing'));
  for (const s of a.secs('ip access-list ')) if (!b.sec.has(s)) out.push('no ' + s);
  for (const s of a.secs('vlan ')) if (!b.sec.has(s)) out.push('no ' + s);
  if (a.rsa !== b.rsa) out.push(b.rsa ? `crypto key generate rsa general-keys modulus ${b.rsa}` : 'crypto key zeroize rsa');
  return out;
}

// Commands that turn a into b. Each round is applied to a copy and compared, so "exact" is proven.
// apply(dev, lines) runs commands on {model, cfg}.
export function diffConfig(model, a, b, apply) {
  const cur = { model, cfg: a.clone() }, want = b.canon(), all = [];
  for (let i = 0; i < 6; i++) {
    if (cur.cfg.canon() === want) return { lines: all, exact: true };
    const s = step(cur.cfg, b);
    if (!s.length) break;
    all.push(...s);
    apply(cur, s);
  }
  return { lines: all, exact: cur.cfg.canon() === want };
}
export const isHeader = l => /^(interface|vlan|router|ip dhcp pool|ip access-list|line) /.test(l);
