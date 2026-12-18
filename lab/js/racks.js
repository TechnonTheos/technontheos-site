// The Racks view: front panels with every port, its light and its cable, plus the desks beside them.
import { h, s, fill, icon } from './ui.js';
import { MODELS } from './models.js';
import { shortIf } from './util.js';
import { hostAddress } from './cli.js';

const SITE_OF_GROUP = { HQ: 'hq', BR: 'br', DC: 'dc', WAN: 'wan' };
export const siteOf = d => SITE_OF_GROUP[(d.group || d.name).split(/[-|]/)[0]] || 'wan';
export const portLabel = p => shortIf(p).replace(/^(Data-In|Power-Out)$/, t => t.replace('-', ' '));

// What a port is doing, in words and as a short class name.
export function portState(app, id, port) {
  const D = app.S.d.get(id), P = D.ports.get(port);
  if (app.cabling && app.cabling.id === id && app.cabling.port === port) return { cls: 'begin', text: 'cable starts here' };
  if (P.state === 'err-disabled') return { cls: 'err', text: 'err-disabled' };
  if (P.state === 'disabled') return { cls: P.link ? 'shut cabled' : 'shut', text: 'shut down' };
  if (!P.link && D.kind !== 'injector') return { cls: 'free', text: 'no cable' };
  if (D.kind === 'injector') { const c = app.S.cable.get(id + '|' + port); return c ? { cls: 'up', text: 'cable plugged in' } : { cls: 'free', text: 'no cable' }; }
  if (!P.up) return { cls: 'down', text: 'down. ' + P.why };
  const name = P.member?.flag === 'P' ? 'Port-channel' + D.c.ifs.get(port).ch.n : port;
  if (D.c && P.member && P.member.flag !== 'P' && P.member.held) return { cls: 'blk', text: P.member.why };
  const nodes = [...D.stp.values()].filter(N => N.ports.has(name));
  if (nodes.length && nodes.every(N => !N.ports.get(name).fwd)) return { cls: 'blk', text: 'up, blocked by spanning tree' };
  return { cls: 'up', text: P.member?.flag === 'I' ? 'up, but not bundled' : 'up' };
}
export function farText(app, id, port) {
  const c = app.S.cable.get(id + '|' + port);
  return c ? `${app.net.get(c.id).name} ${portLabel(c.port)}` : '';
}

// Arrow keys move between the ports of one device; Tab moves to the next device.
function roving(e) {
  const move = { ArrowRight: 2, ArrowLeft: -2, ArrowDown: 1, ArrowUp: -1 }[e.key];
  if (!move) return;
  const all = [...e.currentTarget.querySelectorAll('.port')].sort((a, b) => a.dataset.n - b.dataset.n), i = all.indexOf(document.activeElement), t = all[i + move];
  if (i < 0 || !t) return;
  e.preventDefault();
  all.forEach(p => { p.tabIndex = -1; });
  t.tabIndex = 0;
  t.focus();
}
function portBtn(app, d, port, n, first) {
  const st = portState(app, d.id, port), far = farText(app, d.id, port), num = /(\d+)$/.exec(port)?.[1] || port[0];
  const P = app.S.d.get(d.id).ports.get(port), hot = app.sel && P.far && (P.far.id === app.sel);
  return h('button', { type: 'button', class: `port ${st.cls}${hot ? ' hot' : ''}${/Giga|Data|Power/.test(port) ? ' gig' : ''}`, tabindex: first ? '0' : '-1', 'data-n': n, 'data-key': `${d.id}|${port}`,
    'aria-label': `${d.name} ${portLabel(port)}, ${st.text}${far ? ', cable to ' + far : ''}`, title: `${portLabel(port)}: ${st.text}${far ? '\nCable to ' + far : ''}`, onclick: e => app.portClick(d.id, port, e.currentTarget) }, num);
}
function ports(app, d) {
  const all = MODELS[d.model].ports, groups = [];
  const main = all.filter(p => /^Fast/.test(p)), up = all.filter(p => !/^Fast/.test(p));
  for (const [list, cls] of [[main, 'main'], [up, 'upl']]) if (list.length) {
    groups.push(h('div', { class: `bank ${cls}${list.length > 4 || (main.length && cls === 'upl' && list.length > 2) ? '' : ' one'}${list.length > 24 ? ' tight' : ''}` }, list.map((p, i) => portBtn(app, d, p, all.indexOf(p), all.indexOf(p) === 0 && i === 0))));
  }
  return h('div', { class: 'ports', onkeydown: roving }, groups);
}
function unit(app, d, o = {}) {
  const D = app.S.d.get(d.id), m = MODELS[d.model];
  return h('div', { class: `unit k-${d.kind}${m.u > 1 ? ' tall' : ''}${D.on ? '' : ' off'}${app.sel === d.id ? ' sel' : ''}`, 'data-dev': d.id, draggable: o.drag ? 'true' : null, ondragstart: o.drag ? e => { e.dataTransfer.setData('text/plain', 'move:' + d.id); } : null },
    h('span', { class: 'pwr ' + (D.on ? 'on' : ''), title: D.on ? 'Power on' : D.why }),
    h('button', { type: 'button', class: 'uname', 'data-key': 'dev:' + d.id, title: `${d.name}, ${m.label}${D.on ? '' : '. ' + D.why}`, onclick: e => app.deviceCard(d.id, e.currentTarget), ondblclick: () => app.openConsole(d.id) }, icon(d.kind), h('span', null, h('b', null, d.name), h('small', null, D.on ? m.label : 'No power'))),
    m.ports.length ? ports(app, d) : null);
}

