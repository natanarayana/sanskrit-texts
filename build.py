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
(ROOT/'data/library.js').write_text('const T='+json.dumps(T,ensure_ascii=False)+';\n',encoding='utf-8')
print('built',len(T),'texts')
