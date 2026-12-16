#!/usr/bin/env python3
"""Generate the static site (index.html + one page per chapter) from data/agamadambara.json.
Usage:  python3 build.py        (writes HTML files into the repository root)"""
import json, html, math, re, pathlib
ROOT = pathlib.Path(__file__).parent
D = json.loads((ROOT/'data/agamadambara.json').read_text(encoding='utf-8'))
E = html.escape
CH = D['chapters']
SITE_DESC = 'Āgamaḍambara of Bhaṭṭa Jayanta: Sanskrit play with Prakrit speeches and Sanskrit versions (chāyā).'

def lotus(w=140):
    petals=''
    for ang,sc in [(-70,.8),(-38,.95),(0,1.1),(38,.95),(70,.8)]:
        petals+=f'<path d="M0 0 C-9 -12 -9 -30 0 -44 C9 -30 9 -12 0 0Z" transform="translate(100 46) rotate({ang}) scale({sc})" fill="currentColor" fill-opacity=".14" stroke="currentColor" stroke-width="1.1"/>'
    return f'<svg viewBox="0 0 200 60" width="{w}" aria-hidden="true">{petals}<path d="M20 50H78M122 50H180" stroke="currentColor"/><circle cx="14" cy="50" r="2.4" fill="currentColor"/><circle cx="186" cy="50" r="2.4" fill="currentColor"/><path d="M78 50q10 6 22 0q12 6 22 0" fill="none" stroke="currentColor"/></svg>'

def mandala(size=340):
    c=size/2; g=''
    for r,n,pw,ph in [(138,24,13,30),(112,16,17,36),(84,12,20,38),(56,8,22,34)]:
        for k in range(n):
            g+=f'<path d="M0 {-r} C{-pw} {-r-ph*.35} {-pw*.6} {-r-ph*.8} 0 {-r-ph} C{pw*.6} {-r-ph*.8} {pw} {-r-ph*.35} 0 {-r}Z" transform="translate({c} {c}) rotate({360*k/n})" fill="currentColor" fill-opacity=".08" stroke="currentColor" stroke-width=".9"/>'
    rings=''.join(f'<circle cx="{c}" cy="{c}" r="{r}" fill="none" stroke="currentColor" stroke-width="{w}" {d}/>' for r,w,d in [(148,1.2,''),(152,.6,''),(171,.8,'stroke-dasharray="2 5"'),(128,.5,''),(40,1,''),(34,.6,'')])
    dots=''.join(f'<circle cx="{c+171*math.cos(math.radians(a))}" cy="{c+171*math.sin(math.radians(a))}" r="2.2" fill="currentColor"/>' for a in range(0,360,15))
    return f'<svg class="mand" viewBox="0 0 {size} {size}" aria-hidden="true" style="color:var(--gold)">{rings}{g}{dots}<circle cx="{c}" cy="{c}" r="22" fill="none" stroke="currentColor" stroke-width="1.2"/><circle cx="{c}" cy="{c}" r="9" fill="var(--saffron)"/></svg>'

def groups(t):
    g=[];dep=0
    for i,ch in enumerate(t):
        if ch=='(':
            if dep==0: s=i
            dep+=1
        elif ch==')':
            dep-=1
            if dep==0: g.append((s,i+1))
    return g
def rich(t):
    out='';pos=0
    for s,e in groups(t):
        out+=E(t[pos:s])+'<i class="chaya">'+E(t[s:e])+'</i>'; pos=e
    return out+E(t[pos:])
def only_chaya(t):
    g=groups(t)
    return bool(g) and not re.sub(r'[\s।॥?!,]','',''.join([t[:g[0][0]]]+[t[g[i][1]:g[i+1][0]] for i in range(len(g)-1)]+[t[g[-1][1]:]]))

