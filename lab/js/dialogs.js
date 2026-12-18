// Cards and dialogs: device and cable cards, settings forms, Explain, Export, About, Welcome.
import { h, fill, btn, dialog, popover, closePop, confirmBox, download } from './ui.js';
import { MODELS, isIos } from './models.js';
import { ip2n, ip6n, n2ip, mask2len, stamp, shortIf, netOf } from './util.js';
import { hostAddress } from './cli.js';
import { mgmtIp, health, acceptance, runUserTest } from './checks.js';
import { web } from './packet.js';
import { exportFiles, zip } from './exporter.js';
import { portState, portLabel, farText, tile } from './racks.js';

const facts = rows => h('dl', { class: 'facts' }, rows.filter(Boolean).map(([k, v, cls]) => [h('dt', null, k), h('dd', { class: cls || null }, v)]));
const actions = (...b) => h('div', { class: 'acts' }, b);

export function deviceCard(app, id, anchor) {
  const net = app.net, d = net.get(id), D = app.S.d.get(id), m = MODELS[d.model], build = app.mode === 'build', go = fn => () => { closePop(); fn(); };
  const rows = [['Model', m.label], ['Power', D.on ? (D.powerBy ? `On (${D.powerBy})` : 'On') : D.why, D.on ? '' : 'bad']];
  if (d.cfg && D.on && mgmtIp(net, id)) rows.push(['Management', n2ip(mgmtIp(net, id))]);
  if (d.cfg && !d.provider) rows.push(['Config', net.unsaved(d) ? 'Has changes that aren\'t saved' : 'Saved']);
  if (d.host && D.on) {
    const a = hostAddress(net, d), bad = a.state !== 'ok';
    rows.push(['Address', bad ? (a.ip ? `${a.ip} (gave itself one, because DHCP didn't answer)` : a.why) : `${a.ip} /${mask2len(ip2n(a.mask))}${d.host.dhcp ? ', by DHCP' : ', static'}`, bad ? 'bad' : '']);
    if (a.gw) rows.push(['Gateway', a.gw]);
    if (a.dns) rows.push(['DNS', a.dns]);
    if (D.l3[0]?.v6?.length) rows.push(['IPv6', D.l3[0].v6.map(x => n2ip(x.ip)).join(', ')]);
    if (d.kind === 'ap') { const r = app.S.aps.get(id); rows.push(['Controller', r.joined ? `Joined ${net.get(r.joined).name}` : r.why, r.joined ? '' : 'bad']); }
  }
  if (D.lag && D.on) rows.push(['LAG', D.lag.why || (D.lag.on ? `On, ${D.lag.up.length} of ${m.ports.length} ports up` : 'Off, uses one port'), D.lag.why ? 'bad' : '']);
  if (d.provider) rows.push(['Owner', 'Managed by the provider. Its settings can\'t be changed, but you can pull its cables.']);
  const term = !d.provider || d.kind === 'pc', shell = d.kind === 'pc' || d.kind === 'laptop' || d.kind === 'server';
  const ports = m.ports.some(p => !net.linkAt(id, p)), at = anchor.getBoundingClientRect();
  app.select(id);
  popover(anchor, d.name, [facts(rows), actions(
    (isIos(d.kind) || shell) && term ? btn(shell ? 'Command prompt' : 'Open console', go(() => app.openConsole(id)), { class: 'primary' }) : null,
    shell && d.host.dhcp && term ? btn('Renew address', go(() => app.renew([id]))) : null,
    shell && term ? btn('Open web page', go(() => webDialog(app, id))) : null,
    d.host?.services && (d.host.services.syslog.on || d.host.services.tftp.on) ? btn('Logs and backups', go(() => serverLogs(app, id))) : null,
    d.host && !d.provider ? btn('Settings', go(() => settings(app, id))) : null,
    ports ? btn('Connect a cable', go(() => portPicker(app, id, at))) : null,
    btn(d.power ? 'Power off' : 'Power on', go(() => app.power(id, !d.power))),
    build ? btn('Rename', go(() => rename(app, id))) : null,
    build ? btn('Delete', go(() => app.remove(id)), { class: 'danger' }) : null)]);
}

