// Command-line sessions: IosSession for routers and switches, PcSession for PCs and servers.
// write(text, kind, data): kind is undefined for normal output, 'note' for a simulator notice,
// 'explain' for a failed ping or traceroute that the page can explain.
import { ip2n, n2ip, fakeSecret, macDash, parseIf } from './util.js';
import { capsOf } from './models.js';
import { Grammar } from './grammar.js';
import { configGrammar, execConfig, MODE_PROMPT } from './commands.js';
import { isLL } from './v6.js';
import { SHOW } from './show.js';
import { HELP } from './help.js';
import { ping, trace, resolve, remote, dnsQuery, web, service } from './packet.js';

const PRIV = /^show (running|startup|logging|access-lists|ip access|ip nat|port-security)/;

const EXEC = [
  { p: 'enable', h: x => x.s.enable() }, { p: 'disable', h: x => { x.s.priv = false; } },
  { p: '{exit|logout|quit}', h: x => x.s.leave() },
  { p: 'ping <host:word> [repeat <n:1-10000>] [size <z:36-18024>] [source <src:word>]', h: x => x.s.ping(x.a) },
  { p: 'ping <host:word> source <src:word> [repeat <n:1-10000>]', h: x => x.s.ping(x.a) },
  { p: 'ping {ip|ipv6} <host:word> [repeat <n:1-10000>] [size <z:36-18024>] [source <src:word>]', h: x => x.s.ping(x.a) }, { p: 'ping {ip|ipv6} <host:word> source <src:word> [repeat <n:1-10000>]', h: x => x.s.ping(x.a) }, { p: 'traceroute {ip|ipv6} <host:word> [source <src:word>]', h: x => x.s.traceroute(x.a) }, { p: 'traceroute <host:word> [source <src:word>]', h: x => x.s.traceroute(x.a) },
  { p: 'ssh -l <user:word> <host:word>', h: x => x.s.connect(x.a.host, 'ssh', x.a.user) }, { p: 'ssh [-v {1|2}] <host:word>', h: x => x.s.connect(x.a.host, 'ssh', null) },
  { p: 'telnet <host:word>', h: x => x.s.connect(x.a.host, 'telnet', null) },
  { p: 'terminal {length|width|monitor|no monitor} [<n:0-512>]', h: () => {} },
  { p: 'configure terminal', priv: 1, h: x => x.s.configure() },
  { p: 'copy running-config startup-config', priv: 1, h: x => x.s.save('Destination filename [startup-config]? ') },
  { p: 'copy startup-config running-config', priv: 1, unsup: 'Use "reload" to go back to the saved configuration.' },
  { p: 'copy {running-config|startup-config} {tftp:|tftp}', priv: 1, h: x => x.s.tftp() }, { p: 'copy {running-config|startup-config} <url:word>', priv: 1, h: x => x.s.tftpUrl(x.a.url) },
  { p: 'copy <url:word> {running-config|startup-config}', priv: 1, unsup: 'Backups to a TFTP server work, but restoring from one doesn\'t.' },
  { p: 'copy {tftp:|tftp|flash:|ftp:|scp:|http:} [<rest:line>]', priv: 1, unsup: 'Backups to a TFTP server work, but restoring from one doesn\'t.' },
  { p: 'write [memory]', priv: 1, h: x => x.s.save('') }, { p: 'write terminal', priv: 1, h: x => x.s.run('show running-config') },
  { p: 'write erase', priv: 1, h: x => x.s.erase() }, { p: 'erase startup-config', priv: 1, h: x => x.s.erase() },
  { p: 'reload', priv: 1, h: x => x.s.reload() },
  { p: 'clear ip dhcp binding <w:word>', c: 'RM', priv: 1, h: x => { for (const [m, l] of Object.entries(x.s.dev.rt.leases)) if (x.a.w === '*' || n2ip(l.ip) === x.a.w) delete x.s.dev.rt.leases[m]; } },
  { p: 'clear ip dhcp snooping binding', c: 'S', priv: 1, h: x => { x.s.dev.rt.snoop = {}; } },
  { p: 'clear ip nat translation <w:word>', c: 'R', priv: 1, h: x => { x.s.dev.rt.nat = []; } },
  { p: 'clear ipv6 neighbors', c: 'RM', priv: 1, h: x => { x.s.dev.rt.nd = {}; } },
  { p: 'clear {arp-cache|arp}', priv: 1, h: x => { x.s.dev.rt.arp = {}; } }, { p: 'clear mac address-table [dynamic]', c: 'S', priv: 1, h: () => {} },
  { p: 'clear {access-list counters|ip access-list counters} [<w:word>]', priv: 1, h: x => { x.s.dev.rt.acl = {}; } }, { p: 'clear counters [<if:if>]', priv: 1, h: () => {} },
  { p: 'clear logging', priv: 1, h: x => { x.s.dev.rt.log = []; } }, { p: 'clear ip ospf process', c: 'RM', priv: 1, h: () => {} },
  { p: 'clear port-security {sticky|all|dynamic} [interface <if:if>]', c: 'S', priv: 1, h: x => x.s.clearSecure(x.a.if) },
  { p: '{debug|undebug|test|monitor|archive|dir|more|delete|format|setup|verify|send|vlan|license|boot|mkdir|rename|tclsh|event} [<rest:line>]', unsup: '' },
  ...SHOW.map(c => ({ ...c, show: 1, priv: PRIV.test(c.p) ? 1 : 0 })),
];
const grammars = new Map();
function execGrammar(caps, priv) {
  const k = caps + priv;
  if (!grammars.has(k)) grammars.set(k, new Grammar(EXEC.filter(c => (priv || !c.priv) && (!c.c || [...c.c].some(l => caps.includes(l))))));
  return grammars.get(k);
}

