// The ticket sets on the real page: Everything, 8, Day 1 and Day 2, and the Day 2 lock.
import { testAsync, ok, eq, has, hasNot } from './t.js';
import { DAYS, PACKS, ticket } from '../lab/js/tickets.js';
import { fix } from './tickets.test.js';

const f = document.createElement('iframe');
f.style.cssText = 'width:1280px;height:720px;border:0;position:fixed;left:0;top:0';
const wait = ms => new Promise(r => { setTimeout(r, ms); });
const load = async () => {
  await new Promise(r => { f.onload = r; if (f.isConnected) f.contentWindow.location.reload(); else { f.src = '../lab/index.html'; document.body.append(f); } });
  for (let i = 0; i < 100 && !f.contentDocument.querySelector('.unit, .node'); i++) await wait(50);
};
const A = () => f.contentWindow.tslab, $ = q => f.contentDocument.querySelector(q), $$ = q => [...f.contentDocument.querySelectorAll(q)];
const K = k => $(`[data-key="${k}"]`), text = () => $('#panel').textContent;
const press = async (k, yes) => { const b = K(k); if (!b) throw new Error('not on the page: ' + k); b.click(); await wait(20); const d = $$('dialog[open] button').find(x => x.textContent === yes); if (yes) { if (!d) throw new Error(`no "${yes}" question after ${k}`); d.click(); await wait(20); } else eq($$('dialog[open]').length, 0, k + ' asked a question'); };
const rows = () => $$('.tk').map(b => ({ id: b.dataset.key.slice(3), off: b.disabled, st: b.querySelector('i')?.textContent || '' }));
const fixNow = id => { fix(A().net, id); A().refresh(); if (!A().isClosed(id)) { A().slot.id = id; A().check(); } ok(A().isClosed(id), id + ' closes'); };
// Closing 20 tickets for real is covered elsewhere; here most are marked closed, and the last is fixed for real.
const closeAllBut = (ids, last) => { const S = A().slot, d = S.queue ? S.doneQ : S.done; for (const id of ids) if (id !== last) d[id] = true; A().draw(); };
async function begin() { A() && (A().save = () => {}); localStorage.clear(); await load(); $('dialog[open] .x')?.click(); A().setMode('tickets'); await wait(50); }
await load();

