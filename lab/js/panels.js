// The left-hand panel: tickets, explore ideas, or the equipment list, plus the visitor's tests.
import { h, fill, btn, icon, confirmBox } from './ui.js';
import { MODELS } from './models.js';
import { PACKS, DAYS, dayOf, ticket } from './tickets.js';
import { runUserTest } from './checks.js';

export function renderPanel(app, root) {
  const top = root.scrollTop;
  fill(root, app.mode === 'tickets' ? ticketPanel(app) : app.mode === 'explore' ? explorePanel(app) : buildPanel(app));
  root.scrollTop = top;
}

// --- tickets ---
const ORDER = ['all', '8', 'day1', 'day2'];
function ticketPanel(app) {
  const S = app.slot;
  if (!S.pack) {
    return [h('div', { class: 'phead' }, h('h2', null, 'Tickets')), h('p', null, 'Which tickets do you want to work on?'),
      h('div', { class: 'ideas packs' }, ORDER.map(k => [k, PACKS[k]]).map(([k, p]) => h('button', { type: 'button', class: 'idea', 'data-key': 'pack:' + k, onclick: () => app.setPack(k) }, h('b', null, k === '8' ? '8 tickets' : p.name), h('small', null, p.about))))];
  }
  const P = PACKS[S.pack], done = S.queue ? S.doneQ : S.done, n = P.ids.filter(id => done[id]).length, t = S.id && ticket(S.id), left = app.dayLeft();
  const item = id => {
    const x = ticket(id), on = id === S.id, locked = app.isLocked(id), st = locked ? ['Locked', ''] : on && !app.isClosed(id) ? ['Open', 'now'] : done[id] ? ['\u2713 Closed', 'ok'] : S.queue ? ['Open', ''] : ['', ''];
    return h('button', { type: 'button', class: 'tk' + (on ? ' on' : '') + (locked ? ' locked' : ''), disabled: locked, 'aria-current': on ? 'true' : null, 'data-key': 'tk:' + id, onclick: () => app.pickTicket(id) }, h('span', { class: 'pri p' + x.priority[1] }, x.priority), h('span', null, h('b', null, id), h('small', null, x.title)), st[0] ? h('i', { class: st[1] }, st[0]) : null);
  };
  const lists = S.pack === 'all' ? [1, 2].map(d => [h('h3', { class: 'sep' }, `Day ${d}`, h('span', { class: 'count' }, `${DAYS[d].filter(id => done[id]).length} of 20 closed`)), d === 2 && left ? h('p', { class: 'mut' }, `Day 2 opens when every Day 1 ticket is closed. ${left} to go.`) : null, h('div', { class: 'tks' }, DAYS[d].map(item))])
    : [t ? h('h3', { class: 'sep' }, 'All tickets') : null, h('div', { class: 'tks' }, P.ids.map(item))];
  return [
    h('div', { class: 'phead' }, h('h2', null, 'Tickets'), h('span', { class: 'count' }, `${n} of ${P.ids.length} closed`)),
    h('div', { class: 'seg packseg', role: 'group', 'aria-label': 'Which tickets' }, ORDER.map(k => [k, PACKS[k]]).map(([k, p]) => h('button', { type: 'button', class: k === S.pack ? 'on' : '', 'aria-pressed': String(k === S.pack), title: p.about, 'data-key': 'pack:' + k, onclick: () => app.setPack(k) }, p.name))),
    h('label', { class: 'chk' }, h('input', { type: 'checkbox', checked: S.queue, 'data-key': 'queue', onchange: e => app.setQueue(e.target.checked) }), S.pack === 'all' ? `All 20 faults of Day ${S.queue ? S.day : S.id && dayOf(S.id) === 2 ? 2 : 1} at once` : `All ${P.ids.length} faults at once`),
    t ? detail(app, t, app.isClosed(t.id)) : h('p', { class: 'mut' }, 'Choose a ticket to start.'), lists,
    [S.done, S.doneQ, S.hints].some(x => Object.keys(x).length) ? h('button', { type: 'button', class: 'link clear', 'data-key': 'clear', onclick: () => app.clearProgress() }, 'Clear progress') : null,
  ];
}
function detail(app, t, closed) {
  const S = app.slot, hints = S.hints[t.id] || 0, res = S.result?.id === t.id ? S.result : null;
  return h('article', { class: 'tkd', 'aria-label': t.id },
    h('p', { class: 'tkid' }, h('b', null, t.id), ` ${t.priority}, ${t.scope}`, closed ? h('i', { class: 'ok' }, ' \u2713 Closed') : null), h('h3', null, t.title), h('blockquote', null, t.text),
    h('dl', { class: 'facts' }, [['Reported by', t.reporter], ['Opened', t.opened], ['Where', t.site], ['Affected', t.affected], ['More', t.info], ['Done when', t.expected]].map(([k, v]) => [h('dt', null, k), h('dd', null, v)])),
    h('p', { class: 'lab' }, 'Start here'), h('div', { class: 'chips' }, t.start.map(id => h('button', { type: 'button', class: 'chip', 'data-key': 'go:' + id, onclick: () => app.openFrom(id) }, icon(app.net.get(id)?.kind), app.net.get(id)?.name || id))),
    closed ? h('div', { class: 'win', role: 'status' }, h('b', null, 'Ticket closed.'), h('p', null, t.cause), t.caveat ? h('p', { class: 'mut' }, t.caveat) : null, next(app, t)) : null,
    hints ? h('ol', { class: 'hints' }, t.hints.slice(0, hints).map(x => h('li', null, x))) : null,
    res && !closed ? h('ul', { class: 'cklist', role: 'status' }, res.rows.map(r => h('li', { class: r.pass ? 'ok' : 'bad' }, h('b', null, r.pass ? '\u2713 Pass ' : '\u2717 Not yet '), r.label, r.why ? h('small', null, r.why + '.') : null))) : null,
    h('div', { class: 'acts' }, closed ? null : btn('Check my fix', () => app.check(), { class: 'primary', 'data-key': 'check' }), hints < t.hints.length && !closed ? btn(`Hint (${hints + 1} of ${t.hints.length})`, () => app.hint(t.id), { 'data-key': 'hint' }) : null,
      S.solution === t.id ? null : btn('Solution', async () => { if (closed || await confirmBox('Show the solution?', 'This shows the cause, how to find it and the exact fix.', 'Show the solution')) app.showSolution(t.id); }, { 'data-key': 'sol' })),
    S.solution === t.id ? solution(app, t) : null);
}
function next(app, t) {
  const S = app.slot, done = S.queue ? S.doneQ : S.done, ids = PACKS[S.pack].ids, n = ids.find(id => id !== t.id && !done[id]);
  if (!n) return h('p', null, `That was the last one. All ${ids.length} tickets are closed.`);
  if (app.isLocked(n)) return h('p', { class: 'mut' }, `${app.dayLeft()} Day 1 tickets are still open.`);
  const day2 = S.pack === 'all' && dayOf(t.id) === 1 && n === DAYS[2][0] && !(S.queue && S.day === 2) && !DAYS[2].some(id => done[id]);
  return [day2 ? h('p', null, h('b', null, 'Day 1 is done. Day 2 is open.')) : null, btn(day2 ? 'Start Day 2' : `Next: ${n}`, () => app.pickTicket(n), { class: 'mini', 'data-key': 'next' })];
}
function solution(app, t) {
  return h('div', { class: 'sol' }, h('h4', null, 'What is broken'), h('p', null, t.cause), t.caveat ? h('p', { class: 'mut' }, t.caveat) : null, h('h4', null, 'How to find it'),
    h('ul', null, t.isolate.map(([d, c, s, how]) => h('li', null, h('b', null, d + ': '), how === 'look' ? c : h('code', null, c), h('br'), s))), h('h4', null, 'How to fix it'), t.fix.map(([d, l, how]) => [h('p', { class: 'lab' }, d), how === 'settings' ? h('ol', null, l.map(x => h('li', null, x))) : h('pre', null, l.join('\n'))]), h('h4', null, 'How to check'), h('p', null, t.verify));
}