class Base {
  constructor(net, id, write) {
    this.net = net;
    this.id = id;
    this.write = write;
    this.history = [];
    this.child = null; // an SSH session opened from here
    this.ask = null; // what to do with the next line: {prompt, hide, fn}
    this.lastFail = null;
  }
  get dev() { return this.net.get(this.id); }
  get D() { return this.net.S.d.get(this.id); }
  get top() { return this.child ? this.child.top : this; }
  // Where the typed line goes: the innermost session.
  input(line) { if (this.child) this.child.input(line); else this.take(line); }
  get prompt() { return this.child ? this.child.prompt : this.ask ? this.ask.prompt : this.ownPrompt; }
  get hidden() { return this.child ? this.child.hidden : !!this.ask?.hide; }
  explain(r, dst) {
    if (!r || r.ok) return;
    this.lastFail = { trip: r, from: this.id, dst };
    this.write('', 'explain', this.lastFail);
  }
  // Called after every change: an SSH session ends when its path breaks.
  check() {
    if (!this.child) return;
    const r = remote(this.net.S, this.D, this.child.dst, 'ssh', null, { count: false });
    if (!r.ok || r.at.dev.id !== this.child.id) {
      this.child = null;
      this.write(`\n[Connection to the remote device was lost: ${r.reason || 'the address now belongs to another device'}]`, 'note');
    } else this.child.check();
  }
  openSsh(dst, proto, user, refusedText, timeoutText) {
    const r = remote(this.net.S, this.D, dst, proto);
    if (!r.ok) {
      this.write(r.code === 'closed' ? `[Connection to ${n2ip(dst)} closed by foreign host]` : r.code === 'refused' ? refusedText : timeoutText);
      this.explain(r, dst);
      return;
    }
    const X = r.at;
    let tries = 0;
    const pass = u => ({ prompt: 'Password: ', hide: true, fn: pw => {
      const acc = X.c.users.get(u);
      if (acc && acc.secret === fakeSecret(pw)) {
        this.ask = null;
        const again = remote(this.net.S, this.D, dst, proto, null, { count: false });
        if (!again.ok || again.at !== this.net.S.d.get(X.dev.id)) { this.write('[Connection to the remote device was lost]', 'note'); return; }
        this.child = new IosSession(this.net, X.dev.id, this.write, { via: 'ssh', dst, priv: acc.priv >= 15, onExit: () => { this.child = null; this.write(`\n[Connection to ${n2ip(dst)} closed by foreign host]`); } });
        this.child.banner();
        return;
      }
      if (++tries >= 3) { this.ask = null; this.write('% Authentication failed.'); return; }
      this.write('% Login invalid\n');
      this.ask = pass(u);
    } });
    this.ask = user ? pass(user) : { prompt: 'Username: ', hide: false, fn: u => { this.ask = pass(u); } };
  }
}

