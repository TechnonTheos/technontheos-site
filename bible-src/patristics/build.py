"""Builds the Patristics guide (bible.technontheos.com/patristics/).

    python -I bible-src/patristics/build.py

Reads site.json (every planned page, in order) and pages/**.html (the pages written so far), and writes
../../bible/patristics/. A page whose source file does not exist yet shows as "coming soon" in the menu.

Each source page starts with one HTML comment holding JSON: {"title": ..., "lead": ..., "toc": [[id, label], ...]}.
In the body:
  [[Acts 2:1-4]]           a link to that passage in the Legacy Standard Bible (read.lsbible.org)
  [[Acts 2:1-4|Acts 2]]    the same, with other link text
  {{n: note text}}         a numbered footnote; the notes are listed where {{notes}} stands
"""
import html, json, pathlib, re, shutil, urllib.parse

HERE = pathlib.Path(__file__).resolve().parent
OUT = HERE.parent.parent / "bible" / "patristics"
SITE = json.loads((HERE / "site.json").read_text(encoding="utf-8"))


def lsb(m):
    ref, _, label = m.group(1).partition("|")
    q = urllib.parse.quote_plus(ref.strip(), safe=":")
    text = label or ref.replace("-", "–")
    return f'<a class="ref" href="https://read.lsbible.org/?q={q}" target="_blank" rel="noopener" title="Read {html.escape(ref)} (LSB)">{text}</a>'


def notes(body):
    found = []

    def take(m):
        found.append(m.group(1).strip())
        n = len(found)
        return f'<sup class="fn"><a href="#n{n}" id="r{n}">{n}</a></sup>'

    body = re.sub(r"\{\{n:(.*?)\}\}", take, body, flags=re.S)
    items = "".join(f'<li id="n{i}">{t} <a href="#r{i}" class="back" aria-label="Back to text">↩</a></li>' for i, t in enumerate(found, 1))
    return body.replace("{{notes}}", f'<ol class="notes">{items}</ol>')


def src(section, slug):
    return HERE / "pages" / section / f"{slug}.html"


def url(section, slug, depth):
    up = "../" * depth
    return f"{up}{section}/{slug}/" if section else up or "./"


def menu(depth, here):
    parts = []
    for s in SITE["sections"]:
        links = []
        for p in s["pages"]:
            live = src(s["id"], p["slug"]).exists()
            name = html.escape(p["name"])
            d = f' <span class="d">{p["dates"]}</span>' if p.get("dates") else ""
            cur = ' aria-current="page"' if here == (s["id"], p["slug"]) else ""
            links.append(f'<li><a href="{url(s["id"], p["slug"], depth)}"{cur}>{name}{d}</a></li>' if live
                         else f'<li class="soon"><span>{name}{d} <em>soon</em></span></li>')
        open_ = " open" if here and here[0] == s["id"] else ""
        parts.append(f'<details class="sec"{open_}><summary>{s["name"]}</summary><ul>{"".join(links)}</ul></details>')
    return "".join(parts)


def cards(section, depth):
    s = next(s for s in SITE["sections"] if s["id"] == section)
    out = []
    for p in s["pages"]:
        live = src(section, p["slug"]).exists()
        d = f'<p class="d">{p["dates"]}</p>' if p.get("dates") else ""
        b = f'<p>{p["blurb"]}</p>' if p.get("blurb") else ""
        if live:
            out.append(f'<a class="card" href="{url(section, p["slug"], depth)}"><h3>{html.escape(p["name"])}</h3>{d}{b}<span class="go">Read \u2192</span></a>')
        else:
            out.append(f'<div class="card"><span class="tag">soon</span><h3>{html.escape(p["name"])}</h3>{d}{b}</div>')
    return f'<div class="cards">{"".join(out)}</div>'


def neighbours(section, slug, depth):
    pages = next(s["pages"] for s in SITE["sections"] if s["id"] == section)
    i = [p["slug"] for p in pages].index(slug)
    out = []
    for j, cls, arrow in ((i - 1, "prev", "← Previous"), (i + 1, "next", "Next →")):
        if 0 <= j < len(pages):
            p = pages[j]
            live = src(section, p["slug"]).exists()
            inner = f'<small>{arrow}</small>{html.escape(p["name"])}' + (f' <span class="d">{p["dates"]}</span>' if p.get("dates") else "")
            out.append(f'<a class="{cls}" href="{url(section, p["slug"], depth)}">{inner}</a>' if live
                       else f'<span class="{cls} soon">{inner}<em>coming soon</em></span>')
        else:
            out.append("<span></span>")
    return f'<nav class="pn" aria-label="Previous and next">{"".join(out)}</nav>'