// A small tile for PCs, laptops, access points and injectors.
export function tile(app, d) {
  const D = app.S.d.get(d.id), a = d.host && D.on && d.kind !== 'wlc' ? hostAddress(app.net, d) : null;
  let state = 'ok', text = '';
  if (!D.on) { state = 'bad'; text = 'No power'; } else if (d.kind === 'injector') text = 'Power on';
  else if (d.kind === 'ap') { const r = app.S.aps.get(d.id); state = r.joined ? 'ok' : 'bad'; text = r.joined ? 'Joined ' + app.net.get(r.joined).name : 'Not joined'; }
  else if (a.state === 'ok') text = a.ip; else { state = 'bad'; text = a.state === 'apipa' ? a.ip : a.state === 'none' ? 'No address' : 'Not connected'; }
  return h('div', { class: `tile ${state}${app.sel === d.id ? ' sel' : ''}`, 'data-dev': d.id }, h('button', { type: 'button', class: 'tname', 'data-key': 'dev:' + d.id, onclick: e => app.deviceCard(d.id, e.currentTarget), ondblclick: () => app.openConsole(d.id) }, icon(d.kind), h('span', null, h('b', null, d.name), h('small', null, (state === 'ok' ? '\u2713 ' : '! ') + text))),
    MODELS[d.model].ports.length ? h('div', { class: 'ports', onkeydown: roving }, MODELS[d.model].ports.map((p, i) => portBtn(app, d, p, i, i === 0))) : null);
}
export const tileOk = (app, d) => { const D = app.S.d.get(d.id); if (!D.on) return false; if (d.kind === 'ap') return !!app.S.aps.get(d.id).joined; if (d.kind === 'injector') return true; return hostAddress(app.net, d).state === 'ok'; };

function desks(app, list) {
  if (app.mode === 'build') return list.map(d => tile(app, d));
  const groups = new Map();
  for (const d of list) { const g = d.group || 'Desk'; if (!groups.has(g)) groups.set(g, []); groups.get(g).push(d); }
  return [...groups].map(([g, l]) => {
    const [where, label] = g.split('|'), up = l.filter(d => tileOk(app, d)).length, open = app.openGroups.has(g) || l.some(d => d.id === app.sel);
    const dhcp = l.filter(d => d.host?.dhcp && d.kind !== 'ap');
    if (l.length === 1 && label !== 'Wi-Fi') return tile(app, l[0]);
    return h('div', { class: 'desk' + (up < l.length ? ' bad' : '') }, h('button', { type: 'button', class: 'dhead', 'aria-expanded': String(open), 'data-key': 'grp:' + g, onclick: () => app.toggleGroup(g, !open) }, icon('group'), h('span', null, h('b', null, label ? `${label} (${l.length})` : g), h('small', null, `${label ? where + ', ' : ''}${up < l.length ? `! ${up} of ${l.length}` : '\u2713 all'} connected`)), h('i', null, open ? '\u2212' : '+')),
      open ? h('div', { class: 'tiles' }, dhcp.length > 1 ? h('button', { type: 'button', class: 'link', onclick: () => app.renewGroup(dhcp.map(d => d.id)) }, 'Renew all addresses') : null, l.map(d => tile(app, d))) : null);
  });
}