await testAsync('opening Tickets asks which set, and each choice shows the right tickets', async () => {
  await begin();
  eq($$('.packs .idea b').map(b => b.textContent), ['Everything', '8 tickets', 'Day 1', 'Day 2']); eq(rows().length, 0);
  for (const [k, n] of [['8', 8], ['day2', 20], ['day1', 20], ['all', 40]]) { await press('pack:' + k); eq(rows().map(r => r.id), PACKS[k].ids, k); has(text(), `0 of ${n} closed`); eq($$('.packseg button.on').map(b => b.textContent), [PACKS[k].name]); }
  eq($$('.packseg button').map(b => b.textContent), ['Everything', '8', 'Day 1', 'Day 2']);
});
await testAsync('Day 2 on its own is not locked, and neither are 8 and Day 1', async () => {
  await begin();
  for (const k of ['8', 'day1', 'day2']) { await press('pack:' + k); eq(rows().filter(r => r.off), [], k); }
  await press('tk:INC-4207'); eq([A().slot.id, A().loaded()], ['INC-4207', ['INC-4207']]); fixNow('INC-4207'); has(text(), '1 of 20 closed');
});
await testAsync('Everything, one at a time: Day 2 stays locked until the last Day 1 ticket is closed', async () => {
  await begin(); await press('pack:all');
  eq(rows().filter(r => r.off).map(r => r.id), DAYS[2]); has(text(), '20 to go');
  K('tk:INC-4201').click(); A().pickTicket('INC-4201'); await wait(20); eq(A().slot.id, null, 'a locked ticket can\'t be opened');
  closeAllBut(DAYS[1], 'INC-4103'); has(text(), '1 to go'); eq(rows().filter(r => r.off).length, 20);
  await press('tk:INC-4103'); fixNow('INC-4103');
  eq(rows().filter(r => r.off), []); has(text(), 'Day 1 is done. Day 2 is open.'); await press('next'); eq(A().slot.id, 'INC-4201'); eq(A().loaded(), ['INC-4201']);
  fixNow('INC-4201'); has(text(), '21 of 40 closed');
});
await testAsync('Everything, all at once: 20 Day 1 faults, then a new lab with the 20 Day 2 faults', async () => {
  await begin(); await press('pack:all'); await press('queue');
  eq([A().loaded().length, A().loaded()[0], A().slot.day], [20, 'INC-4101', 1]); has(text(), 'All 20 faults of Day 1 at once');
  eq(rows().filter(r => r.off).map(r => r.id), DAYS[2]); A().pickTicket('INC-4205'); eq(A().slot.day, 1);
  for (const id of DAYS[1]) { eq(rows().filter(r => r.off).length, 20, 'before ' + id); fixNow(id); }
  eq(rows().filter(r => r.off), []); A().pickTicket('INC-4120'); A().pickTicket(DAYS[1][0]); await press('next');
  eq([A().slot.day, A().slot.id, A().loaded()], [2, 'INC-4201', DAYS[2]]); has(text(), '20 of 40 closed'); has(text(), 'All 20 faults of Day 2 at once');
  ok(A().net.get('HQ-WLC').host.psk === 'CorpWiFi2025', 'Day 2 faults are in'); fixNow('INC-4205');
  await press('tk:INC-4107'); has(text(), 'Closed'); eq(A().slot.day, 2); await press('tk:INC-4206'); eq(A().isClosed('INC-4205'), true); // looking back keeps the Day 2 lab
  A().save(); A().save = () => {}; await load(); eq([A().slot.day, A().slot.pack, A().slot.queue, A().slot.id], [2, 'all', true, 'INC-4206']); has(text(), '21 of 40 closed'); eq(rows().filter(r => r.off), []);
  A().reset(); await wait(20); has($('dialog[open]').textContent, 'every Day 2 ticket'); $$('dialog[open] button').find(b => b.textContent === 'Reset').click(); await wait(20); has(text(), '20 of 40 closed');
  for (const id of DAYS[2]) fixNow(id);
  has(text(), '40 of 40 closed'); has(text(), 'That was the last one. All 40 tickets are closed.');
});
await testAsync('turning on "at once" from a Day 2 ticket in Everything starts Day 2, because Day 1 is done', async () => {
  await begin(); await press('pack:all'); closeAllBut(DAYS[1]); await press('tk:INC-4203'); has(text(), 'All 20 faults of Day 2 at once'); await press('queue'); eq([A().slot.day, A().loaded().length, A().slot.id], [2, 20, 'INC-4203']); eq(rows().filter(r => r.off), []);
  await press('queue'); eq([A().slot.queue, A().slot.id], [false, 'INC-4203']);
});
await testAsync('leaving a run never loses closed tickets: Day 1 done at once keeps Day 2 open', async () => {
  for (const leave of ['queue', 'pack:day1', 'pack:day2', 'pack:8']) for (const reload of [false, true]) {
    await begin(); await press('pack:all'); await press('queue'); closeAllBut(DAYS[1]); await press('tk:INC-4204'); eq([A().slot.day, A().slot.id], [2, 'INC-4204']);
    if (reload) { A().save(); A().save = () => {}; await load(); }
    await press(leave); if (leave !== 'queue') await press('pack:all');
    has(text(), '20 of 40 closed', leave); eq(rows().filter(r => r.off), [], leave);
    await press('queue'); eq(rows().filter(r => r.off), [], leave + ', box changed'); eq(DAYS[1].every(id => A().slot.done[id]), true);
  }
});
await testAsync('finishing the Day 1 set at once opens Day 2 in Everything', async () => {
  await begin(); await press('pack:day1'); await press('queue'); closeAllBut(DAYS[1]); await press('pack:all'); eq([A().slot.day, A().slot.id, A().loaded().length], [2, 'INC-4201', 20]); has(text(), '20 of 40 closed');
});
await testAsync('19 of 20 at once, then leaving, keeps Day 2 locked', async () => {
  await begin(); await press('pack:all'); await press('queue'); closeAllBut(DAYS[1], 'INC-4110'); await press('queue'); has(text(), '1 to go'); eq(rows().filter(r => r.off).length, 20);
});
await testAsync('"Start Day 2" shows only when Day 1 has just been finished', async () => {
  await begin(); await press('pack:all'); await press('queue'); closeAllBut(DAYS[1], 'INC-4103'); await press('tk:INC-4103'); fixNow('INC-4103'); has(text(), 'Day 2 is open'); await press('next');
  fixNow('INC-4205'); await press('tk:INC-4205'); hasNot(text(), 'Day 2 is open'); has(text(), 'Next: INC-4201'); await press('tk:INC-4103'); hasNot(text(), 'Day 2 is open');
});
await testAsync('the #demo link keeps saved ticket progress when the last mode was Explore', async () => {
  await begin(); await press('pack:day1'); await press('tk:INC-4117'); fixNow('INC-4117'); A().save(); A().setMode('explore'); A().save(); A().save = () => {};
  f.contentWindow.location.hash = '#demo'; await load(); eq(A().slot.id, 'INC-4109'); eq(A().slot.done['INC-4117'], true);
});
await testAsync('switching sets keeps closed tickets, keeps the open one when it is in both, and asks before losing work', async () => {
  await begin(); await press('pack:8'); await press('tk:INC-4117'); fixNow('INC-4117'); await press('pack:day1'); eq([A().slot.id, A().isClosed('INC-4117')], ['INC-4117', true]); has(text(), '1 of 20 closed');
  await press('tk:INC-4102'); A().power('HQ-ACC4', false); await press('pack:8', 'Switch'); eq(A().slot.id, null); has(text(), '1 of 8 closed'); hasNot(text(), 'INC-4102');
  await press('pack:all'); has(text(), '1 of 40 closed'); has(text(), '19 to go'); await press('pack:day2'); has(text(), '0 of 20 closed');
});
await testAsync('a Day 2 ticket open in the Day 2 set does not slip past the lock in Everything', async () => {
  await begin(); await press('pack:day2'); await press('tk:INC-4212'); fixNow('INC-4212'); await press('pack:all'); eq(A().slot.id, null); eq(rows().filter(r => r.off).length, 20); has(text(), '20 to go');
});
await testAsync('Clear progress opens everything again and locks Day 2', async () => {
  await begin(); await press('pack:all'); closeAllBut(DAYS[1]); await press('tk:INC-4201'); A().hint('INC-4201'); await press('clear', 'Clear');
  eq([A().slot.id, A().slot.done, A().slot.hints, A().slot.pack], [null, {}, {}, 'all']); eq(rows().filter(r => r.off).length, 20); eq(K('clear'), null); eq(f.contentDocument.activeElement.dataset.key, 'pack:all');
});
await testAsync('saved work from the published version opens in the Day 1 set, with its progress', async () => {
  for (const queue of [false, true]) {
    await begin(); A().startTicket('INC-4103', queue, true, { pack: 'day1' }); A().slot[queue ? 'doneQ' : 'done']['INC-4101'] = true; A().save(); A().save = () => {};
    const o = JSON.parse(localStorage.getItem('tslab1:tickets')); delete o.pack; delete o.day; localStorage.setItem('tslab1:tickets', JSON.stringify(o));
    await load(); eq([A().slot.pack, A().slot.queue, A().slot.id], ['day1', queue, 'INC-4103']); has(text(), '1 of 20 closed');
  }
});
await testAsync('damaged saved sets never break the page or open the lock', async () => {
  for (const [pack, day, id, done] of [['nope', 9, 'INC-4101'], [null, 2, 'INC-4101'], ['__proto__', 1, 'INC-4101'], ['all', 2, 'INC-4101'], ['all', 1, 'INC-4201'], ['8', 2, 'INC-4101'], ['all', 1, null], ['day2', 1, 'INC-4101'], ['all', 2, 'INC-4201', { 'INC-4101': true }]]) {
    await begin(); A().startTicket('INC-4101', true, true, { pack: 'all' }); A().save(); A().save = () => {};
    const o = JSON.parse(localStorage.getItem('tslab1:tickets')); Object.assign(o, { pack, day, id, doneQ: done || {} }); localStorage.setItem('tslab1:tickets', JSON.stringify(o));
    await load(); const n = `${pack} ${day} ${id}`; ok(rows().length >= 8, n);
    A().doPower('HQ-ACC4', false); await wait(20); // any change runs the automatic check
    eq(Object.keys({ ...A().slot.done, ...A().slot.doneQ }), Object.keys(done || {}), n + ' closes nothing by itself');
    if (A().slot.pack === 'all') eq(rows().filter(r => r.off).length, 20, n);
    A().reset(); await wait(20); $$('dialog[open] button').find(b => b.textContent === 'Reset').click(); await wait(20); has($('#toast').textContent, 'Reset', n);
  }
});
await testAsync('the first-visit demo opens INC-4109 and the set stays usable', async () => {
  await begin(); A().demo(); eq([A().slot.id, A().slot.pack], ['INC-4109', '8']); await press('pack:day2', 'Switch').catch(() => {}); ok(rows().length === 20 || rows().length === 8);
});
await testAsync('every Day 2 ticket opens its panel, hints and solution', async () => {
  await begin(); await press('pack:day2');
  for (const id of DAYS[2]) { A().startTicket(id, false); eq(rows().find(r => r.id === id).st, 'Open'); for (let i = 0; i < 3; i++) A().hint(id); A().showSolution(id); has(text(), ticket(id).cause); for (const d of ticket(id).start) ok(K('go:' + d), id + ' ' + d); }
});
f.remove();
localStorage.clear();