// Choose a port by name. Works from the map, where ports aren't drawn.
export function portPicker(app, id, anchor) {
  const d = app.net.get(id), free = MODELS[d.model].ports.filter(p => !app.net.linkAt(id, p) && !(app.cabling?.id === id && app.cabling.port === p));
  if (!free.length) { popover(anchor, d.name, h('p', null, 'It has no free port. Unplug a cable first.')); return; }
  const sel = h('select', { 'aria-label': `Port on ${d.name}` }, free.map(p => h('option', { value: p }, `${portLabel(p)}${/^shut/.test(portState(app, id, p).cls) ? ' (shut down)' : ''}`)));
  const on = !!app.cabling;
  popover(anchor, on ? `Connect to ${d.name}` : `Cable from ${d.name}`, [h('label', null, 'Port', sel), actions(btn(on ? 'Connect here' : 'Start the cable', () => { closePop(); if (on) app.portClick(id, sel.value); else app.startCable(id, sel.value); }, { class: 'primary' }))]);
}
export function portCard(app, id, port, anchor) {
  const d = app.net.get(id), st = portState(app, id, port), far = app.S.cable.get(id + '|' + port), D = app.S.d.get(id), P = D.ports.get(port), f = D.c?.ifs.get(port);
  const go = fn => () => { closePop(); fn(); };
  const vlan = f?.l2 ? (D.l2.get(port)?.trunk || f.mode === 'trunk' ? 'Trunk' : `Access VLAN ${f.access}`) : f ? (f.ip !== null ? `Routed, ${n2ip(f.ip)}/${f.len}` : 'Routed') : null;
  popover(anchor, `${d.name} ${portLabel(port)}`, [facts([['Status', st.text[0].toUpperCase() + st.text.slice(1), /up|free|begin/.test(st.cls) ? '' : 'bad'], vlan ? ['Type', vlan] : null, P.up ? ['Speed', `${P.speed} Mb/s`] : null, f?.desc ? ['Description', f.desc] : null, far ? ['Cable to', farText(app, id, port)] : null]), actions(
    far ? btn('Unplug cable', go(() => app.unplug(far.link.id)), { class: 'primary' }) : btn('Connect a cable', go(() => app.startCable(id, port)), { class: 'primary' }),
    far ? btn('Go to other end', go(() => app.show(far.id))) : null,
    d.cfg && !d.provider ? btn('Open console', go(() => app.openConsole(id))) : null)]);
}
export function cableCard(app, l, e) {
  const net = app.net, one = x => { const st = portState(app, x.id, x.port); return [`${net.get(x.id).name} ${portLabel(x.port)}`, st.text[0].toUpperCase() + st.text.slice(1), st.cls === 'up' ? '' : 'bad']; };
  const r = e.clientX ? { left: e.clientX, top: e.clientY, bottom: e.clientY } : e.currentTarget;
  popover(r, 'Cable', [facts([one(l.a), one(l.b)]), actions(btn('Unplug cable', () => { closePop(); app.unplug(l.id); }, { class: 'primary' }))]);
}
export function groupCard(app, n, anchor) {
  const ids = n.list.map(d => d.id), dhcp = n.list.filter(d => d.host?.dhcp).map(d => d.id);
  popover(anchor, `${n.label} (${ids.length})`, [dhcp.length > 1 ? actions(btn('Renew all addresses', () => { closePop(); app.renew(dhcp); })) : null, h('div', { class: 'tiles scroll' }, n.list.map(d => tile(app, d)))]);
}

// What a syslog and TFTP server has received.
function serverLogs(app, id) {
  app.S; // deliver anything still waiting
  const d = app.net.get(id), { files, msgs } = d.rt;
  dialog(`${d.name}: logs and backups`, [h('h3', null, `Backup files (${files.length})`), files.length ? h('table', { class: 'tbl' }, h('tr', null, ['File', 'From', 'Size', 'Time'].map(t => h('th', null, t))), files.map(f => h('tr', null, [f.name, f.from, `${f.size} bytes`, stamp(f.t, false)].map(t => h('td', null, t))))) : h('p', { class: 'mut' }, 'None yet. On a device, use "copy running-config tftp:".'),
    h('h3', null, `Syslog messages (${msgs.length})`), msgs.length ? h('div', { class: 'view log' }, [...msgs].reverse().slice(0, 100).map(m => h('div', null, `${stamp(m.t, false)} ${m.from}: ${m.text}`))) : h('p', { class: 'mut' }, 'None yet. Devices send one when something changes, if they can reach this server.')], { class: 'wide' });
}
async function rename(app, id) {
  const d = app.net.get(id), inp = h('input', { type: 'text', value: d.name, maxlength: 40, 'aria-label': 'Name' }), err = h('p', { class: 'err', role: 'alert' });
  const dl = dialog('Rename device', h('form', { onsubmit: e => { e.preventDefault(); const t = app.renameDevice(id, inp.value.trim()); if (t) err.textContent = t; else dl.close(); } }, h('label', null, 'Name', inp), err, h('button', { class: 'btn primary' }, 'Rename')), { class: 'small' });
  inp.select();
}

