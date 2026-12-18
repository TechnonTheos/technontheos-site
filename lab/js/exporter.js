// Files to take to real equipment. Passwords and community strings never leave as typed.
import { Config, diffConfig } from './config.js';
import { applyOffline } from './commands.js';
import { MODELS } from './models.js';
import { fakeSecret } from './util.js';

const NOTE = ['Made in the TS Lab simulator. Review it before you use it on real equipment.',
  'Models and software versions differ, so check every line. Replace anything in <ANGLE BRACKETS>.'];

export function redact(line) {
  return line
    .replace(/^(\s*no (?:enable secret|username \S+)) .*/, '$1')
    .replace(/^(\s*enable secret) .*/, '$1 <ENABLE-SECRET>')
    .replace(/^(\s*username \S+(?: privilege \d+)? secret) .*/, '$1 <USER-PASSWORD>')
    .replace(/^(\s*(?:no )?snmp-server) +(\S+) +(.*)$/i, (all, a, k, rest) => {
      const w = k.toLowerCase(), is = (t, n) => w.length >= n && t.startsWith(w);
      if (is('location', 1) || is('contact', 3) || is('enable', 2) || is('trap-source', 2) || is('ifindex', 1)) return all;
      const mode = /\s(ro|rw)\b/i.exec(rest);
      return is('community', 3) ? `${a} community <SNMP-COMMUNITY>${mode ? ' ' + mode[1].toUpperCase() : ''}` : `${a} ${k} <SNMP-SETTINGS>`;
    })
    .replace(/^(\s*(?:no )?vtp password) .*/, '$1 <VTP-PASSWORD>')
    .replace(/^(\s*(?:no )?ntp authentication-?\S* +\d+) .*/i, '$1 md5 <NTP-KEY>')
    .replace(/^(\s*(?:no )?ntp a\S* +\d+) .*/i, '$1 md5 <NTP-KEY>')
    .replace(/^(\s*(?:no )?ip http c\S*) .*/i, '$1 <HTTP-CLIENT-SETTINGS>')
    .replace(/^(\s*(?:no )?ipv6 ospf (?:a|e)\S*) .*/i, '$1 <IPV6-OSPF-KEY>')
    .replace(/^(\s*banner motd) \^C([^]*)\^C$/, (_, a, t) => { const d = ['#', '~', '%', '@'].find(c => !t.includes(c)) || '#'; return `${a} ${d}${t}${d}`; });
}
const comment = l => l.map(t => '! ' + t);
// Section lines get one space of indent. The RSA key is an action, not a config line.
export function layout(lines) {
  const out = [];
  let inside = false;
  for (const l of lines) {
    if (l === '!') { if (out.at(-1) !== '!') out.push('!'); inside = false; continue; }
    if (/^crypto key /.test(l)) { out.push(`! Run by hand, because it isn't a config line: ${l}`); continue; }
    out.push((inside ? ' ' : '') + redact(l));
    if (!inside && /^(interface|vlan|router|ip dhcp pool|ip access-list|line) /.test(l)) inside = true;
  }
  return out;
}
export function changesFor(dev, base) {
  const from = base ? Config.fromJSON(base) : Config.factory(dev.model);
  return { apply: diffConfig(dev.model, from, dev.cfg, applyOffline), undo: diffConfig(dev.model, dev.cfg, from, applyOffline) };
}
const safe = n => n.replace(/[^A-Za-z0-9_-]+/g, '-').replace(/^-+|-+$/g, '') || 'device';
const cell = v => { const t = /^[=+\-@\t]/.test(v) ? "'" + v : v; return /[",\n]/.test(t) ? `"${t.replace(/"/g, '""')}"` : t; };

// base: Map or object of device id -> configuration when this mode started.
// checks: [{title, rows: [{label, pass, items}]}] from the pre-check, or null.
export function exportFiles(net, base, checks, when = new Date()) {
  const files = [], devs = [...net.devices.values()].filter(d => d.cfg && !d.provider), names = new Map(), used = new Set();
  for (const d of devs) {
    let n = safe(d.name);
    for (let i = 2; used.has(n.toLowerCase()); i++) n = `${safe(d.name)}-${i}`;
    used.add(n.toLowerCase());
    names.set(d.id, n);
  }
  const changed = [];
  for (const d of devs) {
    const n = names.get(d.id);
    files.push({ name: `full/${n}.txt`, text: [...comment([`${d.name} (${MODELS[d.model].label}), full configuration`, ...NOTE]), '!', ...d.cfg.render(true).split('\n').map(redact),
      ...(d.cfg.rsa ? [`! Run by hand for SSH: crypto key generate rsa modulus ${d.cfg.rsa}`] : []), 'end', ''].join('\n') });
    const c = changesFor(d, base[d.id]);
    if (!c.apply.lines.length) continue;
    changed.push(n);
    files.push({ name: `changes/${n}.txt`, text: [...comment([`${d.name}, changes only`, ...NOTE]), '!', ...layout(c.apply.lines), ''].join('\n') });
    files.push({ name: `rollback/${n}.txt`, text: [...comment([`${d.name}, undo the changes`, ...NOTE]), '!', ...layout(c.undo.lines), ''].join('\n') });
  }
  const end = e => `${net.get(e.id).name}`;
  files.push({ name: 'cabling.csv', text: ['Device A,Model A,Port A,Device B,Model B,Port B', ...net.links.map(l => [end(l.a), MODELS[net.get(l.a.id).model].label, l.a.port, end(l.b), MODELS[net.get(l.b.id).model].label, l.b.port].map(cell).join(','))].join('\r\n') + '\r\n' });
  const ios = changed.length ? changed : [...names.values()];
  files.push({ name: 'ansible/inventory.yml', text: `# ${NOTE.join('\n# ')}\nall:\n  children:\n    lab:\n      vars:\n        ansible_connection: ansible.netcommon.network_cli\n        ansible_network_os: cisco.ios.ios\n        ansible_user: "<USERNAME>"\n        # Keep the password out of this file: run with --ask-pass or use Ansible Vault.\n      hosts:\n${ios.map(n => `        ${n}:\n          ansible_host: "<MANAGEMENT-IP>"`).join('\n')}\n` });
  files.push({ name: 'ansible/apply.yml', text: playbook('Apply the changes', 'changes') }, { name: 'ansible/rollback.yml', text: playbook('Undo the changes', 'rollback') });
  files.push({ name: 'README.txt', text: readme(changed, checks, when) });
  return files;
}
const playbook = (title, dir) => `# ${NOTE.join('\n# ')}
# Look first, change nothing:  ansible-playbook -i inventory.yml ${dir === 'changes' ? 'apply' : 'rollback'}.yml --check --diff
- name: ${title}
  hosts: lab
  gather_facts: false
  serial: 1
  tasks:
    - name: Find the file for this device
      ansible.builtin.stat:
        path: "../${dir}/{{ inventory_hostname }}.txt"
      delegate_to: localhost
      register: file
    - name: Send it, after saving a copy of the running config
      cisco.ios.ios_config:
        src: "../${dir}/{{ inventory_hostname }}.txt"
        backup: true
      when: file.stat.exists
# The running config is not saved to startup. Test first, then save on each device.
`;
function readme(changed, checks, when) {
  const out = ['TS LAB EXPORT', when.toISOString().slice(0, 16).replace('T', ' ') + ' UTC', '', ...NOTE, 'This simulator is not Cisco software and is not affiliated with Cisco.', '',
    'full/      the whole configuration of each device', 'changes/   only what changed since this mode started', 'rollback/  the commands that undo those changes', 'cabling.csv  every cable', 'Settings of PCs, servers and wireless controllers are not included.', 'ansible/   inventory and playbooks for the change files', '',
    changed.length ? `Devices with changes: ${changed.join(', ')}` : 'No configuration has changed since this mode started.'];
  for (const c of checks || []) {
    out.push('', c.title);
    for (const r of c.rows) out.push(`  ${r.pass ? 'PASS' : 'FAIL'}  ${r.label}`, ...(r.items || []).slice(0, 20).map(i => `          ${i}`));
  }
  return out.join('\r\n') + '\r\n';
}

// --- a plain .zip with no compression ---
let crcT = null;
function crc32(b) {
  if (!crcT) crcT = Uint32Array.from({ length: 256 }, (_, n) => { for (let k = 0; k < 8; k++) n = n & 1 ? 0xedb88320 ^ (n >>> 1) : n >>> 1; return n; });
  let c = 0xffffffff;
  for (const x of b) c = crcT[(c ^ x) & 255] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}
export function zip(files, when = new Date()) {
  const enc = new TextEncoder(), parts = [], dir = [];
  const time = (when.getHours() << 11) | (when.getMinutes() << 5) | (when.getSeconds() >> 1), date = ((when.getFullYear() - 1980) << 9) | ((when.getMonth() + 1) << 5) | when.getDate();
  let at = 0;
  const rec = (sig, f) => { const b = new DataView(new ArrayBuffer(f.reduce((s, [n]) => s + n, 4))); b.setUint32(0, sig, true); let p = 4; for (const [n, v] of f) { if (n === 2) b.setUint16(p, v, true); else b.setUint32(p, v, true); p += n; } return new Uint8Array(b.buffer); };
  for (const f of files) {
    const name = enc.encode(f.name), data = enc.encode(f.text), crc = crc32(data);
    const common = [[2, 20], [2, 0x800], [2, 0], [2, time], [2, date], [4, crc], [4, data.length], [4, data.length], [2, name.length], [2, 0]];
    const head = rec(0x04034b50, common);
    dir.push(rec(0x02014b50, [[2, 20], ...common, [2, 0], [2, 0], [2, 0], [4, 0], [4, at]]), name);
    parts.push(head, name, data);
    at += head.length + name.length + data.length;
  }
  const size = dir.reduce((s, b) => s + b.length, 0);
  return new Blob([...parts, ...dir, rec(0x06054b50, [[2, 0], [2, 0], [2, files.length], [2, files.length], [4, size], [4, at], [2, 0]])], { type: 'application/zip' });
}

// A setup file can be shared, so it carries no password that was typed here. Device logins become the
// published lab password, and Wi-Fi passphrases become stand-ins that still match each other.
export function shareable(netJson) {
  const o = JSON.parse(JSON.stringify(netJson)), lab = fakeSecret('Cisco123'), wifi = new Map();
  const line = l => (/ secret 5 /.test(l) ? l.replace(/ secret 5 \S+/, ' secret 5 ' + lab) : redact(l).replace(/^banner motd .*/, () => l));
  for (const d of o.devices) {
    for (const c of [d.cfg, d.startup]) if (c) c.sec = c.sec.map(([k, v]) => [k, v.map(line)]);
    if (d.host?.psk) {
      if (!wifi.has(d.host.psk)) wifi.set(d.host.psk, `wifi-passphrase-${wifi.size + 1}`);
      d.host.psk = wifi.get(d.host.psk);
    }
    Object.assign(d.rt, { log: [], msgs: [], files: [] }); // no activity history either
  }
  return o;
}
