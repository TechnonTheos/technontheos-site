# Builds every Bible map in maps\<id>\ with the shared engine (engine\template.html + engine\app.js):
#   1. out\<offlineFile>   - one single offline file per map (open it in any browser)
#   2. ..\bible\steps\<id>\     - each map as a page of the web app (bible.technontheos.com/steps/<id>/)
#   3. ..\bible\steps\index.html - the maps landing page listing every map (catalog.json); maps not built yet show "coming soon"
#      ..\bible\index.html      - the site hub (copied from hub\index.html): Maps, the Early Church, Apologetics
#      ..\bible\sw.js           - one offline cache for the whole site (kept at the root so its scope covers every section)
# A map folder holds: map.json (titles, books/people, colours, views), data.js, page.html (footer text),
# and optionally terrain.js (small relief pictures) and terrain-dem.js (elevation data for the GPU terrain).
# Note: Windows PowerShell 5.1 reads this file as ANSI, so keep it plain ASCII (use HTML entities / JSON escapes).
param([string]$Site = "$PSScriptRoot\..\bible")
$src = $PSScriptRoot
$enc = New-Object Text.UTF8Encoding $false
function Read-Text($p){ [IO.File]::ReadAllText($p) }
function Write-Text($p, $s){ [IO.File]::WriteAllText($p, $s, $enc) }
function HE($s){ [Net.WebUtility]::HtmlEncode([string]$s) }

$template = Read-Text "$src\engine\template.html"
$app      = Read-Text "$src\engine\app.js"
$ver      = Get-Date -Format 'yyyyMMddHHmm'
$Maps     = "$Site\steps"
New-Item -ItemType Directory -Force $Site, $Maps, "$src\out" | Out-Null