// --- settings forms for PCs, servers, controllers and access points ---
export function settings(app, id) {
  const d = app.net.get(id), o = JSON.parse(JSON.stringify(d.host)), err = h('p', { class: 'err', role: 'alert' });
  const text = (obj, k, label, ph = '') => h('label', null, label, h('input', { type: 'text', value: obj[k] ?? '', placeholder: ph, maxlength: 64, spellcheck: 'false', oninput: e => { obj[k] = e.target.value.trim(); } }));
  const check = (obj, k, label, after) => h('label', { class: 'chk' }, h('input', { type: 'checkbox', checked: !!obj[k], onchange: e => { obj[k] = e.target.checked; after?.(); } }), label);
  const body = h('div'), list = (title, arr, cols, make) => {
    const box = h('div', { class: 'rows' }), draw = () => fill(box, arr.map((r, i) => h('div', { class: 'row' }, cols.map(([k, l, ph]) => text(r, k, l, ph)), btn('Remove', () => { arr.splice(i, 1); draw(); }, { class: 'mini' }))), btn(`Add ${title}`, () => { arr.push(make()); draw(); }, { class: 'mini' }));
    draw();
    return box;
  };
  const draw = () => {
    const k = d.kind, addr = [text(o, 'ip', 'IP address', '10.1.10.50'), text(o, 'mask', 'Subnet mask', '255.255.255.0'), text(o, 'gw', 'Gateway', '10.1.10.1'), k !== 'wlc' ? text(o, 'dns', 'DNS server', '10.1.10.5') : null];
    fill(body, k === 'ap' ? [check(o, 'adapter', 'Uses its own power adapter'), h('p', { class: 'mut' }, 'An access point has no other settings. It joins a controller in its own VLAN once it has power and an address.')] : null,
      k === 'laptop' || k === 'wlc' ? h('fieldset', null, h('legend', null, 'Wi-Fi'), text(o, 'ssid', 'Network name (SSID)'), text(o, 'psk', 'Passphrase')) : null,
      k === 'wlc' ? h('fieldset', null, h('legend', null, 'Ports'), check(o, 'lag', 'Use all ports as one link (LAG)'), h('p', { class: 'mut' }, 'The switch ports need to be in one channel group with "mode on". The controller doesn\'t use LACP or PAgP. On a real controller this change needs a restart.')) : null,
      k === 'pc' || k === 'laptop' ? check(o, 'dhcp', 'Get an address automatically (DHCP)', draw) : null,
      k !== 'ap' && !o.dhcp ? h('fieldset', null, h('legend', null, 'Address'), addr) : null,
      'v6' in o ? h('fieldset', null, h('legend', null, 'IPv6'), h('label', null, 'Address', h('select', { onchange: e => { o.v6 = e.target.value; draw(); } }, [['auto', 'Automatic, from a router'], ['static', 'Set by hand'], ['off', 'Off']].map(([v, t]) => h('option', { value: v, selected: (o.v6 || 'auto') === v }, t)))), o.v6 === 'static' ? [text(o, 'ip6', 'IPv6 address and prefix length', '2001:DB8:1::10/64'), text(o, 'gw6', 'IPv6 gateway', '2001:DB8:1::1')] : null) : null,
      k === 'server' ? [h('fieldset', null, h('legend', null, 'Management'), check(o.services.ntp, 'on', 'Time server (NTP)'), check(o.services.syslog, 'on', 'Log server (syslog)'), check(o.services.tftp, 'on', 'Backup server (TFTP)')),
        h('fieldset', null, h('legend', null, 'Web page'), check(o.services.http, 'on', 'Serve a web page', draw), o.services.http.on ? [text(o.services.http, 'title', 'Title'), text(o.services.http, 'text', 'Text')] : null),
        h('fieldset', null, h('legend', null, 'DNS'), check(o.services.dns, 'on', 'Answer name lookups', draw), o.services.dns.on ? list('record', o.services.dns.records, [['name', 'Name', 'www.example.lab'], ['ip', 'Address', '10.1.10.5']], () => ({ name: '', ip: '' })) : null),
        h('fieldset', null, h('legend', null, 'DHCP'), check(o.services.dhcp, 'on', 'Hand out addresses', draw), o.services.dhcp.on ? list('scope', o.services.dhcp.pools, [['name', 'Name', 'USERS'], ['net', 'Network', '10.1.10.0'], ['mask', 'Mask', '255.255.255.0'], ['gw', 'Gateway', '10.1.10.1'], ['dns', 'DNS', ''], ['start', 'First address', '10.1.10.21']], () => ({ name: 'SCOPE' + (o.services.dhcp.pools.length + 1), net: '', mask: '255.255.255.0', gw: '', dns: '', domain: '', start: '', max: 200 })) : null)] : null, err);
  };
  draw();
  dialog(`${d.name} settings`, body, { foot: close => [btn('Cancel', close), btn('Save', () => { const t = problem(d.kind, o); if (t) { err.textContent = t; return; } app.setHost(id, o); close(); }, { class: 'primary' })] });
}
export function problem(kind, o) {
  const bad = (v, n, need) => (v ? (ip2n(v) === null ? `${n} "${v}" isn't a valid address.` : null) : need ? `${n} is missing.` : null);
  if (kind !== 'ap' && !o.dhcp && (o.ip || o.mask || o.gw)) {
    const t = bad(o.ip, 'The IP address', 1) || bad(o.mask, 'The subnet mask', 1) || bad(o.gw, 'The gateway') || bad(o.dns, 'The DNS server');
    if (t) return t;
    const m = ip2n(o.mask), ip = ip2n(o.ip);
    if (mask2len(m) === null || m === 0) return `${o.mask} isn't a valid subnet mask.`;
    if (o.gw && netOf(ip, m) !== netOf(ip2n(o.gw), m)) return `The gateway ${o.gw} isn't in the same network as ${o.ip}.`;
  }
  if (o.v6 === 'static') {
    const m = /^(.+)\/(\d{1,3})$/.exec(o.ip6 || '');
    if (!m || ip6n(m[1]) === null || +m[2] > 128) return 'The IPv6 address needs a prefix length, such as 2001:DB8:1::10/64.';
    if (o.gw6 && ip6n(o.gw6) === null) return `The IPv6 gateway "${o.gw6}" isn't a valid address.`;
  }
  for (const r of o.services?.dns.on ? o.services.dns.records : []) { if (!r.name) return 'A DNS record has no name.'; const t = bad(r.ip, `The address for ${r.name}`, 1); if (t) return t; }
  for (const p of o.services?.dhcp.on ? o.services.dhcp.pools : []) { const t = bad(p.net, `The network in scope ${p.name}`, 1) || bad(p.mask, `The mask in scope ${p.name}`, 1) || bad(p.gw, `The gateway in scope ${p.name}`, 1) || bad(p.start, `The first address in scope ${p.name}`, 1) || bad(p.dns, `The DNS server in scope ${p.name}`); if (t) return t; if (mask2len(ip2n(p.mask)) === null) return `The mask in scope ${p.name} isn't valid.`; }
  return null;
}