HEAD_JS="<script>try{var r=document.documentElement,t=localStorage.getItem('ag-theme');if(t)r.dataset.theme=t}catch(e){}</script>"
def page(title, body, rel='', desc=SITE_DESC, cur=None):
    return f'''<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>{E(title)}</title><meta name="description" content="{E(desc)}">
<meta property="og:title" content="{E(title)}"><meta property="og:description" content="{E(desc)}"><meta name="theme-color" content="#7A2417">
<link rel="icon" href="assets/favicon.svg" type="image/svg+xml"><link rel="stylesheet" href="assets/fonts.css"><link rel="stylesheet" href="assets/site.css">{HEAD_JS}</head><body>
<a class="skip" href="#main">Skip to the text</a>
<div class="bar"><button class="menu-btn" id="menu" aria-label="Chapters" aria-expanded="false">☰ Chapters</button>
<a class="brand" href="index.html">{E(D['title'])}<small>{E(D['title_latin'])}</small></a><span class="spacer"></span>
<div class="tools" role="group" aria-label="Reading options">
<button id="t-en" aria-pressed="true" title="Show or hide the English translation">English</button>
<button id="t-chaya" aria-pressed="true" title="Show or hide the Sanskrit versions (chāyā)">Chāyā</button>
<button id="t-down" aria-label="Smaller text">A−</button><button id="t-up" aria-label="Larger text">A+</button>
<button id="t-theme" aria-pressed="false" title="Dark mode">Dark</button></div></div>
{body}
<footer class="site">{E(D['title_latin'])} · {E(D['author_latin'])}</footer>
<script src="assets/site.js"></script></body></html>'''

def sidebar(cur):
    items=''.join(f'<li><a href="{c["slug"]}.html"{" aria-current=\"page\"" if c["slug"]==cur else ""}><b>{E(c["title"])}</b><span>{E(c["en"])}</span></a></li>' for c in CH)
    return f'<nav class="side" aria-label="Chapters"><h2>Contents</h2><a class="home" href="index.html"{" aria-current=\"page\"" if cur=="index" else ""}><b>मुखपृष्ठम्</b><span>Home</span></a><ol>{items}</ol></nav>'

def pager(i, top=False):
    prev = CH[i-1] if i>0 else None; nxt = CH[i+1] if i<len(CH)-1 else None
    p = (f'<a class="prev" rel="prev" href="{prev["slug"]}.html"><small>← Previous</small><b>{E(prev["title"])}</b></a>' if prev
         else '<a class="prev" rel="prev" href="index.html"><small>← Home</small><b>मुखपृष्ठम्</b></a>')
    n = (f'<a class="next" rel="next" href="{nxt["slug"]}.html"><small>Next →</small><b>{E(nxt["title"])}</b></a>' if nxt
         else '<a class="next" href="index.html"><small>End · Contents →</small><b>मुखपृष्ठम्</b></a>')
    return f'<nav class="pager{" top" if top else ""}" aria-label="Chapter navigation">{p}{n}</nav>'


def md(t):
    t=t.strip()
    t=re.sub(r'^\[Prakrit\.\]\s*','',t)
    t=E(t)
    t=re.sub(r'\*\*(.+?)\*\*',r'<strong>\1</strong>',t)
    t=re.sub(r'(?<!\*)\*(?!\*)(.+?)(?<!\*)\*(?!\*)',r'<em>\1</em>',t)
    t=t.replace('[uncertain]','<span class="unc" title="Reading or sense uncertain">uncertain</span>')
    return t
def note(n):
    n=n.strip()
    m=re.match(r'^\[(Note|uncertain):\s*(.*)\]$',n,flags=re.S)
    if m: return ('Note' if m.group(1)=='Note' else 'Uncertain')+': '+m.group(2)
    return n.strip('[]')
def tr_html(b):
    if not b.get('tr'): return ''
    out=[]
    for t in b['tr']:
        for p in t['en']:
            stage=bool(re.match(r'^(\*?\[.*\]\*?|[^*]{0,90}:)$',p.strip())) and len(p)<140
            cls='en stage' if stage else 'en'
            if re.match(r'^\[[^\]]*\]$',p.strip()): p=p.strip()[1:-1]
            out.append(f'<p class="{cls}">{md(p)}</p>')
        for n in t['notes']: out.append(f'<p class="en note">{E(note(n))}</p>')
    return f'<div class="tr{" tr-dir" if b["type"]=="dir" else ""}" lang="en">'+''.join(out)+'</div>'

