# Builds two things from template.html + terrain.js + terrain-dem.js + data.js + app.js:
#   1. Footsteps-of-Jesus-Map.html  - the single offline file (open it in any browser)
#   2. ..\bible\                    - the same map as an installable offline web app (bible.technontheos.com)
param([string]$Site = "$PSScriptRoot\..\bible")
$d = $PSScriptRoot
$t = [IO.File]::ReadAllText("$d\template.html")
$t = $t.Replace('/*__TERRAIN__*/', [IO.File]::ReadAllText("$d\terrain.js"))
$t = $t.Replace('/*__DEM__*/', [IO.File]::ReadAllText("$d\terrain-dem.js"))
$t = $t.Replace('/*__DATA__*/', [IO.File]::ReadAllText("$d\data.js")).Replace('/*__APP__*/', [IO.File]::ReadAllText("$d\app.js"))
$enc = New-Object Text.UTF8Encoding $false

# 1. single offline file
[IO.File]::WriteAllText("$d\Footsteps-of-Jesus-Map.html", $t.Replace('<!--__PWA_HEAD__-->','').Replace('<!--__PWA_SW__-->',''), $enc)
Write-Host "Built Footsteps-of-Jesus-Map.html"

# 2. web app: manifest, offline cache (service worker) and icons
New-Item -ItemType Directory -Force $Site | Out-Null
$head = '<link rel="manifest" href="manifest.webmanifest"><link rel="apple-touch-icon" href="apple-touch-icon.png"><link rel="icon" href="icon-192.png">' +
        '<meta name="theme-color" content="#3f3224"><meta name="apple-mobile-web-app-capable" content="yes"><meta name="mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-title" content="Footsteps">'
$sw = "<script>if('serviceWorker' in navigator && /^https?:/.test(location.protocol)){ navigator.serviceWorker.register('sw.js').catch(function(e){ console.warn('offline cache not available', e); }); }</script>"
[IO.File]::WriteAllText("$Site\index.html", $t.Replace('<!--__PWA_HEAD__-->',$head).Replace('<!--__PWA_SW__-->',$sw), $enc)
$ver = (Get-Date -Format 'yyyyMMddHHmm')
$swjs = @"
// Offline cache for the Footsteps of Jesus map. Bump the version to make phones fetch the new map.
const CACHE='footsteps-$ver';
const FILES=['./','index.html','manifest.webmanifest','icon-192.png','icon-512.png','apple-touch-icon.png'];
self.addEventListener('install',e=>{ e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting())); });
self.addEventListener('activate',e=>{ e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())); });
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET') return;
  // network first (so updates arrive), fall back to the saved copy when offline
  e.respondWith(fetch(e.request).then(r=>{ const copy=r.clone(); caches.open(CACHE).then(c=>c.put(e.request,copy)); return r; })
    .catch(()=>caches.match(e.request,{ignoreSearch:true}).then(m=>m||caches.match('index.html'))));
});
"@
[IO.File]::WriteAllText("$Site\sw.js", $swjs, $enc)
$manifest = @'
{
  "name": "Footsteps of Jesus — Gospel Map",
  "short_name": "Footsteps",
  "description": "Follow where Jesus was, passage by passage, on a terrain map of the Holy Land. Works offline.",
  "start_url": "./",
  "scope": "./",
  "display": "standalone",
  "background_color": "#f8f2e4",
  "theme_color": "#3f3224",
  "icons": [
    { "src": "icon-192.png", "sizes": "192x192", "type": "image/png", "purpose": "any maskable" },
    { "src": "icon-512.png", "sizes": "512x512", "type": "image/png", "purpose": "any maskable" }
  ]
}
'@
[IO.File]::WriteAllText("$Site\manifest.webmanifest", $manifest, $enc)
[IO.File]::WriteAllText("$Site\.assetsignore", ".wrangler`n", $enc)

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
Write-Host "Built web app in $Site"