export function webDialog(app, id, url = '') {
  const start = url || (app.mode === 'build' ? 'http://' : id === 'HOME-USER' ? 'http://www.corp-public.lab' : 'http://intranet.corp.local');
  const inp = h('input', { type: 'text', value: start, 'aria-label': 'Web address', spellcheck: 'false', autocomplete: 'off' }), page = h('div', { class: 'webpage', role: 'status' });
  const go = e => {
    e?.preventDefault();
    const r = web(app.S, app.S.d.get(id), inp.value);
    fill(page, r.ok ? [h('h3', null, r.title || '(no title)'), h('p', null, r.text), h('small', null, `Served by ${r.server} at ${n2ip(r.ip)}`)] : [h('h3', null, 'This page can\'t be reached'), h('p', null, r.stage === 'dns' ? 'The name couldn\'t be looked up.' : r.trip?.code === 'refused' ? 'The server reset the connection.' : 'The server didn\'t answer.'), btn('Explain why', () => app.explain({ trip: r.trip, from: id, dst: r.ip, reason: r.reason }), { class: 'mini' })]);
  };
  dialog(`Web browser on ${app.net.get(id).name}`, [h('form', { class: 'url', onsubmit: go }, inp, h('button', { class: 'btn primary' }, 'Go')), page], { class: 'mid' });
  go();
}