export class IosSession extends Base {
  constructor(net, id, write, o = {}) {
    super(net, id, write);
    this.via = o.via || 'console';
    this.dst = o.dst ?? null;
    this.onExit = o.onExit || null;
    this.priv = !!o.priv;
    this.st = null; // configuration mode: {mode, secs}
    this.rt = this.dev.rt; // replaced by a new object at every restart
    this.held = null; // stored-only lines collected during a paste
    this.multi = null; // a banner being typed over several lines
  }
  banner() {
    const c = this.D.c;
    if (c?.banner) this.write('\n' + c.banner + '\n');
    if (this.via === 'console' && c?.conLogin) this.consoleLogin();
  }
  // "login local" on the console asks for a user before anything else.
  consoleLogin() {
    const user = () => { this.ask = { prompt: 'Username: ', fn: u => { this.ask = { prompt: 'Password: ', hide: true, fn: pw => {
      const acc = this.D.c.users.get(u);
      if (acc?.secret === fakeSecret(pw)) { this.priv = acc.priv >= 15; return; }
      this.write('% Login invalid\n');
      user();
    } }; } }; };
    user();
  }
  get ownPrompt() {
    if (!this.dev) return '';
    if (!this.dev.power) return '';
    if (this.multi) return '';
    const h = this.dev.cfg.get('', 'hostname') || 'Router';
    if (this.st) return `${h}(${this.st.secs.length > 1 && this.st.mode === 'if' ? 'config-if-range' : /\.\d+$/.test(this.st.secs[0]) && this.st.mode === 'if' ? 'config-subif' : MODE_PROMPT[this.st.mode]})#`;
    return h + (this.priv ? '#' : '>');
  }
  // A restart puts the session back to the start.
  sync() {
    if (this.rt === this.dev.rt) return;
    this.rt = this.dev.rt;
    Object.assign(this, { priv: false, st: null, ask: null, multi: null, child: null });
    if (this.via === 'console' && this.dev.power && this.D.c?.conLogin) this.consoleLogin();
  }
  take(line) {
    if (!this.dev) return;
    this.sync();
    if (!this.dev.power) { this.write(`${this.dev.name} has no power.`, 'note'); return; }
    if (this.ask) { const a = this.ask; this.ask = null; a.fn(line); return; }
    if (this.multi) {
      const i = line.indexOf(this.multi.delim);
      if (i < 0) { this.multi.text += (this.multi.text ? '\n' : '') + line; return; }
      this.dev.cfg.set('', `banner motd ^C${(this.multi.text + '\n' + line.slice(0, i)).trim()}^C`);
      this.multi = null;
      this.net.touch();
      return;
    }
    const t = line.trim();
    if (!t || t[0] === '!') return;
    this.history.push(t);
    if (this.history.length > 50) this.history.shift();
    if (this.st) this.config(line); else this.run(line);
  }
  paste(text) {
    const lines = text.replace(/\r/g, '').split('\n');
    this.top.held = [];
    for (const l of lines) {
      const s = this.top;
      if (l.trim()) this.write(this.prompt + (this.hidden ? '' : l), 'echo');
      if (s.held === null) s.held = [];
      this.input(l);
    }
    const s = this.top, held = s.held || [];
    s.held = this.held = null;
    if (held.length) this.write(`% ${held.length} pasted line${held.length > 1 ? 's are' : ' is'} kept in the config but ${held.length > 1 ? 'have' : 'has'} no effect in this simulator: ${[...new Set(held.map(h => h.replace(/^no /, '').split(' ').slice(0, 2).join(' ')))].join(', ')}`, 'note');
  }
  error(text, e, offset = 0) {
    if (e.type === 'incomplete' || e.err === 'incomplete') this.write('% Incomplete command.');
    else if (e.type === 'ambiguous' || e.err === 'ambiguous') this.write(`% Ambiguous command:  "${text.trim()}"`);
    else {
      this.write(' '.repeat(this.prompt.length + (e.pos ?? 0) + offset) + "^\n% Invalid input detected at '^' marker.\n");
      if ((e.pos ?? 0) > 0) this.write('% If that is a real IOS command, this simulator doesn\'t have it. Type ? to see what it has.', 'note');
    }
  }

  config(line) {
    const t = line.trim(), low = t.toLowerCase();
    if (low === 'end' || low === '\x1a') { this.endConfig(); return; }
    if (low === 'exit' || 'exit'.startsWith(low) && low.length > 2) {
      if (this.st.mode === 'g') this.endConfig(); else this.st = { mode: 'g', secs: [''] };
      return;
    }
    const d = /^\s*do\s+/i.exec(line);
    if (d) { this.run(line.slice(d[0].length), d[0].length); return; }
    const r = execConfig(this.dev, this.st, line, { net: this.net });
    if (r.err) { this.error(line, r.err); return; }
    if (r.unsup) { this.write(r.unsup, 'note'); return; }
    if (r.banner) { this.multi = r.banner; this.write(`Enter TEXT message.  End with the character '${r.banner.delim}'.`); return; }
    for (const o of r.out) this.write(o);
    if (r.stored) {
      if (this.held) this.held.push(r.stored);
      else this.write(`% Kept in the config, but "${r.stored.replace(/^no /, '').split(' ').slice(0, 2).join(' ')}" has no effect in this simulator.`, 'note');
    }
    this.net.touch();
  }
  endConfig() {
    this.st = null;
    this.net.touch();
    this.net.log(this.dev, `%SYS-5-CONFIG_I: Configured from console by ${this.via === 'ssh' ? 'vty0' : 'console'}`);
  }

