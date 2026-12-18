// Clicks the real page, inside a frame. A click lands on whatever is on top at that point, as for a person.
import { testAsync, ok, eq, has } from './t.js';

const f = document.createElement('iframe');
f.style.cssText = 'width:1280px;height:720px;border:0;position:fixed;left:0;top:0';
const wait = ms => new Promise(r => { setTimeout(r, ms); });
const load = async () => {
  await new Promise(r => { f.onload = r; if (f.isConnected) f.contentWindow.location.reload(); else { f.src = '../lab/index.html'; document.body.append(f); } });
  for (let i = 0; i < 100 && !f.contentDocument.querySelector('.unit, .node'); i++) await wait(50);
};
localStorage.clear();
await load();
const doc = () => f.contentDocument, A = () => f.contentWindow.tslab, $ = q => doc().querySelector(q);
const key = k => `[data-key="${k}"]`;
function click(q) {
  const el = typeof q === 'string' ? $(q) : q;
  if (!el) throw new Error('not on the page: ' + q);
  el.scrollIntoView({ block: 'center' });
  const r = el.getBoundingClientRect(), x = r.x + r.width / 2, y = r.y + r.height / 2, hit = doc().elementFromPoint(x, y);
  if (hit !== el && !el.contains(hit)) throw new Error(`${q} is covered by ${hit?.closest('g')?.getAttribute('class') || hit?.className || hit} ${hit?.getAttribute?.('aria-label') || ''} seen=${A().seen} ui=${f.contentWindow.localStorage.getItem('tslab1:ui')}`);
  hit.dispatchEvent(new (f.contentWindow.PointerEvent)('pointerdown', { bubbles: true, clientX: x, clientY: y }));
  hit.dispatchEvent(new (f.contentWindow.MouseEvent)('click', { bubbles: true, clientX: x, clientY: y }));
}
const button = t => [...doc().querySelectorAll('.pop button, #loosebar button, dialog[open] button')].find(b => b.textContent === t);
const start = (view, site) => { $('dialog[open] .x')?.click(); A().setMode('explore'); A().view = view; A().site = site; A().draw(); };