$built = @(); $keys = @{}
foreach($dir in Get-ChildItem "$src\maps" -Directory | Sort-Object Name){
  $id = $dir.Name; $d = $dir.FullName
  if(-not (Test-Path "$d\map.json") -or -not (Test-Path "$d\data.js")){ Write-Host "skip $id (needs map.json and data.js)"; continue }
  $mapJson = Read-Text "$d\map.json"
  $m = $mapJson | ConvertFrom-Json
  if($m.id -ne $id){ throw "maps\$id\map.json: id must be '$id'" }
  # saved settings live under the storage key, so two maps sharing one would load each other's modes
  $skey = if($m.storageKey){ $m.storageKey } else { $id }
  if($keys.ContainsKey($skey)){ throw "maps\$id\map.json: storageKey '$skey' is already used by $($keys[$skey])" }
  $keys[$skey] = $id

  # footer text sections from page.html
  $sec = @{ help=''; terrain=''; roads=''; dates=''; about='' }
  if(Test-Path "$d\page.html"){
    $parts = [regex]::Split((Read-Text "$d\page.html"), '<!--@(\w+)-->\r?\n?')
    for($i=1; $i -lt $parts.Length; $i+=2){ $sec[$parts[$i]] = $parts[$i+1] }
  }
  # controls generated from map.json
  $modeButtons = (($m.sources | ForEach-Object { "<button data-mode=""$($_.id)"">$(HE $_.name)</button>" }) -join '') + "<button data-mode=""all"">$(HE $m.allName)</button>"
  $modeOptions = (($m.sources | ForEach-Object { "<option value=""$($_.id)"">$(HE $_.name)</option>" }) -join '') + "<option value=""all"">$(HE $m.allName)</option>"
  $colorInputs = ($m.sources | ForEach-Object { "          <label><input type=""color"" data-src=""$($_.id)"">$(HE $_.name)</label>" }) -join "`n"
  $viewButtons = ($m.views | ForEach-Object { "<button class=""pl"" data-view=""$($_.id)"" title=""$(HE $_.title)"">$(HE $_.label)</button>" }) -join "`n      "
  $kind = [string]$m.sourceKind

  $t = $template
  $tokens = [ordered]@{
    '{{PAGE_TITLE}}' = HE $m.pageTitle; '{{TITLE}}' = HE $m.title; '{{SUBTITLE}}' = HE $m.subtitle
    '{{SEARCH_HINT}}' = HE $m.searchHint
    '{{PLACES_TITLE}}' = HE ('Places: whole route, ' + (($m.views | ForEach-Object { $_.label }) -join ', '))
    '{{SOURCE_KIND_CAP}}' = HE ($kind.Substring(0,1).ToUpper() + $kind.Substring(1)); '{{SOURCE_KIND}}' = HE $kind
    '{{VIEW_BUTTONS}}' = $viewButtons; '{{MODE_BUTTONS}}' = $modeButtons; '{{MODE_OPTIONS}}' = $modeOptions; '{{COLOR_INPUTS}}' = $colorInputs
    '{{HELP}}' = $sec.help; '{{TERRAIN_NOTE}}' = $sec.terrain; '{{ROADS_NOTE}}' = $sec.roads; '{{DATES}}' = $sec.dates; '{{ABOUT}}' = $sec.about
  }
  foreach($k in $tokens.Keys){ $t = $t.Replace($k, [string]$tokens[$k]) }
  $terrain = if(Test-Path "$d\terrain.js"){ Read-Text "$d\terrain.js" } else { '' }
  $dem     = if(Test-Path "$d\terrain-dem.js"){ Read-Text "$d\terrain-dem.js" } else { '' }
  $t = $t.Replace('/*__TERRAIN__*/', $terrain).Replace('/*__DEM__*/', $dem)
  $t = $t.Replace('/*__DATA__*/', "const MAP = $mapJson;`n" + (Read-Text "$d\data.js")).Replace('/*__APP__*/', $app)

  # 1. single offline file (no links to the other maps)
  $off = $t.Replace('{{HOME_LINK}}','').Replace('<!--__PWA_HEAD__-->','').Replace('<!--__PWA_SW__-->','')
  if($off -match '\{\{[A-Z_]+\}\}'){ throw "maps\${id}: unfilled placeholder $($Matches[0])" }
  Write-Text "$src\out\$($m.offlineFile)" $off

  # 2. web page: bible/steps/<id>/ (icons and sw.js stay at the site root, two levels up)
  New-Item -ItemType Directory -Force "$Maps\$id" | Out-Null
  $head = '<link rel="manifest" href="manifest.webmanifest"><link rel="apple-touch-icon" href="../../apple-touch-icon.png"><link rel="icon" href="../../icon-192.png">' +
          '<meta name="theme-color" content="#3f3224"><meta name="apple-mobile-web-app-capable" content="yes"><meta name="mobile-web-app-capable" content="yes">' +
          "<meta name=""apple-mobile-web-app-title"" content=""$(HE $m.shortName)"">"
  # one service worker for the whole site (scope = the site root); ask it to keep this map for offline use
  $sw = "<script>if('serviceWorker' in navigator && /^https?:/.test(location.protocol)){ navigator.serviceWorker.register('../../sw.js').then(function(){ return navigator.serviceWorker.ready; }).then(function(r){ if(r.active) r.active.postMessage({keep: location.href.split('#')[0].split('?')[0]}); }).catch(function(e){ console.warn('offline cache not available', e); }); }</script>"
  $web = $t.Replace('{{HOME_LINK}}','<a class="home" href="../" title="All Bible maps">&#8962;</a> ').Replace('<!--__PWA_HEAD__-->',$head).Replace('<!--__PWA_SW__-->',$sw)
  $web = $web.Replace('<button id="zfit"', '<button id="zhome" class="pl" title="All Bible maps" onclick="location.href=''../''">&#8962; All Bible maps</button>' + "`n      " + '<button id="zfit"')
  # phone layout: a home button always at the top of the map buttons (desktop has the house in the title)
  $web = $web.Replace('<div class="mapbtns">', '<div class="mapbtns">' + "`n      " + '<button id="zhomeic" title="All Bible maps" aria-label="All Bible maps" data-ic="&#8962;" onclick="location.href=''../''">&#8962;</button>')
  Write-Text "$Maps\$id\index.html" $web
  $manifest = [ordered]@{ name=$m.pageTitle; short_name=$m.shortName; description=$m.description; start_url='./'; scope='./'; display='standalone'
    background_color='#f8f2e4'; theme_color='#3f3224'
    icons=@(@{src='../../icon-192.png'; sizes='192x192'; type='image/png'; purpose='any maskable'}, @{src='../../icon-512.png'; sizes='512x512'; type='image/png'; purpose='any maskable'}) }
  Write-Text "$Maps\$id\manifest.webmanifest" ($manifest | ConvertTo-Json -Depth 4)
  # extra pages of a map (maps\<id>\pages\<slug>\index.html -> bible\steps\<id>\<slug>\), e.g. the walk-through of Beth Yahweh, the house of the LORD.
  # Each .js file beside the page fills its placeholder /*__NAME__*/ (horizon.js -> /*__HORIZON__*/).
  if(Test-Path "$d\pages"){
    foreach($pg in Get-ChildItem "$d\pages" -Directory){
      $ph = Read-Text "$($pg.FullName)\index.html"
      foreach($js in Get-ChildItem $pg.FullName -Filter *.js){ $ph = $ph.Replace("/*__$($js.BaseName.ToUpper())__*/", (Read-Text $js.FullName)) }
      $phead = '<link rel="manifest" href="../manifest.webmanifest"><link rel="apple-touch-icon" href="../../../apple-touch-icon.png"><link rel="icon" href="../../../icon-192.png"><meta name="theme-color" content="#1d150e">'
      $psw = "<script>if('serviceWorker' in navigator && /^https?:/.test(location.protocol)){ navigator.serviceWorker.register('../../../sw.js').then(function(){ return navigator.serviceWorker.ready; }).then(function(r){ if(r.active) r.active.postMessage({keep: location.href.split('#')[0].split('?')[0]}); }).catch(function(e){ console.warn('offline cache not available', e); }); }</script>"
      New-Item -ItemType Directory -Force "$Maps\$id\$($pg.Name)" | Out-Null
      Write-Text "$Maps\$id\$($pg.Name)\index.html" $ph.Replace('<!--__PWA_HEAD__-->',$phead).Replace('<!--__PWA_SW__-->',$psw)
      Write-Host "  page $id/$($pg.Name)/"
    }
  }
  $built += $id
  Write-Host "Built $id -> out\$($m.offlineFile) and bible\steps\$id\"
}