  run(line, offset = 0) {
    let cmd = line, filter = null;
    const bar = line.indexOf('|');
    if (bar > 0 && /^\s*sh/i.test(line)) {
      cmd = line.slice(0, bar).trimEnd();
      const m = /^\s*(\S+)\s+(.+?)\s*$/.exec(line.slice(bar + 1)), k = m && ['include', 'exclude', 'begin', 'section'].filter(x => x.startsWith(m[1].toLowerCase()));
      if (!k || k.length !== 1) { this.write('% Use "| include", "| exclude", "| begin" or "| section" followed by text.'); return; }
      filter = { k: k[0], t: m[2] };
    }
    const r = execGrammar(capsOf(this.dev.model), this.priv).match(cmd);
    if (r.err) {
      // A bare word that could be a name: IOS tries to connect to it. Here it's a typing error.
      if (!this.priv && !execGrammar(capsOf(this.dev.model), true).match(cmd).err) { this.write('% This command needs privileged mode. Type "enable" first.', 'note'); return; }
      if (/^\s*(int|interface|hostname|router|vlan|ip|line|switchport|no)\b/i.test(cmd) && r.err === 'invalid') this.hint = true;
      this.error(line, { type: r.err, pos: r.pos }, offset);
      if (this.hint) { this.hint = false; if (this.priv) this.write('% That is a configuration command. Type "configure terminal" first.', 'note'); }
      return;
    }
    if (r.cmd.unsup !== undefined) { this.write(`% "${r.words.join(' ')}" is a real IOS command, but this simulator doesn't support it. ${r.cmd.unsup}`.trim(), 'note'); return; }
    const x = { s: this, net: this.net, S: this.net.S, D: this.D, dev: this.dev, c: this.D.c, a: r.args, w: r.words, priv: this.priv ? 15 : 1, history: this.history };
    const out = r.cmd.h(x);
    if (r.cmd.show && typeof out === 'string') {
      const text = filter ? pipe(out, filter) : out;
      if (text) this.write(text);
    }
  }

  enable() {
    if (this.priv) return;
    const want = this.D.c.enable;
    if (!want) {
      if (this.via === 'console') this.priv = true; else this.write('% Error in authentication.');
      return;
    }
    let n = 0;
    const q = () => ({ prompt: 'Password: ', hide: true, fn: pw => {
      if (fakeSecret(pw) === want) { this.priv = true; return; }
      if (++n >= 3) this.write('% Bad secrets\n'); else this.ask = q();
    } });
    this.ask = q();
  }
  leave() {
    if (this.onExit) { this.onExit(); return; }
    this.priv = false;
    this.write(`\n${this.dev.name} con0 is now available\n`);
    this.banner();
  }
  configure() {
    this.st = { mode: 'g', secs: [''] };
    this.write('Enter configuration commands, one per line.  End with CNTL/Z.');
  }
  save(first) {
    this.net.S; // settle first, so learned sticky addresses are saved too
    this.net.save(this.dev);
    this.write(`${first ? first + '\n' : ''}Building configuration...\n[OK]`);
  }
  erase() {
    this.ask = { prompt: 'Erasing the saved configuration. Continue? [confirm]', fn: t => {
      if (/^n/i.test(t)) return;
      this.dev.startup = null;
      this.write('[OK]\nErase of nvram: complete');
    } };
  }
  reload() {
    const go = () => { this.ask = { prompt: 'Proceed with reload? [confirm]', fn: t => {
      if (/^n/i.test(t)) return;
      const name = this.dev.name, via = this.via;
      this.net.boot(this.dev);
      this.write(`\n%SYS-5-RELOAD: Reload requested by console.\n\n${name} is restarting with its saved configuration.\n`);
      if (via === 'ssh') this.onExit?.(); else { this.sync(); this.banner(); }
    } }; };
    if (!this.net.unsaved(this.dev)) { go(); return; }
    this.ask = { prompt: 'System configuration has been modified. Save? [yes/no]: ', fn: t => { if (/^y/i.test(t)) this.save(''); go(); } };
  }
  clearSecure(only) {
    for (const s of this.dev.cfg.secs('interface ')) {
      if (only && s !== 'interface ' + only) continue;
      this.dev.cfg.filter(s, l => !/^switchport port-security mac-address sticky \S/.test(l));
      delete this.dev.rt.ps[s.slice(10)];
    }
    this.net.touch();
  }

