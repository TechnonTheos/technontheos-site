# Bible maps: sources

Built pages go to `../bible/` and are served at **bible.technontheos.com** (and technontheos.com/bible/).
This folder is kept off the public site by the root `.assetsignore`.

```
bible-src/
  build.ps1        builds every map, the landing page and the offline cache
  catalog.json     the landing page: every planned map, grouped by Old/New Testament
  engine/          shared by all maps: template.html (page) and app.js (map, routes, terrain, Play, search, 3D, mobile)
  tools/           make-dem.ps1 (elevation data), make-terrain.ps1 (relief pictures), check-greek.py, check-hebrew.py (Jesus map),
                   check-map.py (Hebrew/Greek check for every other map, set up by the map's check.json)
  maps/<slug>/     one folder per map; the folder name is the web address: bible.technontheos.com/<slug>/
  out/             single offline files (not committed)
```

## A map folder

| File | What it holds |
|---|---|
| `map.json` | Titles, the sources (books or people) with colours and chapter counts, the "All" name, map centre and bounds, quick views, the crowded city, search hint |
| `data.js` | `PLACES`, `NAMES`, `H` (events in order), `TRACKS` (each source's own passages), `OTHER`, `DATES`, `PERIODS`, `GEO`, `REGION_LABELS`, `FEATURE_LABELS`, `ROADS`, boat data; optional `TIMELINE(minY,maxY,sh)` for uneven timeline bands |
| `page.html` | Footer text, in sections marked `<!--@help-->`, `<!--@terrain-->`, `<!--@roads-->`, `<!--@dates-->`, `<!--@about-->` |
| `terrain-dem.js` | Elevation data for the GPU terrain (`tools/make-dem.ps1` from a patch plan such as `maps/jesus/terrain-plan.py`) |
| `terrain.js` | Optional small relief pictures shown while the terrain loads |
| `check.json` | For tools/check-map.py: the Strong's numbers of each place name and the key word of each other reference |
| `Verification-Report.md` | Results of the Greek/Hebrew checks |
| `pages/<slug>/index.html` | Optional extra pages built to bible/<map>/<slug>/ (e.g. the 3D walk-through of Beth Yahweh, the house of the LORD); each .js file beside it fills its `/*__NAME__*/` placeholder. map.json `links` puts a button on the steps it belongs to. |

`maps/jesus/` is the complete example. In combined maps (Patriarchs, Judges, Exile and Return) the sources are
the people instead of books, so each person gets a colour and their own route, and "All" shows them together.

## Build and publish

```powershell
& "bible-src\build.ps1"
```

Then check at phone and desktop sizes, commit `bible/` and `bible-src/`, and push to `main`.
Cloudflare redeploys bible.technontheos.com (Worker `technontheos-bible`) about a minute later.
A map listed in `catalog.json` shows "coming soon" on the landing page until its folder exists.
