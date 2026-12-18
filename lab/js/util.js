// Address, MAC, VLAN-list and interface-name helpers shared by every module.

export function ip2n(s) {
  const m = /^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/.exec(s);
  if (!m) return null;
  let n = 0;
  for (let i = 1; i < 5; i++) {
    const o = +m[i];
    if (o > 255) return null;
    n = n * 256 + o;
  }
  return n;
}
// Text of an address. IPv6 addresses are BigInt, so one function prints both.
export const n2ip = n => (typeof n === 'bigint' ? n6ip(n) : [n >>> 24, (n >>> 16) & 255, (n >>> 8) & 255, n & 255].join('.'));
export function ip6n(s) {
  const half = String(s).split('::');
  if (half.length > 2 || !String(s).includes(':')) return null;
  const g = half.map(h => (h === '' ? [] : h.split(':')));
  if (g.flat().some(x => !/^[0-9a-f]{1,4}$/i.test(x))) return null;
  const n = g[0].length + (g[1]?.length || 0);
  if (half.length === 1 ? n !== 8 : n > 7) return null;
  const all = half.length === 1 ? g[0] : [...g[0], ...Array(8 - n).fill('0'), ...g[1]];
  return all.reduce((v, x) => (v << 16n) | BigInt('0x' + x), 0n);
}
export function n6ip(v) {
  const g = Array.from({ length: 8 }, (_, i) => ((v >> BigInt(112 - 16 * i)) & 0xffffn).toString(16).toUpperCase());
  let at = -1, best = 1;
  for (let i = 0; i < 8; i++) { let j = i; while (g[j] === '0') j++; if (j - i > best) { best = j - i; at = i; } }
  return at < 0 ? g.join(':') : `${g.slice(0, at).join(':')}::${g.slice(at + best).join(':')}`;
}
export const len2mask = l => (l === 0 ? 0 : (0xffffffff << (32 - l)) >>> 0);
export function mask2len(n) {
  let l = 0;
  while (l < 32 && n & (1 << (31 - l))) l++;
  return len2mask(l) === n >>> 0 ? l : null;
}
export const netOf = (ip, mask) => (ip & mask) >>> 0;
export const sameNet = (a, b, mask) => ((a & mask) >>> 0) === ((b & mask) >>> 0);
export const prefix = (net, len) => `${n2ip(net)}/${len}`;

// Stable small hash, used for MAC addresses, flow choice and the look of stored secrets.
export function hash(s) {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}
export function fakeSecret(pw) {
  const abc = './0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz';
  let out = '', h = hash('tslab' + pw);
  for (let i = 0; i < 22; i++) {
    h = hash(h + ':' + i + pw);
    out += abc[h % 64];
  }
  return '$1$sim0$' + out;
}

export const macDots = m => m.replace(/(.{4})(.{4})(.{4})/, '$1.$2.$3');
export const macDash = m => m.toUpperCase().match(/../g).join('-');
export function parseMac(s) {
  const h = s.replace(/[.:-]/g, '').toLowerCase();
  return /^[0-9a-f]{12}$/.test(h) ? h : null;
}
// Locally administered (x2-...) so a simulated address can never match a real device.
export function makeMac(seed, off = 0) {
  const a = hash('mac' + seed), b = hash(seed + 'cam');
  const n = ((b & 0xffffff) + off) & 0xffffff;
  return '02' + ((a >>> 8) & 0xffff).toString(16).padStart(4, '0') + n.toString(16).padStart(6, '0');
}

export function parseVlans(s) {
  const out = new Set();
  for (const part of s.split(',')) {
    const m = /^(\d+)(?:-(\d+))?$/.exec(part.trim());
    if (!m) return null;
    const a = +m[1], b = m[2] ? +m[2] : a;
    if (a < 1 || b > 4094 || b < a) return null;
    for (let v = a; v <= b; v++) out.add(v);
  }
  return out;
}
export function fmtVlans(set) {
  const a = [...set].sort((x, y) => x - y), out = [];
  for (let i = 0; i < a.length; i++) {
    let j = i;
    while (a[j + 1] === a[j] + 1) j++;
    out.push(j === i ? `${a[i]}` : j === i + 1 ? `${a[i]},${a[j]}` : `${a[i]}-${a[j]}`);
    i = j;
  }
  return out.join(',');
}

