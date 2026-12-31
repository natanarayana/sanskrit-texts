#!/usr/bin/env python3
"""Regenerates data/library.js from the source files in data/. Run: python3 build.py"""
import pathlib
ROOT=pathlib.Path(__file__).parent
import re,html,json
E=html.escape
def rich(t):
    o='';d=0
    for c in E(t):
        if c=='(':
            if not d: o+='<i class="pk">'
            d+=1
        o+=c
        if c==')' and d:
            d-=1
            if not d: o+='</i>'
    return o+'</i>'*(d>0)
# Agamadambara
D=json.load(open(ROOT/'data/agamadambara.json',encoding='utf-8'))
ag=[]
for c in D['chapters']:
    o=''
    for b in c['blocks']:
        if b['type']=='verse': o+='<div class="verse">'+''.join(f'<p>{rich(l)}</p>' for l in b['lines'])+'</div>'
        else: o+=f'<p class="{"dir" if b["type"]=="dir" else ""}">{rich(b["text"])}</p>'
        for t in b.get('tr') or []:
            for p in t['en']:
                p=re.sub(r'^\[Prakrit\.\]\s*','',p)
                p=re.sub(r'\*\*(.+?)\*\*',r'<b>\1</b>',E(p)); p=re.sub(r'\*(.+?)\*',r'<em>\1</em>',p)
                o+=f'<p class="en">{p}</p>'
            for n in t.get('notes') or []: o+=f'<p class="en">{E(n.strip("[]"))}</p>'
    ag.append([c['title'],o])
# Prabodha
L=[l.strip() for l in open(ROOT/'data/prabodha-chandrodaya.txt',encoding='utf-8').read().split('\n')]
M=[];buf=''
for l in L:
    if buf: buf+=' '+l
    elif l.startswith('(') and ')' not in l: buf=l
    else: M.append(l); continue
    if ')' in l: M.append(buf);buf=''
if buf: M.append(buf)
pc=[['पात्रपरिचयः','']];blk=[];prev=0
STAGE=('प्रविश','नेपथ्य','इति','परिक्रम','अवलोक','निष्क्रान्त','सर्वे')
def flush():
    global prev
    if not blk: return
    t=blk[0]
    if len(blk)>1: h='<div class="verse">'+''.join(f'<p>{E(x)}</p>' for x in blk)+'</div>';prev=sum(map(len,blk))
    elif t.startswith('(') and t.endswith(')'):
        pk=prev and len(t)>.6*prev and not any(w in t for w in STAGE)
        h=f'<p class="{"pk" if pk else "dir"}">{E(t)}</p>';prev=0
    else:
        x=E(t);prev=0
        if '—' in x: a,b=x.split('—',1);x=f'<b>{a}</b>—{b}';prev=len(b)
        h=f'<p>{x}</p>'
    pc[-1][1]+=h;blk.clear()
for l in M:
    if re.fullmatch(r'\S*ऽङ्कः',l): flush();pc.append([l,'']);prev=0;continue
    if not l or l=='॥ श्रीः ॥': flush();continue
    if l.startswith('(') or (blk and ('—' in blk[-1] or blk[-1].startswith('('))): flush()
    blk.append(l)
flush()
T=[{"id":"agamadambara","t":"आगमडम्बरः","r":"Āgamaḍambara","a":"Bhaṭṭa Jayanta","x":"Prologue and four acts, with English translation","p":"Chāyā","c":ag},
   {"id":"prabodhacandrodaya","t":"प्रबोधचन्द्रोदयम्","r":"Prabodhacandrodaya","a":"Kṛṣṇa Miśra","x":"Six acts, Sanskrit and Prakrit","p":"Prakrit","c":pc}]
s=M.index('पात्रपरिचयः');e=next(i for i,l in enumerate(M) if re.fullmatch(r'\S*ऽङ्कः',l))
pc[0][1]=''.join(f'<p>{E(l)}</p>' for l in M[s+1:e] if l and l!='॥ श्रीः ॥')
del pc[1:len(pc)-6]
# Tude Smriti
ts=[];B=[];foot=False
def add(h): ts[-1][1]+=h
def done():
    if not B: return
    s=[x.strip() for x in B]
    if foot: add(''.join(f'<p class="en">{E(x)}</p>' for x in s))
    elif len(B[0])-len(B[0].lstrip())>=15 and len(s)==1 and '॥' not in s[0]: add(f'<p class="dir">{E(s[0])}</p>')
    elif s[0].startswith('इति'): add(''.join(f'<p class="dir">{E(x)}</p>' for x in s))
    else: add('<div class="verse">'+''.join(f'<p>{E(x)}</p>' for x in s)+'</div>')
    B.clear()