def blocks(ch):
    out=[]
    for b in ch['blocks']:
        if b['type']=='dir': out.append(f'<p class="dir">{rich(b["text"])}</p>'+tr_html(b))
        elif b['type']=='prose':
            cls='prose only-chaya' if only_chaya(b['text']) else 'prose'
            out.append(f'<p class="{cls}">{rich(b["text"])}</p>'+tr_html(b))
        else:
            m=re.search(r'॥\s*([०-९]+)\s*॥\s*$', b['lines'][-1])
            vid=f' id="v{m.group(1)}"' if m else ''
            link=f'<a class="vlink" href="#v{m.group(1)}" aria-label="Link to verse {m.group(1)}">¶</a>' if m else ''
            lines=''.join(f'<p>{rich(l)}{link if k==len(b["lines"])-1 else ""}</p>' for k,l in enumerate(b['lines']))
            out.append(f'<div class="verse"{vid}>{lines}</div>'+tr_html(b))
    return '\n'.join(out)

# ---- chapter pages
seen_ids=set()
for i,c in enumerate(CH):
    body=f'''<div class="layout">{sidebar(c["slug"])}<main id="main"><article>
<header class="chap-head"><p class="kicker">{E(c["en"])}</p><h1>{E(c["title"])}</h1><div class="orn">{lotus()}</div></header>
{pager(i,True)}
<div class="text" lang="sa">
{blocks(c)}
</div>
{pager(i)}
</article></main></div>'''
    (ROOT/f'{c["slug"]}.html').write_text(page(f'{c["title"]} — {D["title"]}',body,cur=c['slug'],desc=f'{c["en"]} · {SITE_DESC}'),encoding='utf-8')

# ---- home
def preview(c):
    for b in c['blocks']:
        if b['type']=='verse': t=b['lines'][0]; break
        if b['type']=='prose': t=re.sub(r'\([^)]*\)','',b['text']).strip(); break
    else: t=''
    return (t[:70]+'…') if len(t)>70 else t
cards=''.join(f'<a class="card" href="{c["slug"]}.html"><small>{E(c["en"])}</small><h3>{E(c["title"])}</h3><p lang="sa">{E(preview(c))}</p></a>' for c in CH)
home=f'''<div class="home-wrap" id="main"><section class="hero">{mandala()}
<h1>{E(D["title"])}</h1><div class="by">{E(D["author"])}</div><div class="lat">{E(D["title_latin"])} · {E(D["author_latin"])}</div>
<a class="btn" href="{CH[0]["slug"]}.html">Begin reading</a></section>
<section aria-label="Chapters"><div class="cards">{cards}</div></section>
<section class="about"><h2>About this edition</h2>
<p>This is a reading edition of the Sanskrit play <i>Āgamaḍambara</i>, set from a transcription of the printed critical edition. Prakrit speeches are followed by their Sanskrit versions (<i>chāyā</i>), shown in italics within parentheses. Use the <b>Chāyā</b> button above to hide or show them.</p>
<p>An English translation follows each passage, set in a lighter roman type under the Sanskrit; the <b>English</b> button hides or shows it. Prakrit speeches are translated from their Sanskrit versions, not directly from the Prakrit. Technical and sectarian terms are kept in transliteration (for example <i>āgama</i>, <i>śramaṇa</i>, <i>snātaka</i>, <i>kṣapaṇaka</i>). Readings that could not be established with confidence are flagged <span class="unc">uncertain</span>, mostly where the print itself is corrupt or fragmentary.</p>
<div class="sample" lang="sa">प्राकृतपङ्क्तिः ।  <i class="chaya">(संस्कृतच्छाया ।)</i></div>
<p>The editorial signs of the transcription (⟨ ⟩, † †, and gaps shown as - - -) are kept as they stand. The footnoted variant readings are left out of this reading edition.</p>
<p class="small">The transcription was read from a scan and checked against a second independent reading. A few doubtful readings remain, and the text should be compared with the printed edition before it is cited. Keyboard: ← and → move between chapters.</p></section></div>'''
(ROOT/'index.html').write_text(page(f'{D["title"]} — {D["title_latin"]}',home,cur='index'),encoding='utf-8')
(ROOT/'.nojekyll').write_text('')
print('built',len(CH)+1,'pages')
