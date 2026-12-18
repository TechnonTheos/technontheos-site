// The Map view: the logical diagram. Fixed positions for the TS Lab, worked out for Build mode.
import { s, fill, icon } from './ui.js';
import { portState, portLabel, tileOk } from './racks.js';

const POS = {
  'HOME-USER': [50, 134], 'INET-WEB': [50, 62], 'INET-SW': [150, 98], 'ISP-RTR': [260, 98], 'WAN-METRO-SW': [640, 98],
  'HQ-EDGE': [260, 215], 'HQ-CORE1': [170, 305], 'HQ-CORE2': [350, 305], 'HQ-DIST1': [170, 405], 'HQ-DIST2': [350, 405], 'HQ-WLC': [50, 405], 'HQ-ACC1': [70, 525], 'HQ-ACC2': [195, 525], 'HQ-ACC3': [320, 525], 'HQ-ACC4': [445, 525], 'HQ-LAP1': [40, 720], 'HQ-LAP2': [320, 720],
  'DC-EDGE': [800, 215], 'DC-SPINE1': [585, 325], 'DC-SPINE2': [700, 325], 'DC-LEAF1': [550, 455], 'DC-LEAF2': [640, 455], 'DC-LEAF3': [730, 455], 'DC-LEAF4': [825, 455], 'DC-DHCP': [780, 560], 'DC-DNS': [864, 560], 'DC-WEB': [780, 635], 'DC-MGMT-SRV': [862, 635], 'DC-PUBWEB': [820, 710],
  'BR-EDGE': [1020, 215], 'BR-CORE': [1020, 305], 'BR-GUEST-SW': [1185, 305], 'BR-DIST1': [955, 405], 'BR-DIST2': [1085, 405], 'BR-ACC1': [965, 525], 'BR-ACC2': [1076, 525], 'BR-ACC3': [1187, 525],
  'grp:HQ-ACC1|Sales': [45, 625], 'grp:HQ-ACC1|Engineering': [105, 625], 'grp:HQ-ACC2|Sales': [170, 625], 'grp:HQ-ACC2|Engineering': [230, 625], 'grp:HQ-ACC3|Finance': [295, 625], 'grp:HQ-ACC3|HR': [355, 625], 'grp:HQ-ACC4|Finance': [415, 625], 'grp:HQ-ACC4|HR': [470, 625], 'HQ-NOC-PC': [445, 720], 'grp:wifi': [150, 720],
  'grp:DC-LEAF1|Developers': [550, 560], 'grp:DC-LEAF2|IT': [640, 560], 'grp:DC-LEAF3|Support': [710, 560], 'grp:BR-GUEST-SW|Guests': [1155, 400], 'grp:BR-GUEST-SW|Kiosks': [1215, 400],
  'grp:BR-ACC1|Sales': [938, 625], 'grp:BR-ACC1|Operations': [992, 625], 'grp:BR-ACC2|Sales': [1049, 625], 'grp:BR-ACC2|Operations': [1103, 625], 'grp:BR-ACC3|Sales': [1160, 625], 'grp:BR-ACC3|Operations': [1214, 625],
};
export const VIEWS = { all: [0, 0, 1254, 780], hq: [0, 165, 510, 620], dc: [505, 165, 400, 620], br: [885, 165, 365, 500], wan: [0, 0, 720, 240] };
const AREAS = [['HQ campus', 8, 178, 494, 590], ['Data Center', 512, 178, 392, 590], ['Branch', 912, 178, 334, 500], ['Internet and WAN', 8, 8, 700, 162]];

// Build mode: rows by role, spread evenly.
function autoLayout(net, nodes) {
  const tier = { router: 0, wlc: 1, l3switch: 1, l2switch: 2, server: 3, ap: 3, injector: 3, pc: 4, laptop: 4 }, rows = [[], [], [], [], []], pos = {};
  for (const n of nodes) rows[tier[n.kind] ?? 4].push(n);
  const used = rows.filter(r => r.length), W = Math.max(700, Math.max(1, ...used.map(r => r.length)) * 105);
  used.forEach((r, i) => r.forEach((n, j) => { pos[n.key] = [(W / (r.length + 1)) * (j + 1), 70 + i * 120]; }));
  return { pos, box: [0, 0, W, Math.max(320, 110 + used.length * 120)] };
}