body,ed=(ROOT/'data/tude-smriti.txt').read_text(encoding='utf-8').split('सम्पादकीय टिप्पणी')
ts.append(['प्रथमोऽध्यायः',''])
for l in body.split('\n'):
    s=l.strip()
    if not s or s[0] in '─═-':
        done(); foot=False
    elif s=='पादटिप्पणी:': done(); foot=True
    elif s=='अथ दिनचर्य्या': done(); ts.append(['द्वितीयोऽध्यायः','<p class="dir">'+s+'</p>'])
    elif s.startswith('भक्ष्याऽभक्ष्य'): done(); ts.append(['तृतीयोऽध्यायः','<p class="dir">'+s+'</p>'])
    elif len(l)-len(l.lstrip())>=15 and '॥' not in s: done(); B.append(l); done()
    else: B.append(l)
done()
ts.append(['सम्पादकीय टिप्पणी',''.join(f'<p>{E(x.strip())}</p>' for x in ed.split('\n')[1:] if x.strip() and x.strip()[0]!='═')])
T.append({"id":"tude-smriti","cat":"4/0","t":"“टुडे” स्मृतिः","r":"Today Smṛti","a":"Kaviraj Jagannath Jha Shastri","x":"Satirical verse in three chapters","p":"","c":ts})
# Asvalayana Srauta Sutra: one sutra per line, "adhyaya.khanda.sutra<TAB>text"
dn=lambda s:s.translate(str.maketrans('0123456789','०१२३४५६७८९'))
ch=[];path=[];old=[]
for l in (ROOT/'data/asvalayana-srauta-sutra.txt').read_text(encoding='utf-8').splitlines():
    if not l or l.startswith('#'): continue
    if l.startswith('@'):
        path=l[1:].split(': ')
        cut=2 if path[0]=='soma' else 1
        key=' › '.join(path[:cut]);sub=path[cut:]
        if not ch or ch[-1][0]!=key: ch.append([key,[],[]]);old=[]
        same=0
        while same<min(len(sub),len(old)) and sub[same]==old[same]: same+=1
        for d in range(same,len(sub)):
            ch[-1][1].append(f'<h{d+3} class="topic">{E(sub[d][0].upper()+sub[d][1:])}</h{d+3}>')
        old=sub;continue
    ref,x=l.split('\t')
    ch[-1][1].append(f'<p>{E(x)} <span class="dir">{dn(ref)}</span></p>');ch[-1][2].append(ref.rsplit('.',1)[0])
tabs=[[f'{i+1}. {k[0].upper()+k[1:]} ({r[0]}'+(f'–{r[-1]}' if r[-1]!=r[0] else '')+')',''.join(v)] for i,(k,v,r) in enumerate(ch)]
T.append({"id":"asvalayana-srauta-sutra","cat":"0","t":"आश्वलायनश्रौतसूत्रम् (ऋग्वेदः)","r":"Āśvalāyana Śrauta Sūtra (Ṛgveda)","a":"Āśvalāyana","x":f"{len(tabs)} chapters, arranged by topic","p":"","c":tabs})
# Sankhayana Srauta Sutra: chapters are adhyayas, sub-headings are khandas
ch={};last=None
for l in (ROOT/'data/sankhayana-srauta-sutra.txt').read_text(encoding='utf-8').splitlines():
    if not l or l.startswith('#'): continue
    ref,x=l.split('\t');a,k=ref.split('.')[:2]
    if (a,k)!=last: ch.setdefault(a,[]).append(f'<h3 class="topic">खण्डः {dn(k)}</h3>');last=(a,k)
    ch[a].append(f'<p>{E(x)} <span class="dir">{dn(ref)}</span></p>')