  source(text, dst) {
    const name = parseIf(text), of = i => (typeof dst === 'bigint' ? i.v6.map(a => a.ip) : i.ip === null ? [] : [i.ip]);
    const hit = this.D.l3.flatMap(i => of(i).map(ip => [i, ip])).find(([i, ip]) => i.name === name || n2ip(ip) === text.toUpperCase());
    if (hit) return hit[1];
    this.write('% Invalid source. Use an interface name, such as Vlan10, or one of this device\'s addresses.');
    return null;
  }
  target(host) {
    const r = resolve(this.net.S, this.D, host);
    if (r.ok) return r.ip;
    this.write(`% Unrecognized host or address, or protocol not running.`);
    if (r.reason) this.write(`% ${r.reason}.`, 'note');
    return null;
  }
  ping(a, via = null) {
    const dst = this.target(a.host);
    if (dst === null) return;
    // A link-local address exists on every cable, so the router asks which interface to use.
    if (typeof dst === 'bigint' && isLL(dst) && !via) {
      this.ask = { prompt: 'Output Interface: ', fn: t => {
        const I = this.D.l3.find(i => i.name === parseIf(t.trim()) && i.ll);
        if (I) this.ping(a, I); else this.write('% Invalid interface. Use the name of an interface with IPv6, such as GigabitEthernet0/0/1.');
      } };
      return;
    }
    let src = null;
    if (a.src) {
      src = this.source(a.src, dst);
      if (src === null) return;
    }
    const n = +(a.n || 5), r = ping(this.net.S, this.D, dst, { src, via });
    const marks = Array.from({ length: n }, (_, i) => (r.ok ? '!' : r.icmpFrom && i % 2 === 0 ? 'U' : '.')).join('').replace(/.{70}(?=.)/g, '$&\n');
    this.write(`Type escape sequence to abort.\nSending ${n}, ${a.z || 100}-byte ICMP Echos to ${n2ip(dst)}, timeout is 2 seconds:${src ? `\nPacket sent with a source address of ${n2ip(src)}` : ''}\n${marks}\nSuccess rate is ${r.ok ? 100 : 0} percent (${r.ok ? n : 0}/${n})${r.ok ? ', round-trip min/avg/max = 1/2/4 ms' : ''}`);
    this.explain(r, dst);
  }
  traceroute(a) {
    const dst = this.target(a.host);
    if (dst === null) return;
    const src = a.src ? this.source(a.src, dst) : null;
    if (a.src && src === null) return;
    if (typeof dst === 'bigint' && isLL(dst)) { this.write('% A link-local address is always one hop away. Use ping, which asks for the interface.'); return; }
    const r = trace(this.net.S, this.D, dst, src);
    this.write(`Type escape sequence to abort.\nTracing the route to ${n2ip(dst)}\n\n${r.hops.map((h, i) => ` ${String(i + 1).padStart(2)} ${h.ip === null ? ' *  *  *' : `${n2ip(h.ip)} ${h.bad ? '!H  *  !H' : '1 msec 1 msec 1 msec'}`}`).join('\n')}`);
    if (!r.ok) this.explain(r.last, dst);
  }
  // copy running-config tftp: asks for the server and the file name.
  tftp() {
    const name = `${this.dev.name}-confg`;
    this.ask = { prompt: 'Address or name of remote host []? ', fn: host => {
      if (!host.trim()) { this.write('%Error: no address was given'); return; }
      const ip = this.target(host.trim());
      if (ip === null) return;
      this.ask = { prompt: `Destination filename [${name}]? `, fn: f => this.sendFile(ip, f.trim() || name) };
    } };
  }
  tftpUrl(url) {
    const m = /^tftp:\/\/([^/]+)\/?(.*)$/i.exec(url), ip = m && this.target(m[1]);
    if (!m) this.write('% Use "copy running-config startup-config" or "copy running-config tftp:".'); else if (ip !== null) this.sendFile(ip, m[2] || `${this.dev.name}-confg`);
  }
  sendFile(ip, file) {
    const r = service(this.net.S, this.D, ip, 'tftp'), size = this.dev.cfg.render().length;
    if (!r.ok) { this.write(`.....\n%Error opening tftp://${n2ip(ip)}/${file} (Timed out)`); this.explain(r, ip); return; }
    const rt = r.at.dev.rt;
    rt.files = [...rt.files.filter(f => f.name !== file), { name: file.slice(0, 80), from: this.dev.name, size, t: Date.now() }].slice(-100);
    this.write(`!!\n[OK - ${size} bytes]\n\n${size} bytes copied in 0.1 secs`);
  }
  connect(host, proto, user) {
    const dst = this.target(host);
    if (dst === null) return;
    if (proto === 'telnet') {
      const r = remote(this.net.S, this.D, dst, 'telnet');
      this.write(`Trying ${n2ip(dst)} ...\n${r.ok ? '% Telnet logins aren\'t supported in this simulator. Use SSH.' : r.code === 'refused' || r.code === 'closed' ? '% Connection refused by remote host' : '% Connection timed out; remote host not responding'}`);
      if (!r.ok) this.explain(r, dst);
      return;
    }
    this.openSsh(dst, 'ssh', user, '% Connection refused by remote host', '% Connection timed out; remote host not responding');
  }