// --- explore ---
const IDEAS = [
  ['Pull a core cable', 'HQ-CORE1 to HQ-DIST1 goes dark. OSPF finds another way.', app => app.ideaCable('HQ-CORE1', 'FastEthernet0/1')],
  ['Turn off a distribution switch', 'HQ-DIST1 loses power. HQ-DIST2 takes over the gateways.', app => app.power('HQ-DIST1', false)],
  ['Lose a data center spine', 'Half the fabric goes away and nobody notices.', app => app.power('DC-SPINE1', false)],
  ['Cut the Branch off', 'Unplug BR-EDGE from the carrier.', app => app.ideaCable('BR-EDGE', 'GigabitEthernet0/0/0')],
  ['Trace a path', 'Follow a packet from a Branch PC to the Internet.', app => app.dock.type('BR-SALES-01', 'tracert www.internet.lab')],
  ['Log in over SSH', 'From the NOC PC to a core switch. The password is Cisco123.', app => app.dock.type('HQ-NOC-PC', 'ssh -l admin 10.255.255.2')],
];
function explorePanel(app) {
  return [h('div', { class: 'phead' }, h('h2', null, 'Explore')), h('p', null, 'This is the healthy network. Pull cables, power things off or change any setting, and watch the tests below.'),
    tests(app), h('h3', { class: 'sep' }, 'Try this'), h('div', { class: 'ideas' }, IDEAS.map(([t, d, fn]) => h('button', { type: 'button', class: 'idea', 'data-key': 'idea:' + t, onclick: () => fn(app) }, h('b', null, t), h('small', null, d)))),
    h('p', { class: 'mut' }, 'Reset, at the top, puts everything back.')];
}