for (const site of ['hq', 'br', 'dc', 'wan']) await testAsync(`racks, ${site}: every port can be clicked, and no cable covers one`, async () => {
  start('racks', site);
  await wait(100);
  const bad = [];
  for (const p of doc().querySelectorAll('.port')) {
    p.scrollIntoView({ block: 'center' });
    const r = p.getBoundingClientRect(), hit = doc().elementFromPoint(r.x + r.width / 2, r.y + r.height / 2);
    if (hit !== p) bad.push(p.dataset.key);
  }
  eq(bad, []);
});
await testAsync('racks: every plugged-in port has a cable drawn, and cables that leave the rack have a tag', async () => {
  const want = { hq: ['HQ-EDGE', 2], br: ['BR-EDGE', 1], dc: ['DC-EDGE', 1], wan: ['WAN-METRO-SW', 4] };
  for (const site of Object.keys(want)) {
    start('racks', site);
    const drawn = new Set([...doc().querySelectorAll('.rack .cable')].map(g => g.dataset.link));
    const none = [...doc().querySelectorAll('.rack .port')].map(p => p.dataset.key.split('|')).map(([id, port]) => A().net.linkAt(id, port)).filter(l => l && !drawn.has(l.id));
    eq(none.map(l => l.a.id + ' ' + l.a.port), [], site); eq(doc().querySelectorAll('.exit').length, want[site][1], site);
  }
  eq([...doc().querySelectorAll('.exit')].map(t => t.textContent.trim().slice(2)).sort(), ['BR-EDGE Gi0/0/0', 'DC-EDGE Gi0/0/0', 'HQ-EDGE Gi0/0/0', 'HQ-EDGE Gi0/0/1']);
  click([...doc().querySelectorAll('.exit')].find(t => t.textContent.includes('BR-EDGE'))); eq([A().site, A().sel], ['br', 'BR-EDGE']);
  A().unplug(A().net.linkAt('BR-EDGE', 'GigabitEthernet0/0/0').id); eq(doc().querySelectorAll('.exit').length, 0); click(button('Plug it back in')); eq(doc().querySelectorAll('.exit').length, 1);
});
await testAsync('racks: unplug every cable from its port, then plug it back by clicking both ports', async () => {
  let n = 0;
  for (const site of ['hq', 'br', 'dc', 'wan']) {
    start('racks', site);
    for (const l of [...A().net.links]) {
      const a = `${l.a.id}|${l.a.port}`, b = `${l.b.id}|${l.b.port}`;
      if (!$('.rack ' + key(a)) || !$('.rack ' + key(b))) continue;
      const total = A().net.links.length;
      click(key(a)); button('Unplug cable').click();
      eq(A().net.links.length, total - 1, a);
      click(key(b)); ok(A().cabling, 'a cable starts at ' + b); click(key(a));
      eq(A().net.links.length, total, `${a} to ${b}`); n++;
    }
  }
  ok(n >= 40, n + ' cables'); eq($('#loosebar').hidden, true);
  return `${n} cables`;
});
await testAsync('closing the welcome panel is remembered at once, even if the page is refreshed straight away', async () => {
  localStorage.clear(); A().save = () => {}; await load();
  ok($('dialog[open]'), 'first visit shows it'); $('dialog[open] .x').click(); A().save(); await load();
  ok(!$('dialog'), 'second visit does not');
});
await testAsync('the "Plug it back in" strip stays until it is used, in both views and after a refresh', async () => {
  for (const view of ['racks', 'map']) {
    start(view, 'hq');
    const l = A().net.linkAt('HQ-CORE1', 'FastEthernet0/1');
    if (view === 'map') { $(key('cable:' + l.id)).dispatchEvent(new (f.contentWindow.MouseEvent)('click', { bubbles: true, clientX: 600, clientY: 300 })); button('Unplug cable').click(); } else A().unplug(l.id);
    await wait(8000);
    has($('#loosebar').textContent, /HQ-CORE1 Fa0\/1 to HQ-DIST1 Gi0\/1|HQ-DIST1 Gi0\/1 to HQ-CORE1 Fa0\/1/);
    A().save(); await load();
    click(button('Plug it back in'));
    eq([!!A().net.linkAt('HQ-CORE1', 'FastEthernet0/1'), $('#loosebar').hidden], [true, true], view);
    eq(A().net.S.d.get('HQ-CORE1').ospf.ifs.flatMap(x => x.nbrs).filter(x => x.state === 'FULL').length, 4);
  }
});
await testAsync('map: connect two devices by choosing their ports', async () => {
  start('map', 'hq');
  A().unplug(A().net.linkAt('HQ-CORE1', 'FastEthernet0/2').id);
  click(key('node:HQ-CORE1')); button('Connect a cable').click();
  $('.pop select').value = 'FastEthernet0/2'; button('Start the cable').click();
  click(key('node:HQ-DIST2')); has($('.pop').textContent, 'Connect to HQ-DIST2');
  $('.pop select').value = 'GigabitEthernet0/1'; button('Connect here').click();
  const l = A().net.linkAt('HQ-DIST2', 'GigabitEthernet0/1'); eq([l.a.id, l.b.id].sort(), ['HQ-CORE1', 'HQ-DIST2']);
  has($('#toast').textContent, 'The link is up');
});
await testAsync('several unplugged cables go back together', async () => {
  start('racks', 'dc');
  const total = A().net.links.length;
  for (const p of [1, 2, 3, 4]) A().unplug(A().net.linkAt('DC-SPINE1', 'FastEthernet0/' + p).id);
  has($('#loosebar').textContent, '4 cables unplugged'); click(button('Plug all back in'));
  eq([A().net.links.length, $('#loosebar').hidden], [total, true]);
});
await testAsync('controller settings turn LAG off and on, and its card shows the mismatch', async () => {
  start('racks', 'hq');
  const lag = () => { click(key('dev:HQ-WLC')); button('Settings').click(); [...doc().querySelectorAll('dialog[open] label')].find(l => l.textContent.includes('LAG')).querySelector('input').click(); button('Save').click(); };
  click(key('dev:HQ-WLC')); has($('.pop').textContent, 'On, 2 of 4 ports up');
  lag();
  click(key('dev:HQ-WLC')); has($('.pop').textContent, 'LAG is off on the controller');
  lag();
  click(key('dev:HQ-WLC')); has($('.pop').textContent, 'On, 2 of 4 ports up');
});
await testAsync('a ticket fixed in Settings says it is closed, not just saved', async () => {
  $('dialog[open] .x')?.click(); A().startTicket('INC-4107', false, true); await wait(2000);
  const d = A().net.get('DC-DNS').host, o = JSON.parse(JSON.stringify(d)); o.services.dns.records.find(r => r.name === 'intranet.corp.local').ip = '10.30.200.12';
  A().setHost('DC-DNS', o); eq(A().isClosed('INC-4107'), true); has($('#toast').textContent, 'INC-4107 is fixed and closed');
});
await testAsync('a full queue saved by the first version opens as the 8 set, and earlier closed tickets still count', async () => {
  A().slots.tickets = null; A().startTicket('INC-4103', true, true, { pack: '8' }); A().save(); A().save = () => {};
  const o = JSON.parse(localStorage.getItem('tslab1:tickets')); delete o.set; delete o.pack; delete o.day; o.done = { 'INC-4101': true, 'INC-4109': true }; o.hints = { 'INC-4101': 2 }; localStorage.setItem('tslab1:tickets', JSON.stringify(o));
  await load(); await wait(600);
  eq([A().slot.queue, A().slot.pack, A().slot.done, A().slot.hints], [true, '8', { 'INC-4101': true, 'INC-4109': true }, { 'INC-4101': 2 }]); eq(doc().querySelectorAll('.tk').length, 8);
});
f.remove();
localStorage.clear();
