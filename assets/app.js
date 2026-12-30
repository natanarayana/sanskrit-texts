const C=[['श्रौतसूत्रम्','Śrauta sūtra'],['गृह्यसूत्रम्','Gṛhya sūtra'],['दर्शनम्','Darśana'],['नाटकम्','Nāṭaka'],['साहित्यम्','Sāhitya']],S={4:[['हास्यम्','Hāsya']]};let size=100;
const L=(go,x)=>`<a data-go="${go}">${x}</a>`;
const API='https://aksharamukha-plugin.appspot.com/api/public',DEV=/[\u0900-\u097F]/;
const IN=[['','Auto-detect'],['Devanagari','देवनागरी'],['IAST','IAST'],['ISO','ISO 15919'],['HK','Harvard-Kyoto'],['Itrans','ITRANS'],['SLP1','SLP1'],['Velthuis','Velthuis']];
const OUT=[['Devanagari','देवनागरी'],...IN.slice(2),...'Bengali,Gujarati,Gurmukhi,Oriya,Tamil,Telugu,Kannada,Malayalam,Grantha,Sharada'.split(',').map(s=>[s,s])];
const opt=(l,s)=>l.map(([v,n])=>`<option value="${v}"${v==s?' selected':''}>${n}</option>`).join('');
let from='',to='Devanagari',cur=null,here='home';const cache={};
async function api(text,target,source){const b=new URLSearchParams({target,text});if(source)b.set('source',source);
const r=await fetch(API,{method:'POST',body:b});if(!r.ok)throw Error(r.status);return r.text()}
const fail=()=>{const x=document.getElementById('msg');if(x)x.textContent='Could not reach Aksharamukha. Check your connection, or open this file in a browser.'};
async function paint(root){if(to=='Devanagari'||cur===null)return;const want=to,w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT),ns=[];let n;
while(n=w.nextNode())if(DEV.test(n.data)&&!n.parentElement.closest('.en,select,.crumb'))ns.push(n);
const src=ns.map(x=>x.data.replace(/\n/g,' ')),todo=[...new Set(src)].filter(s=>!(want+s in cache));
try{for(let a=0;a<todo.length;){let z=a,len=0;while(z<todo.length&&len<4000)len+=todo[z++].length;
const part=todo.slice(a,z),out=(await api(part.join('\n'),want,'Devanagari')).split('\n');if(out.length!=part.length)throw Error('lines');
part.forEach((s,k)=>cache[want+s]=out[k]);a=z}
if(want==to)ns.forEach((x,k)=>x.data=cache[want+src[k]])}catch(e){fail()}}
const norm=s=>s.replace(/[‘’“”'"¹²³⁴⁵⁶⁷⁸⁹⁰,\s\-।॥,;?!()—\u200c\u200d]/g,'');
async function search(){const raw=q.value.trim(),i=cur;res.innerHTML='';if(!raw)return;msg.textContent='Searching…';let k=raw;
try{if(!(DEV.test(raw)&&(!from||from=='Devanagari')))k=await api(raw,'Devanagari',from)}catch(e){return fail()}
k=norm(k);const found=[];if(k)T[i].c.forEach(([name,html],c)=>{const d=document.createElement('div');d.innerHTML=html;
[...d.children].forEach((el,b)=>{if(!el.matches('.en')&&norm(el.textContent).includes(k))found.push([c,b,name,el.textContent])})});
msg.textContent=found.length?`${found.length} passage(s) found${found.length>50?', first 50 shown':''}`:'No match. Try another typing scheme.';
res.innerHTML=found.slice(0,50).map(([c,b,name,s])=>{const n=norm(s).indexOf(k);let at=0,seen=0;while(at<s.length&&seen<n){if(norm(s[at]))seen++;at++}
return `<a data-go="read:${i}:${c}:${b}"><small>${name}</small>${E(s.slice(Math.max(0,at-30),at+90))}…</a>`}).join('');paint(res)}
const E=s=>s.replace(/&/g,'&amp;').replace(/</g,'&lt;');
function show(g){here=g.split(':').slice(0,3).join(':');const [v,i,j]=g.split(':');let h,cr=L('home','Home');
const inCat=p=>T.filter(t=>t.cat==p||t.cat.startsWith(p+'/')),count=p=>{const n=inCat(''+p).length;return n?n+(n>1?' texts':' text'):'Coming soon'};
const tabs=x=>`<nav aria-label="Sections"><a data-go="home" class="${x?'':'on'}">Catalogue</a><a data-go="cred" class="${x?'on':''}">Credits</a></nav>`;
if(v=='home'){h=tabs(0)+'<table>'+C.map((c,k)=>`<tr><td>${L('cat:'+k,c[0])}<small>${c[1]}</small></td><td>${count(k)}</td></tr>`).join('')+'</table>';cr=''}
else if(v=='cred'){h=tabs(1)+'<h2>Sources of the Sanskrit texts</h2><table>'+[['आगमडम्बरः','Āgamaḍambara','Csaba Dezső'],['प्रबोधचन्द्रोदयम्','Prabodhacandrodaya','Chowkhamba Vidya Bhawan, Varanasi'],['“टुडे” स्मृतिः','Today Smṛti','Nepālarāja Saṃskṛta Mahāvidyālaya'],['आश्वलायनश्रौतसूत्रम्','Āśvalāyana Śrauta Sūtra (Ṛgveda)','<a href="http://gretil.sub.uni-goettingen.de/gretil/corpustei/sa_AzvalAyanazrautasUtra.xml" target="_blank" rel="noopener">GRETIL</a> (input: Muneo Tokunaga). <a href="https://creativecommons.org/licenses/by-nc-sa/4.0/" target="_blank" rel="noopener">CC BY-NC-SA 4.0</a>; converted to Devanāgarī']].map(([t,r,s])=>`<tr><td>${t}<small><em>${r}</em></small></td><td style="white-space:normal">${s}</td></tr>`).join('')+'</table>';cr=''}
else if(v=='cat'){const sub=S[i],leaf=!sub||j!==undefined,p=j===undefined?i:i+'/'+j,head=j===undefined?C[i]:sub[j];
if(j!==undefined)cr+=' › '+L('cat:'+i,C[i][1]);cr+=' › '+head[1];
const rows=!leaf?sub.map((x,k)=>`<tr><td>${L('cat:'+i+':'+k,x[0])}<small>${x[1]}</small></td><td>${count(i+'/'+k)}</td></tr>`):inCat(''+p).map(t=>`<tr><td>${L('read:'+T.indexOf(t)+':0',t.t+' · '+t.r)}<small>${t.x}</small></td><td>${t.a}</td></tr>`);
h=`<h1>${head[0]}<small>${head[1]}</small></h1>`+(rows.length?'<table>'+rows.join('')+'</table>':'<p>Coming soon</p>')}
else{const t=T[i];const[c,d]=t.cat.split('/');cr+=' › '+L('cat:'+c,C[c][1])+(d?' › '+L('cat:'+c+':'+d,S[c][d][1]):'')+' › '+t.r;const n=+j;
h=`<h1>${t.t}<small>${t.r}, ${t.a}</small></h1><form class="tools" id="sf"><input id="q" type="search" placeholder="Search this text" aria-label="Search this text"><select id="from" aria-label="Typing scheme">${opt(IN,from)}</select><button>Search</button></form><div class="tools"><label>Read in <select id="to">${opt(OUT,to)}</select></label></div><div id="msg" role="status"></div><div id="res"></div>${t.c.length>20?`<div class="tools"><label>Chapter <select id="ch">${opt(t.c.map((c,k)=>[k,c[0]]),n)}</select></label></div><h2>${t.c[n][0]}</h2>`:`<nav>${t.c.map((c,k)=>`<a class="${k==n?'on':''}" data-go="read:${i}:${k}">${c[0]}</a>`).join('')}</nav>`}`
+(i==0?'<button data-t="noen" aria-pressed="true">English</button>':'')+`${t.p?`<button data-t="nopk" aria-pressed="true">${t.p}</button>`:''}${t.id=='tude-smriti'?'<button data-t="noen" aria-pressed="true">टिप्पणी</button>':''}<button data-s="-10">A−</button><button data-s="10">A+</button><article style="font-size:${size}%">${t.c[n][1]}</article><p>${n?L(`read:${i}:${n-1}`,'← '+t.c[n-1][0]):''} ${t.c[n+1]?' &nbsp; '+L(`read:${i}:${n+1}`,t.c[n+1][0]+' →'):''}</p>`}
m.className='';m.innerHTML=(cr?`<div class="crumb">${cr}</div>`:'')+h;scrollTo(0,0);cur=v=='read'?+i:null;return paint(m)}
document.onclick=e=>{const a=e.target.closest('[data-go],[data-t],[data-s]');if(!a)return;const d=a.dataset;
if(d.go){const h=toHash(d.go);if(location.hash==h)route();else location.hash=h}else if(d.t){a.setAttribute('aria-pressed',!m.classList.toggle(d.t))}else{size+=+d.s;m.querySelector('article').style.fontSize=size+'%'}};
m.addEventListener('submit',e=>{e.preventDefault();search()});
m.addEventListener('change',e=>{if(e.target.id=='ch')location.hash=toHash('read:'+cur+':'+e.target.value);if(e.target.id=='from')from=e.target.value;if(e.target.id=='to'){to=e.target.value;show(here)}});
const toHash=g=>{const a=g.split(':');if(a[0]=='read')a[1]=T[a[1]].id;return '#'+a.join('/')};
function route(){const a=location.hash.slice(1).split('/');let g='home';
if(a[0]=='cred')g='cred';if(a[0]=='cat'&&C[a[1]])g='cat:'+a[1]+(S[a[1]]&&S[a[1]][a[2]]?':'+a[2]:'');
const i=T.findIndex(t=>t.id==a[1]);if(a[0]=='read'&&i>=0)g=`read:${i}:${T[i].c[a[2]]?a[2]:0}`;
show(g);const b=a[3];if(!b||cur===null)return;const art=m.querySelector('article');let el=art.children[+b];
if(b[0]=='v'){const n=b.slice(1).replace(/\d/g,d=>'०१२३४५६७८९'[d]);el=[...art.querySelectorAll('.verse')].find(x=>new RegExp('॥\\s*'+n+'\\s*॥').test(x.textContent))}
if(el){el.classList.add('hit');el.scrollIntoView({block:'center'})}}
window.addEventListener('hashchange',route);route()