# 3. maps landing page (bible/steps/) from catalog.json
$cat = (Read-Text "$src\catalog.json") | ConvertFrom-Json
function Card($mp, $cls){
  $people = if($mp.people){ "<div class=""people"">$(HE $mp.people)</div>" } else { '' }
  if($built -contains $mp.slug){ "<a class=""card live $cls"" href=""$($mp.slug)/""><h3>$(HE $mp.title)</h3>$people<p>$(HE $mp.summary)</p><span class=""go"">Open map &rarr;</span></a>" }
  else { "<div class=""card soon $cls""><h3>$(HE $mp.title) <span class=""badge"">coming soon</span></h3>$people<p>$(HE $mp.summary)</p></div>" }
}
$body = ''
foreach($tst in @('Old Testament','New Testament')){
  $body += "<section><h2><span>$tst</span></h2>"
  foreach($g in ($cat.groups | Where-Object { $_.testament -eq $tst })){
    $body += "<h4><span>$(HE $g.name)</span></h4><div class=""grid"">" + (($g.maps | ForEach-Object { Card $_ '' }) -join '') + "</div>"
  }
  $body += "</section>"
}
# the early church and apologetics guides (bible/patristics and bible/apologetics, built by their own build.py) follow the New Testament
$body += '<section><h2><span>After the New Testament</span></h2><div class="grid"><a class="card live " href="../patristics/"><h3>The Early Church</h3><div class="people">Pentecost to Chalcedon, AD 30&ndash;451</div><p>A study guide to early church history: eras, key figures, councils and creeds, controversies, worship and the canon, with sources on every page.</p><span class="go">Open guide &rarr;</span></a><a class="card live " href="../apologetics/"><h3>Apologetics</h3><div class="people">From the apostles to today</div><p>A study guide to the defense of the faith: methods, arguments for God, the resurrection, the reliability of Scripture, objections and the great apologists, with sources on every page.</p><span class="go">Open guide &rarr;</span></a></div></section>'
$f = $cat.featured
$featured = Card ([pscustomobject]@{slug=$f.slug; title=$f.title; summary=$f.summary}) 'featured'
$landMap = (Read-Text "$src\landing-map.json").Trim()
$landing = @"
<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>$(HE $cat.title) &mdash; Bible Maps</title>
<meta name="description" content="$(HE $cat.subtitle)">
<link rel="manifest" href="manifest.webmanifest"><link rel="apple-touch-icon" href="../apple-touch-icon.png"><link rel="icon" href="../icon-192.png">
<meta name="theme-color" content="#3f3224">
<style>
*{box-sizing:border-box}
body{margin:0;background:#f8f2e4;color:#2b2118;font:16px/1.5 Georgia,'Times New Roman',serif}
header{background:#3f3224;color:#f8f2e4;padding:28px 20px 24px;text-align:center}
header h1{margin:0;font-size:30px;letter-spacing:.02em}
header .up{margin:0 0 10px;font:600 13px system-ui,sans-serif;text-align:left;max-width:1040px;margin-left:auto;margin-right:auto}
header .up a{color:#e8dcc0;text-decoration:none}
header .up a:hover{color:#fff;text-decoration:underline}
header p{margin:8px auto 0;max-width:640px;color:#e8dcc0}
main{max-width:1040px;margin:0 auto;padding:12px 16px 40px}
h2{font-size:22px;margin:30px 0 4px;border-bottom:2px solid #c8b68f;padding-bottom:4px}
h4{font:600 13px system-ui,sans-serif;text-transform:uppercase;letter-spacing:.08em;color:#7a6548;margin:18px 0 8px}
.grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(250px,1fr));gap:12px}
.card{display:block;background:#fffaf0;border:1px solid #d8c8a6;border-radius:10px;padding:14px 16px;color:inherit;text-decoration:none}
.card h3{margin:0 0 2px;font-size:19px}
.card p{margin:6px 0 0;font-size:14px;color:#5b4a36}
.card .people{font:13px system-ui,sans-serif;color:#7a6548}
.card.live{border-color:#a8895a;box-shadow:0 1px 3px rgba(60,40,20,.15)}
.card.live:hover{background:#fff4dc;border-color:#7a5b2e}
.card .go{display:inline-block;margin-top:8px;font:600 14px system-ui,sans-serif;color:#9b3a1f}
.card.soon{opacity:.72}
.badge{font:600 11px system-ui,sans-serif;text-transform:uppercase;letter-spacing:.06em;background:#e8dcc0;color:#6b5a45;border-radius:10px;padding:2px 8px;vertical-align:3px}
.card.featured{margin-top:20px;padding:20px 22px;border-width:2px}
.card.featured h3{font-size:26px}
.card.featured p{font-size:16px}
footer{max-width:1040px;margin:0 auto;padding:0 16px 30px;font-size:13px;color:#7a6548}
@media (max-width:520px){ header h1{font-size:24px} .grid{grid-template-columns:1fr} }
/* desktop: a relief map from Jerusalem to Mount Sinai pans along the old road as the page scrolls,
   and the map buttons wander down the page joined by one road, like Israel in the wilderness */
#bgmap{display:none}
@media (min-width:900px){
#bgmap{display:block;position:fixed;left:0;top:0;background:url(landing-map.jpg) 0 0/100% 100% no-repeat;opacity:.25;transform-origin:0 0;pointer-events:none;z-index:-1;will-change:transform}
.card{border-width:3px}
.card.featured{border-width:4px}
main.trail{position:relative}
main.trail .grid{display:block}
main.trail .card{position:relative;z-index:1;width:35%}
main.trail .grid .card+.card{margin-top:84px}
main.trail h4{position:relative;z-index:1;width:35%;margin:60px 0 8px}
main.trail h4 span{background:#f8f2e4;padding:1px 6px;border-radius:4px}
main.trail h2{text-align:center;border:0;margin:40px 0 10px;position:relative;z-index:1}
main.trail h2 span{background:#f8f2e4;border:3px solid #a8895a;border-radius:999px;padding:4px 20px}
main.trail .card.featured{width:62%;margin:20px auto 0}
#trail{position:absolute;left:0;top:0;pointer-events:none;z-index:0;overflow:visible}
}</style>
</head>
<body>
<div id="bgmap" aria-hidden="true"></div>
<header><p class="up"><a href="../">&larr; Home: maps, the early church, apologetics</a></p><h1>$(HE $cat.title)</h1><p>$(HE $cat.subtitle)</p></header>
<main>
$featured
$body
</main>
<script>
(function(){
  var mq=matchMedia('(min-width:900px)'), m=document.querySelector('main'), NS='http://www.w3.org/2000/svg', svg=null;
  var cards=[].slice.call(m.querySelectorAll('.card'));
  // where each map button sits across the page (0 = far left, 1 = far right): a wandering line, not a zigzag
  var F=[.04,.5,.94,.6,.16,.02,.45,.88,1,.55,.1,.48,.92,.62,.2,0,.42,.86,.55,.18];
  function place(on){
    var n=0;
    cards.forEach(function(c){
      if(c.classList.contains('featured')) return;
      var left=on ? (2+F[n++%F.length]*61)+'%' : '';
      c.style.marginLeft=left;
      if(!c.previousElementSibling){ var h=c.parentNode.previousElementSibling; if(h && h.tagName=='H4') h.style.marginLeft=left; }
    });
  }
  function box(c){ var r=c.getBoundingClientRect(), mr=m.getBoundingClientRect(); return {l:r.left-mr.left, t:r.top-mr.top, w:r.width, h:r.height, cx:r.left-mr.left+r.width/2}; }
  function draw(){
    if(!mq.matches){ m.classList.remove('trail'); place(false); if(svg) svg.style.display='none'; return; }
    m.classList.add('trail'); place(true);
    if(!svg){ svg=document.createElementNS(NS,'svg'); svg.id='trail'; svg.setAttribute('aria-hidden','true'); m.insertBefore(svg, m.firstChild); }
    svg.style.display='';
    var W=m.clientWidth, H=m.scrollHeight; svg.setAttribute('width',W); svg.setAttribute('height',H); svg.setAttribute('viewBox','0 0 '+W+' '+H);
    var d='';
    for(var i=0;i+1<cards.length;i++){
      // leave the bottom of one stop and come into the top of the next, aiming between them, with a gentle sway
      var A=box(cards[i]), B=box(cards[i+1]), mid=(A.cx+B.cx)/2;
      var ax=Math.min(A.l+A.w-34, Math.max(A.l+34, mid)), ay=A.t+A.h, bx=Math.min(B.l+B.w-34, Math.max(B.l+34, mid)), by=B.t;
      var k=Math.max(40,(by-ay)*.65), sw=(i%2?1:-1)*28;
      var c1x=ax+sw, c1y=ay+k, c2x=bx-sw, c2y=by-k;
      d+='M'+ax+' '+ay+'C'+c1x+' '+c1y+' '+c2x+' '+c2y+' '+bx+' '+by;
    }
    // an ancient track, not a paved road: trodden earth with ragged edges, worn footpaths along it and loose stones at its sides
    svg.innerHTML='<defs><filter id="worn" x="-2%" y="-1%" width="104%" height="102%"><feTurbulence type="fractalNoise" baseFrequency=".045" numOctaves="2" seed="3"/><feDisplacementMap in="SourceGraphic" scale="9"/></filter>'+
      '<filter id="grit" x="-2%" y="-1%" width="104%" height="102%"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="1" seed="5" result="n"/><feColorMatrix in="n" type="matrix" values="0 0 0 0 .45  0 0 0 0 .35  0 0 0 0 .22  0 0 0 -1.6 1.05"/><feComposite in2="SourceGraphic" operator="in"/><feMerge><feMergeNode in="SourceGraphic"/><feMergeNode/></feMerge></filter></defs>'+
      '<g fill="none" stroke-linecap="round" stroke-linejoin="round" filter="url(#worn)">'+
      '<path d="'+d+'" stroke="#b59a6c" stroke-width="25" opacity=".6"/>'+
      '<path d="'+d+'" stroke="#d2ba8a" stroke-width="16" filter="url(#grit)"/>'+
      '<path d="'+d+'" stroke="#a88859" stroke-width="2.2" stroke-dasharray="3 6 9 5 2 8" opacity=".55" transform="translate(-3 0)"/>'+
      '<path d="'+d+'" stroke="#a88859" stroke-width="1.8" stroke-dasharray="7 9 2 6 4 7" opacity=".5" transform="translate(3 1)"/></g><g id="stones"></g>';
    var road=svg.querySelector('path'), len=road.getTotalLength(), seed=11, rnd=function(){ seed=(seed*16807)%2147483647; return seed/2147483647; }, st='';
    for(var L=4; L<len-2; L+=9+rnd()*16){
      var p0=road.getPointAtLength(L), p1=road.getPointAtLength(Math.min(len,L+1)), nx=p0.y-p1.y, ny=p1.x-p0.x, nl=Math.hypot(nx,ny)||1, side=rnd()<.5?-1:1, off=side*(9+rnd()*6);
      st+='<ellipse cx="'+(p0.x+nx/nl*off).toFixed(1)+'" cy="'+(p0.y+ny/nl*off).toFixed(1)+'" rx="'+(1.3+rnd()*2.2).toFixed(1)+'" ry="'+(1+rnd()*1.5).toFixed(1)+'" fill="'+(rnd()<.5?'#9a8058':'#b8a07a')+'"/>';
    }
    svg.querySelector('#stones').innerHTML=st;
    pan();
  }
  // the background map: Jerusalem in the middle at the top of the page, then down the old road to Mount Sinai
  var LM=$landMap, bg=document.getElementById('bgmap'), R=LM.road, L=[0], busy=false;
  for(var j=1;j<R.length;j++) L.push(L[j-1]+Math.hypot(R[j][0]-R[j-1][0], R[j][1]-R[j-1][1]));
  bg.style.width=LM.w+'px'; bg.style.height=LM.h+'px';
  function pan(){
    busy=false; if(!mq.matches) return;
    var vw=innerWidth, vh=innerHeight, sc=Math.max(1.5, vw/LM.w, vh/LM.h), de=document.documentElement;
    var p=Math.min(1, Math.max(0, scrollY/Math.max(1, de.scrollHeight-vh))), t=p*L[L.length-1], j=1;
    while(j<R.length-1 && L[j]<t) j++;
    var u=Math.min(1,(t-L[j-1])/Math.max(1e-6, L[j]-L[j-1])), x=R[j-1][0]+(R[j][0]-R[j-1][0])*u, y=R[j-1][1]+(R[j][1]-R[j-1][1])*u;
    var tx=Math.min(0, Math.max(vw-LM.w*sc, vw/2-x*sc)), ty=Math.min(0, Math.max(vh-LM.h*sc, vh/2-y*sc));
    bg.style.transform='translate('+tx.toFixed(1)+'px,'+ty.toFixed(1)+'px) scale('+sc+')';
  }
  addEventListener('scroll', function(){ if(!busy){ busy=true; requestAnimationFrame(pan); } }, {passive:true});
  draw(); addEventListener('resize', draw); addEventListener('load', draw);
  if(document.fonts && document.fonts.ready) document.fonts.ready.then(draw);
})();</script>
<footer>Each map opens with a mobile or desktop layout and keeps working offline once opened. Places, roads and dates are best estimates; each map explains its sources.</footer>
<script>if('serviceWorker' in navigator && /^https?:/.test(location.protocol)){ navigator.serviceWorker.register('../sw.js').catch(function(e){ console.warn('offline cache not available', e); }); }</script>
</body>
</html>
"@
Write-Text "$Maps\index.html" $landing
Copy-Item "$src\landing-map.jpg" "$Maps\landing-map.jpg" -Force
$rootManifest = [ordered]@{ name='Footsteps Through Scripture'; short_name='Bible Maps'; description=$cat.subtitle; start_url='./'; scope='./'; display='standalone'
  background_color='#f8f2e4'; theme_color='#3f3224'
  icons=@(@{src='../icon-192.png'; sizes='192x192'; type='image/png'; purpose='any maskable'}, @{src='../icon-512.png'; sizes='512x512'; type='image/png'; purpose='any maskable'}) }
Write-Text "$Maps\manifest.webmanifest" ($rootManifest | ConvertTo-Json -Depth 4)
# the site hub at the root (Maps, the Early Church, Apologetics) is written by hand in hub\ and copied as it is
Copy-Item "$src\hub\index.html" "$Site\index.html" -Force
Copy-Item "$src\hub\manifest.webmanifest" "$Site\manifest.webmanifest" -Force
# old addresses (bible.technontheos.com/<map>/ and /maps/<map>/) redirect to /steps/<map>/
Copy-Item "$src\hub\_redirects" "$Site\_redirects" -Force

# 4. one offline cache for the site: the hub, the maps landing page and icons up front; each map page is kept when it is opened
$swjs = @"
// Offline cache for the Bible maps. The build stamps a new version so phones fetch the new pages.
const CACHE='footsteps-$ver';
const CORE=['./','manifest.webmanifest','steps/','steps/manifest.webmanifest','steps/landing-map.jpg','icon-192.png','icon-512.png','apple-touch-icon.png','favicon.ico'];
self.addEventListener('install',e=>{ e.waitUntil(caches.open(CACHE).then(c=>c.addAll(CORE)).then(()=>self.skipWaiting())); });
self.addEventListener('activate',e=>{ e.waitUntil((async()=>{
  // carry over map pages saved by the previous version (still readable offline; refreshed on the next online visit)
  const keep=await caches.open(CACHE);
  for(const k of await caches.keys()){ if(k===CACHE) continue;
    const old=await caches.open(k);
    for(const req of await old.keys()){ if(!(await keep.match(req))){ const r=await old.match(req); if(r) await keep.put(req,r); } }
    await caches.delete(k); }
  await self.clients.claim();
})()); });
self.addEventListener('message',e=>{ const u=e.data&&e.data.keep; if(u) e.waitUntil(caches.open(CACHE).then(c=>c.add(u)).catch(()=>{})); });
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET' || new URL(e.request.url).origin!==location.origin) return;
  // an old address (/<map>/ or /maps/<map>/ -> /steps/<map>/, see _redirects) comes back already redirected; a page may not be answered
  // with such a response, so send the browser a redirect of its own to the new address.
  // network first (so updates arrive), fall back to the saved copy when offline.
  // cache:'no-cache' makes the browser ask the server every time (a quick "not modified" when nothing changed),
  // so a phone never shows an older page from its own HTTP cache.
  e.respondWith(fetch(e.request.url,{cache:'no-cache',credentials:'same-origin'}).then(r=>{ if(r.redirected) return Response.redirect(r.url,301); if(r.ok){ const copy=r.clone(); caches.open(CACHE).then(c=>c.put(e.request,copy)); } return r; })
    .catch(()=>caches.match(e.request,{ignoreSearch:true}).then(m=>m||caches.match('./'))));
});
"@
Write-Text "$Site\sw.js" $swjs
Write-Text "$Site\.assetsignore" ".wrangler`n"

# icons: a parchment-and-ink emblem - a gold route through hills to a red stop
Add-Type -AssemblyName System.Drawing
function New-Icon($size, $path){
  $b = New-Object Drawing.Bitmap $size, $size; $g = [Drawing.Graphics]::FromImage($b)
  $g.SmoothingMode = 'AntiAlias'; $s = $size/512.0
  $g.Clear([Drawing.Color]::FromArgb(63,50,36))
  $hill = New-Object Drawing.SolidBrush ([Drawing.Color]::FromArgb(140,112,74))
  $g.FillPolygon($hill, [Drawing.PointF[]]@((New-Object Drawing.PointF (40*$s),(400*$s)),(New-Object Drawing.PointF (190*$s),(210*$s)),(New-Object Drawing.PointF (300*$s),(330*$s)),(New-Object Drawing.PointF (380*$s),(250*$s)),(New-Object Drawing.PointF (480*$s),(400*$s))))
  $water = New-Object Drawing.SolidBrush ([Drawing.Color]::FromArgb(150,196,224))
  $g.FillEllipse($water, 300*$s, 120*$s, 70*$s, 95*$s)
  $pen = New-Object Drawing.Pen ([Drawing.Color]::FromArgb(232,190,90)), (20*$s); $pen.StartCap='Round'; $pen.EndCap='Round'; $pen.LineJoin='Round'
  $g.DrawLines($pen, [Drawing.PointF[]]@((New-Object Drawing.PointF (110*$s),(430*$s)),(New-Object Drawing.PointF (170*$s),(330*$s)),(New-Object Drawing.PointF (250*$s),(300*$s)),(New-Object Drawing.PointF (290*$s),(200*$s)),(New-Object Drawing.PointF (330*$s),(165*$s))))
  $dot = New-Object Drawing.SolidBrush ([Drawing.Color]::FromArgb(192,57,43)); $ring = New-Object Drawing.Pen ([Drawing.Color]::FromArgb(248,242,228)), (10*$s)
  $g.FillEllipse($dot, 80*$s, 400*$s, 64*$s, 64*$s); $g.DrawEllipse($ring, 80*$s, 400*$s, 64*$s, 64*$s)
  $b.Save($path, [Drawing.Imaging.ImageFormat]::Png); $g.Dispose(); $b.Dispose()
}
New-Icon 512 "$Site\icon-512.png"; New-Icon 192 "$Site\icon-192.png"; New-Icon 180 "$Site\apple-touch-icon.png"
# favicon.ico (browsers ask for it at the site root): the same icon at 16, 32 and 48 px, each stored as PNG inside the ICO
$icoSizes = 16,32,48; $pngs = foreach($z in $icoSizes){ $tmp = [IO.Path]::GetTempFileName(); New-Icon $z $tmp; ,([IO.File]::ReadAllBytes($tmp)); Remove-Item $tmp }
$ms = New-Object IO.MemoryStream; $bw = New-Object IO.BinaryWriter $ms
$bw.Write([uint16]0); $bw.Write([uint16]1); $bw.Write([uint16]$icoSizes.Count)
$off = 6 + 16*$icoSizes.Count
for($k=0; $k -lt $icoSizes.Count; $k++){ $z=$icoSizes[$k]; $bw.Write([byte]$z); $bw.Write([byte]$z); $bw.Write([byte]0); $bw.Write([byte]0); $bw.Write([uint16]1); $bw.Write([uint16]32); $bw.Write([uint32]$pngs[$k].Length); $bw.Write([uint32]$off); $off += $pngs[$k].Length }
foreach($p in $pngs){ $bw.Write([byte[]]$p) }
$bw.Flush(); [IO.File]::WriteAllBytes("$Site\favicon.ico", $ms.ToArray()); $bw.Dispose()
Write-Host "Built landing page and offline cache in $Site ($($built.Count) map(s): $($built -join ', '))"