// --- why did that fail? ---
export async function explain(app, data) {
  if (app.mode === 'tickets' && !app.slot.explained) {
    if (!await confirmBox('This may give away the answer', 'Explain shows the exact device and reason a packet stopped. You may want to look for yourself first.', 'Show me')) return;
    app.slot.explained = true;
  }
  const name = app.net.get(data.from)?.name;
  if (data.dhcp) { dialog('Why there is no address', [h('p', null, `${name} asked for an address and got no answer.`), h('ul', { class: 'why' }, data.dhcp.map(w => h('li', null, w + '.')))], { class: 'mid' }); return; }
  const t = data.trip;
  const hop = (x, i, last, bad) => h('li', { class: last && bad ? 'stop' : null }, h('b', null, x.name), h('span', null, [x.in ? `in ${shortIf(x.in)}` : 'starts here', x.out ? `out ${shortIf(x.out)}` : null, x.nh ? `next hop ${n2ip(x.nh)}` : null].filter(Boolean).join(', ')), x.notes.map(n => h('em', null, n)));
  const path = (title, l, bad) => (l?.length ? [h('h3', null, title), h('ol', { class: 'path' }, l.map((x, i) => hop(x, i, i === l.length - 1, bad)))] : null);
  dialog('Why that failed', [h('p', { class: 'verdict' }, t?.reason || data.reason || 'No reason was recorded.'), h('p', { class: 'mut' }, `From ${name}${data.dst ? ` to ${n2ip(data.dst)}` : ''}. The route is worked out from the network as it was at that moment.`),
    t ? [path('On the way there', t.fwd, t.stage === 'out' || t.stage === 'service'), path('On the way back', t.back, true)] : null], { class: 'mid' });
}

// --- export ---
export function exportDialog(app) {
  const res = h('div', { class: 'checks' }), box = h('div', { class: 'files' }), view = h('pre', { class: 'view', tabindex: '0' });
  let checks = null, files = [];
  const rowsOf = rows => h('ul', { class: 'cklist' }, rows.map(r => h('li', { class: r.pass ? 'ok' : 'bad' }, h('b', null, r.pass ? '\u2713 Pass ' : '\u2717 Fail '), r.label, r.items?.length ? h('ul', null, r.items.slice(0, 6).map(i => h('li', null, i)), r.items.length > 6 ? h('li', null, `and ${r.items.length - 6} more`) : null) : null)));
  const refresh = () => {
    files = exportFiles(app.net, app.slot.base, checks);
    const ch = files.filter(f => f.name.startsWith('changes/')).length;
    const opt = files.map(f => h('option', { value: f.name }, f.name));
    const sel = h('select', { 'aria-label': 'File to preview', onchange: () => show(sel.value) }, opt), show = n => { view.textContent = files.find(f => f.name === n).text; };
    const first = files.find(f => f.name.startsWith('changes/')) || files.find(f => f.name === 'README.txt');
    sel.value = first.name;
    show(first.name);
    fill(box, h('p', null, ch ? `${ch} device${ch > 1 ? 's have' : ' has'} changed since this ${app.mode === 'tickets' ? 'ticket' : 'lab'} started.` : 'No configuration has changed yet, so there are no change or rollback files.'), h('div', { class: 'frow' }, sel, btn('Download this file', () => download(sel.value.replace('/', '-'), files.find(f => f.name === sel.value).text))), view);
  };
  const run = () => {
    checks = [{ title: 'Pre-check', rows: health(app.net) }];
    if (app.tests.length) checks.push({ title: 'Your tests', rows: app.tests.map(t => { const r = runUserTest(app.net, t); return { label: app.testText(t), pass: r.pass, items: r.pass ? [] : [r.detail] }; }) });
    if (app.mode !== 'build') checks.push({ title: 'TS Lab acceptance tests', rows: acceptance(app.net) });
    const bad = checks.flatMap(c => c.rows).filter(r => !r.pass).length;
    fill(res, h('p', { class: bad ? 'verdict' : 'verdict good' }, bad ? `${bad} check${bad > 1 ? 's' : ''} failed. You can still export, but fix these before you use it on real equipment.` : 'Every check passed.'), checks.map(c => [h('h3', null, c.title), rowsOf(c.rows)]));
    refresh();
  };
  if (app.mode === 'tickets') fill(res, h('p', null, 'The pre-check looks at the whole network, so it can give away an open ticket.'), btn('Run the pre-check', run));
  else run();
  if (app.mode === 'tickets') refresh();
  dialog('Export', [h('p', { class: 'mut' }, 'Take your work to real equipment. Passwords are replaced with placeholders. Read every line before you use it: this was made in a simulator, and models and software versions differ.'), res, h('h3', null, 'Files'), box], { class: 'wide', foot: close => [btn('Close', close), btn('Download everything (.zip)', () => download('ts-lab-export.zip', zip(files)), { class: 'primary' })] });
}