// --- the visitor's own tests ---
const KIND = { ping: 'can ping', web: 'can open', ssh: 'can SSH to' };
export const testText = (app, t) => `${app.net.get(t.from)?.name || 'A missing device'} ${t.expect ? KIND[t.kind] : KIND[t.kind].replace('can', 'can\'t')} ${t.to}`;
function tests(app) {
  const rows = app.tests.map((t, i) => {
    const r = runUserTest(app.net, t);
    return h('li', { class: r.pass ? 'ok' : 'bad' }, h('b', null, r.pass ? '\u2713 ' : '\u2717 '), h('span', null, testText(app, t), r.pass ? null : h('small', null, r.detail + '.')), h('button', { type: 'button', class: 'x', 'aria-label': `Remove the test ${testText(app, t)}`, onclick: () => app.removeTest(i) }, '\u00d7'));
  });
  const froms = [...app.net.devices.values()].filter(d => ['pc', 'laptop', 'server', 'router', 'l3switch', 'l2switch'].includes(d.kind) && !(d.provider && d.cfg)).sort((a, b) => a.name.localeCompare(b.name, undefined, { numeric: true }));
  const D = app.draft, opt = (v, t, cur) => h('option', { value: v, selected: v === cur }, t);
  return h('section', { 'aria-label': 'Tests' }, h('h3', { class: 'sep' }, 'Tests', rows.length ? h('span', { class: 'count' }, `${app.tests.filter(t => runUserTest(app.net, t).pass).length} of ${rows.length} pass`) : null),
    rows.length ? h('ul', { class: 'live', role: 'status' }, rows) : h('p', { class: 'mut' }, 'Add a test and it runs again after every change.'),
    froms.length ? h('details', { open: app.testOpen, ontoggle: e => { app.testOpen = e.target.open; } }, h('summary', null, 'Add a test'), h('form', { class: 'tform', onsubmit: e => { e.preventDefault(); app.addTest(); } },
      h('label', null, 'From', h('select', { onchange: e => { D.from = e.target.value; } }, froms.map(d => opt(d.id, d.name, D.from)))),
      h('label', null, 'What', h('select', { onchange: e => { D.kind = e.target.value; } }, opt('ping', 'can ping', D.kind), opt('web', 'can open web page', D.kind), opt('ssh', 'can SSH to', D.kind))),
      h('label', null, 'To', h('input', { type: 'text', value: D.to, placeholder: 'Device name, address or web name', maxlength: 100, oninput: e => { D.to = e.target.value; } })),
      h('label', null, 'It should', h('select', { onchange: e => { D.expect = e.target.value === 'y'; } }, opt('y', 'work', D.expect ? 'y' : 'n'), opt('n', 'be blocked', D.expect ? 'y' : 'n'))), h('button', { class: 'btn' }, 'Add test'))) : null);
}

// --- build ---
function buildPanel(app) {
  const groups = ['TS Lab', 'Physical lab'], names = { 'TS Lab': 'From the TS Lab', 'Physical lab': 'Other lab models' };
  return [h('div', { class: 'phead' }, h('h2', null, 'Build')), h('p', { class: 'phone-only warn' }, 'Building racks needs a bigger screen. You can still look around and use the consoles here.'),
    h('p', null, 'Drag equipment into a rack, or select it to add it. Then click a port and another port to connect them.'),
    h('div', { class: 'acts' }, btn('Add a rack', () => app.addRack(), { 'data-key': 'addrack' }), btn('Setups', () => app.setups(), { 'data-key': 'setups' })),
    groups.map(g => [h('h3', { class: 'sep' }, names[g]), h('div', { class: 'pal' }, Object.entries(MODELS).filter(([, m]) => m.group === g).map(([id, m]) => h('button', { type: 'button', class: 'item', draggable: 'true', 'data-key': 'add:' + id, title: `Add ${m.label}`, ondragstart: e => e.dataTransfer.setData('text/plain', 'new:' + id), onclick: () => app.addModel(id) }, icon(m.kind), h('span', null, m.label))))]),
    tests(app)];
}