def plain(s):
    return re.sub(r"\s+", " ", re.sub(r"<[^>]+>", "", html.unescape(s))).strip()


def allbiblio(depth):
    """Every bibliography entry on every page, merged, sorted by author, with links back to the pages that cite it."""
    found = {}
    for s in SITE["sections"]:
        for p in s["pages"]:
            f = src(s["id"], p["slug"])
            if s["id"] == "sources" or not f.exists():
                continue
            for ul in re.findall(r'<ul class="biblio">(.*?)</ul>', read(f)[1], re.S):
                for li in re.findall(r"<li>(.*?)</li>", ul, re.S):
                    # the same work cited in fuller or shorter form on different pages: key on author and main title
                    m = re.match(r"(.*?)<i>(.*?)</i>[\s.]*((?:Part|Vol\.) \w+)?", li, re.S)
                    key = plain(m.group(1) + m.group(2).split(":")[0] + (m.group(3) or "")) if m else plain(li)
                    key = re.sub(r"[^a-z0-9]", "", key.lower())
                    e = found.setdefault(key, [li, []])
                    if len(li) > len(e[0]):  # keep the fullest form of the entry
                        e[0] = li
                    if (s["id"], p) not in e[1]:
                        e[1].append((s["id"], p))
    out, letter = [], ""
    for key, (li, pages) in sorted(found.items(), key=lambda kv: plain(kv[1][0]).lower()):
        first = plain(li)[:1].upper()
        if first != letter:
            if letter:
                out.append("</ul>")
            letter = first
            out.append(f'<h3 id="bib-{letter.lower()}">{letter}</h3><ul class="biblio">')
        cited = ", ".join(f'<a href="{url(sec, p["slug"], depth)}">{p["name"]}</a>' for sec, p in pages)
        out.append(f'<li>{li}<span class="cited">Cited in: {cited}</span></li>')
    out.append("</ul>")
    return f'<p class="bibcount">{len(found)} works cited across the guide.</p>' + "".join(out)


