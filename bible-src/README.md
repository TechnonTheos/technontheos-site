# Bible maps: sources

Built pages go to `../bible/` and are served at **bible.technontheos.com** (and technontheos.com/bible/).
The site root is a hub with three sections: the maps at **/steps/**, the early church guide at **/patristics/**, and
the apologetics guide at **/apologetics/**, and the canon and manuscripts guide at **/canon/**. The icons, `favicon.ico` and the offline cache `sw.js` stay at the root so they cover every section.

```
bible/
  index.html, manifest.webmanifest   the hub (written by hand in hub/, copied by build.ps1)
  _redirects                          old map addresses (/<map>/ and /maps/<map>/) -> /steps/<map>/ (from hub/_redirects; Cloudflare reads it)
  steps/                              the maps landing page and every map (built by build.ps1)
  patristics/                         the early church guide (built by patristics/build.py)
  apologetics/                        the apologetics guide (built by apologetics/build.py)
  canon/                              the canon and manuscripts guide (built by canon/build.py)
  reading/                            the daily reading plan (built by reading/build.py)
```
This folder is kept off the public site by the root `.assetsignore`.

```
bible-src/
  build.ps1        builds every map, the landing page and the offline cache
  catalog.json     the landing page: every planned map, grouped by Old/New Testament
  engine/          shared by all maps: template.html (page) and app.js (map, routes, terrain, Play, search, 3D, mobile)
  tools/           make-dem.ps1 (elevation data; make-dem.py does the same without Windows), make-terrain.ps1 (relief pictures), check-greek.py, check-hebrew.py (Jesus map),
                   check-map.py (Hebrew/Greek check for every other map, set up by the map's check.json),
                   route-audit.html, route-fit.html, apply-route-fit.py (roads and voyages against water and cliffs; below),
                   text-check.py (each move against the Hebrew and Greek of its passage),
                   coverage.py + people.json (every verse in the Bible naming a map's people that the map doesn't list yet)
  hub/             the site hub page (index.html, manifest.webmanifest) and _redirects, copied as they are to ../bible/
  reading/         the daily reading plan: make-plan.py (365 days in two tracks, and the maps each day touches) -> plan.json;
                   build.py puts plan.json into page.html -> ../bible/reading/index.html. Re-run both after adding a map.
  people/          the "Everyone Else" page (tools/people-map.py builds it into ../bible/steps/people/)
  maps/<slug>/     one folder per map; the folder name is the web address: bible.technontheos.com/steps/<slug>/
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
| `Coverage-Report.md` | From tools/coverage.py: every verse in the Bible that names the map's people but isn't on the map yet |
| `pages/<slug>/index.html` | Optional extra pages built to bible/steps/<map>/<slug>/ (e.g. the 3D walk-through of Beth Yahweh, the house of the LORD); each .js file beside it fills its `/*__NAME__*/` placeholder. map.json `links` puts a button on the steps it belongs to. |

`maps/jesus/` is the complete example. In combined maps (Patriarchs, Judges, Exile and Return) the sources are
the people instead of books, so each person gets a colour and their own route, and "All" shows them together.

## Roads and voyages

Each move is drawn along `ROADS` (best guess); a voyage between two places in `LAKESIDE` sails, and two ports
with no road between them are joined by sea. A road written as a few straight waypoints can cut across a bay or
down a cliff, so after adding or changing roads, build and serve the site root locally
(`python -m http.server 8766`), then:

1. Open `/bible-src/tools/route-audit.html` (optionally `?maps=jesus,paul`). It lists every leg that walks
   through water, sails over land, climbs more than 30% over 400 m, or has no road, using each map's own
   elevation data (the same test that colours water on the map).
2. Run a save endpoint on 127.0.0.1:8767 (it stores each POST body under `?name=`), open
   `/bible-src/tools/route-fit.html?maps=...`, then `python -I tools/apply-route-fit.py <folder>`.
   Segments that fail are re-traced along the easiest ground (valleys, passes, grades under about 25%, away
   from the water's edge); voyages are traced around the land into `SEA_ROUTES`, with the walk to and from an
   inland city's port drawn on foot. Segments that pass are left exactly as written. A crossing drawn by hand
   in `SEA_ROUTES_FIXED` (the Red Sea crossing in `maps/moses`, shore to shore) is used first and never re-traced.
3. Build again and re-run the audit.
4. Check the moves against the words: `tools/text-check.py` (see its header) compares each step's Hebrew or
   Greek with the drawn leg: "went up/down" against the climb, boats and ships, "the other side", sea,
   mountain and wilderness settings, and long moves with no verb of travel. Most of what it lists are idioms
   or other people's moves; read each one.

An `H` entry can stop a line being drawn: `appear:1` (a vision or appearance, no journey into it), `start:1`
(a traveler setting out from a new place, e.g. Ezra from Babylon) and `aside:1` (an event elsewhere that nobody
on the map travels to, e.g. the archive search at Ecbatana: no journey into it, and the next move starts from
the place before it).

## Coverage against the whole Bible

`check-map.py` confirms that every reference on a map is real. `coverage.py` works the other way: it reads every
verse of the Hebrew Bible (OSHB `wlc/*.xml`) and the Greek New Testament (MorphGNT `*.txt`), finds each verse that
names a map's people (Strong's numbers and Greek lemmas in `tools/people.json`), and lists those that aren't inside
a route passage or an other reference.

```
python -I bible-src/tools/coverage.py <hb dir> <gnt dir> bible-src/maps
```

It writes `maps/<map>/Coverage-Report.md` and the summary `maps/Coverage-Baseline.md`. The lists as they stood on
2026-12-15 are saved in `maps/coverage-baseline.json`; later runs mark any verse that wasn't in it as **new**, which
is how a new map, a new person in `people.json` or a removed reference shows up. After reviewing, save the current
lists as the new baseline with `--update-baseline`. A name search lists everyone with that name and misses verses
that don't use the name, so every list still needs a reader. For a new map, add its people to `people.json`.

Everyone else gets two lists: `maps/Other-OT-People.md` and `maps/Other-NT-People.md`, every named person in the Bible
who has no map yet, with every verse that names them (and `maps/other-people.json` with the same lists for scripts).
Who is who comes from STEPBible's TIPNR (Translators Individualised Proper Names with all References, Tyndale House,
CC BY 4.0), which tells apart people who share a name. Download it from github.com/STEPBible/STEPBible-Data ("Proper
Nouns" folder); its licence asks that it not be copied elsewhere, so it isn't in this repository. Each verse is read
in the Hebrew or Greek to confirm the name is there. When a map is added, list its people's TIPNR names under `tipnr`
in `people.json` so they leave these lists.

```
python -I bible-src/tools/other-people.py "<TIPNR file>" <hb dir> <gnt dir> bible-src/maps
```

## The "Everyone Else" map

`bible/steps/people/` puts everyone in those two lists on one relief map: search or pick a person, and the map shows
every place named in the same verse as them, sized by how many of their verses name it, with every verse listed
(linked to the LSB) and the places in each. Where each place is comes from TIPNR's place records; places it leaves
unlocated, Ophir and Uphaz (location unknown), and the Holy Place and Most Holy Place (rooms, not places) are left off.
A place named beside someone may be where they were or only mentioned with them, and the page says so.

The page is `people/index.html` (written by hand); `tools/people-map.py` writes its data and copies it and the relief
pictures into `bible/steps/people/`. The pictures (the Bible world, the Near East from Italy to Persia, and the land of
Israel) come from `tools/people-relief.py`, which downloads the same SRTM terrain tiles as `make-dem.ps1` and shades
them with the terrain maps' colours. build.ps1 doesn't build this page; it only adds its card to the maps page.

```
python -I bible-src/tools/people-relief.py <tile cache dir> <relief dir>
python -I bible-src/tools/people-map.py "<TIPNR file>" bible-src/maps <relief dir> bible/steps/people
```

## Build and publish

```powershell
& "bible-src\build.ps1"
```

Then check at phone and desktop sizes, commit `bible/` and `bible-src/`, and push to `main`.
Cloudflare redeploys bible.technontheos.com (Worker `technontheos-bible`) about a minute later.
A map listed in `catalog.json` shows "coming soon" on the landing page until its folder exists.
When you add a map, add its two lines to `hub/_redirects` only if it was ever published at the old root address; new maps don't need them.

## Patristics (early church history)

`patristics/` builds the guide at **bible.technontheos.com/patristics/** (Pentecost to Chalcedon). It is separate
from the maps and has its own small builder:

```
python -I bible-src/patristics/build.py
```

`site.json` lists every planned page in menu order; `pages/index.html` is the hub and `pages/<section>/<slug>.html`
each page. A page without a source file shows "soon" in the menu. In page sources, `[[Acts 2:1-4]]` links the
passage in the Legacy Standard Bible (read.lsbible.org) and `{{n: ...}}` makes a numbered footnote. The text font is Merriweather (SIL OFL), served from `fonts/` so it works offline.

## Apologetics

`apologetics/` builds the guide at **bible.technontheos.com/apologetics/** the same way:

```
python -I bible-src/apologetics/build.py
```

It uses the Patristics stylesheet and font for layout and navigation (`../patristics/patristics.css`), then
`apologetics.css` turns the page into a cut limestone cornerstone (Matt. 21:42) in place of the papyrus scroll.
Page sources use the same `[[...]]` and `{{n: ...}}` markup. A link to another page of the guide that is not written
yet is shown as plain text until it is.

## Canon and manuscripts

`canon/` builds the guide at **bible.technontheos.com/canon/** (how the Old and New Testaments were received and
copied: the canons, the Masoretic Text, the Dead Sea Scrolls, the Septuagint, the papyri and codices, textual
criticism and the English Bible) the same way:

```
python -I bible-src/canon/build.py
```

It uses the Patristics stylesheet and font (`../patristics/patristics.css`), then `canon.css` turns each page into a
column of a Qumran leather scroll (stitched seam, torn edges, the unread part rolled at the left); the first page of
a visit unrolls it from right to left. Page sources use the
same `[[...]]`, `{{n: ...}}` and `{{cards:<section>}}` markup; `<span class="he" lang="he">` sets Hebrew right to left.
Its hub opens with Isaiah 40:8 in Hebrew and 1 Peter 1:25 in Greek capitals.