export function renderMap(app, root) {
  const build = app.mode === 'build', net = app.net, S = app.S, nodes = new Map(), where = new Map();
  for (const d of net.devices.values()) {
    const g = !build && d.group && d.kind !== 'ap' && !['HQ-NOC-PC', 'HOME-USER'].includes(d.id) ? (d.kind === 'laptop' ? 'grp:wifi' : 'grp:' + d.group) : d.id;
    where.set(d.id, g);
    if (!nodes.has(g)) nodes.set(g, { key: g, kind: g.startsWith('grp:') ? 'group' : d.kind, list: [], label: g === 'grp:wifi' ? 'Wi-Fi' : g.startsWith('grp:') ? d.group.split('|')[1] : d.name });
    nodes.get(g).list.push(d);
  }
  const { pos, box } = build ? autoLayout(net, nodes.values()) : { pos: POS, box: VIEWS[app.site] || VIEWS.all };
  const at = k => pos[k] || [30, 30];
  const edges = new Map();
  for (const l of net.links) {
    const a = where.get(l.a.id), b = where.get(l.b.id), k = [a, b].sort().join('~');
    if (!edges.has(k)) edges.set(k, { a, b, links: [] });
    edges.get(k).links.push(l);
  }
  const svg = s('svg', { viewBox: box.join(' '), class: 'map', role: 'group', 'aria-label': 'Network map', preserveAspectRatio: 'xMidYMid meet' });
  if (!build) for (const [t, x, y, w, hh] of AREAS) svg.append(s('rect', { x, y, width: w, height: hh, rx: 14, class: 'area' }), s('text', { x: x + 12, y: y + 20, class: 'areat' }, t));
  for (const e of edges.values()) {
    const [x1, y1] = at(e.a), [x2, y2] = at(e.b), grouped = e.links.length > 1 && (e.a.startsWith('grp:') || e.b.startsWith('grp:'));
    const list = grouped ? [e.links] : e.links.map(l => [l]);
    list.forEach((ls, i) => {
      const st = ls.map(l => [portState(app, l.a.id, l.a.port).cls, portState(app, l.b.id, l.b.port).cls]).map(p => (p.some(c => /down|err|shut|free/.test(c)) ? 'down' : p.includes('blk') ? 'blk' : 'up'));
      const cls = st.every(x => x === 'up') ? 'up' : st.every(x => x === 'blk') ? 'blk' : 'down';
      const L = Math.hypot(x2 - x1, y2 - y1) || 1, o = (i - (list.length - 1) / 2) * 9, ox = (-(y2 - y1) / L) * o, oy = ((x2 - x1) / L) * o, hot = app.sel && ls.some(l => l.a.id === app.sel || l.b.id === app.sel);
      const p = { x1: x1 + ox, y1: y1 + oy, x2: x2 + ox, y2: y2 + oy }, l = ls[0];
      const name = grouped ? `${ls.length} cables to ${nodes.get(e.a.startsWith('grp:') ? e.a : e.b).label}` : `${net.get(l.a.id).name} ${portLabel(l.a.port)} to ${net.get(l.b.id).name} ${portLabel(l.b.port)}, ${{ up: 'up', down: 'down', blk: 'blocked' }[cls]}`;
      const act = ev => (grouped ? null : app.cableCard(l, ev));
      svg.append(s('g', { class: `cable ${cls}${hot ? ' hot' : ''}`, tabindex: grouped ? null : '0', role: grouped ? null : 'button', 'aria-label': name, 'data-ends': ls.flatMap(x => [x.a.id, x.b.id]).join('\n'), 'data-key': grouped ? null : 'cable:' + l.id, onclick: act, onkeydown: ev => { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); act(ev); } } }, s('line', { ...p, class: 'hit' }), s('line', { ...p, class: 'wire' }), cls === 'down' ? s('text', { x: (p.x1 + p.x2) / 2, y: (p.y1 + p.y2) / 2 + 5, class: 'mark' }, '\u00d7') : null, s('title', null, name)));
    });
  }
  for (const n of nodes.values()) {
    const [x, y] = at(n.key), d = n.list[0], grp = n.kind === 'group', up = grp ? n.list.filter(z => tileOk(app, z)).length : 0, hostish = ['pc', 'laptop', 'ap'].includes(n.kind);
    const off = !grp && !S.d.get(d.id).on, bad = off || (grp ? up < n.list.length : hostish && !tileOk(app, d)), sel = n.list.some(z => z.id === app.sel);
    const note = grp ? `${up}/${n.list.length}` : off ? 'No power' : '';
    const act = ev => (grp ? app.groupCard(n, ev.currentTarget) : app.deviceCard(d.id, ev.currentTarget));
    svg.append(s('g', { class: `node k-${n.kind}${bad ? ' bad' : ''}${sel ? ' sel' : ''}`, transform: `translate(${x} ${y})`, tabindex: '0', role: 'button', 'data-key': 'node:' + n.key, 'data-dev': grp ? null : d.id, 'aria-label': `${n.label}${note ? ', ' + note : ''}${bad ? ', problem' : ''}`, onclick: act, ondblclick: () => { if (!grp) app.openConsole(d.id); }, onkeydown: ev => { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); act(ev); } } },
      s('rect', { x: -21, y: -18, width: 42, height: 34, rx: 7, class: 'nbox' }), icon(n.kind, { x: -12, y: -13, width: 24, height: 24 }), s('text', { y: 29, class: 'nlab' }, n.label), note ? s('text', { y: 42, class: 'nsub' }, (bad ? '! ' : '') + note) : null));
  }
  fill(root, svg);
}