def page(meta, body, section=None, slug=None):
    depth = 2 if section else 0
    up = "../" * depth
    hub = up or "./"
    sec = next((s for s in SITE["sections"] if s["id"] == section), None)
    crumbs = f'<a href="{up}../">Footsteps Through Scripture</a> › <a href="{hub}">Patristics</a>'
    if sec:
        crumbs += f' › {sec["name"]} › <span aria-current="page">{html.escape(meta["title"])}</span>'
    toc = ""
    if meta.get("toc"):
        toc = '<aside class="toc"><b>On this page</b><ol>' + "".join(f'<li><a href="#{i}">{l}</a></li>' for i, l in meta["toc"]) + "</ol></aside>"
    pn = neighbours(section, slug, depth) if section else ""
    body = re.sub(r"\{\{cards:(\w+)\}\}", lambda m: cards(m.group(1), depth), body)
    if "{{allbiblio}}" in body:
        body = body.replace("{{allbiblio}}", allbiblio(depth))
    body = re.sub(r"\[\[(.+?)\]\]", lsb, body)
    if section:  # a link to a page in the same section that is not written yet stays as plain text until it is
        body = re.sub(r'<a href="\.\./([\w-]+)/">(.*?)</a>', lambda m: m.group(0) if src(section, m.group(1)).exists() else m.group(2), body)
    body = notes(body)
    title = meta["title"] + (" — Patristics" if section else "")
    lead = f'<p class="lead">{meta["lead"]}</p>' if meta.get("lead") else ""
    return f"""<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{html.escape(title)}</title>
<meta name="description" content="{html.escape(meta.get('description', SITE['subtitle']))}">
<meta name="theme-color" content="#3f3224">
<link rel="icon" href="{up}../icon-192.png">
<link rel="stylesheet" href="{up}patristics.css">
</head>
<body>
<header class="bar"><a class="home" href="{hub}">Patristics</a><span class="sub">{SITE['subtitle']}</span>
<button class="mbtn" aria-expanded="false" aria-controls="menu">Menu</button></header>
<div class="scroll"><div class="roller right" aria-hidden="true"></div><div class="roller left" aria-hidden="true"></div><div class="sheet">
<div class="wrap{' has-toc' if toc else ''}">
<nav id="menu" class="menu" aria-label="Sections"><a class="hublink" href="{hub}">Overview &amp; timeline</a>{menu(depth, (section, slug) if section else None)}</nav>
<main>
<p class="crumbs">{crumbs}</p>
<h1>{meta['title']}</h1>
{lead}
{pn.replace('class="pn"', 'class="pn top"') if pn else ''}
{body}
{pn}
</main>
{toc}
</div>
</div></div>
<script>
// open the scroll the way a Hebrew scroll is opened: Hebrew is read from right to left, so the text begins at the
// right-hand roller and the left-hand roller is unwound leftward. It opens on the overview page, and on a page reached
// from the overview (its section menu or cards); moving between pages inside the guide, and readers who ask for
// less motion, see it already open.
(function(){{var s=document.querySelector('.scroll'),sh=s.querySelector('.sheet'),lr=s.querySelector('.roller.left');
if(matchMedia('(prefers-reduced-motion: reduce)').matches) return;
function dir(u){{ return u.pathname.replace(/index[.]html$/,''); }}
var hub=dir(new URL(document.querySelector('.bar .home').href)), from=null;
try{{ var r=new URL(document.referrer); if(r.origin===location.origin) from=dir(r); }}catch(e){{}}
if(dir(location)!==hub && from!==hub) return;
var W=sh.offsetWidth, run=W-lr.offsetWidth-4, dur=1700, t0=0;
function set(e){{ var tx=run*(1-e); sh.style.clipPath='inset(0 0 0 '+Math.max(0,tx)+'px)';
  lr.style.transform='translateX('+tx+'px) scaleX('+(1+.35*(1-e))+')'; }}
set(0); s.classList.add('rolling');
function step(t){{ if(!t0) t0=t; var k=Math.min(1,(t-t0)/dur), e=k<.5?4*k*k*k:1-Math.pow(-2*k+2,3)/2; set(e);
  if(k<1) requestAnimationFrame(step); else {{ sh.style.clipPath=''; lr.style.transform=''; s.classList.remove('rolling'); }} }}
setTimeout(function(){{requestAnimationFrame(step);}},250);
}})();
</script>
<footer>Scripture references link to the Legacy Standard Bible at <a href="https://read.lsbible.org/" target="_blank" rel="noopener">read.lsbible.org</a>; short phrases quoted in the text are the guide's own renderings, so follow the link for the LSB wording.
Dates marked c. are approximate; where scholars disagree, each page says so and names who holds which view.
&middot; <a href="{up}../steps/">Following Their Footsteps</a> &middot; <a href="https://technontheos.com/">technontheos.com</a></footer>
<script>
(function(){{var b=document.querySelector('.mbtn'),m=document.getElementById('menu');
b.addEventListener('click',function(){{var o=m.classList.toggle('open');b.setAttribute('aria-expanded',o);}});}})();
</script>
</body>
</html>
"""


def read(path):
    text = path.read_text(encoding="utf-8")
    m = re.match(r"\s*<!--(.*?)-->", text, re.S)
    return json.loads(m.group(1)), text[m.end():]


def main():
    if OUT.exists():
        shutil.rmtree(OUT)
    OUT.mkdir(parents=True)
    shutil.copy(HERE / "patristics.css", OUT / "patristics.css")
    shutil.copytree(HERE / "fonts", OUT / "fonts")
    meta, body = read(HERE / "pages" / "index.html")
    (OUT / "index.html").write_text(page(meta, body), encoding="utf-8")
    n = 1
    for s in SITE["sections"]:
        for p in s["pages"]:
            f = src(s["id"], p["slug"])
            if f.exists():
                meta, body = read(f)
                d = OUT / s["id"] / p["slug"]
                d.mkdir(parents=True)
                (d / "index.html").write_text(page(meta, body, s["id"], p["slug"]), encoding="utf-8")
                n += 1
    print(f"Built {n} page(s) -> {OUT}")


if __name__ == "__main__":
    main()