// --- about and welcome ---
export function about(app) {
  dialog('About this lab', [
    h('p', null, 'This is a three-site company network you can work on in the browser: 24 routers and switches, 200 wired PCs, Wi-Fi, servers and an Internet connection. Nathan Treadway designed and built the original in Cisco Packet Tracer, with a full build guide. This version adds one thing the guide doesn\'t have: a second cable to the wireless controller, bundled with LAG.'),
    h('p', null, 'The company, its people, addresses and passwords are made up for the lab.'),
    h('h3', null, 'What is real and what isn\'t'),
    h('ul', null, h('li', null, 'Every answer is worked out from the network as it is now. Nothing is scripted, so you can change, unplug or break anything.'), h('li', null, 'It shows the state a network settles into. It doesn\'t show timers counting down or single packets, and the OSPF designated router is always chosen as if every router started together.'), h('li', null, 'Commands it can\'t simulate are either kept in the config with a notice or refused in plain words.'), h('li', null, 'IPv6 covers addresses, autoconfiguration and static routes. QoS, VPNs, SNMP and IPv6 routing protocols are not simulated.')),
    h('h3', null, 'How it was made'),
    h('p', null, 'Claude, an AI model by Anthropic, helped build this simulator, and it also broke the original lab and wrote the trouble tickets. ', h('a', { href: app.article, target: '_blank', rel: 'noopener' }, 'Read Nathan\'s LinkedIn post about that lab'), '.'),
    h('p', { class: 'mut' }, 'This is an independent simulation. It is not Cisco software, contains no Cisco code or images, and is not affiliated with or endorsed by Cisco. Product names are used only to describe the equipment being simulated. Your work is kept in this browser and isn\'t sent anywhere.')], { class: 'mid' });
}
export function welcome(app) {
  let close;
  const pick = (t, d, fn, cls) => h('button', { type: 'button', class: 'pick ' + (cls || ''), onclick: () => { close(); fn(); } }, h('b', null, t), h('span', null, d));
  close = dialog('TS Lab', [h('p', null, 'A three-site network with real problems to solve. Open a ticket, work it from the command line, fix it and watch the network recover.'),
    pick('Start the 5-minute demo', 'An urgent ticket: a whole department is cut off, and SSH can\'t reach the faulty switch.', () => app.demo(), 'hot'),
    h('div', { class: 'picks' }, pick('Tickets', '40 faults to find and fix, in sets you choose.', () => app.setMode('tickets')), pick('Explore', 'The healthy network. Pull cables and change anything.', () => app.setMode('explore')), pick('Build', 'Empty racks and a list of equipment.', () => app.setMode('build'))),
    h('p', { class: 'mut' }, 'Device login: user admin, password Cisco123. Everything stays in this browser.')], { class: 'mid', onclose: () => app.welcomed() }).close;
}