const IF_TYPES = [
  ['FastEthernet', 'Fa'], ['GigabitEthernet', 'Gi'], ['TenGigabitEthernet', 'Te'],
  ['Loopback', 'Lo'], ['Port-channel', 'Po'], ['Vlan', 'Vl'], ['Null', 'Nu'],
];
export function ifTypeOf(word) {
  const w = word.toLowerCase();
  if (!w) return null;
  const hit = IF_TYPES.filter(([f]) => f.toLowerCase().startsWith(w));
  return hit.length === 1 ? hit[0][0] : null;
}
export function parseIf(s) {
  const m = /^([a-z-]+)\s*(\d[\d/]*(?:\.\d+)?)$/i.exec(s);
  if (!m) return null;
  const t = ifTypeOf(m[1]);
  if (!t) return null;
  const num = m[2];
  if (/^(Loopback|Port-channel|Vlan)$/.test(t) && !/^\d+$/.test(num)) return null;
  if (num.endsWith('/') || (t === 'Null' && num !== '0')) return null;
  return t + num;
}
export function shortIf(n) {
  for (const [f, s] of IF_TYPES) if (n.startsWith(f)) return (f === 'Vlan' ? 'Vlan' : s) + n.slice(f.length);
  return n;
}
export const isPhys = n => /^(Fast|Gigabit|TenGigabit)Ethernet[\d/]+$/.test(n);
export const subOf = n => (n.includes('.') ? n.split('.')[0] : null);

// "fa0/1 - 4, gi0/1-2, vlan 10" -> list of names, or null when it can't be read.
export function parseIfRange(text) {
  const out = [];
  for (const raw of text.split(',')) {
    const part = raw.trim();
    const m = /^([a-z-]+)\s*((?:\d+\/)*)(\d+)(?:\s*-\s*(?:[a-z-]+\s*)?((?:\d+\/)*)(\d+))?$/i.exec(part);
    if (!m) return null;
    const t = ifTypeOf(m[1]);
    if (!t) return null;
    if (m[4] && m[4] !== m[2]) return null;
    const a = +m[3], b = m[5] ? +m[5] : a;
    if (b < a || b - a > 400) return null;
    for (let i = a; i <= b; i++) out.push(t + m[2] + i);
  }
  return out;
}

const IF_ORDER = ['Loopback', 'Port-channel', 'FastEthernet', 'GigabitEthernet', 'TenGigabitEthernet', 'Vlan'];
export function cmpIf(a, b) {
  const ta = IF_ORDER.findIndex(t => a.startsWith(t)), tb = IF_ORDER.findIndex(t => b.startsWith(t));
  if (ta !== tb) return ta - tb;
  const na = a.match(/\d+/g).map(Number), nb = b.match(/\d+/g).map(Number);
  for (let i = 0; i < Math.max(na.length, nb.length); i++) {
    const d = (na[i] ?? -1) - (nb[i] ?? -1);
    if (d) return d;
  }
  return 0;
}

export const pad = (s, n) => String(s).padEnd(n);
export const lpad = (s, n) => String(s).padStart(n);
export const clip = (s, n) => (String(s).length > n ? String(s).slice(0, n) : String(s));

const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
export function stamp(ms, withMs = true) {
  const d = new Date(ms), z = (x, n = 2) => String(x).padStart(n, '0');
  return `${MON[d.getMonth()]} ${lpad(d.getDate(), 2)} ${z(d.getHours())}:${z(d.getMinutes())}:${z(d.getSeconds())}` +
    (withMs ? '.' + z(d.getMilliseconds(), 3) : '');
}
export function upTime(ms) {
  const s = Math.max(0, Math.floor(ms / 1000)), z = x => String(x).padStart(2, '0');
  return s >= 86400 ? `${Math.floor(s / 86400)}d${z(Math.floor(s / 3600) % 24)}h`
    : `${z(Math.floor(s / 3600))}:${z(Math.floor(s / 60) % 60)}:${z(s % 60)}`;
}