export function renderRacks(app, root) {
  const build = app.mode === 'build', net = app.net, racks = build ? net.racks : net.racks.filter(r => r.id === app.site);
  const inRack = new Set(net.racks.flatMap(r => r.slots.map(x => x.id)));
  const loose = [...net.devices.values()].filter(d => !inRack.has(d.id) && (build || siteOf(d) === app.site));
  const rackEls = racks.map(r => {
    const at = new Map(r.slots.map(x => [x.u, net.get(x.id)])), rows = [];
    for (let u = 1; u <= r.u; u++) {
      const d = at.get(u);
      if (d) { const n = Math.max(1, MODELS[d.model].u); rows.push(h('div', { class: 'slot full', 'data-u': u }, h('span', { class: 'unum' }, String(u)), unit(app, d, { drag: build }))); u += n - 1; } else if (build) rows.push(h('div', { class: 'slot empty', 'data-u': u, ondragover: e => { e.preventDefault(); e.currentTarget.classList.add('over'); }, ondragleave: e => e.currentTarget.classList.remove('over'), ondrop: e => { e.preventDefault(); e.currentTarget.classList.remove('over'); app.drop(e.dataTransfer.getData('text/plain'), r.id, u); } }, h('span', { class: 'unum' }, String(u)), h('span', { class: 'vent' })));
      else if (u <= Math.max(0, ...at.keys())) rows.push(h('div', { class: 'slot gap' }));
    }
    return h('section', { class: 'rack', 'data-rack': r.id, 'aria-label': r.name + ' rack' }, h('div', { class: 'rhead' }, h('h3', null, r.name, build ? ` (${r.u}U)` : ''), build ? h('span', { class: 'rbtns' }, h('button', { type: 'button', class: 'link', onclick: () => app.renameRack(r) }, 'Rename'), h('button', { type: 'button', class: 'link', onclick: () => app.removeRack(r) }, 'Remove')) : null), h('div', { class: 'rbody' }, exits(app, r), rows, s('svg', { class: 'cables', 'aria-hidden': 'true' })));
  });
  const deskEl = h('section', { class: 'desks', 'aria-label': 'Desks', ondragover: build ? e => e.preventDefault() : null, ondrop: build ? e => { e.preventDefault(); app.drop(e.dataTransfer.getData('text/plain'), null, 0); } : null }, h('h3', null, 'Desks'), loose.length ? desks(app, loose) : h('p', { class: 'mut' }, build ? 'PCs, laptops, access points and injectors go here.' : 'Nothing here.'));
  fill(root, h('div', { class: 'floor' }, h('div', { class: 'rackcol' }, rackEls.length ? rackEls : h('p', { class: 'mut' }, 'Add a rack to start.')), deskEl));
  drawCables(app, root);
}

// Cables that leave this rack for a device in another one. Each gets a tag at the top of the rack.
function exits(app, r) {
  const here = new Set(r.slots.map(x => x.id)), racked = new Map(app.net.racks.flatMap(q => q.slots.map(x => [x.id, q])));
  const list = [];
  for (const l of app.net.links) for (const [me, far] of [[l.a, l.b], [l.b, l.a]]) if (here.has(me.id) && !here.has(far.id) && racked.has(far.id)) list.push({ l, me, far, rack: racked.get(far.id) });
  if (!list.length) return null;
  return h('div', { class: 'exits' }, list.map(({ l, me, far, rack }) => {
    const name = `${app.net.get(far.id).name} ${portLabel(far.port)}`;
    return h('button', { type: 'button', class: 'exit', 'data-exit': l.id, 'data-key': 'exit:' + l.id, title: `Cable from ${app.net.get(me.id).name} ${portLabel(me.port)} to ${name} in the ${rack.name} rack. Click to go there.`, 'aria-label': `Cable to ${name}, in the ${rack.name} rack. Go there`, onclick: () => app.show(far.id) }, '\u2191 ', app.mode === 'build' ? h('b', null, rack.name + ' ') : null, name);
  }));
}