  // --- Tab and "?" ---
  grammarFor(text) {
    const s = this.top, caps = capsOf(s.dev.model);
    let pre = '', body = text;
    if (s.st) {
      const d = /^\s*(do|no|default)\s+/i.exec(text);
      if (d && /^d/i.test(d[1]) && d[1].toLowerCase() === 'do') return { g: [execGrammar(caps, true)], pre: d[0], body: text.slice(d[0].length) };
      if (d && d[1].toLowerCase() === 'no') { pre = d[0]; body = text.slice(pre.length); }
      return { g: [configGrammar(s.st.mode, caps), ...(s.st.mode === 'g' ? [] : [configGrammar('g', caps)])], pre, body, extra: pre ? [] : ['do', 'end', 'exit', 'no'] };
    }
    return { g: [execGrammar(caps, s.priv)], pre, body };
  }
  complete(text) {
    if (this.child) return this.child.complete(text);
    if (this.ask || /\s$/.test(text) || !text.trim()) return text;
    const { g, pre, body, extra = [] } = this.grammarFor(text);
    for (const gr of g) {
      const n = gr.next(body), kws = (n.items || []).filter(i => i.kw).map(i => i.kw);
      if (!/\s/.test(body.trim())) kws.push(...extra.filter(e => e.startsWith(n.partial.toLowerCase())));
      const u = [...new Set(kws)];
      if (u.length === 1) return pre + body.slice(0, body.length - n.partial.length) + u[0] + ' ';
      if (u.length > 1) return text;
    }
    return text;
  }
  help(text) {
    if (this.child) { this.child.help(text); return; }
    if (this.ask || !this.dev.power) return;
    const { g, body, extra = [] } = this.grammarFor(text), partial = text.trim() !== '' && !/\s$/.test(text);
    const n = g[0].next(body);
    let items = n.items || [];
    if (n.err && g[1]) items = g[1].next(body).items || [];
    if (!body.trim() || (!/\s/.test(body.trim()) && partial)) items = [...items, ...extra.filter(e => e.startsWith(body.trim().toLowerCase())).map(kw => ({ kw }))];
    if (!items.length) { this.write(n.err === 'ambiguous' ? `% Ambiguous command:  "${text.trim()}"` : '% Unrecognized command'); return; }
    const seen = new Set();
    items = items.filter(i => !seen.has(i.kw || i.show) && seen.add(i.kw || i.show)).sort((a, b) => (a.kw ? 0 : 1) - (b.kw ? 0 : 1) || (a.kw || '').localeCompare(b.kw || ''));
    if (partial) { this.write(items.map(i => i.kw || i.show).join('  ')); return; }
    this.write(items.map(i => `  ${(i.kw || i.show).padEnd(20)} ${i.kw ? HELP[i.kw] || '' : ''}`.trimEnd()).join('\n'));
  }
}

