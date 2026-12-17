"""Builds the Apologetics guide (bible.technontheos.com/apologetics/).

    python -I bible-src/apologetics/build.py

It builds on the Patristics guide's stylesheet and Merriweather font (../patristics/patristics.css) for layout and
navigation, and apologetics.css replaces the papyrus scroll with a cut limestone cornerstone (Matt. 21:42).

Reads site.json (every planned page, in order) and pages/**.html (the pages written so far), and writes
../../bible/apologetics/. A page whose source file does not exist yet shows as "coming soon" in the menu.

Each source page starts with one HTML comment holding JSON: {"title": ..., "lead": ..., "toc": [[id, label], ...]}.
In the body:
  [[Acts 2:1-4]]           a link to that passage in the Legacy Standard Bible (read.lsbible.org)
  [[Acts 2:1-4|Acts 2]]    the same, with other link text
  {{n: note text}}         a numbered footnote; the notes are listed where {{notes}} stands
"""
import html, json, pathlib, re, shutil, urllib.parse

HERE = pathlib.Path(__file__).resolve().parent
OUT = HERE.parent.parent / "bible" / "apologetics"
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
    crumbs = f'<a href="{up}../">Footsteps Through Scripture</a> › <a href="{hub}">Apologetics</a>'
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
    # a link to a page of this guide that is not written yet stays as plain text until it is
    if section:
        body = re.sub(r'<a href="\.\./([\w-]+)/">(.*?)</a>', lambda m: m.group(0) if src(section, m.group(1)).exists() else m.group(2), body)
    ids = {s["id"] for s in SITE["sections"]}
    body = re.sub(r'<a href="' + re.escape(up) + r'([\w-]+)/([\w-]+)/">(.*?)</a>',
                  lambda m: m.group(0) if m.group(1) not in ids or src(m.group(1), m.group(2)).exists() else m.group(3), body)
    body = notes(body)
    title = meta["title"] + (" — Apologetics" if section else "")
    lead = f'<p class="lead">{meta["lead"]}</p>' if meta.get("lead") else ""
    return f"""<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{html.escape(title)}</title>
<meta name="description" content="{html.escape(meta.get('description', SITE['subtitle']))}">
<meta name="theme-color" content="#2b2722">
<link rel="icon" href="{up}../icon-192.png">
<link rel="stylesheet" href="{up}../patristics/patristics.css">
<link rel="stylesheet" href="{up}apologetics.css">
<script>
// the first page opened in a visit shows the cornerstone being set in place and its text cut into it
// ("the stone which the builders rejected", Matt. 21:42). Later pages, and readers who ask for less motion, see it set.
try{{ if(!matchMedia('(prefers-reduced-motion: reduce)').matches && !sessionStorage.getItem('apologetics-set')){{
  sessionStorage.setItem('apologetics-set','1'); document.documentElement.classList.add('setting'); }} }}catch(e){{}}
</script>
</head>
<body>
<header class="bar"><a class="home" href="{hub}">Apologetics</a><span class="sub">{SITE['subtitle']}</span>
<button class="mbtn" aria-expanded="false" aria-controls="menu">Menu</button></header>
<div class="stone"><div class="sheet">
<div class="wrap{' has-toc' if toc else ''}">
<nav id="menu" class="menu" aria-label="Sections"><a class="hublink" href="{hub}">Overview &amp; methods</a>{menu(depth, (section, slug) if section else None)}</nav>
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
<footer>Scripture references link to the Legacy Standard Bible at <a href="https://read.lsbible.org/" target="_blank" rel="noopener">read.lsbible.org</a>.
Where Christian scholars disagree, each page says so and names who holds which view, and the strongest objections are stated in their own authors' words.
&middot; <a href="{up}../">Following Their Footsteps</a> &middot; <a href="https://technontheos.com/">technontheos.com</a></footer>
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
    shutil.copy(HERE / "apologetics.css", OUT / "apologetics.css")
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