// Cables run below each unit to a side channel, each in its own lane, like a tidy rack. One that goes to
// another rack climbs to its tag at the top. Desk cables are bundled and leave on the right.
export function drawCables(app, root) {
  for (const body of root.querySelectorAll('.rbody')) {
    const svg = body.querySelector('svg.cables'), box = body.getBoundingClientRect();
    if (!box.width) continue;
    svg.replaceChildren();
    svg.setAttribute('viewBox', `0 0 ${box.width} ${box.height}`);
    const at = new Map(), tags = new Map();
    for (const b of body.querySelectorAll('.port')) { const r = b.getBoundingClientRect(), u = b.closest('.unit').getBoundingClientRect(); at.set(b.dataset.key, { x: r.left + r.width / 2 - box.left, y: r.bottom - box.top, floor: u.bottom - box.top }); }
    for (const t of body.querySelectorAll('.exit')) { const r = t.getBoundingClientRect(); tags.set(t.dataset.exit, { x: r.left + r.width / 2 - box.left, y: r.bottom - box.top, floor: r.bottom - box.top }); }
    const desk = [], list = [];
    for (const l of app.net.links) {
      const a = at.get(l.a.id + '|' + l.a.port), b = at.get(l.b.id + '|' + l.b.port);
      if (!a && !b) continue;
      if (a && b) list.push([l, a, b]); else if (tags.has(l.id)) list.push([l, a || b, tags.get(l.id)]); else desk.push([l, a || b]);
    }
    const isHot = l => app.sel && (l.a.id === app.sel || l.b.id === app.sel), anyHot = [...list, ...desk].some(x => isHot(x[0]));
    const name = l => `${app.net.get(l.a.id).name} ${portLabel(l.a.port)} to ${app.net.get(l.b.id).name} ${portLabel(l.b.port)}`;
    const state = l => { const st = [l.a, l.b].map(x => portState(app, x.id, x.port).cls); return st.some(c => /down|err|shut/.test(c)) ? 'down' : st.includes('blk') ? 'blk' : 'up'; };
    const draw = (l, d, hit, cls = '') => svg.append(s('g', { class: `cable ${cls}${state(l)}${isHot(l) ? ' hot' : ''}${anyHot && !isHot(l) ? ' dim' : ''}`, 'data-link': l.id, onclick: e => app.cableCard(l, e) }, s('path', { d: hit, class: 'hit' }), s('path', { d, class: 'wire' }), s('title', null, name(l))));
    const right = Math.max(...[...body.querySelectorAll('.unit')].map(u => u.getBoundingClientRect().right - box.left), 0);
    // Desk bundle: one loom under each unit, out through the side of the rack.
    const looms = new Map(), edge = box.width + (app.mode === 'build' ? 10 : 24);
    for (const [, p] of desk) looms.set(p.floor, Math.min(looms.get(p.floor) ?? Infinity, p.x));
    for (const [floor, x] of looms) svg.append(s('path', { d: `M${x} ${floor + 14}H${edge}`, class: 'loom' }), s('path', { d: `M${edge - 5} ${floor + 10}l5 4l-5 4`, class: 'loomend' }));
    for (const [l, p] of desk) draw(l, isHot(l) ? `M${p.x} ${p.y}V${p.floor + 14}H${edge}` : `M${p.x} ${p.y}V${p.floor + 14}`, `M${p.x} ${p.y}V${p.floor + 12}`, 'desk ');
    list.sort((p, q) => Math.abs(p[1].y - p[2].y) - Math.abs(q[1].y - q[2].y));
    const used = new Map(), lane = Math.min(6, (box.width - right - 8) / Math.max(1, list.length));
    list.forEach(([l, a, b], i) => {
      const off = p => { const n = used.get(p.floor) || 0; used.set(p.floor, n + 1); return p.floor + 2 + (n % 6) * 2; };
      const ya = off(a), yb = off(b), x = right + 5 + i * lane;
      const d = Math.abs(ya - yb) < 1 ? `M${a.x} ${a.y}V${ya}H${b.x}V${b.y}` : `M${a.x} ${a.y}V${ya}H${x}V${yb}H${b.x}V${b.y}`;
      draw(l, d, d);
    });
  }
}