T.append({"id":"sankhayana-srauta-sutra","cat":"0","t":"शाङ्खायनश्रौतसूत्रम् (ऋग्वेदः)","r":"Śāṅkhāyana Śrauta Sūtra (Ṛgveda)","a":"Śāṅkhāyana","x":f"{len(ch)} adhyāyas","p":"","c":[['अध्यायः '+dn(a),''.join(v)] for a,v in ch.items()]})
GRHYA=[('sankhayana-grhya-sutra', 'शाङ्खायनगृह्यसूत्रम् (ऋग्वेदः)', 'Śāṅkhāyana Gṛhya Sūtra (Ṛgveda, Bāṣkala śākhā)', 'Śāṅkhāyana', '6 adhyāyas'), ('jaiminiya-grhya-sutra', 'जैमिनीयगृह्यसूत्रम् (सामवेदः)', 'Jaiminīya Gṛhya Sūtra (Sāmaveda, Jaiminīya śākhā)', 'Jaimini', '2 adhyāyas'), ('kauthuma-grhya-sutra', 'कौथुमगृह्यसूत्रम् (सामवेदः)', 'Kauthuma Gṛhya Sūtra (Sāmaveda, Kauthuma śākhā)', 'Unattributed', '21 khaṇḍas'), ('manava-grhya-sutra', 'मानवगृह्यसूत्रम् (कृष्णयजुर्वेदः)', 'Mānava Gṛhya Sūtra (Kṛṣṇa Yajurveda, Maitrāyaṇīya śākhā)', 'Mānava', '2 puruṣas'), ('varaha-grhya-sutra', 'वाराहगृह्यसूत्रम् (कृष्णयजुर्वेदः)', 'Vārāha Gṛhya Sūtra (Kṛṣṇa Yajurveda, Maitrāyaṇīya śākhā)', 'Varāha', '17 khaṇḍas'), ('apastamba-grhya-sutra', 'आपस्तम्बगृह्यसूत्रम् (कृष्णयजुर्वेदः)', 'Āpastamba Gṛhya Sūtra (Kṛṣṇa Yajurveda, Taittirīya śākhā)', 'Āpastamba', 'With two commentaries'), ('asvalayana-grhya-sutra', 'आश्वलायनगृह्यसूत्रम् (ऋग्वेदः)', 'Āśvalāyana Gṛhya Sūtra (Ṛgveda, Śākala śākhā)', 'Āśvalāyana', '4 adhyāyas'), ('kausika-sutra', 'कौशिकसूत्रम् (अथर्ववेदः)', 'Kauśika Sūtra (Atharvaveda, Śaunaka śākhā)', 'Kauśika', '14 adhyāyas')]
# Grhya sutras: data/<id>.txt, "@" chapter, "~" sub-heading, otherwise passage (text, TAB, reference)
def brackets(x): return re.sub(r'(\[[^\[\]]*[A-Za-z0-9][^\[\]]*\])',r'<i class="pk">\1</i>',E(x))
for id,t,r,a,x in GRHYA:
    ch=[];box=None
    for l in (ROOT/f'data/{id}.txt').read_text(encoding='utf-8').splitlines():
        if not l or l.startswith('#'): continue
        if l[0] in '<>':
            cls,name=('anu','अनाकुलावृत्तिः') if l[0]=='<' else ('tat','तात्पर्यदर्शनम्')
            if box!=cls: ch[-1][1]+=f'<div class="{cls}"><h4>{name}</h4>';box=cls
            ch[-1][1]+=f'<p>{E(l[1:])}</p>';continue
        if box: ch[-1][1]+='</div>';box=None
        if l[0]=='@': ch.append([l[1:],''])
        elif l[0]=='~': ch[-1][1]+=f'<h3 class="topic">{E(l[1:])}</h3>'
        elif l[0]=='!': ch[-1][1]+=f'<p class="dir">{brackets(l[2:])}</p>'
        else:
            p,_,ref=l.partition('\t')
            ch[-1][1]+=f'<p>{brackets(p)}'+(f' <span class="dir">{ref}</span>' if ref else '')+'</p>'
    if box: ch[-1][1]+='</div>'
    T.append({"id":id,"cat":"1","t":t,"r":r,"a":a,"x":x,"p":"सन्दर्भः" if id=='kausika-sutra' else "","c":ch})
for t in T: t.setdefault('cat','3')
(ROOT/'data/library.js').write_text('const T='+json.dumps(T,ensure_ascii=False)+';\n',encoding='utf-8')
print('built',len(T),'texts')
