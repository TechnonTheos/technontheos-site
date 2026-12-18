(function(){
'use strict';
/* ---------------- constants ---------------- */
/* Everything that differs between maps (Jesus, Moses, Paul ...) comes from MAP (the map's map.json)
   and the map's data.js. TRACKS holds each source's own list of passages (for Jesus: the four gospels). */
const GOS = MAP.sources.map(s=>s.id);
const SRC_ORDER = GOS.concat('ot');
const SRC_NAME = {ot:MAP.otherName, all:MAP.allName}; MAP.sources.forEach(s=>SRC_NAME[s.id]=s.name);
const SRC_ABBR = {ot:''}; MAP.sources.forEach(s=>SRC_ABBR[s.id]=s.abbr);
// chapters: a count (1..n) or a [first, last] range, e.g. Joseph = Genesis 37-50
const CHAPTERS = {}; MAP.sources.forEach(s=>CHAPTERS[s.id]=Array.isArray(s.chapters)?s.chapters:[1,s.chapters]);
/* books: each track's own book, plus other books its passages cite with a prefix ("Num 13:30"), listed in MAP.books
   in Bible order. People on one map can share a book (Genesis); one person's track can run across books (Joshua). */
const BOOKS = []; const addBook=(abbr,name,match)=>{ if(!BOOKS.some(b=>b.abbr===abbr)) BOOKS.push({abbr,name,match}); };
(MAP.books||[]).forEach(b=>addBook(b.abbr,b.name,b.match));
MAP.sources.forEach(s=>addBook(s.abbr,s.book||s.name,s.match));
const BOOK_IDX = {}; BOOKS.forEach((b,i)=>BOOK_IDX[b.abbr]=i);
const SRC_BOOK = {}; MAP.sources.forEach(s=>SRC_BOOK[s.id]=s.abbr);
const bookAbbr = t => { t=String(t).trim(); const b=BOOKS.find(b=>new RegExp('^(?:'+b.match+')$','i').test(t)); return b?b.abbr:null; };
const bookName = a => (BOOKS.find(b=>b.abbr===a)||{name:a}).name;
const hasBook = ref => /^[1-3]?\s?[A-Za-z]/.test(ref);
const PERSON = MAP.sourceKind==='person';
const DEFAULT_COLORS = {ot:MAP.otherColor}; MAP.sources.forEach(s=>DEFAULT_COLORS[s.id]=s.color);
const BOOK_RE = BOOKS.map(b=>b.match).join('|');                    // book names typed in search / go to verse
const VIEWS = {}; MAP.views.forEach(v=>VIEWS[v.id]=v.box);
const HOME = VIEWS[MAP.home] || MAP.bounds;
const NEUTRAL = '#5b4632';
const BOUNDS = MAP.bounds;
const K_MIN = MAP.kMin || 60, K_MAX = 160000;   // a map spanning a wide area (Paul) may allow zooming further out
const LAT0 = MAP.center[0], LON0 = MAP.center[1];
const COSL = Math.cos(LAT0*Math.PI/180);
const GLAT0 = LAT0.toFixed(4), GLON0 = LON0.toFixed(4);   // map center written into the shaders

/* ---------------- helpers ---------------- */
const $ = id => document.getElementById(id);
const esc = s => String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const f1 = n => n.toFixed(1);
function proj(lat,lon){ return [(lon-LON0)*COSL, LAT0-lat]; }
/* "6:45", "6:45-52", "6:53-7:23", or with a book: "Num 13:30" (defBk = the track's own book).
   a/b put the book's position in front, so passages from different books sort in Bible order. */
function parseRef(r, defBk){
  const m = String(r).match(/^(?:([1-3]?\s?[A-Za-z]+)\.?\s+)?(\d+):(\d+)[a-z]?(?:-(?:(\d+):)?(\d+)[a-z]?)?$/);
  if(!m) return null;
  const bk = m[1] ? bookAbbr(m[1]) : defBk; if(m[1] && !bk) return null;
  const bi = (BOOK_IDX[bk]||0)*1e6;
  const c1=+m[2], v1=+m[3], c2=m[4]?+m[4]:c1, v2=m[5]?+m[5]:v1;
  return {bk,c1,v1,c2,v2,a:bi+c1*1000+v1,b:bi+c2*1000+v2};
}
const HIDX = {}; H.forEach((h,i)=>{ h.i=i; HIDX[h.id]=h; });
/* places whose location is unknown (kind 'unk', e.g. most of the wilderness camps of Numbers 33) are listed but not drawn */
const UNK=new Set(); for(const id in PLACES) if(PLACES[id][3]==='unk'){ PLACES[id][3]='off'; UNK.add(id); }
/* an event's place under the chosen route theory */
const hp = h => (h.alt && state.theory && h.alt[state.theory]) || h.p;
/* data sanity check (console only) */
(function validate(){
  for(const s of GOS) TRACKS[s].forEach(e=>{
    const h=HIDX[e[1]]; if(!h){ console.warn('Unknown harmony id',s,e); return; }
    const p=(e[2]&&e[2].p)||h.p; if(!PLACES[p]) console.warn('Unknown place',s,e);
    if(!parseRef(e[0],SRC_BOOK[s])) console.warn('Bad ref',s,e);
  });
  H.forEach(h=>{ if(!PLACES[h.p]) console.warn('Unknown place in harmony',h); (h.m||[]).forEach(m=>{ if(!PLACES[m]) console.warn('Unknown mention',h.id,m); }); });
  OTHER.forEach(o=>{ if(!HIDX[o[1]]) console.warn('Unknown harmony id in OTHER',o); });
  let last=-Infinity; H.forEach(h=>{ const d=DATES[h.id]; if(!d){ console.warn('No date for',h.id); return; } if(d[0]<last) console.warn('Date out of order',h.id); last=d[0]; });
})();

/* ---------------- dates ---------------- */
function yearStr(y){ const yr=Math.floor(y+1e-9); return yr<=0 ? (1-yr)+' BC' : 'AD '+yr; }
function dateOf(hid){
  const d=DATES[hid]; if(!d) return null;
  let y=d[0], w=d[1];
  // a map can offer other reckonings (Dates section radio buttons); its data.js shifts the dates: DATE_ADJUST(hid, y, w, chron, entry, harmonyIndex) -> [y, w]
  if(typeof DATE_ADJUST==='function'){ const a=DATE_ADJUST(hid, y, w, state.chron, d, HIDX[hid].i); y=a[0]; w=a[1]; }
  return {y, yr: d[3] ? d[3] : 'c. '+yearStr(y), w};
}
function dateText(d){ return d ? d.yr + (d.w ? ' · '+d.w : '') : ''; }
function periodOf(hid){ const i=HIDX[hid].i; let t=PERIODS[0][1]; for(const [id,title] of PERIODS) if(HIDX[id].i<=i) t=title; return t; }

/* ---------------- state ---------------- */
let COLORS = Object.assign({}, DEFAULT_COLORS);
const IDX0 = ()=>{ const o={all:0}; GOS.forEach(g=>o[g]=0); return o; };
const KEY = MAP.storageKey || MAP.id;   // saved settings are kept per map
const state = {mode:MAP.defaultMode, idx:IDX0(), showOther:true, showPar:true, follow:true, soFar:false, overlay:false, chron:MAP.chronDefault||'30', theory:MAP.theoryDefault||'', roads:true, showRoads:true};
try{
  const s = JSON.parse(localStorage.getItem(KEY+'_state')||'null');
  if(s){ Object.assign(state, s); state.idx = Object.assign({mt:0,mk:0,lk:0,jn:0,all:0}, s.idx||{}); }
  const c = JSON.parse(localStorage.getItem(KEY+'_colors')||'null');
  if(c) Object.assign(COLORS, c);
}catch(e){}
function save(){ try{ localStorage.setItem(KEY+'_state', JSON.stringify(state)); }catch(e){} }

let steps = [], extras = [], placeInfo = new Map();
const single = () => state.mode !== 'all';
const cur = () => Math.max(0, Math.min(steps.length-1, state.idx[state.mode]||0));
const modeColor = () => single() ? COLORS[state.mode] : NEUTRAL;

/* ---------------- build step lists ---------------- */
function buildSteps(){
  steps = []; extras = [];
  // a saved or requested mode this map does not have (e.g. from another map's settings) falls back to the default
  if(state.mode !== 'all' && !(Object.prototype.hasOwnProperty.call(TRACKS, state.mode) && GOS.includes(state.mode))) state.mode = MAP.defaultMode;
  const mode = state.mode;
  if(mode !== 'all'){
    const list = TRACKS[mode];
    const used = new Set(list.map(e=>e[1]));
    list.forEach(e=>{
      const ref=e[0], hid=e[1], o=e[2]||{}, h=HIDX[hid];
      const refs=[{src:mode, ref, main:true}];
      if(state.showPar) for(const s of GOS){ if(s===mode) continue; TRACKS[s].forEach(x=>{ if(x[1]===hid) refs.push({src:s, ref:x[0], par:true}); }); }
      if(state.showOther) OTHER.forEach(x=>{ if(x[1]===hid) refs.push({src:'ot', ref:x[0], d:x[2]}); });
      steps.push({place:o.p||hp(h), title:o.d||h.t, note:h.n, ms:o.ms, refs, hid, mentions:h.m||[], r:parseRef(ref,SRC_BOOK[mode]), date:dateOf(hid)});
    });
    if(state.showOther){
      H.forEach(h=>{
        if(used.has(h.id)) return;
        const os = OTHER.filter(x=>x[1]===h.id); if(!os.length) return;
        extras.push({place:hp(h), title:h.t, note:h.n, refs:os.map(x=>({src:'ot',ref:x[0],d:x[2]})), hid:h.id, mentions:[], extra:true, date:dateOf(h.id), period:periodOf(h.id)});
      });
      extras.sort((a,b)=>a.date.y-b.date.y);
    }
  } else {
    H.forEach(h=>{
      const refs=[]; let ms=null;
      for(const s of GOS) TRACKS[s].forEach(x=>{ if(x[1]===h.id){ refs.push({src:s, ref:x[0], main:true}); if(x[2]&&x[2].ms) ms=x[2].ms; } });
      if(state.showOther) OTHER.forEach(x=>{ if(x[1]===h.id) refs.push({src:'ot', ref:x[0], d:x[2]}); });
      if(!refs.length) return;
      steps.push({place:hp(h), title:h.t, note:h.n, ms, refs, hid:h.id, mentions:h.m||[], date:dateOf(h.id), period:periodOf(h.id), hi:h.i});
    });
    // strictly chronological: by approximate date, then harmony order
    steps.sort((a,b)=>(a.date.y-b.date.y)||(a.hi-b.hi));
  }
  // place info for markers / tooltips
  placeInfo = new Map();
  const get = id => { let o=placeInfo.get(id); if(!o){ o={srcs:new Set(), steps:[], extras:[], visited:false}; placeInfo.set(id,o); } return o; };
  steps.forEach((s,i)=>{ const o=get(s.place); o.steps.push(i); s.refs.forEach(r=>{ if(!r.par) o.srcs.add(r.src); }); });
  extras.forEach((s,j)=>{ const o=get(s.place); o.extras.push(j); o.srcs.add('ot'); });
}
function updateVisited(){
  const c=cur();
  placeInfo.forEach(o=>{ o.visited = o.steps.some(i=>i<=c) || (o.steps.length===0 && o.extras.length>0); });
}

/* ---------------- reference formatting ---------------- */
function refLabel(r){ return r.src==='ot' || hasBook(r.ref) ? r.ref : SRC_ABBR[r.src]+' '+r.ref; }
function chip(r, cls){
  const c = COLORS[r.src];
  const k = (r.main?' main':'') + (r.par?' par':'') + (r.src==='ot'?' ot':'') + (cls?' '+cls:'');
  return `<span class="ref${k}" style="--c:${c}" ${r.d?`title="${esc(r.d)}"`:''}>${esc(refLabel(r))}</span>`;
}
function chipsHTML(s){
  // main first, then parallels in canonical order, then other
  const order = r => (r.main?0:r.par?1:2)*10 + SRC_ORDER.indexOf(r.src);
  // on maps of people sharing one book, the same passage can belong to two people (Abraham and Isaac at Moriah): show it once
  const seen=new Set();
  return s.refs.slice().sort((a,b)=>order(a)-order(b)).filter(r=>{ if(!PERSON||r.src==='ot') return true; if(seen.has(r.ref)) return false; seen.add(r.ref); return true; }).map(r=>chip(r)).join('');
}

/* ---------------- panel: list ---------------- */
function badgeStyle(s){
  if(single()) return `background:${COLORS[state.mode]}`;
  const srcs = SRC_ORDER.filter(x=>s.refs.some(r=>r.src===x));
  if(srcs.length===1) return `background:${COLORS[srcs[0]]}`;
  const n=srcs.length; const stops=srcs.map((x,i)=>`${COLORS[x]} ${i*100/n}% ${(i+1)*100/n}%`).join(',');
  return `background:linear-gradient(90deg,${stops})`;
}
function renderList(){
  let html=''; let lastCh=null, lastPer=null;
  // year span of each period (All Gospels mode)
  const span={};
  const addSpan=s=>{ const o=span[s.period]||(span[s.period]={a:s.date,b:s.date}); if(s.date.y<o.a.y) o.a=s.date; if(s.date.y>o.b.y) o.b=s.date; };
  if(!single()) steps.forEach(addSpan);
  extras.forEach(addSpan);
  const spanTxt=o=>o.a.yr===o.b.yr ? o.a.yr : `${o.a.yr} – ${o.b.yr.replace(/^c\. /,'')}`;
  steps.forEach((s,i)=>{
    if(single() && s.r && s.r.bk+'|'+s.r.c1!==lastCh){ lastCh=s.r.bk+'|'+s.r.c1; html+=`<div class="chap" data-ch="${lastCh}">${esc(bookName(s.r.bk))} ${s.r.c1}</div>`; }
    if(!single() && s.period!==lastPer){ lastPer=s.period; html+=`<div class="chap per">${esc(s.period)} <span>${spanTxt(span[s.period])}</span></div>`; }
    const p=PLACES[s.place];
    html+=`<div class="step" data-i="${i}">
      <div class="num" style="${badgeStyle(s)}">${i+1}</div>
      <div class="body"><div class="place">${esc(p[0])}${s.ms?' <span class="msflag" title="'+esc(s.ms)+'">†</span>':''}<span class="yr" title="${esc(dateText(s.date))}">${esc(s.date?s.date.yr:'')}</span></div>
      <div class="refs">${chipsHTML(s)}</div>
      <div class="desc">${esc(s.title)}</div></div></div>`;
  });
  if(extras.length){
    html+=`<div class="chap other">${PERSON?`Other references (not on ${esc(SRC_NAME[state.mode])}'s route)`:`Other references not in ${esc(SRC_NAME[state.mode])}`}</div>`;
    let lp=null;
    extras.forEach((s,j)=>{
      if(s.period!==lp){ lp=s.period; html+=`<div class="chap per">${esc(s.period)} <span>${spanTxt(span[s.period])}</span></div>`; }
      const p=PLACES[s.place];
      html+=`<div class="step extra" data-x="${j}">
        <div class="num" style="background:${COLORS.ot}">•</div>
        <div class="body"><div class="place">${esc(p[0])}<span class="yr">${esc(s.date?s.date.yr:'')}</span></div>
        <div class="refs">${chipsHTML(s)}</div>
        <div class="desc">${esc(s.title)}</div></div></div>`;
    });
  }
  $('list').innerHTML=html;
}
function markCurrentInList(scroll){
  const c=cur(); const L=$('list');
  L.querySelectorAll('.step').forEach(el=>{
    if(el.dataset.i===undefined) return;
    const i=+el.dataset.i;
    el.classList.toggle('cur', i===c);
    el.classList.toggle('past', i<c);
  });
  if(scroll){
    const el=L.querySelector(`.step[data-i="${c}"]`);
    if(el){
      const top=el.offsetTop, h=el.offsetHeight;
      if(top < L.scrollTop+28 || top+h > L.scrollTop+L.clientHeight) L.scrollTo({top: Math.max(0, top - L.clientHeight*0.3), behavior:'smooth'});
    }
  }
}
function renderCurrent(){
  const c=cur(), s=steps[c];
  if(!s){ $('current').innerHTML=''; return; }
  const p=PLACES[s.place];
  const others = s.refs.filter(r=>r.src==='ot');
  let html=`<div class="cc-top"><span class="num" style="${badgeStyle(s)}">${c+1}</span><span class="cc-place">${esc(p[0])}</span></div>
    <div class="cc-date">&#128339; ${esc(dateText(s.date))}</div>
    <div class="refs">${chipsHTML(s)}</div>
    <div class="cc-title">${esc(s.title)}</div>`+linksHTML(s);
  if(others.length) html+=`<div class="cc-other">${others.map(r=>`<div><b style="color:${COLORS.ot}">${esc(r.ref)}</b> — ${esc(r.d)}</div>`).join('')}</div>`;
  const mv=legFor(c);
  if(mv){
    const from=PLACES[mv.a][0], km=Math.round(mv.leg.km), mi=Math.round(mv.leg.km*0.621);
    const how = mv.leg.walk || mv.leg.icon ? mv.leg.roads[0]
      : mv.leg.boat ? MAP.lakeBoatText
      : mv.leg.roads.length ? mv.leg.roads.join(' → ')
      : !state.roads ? 'straight line'
      : mv.leg.km < 3 ? 'a short walk' : 'direct (no recorded road)';
    const prof=legProfile(mv.leg);
    html+=`<div class="cc-route"><b>From ${esc(from)}</b> · about ${km} km / ${mi} mi · <b>${esc(travelText(mv.leg,prof))}</b><br><span>Probable route: ${esc(how)}</span>`;
    if(prof && prof.T>=1){
      const dir = prof.end-prof.start>60 ? 'up' : prof.start-prof.end>60 ? 'down' : 'level';
      html+=`<div class="prof-head">Elevation: ${fmtM(prof.start)} → ${fmtM(prof.end)} <span>(${dir==='level'?'about level':'going '+dir}) · climb ${fmtM(prof.up)} · descent ${fmtM(prof.down)} · highest ${fmtM(prof.max)}</span></div>`+profileSVG(prof);
    } else if(mv.leg.walk) html+=`<div class="prof-head">${typeof WALK_NOTE!=='undefined' ? esc(WALK_NOTE) : 'The disciples were rowing against the wind; Jesus came to them walking on the sea and got into the boat (Mark 6:48-51). The lake surface is about 210 m below sea level.'}</div>`;
    else if(mv.leg.boat) html+=`<div class="prof-head">${esc(mv.leg.note || (typeof BOAT_NOTE!=='undefined' ? BOAT_NOTE : 'On the water — the lake surface is about 210 m below sea level.'))}</div>`;
    html+=`</div>`;
  }
  if(s.ms) html+=`<div class="cc-ms">† ${esc(s.ms)}</div>`;
  if(s.note) html+=`<div class="cc-note">${esc(s.note)}</div>`;
  if(NAMES[s.place]) html+=nameHTML(s.place);
  if(p[5]) html+=`<div class="cc-pnote">${esc(p[5])}</div>`;
  if(p[3]==='off') html+=`<div class="cc-note">${UNK.has(s.place)?'Location unknown, so it is not placed on the map.':'This place is outside the map area.'}</div>`;
  $('current').innerHTML=html;
  $('stepCount').textContent = `Step ${c+1} of ${steps.length}`;
  $('prev').disabled = c<=0; $('next').disabled = c>=steps.length-1;
  // mobile compact card: place, date, verse, one line of description
  {
    const mainR=s.refs.filter(r=>!r.par && r.src!=='ot');
    $('minfo').innerHTML=`<div class="mline1"><span class="num" style="${badgeStyle(s)}">${c+1}</span><b>${esc(p[0])}</b><span class="mdate">${esc(s.date?s.date.yr:'')} · ${c+1}/${steps.length}</span></div>`+
      `<div class="refs">${(mainR.length?mainR:s.refs).slice(0,3).map(r=>chip(r)).join('')}</div><div class="mdesc">${esc(s.title)}</div>`+linksHTML(s);
    $('mPrev').disabled=c<=0; $('mNext').disabled=c>=steps.length-1;
  }
  // map caption
  const main = s.refs.filter(r=>!r.par && r.src!=='ot');
  const capRefs = (main.length?main:s.refs).slice(0,4).map(r=>chip(r)).join('');
  $('caption').innerHTML = `<div class="capline"><b>${esc(p[0])}</b> <span class="capyr">${esc(s.date?s.date.yr:'')}</span> ${capRefs}</div><div class="capdesc">${esc(s.title)}</div>`;
  // chapter select
  if(single() && s.r) $('chapSel').value = s.r.bk+'|'+s.r.c1;
  renderTimeline();
}

/* extra pages tied to events, e.g. the 3D walk-through of Beth Yahweh (the house of the LORD) (map.json "links"); web only */
function linksHTML(s){
  if(!MAP.links || !/^https?:/.test(location.protocol)) return '';
  return MAP.links.filter(l=>l.hids.includes(s.hid)).map(l=>`<a class="walk" href="${esc(l.href)}">${esc(l.label)}</a>`).join('');
}
/* original-language names */
function nameHTML(id){
  const n=NAMES[id]; if(!n) return '';
  const [gk,he,tr,mean,src]=n;
  const G = gk ? `<span class="gk" lang="grc" title="${MAP.hebrewFirst?'Greek (Septuagint / New Testament)':'Greek (New Testament)'}">${esc(gk)}</span>` : '';
  const Hb = he ? `<span class="he" lang="he" dir="rtl" title="${src==='OT'?'Hebrew, as spelled in the Hebrew Bible':'Hebrew/Aramaic, later sources'}">${esc(he)}</span> <i>${esc(tr)}</i>` : '';
  // Old Testament maps lead with the Hebrew name; the Jesus map leads with the Greek
  let h=`<div class="cc-names">${(MAP.hebrewFirst?[Hb,G]:[G,Hb]).filter(Boolean).join(' · ')}`;
  if(mean) h+=` — ${esc(mean)}`;
  if(src==='OT') h+=` <span class="src" title="Hebrew spelling taken from the Leningrad Codex">(OT spelling)</span>`;
  return h+'</div>';
}

/* ---------------- search ---------------- */
const fold=s=>String(s||'').normalize('NFD').replace(/[̀-֑ͯ-ׇ]/g,'').toLowerCase();
function searchItems(q){
  const Q=fold(q.trim()); if(Q.length<2) return [];
  const out=[];
  // a verse reference first
  if(new RegExp('^(?:('+BOOK_RE+')\\.?\\s*)?\\d+(?:\\s*[:.]\\s*\\d+)?$','i').test(q.trim()))
    out.push({kind:'verse', label:`Go to ${q.trim()}`, sub:'verse', act:()=>gotoVerse(q)});
  const nm=id=>{ const p=PLACES[id], n=NAMES[id]; return fold(p[0]+' '+(n?n.join(' '):'')); };
  steps.forEach((s,i)=>{
    const hay=fold(s.title+' '+s.refs.map(refLabel).join(' ')+' '+(s.date?s.date.yr:''))+' '+nm(s.place);
    if(!hay.includes(Q)) return;
    const score=(nm(s.place).startsWith(Q)?0:1)+(fold(s.title).includes(Q)?0:0.5);
    out.push({kind:'step', score, label:`${i+1}. ${PLACES[s.place][0]}`, sub:`${s.refs.filter(r=>!r.par)[0]?refLabel(s.refs.filter(r=>!r.par)[0]):''} — ${s.title}`, i, act:()=>setStep(i)});
  });
  extras.forEach((s,j)=>{ const hay=fold(s.title+' '+s.refs.map(refLabel).join(' '))+' '+nm(s.place); if(!hay.includes(Q)) return;
    out.push({kind:'extra', score:2, label:`• ${PLACES[s.place][0]}`, sub:`${s.refs[0].ref} — ${s.title}`, act:()=>{ const el=$('list').querySelector(`.step[data-x="${j}"]`); if(el){ el.scrollIntoView({block:'center',behavior:'smooth'}); el.click(); } }}); });
  // events found only in other gospels / other Scripture -> open them in All Gospels
  const have=new Set(steps.map(s=>s.hid).concat(extras.map(s=>s.hid)));
  H.forEach(h=>{
    if(have.has(h.id)) return;
    const refs=[]; for(const g of GOS) TRACKS[g].forEach(x=>{ if(x[1]===h.id) refs.push(SRC_ABBR[g]+' '+x[0]); });
    OTHER.forEach(x=>{ if(x[1]===h.id) refs.push(x[0]); });
    if(!refs.length) return;
    if(!(fold(h.t+' '+refs.join(' '))+' '+nm(h.p)).includes(Q)) return;
    out.push({kind:'other', score:3, label:`↪ ${PLACES[h.p][0]}`, sub:`${refs.slice(0,3).join('; ')} — ${h.t} (opens ${MAP.allName})`,
      act:()=>{ if(!state.showOther && !refs.some(r=>GOS.some(g=>r.startsWith(SRC_ABBR[g]+' ')))){ state.showOther=true; }
        setMode('all'); const j=steps.findIndex(s=>s.hid===h.id); if(j>=0) setStep(j); }});
  });
  for(const id in PLACES){ const p=PLACES[id]; if(p[3]==='off') continue; if(!nm(id).includes(Q)) continue;
    const o=placeInfo.get(id), visits=o?o.steps.length:0;
    out.push({kind:'place', score:nm(id).startsWith(Q)?-0.5:1.5, label:`📍 ${p[0]}`, sub: visits?`${visits} stop${visits>1?'s':''} in this view`:(p[5]||'place on the map'),
      act:()=>{ if(visits) clickPlace(id); else { const [X,Y]=proj(p[1],p[2]); animateTo({cx:X,cy:Y,k:Math.max(view.k, nearJerusalem(p)?20000:1500)}); } }});
  }
  return out.sort((a,b)=>(a.kind==='verse'?-9:a.score)-(b.kind==='verse'?-9:b.score)).slice(0,40);
}
let searchSel=[];
function renderSearch(){
  const q=$('searchBox').value, box=$('searchRes');
  searchSel=searchItems(q);
  if(!q.trim()){ box.style.display='none'; return; }
  box.innerHTML = searchSel.length ? searchSel.map((r,k)=>`<div class="sr" data-k="${k}"><b>${esc(r.label)}</b><span>${esc(r.sub)}</span></div>`).join('')
    : `<div class="sr none">No matches in ${esc(SRC_NAME[state.mode])}${state.showOther?'':' (Other references are off)'}</div>`;
  box.style.display='block';
}
function pickSearch(k){ const r=searchSel[k]; if(!r) return; $('searchRes').style.display='none'; $('searchBox').blur(); if(typeof closeSheets==='function') closeSheets(); r.act(); }
function isMobile(){ return state.layout==='mobile'; }

/* ---------------- timeline ---------------- */
let tlScale=null;
function defaultTimeline(minY,maxY){
  const a=minY-0.5, b=maxY+0.5, span=b-a;
  const stepY=[1,2,5,10,20,25,50,100,200,250,500,1000].find(s=>span/s<=8)||1000;
  // calendar years: AD n sits at n, n BC at 1-n (there is no year 0)
  const cal=y=>y>=1?y:y-1, ticks=[];
  for(let c=Math.ceil(cal(a)/stepY)*stepY; c<=cal(b); c+=stepY){ if(c===0) continue; ticks.push([c>0?c:c+1, c>0?'AD '+c:(-c)+' BC']); }
  return {segs:[{a,b,f:1,name:''}], ticks};
}
function timelineScale(){
  const ys = steps.map(s=>s.date.y).concat(extras.map(s=>s.date.y));
  const maxY = Math.max(...ys), minY = Math.min(...ys);
  // a map's data.js may lay out its own periods (TIMELINE); otherwise one even scale with round-number years
  const {segs,ticks} = typeof TIMELINE==='function' ? TIMELINE(minY,maxY,state.chron) : defaultTimeline(minY,maxY);
  const tot=segs.reduce((t,s)=>t+s.f,0); let acc=0;
  segs.forEach(s=>{ s.x0=acc/tot; acc+=s.f; s.x1=acc/tot; });
  return {segs, ticks, X(y){ for(const s of segs){ if(y<=s.b) return s.x0+(s.x1-s.x0)*Math.max(0,(y-s.a)/(s.b-s.a)); } return 1; }};
}
function renderTimeline(){
  const box=$('timeline'); const svgT=$('tlsvg');
  const w=box.clientWidth-16; if(w<60 || !steps.length) return;
  tlScale=timelineScale(); const {segs,ticks}=tlScale; const X=y=>8+tlScale.X(y)*w;
  const c=cur(); const s=steps[c];
  // geometry: full timeline on desktop, a thin strip in mobile layout
  const M=isMobile(), BY=M?3:18, BH=M?7:9, CY=BY+BH/2, LY=M?24:41, VH=M?28:46;
  let o='';
  // period bands
  segs.forEach((g,i)=>{ const x0=8+g.x0*w, x1=8+g.x1*w;
    o+=`<rect x="${f1(x0)}" y="${BY}" width="${f1(x1-x0)}" height="${BH}" fill="${g.name===''?'#e5dac2':g.ot?'#e3d6ea':i%2?'#efe3c6':'#e8d9b6'}" rx="2"/>`;
    if(!M && g.name && x1-x0>60) o+=`<text x="${f1((x0+x1)/2)}" y="14" class="tlp">${g.name}</text>`; });
  // ticks
  // keep labels from overlapping: compare each label's own left and right edges (the first and last are not centred)
  let lastR=-Infinity;
  ticks.forEach(([y,t])=>{ const x=X(y), tw=t.length*(M?5.4:6.2);
    const anchor = x<24?'start':x>w-10?'end':'middle';
    const L = anchor==='start'?x:anchor==='end'?x-tw:x-tw/2;
    if(L<lastR+(M?8:12)) return; lastR=L+tw;
    o+=`<line x1="${f1(x)}" x2="${f1(x)}" y1="${BY+BH}" y2="${BY+BH+4}" stroke="#8a7454"/><text x="${f1(x)}" y="${LY}" class="tlt" style="text-anchor:${anchor}${M?';font-size:9px':''}">${t}</text>`; });
  // steps
  const col=i=>single()?COLORS[state.mode]:COLORS[(steps[i].refs.find(r=>r.main)||steps[i].refs[0]).src];
  steps.forEach((st,i)=>{ if(i===c) return; o+=`<circle cx="${f1(X(st.date.y))}" cy="${CY}" r="${M?2:2.6}" fill="${col(i)}" opacity="${i<c?0.95:0.4}"/>`; });
  extras.forEach(st=>{ o+=`<circle cx="${f1(X(st.date.y))}" cy="${CY}" r="2" fill="${COLORS.ot}" opacity=".5"/>`; });
  if(s){ const x=X(s.date.y);
    o+=`<line x1="${f1(x)}" x2="${f1(x)}" y1="${BY-3}" y2="${BY+BH+3}" stroke="#1d150e" stroke-width="2"/><circle cx="${f1(x)}" cy="${CY}" r="${M?4.5:5}" fill="${col(c)}" stroke="#1d150e" stroke-width="1.8"/>`; }
  svgT.setAttribute('viewBox',`0 0 ${w+16} ${VH}`); svgT.innerHTML=o;
  $('tlnow').innerHTML = s ? `<b>${esc(s.date.yr)}</b>${s.date.w?' · '+esc(s.date.w):''}` : '';
}
function timelineClick(e){
  if(!tlScale) return;
  const r=$('tlsvg').getBoundingClientRect(); const w=$('timeline').clientWidth-16;
  const x=(e.clientX-r.left)*((w+16)/r.width);
  let best=0, bd=Infinity;
  steps.forEach((st,i)=>{ const d=Math.abs(8+tlScale.X(st.date.y)*w - x); if(d<bd-0.01){ bd=d; best=i; } });
  setStep(best);
}

/* ---------------- controls ---------------- */
function renderControls(){
  if($('mGospel')) $('mGospel').value=state.mode;
  document.querySelectorAll('#modeSeg button').forEach(b=>{
    const m=b.dataset.mode; b.classList.toggle('on', m===state.mode);
    b.style.setProperty('--c', m==='all'?NEUTRAL:COLORS[m]);
  });
  $('optOther').checked=state.showOther; $('optPar').checked=state.showPar;
  $('optFollow').checked=state.follow; $('optSoFar').checked=state.soFar; $('optOverlay').checked=state.overlay; $('optLeg').checked=!!state.legOnly; $('optRoads').checked=state.roads; $('optShowRoads').checked=state.showRoads;
  $('ovWrap').style.display = single()?'none':'';
  $('parWrap').style.display = single()?'':'none';
  const sel=$('chapSel');
  if(single()){
    sel.style.display='';
    let o='';
    // every chapter of the track's book; a track that runs across books lists the chapters it actually visits
    if(!TRACKS[state.mode].some(e=>hasBook(e[0]))){ const bk=SRC_BOOK[state.mode]; for(let c=CHAPTERS[state.mode][0];c<=CHAPTERS[state.mode][1];c++) o+=`<option value="${bk}|${c}">${esc(bookName(bk))} ${c}</option>`; }
    else { const seen=new Set(); steps.forEach(s=>{ if(!s.r) return; const k=s.r.bk+'|'+s.r.c1; if(seen.has(k)) return; seen.add(k); o+=`<option value="${k}">${esc(bookName(s.r.bk))} ${s.r.c1}</option>`; }); }
    sel.innerHTML=o;
  } else sel.style.display='none';
  $('verseBox').placeholder = 'Go to verse, e.g. '+(single() ? MAP.verseExample : MAP.verseExampleAll);
  // legend
  $('legend').innerHTML = SRC_ORDER.map(s=>`<span class="lg"><span class="sw" style="background:${COLORS[s]}"></span>${s==='ot'?esc(MAP.otherLegend):esc(SRC_NAME[s])}</span>`).join('');
  document.querySelectorAll('.swOther').forEach(e=>e.style.background=COLORS.ot);
  // color pickers
  document.querySelectorAll('#colors input[type=color]').forEach(inp=>{ inp.value = COLORS[inp.dataset.src]; });
}
function rebuild(keepHid){
  const oldHid = keepHid && steps[cur()] ? steps[cur()].hid : null;
  buildSteps();
  if(oldHid){ const j=steps.findIndex(s=>s.hid===oldHid); if(j>=0) state.idx[state.mode]=j; }
  state.idx[state.mode] = cur();
  renderControls(); renderList(); updateVisited(); renderCurrent(); markCurrentInList(true);
  save(); requestRender();
}
function setStep(i, opts={}){
  if(!steps.length) return;
  if(!opts.fromPlay && PLAY.on) stopPlay();
  profHover=null;
  i=Math.max(0,Math.min(steps.length-1,i));
  state.idx[state.mode]=i; save();
  updateVisited(); renderCurrent(); markCurrentInList(true);
  if(state.follow && !opts.noFollow) followView(false);
  requestRender();
}
function setMode(m){
  if(m===state.mode) return;
  // carry the event across when switching (same harmony event if present)
  const hid = steps[cur()] ? steps[cur()].hid : null;
  state.mode=m; buildSteps();
  if(hid){ const j=steps.findIndex(s=>s.hid===hid); if(j>=0) state.idx[m]=j; }
  rebuild(false);
  if(state.follow) followView(false);
}

/* verse lookup */
function gotoVerse(text){
  const t=text.trim(); if(!t) return;
  const m=t.match(new RegExp('^(?:('+BOOK_RE+')\\.?\\s*)?(\\d+)(?:\\s*[:.]\\s*(\\d+))?','i'));
  if(!m){ flashBox(); return; }
  // the book: as typed, or the route's own book (a Joshua route's plain numbers are in Joshua, even when it also cites Numbers)
  const bk = m[1] ? bookAbbr(m[1]) : SRC_BOOK[single() ? state.mode : MAP.defaultMode];
  if(!bk){ flashBox(); return; }
  const p=(BOOK_IDX[bk]||0)*1e6 + (+m[2])*1000 + (m[3]?+m[3]:1);
  // which track: one that reads that book (several can), preferring the one whose passages hold the verse
  const refsOf=id=>TRACKS[id].map(e=>parseRef(e[0],SRC_BOOK[id])).filter(Boolean);
  let cands = GOS.filter(id=>refsOf(id).some(q=>q.bk===bk));
  if(!cands.length){ flashBox(); return; }
  const holds=id=>refsOf(id).some(q=>q.a<=p && p<=q.b);
  const src = cands.length<2 ? (cands[0]||state.mode) : (single()&&cands.includes(state.mode)&&holds(state.mode)) ? state.mode : (cands.find(holds) || (cands.includes(state.mode)?state.mode:cands[0]));
  if(single() && src!==state.mode) setMode(src);
  let best=-1;
  if(single()){
    best = steps.findIndex(s=>s.r && s.r.b>=p);
    if(best<0) best=steps.length-1;
  } else {
    let containing=-1, nextI=-1, nextA=Infinity;
    steps.forEach((s,i)=>s.refs.forEach(r=>{
      if(r.src!==src) return; const q=parseRef(r.ref,SRC_BOOK[r.src]); if(!q) return;
      if(q.a<=p && p<=q.b){ if(containing<0) containing=i; }
      else if(q.a>p && q.a<nextA){ nextA=q.a; nextI=i; }
    }));
    best = containing>=0 ? containing : nextI;
  }
  if(best<0){ flashBox(); return; }
  setStep(best);
}
function flashBox(){ const b=$('verseBox'); b.classList.add('bad'); setTimeout(()=>b.classList.remove('bad'),700); }

/* ---------------- map: setup ---------------- */
const svg=$('map'), geo=$('geo'), lyrRegion=$('lyrRegion'), lyrRoute=$('lyrRoute'), lyrMark=$('lyrMark'), lyrLabel=$('lyrLabel');
let W=800, Hh=600;
const view={cx:0, cy:0, k:300};
function pd(arr, close){ return 'M'+arr.map(([la,lo])=>{ const [x,y]=proj(la,lo); return x.toFixed(5)+','+y.toFixed(5); }).join('L')+(close?'Z':''); }
function buildGeo(){
  let g='<g id="raster">';
  const [x1,y1]=proj(BOUNDS.n+2,BOUNDS.w-2.5), [x2,y2]=proj(BOUNDS.s-2,BOUNDS.e+2.5);
  // background: sea-coloured under the relief pictures; land-coloured when a map has none (its GEO.sea polygons go on top)
  const pics=typeof TERRAIN!=='undefined' && TERRAIN.length;
  g+=`<rect x="${x1}" y="${y1}" width="${x2-x1}" height="${y2-y1}" fill="${pics?'#b4d1e3':'#e6dcc0'}"/>`;
  if(typeof TERRAIN!=='undefined' && TERRAIN.length){
    // small pre-shaded picture: shown instantly, and used if the GPU terrain is unavailable
    TERRAIN.forEach(([href,s,n,w,e])=>{ const [ax,ay]=proj(n,w), [bx,by]=proj(s,e);
      g+=`<image href="${href}" x="${ax}" y="${ay}" width="${bx-ax}" height="${by-ay}" preserveAspectRatio="none"/>`; });
  } else {
    (Array.isArray(GEO.sea[0][0])?GEO.sea:[GEO.sea]).forEach(a=>g+=`<path d="${pd(a,1)}" fill="#b4d1e3"/>`);   // one polygon or a list
    (GEO.desert||[]).forEach(a=>g+=`<path d="${pd(a,1)}" fill="#e8d6a5"/>`);
    (GEO.lakes||[GEO.galileeSea,GEO.deadSea]).forEach(a=>{ if(a) g+=`<path d="${pd(a,1)}" fill="#a9cbe0"/>`; });
  }
  g+='</g>';
  g+=`<g class="regions">`;
  (GEO.regions||[]).forEach(([n,c,a])=>g+=`<path d="${pd(a,1)}" fill="${c}" fill-opacity=".16" stroke="${c}" stroke-opacity=".6" stroke-width="1.4"/>`);
  g+=`</g>`;
  for(const k in (GEO.rivers||{})){ const w = k.startsWith('jordan')?2:(k==='nile'||k==='rosetta'||k==='damietta')?1.8:1.2;
    g+=`<path d="${pd(GEO.rivers[k],0)}" fill="none" stroke="#4f88b4" stroke-width="${w}" stroke-opacity=".85" stroke-linejoin="round" stroke-linecap="round"/>`; }
  if(GEO.huleh) g+=`<path d="${pd(GEO.huleh,1)}" fill="#a6c9df" stroke="#4f88b4" stroke-width="1"/>`;
  if(GEO.jTemple) g+=`<g class="jw"><path d="${pd(GEO.jTemple,1)}" fill="#e3d1a1" stroke="#8a6d3b" stroke-width="1.5"/><path d="${pd(GEO.jWalls,1)}" fill="#8a6d3b" fill-opacity=".07" stroke="#7a5b2e" stroke-width="2.5" stroke-linejoin="round"/></g>`;
  geo.innerHTML=g;
}
function clampK(k){ return Math.max(K_MIN, Math.min(K_MAX, k)); }
function clampView(){
  const [xa,ya]=proj(BOUNDS.n,BOUNDS.w), [xb,yb]=proj(BOUNDS.s,BOUNDS.e);
  view.cx=Math.max(xa,Math.min(xb,view.cx)); view.cy=Math.max(ya,Math.min(yb,view.cy));
}
function fitView(b, pad=50){
  const [x1,y1]=proj(b.n,b.w), [x2,y2]=proj(b.s,b.e);
  const k=Math.min((W-2*pad)/Math.max(1e-6,x2-x1), (Hh-2*pad)/Math.max(1e-6,y2-y1));
  return {cx:(x1+x2)/2, cy:(y1+y2)/2, k:clampK(k)};
}
/* ---- projection: flat map, or the tilted 3D view (perspective camera looking north) ---- */
const tiltOn=()=>!!(state.tilt && TGL.ok);
const tiltRad=()=>tiltOn() ? (state.tiltDeg||55)*Math.PI/180 : 0;
const camDist=()=>(Hh/view.k)*1.6;                    // camera distance, in map units
const farLimit=()=>(Hh/view.k)*3.2;                   // how far north the 3D view reaches
const zex=()=>Math.max(1.5, Math.min(3.5, 3.5-0.4*Math.log2(view.k/300)))*(state.relief||1);   // 3D height exaggeration
const elevCache=new Map();
function elevC(lat,lon){
  const key=lat.toFixed(4)+','+lon.toFixed(4); let v=elevCache.get(key);
  if(v===undefined){ v=elevAt(lat,lon); if(v===null) return 0;
    if(v<0 && !(inRiftLL(lat,lon))) v=0;           // sea surface
    if(elevCache.size>300000) elevCache.clear(); elevCache.set(key,v); }
  return v;
}
function toS(lat,lon){
  const [X,Y]=proj(lat,lon), dx=X-view.cx, dy=Y-view.cy, t=tiltRad();
  if(!t) return [dx*view.k+W/2, dy*view.k+Hh/2];
  if(dy < -farLimit()*1.02) return [-1e5,-1e5];
  const dz=elevC(lat,lon)*zex()/111320, c=Math.cos(t), s=Math.sin(t), D=camDist();
  const yp=dy*c-dz*s, zp=dy*s+dz*c, depth=D-zp; if(depth<D*.05) return [-1e5,-1e5];
  const f=view.k*D/depth; return [W/2+dx*f, Hh/2+yp*f];
}
/* screen pixel -> offset (map units) from the view centre, on the ground plane */
function planeOffset(sx,sy){
  const t=tiltRad(), a=(sy-Hh/2)/view.k, b=(sx-W/2)/view.k; if(!t) return [b,a];
  const D=camDist(), c=Math.cos(t), s=Math.sin(t), F=farLimit(), den=D*c+a*s;
  let dy = den>1e-9 ? a*D/den : -F; if(dy<-F) dy=-F;
  return [b*(D-dy*s)/D, dy];
}
function sp(id){ const p=PLACES[id]; return toS(p[1],p[2]); }
function onScreen(x,y,m=0){ return x>-m && y>-m && x<W+m && y<Hh+m; }
function resize(){
  const r=svg.getBoundingClientRect(); W=Math.max(50,r.width); Hh=Math.max(50,r.height);
  svg.setAttribute('viewBox',`0 0 ${W} ${Hh}`);
  // phones: draw the GPU terrain at 1 pixel per CSS pixel (Android screens are often 3x, far too heavy)
  const coarse=window.matchMedia && matchMedia('(pointer: coarse)').matches;
  const dpr=coarse ? 1 : Math.min(2, window.devicePixelRatio||1), cv=$('glmap');
  if(cv){ cv.width=Math.round(W*dpr); cv.height=Math.round(Hh*dpr); }
  requestRender();
}

/* ---------------- GPU terrain (WebGL2) ----------------
   Like a game engine: the file ships compact elevation numbers (DEM), and the graphics card shades
   the relief live at screen resolution every frame, so it stays sharp at any zoom. Beyond the
   resolution of the data a light fbm noise texture is added (synthetic, can be switched off). */
const TGL={ok:false};
let DEMG=null;                                   // decoded elevation grids (metres), same order as DEM

/* ---------------- elevation on the CPU (for leg profiles) ---------------- */
/* the Jordan rift and the Arabah: ground below sea level there is land, not sea */
const inRiftLL=(lat,lon)=>(lon>35.3&&lon<35.8&&lat>29.6&&lat<33.3)||(lon>35&&lon<35.8&&lat>29.6&&lat<31.5);
const smooth=(a,b,x)=>{ const t=Math.max(0,Math.min(1,(x-a)/(b-a))); return t*t*(3-2*t); };
function elevAt(lat,lon){                        // mirrors the GPU blending (bilinear instead of cubic)
  if(!DEMG) return null;
  let h=-40, any=false;
  for(let i=0;i<DEM.length;i++){
    const d=DEM[i], s=d[1], n=d[2], w=d[3], e=d[4];
    if(lat<s||lat>n||lon<w||lon>e) continue;
    const qx=(lon-w)/(e-w), qy=(n-lat)/(n-s);
    const fe = !any ? 1 : d[8]==='round' ? 1-smooth(.42,1,Math.hypot((qx-.5)*2,(qy-.5)*2)) : smooth(0,1,Math.min(qx,1-qx,qy,1-qy)/.18);
    if(fe<=0) continue;
    const Wd=d[5], Hd=d[6], g=DEMG[i];
    const x=Math.max(0,Math.min(Wd-1.001,qx*Wd-.5)), y=Math.max(0,Math.min(Hd-1.001,qy*Hd-.5));
    const x0=Math.floor(x), y0=Math.floor(y), ax=x-x0, ay=y-y0, x1=Math.min(Wd-1,x0+1), y1=Math.min(Hd-1,y0+1);
    const v=(g[y0*Wd+x0]*(1-ax)+g[y0*Wd+x1]*ax)*(1-ay)+(g[y1*Wd+x0]*(1-ax)+g[y1*Wd+x1]*ax)*ay;
    h+= (v-h)*fe; any=true;
  }
  return h;
}
/* point and partial path at a fraction (0..1) of a polyline's length */
function cumKm(pts){ const c=[0]; for(let i=1;i<pts.length;i++) c.push(c[i-1]+kmDist(pts[i-1],pts[i])); return c; }
function pointAlong(pts,f,c=cumKm(pts)){
  const T=c[c.length-1], d=f*T;
  for(let i=1;i<pts.length;i++) if(c[i]>=d){ const u=(d-c[i-1])/((c[i]-c[i-1])||1); return [pts[i-1][0]+(pts[i][0]-pts[i-1][0])*u, pts[i-1][1]+(pts[i][1]-pts[i-1][1])*u]; }
  return pts[pts.length-1];
}
function partialPts(pts,f){ const c=cumKm(pts), d=f*c[c.length-1], out=[pts[0]];
  for(let i=1;i<pts.length;i++){ if(c[i]<=d) out.push(pts[i]); else { out.push(pointAlong(pts,f,c)); break; } } return out; }
const profCache=new Map();
function legProfile(leg){
  const key=leg.pts.map(p=>p[0].toFixed(4)+','+p[1].toFixed(4)).join(';');
  if(profCache.has(key)) return profCache.get(key);
  if(!DEMG || leg.boat) return null;
  const c=cumKm(leg.pts), T=c[c.length-1]; if(T<0.3) return null;
  const n=Math.max(40, Math.min(400, Math.ceil(T/0.2)));
  const xs=[], hs=[];
  for(let i=0;i<=n;i++){ const f=i/n, p=pointAlong(leg.pts,f,c); xs.push(f*T); hs.push(elevAt(p[0],p[1])); }
  // light smoothing so climb/descent totals ignore data noise
  const sm=hs.map((h,i)=>{ let s=0,k=0; for(let j=Math.max(0,i-2);j<=Math.min(n,i+2);j++){ s+=hs[j]; k++; } return s/k; });
  let up=0, down=0; for(let i=1;i<=n;i++){ const d=sm[i]-sm[i-1]; if(d>0) up+=d; else down-=d; }
  let mx=0; for(let i=1;i<=n;i++) if(hs[i]>hs[mx]) mx=i;
  const r={xs, hs, T, up, down, min:Math.min(...hs), max:hs[mx], maxAt:xs[mx], start:hs[0], end:hs[n]};
  profCache.set(key,r); return r;
}
/* walking: 4.5 km/h plus 1 hour per 600 m of climbing; about 7 hours of walking a day. Boat: ~5 km/h */
function travelText(leg, prof){
  const hrsTxt=h=>{ const r=Math.round(h*2)/2; return `about ${r} hour${r===1?'':'s'}`; };
  if(leg.walk) return leg.landKm ? 'on foot down to the shore, then across the water' : 'on foot across the water';
  if(leg.time) return leg.time;
  if(leg.boat){
    // ships sailed on through the night; a voyage from an inland city starts with the walk to the port
    const h=(leg.km-(leg.landKm||0))/5;
    let t = h<1 ? 'under an hour by boat' : h<36 ? `${hrsTxt(h)} by boat` : `about ${Math.round(h/24)} days at sea`;
    if(leg.landKm){ const w=leg.landKm/4.5; t=(w<7.5 ? hrsTxt(w) : `about ${Math.max(1,Math.round(w/7))} day${Math.round(w/7)>1?'s':''}`)+' on foot to or from the port, and '+t; }
    return t;
  }
  const hrs=leg.km/4.5 + (prof ? prof.up/600 : 0);
  if(hrs<1) return `about ${Math.max(5,Math.round(hrs*60/5)*5)} minutes on foot`;
  if(hrs<7.5) return `${hrsTxt(hrs)} on foot`;
  const days=Math.max(1,Math.round(hrs/7)); return `about ${days} day${days>1?'s':''} on foot`;
}
const fmtM=m=>(m<0?'−':'')+Math.abs(Math.round(m)).toLocaleString()+' m';
function profileSVG(prof){
  const Wd=360, Hd=86, L=34, R=6, T=8, B=18;
  const lo=Math.min(prof.min, 0>prof.min-50 && 0<prof.max+50 ? 0 : prof.min), hi=Math.max(prof.max, lo+60);
  const X=x=>L+(x/prof.T)*(Wd-L-R), Y=h=>T+(1-(h-lo)/(hi-lo))*(Hd-T-B);
  let d=`M${f1(X(0))},${f1(Y(lo))}`; prof.xs.forEach((x,i)=>d+=`L${f1(X(x))},${f1(Y(prof.hs[i]))}`); d+=`L${f1(X(prof.T))},${f1(Y(lo))}Z`;
  let line=''; prof.xs.forEach((x,i)=>line+=(i?'L':'M')+f1(X(x))+','+f1(Y(prof.hs[i])));
  let o=`<svg class="prof" viewBox="0 0 ${Wd} ${Hd}" preserveAspectRatio="none" data-t="${prof.T}">`;
  o+=`<defs><linearGradient id="pg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#b08a5a" stop-opacity=".75"/><stop offset="1" stop-color="#d9c49a" stop-opacity=".35"/></linearGradient></defs>`;
  o+=`<path d="${d}" fill="url(#pg)"/><path d="${line}" fill="none" stroke="#6b4a24" stroke-width="1.6" vector-effect="non-scaling-stroke"/>`;
  if(lo<0 && hi>0) o+=`<line x1="${L}" x2="${Wd-R}" y1="${f1(Y(0))}" y2="${f1(Y(0))}" stroke="#3d6f93" stroke-dasharray="3 3" stroke-width="1" vector-effect="non-scaling-stroke"/><text x="${Wd-R}" y="${f1(Y(0)-2)}" class="pt" text-anchor="end" fill="#3d6f93">sea level</text>`;
  o+=`<text x="${L-3}" y="${f1(Y(hi)+8)}" class="pt" text-anchor="end">${fmtM(hi)}</text><text x="${L-3}" y="${f1(Y(lo))}" class="pt" text-anchor="end">${fmtM(lo)}</text>`;
  o+=`<text x="${L}" y="${Hd-3}" class="pt">0</text><text x="${Wd-R}" y="${Hd-3}" class="pt" text-anchor="end">${Math.round(prof.T)} km</text>`;
  o+=`<line class="phover" x1="0" x2="0" y1="${T}" y2="${Hd-B}" stroke="#1d150e" stroke-width="1" vector-effect="non-scaling-stroke" style="display:none"/>`;
  o+=`<rect x="${L}" y="0" width="${Wd-L-R}" height="${Hd}" fill="transparent" class="phit"/></svg>`;
  return o;
}
let profHover=null;                               // [lat, lon] shown on the map while hovering the profile

/* ---------------- play the journey ---------------- */
const PLAY={on:false, speed:1, move:null, timer:null};
function updatePlayBtn(){ for(const b of [$('playBtn'),$('mPlay')]){ if(b){ b.textContent=PLAY.on?'■ Stop':'▶ Play'; b.classList.toggle('on',PLAY.on); } } }
function stopPlay(){ PLAY.on=false; PLAY.move=null; clearTimeout(PLAY.timer); updatePlayBtn(); requestRender(); }
function startPlay(){ if(cur()>=steps.length-1) setStep(0,{fromPlay:true}); PLAY.on=true; updatePlayBtn(); playNext(); }
function playNext(){
  if(!PLAY.on) return;
  const i=cur()+1; if(i>=steps.length){ stopPlay(); return; }
  const L=legFor(i);
  if(L){
    let lead=0;
    if(state.follow){ const t=viewForPoints(L.leg.pts); if(t){ animateTo(t,650); lead=650; } }
    const dur=Math.min(7,Math.max(1.4,0.8+L.leg.km/25))*1000/PLAY.speed;
    PLAY.move={leg:L.leg, t0:performance.now()+lead, dur, i};
    requestAnimationFrame(tickPlay);
  } else {
    setStep(i,{fromPlay:true});
    PLAY.timer=setTimeout(playNext, 1500/PLAY.speed);
  }
}
function tickPlay(){
  if(!PLAY.on || !PLAY.move) return;
  const m=PLAY.move, u=(performance.now()-m.t0)/m.dur;
  if(u>=1){ PLAY.move=null; setStep(m.i,{fromPlay:true, noFollow:true}); PLAY.timer=setTimeout(playNext, 1200/PLAY.speed); return; }
  requestRender(); requestAnimationFrame(tickPlay);
}
/* ---- shaders: shared terrain functions, a flat renderer and a tilted 3D mesh renderer ---- */
const GLSL_DECL=`precision highp float; precision highp int;
uniform sampler2D uT; uniform vec2 uTS; uniform int uN;
uniform vec4 uB[48]; uniform vec4 uA[48]; uniform float uSt[48];
uniform vec2 uRes; uniform vec3 uView; uniform float uCos, uDPR, uExag, uDetail, uTilt, uDist, uZex, uFar;
uniform vec4 uBox;
`;
const GLSL_H=`
float tx(vec2 t){ return TEX(uT,t/uTS); }
float bic(vec4 a, vec2 t){                       // smooth cubic B-spline sample (4 bilinear taps)
  vec2 p=t-.5, i=floor(p), f=p-i, f2=f*f, f3=f2*f;
  vec2 w0=(1.-3.*f+3.*f2-f3)/6., w1=(4.-6.*f2+3.*f3)/6., w2=(1.+3.*f+3.*f2-3.*f3)/6., w3=f3/6.;
  vec2 s0=w0+w1, s1=w2+w3;
  vec2 lo=vec2(.5), hi=a.zw-.5;
  vec2 o0=clamp(i-.5+w1/s0,lo,hi)+a.xy, o1=clamp(i+1.5+w3/s1,lo,hi)+a.xy;
  return s0.y*(s0.x*tx(o0)+s1.x*tx(vec2(o1.x,o0.y))) + s1.y*(s0.x*tx(vec2(o0.x,o1.y))+s1.x*tx(o1));
}
// ll = (lat, lon). Levels go coarse -> fine; each finer level is blended on top.
// Round patches (negative step) are fully sharp around the place and fade out gradually toward their rim.
float H(vec2 ll, out float st, out float wf){
  float h=-40.; st=5000.; wf=0.; bool any=false;
  for(int i=0;i<48;i++){ if(i>=uN) break; vec4 b=uB[i];
    if(ll.x<b.x||ll.x>b.y||ll.y<b.z||ll.y>b.w) continue;
    vec4 a=uA[i]; vec2 q=vec2((ll.y-b.z)/(b.w-b.z), (b.y-ll.x)/(b.y-b.x));
    float sp=uSt[i], as=abs(sp), fe;
    if(!any) fe=1.;
    else if(sp<0.) fe=1.-smoothstep(.42,1.,length((q-.5)*2.));
    else fe=smoothstep(0.,1., min(min(q.x,1.-q.x),min(q.y,1.-q.y))/.18);
    if(fe<=0.) continue;
    h=mix(h, bic(a,q*a.zw), fe);
    wf=mix(wf, as<100.?1.:0., fe);                 // how much of this pixel comes from fine (<100 m) data
    if(fe>.01) st=min(st,as);
    any=true; }
  return h;
}
bool inRift(vec2 ll){ return (ll.y>35.3&&ll.y<35.8&&ll.x>29.6&&ll.x<33.3)||(ll.y>35.&&ll.y<35.8&&ll.x>29.6&&ll.x<31.5); }
`;
const GLSL_SHADE=`
float hs(vec2 p){ uvec2 q=uvec2(ivec2(p)+ivec2(1<<20)); q=q*uvec2(1597334673u,3812015801u); uint n=(q.x^q.y)*1597334673u; return float(n>>8)*(1./16777216.); }
float vn(vec2 p){ vec2 i=floor(p), f=fract(p), u=f*f*(3.-2.*f);
  return mix(mix(hs(i),hs(i+vec2(1,0)),u.x), mix(hs(i+vec2(0,1)),hs(i+1.),u.x), u.y); }
float fbm(vec2 p){ float s=0., a=.5; for(int i=0;i<4;i++){ s+=a*vn(p); p=p*2.03+vec2(17.1,31.7); a*=.5; } return s; }
vec3 hyps(float h, vec2 ll){
  vec3 c;
  if(h<-200.) c=mix(vec3(.745,.816,.596),vec3(.796,.847,.627),clamp((h+450.)/250.,0.,1.));
  else if(h<0.) c=mix(vec3(.796,.847,.627),vec3(.831,.867,.659),(h+200.)/200.);
  else if(h<150.) c=mix(vec3(.831,.867,.659),vec3(.886,.886,.706),h/150.);
  else if(h<400.) c=mix(vec3(.886,.886,.706),vec3(.918,.878,.729),(h-150.)/250.);
  else if(h<700.) c=mix(vec3(.918,.878,.729),vec3(.890,.816,.647),(h-400.)/300.);
  else if(h<1000.) c=mix(vec3(.890,.816,.647),vec3(.835,.745,.584),(h-700.)/300.);
  else if(h<1500.) c=mix(vec3(.835,.745,.584),vec3(.749,.655,.510),(h-1000.)/500.);
  else if(h<2200.) c=mix(vec3(.749,.655,.510),vec3(.871,.847,.804),(h-1500.)/700.);
  else c=mix(vec3(.871,.847,.804),vec3(.965),clamp((h-2200.)/600.,0.,1.));
  float a=max(clamp((31.45-ll.x)/.5,0.,1.), clamp((ll.y-36.05)/.35,0.,1.));
  if(ll.x>31.3&&ll.x<31.95&&ll.y>35.27&&ll.y<35.45) a=max(a,.65);
  if(ll.y<34.25&&ll.x<31.3) a=1.;
  bool green=(ll.x>30.&&ll.x<31.65&&ll.y>30.15&&ll.y<32.&&h<40.)||(ll.x<=30.&&abs(ll.y-(31.05+(ll.x-28.6)*.13))<.12&&h<120.);
  if(green) a=0.; if(h>1300.) a*=.3;
  c=mix(c,vec3(.925,.851,.667),a*.8);
  if(green) c*=vec3(.93,.98,.85);
  return c;
}
vec4 shade(vec2 ll, float e){                      // e = one pixel, in degrees of latitude
  float mpp=e*111320.;
  float st, s1, s2, wf, w1, w2;
  float h0=H(ll,st,wf), hx=H(ll+vec2(0.,e/uCos),s1,w1), hy=H(ll+vec2(e,0.),s2,w2);
  bool lake=(ll.x>32.69&&ll.x<32.93&&ll.y>35.49&&ll.y<35.68&&h0< -205.)||(ll.x>30.9&&ll.x<31.8&&ll.y>35.33&&ll.y<35.62&&h0< -394.);
  if((h0<=.5&&!inRift(ll))||lake) return vec4(lake?vec3(.651,.788,.875):vec3(.706,.82,.89),1.);
  vec2 g=vec2(hx-h0,hy-h0)/mpp;
  // synthetic micro-relief, only past the resolution of the fine (stop) data, never over coarse areas
  float nf=uDetail*clamp(log2(st/(mpp*2.))*.7,0.,1.)*wf;
  if(nf>0.){
    float L=st*.6; vec2 m=vec2(ll.y*111320.*uCos, ll.x*111320.);
    float amp=min(st*.12,6.)*clamp(length(g)*5.,.25,1.)*nf;
    float n0=fbm(m/L); g+=amp*vec2(fbm((m+vec2(mpp,0.))/L)-n0, fbm((m+vec2(0.,mpp))/L)-n0)/mpp;
  }
  vec3 n=normalize(vec3(-g*uExag,1.));
  vec3 L1=normalize(vec3(-1.,1.,1.4)), L2=normalize(vec3(-1.,-.2,2.2));
  float s=.7*dot(n,L1)/L1.z+.3*dot(n,L2)/L2.z;     // 1.0 on flat ground
  float m=clamp(.22+.78*s,.28,1.38)*(1.-.22*(1.-n.z));
  return vec4(hyps(h0,ll)*m,1.);
}
`;
const VS_FLAT=`#version 300 es
in vec2 p; void main(){ gl_Position=vec4(p,0.,1.); }`;
const FS_FLAT=`#version 300 es
#define TEX(s,c) texture(s,c).r
${GLSL_DECL}${GLSL_H}${GLSL_SHADE}
out vec4 oc;
void main(){
  vec2 fc=vec2(gl_FragCoord.x, uRes.y*uDPR-gl_FragCoord.y)/uDPR;
  vec2 wv=(fc-uRes*.5)/uView.z+uView.xy;
  oc=shade(vec2(${GLAT0}-wv.y, wv.x/uCos+${GLON0}), 1./(uView.z*uDPR));
}`;
// 3D: a grid draped over the terrain, seen by a perspective camera tilted toward the north
const VS_MESH=`#version 300 es
#define TEX(s,c) textureLod(s,c,0.).r
${GLSL_DECL}${GLSL_H}
in vec2 g; out vec2 vll; out float vfar;
void main(){
  vec2 w=mix(uBox.xy,uBox.zw,g);
  vec2 ll=vec2(${GLAT0}-w.y, w.x/uCos+${GLON0});
  float st, wf, h=H(ll,st,wf);
  if(h<0.&&!inRift(ll)) h=0.;
  float dz=h*uZex/111320., dx=w.x-uView.x, dy=w.y-uView.y, c=cos(uTilt), s=sin(uTilt);
  float yp=dy*c-dz*s, zp=dy*s+dz*c, depth=max(uDist-zp, uDist*.02), wq=depth/uDist;
  gl_Position=vec4(dx*uView.z/(uRes.x*.5), -yp*uView.z/(uRes.y*.5), wq*(wq/4.5-1.), wq);
  vll=ll; vfar=clamp(-dy/uFar,0.,1.);
}`;
const FS_MESH=`#version 300 es
#define TEX(s,c) texture(s,c).r
${GLSL_DECL}${GLSL_H}${GLSL_SHADE}
in vec2 vll; in float vfar; out vec4 oc;
void main(){
  vec2 d=fwidth(vll); float e=max(max(d.x, d.y*uCos), 1e-7);
  vec4 c=shade(vll,e);
  oc=vec4(mix(c.rgb, vec3(.80,.86,.90), smoothstep(.55,1.,vfar)*.75),1.);   // haze toward the horizon
}`;
const MESH_N=220;
async function decodeDEM(rec){
  const [, , , , , Wd, Hd, b64]=rec;
  const bin=Uint8Array.from(atob(b64), c=>c.charCodeAt(0));
  const raw=new Uint8Array(await new Response(new Blob([bin]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer());
  const h=new Int32Array(Wd*Hd); let p=0;
  for(let y=0;y<Hd;y++) for(let x=0;x<Wd;x++){
    let z=0, sh=0, b; do{ b=raw[p++]; z+=(b&127)*Math.pow(2,sh); sh+=7; }while(b&128);
    const r=(z%2) ? -(z+1)/2 : z/2, i=y*Wd+x; let pred;
    if(!x&&!y) pred=0; else if(!y) pred=h[i-1]; else if(!x) pred=h[i-Wd];
    else { const a=h[i-1], bb=h[i-Wd], c=h[i-Wd-1], mx=Math.max(a,bb), mn=Math.min(a,bb); pred = c>=mx ? mn : c<=mn ? mx : a+bb-c; }
    h[i]=pred+r;
  }
  return h;
}
async function initTerrainGL(){
  try{
    if(typeof DEM==='undefined'){ terrainStatus('Simple terrain picture (no elevation data).'); return; }
    if(!window.DecompressionStream){ terrainStatus('Simple terrain picture — this browser is too old to unpack the elevation data.'); return; }
    // decode the elevation data once; it feeds the GPU terrain, the 3D overlays and the leg height profiles
    DEMG=await Promise.all(DEM.map(decodeDEM));
    profCache.clear(); elevCache.clear(); renderCurrent();
    if(state.lite){ useFallback('Simple terrain is switched on.'); return; }
    const cv=$('glmap'); const gl=cv.getContext('webgl2',{antialias:false, preserveDrawingBuffer:false, depth:true, powerPreference:'default', failIfMajorPerformanceCaveat:false});
    if(!gl){ useFallback('This phone/browser has no WebGL2 graphics.'); return; }
    const sh=(t,src)=>{ const s=gl.createShader(t); gl.shaderSource(s,src); gl.compileShader(s); if(!gl.getShaderParameter(s,gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); return s; };
    const prog=(vs,fs)=>{ const pr=gl.createProgram(); gl.attachShader(pr,sh(gl.VERTEX_SHADER,vs)); gl.attachShader(pr,sh(gl.FRAGMENT_SHADER,fs)); gl.linkProgram(pr);
      if(!gl.getProgramParameter(pr,gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(pr)); return pr; };
    // pack all elevation patches into one texture atlas (shelf packing, 2px padding)
    const grids=DEMG;
    const AW=2048, pad=2; let x=0, y=0, rowH=0; const pos=[];
    const order=DEM.map((d,i)=>i).sort((a,b)=>DEM[b][6]-DEM[a][6]);
    for(const i of order){ const w=DEM[i][5]+pad*2, hh=DEM[i][6]+pad*2; if(x+w>AW){ x=0; y+=rowH; rowH=0; } pos[i]=[x+pad,y+pad]; x+=w; rowH=Math.max(rowH,hh); }
    const AH=y+rowH;
    if(AH>gl.getParameter(gl.MAX_TEXTURE_SIZE)) throw new Error('atlas too tall');
    const data=new Float32Array(AW*AH);
    DEM.forEach((d,i)=>{ const [px,py]=pos[i], Wd=d[5], Hd=d[6], g=grids[i];
      for(let yy=-pad;yy<Hd+pad;yy++){ const sy=Math.min(Hd-1,Math.max(0,yy)); for(let xx=-pad;xx<Wd+pad;xx++){ const sx=Math.min(Wd-1,Math.max(0,xx)); data[(py+yy)*AW+px+xx]=g[sy*Wd+sx]; } } });
    const tex=gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D,tex);
    gl.texImage2D(gl.TEXTURE_2D,0,gl.R16F,AW,AH,0,gl.RED,gl.FLOAT,data);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
    const B=[], A=[], S=[];
    DEM.forEach((d,i)=>{ B.push(d[1],d[2],d[3],d[4]); A.push(pos[i][0],pos[i][1],d[5],d[6]); S.push((d[2]-d[1])/d[6]*111320*(d[8]==='round'?-1:1)); });
    const setup=pr=>{ gl.useProgram(pr); const U=n=>gl.getUniformLocation(pr,n);
      gl.uniform4fv(U('uB'),B); gl.uniform4fv(U('uA'),A); gl.uniform1fv(U('uSt'),S); gl.uniform1i(U('uN'),DEM.length);
      gl.uniform2f(U('uTS'),AW,AH); gl.uniform1i(U('uT'),0); gl.uniform1f(U('uCos'),COSL);
      const u={}; ['uRes','uView','uDPR','uExag','uDetail','uTilt','uDist','uZex','uFar','uBox'].forEach(n=>u[n]=U(n)); return {pr,u}; };
    // flat renderer: one full-screen triangle
    const flat=setup(prog(VS_FLAT,FS_FLAT));
    flat.vao=gl.createVertexArray(); gl.bindVertexArray(flat.vao);
    gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);
    let loc=gl.getAttribLocation(flat.pr,'p'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc,2,gl.FLOAT,false,0,0);
    // 3D renderer: a grid draped over the terrain
    const mesh=setup(prog(VS_MESH,FS_MESH));
    mesh.vao=gl.createVertexArray(); gl.bindVertexArray(mesh.vao);
    const N=MESH_N, gv=new Float32Array((N+1)*(N+1)*2), gi=new Uint32Array(N*N*6);
    for(let j=0,k=0;j<=N;j++) for(let i=0;i<=N;i++){ gv[k++]=i/N; gv[k++]=j/N; }
    for(let j=0,k=0;j<N;j++) for(let i=0;i<N;i++){ const a=j*(N+1)+i, b=a+1, c=a+N+1, d=c+1; gi.set([a,c,b,b,c,d],k); k+=6; }
    gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER,gv,gl.STATIC_DRAW);
    loc=gl.getAttribLocation(mesh.pr,'g'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc,2,gl.FLOAT,false,0,0);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,gi,gl.STATIC_DRAW);
    mesh.count=gi.length;
    gl.bindVertexArray(null);
    Object.assign(TGL,{gl,flat,mesh,ok:true});
    cv.addEventListener('webglcontextlost',e=>{ e.preventDefault(); useFallback('The graphics chip stopped responding (context lost).'); });
    resize();
    // test frame: make sure this phone's graphics really draw the terrain, and fast enough
    const t0=performance.now(); drawTerrainGL();
    const px=new Uint8Array(4); gl.readPixels(Math.floor(cv.width/2),Math.floor(cv.height/2),1,1,gl.RGBA,gl.UNSIGNED_BYTE,px);
    const ms=performance.now()-t0, err=gl.getError();
    if(err) { useFallback('Graphics error '+err+' while drawing the terrain.'); return; }
    if(px[3]===0){ useFallback('The graphics chip produced an empty image.'); return; }
    if(ms>600){ useFallback(`Live terrain is too slow on this device (${Math.round(ms)} ms per frame).`); return; }
    $('raster').style.display='none';
    $('z3d').style.display='';
    const phone=window.matchMedia && matchMedia('(pointer: coarse)').matches;
    terrainStatus(`Live terrain drawn by the graphics chip (WebGL2${phone?', phone resolution':''}, ${Math.round(ms)} ms per frame).`);
    requestRender();
  }catch(err){ console.warn('GPU terrain unavailable:', err); useFallback('Graphics problem: '+String(err.message||err).slice(0,160)); }
}
function terrainStatus(t){ const el=$('terrainStatus'); if(el) el.textContent='Terrain: '+t; }
/* fallback: no live GPU terrain. Draw a shaded relief picture once on the CPU from the same elevation data. */
function useFallback(reason){
  TGL.ok=false; state.tilt=false; $('z3d').style.display='none'; $('raster').style.display='';
  const cv=$('glmap'); if(cv){ cv.style.display='none'; }
  terrainStatus('Simple shaded picture — '+reason);
  if(TGL.cpuDone || !DEMG) { requestRender(); return; }
  TGL.cpuDone=true;
  setTimeout(()=>{
    try{
      const pics=(MAP.relief||[{box:HOME,step:0.004}]).map(r=>cpuRelief(r.box,r.step));
      let g=''; pics.forEach(p=>{ const [ax,ay]=proj(p.n,p.w), [bx,by]=proj(p.s,p.e);
        g+=`<image href="${p.href}" x="${ax}" y="${ay}" width="${bx-ax}" height="${by-ay}" preserveAspectRatio="none"/>`; });
      $('raster').insertAdjacentHTML('beforeend',g); requestRender();
    }catch(e){ console.warn(e); }
  },50);
  requestRender();
}
const HYPS=[[-450,.745,.816,.596],[-200,.796,.847,.627],[0,.831,.867,.659],[150,.886,.886,.706],[400,.918,.878,.729],[700,.890,.816,.647],[1000,.835,.745,.584],[1500,.749,.655,.510],[2200,.871,.847,.804],[2800,.965,.965,.965]];
function cpuRelief(b,step){
  const dlo=step/COSL, Wd=Math.round((b.e-b.w)/dlo), Hd=Math.round((b.n-b.s)/step);
  const h=new Float32Array(Wd*Hd);
  for(let y=0;y<Hd;y++){ const lat=b.n-(y+.5)*step; for(let x=0;x<Wd;x++) h[y*Wd+x]=elevAt(lat,b.w+(x+.5)*dlo); }
  const c=document.createElement('canvas'); c.width=Wd; c.height=Hd; const ctx=c.getContext('2d'), img=ctx.createImageData(Wd,Hd), D=img.data;
  const mStep=step*111320, ex=2.5;
  for(let y=0;y<Hd;y++){ const lat=b.n-(y+.5)*step;
    for(let x=0;x<Wd;x++){ const lon=b.w+(x+.5)*dlo, i=y*Wd+x, v=h[i]; let r,g,bl;
      const rift=inRiftLL(lat,lon);
      const lake=(lat>32.69&&lat<32.93&&lon>35.49&&lon<35.68&&v<-205)||(lat>30.9&&lat<31.8&&lon>35.33&&lon<35.62&&v<-394);
      if((v<=.5&&!rift)||lake){ [r,g,bl]=lake?[.651,.788,.875]:[.706,.82,.89]; }
      else {
        const hx=h[y*Wd+Math.min(Wd-1,x+1)]-h[y*Wd+Math.max(0,x-1)], hy=h[Math.max(0,y-1)*Wd+x]-h[Math.min(Hd-1,y+1)*Wd+x];
        const gx=hx/(2*mStep)*ex, gy=hy/(2*mStep)*ex, nl=Math.hypot(gx,gy,1), nx=-gx/nl, ny=-gy/nl, nz=1/nl;
        const L1=[-1,1,1.4], l1=Math.hypot(...L1), s=(nx*L1[0]+ny*L1[1]+nz*L1[2])/l1/(L1[2]/l1);
        const m=Math.max(.28,Math.min(1.38,.22+.78*s))*(1-.22*(1-nz));
        let k=0; while(k<HYPS.length-2 && v>HYPS[k+1][0]) k++;
        const A=HYPS[k], B=HYPS[k+1], f=Math.max(0,Math.min(1,(v-A[0])/(B[0]-A[0])));
        r=A[1]+(B[1]-A[1])*f; g=A[2]+(B[2]-A[2])*f; bl=A[3]+(B[3]-A[3])*f;
        let a=Math.max(Math.max(0,Math.min(1,(31.45-lat)/.5)), Math.max(0,Math.min(1,(lon-36.05)/.35)));
        if(lat>31.3&&lat<31.95&&lon>35.27&&lon<35.45) a=Math.max(a,.65); if(v>1300) a*=.3;
        r+=(.925-r)*a*.8; g+=(.851-g)*a*.8; bl+=(.667-bl)*a*.8;
        r*=m; g*=m; bl*=m;
      }
      const o=i*4; D[o]=Math.min(255,r*255); D[o+1]=Math.min(255,g*255); D[o+2]=Math.min(255,bl*255); D[o+3]=255;
    }}
  ctx.putImageData(img,0,0);
  return {href:c.toDataURL('image/jpeg',.85), ...b};
}
function drawTerrainGL(){
  if(!TGL.ok) return;
  const {gl}=TGL, cv=gl.canvas, dpr=cv.width/W, T=tiltOn();
  const P=T?TGL.mesh:TGL.flat, u=P.u;
  gl.viewport(0,0,cv.width,cv.height);
  gl.useProgram(P.pr); gl.bindVertexArray(P.vao);
  gl.uniform2f(u.uRes,W,Hh); gl.uniform3f(u.uView,view.cx,view.cy,view.k); gl.uniform1f(u.uDPR,dpr);
  gl.uniform1f(u.uDetail,state.texture===false?0:1);
  if(!T){
    const ex=Math.max(2.0, Math.min(3.2, 3.0-0.35*Math.log2(view.k/300))) * (state.relief||1);
    gl.uniform1f(u.uExag,ex); gl.disable(gl.DEPTH_TEST);
    gl.drawArrays(gl.TRIANGLES,0,3);
  } else {
    // ground area seen by the camera (screen corners projected onto the ground), with margins
    const offs=[[0,0],[W,0],[0,Hh],[W,Hh],[W/2,0]].map(([x,y])=>planeOffset(x,y));
    let x0=Math.min(...offs.map(o=>o[0])), x1=Math.max(...offs.map(o=>o[0])), y0=Math.min(...offs.map(o=>o[1])), y1=Math.max(...offs.map(o=>o[1]));
    const sx=(x1-x0)*.06, sy=(y1-y0); x0-=sx; x1+=sx; y1+=sy*.35;
    gl.uniform4f(u.uBox,view.cx+x0,view.cy+y0,view.cx+x1,view.cy+y1);
    gl.uniform1f(u.uTilt,tiltRad()); gl.uniform1f(u.uDist,camDist()); gl.uniform1f(u.uZex,zex()); gl.uniform1f(u.uFar,farLimit());
    gl.uniform1f(u.uExag,1.6*(state.relief||1));
    gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL);
    gl.clearColor(.80,.86,.90,1); gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
    gl.drawElements(gl.TRIANGLES,TGL.mesh.count,gl.UNSIGNED_INT,0);
  }
  gl.bindVertexArray(null);
}

/* animation */
let anim=null, dirty=false;
function animateTo(t, dur=750){ anim={s:{...view}, t, t0:performance.now(), dur}; requestRender(); }
function requestRender(){ if(!dirty){ dirty=true; requestAnimationFrame(frame); } }
function frame(now){
  dirty=false;
  if(anim){
    let u=Math.min(1,(now-anim.t0)/anim.dur); const e=u<.5?2*u*u:1-Math.pow(-2*u+2,2)/2;
    view.cx=anim.s.cx+(anim.t.cx-anim.s.cx)*e; view.cy=anim.s.cy+(anim.t.cy-anim.s.cy)*e;
    view.k=Math.exp(Math.log(anim.s.k)+(Math.log(anim.t.k)-Math.log(anim.s.k))*e);
    if(u<1) requestRender(); else anim=null;
  }
  drawTerrainGL();
  draw();
}

/* ---------------- ancient road network & routing ---------------- */
const BOAT_SET=new Set(typeof BOAT_ARRIVALS!=='undefined'?BOAT_ARRIVALS:[]), LAKE_SET=new Set(typeof LAKESIDE!=='undefined'?LAKESIDE:[]);
const BOAT_WAKE='#cfe8f7';                      // light-blue edge marks boat crossings
const NET={ll:new Map(), adj:new Map()};
function kmDist(a,b){ const R=6371, r=Math.PI/180, dLa=(b[0]-a[0])*r, dLo=(b[1]-a[1])*r;
  const x=Math.sin(dLa/2)**2+Math.cos(a[0]*r)*Math.cos(b[0]*r)*Math.sin(dLo/2)**2; return 2*R*Math.asin(Math.min(1,Math.sqrt(x))); }
const tokKey=t=>typeof t==='string' ? t : t[0].toFixed(4)+','+t[1].toFixed(4);
const tokLL=t=>{ if(typeof t==='string'){ const p=PLACES[t]; return [p[1],p[2]]; } return t; };
(function buildNetwork(){
  const link=(a,b,w,road)=>{ for(const k of [a,b]) if(!NET.adj.has(k)) NET.adj.set(k,[]); NET.adj.get(a).push({to:b,w,road}); NET.adj.get(b).push({to:a,w,road}); };
  ROADS.forEach((r,ri)=>r.pts.forEach((t,i)=>{
    if(typeof t==='string' && !PLACES[t]){ console.warn('Road uses unknown place',r.name,t); return; }
    NET.ll.set(tokKey(t),tokLL(t));
    if(i){ const a=tokKey(r.pts[i-1]), b=tokKey(t); link(a,b,kmDist(NET.ll.get(a),NET.ll.get(b))*(r.kind==='track'?1.2:1),ri); }
  }));
  // places not on a road get a short local path to the two nearest road points
  const netKeys=[...NET.ll.keys()];
  for(const id in PLACES){ const p=PLACES[id]; if(p[3]==='off' || NET.ll.has(id)) continue;
    const ll=[p[1],p[2]]; NET.ll.set(id,ll);
    netKeys.map(k=>[k,kmDist(ll,NET.ll.get(k))]).sort((x,y)=>x[1]-y[1]).slice(0,2).forEach(([k,d])=>link(id,k,d*1.3,-1));
  }
})();
function shortest(a,b){
  const dist=new Map([[a,0]]), prev=new Map(), done=new Set(), open=[a];
  while(open.length){
    let bi=0; for(let i=1;i<open.length;i++) if(dist.get(open[i])<dist.get(open[bi])) bi=i;
    const u=open.splice(bi,1)[0]; if(done.has(u)) continue; done.add(u); if(u===b) break;
    for(const e of NET.adj.get(u)||[]){ const nd=dist.get(u)+e.w; if(nd<(dist.has(e.to)?dist.get(e.to):Infinity)){ dist.set(e.to,nd); prev.set(e.to,{from:u,road:e.road}); open.push(e.to); } }
  }
  if(!done.has(b)) return null;
  const keys=[b], roads=[]; let k=b;
  while(k!==a){ const p=prev.get(k); roads.unshift(p.road); keys.unshift(p.from); k=p.from; }
  return {keys, roads};
}
const legCache=new Map();
// from a boat out on the water (the disciples' boat, Mark 6:47) the next move is in it: "at once the boat was at the land" (John 6:21)
function isBoatLeg(a,b,hid){ return LAKE_SET.has(a)&&LAKE_SET.has(b)&&(BOAT_SET.has(hid)||a==='sea'||b==='sea'||a==='kursi'||b==='kursi'||a==='boatmeet'); }
function polyKm(pts){ let t=0; for(let i=1;i<pts.length;i++) t+=kmDist(pts[i-1],pts[i]); return t; }
/* a leg as lines to draw: a voyage from an inland place walks to the port, sails, and walks up from the port */
function legParts(leg, pts=leg.pts){   // pts: the leg's points, or the first part of them (while it is being walked)
  if(!leg.sea) return [{pts, boat:!!leg.boat}];
  const [i,j]=leg.sea;
  return [{pts:pts.slice(0,i+1), boat:false}, {pts:pts.slice(i,j+1), boat:true}, {pts:pts.slice(j), boat:false}].filter(P=>P.pts.length>1);
}
/* path for one leg: along the roads (best guess), by boat, or straight */
function getLeg(a,b,boat){
  const pa=PLACES[a], pb=PLACES[b], A=[pa[1],pa[2]], B=[pb[1],pb[2]];
  if(boat){
    // sea lanes traced around the land (tools/route-fit.html); otherwise straight across the water
    // ({p, a, b}: an inland place; the points before index a and after index b are the way overland to and from the port)
    // SEA_ROUTES_FIXED: drawn by hand (e.g. the Red Sea crossing, shore to shore), ahead of the traced lanes
    const lane=k=>(typeof SEA_ROUTES_FIXED!=='undefined' && SEA_ROUTES_FIXED[k]) || (typeof SEA_ROUTES!=='undefined' && SEA_ROUTES[k]);
    let pts=[A,B], sea=null;
    const fw=lane(a+'>'+b), bw=!fw && lane(b+'>'+a);
    if(fw){ pts=[A,...(fw.p||fw),B]; if(fw.p) sea=[fw.a,fw.b]; }
    else if(bw){ pts=[A,...(bw.p||bw).slice().reverse(),B]; if(bw.p) sea=[pts.length-1-bw.b, pts.length-1-bw.a]; }
    const leg={pts, roads:[MAP.lakeBoatText], boat:true, km:polyKm(pts)};
    if(sea && (sea[0]>0 || sea[1]<pts.length-1)){ leg.sea=sea; leg.landKm=polyKm(pts.slice(0,sea[0]+1))+polyKm(pts.slice(sea[1])); }
    return leg;
  }
  if(!state.roads) return {pts:[A,B], roads:[], straight:true, km:kmDist(A,B)};
  const key=a+'>'+b; if(legCache.has(key)) return legCache.get(key);
  const d=kmDist(A,B); let res=null;
  if(d>=0.9){
    const r=shortest(a,b);
    if(r){ const pts=r.keys.map(k=>NET.ll.get(k)), km=polyKm(pts);
      // reject silly detours for short hops
      if(!(d<20 && km>(d<3?2.0:3)*d)){ const names=[]; r.roads.forEach(ri=>{ if(ri>=0 && ROADS[ri].kind!=='street' && names[names.length-1]!==ROADS[ri].name) names.push(ROADS[ri].name); }); res={pts, roads:names, km}; } }
  }
  if(!res) res={pts:[A,B], roads:[], straight:true, km:d};
  legCache.set(key,res); return res;
}
/* the move made at step i (null if the traveler stays in the same place) */
function legFor(i){
  const s=steps[i]; if(!s || PLACES[s.place][3]==='off') return null;
  // an appearance or vision (H entry appear:1, e.g. the risen Jesus to Paul, or Revelation): no journey is drawn into it
  // start:1, a traveler setting out from a new place (e.g. Ezra from Babylon): no journey is drawn into it either
  // aside:1, an event elsewhere that nobody on the map travels to (e.g. the archive search at Ecbatana): no journey into or out of it
  const H_=id=>HIDX[id]||{};
  if(H_(s.hid).appear || H_(s.hid).start || H_(s.hid).aside) return null;
  // "All together" on a map of several people: the move is from that person's own last stop, not from whoever came before
  const who=t=>t.refs.filter(r=>r.main).map(r=>r.src), me=PERSON && !single() ? who(s) : [];
  let a=null; for(let j=i-1;j>=0;j--){ const pl=steps[j].place; if(PLACES[pl][3]==='off' || H_(steps[j].hid).aside) continue;
    if(me.length && !who(steps[j]).some(x=>me.includes(x))) continue;
    a=pl; break; }
  if(!a || a===s.place) return null;
  if(typeof SEA_LEGS!=='undefined' && SEA_LEGS[s.hid] && LAKE_SET.has(a) && LAKE_SET.has(s.place)){
    // a special passage over the water (e.g. Jonah in the great fish): its own words, icon, note and time
    const o=SEA_LEGS[s.hid], base=getLeg(a,s.place,true);
    return {a, b:s.place, leg:{...base, boat:true, roads:[o.how], icon:o.icon, note:o.note, time:o.time}};
  }
  if(typeof WATER_WALK!=='undefined' && WATER_WALK[s.hid] && LAKE_SET.has(a) && LAKE_SET.has(s.place)){
    // he walks on the water (not in the boat): straight across the lake, marked as a walk
    const base=getLeg(a,s.place,true);
    return {a, b:s.place, leg:{...base, boat:true, walk:true, roads:[WATER_WALK[s.hid]]}};
  }
  let leg=getLeg(a,s.place,isBoatLeg(a,s.place,s.hid));
  // two ports with no road between them: the way was by sea
  if(leg.straight && state.roads && leg.km>20 && LAKE_SET.has(a) && LAKE_SET.has(s.place)) leg=getLeg(a,s.place,true);
  return {a, b:s.place, leg};
}
/* the last move that brought him to the current place (even if he has stayed there since) */
function lastLegInto(i){
  const s=steps[i]; if(!s || PLACES[s.place][3]==='off') return null;
  let j=i; while(j>0 && steps[j-1].place===s.place) j--;
  return legFor(j);
}
/* in 3D, long straight pieces are split (~1 km) so lines follow the ground instead of cutting through hills */
const denseCache=new WeakMap();
function densify(pts){
  let d=denseCache.get(pts); if(d) return d; d=[pts[0]];
  for(let i=1;i<pts.length;i++){ const a=pts[i-1], b=pts[i], n=Math.min(400,Math.ceil(kmDist(a,b)/1.0));
    for(let k=1;k<=n;k++) d.push([a[0]+(b[0]-a[0])*k/n, a[1]+(b[1]-a[1])*k/n]); }
  denseCache.set(pts,d); return d;
}
function polyScreen(pts){ if(tiltOn()) pts=densify(pts); return pts.map(p=>toS(p[0],p[1])); }
function drawGeoTilt(){
  const P=(arr,close)=>{ const s=polyScreen(arr); return s.some(([x,y])=>x>-1e4) ? 'M'+s.filter(([x])=>x>-1e4).map(p=>f1(p[0])+','+f1(p[1])).join('L')+(close?'Z':'') : ''; };
  let g='';
  (GEO.regions||[]).forEach(([n,c,a])=>{ const d=P(a,1); if(d) g+=`<path d="${d}" fill="${c}" fill-opacity=".16" stroke="${c}" stroke-opacity=".6" stroke-width="1.4"/>`; });
  for(const k in (GEO.rivers||{})){ const d=P(GEO.rivers[k],0); if(d) g+=`<path d="${d}" fill="none" stroke="#4f88b4" stroke-width="${k.startsWith('jordan')?2:1.3}" stroke-opacity=".85" stroke-linejoin="round"/>`; }
  const hu=GEO.huleh&&P(GEO.huleh,1); if(hu) g+=`<path d="${hu}" fill="#a6c9df" stroke="#4f88b4"/>`;
  if(view.k>2200 && GEO.jTemple){ const t=P(GEO.jTemple,1), w=P(GEO.jWalls,1);
    if(t) g+=`<path d="${t}" fill="#e3d1a1" stroke="#8a6d3b" stroke-width="1.5"/>`; if(w) g+=`<path d="${w}" fill="#8a6d3b" fill-opacity=".07" stroke="#7a5b2e" stroke-width="2.5"/>`; }
  return g;
}
// points beyond the 3D horizon come back as far-off sentinels: the line is broken there
function pathD(arr){ if(arr.length<2) return ''; let d='', pen=false;
  for(const p of arr){ if(p[0]<-5e4){ pen=false; continue; } d+=(pen?'L':'M')+f1(p[0])+','+f1(p[1]); pen=true; } return d; }
function screenLen(arr){ let t=0; for(let i=1;i<arr.length;i++) t+=Math.hypot(arr[i][0]-arr[i-1][0],arr[i][1]-arr[i-1][1]); return t; }
function midArrow(arr,color,op,at=0.55){
  arr=arr.filter(p=>p[0]>-5e4); if(arr.length<2) return '';
  const L=screenLen(arr); let t=0;
  for(let i=1;i<arr.length;i++){ const [x1,y1]=arr[i-1], [x2,y2]=arr[i], l=Math.hypot(x2-x1,y2-y1);
    if(t+l>=L*at && l>0){ const u=(L*at-t)/l; return arrowSVG(x1+(x2-x1)*u, y1+(y2-y1)*u, Math.atan2(y2-y1,x2-x1), color, op); } t+=l; }
  return '';
}
function offsetPts(arr,off){
  if(!off) return arr;
  return arr.map((p,i)=>{ const a=arr[Math.max(0,i-1)], b=arr[Math.min(arr.length-1,i+1)]; const L=Math.hypot(b[0]-a[0],b[1]-a[1])||1;
    return [p[0]-(b[1]-a[1])/L*off, p[1]+(b[0]-a[0])/L*off]; });
}
function offScreen(arr){ let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9; arr.forEach(([x,y])=>{x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y);}); return x1<0||y1<0||x0>W||y0>Hh; }
function drawRoadLayer(){
  if(!state.showRoads) return '';
  let lines='', labels='';
  ROADS.forEach(r=>{
    if(r.kind==='street') return;
    if(!r.ll) r.ll=r.pts.map(tokLL);
    const arr=polyScreen(r.ll); if(offScreen(arr)) return;
    const d=pathD(arr), track=r.kind==='track';
    lines+=`<path d="${d}" stroke="#fbf4e2" stroke-width="${track?2.6:3.4}" fill="none" opacity=".45" stroke-linejoin="round"/>`+
           `<path d="${d}" stroke="#7d5a2e" stroke-width="${track?0.9:1.6}" fill="none" opacity="${track?.45:.7}" stroke-linejoin="round"/>`;
    if(track || view.k<300 || view.k>9000) return;
    // label along the longest on-screen piece
    let best=null; for(let i=1;i<arr.length;i++){ const l=Math.hypot(arr[i][0]-arr[i-1][0],arr[i][1]-arr[i-1][1]); if(!best||l>best.l) best={i,l}; }
    const name=r.name.replace(/ \(.*\)$/,''); if(!best || best.l<name.length*5.6+20) return;
    const [x1,y1]=arr[best.i-1], [x2,y2]=arr[best.i]; const mx=(x1+x2)/2, my=(y1+y2)/2; if(!onScreen(mx,my)) return;
    let ang=Math.atan2(y2-y1,x2-x1)*180/Math.PI; if(ang>90) ang-=180; if(ang<-90) ang+=180;
    labels+=`<text class="roadlab" x="${f1(mx)}" y="${f1(my-4)}" transform="rotate(${f1(ang)} ${f1(mx)} ${f1(my)})" text-anchor="middle">${esc(name)}</text>`;
  });
  return lines+labels;
}

/* follow current step */
// the map's crowded city (Jerusalem): sites inside it get a closer zoom and merge into one label when zoomed out
function nearJerusalem(p){ const c=MAP.city; return !!c && Math.abs(p[1]-c.lat)<c.dlat && Math.abs(p[2]-c.lon)<c.dlon; }
/* view that frames a list of [lat, lon] points (with a sensible minimum size) */
function viewForPoints(ll){
  if(!ll || !ll.length) return null;
  const pts=ll.map(q=>[0,q[0],q[1]]);
  const s_=Math.min(...pts.map(x=>x[1])), n_=Math.max(...pts.map(x=>x[1])), w_=Math.min(...pts.map(x=>x[2])), e_=Math.max(...pts.map(x=>x[2]));
  const minSpan = pts.every(nearJerusalem) ? 0.016 : 0.5;
  const clat=(s_+n_)/2, clon=(w_+e_)/2;
  const hl=Math.max(n_-s_, minSpan)/2, hw=Math.max((e_-w_), minSpan/COSL*0.9)/2;
  return fitView({s:clat-hl, n:clat+hl, w:clon-hw, e:clon+hw}, Math.min(W,Hh)*0.18);
}
function followView(instant){
  const c=cur(), s=steps[c]; if(!s) return;
  const p=PLACES[s.place]; if(p[3]==='off') return;
  const L=lastLegInto(c);
  const pts=[[0,p[1],p[2]]].concat(L ? L.leg.pts.map(q=>[0,q[0],q[1]]) : []);
  const t = viewForPoints(pts.map(x=>[x[1],x[2]]));
  if(instant){ Object.assign(view,t); clampView(); requestRender(); return; }
  // skip if already comfortable
  const inner = pts.every(x=>{ const [sx,sy]=toS(x[1],x[2]); return sx>W*0.1&&sx<W*0.9&&sy>Hh*0.1&&sy<Hh*0.85; });
  if(inner && view.k>t.k/2.2 && view.k<t.k*2.2) return;
  animateTo(t);
}
function fitRoute(){
  const ids=new Set(steps.map(s=>s.place).concat(extras.map(s=>s.place)));
  const pts=[...ids].map(i=>PLACES[i]).filter(p=>p[3]!=='off');
  if(!pts.length) return;
  animateTo(fitView({s:Math.min(...pts.map(p=>p[1])), n:Math.max(...pts.map(p=>p[1])), w:Math.min(...pts.map(p=>p[2])), e:Math.max(...pts.map(p=>p[2]))}, 40));
}

/* ---------------- map: draw ---------------- */
function pieSVG(x,y,r,cols){
  if(cols.length===1) return `<circle cx="${f1(x)}" cy="${f1(y)}" r="${r}" fill="${cols[0]}" stroke="#fff" stroke-width="1.6"/>`;
  let s=''; const n=cols.length;
  for(let i=0;i<n;i++){
    const a0=-Math.PI/2+i*2*Math.PI/n, a1=a0+2*Math.PI/n;
    s+=`<path d="M${f1(x)},${f1(y)}L${f1(x+r*Math.cos(a0))},${f1(y+r*Math.sin(a0))}A${r},${r} 0 0 1 ${f1(x+r*Math.cos(a1))},${f1(y+r*Math.sin(a1))}Z" fill="${cols[i]}"/>`;
  }
  return s+`<circle cx="${f1(x)}" cy="${f1(y)}" r="${r}" fill="none" stroke="#fff" stroke-width="1.6"/>`;
}
function arrowSVG(x,y,ang,color,op){
  const s=6, c=Math.cos(ang), si=Math.sin(ang);
  const p=(dx,dy)=>`${f1(x+dx*c-dy*si)},${f1(y+dx*si+dy*c)}`;
  return `<path d="M${p(s,0)}L${p(-s,-s*0.75)}L${p(-s*0.4,0)}L${p(-s,s*0.75)}Z" fill="${color}" opacity="${op}" stroke="#fffaf0" stroke-width=".8"/>`;
}
/* at low zoom, sites inside Jerusalem are too close together to label separately */
function collapsed(id){ const p=PLACES[id]; return view.k<2500 && MAP.city && id!==MAP.city.id && (p[3]==='site'||p[3]==='mtn') && nearJerusalem(p); }
/* the leg from the previous (different) stop into the current one */
function currentLegSVG(color){
  // the last move into the current place (stays visible while the traveler remains somewhere)
  const L=lastLegInto(cur()); if(!L) return '';
  let o='';
  for(const P of legParts(L.leg)){ const d=pathD(polyScreen(P.pts));
    o+=`<path d="${d}" stroke="${P.boat?BOAT_WAKE:'#fffaf0'}" stroke-width="${P.boat?9:7.5}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`+
      `<path d="${d}" stroke="${color}" stroke-width="${P.boat?3.6:4.2}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`; }
  return o+midArrow(polyScreen(L.leg.pts),color,1);
}
function zoomRank(){ return view.k<230?1 : view.k<650?2 : 3; }

function draw(){
  const T3=tiltOn();
  geo.style.display = T3 ? 'none' : '';
  $('geoT').innerHTML = T3 ? drawGeoTilt() : '';
  if(!T3) geo.setAttribute('transform',`translate(${W/2-view.cx*view.k},${Hh/2-view.cy*view.k}) scale(${view.k})`);
  geo.classList.toggle('showJ', view.k>2200);
  drawRegionLabels();
  const c=cur(), s=steps[c];
  /* ---- route ---- */
  let out=drawRoadLayer();
  if(!single() && state.overlay){
    GOS.forEach((src,gi)=>{
      const seq=[];
      TRACKS[src].forEach(e=>{ const pid=(e[2]&&e[2].p)||hp(HIDX[e[1]]); if(PLACES[pid][3]==='off') return; if(!seq.length || seq[seq.length-1].p!==pid) seq.push({p:pid,h:e[1]}); });
      const off=(gi-1.5)*3.2; let d=''; const seen=new Set();
      for(let i=1;i<seq.length;i++){
        const a=seq[i-1].p, b=seq[i].p, boat=isBoatLeg(a,b,seq[i].h), key=a+'>'+b+(boat?'~':'');
        if(seen.has(key)) continue; seen.add(key);
        const arr=polyScreen(getLeg(a,b,boat).pts); if(offScreen(arr)) continue;
        d+=pathD(offsetPts(arr,off));
      }
      out+=`<path d="${d}" stroke="${COLORS[src]}" stroke-width="2.3" fill="none" opacity="${state.legOnly?0.2:0.85}" stroke-linecap="round" stroke-linejoin="round"/>`;
    });
    if(state.legOnly) out+=currentLegSVG(NEUTRAL);
  } else {
    const color=modeColor();
    const segs=new Map();
    steps.forEach((st,i)=>{
      const L=legFor(i); if(!L) return;
      const key=L.a+'>'+L.b+(L.leg.boat?'~':''); let sg=segs.get(key);
      if(!sg){ sg={leg:L.leg,past:false,cur:false}; segs.set(key,sg); }
      if(i<=c) sg.past=true; if(i===c) sg.cur=true;
    });
    const acc={P:'',F:'',C:'',PB:'',FB:'',CB:''}; let arrows='';
    for(const sg of segs.values()){
      if(state.soFar && !sg.past) continue;
      const arr=polyScreen(sg.leg.pts); if(offScreen(arr)) continue;
      for(const P of legParts(sg.leg)){ const d=pathD(polyScreen(P.pts)), B=P.boat?'B':'';
        if(sg.cur && !state.legOnly) acc['C'+B]+=d; else if(sg.past) acc['P'+B]+=d; else acc['F'+B]+=d; }
      const aop = state.legOnly ? 0.2 : (sg.past||sg.cur)?1:0.45;
      if(screenLen(arr)>44) arrows+=midArrow(arr,color,aop);
    }
    const fade = state.legOnly ? 0.2 : 1;   // "current leg only": everything but the current leg at 20%
    const J=' fill="none" stroke-linecap="round" stroke-linejoin="round"';
    // solid lines only (no dash patterns: they "crawl" when redrawn every frame on phones)
    if(acc.F) out+=`<path d="${acc.F}" stroke="${color}" stroke-width="1.8" opacity="${state.legOnly?0.15:0.3}"${J}/>`;
    if(acc.FB) out+=`<g opacity="${state.legOnly?0.15:0.35}"><path d="${acc.FB}" stroke="${BOAT_WAKE}" stroke-width="5"${J}/><path d="${acc.FB}" stroke="${color}" stroke-width="1.8"${J}/></g>`;
    if(acc.P) out+=`<g opacity="${fade}"><path d="${acc.P}" stroke="#fffaf0" stroke-width="5" opacity=".85"${J}/><path d="${acc.P}" stroke="${color}" stroke-width="2.6"${J}/></g>`;
    if(acc.PB) out+=`<g opacity="${fade}"><path d="${acc.PB}" stroke="${BOAT_WAKE}" stroke-width="6.5"${J}/><path d="${acc.PB}" stroke="${color}" stroke-width="2.4"${J}/></g>`;
    if(acc.C) out+=`<path d="${acc.C}" stroke="#fffaf0" stroke-width="7.5"${J}/><path d="${acc.C}" stroke="${color}" stroke-width="4.2"${J}/>`;
    if(acc.CB) out+=`<path d="${acc.CB}" stroke="${BOAT_WAKE}" stroke-width="9"${J}/><path d="${acc.CB}" stroke="${color}" stroke-width="3.6"${J}/>`;
    out+=arrows;
    if(state.legOnly) out+=currentLegSVG(color);
  }
  /* mentions */
  if(s && s.mentions && s.mentions.length && PLACES[s.place][3]!=='off'){
    const [cx,cy]=sp(s.place);
    s.mentions.forEach(m=>{ if(m===s.place) return; const [mx,my]=sp(m); out+=`<path d="M${f1(cx)},${f1(cy)}L${f1(mx)},${f1(my)}" stroke="#6b5a45" stroke-width="1.1" fill="none" opacity=".4"/>`; });
  }
  /* someone else's move at this step (ALSO in data.js, e.g. the disciples' boat while Jesus prays on the mountain) */
  if(s && typeof ALSO!=='undefined' && ALSO[s.hid] && PLACES[s.place][3]!=='off') ALSO[s.hid].forEach(o=>{
    const arr=polyScreen(o.pts), d=pathD(arr), [x,y]=arr[arr.length-1], R=' fill="none" stroke-linecap="round" stroke-linejoin="round"';
    out+=`<g><title>${esc(o.label||'')}</title><path d="${d}" stroke="${o.boat?BOAT_WAKE:'#fffaf0'}" stroke-width="6"${R}/><path d="${d}" stroke="#6b5a45" stroke-width="1.8"${R}/>`+
      midArrow(arr,'#6b5a45',.85)+`<circle cx="${f1(x)}" cy="${f1(y)}" r="10" fill="#fffaf0" stroke="#6b5a45" stroke-width="1.6"/><text x="${f1(x)}" y="${f1(y+4.5)}" text-anchor="middle" font-size="12">${o.icon||''}</text></g>`; });
  lyrRoute.innerHTML=out;

  /* ---- markers ---- */
  // mobile layout is quieter: background places appear one zoom level later
  let mk=''; const zr=zoomRank()-(isMobile()?1:0); const boxes=[];
  for(const id in PLACES){
    const p=PLACES[id]; if(p[3]==='off' || placeInfo.has(id)) continue;
    if(p[4]>zr) continue;
    const [x,y]=toS(p[1],p[2]); if(!onScreen(x,y,20)) continue;
    if(p[3]==='mtnctx') mk+=`<g class="mk" data-p="${id}"><path d="M${f1(x)},${f1(y-7)}L${f1(x+7)},${f1(y+5)}L${f1(x-7)},${f1(y+5)}Z" fill="#7a5a36" stroke="#fbf6e6" stroke-width="1.2"/><circle cx="${f1(x)}" cy="${f1(y)}" r="9" fill="transparent"/></g>`;
    else if(p[3]==='ctx') mk+=`<g class="mk" data-p="${id}"><circle cx="${f1(x)}" cy="${f1(y)}" r="${p[4]===1?5:4.2}" fill="#fffaf0" stroke="#3b2f22" stroke-width="1.6"/><circle cx="${f1(x)}" cy="${f1(y)}" r="1.7" fill="#3b2f22"/><circle cx="${f1(x)}" cy="${f1(y)}" r="9" fill="transparent"/></g>`;
    else if(p[3]!=='area') mk+=`<g class="mk" data-p="${id}"><circle cx="${f1(x)}" cy="${f1(y)}" r="4" fill="#fffaf0" stroke="#6f5f48" stroke-width="1.6"/><circle cx="${f1(x)}" cy="${f1(y)}" r="9" fill="transparent"/></g>`;
  }
  const curPlace = s ? s.place : null;
  // draw unvisited first so visited sit on top
  const ids=[...placeInfo.keys()].filter(id=>PLACES[id][3]!=='off');
  ids.sort((a,b)=>(placeInfo.get(a).visited?1:0)-(placeInfo.get(b).visited?1:0));
  for(const id of ids){
    const o=placeInfo.get(id), p=PLACES[id];
    if(state.soFar && !o.visited) continue;
    const [x,y]=toS(p[1],p[2]); if(!onScreen(x,y,30)) continue;
    const cols=SRC_ORDER.filter(t=>o.srcs.has(t)).map(t=>COLORS[t]);
    const r = p[4]===1?7 : p[4]===2?6.2 : 5.4;
    const op = o.visited ? 1 : 0.5;
    let g=`<g class="mk" data-p="${id}" opacity="${op}">`;
    if(p[3]==='area'){
      g+=`<circle cx="${f1(x)}" cy="${f1(y)}" r="15" fill="${cols[0]}" fill-opacity=".12" stroke="${cols[0]}" stroke-width="1.4" stroke-dasharray="3 3"/>`;
      g+=pieSVG(x,y,4.6,cols);
    } else if(p[3]==='mtn'){
      g+=`<path d="M${f1(x)},${f1(y-r-5)}L${f1(x+r+4)},${f1(y+r-1)}L${f1(x-r-4)},${f1(y+r-1)}Z" fill="#8a6d4a" opacity=".55"/>`+pieSVG(x,y+1,r-1.5,cols);
    } else {
      g+=pieSVG(x,y,r,cols);
    }
    g+=`<circle cx="${f1(x)}" cy="${f1(y)}" r="12" fill="transparent"/></g>`;
    mk+=g; if(!collapsed(id)) boxes.push({x:x-r,y:y-r,w:2*r,h:2*r});
  }
  // mention places (highlight)
  if(s && s.mentions) s.mentions.forEach(m=>{ if(m===curPlace) return; const [x,y]=sp(m); if(!onScreen(x,y,10)) return;
    mk+=`<g class="mk" data-p="${m}"><circle cx="${f1(x)}" cy="${f1(y)}" r="6" fill="#fffaf0" stroke="#6b5a45" stroke-width="1.8" stroke-dasharray="2 2"/></g>`; });
  // current
  if(curPlace && PLACES[curPlace][3]!=='off'){
    const [x,y]=sp(curPlace); const col=modeColor();
    mk+=`<circle class="pulse" cx="${f1(x)}" cy="${f1(y)}" r="16" fill="none" stroke="${col}" stroke-width="3"/>`;
    mk+=`<circle cx="${f1(x)}" cy="${f1(y)}" r="11" fill="none" stroke="#1d150e" stroke-width="2.2"/>`;
  }
  // "play the journey": the leg drawn so far and the traveler
  if(PLAY.move){
    const m=PLAY.move, u=Math.max(0,Math.min(1,(performance.now()-m.t0)/m.dur)), e=u<.5?2*u*u:1-Math.pow(-2*u+2,2)/2;
    const col=modeColor(), pp=partialPts(m.leg.pts,e), part=polyScreen(pp), [tx,ty]=part[part.length-1];
    const parts=legParts(m.leg,pp), afloat=parts.length ? parts[parts.length-1].boat : m.leg.boat;
    lyrRoute.insertAdjacentHTML('beforeend',parts.map(P=>{ const d=pathD(polyScreen(P.pts));
      return `<path d="${d}" stroke="${P.boat?BOAT_WAKE:'#fffaf0'}" stroke-width="${P.boat?9:8}" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" stroke="${col}" stroke-width="${P.boat?3.6:4.5}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`; }).join(''));
    mk+=`<circle cx="${f1(tx)}" cy="${f1(ty)}" r="13" fill="#fffaf0" stroke="${col}" stroke-width="3"/><text x="${f1(tx)}" y="${f1(ty+5.5)}" text-anchor="middle" font-size="15">${m.leg.icon || (afloat&&!m.leg.walk?'⛵':'🚶')}</text>`;
  }
  if(profHover){ const [hx,hy]=toS(profHover[0],profHover[1]);
    mk+=`<circle cx="${f1(hx)}" cy="${f1(hy)}" r="7" fill="#1d150e" stroke="#fffaf0" stroke-width="2.5"/><text class="lbl cur" x="${f1(hx+11)}" y="${f1(hy-8)}" font-size="13">${fmtM(profHover[2])}</text>`; }
  lyrMark.innerHTML=mk;

  /* ---- labels ---- */
  const cands=[];
  const add=(id,pri,fs,cls,r,force)=>{ const p=PLACES[id]; if(p[3]==='off') return; const [x,y]=toS(p[1],p[2]); if(!onScreen(x,y,40)) return; cands.push({text:p[0],x,y,pri,fs,cls,r,force}); };
  if(curPlace) add(curPlace,0,15.5,'cur',13,true);
  if(s && s.mentions) s.mentions.forEach(m=>{ if(m!==curPlace) add(m,1,13,'men',7,false); });
  // mobile: only name the previous/next stop, major route towns at this zoom, and other-reference places when zoomed in close
  const MOB=isMobile(), ci=cur(), nearIds=new Set([steps[ci-1],steps[ci+1]].filter(Boolean).map(x=>x.place));
  for(const id of ids){ if(id===curPlace || collapsed(id)) continue; const o=placeInfo.get(id), p=PLACES[id]; if(state.soFar&&!o.visited) continue;
    if(MOB && !nearIds.has(id)){ if([...o.srcs].every(x=>x==='ot') ? zoomRank()<3 : p[4]>zr+1) continue; }
    add(id, (MOB&&nearIds.has(id)?1.5:2)+p[4]*0.3+(o.visited?0:0.5), p[4]===1?14:13, p[4]===1?'r1':'', 8, false); }
  for(const id in PLACES){ const p=PLACES[id]; if(placeInfo.has(id)||p[3]==='off'||p[4]>zr) continue; if(s&&s.mentions&&s.mentions.includes(id)) continue;
    const isCtx=p[3]==='ctx'||p[3]==='mtnctx';
    add(id, (isCtx?3.6:4)+p[4]*0.4, p[4]===1?13:12, isCtx?(p[3]==='ctx'?'ctx':'ctx mtn'):'unused', 6, false); }
  cands.sort((a,b)=>a.pri-b.pri);
  const placed=boxes.filter(()=>false); // start empty; marker boxes checked separately
  const hit=(b,arr)=>arr.some(q=>b.x<q.x+q.w && b.x+b.w>q.x && b.y<q.y+q.h && b.y+b.h>q.y);
  let lb='', nLbl=0; const maxLbl=MOB?Math.max(6,Math.round(W*Hh/22000)):1e9, pad=MOB?6:0;
  for(const cd of cands){
    if(nLbl>=maxLbl && !cd.force) continue;
    const fs=cd.fs, w=cd.text.length*fs*(cd.cls==='cur'?0.56:0.52)+4, h=fs+3, o=cd.r+3;
    const opts=[
      {x:cd.x+o, y:cd.y-h/2, tx:cd.x+o, ty:cd.y+fs*0.35, a:'start'},
      {x:cd.x-o-w, y:cd.y-h/2, tx:cd.x-o, ty:cd.y+fs*0.35, a:'end'},
      {x:cd.x-w/2, y:cd.y-o-h, tx:cd.x, ty:cd.y-o-3, a:'middle'},
      {x:cd.x-w/2, y:cd.y+o, tx:cd.x, ty:cd.y+o+fs-1, a:'middle'}
    ];
    let chosen=null;
    for(const op of opts){
      const b={x:op.x,y:op.y,w,h};
      if(b.x<2||b.y<2||b.x+b.w>W-2||b.y+b.h>Hh-2) continue;
      if(hit(pad?{x:b.x-pad,y:b.y-pad,w:w+pad*2,h:h+pad*2}:b,placed)) continue;
      if(!cd.force && hit(b,boxes.filter(q=>!(Math.abs(q.x+q.w/2-cd.x)<1 && Math.abs(q.y+q.h/2-cd.y)<1)))) continue;
      chosen=op; placed.push(b); break;
    }
    if(!chosen && cd.force){ chosen=opts[0]; placed.push({x:opts[0].x,y:opts[0].y,w,h}); }
    if(chosen) nLbl++;
    if(chosen) lb+=`<text class="lbl ${cd.cls}" x="${f1(chosen.tx)}" y="${f1(chosen.ty)}" font-size="${fs}" text-anchor="${chosen.a}">${esc(cd.text)}</text>`;
  }
  lyrLabel.innerHTML=lb;
  drawScale();
}
function drawRegionLabels(){
  let out='';
  const base=Math.max(10, Math.min(24, view.k*0.045));
  const op = (view.k>7000?0 : view.k>2500?0.35 : 0.75) * (isMobile()?0.55:1);
  if(op>0) for(const [t,la,lo,sz] of REGION_LABELS){
    const [x,y]=toS(la,lo); if(!onScreen(x,y,250)) continue;
    out+=`<text class="rlab" x="${f1(x)}" y="${f1(y)}" font-size="${f1(base*sz)}" opacity="${op}" text-anchor="middle">${t}</text>`;
  }
  const fb=Math.max(9, Math.min(20, view.k*0.035));
  for(const [t,la,lo,sz,cls,minK,rot] of FEATURE_LABELS){
    if(view.k<minK) continue;
    if(cls!=='plain' && cls!=='lake' && view.k>9000) continue;
    const [x,y]=toS(la,lo); if(!onScreen(x,y,200)) continue;
    const fs=Math.max(9, fb*sz);
    out+=`<text class="flab ${cls}" x="${f1(x)}" y="${f1(y)}" font-size="${f1(fs)}" text-anchor="middle"${rot?` transform="rotate(${rot} ${f1(x)} ${f1(y)})"`:''}>${t}</text>`;
  }
  lyrRegion.innerHTML=out;
}
function drawScale(){
  const pxPerKm=view.k/111.32; let km=110/pxPerKm;
  const pw=Math.pow(10,Math.floor(Math.log10(km))); const n=km/pw; km=(n>=5?5:n>=2?2:1)*pw;
  const px=km*pxPerKm; const mi=km*0.621371;
  const lab = km>=1 ? `${km} km` : `${Math.round(km*1000)} m`;
  const labMi = mi>=1 ? `${mi.toFixed(mi<10?1:0)} mi` : `${Math.round(mi*5280)} ft`;
  $('scale').innerHTML=`<div class="bar" style="width:${px.toFixed(0)}px"></div><span>${lab} · ${labMi}</span>`;
}

/* ---------------- map interaction ---------------- */
const pointers=new Map(); let gesture=null;
function local(e){ const r=svg.getBoundingClientRect(); return {x:e.clientX-r.left, y:e.clientY-r.top}; }
// the ground point under the cursor stays under the cursor (works flat and tilted)
function zoomAt(mx,my,f){
  const o=planeOffset(mx,my), wx=view.cx+o[0], wy=view.cy+o[1];
  view.k=clampK(view.k*f); const o2=planeOffset(mx,my); view.cx=wx-o2[0]; view.cy=wy-o2[1]; clampView(); requestRender();
}
function grab(x,y){ const o=planeOffset(x,y); return [view.cx+o[0], view.cy+o[1]]; }
svg.addEventListener('wheel',e=>{ e.preventDefault(); anim=null; const p=local(e); zoomAt(p.x,p.y,Math.exp(-e.deltaY*(e.deltaMode?0.06:0.0019))); },{passive:false});
svg.addEventListener('pointerdown',e=>{
  anim=null; const p=local(e); pointers.set(e.pointerId,p);
  try{ svg.setPointerCapture(e.pointerId); }catch(_){}
  const tgt=e.target.closest && e.target.closest('[data-p]');
  if(pointers.size===1){ const g=grab(p.x,p.y); gesture={type:'pan', sx:p.x, sy:p.y, gx:g[0], gy:g[1], moved:false, place:tgt?tgt.dataset.p:null}; }
  else if(pointers.size===2){
    const [a,b]=[...pointers.values()]; const mx=(a.x+b.x)/2, my=(a.y+b.y)/2, g=grab(mx,my);
    gesture={type:'pinch', d:Math.hypot(a.x-b.x,a.y-b.y)||1, k:view.k, wx:g[0], wy:g[1], moved:true};
  }
  hideTip();
});
svg.addEventListener('pointermove',e=>{
  const p=local(e);
  if(!pointers.has(e.pointerId)){ hoverTip(e,p); return; }
  pointers.set(e.pointerId,p);
  if(!gesture) return;
  if(gesture.type==='pan'){
    const dx=p.x-gesture.sx, dy=p.y-gesture.sy;
    if(Math.hypot(dx,dy)>4) gesture.moved=true;
    if(gesture.moved){ svg.classList.add('dragging'); const o=planeOffset(p.x,p.y); view.cx=gesture.gx-o[0]; view.cy=gesture.gy-o[1]; clampView(); requestRender(); }
  } else if(gesture.type==='pinch' && pointers.size>=2){
    const [a,b]=[...pointers.values()]; const mx=(a.x+b.x)/2, my=(a.y+b.y)/2;
    view.k=clampK(gesture.k*Math.hypot(a.x-b.x,a.y-b.y)/gesture.d);
    const o=planeOffset(mx,my); view.cx=gesture.wx-o[0]; view.cy=gesture.wy-o[1]; clampView(); requestRender();
  }
});
function endPointer(e){
  if(!pointers.has(e.pointerId)) return;
  pointers.delete(e.pointerId); svg.classList.remove('dragging');
  if(gesture && gesture.type==='pan' && !gesture.moved && gesture.place) clickPlace(gesture.place);
  if(pointers.size===0) gesture=null;
  else if(pointers.size===1){ const p=[...pointers.values()][0], g=grab(p.x,p.y); gesture={type:'pan', sx:p.x, sy:p.y, gx:g[0], gy:g[1], moved:true}; }
}
svg.addEventListener('pointerup',endPointer);
svg.addEventListener('pointercancel',endPointer);
svg.addEventListener('pointerleave',()=>{ if(!pointers.size) hideTip(); });
svg.addEventListener('dblclick',e=>{ const p=local(e); zoomAt(p.x,p.y,1.8); });

function clickPlace(id){
  const o=placeInfo.get(id);
  if(o && o.steps.length){
    const c=cur(); const nxt=o.steps.find(i=>i>c); setStep(nxt!==undefined?nxt:o.steps[0], {noFollow:true});
  } else if(o && o.extras.length){
    const el=$('list').querySelector(`.step[data-x="${o.extras[0]}"]`); if(el){ el.scrollIntoView({block:'center',behavior:'smooth'}); el.classList.add('flash'); setTimeout(()=>el.classList.remove('flash'),1200); }
  }
}
const tip=$('tip');
function hoverTip(e,p){
  const tgt=e.target.closest && e.target.closest('[data-p]');
  if(!tgt){ hideTip(); return; }
  const id=tgt.dataset.p, pl=PLACES[id], o=placeInfo.get(id);
  let h=`<div class="tt">${esc(pl[0])}</div>`;
  if(NAMES[id]) h+=nameHTML(id);
  if(pl[5]) h+=`<div class="tn">${esc(pl[5])}</div>`;
  if(o){
    const lines=o.steps.slice(0,9).map(i=>{ const st=steps[i]; const r=st.refs.filter(x=>!x.par)[0]; return `<div class="tl"><span class="tnum">${i+1}</span>${chip(r)} ${esc(st.title)}</div>`; });
    o.extras.forEach(j=>{ const st=extras[j]; lines.push(`<div class="tl"><span class="tnum" style="background:${COLORS.ot}">•</span>${st.refs.map(r=>chip(r)).join('')} ${esc(st.title)}</div>`); });
    h+=lines.join(''); if(o.steps.length>9) h+=`<div class="tn">…and ${o.steps.length-9} more</div>`;
    if(o.steps.length) h+=`<div class="hint">Click to jump to the next visit here</div>`;
  }
  tip.innerHTML=h; tip.style.display='block';
  const wrap=$('mapwrap').getBoundingClientRect();
  let x=p.x+16, y=p.y+12; const tw=tip.offsetWidth, th=tip.offsetHeight;
  if(x+tw>wrap.width-6) x=p.x-tw-12; if(y+th>wrap.height-6) y=Math.max(6,wrap.height-th-6);
  tip.style.left=x+'px'; tip.style.top=y+'px';
}
function hideTip(){ tip.style.display='none'; }

/* ---------------- wire up UI ---------------- */
document.querySelectorAll('#modeSeg button').forEach(b=>b.addEventListener('click',()=>setMode(b.dataset.mode)));
$('prev').addEventListener('click',()=>setStep(cur()-1));
$('next').addEventListener('click',()=>setStep(cur()+1));
$('optOther').addEventListener('change',e=>{ state.showOther=e.target.checked; rebuild(true); });
$('optPar').addEventListener('change',e=>{ state.showPar=e.target.checked; rebuild(true); });
$('optFollow').addEventListener('change',e=>{ state.follow=e.target.checked; save(); if(state.follow) followView(false); });
$('optSoFar').addEventListener('change',e=>{ state.soFar=e.target.checked; save(); requestRender(); });
$('optOverlay').addEventListener('change',e=>{ state.overlay=e.target.checked; save(); requestRender(); });
$('optLeg').addEventListener('change',e=>{ state.legOnly=e.target.checked; save(); requestRender(); });
$('optRelief').value=state.relief||1;
$('optRelief').addEventListener('input',e=>{ state.relief=+e.target.value; save(); requestRender(); });
$('optTexture').checked=state.texture!==false;
$('optTexture').addEventListener('change',e=>{ state.texture=e.target.checked; save(); requestRender(); });
$('optRoads').addEventListener('change',e=>{ state.roads=e.target.checked; save(); renderCurrent(); requestRender(); });
$('optShowRoads').addEventListener('change',e=>{ state.showRoads=e.target.checked; save(); requestRender(); });
$('roadList').innerHTML = ROADS.filter(r=>r.note).map(r=>`<li><b>${esc(r.name)}</b>${r.kind==='track'?' (path)':''} — ${esc(r.note)}</li>`).join('');
$('chapSel').addEventListener('change',e=>{ const [bk,ch]=e.target.value.split('|'); const p=(BOOK_IDX[bk]||0)*1e6+(+ch)*1000; const i=steps.findIndex(s=>s.r && s.r.b>=p); if(i>=0) setStep(i); });
$('verseBox').addEventListener('keydown',e=>{ if(e.key==='Enter'){ gotoVerse(e.target.value); e.target.blur(); } });
$('goBtn').addEventListener('click',()=>gotoVerse($('verseBox').value));
$('list').addEventListener('click',e=>{
  const el=e.target.closest('.step'); if(!el) return;
  if(el.dataset.i!==undefined) setStep(+el.dataset.i);
  else if(el.dataset.x!==undefined){ const s=extras[+el.dataset.x]; const p=PLACES[s.place]; if(p[3]!=='off'){ const [X,Y]=proj(p[1],p[2]); animateTo({cx:X,cy:Y,k:Math.max(view.k, nearJerusalem(p)?20000:900)}); } }
});
$('zin').addEventListener('click',()=>zoomAt(W/2,Hh/2,1.7));
$('zout').addEventListener('click',()=>zoomAt(W/2,Hh/2,1/1.7));
$('zfit').addEventListener('click',fitRoute);
document.querySelectorAll('.mapbtns .pl[data-view]').forEach(b=>b.addEventListener('click',()=>animateTo(fitView(VIEWS[b.dataset.view],30))));
$('zcur').addEventListener('click',()=>followView(false));
const update3dBtn=()=>{ $('z3d').classList.toggle('on',!!state.tilt); $('z3d').textContent=state.tilt?'⛰ 3D on':'⛰ 3D view'; };
$('z3d').addEventListener('click',()=>{ state.tilt=!state.tilt; save(); update3dBtn(); requestRender(); });
update3dBtn();
$('optTilt').value=state.tiltDeg||55;
$('optTilt').addEventListener('input',e=>{ state.tiltDeg=+e.target.value; save(); requestRender(); });

/* ---------------- mobile / desktop layout ----------------
   Mobile: compact passage card under the map (swipe up for the list), search and options in
   full-screen sheets, small icon buttons on the map, thin timeline, quieter map defaults. */
// controls that move into the mobile sheets/card; a placeholder remembers where each one lives on desktop
const MOVES=[];
function mover(el, target){ if(!el) return; const ph=document.createComment('desktop place'); el.before(ph); MOVES.push({el,ph,target}); }
mover(document.querySelector('.searchwrap'), $('sSearchBody'));
mover($('legend'), $('sOptsBody'));
mover(document.querySelector('#panel .opts'), $('sOptsBody'));
mover($('verseBox'), $('mVerseRow')); mover($('goBtn'), $('mVerseRow')); mover($('playSpeed'), $('mVerseRow'));
mover(document.querySelector('#panel > footer'), $('sOptsBody'));
mover($('chapSel'), $('mChapSlot'));
const MOBILE_DEFAULTS={showRoads:false, legOnly:true}, DESKTOP_DEFAULTS={showRoads:true, legOnly:false};
function closeSheets(){ document.querySelectorAll('.msheet.open').forEach(s=>s.classList.remove('open')); }
function openSheet(id){ closeSheets(); $(id).classList.add('open'); if(id==='sSearch') setTimeout(()=>$('searchBox').focus(),50); }
function setExpanded(on){ document.body.classList.toggle('mexp',!!on); setTimeout(()=>{ resize(); renderTimeline(); markCurrentInList(true); },30); }
function applyLayout(){
  const m=isMobile();
  document.body.classList.toggle('mobile',m);
  if(!m){ document.body.classList.remove('mexp'); closeSheets(); document.querySelector('.mapbtns').classList.remove('open'); $('zmenu').classList.remove('on'); }
  for(const mv of MOVES){ if(m) mv.target.appendChild(mv.el); else mv.ph.after(mv.el); }
  const b=$('zlayout'); b.classList.toggle('on',m);
  b.textContent = m ? '🖥 Desktop view' : '📱 Mobile view';
  b.dataset.ic = m ? '🖥' : '📱';
  b.title = m ? 'Switch to the desktop layout' : 'Switch to the phone layout';
  $('mGospel').value=state.mode;
  setTimeout(()=>{ resize(); renderTimeline(); requestRender(); },30);
}
function setLayout(L){
  if(L===state.layout) return;
  // each layout keeps its own map-detail settings (mobile starts quieter)
  const cur={showRoads:state.showRoads, legOnly:!!state.legOnly};
  if(L==='mobile'){ state.deskPrefs=cur; Object.assign(state, state.mobPrefs||MOBILE_DEFAULTS); }
  else { state.mobPrefs=cur; Object.assign(state, state.deskPrefs||DESKTOP_DEFAULTS); }
  state.layout=L; save(); renderControls(); applyLayout(); requestRender();
}
$('zlayout').addEventListener('click',()=>setLayout(isMobile()?'desktop':'mobile'));
$('zmenu').addEventListener('click',()=>{ const mb=document.querySelector('.mapbtns'); mb.classList.toggle('open'); $('zmenu').classList.toggle('on',mb.classList.contains('open')); });
document.querySelectorAll('.mapbtns .pl').forEach(b=>b.addEventListener('click',()=>{ if(isMobile()){ document.querySelector('.mapbtns').classList.remove('open'); $('zmenu').classList.remove('on'); } }));
// touching the map closes the open Places menu (it covers part of the map)
$('map').addEventListener('pointerdown',()=>{ const mb=document.querySelector('.mapbtns'); if(mb.classList.contains('open')){ mb.classList.remove('open'); $('zmenu').classList.remove('on'); } });
$('mGospel').addEventListener('change',e=>setMode(e.target.value));
$('mPrev').addEventListener('click',()=>setStep(cur()-1));
$('mNext').addEventListener('click',()=>setStep(cur()+1));
$('mPlay').addEventListener('click',()=>PLAY.on?stopPlay():startPlay());
$('mSearch').addEventListener('click',()=>openSheet('sSearch'));
$('mOpts').addEventListener('click',()=>openSheet('sOpts'));
document.querySelectorAll('.msclose').forEach(b=>b.addEventListener('click',closeSheets));
// tap the handle or the passage to open/close the list; or swipe it up/down
$('minfo').addEventListener('click',()=>setExpanded(!document.body.classList.contains('mexp')));
{
  let y0=null;
  const h=$('mhandle');
  h.addEventListener('pointerdown',e=>{ y0=e.clientY; try{ h.setPointerCapture(e.pointerId); }catch(_){} });
  h.addEventListener('pointerup',e=>{
    if(y0===null) return; const dy=e.clientY-y0; y0=null;
    if(dy<-25) setExpanded(true); else if(dy>25) setExpanded(false); else setExpanded(!document.body.classList.contains('mexp'));
  });
}
// first visit: phones start in the mobile layout
if(!state.layout){
  const phone=window.matchMedia && (matchMedia('(max-width: 860px)').matches || matchMedia('(pointer: coarse)').matches);
  state.layout='desktop';
  if(phone) setLayout('mobile');
}
applyLayout();
document.addEventListener('keydown',e=>{
  if(/INPUT|SELECT|TEXTAREA/.test(e.target.tagName)) return;
  if(e.key===' '){ PLAY.on?stopPlay():startPlay(); e.preventDefault(); }
  else if(e.key==='ArrowRight'||e.key==='n'){ setStep(cur()+1); e.preventDefault(); }
  else if(e.key==='ArrowLeft'||e.key==='p'){ setStep(cur()-1); e.preventDefault(); }
  else if(e.key==='+'||e.key==='='){ zoomAt(W/2,Hh/2,1.5); }
  else if(e.key==='-'){ zoomAt(W/2,Hh/2,1/1.5); }
});
document.querySelectorAll('#colors input[type=color]').forEach(inp=>inp.addEventListener('input',()=>{
  COLORS[inp.dataset.src]=inp.value; try{ localStorage.setItem(KEY+'_colors',JSON.stringify(COLORS)); }catch(_){}
  renderControls(); renderList(); renderCurrent(); markCurrentInList(false); requestRender();
}));
$('resetColors').addEventListener('click',()=>{ COLORS=Object.assign({},DEFAULT_COLORS); try{ localStorage.removeItem(KEY+'_colors'); }catch(_){}
  renderControls(); renderList(); renderCurrent(); markCurrentInList(false); requestRender(); });
$('tlsvg').addEventListener('click',timelineClick);
// hovering / touching the height profile shows that spot on the map
function profMove(e){
  const svgP=e.target.closest && e.target.closest('svg.prof'); if(!svgP) return;
  const mv=legFor(cur()); if(!mv) return;
  const r=svgP.getBoundingClientRect(), vbW=360, L=34, R=6;
  const f=Math.max(0,Math.min(1,((e.clientX-r.left)*vbW/r.width-L)/(vbW-L-R)));
  const p=pointAlong(mv.leg.pts,f); profHover=[p[0],p[1],elevAt(p[0],p[1])];
  const ln=svgP.querySelector('.phover'); const x=L+f*(vbW-L-R); ln.setAttribute('x1',x); ln.setAttribute('x2',x); ln.style.display='';
  requestRender();
}
$('current').addEventListener('pointermove',profMove);
$('current').addEventListener('pointerdown',profMove);
$('current').addEventListener('pointerleave',()=>{ profHover=null; const ln=document.querySelector('#current .phover'); if(ln) ln.style.display='none'; requestRender(); });
$('searchBox').addEventListener('input',renderSearch);
$('searchBox').addEventListener('focus',renderSearch);
$('searchBox').addEventListener('keydown',e=>{ if(e.key==='Enter'){ pickSearch(0); e.preventDefault(); } else if(e.key==='Escape'){ $('searchRes').style.display='none'; e.target.blur(); } });
$('searchRes').addEventListener('pointerdown',e=>{ const el=e.target.closest('.sr[data-k]'); if(el){ e.preventDefault(); pickSearch(+el.dataset.k); } });
document.addEventListener('pointerdown',e=>{ if(!e.target.closest('.searchwrap')) $('searchRes').style.display='none'; });
$('playBtn').addEventListener('click',()=>PLAY.on?stopPlay():startPlay());
$('playSpeed').addEventListener('change',e=>{ PLAY.speed=+e.target.value; });
// a map can offer other route theories (MAP.theories; events give other places in alt:{theory: place})
document.querySelectorAll('input[name=theory]').forEach(r=>{ r.checked = r.value===state.theory;
  r.addEventListener('change',()=>{ if(r.checked){ state.theory=r.value; legCache.clear(); rebuild(true); if(state.follow) followView(false); } }); });
document.querySelectorAll('input[name=chron]').forEach(r=>{ r.checked = r.value===state.chron;
  r.addEventListener('change',()=>{ if(r.checked){ state.chron=r.value; rebuild(true); } }); });
window.addEventListener('resize',()=>{ resize(); renderTimeline(); });
if(window.ResizeObserver) new ResizeObserver(()=>{ resize(); renderTimeline(); }).observe($('mapwrap'));

/* route check (console / tools): every leg drawn in every mode and route theory, with its path */
window.__legs=function(){
  const keep={mode:state.mode, theory:state.theory, idx:{...state.idx}}, out=[];
  const theories=[...new Set([state.theory, ...[...document.querySelectorAll('input[name=theory]')].map(r=>r.value)])];
  for(const th of theories) for(const mode of GOS.concat('all')){
    state.theory=th; state.mode=mode; legCache.clear(); buildSteps();
    steps.forEach((s,i)=>{ const L=legFor(i); if(L) out.push({mode, theory:th, hid:s.hid, ref:(s.refs[0]||{}).ref, a:L.a, b:L.b, boat:!!L.leg.boat, walk:!!L.leg.walk, special:!!(L.leg.walk||L.leg.icon), sea:L.leg.sea, straight:!!L.leg.straight, km:L.leg.km, roads:L.leg.roads, pts:L.leg.pts}); });
  }
  Object.assign(state, {mode:keep.mode, theory:keep.theory, idx:keep.idx}); legCache.clear(); buildSteps();
  return out;
};
/* text check (tools/text-check.py): every step in every mode with its verses, its date and the move into it */
window.__steps=function(){
  const keep={mode:state.mode, theory:state.theory, idx:{...state.idx}}, out=[];
  const theories=[...new Set([state.theory, ...[...document.querySelectorAll('input[name=theory]')].map(r=>r.value)])];
  for(const th of theories) for(const mode of GOS.concat('all')){
    state.theory=th; state.mode=mode; legCache.clear(); buildSteps();
    steps.forEach((s,i)=>{ const L=legFor(i), pr=L&&!L.leg.boat ? legProfile(L.leg) : null;
      out.push({mode, theory:th, i, hid:s.hid, place:s.place, title:s.title, date:s.date?{y:s.date.y, w:s.date.w}:null,
        refs:s.refs.map(r=>{ const p=r.src==='ot'?null:parseRef(r.ref,SRC_BOOK[r.src]); return {src:r.src, main:!!r.main, ref:r.ref, book:p?bookName(p.bk):null, c1:p&&p.c1, v1:p&&p.v1, c2:p&&p.c2, v2:p&&p.v2}; }),
        leg:L ? {a:L.a, boat:!!L.leg.boat, walk:!!L.leg.walk, special:!!(L.leg.walk||L.leg.icon), straight:!!L.leg.straight, km:L.leg.km, landKm:L.leg.landKm||0,
          prof:pr?{start:pr.start, end:pr.end, up:pr.up, down:pr.down, max:pr.max, min:pr.min}:null} : null}); });
  }
  Object.assign(state, {mode:keep.mode, theory:keep.theory, idx:keep.idx}); legCache.clear(); buildSteps();
  return out;
};
window.__roads=()=>ROADS.map(r=>({name:r.name, kind:r.kind, raw:r.pts, pts:r.pts.map(tokLL)}));
window.__places=()=>PLACES;
window.__elev=(lat,lon)=>elevAt(lat,lon);
window.__water=(lat,lon)=>{ const v=elevAt(lat,lon); if(v===null) return null;   // same test as the relief colours
  const rift=inRiftLL(lat,lon);
  const lake=(lat>32.69&&lat<32.93&&lon>35.49&&lon<35.68&&v<-205)||(lat>30.9&&lat<31.8&&lon>35.33&&lon<35.62&&v<-394);
  return (v<=.5&&!rift)||lake; };
/* ---------------- start ---------------- */
$('optLite').checked=!!state.lite;
$('optLite').addEventListener('change',e=>{ state.lite=e.target.checked; save(); location.reload(); });
buildGeo();
resize();
initTerrainGL();
Object.assign(view, fitView(HOME,30));
rebuild(false);
if(state.follow) followView(true);
markCurrentInList(true);
// a link such as /steps/judges/#go=Judges+6 (from the reading plan) opens the map at that passage
{ const g=/^#go=(.+)$/.exec(location.hash); if(g){ history.replaceState(null,'',location.pathname+location.search); gotoVerse(decodeURIComponent(g[1].replace(/\+/g,' '))); } }
// the app started: remove the "loading / open in Chrome" notice and show any errors caught before now
const bm=document.getElementById('bootmsg'); if(bm) bm.remove();
(window.__errs||[]).forEach(m=>window.__showErr(m));
})();