export function pipe(text, { k, t }) {
  let re;
  try { re = new RegExp(t); } catch { re = new RegExp(t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')); }
  const l = text.split('\n');
  if (k === 'include') return l.filter(x => re.test(x)).join('\n');
  if (k === 'exclude') return l.filter(x => !re.test(x)).join('\n');
  if (k === 'begin') { const i = l.findIndex(x => re.test(x)); return i < 0 ? '' : l.slice(i).join('\n'); }
  const out = [];
  for (let i = 0; i < l.length; i++) {
    if (!re.test(l[i])) continue;
    out.push(l[i]);
    if (/^\s/.test(l[i])) continue;
    while (i + 1 < l.length && /^\s/.test(l[i + 1])) out.push(l[++i]);
  }
  return out.join('\n');
}

const apipa = mac => `169.254.${1 + (parseInt(mac.slice(8, 10), 16) % 253)}.${1 + (parseInt(mac.slice(10), 16) % 253)}`;
// The address a PC shows, including the 169.254 one it gives itself when DHCP fails.
export function hostAddress(net, dev) {
  const I = net.S.d.get(dev.id).l3[0];
  if (!I || !I.up) return { state: 'down', why: I?.why || 'It has no connection' };
  if (I.ip !== null) return { state: 'ok', ip: n2ip(I.ip), mask: n2ip(I.mask), gw: I.gw ? n2ip(I.gw) : '', dns: I.dns ? n2ip(I.dns) : '' };
  return dev.host.dhcp ? { state: 'apipa', ip: apipa(I.mac), mask: '255.255.0.0', gw: '', dns: '', why: (dev.rt.dhcpWhy || []).join('. ') } : { state: 'none', why: 'No address is set' };
}

export class PcSession extends Base {
  get ownPrompt() { return this.dev?.power ? 'C:\\>' : ''; }
  take(line) {
    if (!this.dev) return;
    if (!this.dev.power) { this.write(`${this.dev.name} has no power.`, 'note'); return; }
    if (this.ask) { const a = this.ask; this.ask = null; a.fn(line); return; }
    const w = line.trim().split(/\s+/), c = w[0].toLowerCase();
    if (!c) return;
    this.history.push(line.trim());
    if (this.history.length > 50) this.history.shift();
    const f = { ipconfig: 'ipconfig', ping: 'ping', tracert: 'tracert', traceroute: 'tracert', nslookup: 'nslookup', ssh: 'ssh', arp: 'arp', help: 'helpText', '?': 'helpText', curl: 'curl', hostname: 'host' }[c];
    if (!f) { this.write(`'${w[0]}' is not recognized as an internal or external command. Type help for the list.`); return; }
    this[f](w.slice(1));
  }
  paste(text) { for (const l of text.replace(/\r/g, '').split('\n')) { if (l.trim()) { this.write(this.prompt + (this.hidden ? '' : l), 'echo'); this.input(l); } } }
  complete(text) { return this.child ? this.child.complete(text) : text; }
  help(text) { if (this.child) this.child.help(text); else this.helpText(); }
  helpText() { this.write('ipconfig [/all | /renew | /release]\nping [-n count] address\ntracert address\nnslookup name\nssh -l user address\ncurl http://address\narp -a'); }
  host() { this.write(this.dev.name); }
  ipconfig(w) {
    const o = (w[0] || '').toLowerCase(), h = this.dev.host;
    if (o === '/renew') {
      if (!h.dhcp) { this.write('This adapter has a static address, so there is nothing to renew.'); return; }
      const r = this.net.renew(this.id);
      if (!r.ok) {
        this.write(this.D.l3[0].up ? 'An error occurred while renewing interface Ethernet0: unable to contact your DHCP server. Request has timed out.' : 'No operation can be performed on Ethernet0 while it has its media disconnected.');
        this.lastFail = { dhcp: r.why, from: this.id };
        this.write('', 'explain', this.lastFail);
      }
    } else if (o === '/release') { this.dev.rt.lease = null; this.net.touch(); } else if (o && o !== '/all') { this.write('Use ipconfig, ipconfig /all, ipconfig /renew or ipconfig /release.'); return; }
    const a = hostAddress(this.net, this.dev), l = this.dev.rt.lease, I = this.D.l3[0], row = (k, v) => `   ${(k + ' ').padEnd(32, '. ')}: ${v}`;
    const out = ['', I.name === 'Wireless0' ? 'Wireless LAN adapter Wi-Fi:' : 'Ethernet adapter Ethernet0:', ''];
    if (a.state === 'down') { this.write([...out, row('Media State', 'Media disconnected')].join('\n')); return; }
    if (o === '/all') out.push(row('Physical Address', macDash(I.mac)), row('DHCP Enabled', h.dhcp ? 'Yes' : 'No'));
    for (const a6 of I.v6) out.push(row('IPv6 Address', n2ip(a6.ip)));
    if (I.ll) out.push(row('Link-local IPv6 Address', n2ip(I.ll)));
    out.push(row('Connection-specific DNS Suffix', l?.domain && h.dhcp ? l.domain : ''), row(a.state === 'apipa' ? 'Autoconfiguration IPv4 Address' : 'IPv4 Address', a.ip || '0.0.0.0'), row('Subnet Mask', a.mask || '0.0.0.0'), row('Default Gateway', [I.gw6 ? n2ip(I.gw6) : '', a.gw].filter(Boolean).join('\n' + ' '.repeat(37))));
    if (o === '/all') { if (h.dhcp && l) out.push(row('DHCP Server', n2ip(l.server))); out.push(row('DNS Servers', a.dns || '')); }
    this.write(out.join('\n'));
  }
  lookup(name) {
    const r = resolve(this.net.S, this.D, name);
    if (r.ok) return r.ip;
    this.write(`Ping request could not find host ${name}. Please check the name and try again.`);
    if (r.trip && !r.trip.ok) this.explain(r.trip, null); else if (r.reason) this.write(r.reason + '.', 'note');
    return null;
  }
  ping(w) {
    let n = 4;
    const i = w.indexOf('-n');
    if (i >= 0) { n = Math.min(20, Math.max(1, +w[i + 1] || 4)); w.splice(i, 2); }
    w = w.filter(x => !['-t', '-4', '-6'].includes(x));
    if (!w[0]) { this.write('Type an address or a name after ping.'); return; }
    const dst = this.lookup(w[0]);
    if (dst === null) return;
    const ip = n2ip(dst), r = ping(this.net.S, this.D, dst);
    let line = 'Request timed out.';
    const six = typeof dst === 'bigint', I = this.D.l3[0];
    if (r.ok) line = `Reply from ${n2ip(r.replyFrom ?? dst)}: ${six ? 'time=1ms' : `bytes=32 time=1ms TTL=${r.ttl ?? 128}`}`;
    else if (r.icmpFrom) line = `Reply from ${n2ip(r.icmpFrom)}: ${r.code === 'ttl' ? 'TTL expired in transit.' : 'Destination host unreachable.'}`;
    else if (!I.up || (six ? r.at === this.D && r.code === 'noroute' : I.ip === null)) line = 'PING: transmit failed. General failure.';
    this.write(`\nPinging ${ip} with 32 bytes of data:\n\n${Array(n).fill(line).join('\n')}\n\nPing statistics for ${ip}:\n    Packets: Sent = ${n}, Received = ${r.ok ? n : 0}, Lost = ${r.ok ? 0 : n} (${r.ok ? 0 : 100}% loss)`);
    this.explain(r, dst);
  }
  tracert(w) {
    const t = w.filter(x => !['-d', '-4', '-6'].includes(x))[0];
    if (!t) { this.write('Type an address or a name after tracert.'); return; }
    const dst = this.lookup(t);
    if (dst === null) return;
    const r = trace(this.net.S, this.D, dst);
    this.write(`\nTracing route to ${n2ip(dst)} over a maximum of 30 hops\n\n${r.hops.map((h, i) => `${String(i + 1).padStart(3)}   ${h.ip === null ? '  *        *        *     Request timed out.' : h.bad ? `${n2ip(h.ip)}  reports: Destination host unreachable.` : `<1 ms    <1 ms    <1 ms  ${n2ip(h.ip)}`}`).join('\n')}\n\n${r.ok ? 'Trace complete.' : 'Trace stopped.'}`);
    if (!r.ok) this.explain(r.last, dst);
  }
  nslookup(w) {
    if (!w[0]) { this.write('Type a name after nslookup.'); return; }
    const srv = w[1] ? ip2n(w[1]) : this.D.l3[0]?.dns;
    if (!srv) { this.write('No DNS server is set on this device.'); return; }
    const r = dnsQuery(this.net.S, this.D, w[0], srv);
    this.write(`\nServer:  ${r.server || 'UnKnown'}\nAddress:  ${n2ip(srv)}\n\n${r.ok ? `Name:    ${w[0]}\nAddress:  ${n2ip(r.ip)}` : r.nx ? `*** ${r.server} can't find ${w[0]}: Non-existent domain` : 'DNS request timed out.'}`);
    if (!r.ok && !r.nx) this.explain(r.trip, srv);
  }
  curl(w) {
    const r = web(this.net.S, this.D, w[0] || '');
    const host = (w[0] || '').replace(/^https?:\/\//i, '').replace(/\/.*$/, '');
    // Only what a real PC could know. The reason is behind "Explain why".
    this.write(r.ok ? `<h1>${r.title}</h1>\n<p>${r.text}</p>` : r.stage === 'dns' ? `curl: (6) Could not resolve host: ${host}` : r.stage !== 'tcp' ? r.reason
      : r.trip.code === 'refused' ? `curl: (7) Failed to connect to ${host} port 80: Connection refused` : `curl: (28) Failed to connect to ${host} port 80: Timed out`);
    if (!r.ok && r.trip) this.explain(r.trip, r.ip ?? null);
  }
  ssh(w) {
    let user = null;
    const i = w.indexOf('-l');
    if (i >= 0) { user = w[i + 1]; w.splice(i, 2); }
    let host = w[0] || '';
    if (host.includes('@')) [user, host] = host.split('@');
    if (!host) { this.write('Use: ssh -l user address'); return; }
    const dst = this.lookup(host);
    if (dst !== null) this.openSsh(dst, 'ssh', user, '% Connection refused by remote host', '% Connection timed out; remote host not responding');
  }
  arp() {
    const l = Object.entries(this.dev.rt.arp);
    this.write(l.length ? `  Internet Address      Physical Address      Type\n${l.map(([ip, v]) => `  ${ip.padEnd(22)}${macDash(v.mac).toLowerCase().padEnd(22)}dynamic`).join('\n')}` : 'No ARP Entries Found.');
  }
}
