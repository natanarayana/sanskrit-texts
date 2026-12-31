const C=[['श्रौतसूत्रम्','Śrauta sūtra'],['गृह्यसूत्रम्','Gṛhya sūtra'],['दर्शनम्','Darśana'],['नाटकम्','Nāṭaka'],['साहित्यम्','Sāhitya']];
// sub-categories by category index; per-text table details by id. Add new texts here.
const SUB={0:['Ṛgveda'],1:['Ṛgveda','Sāmaveda','Kṛṣṇa Yajurveda','Atharvaveda'],4:['Hāsya (humour)']};
const META={'apastamba-grhya-sutra':['Kṛṣṇa Yajurveda','Sanskrit','23 khaṇḍas'],'asvalayana-grhya-sutra':['Ṛgveda','Sanskrit','4 adhyāyas'],'sankhayana-grhya-sutra':['Ṛgveda','Sanskrit','6 adhyāyas'],'jaiminiya-grhya-sutra':['Sāmaveda','Sanskrit','2 adhyāyas'],'kauthuma-grhya-sutra':['Sāmaveda','Sanskrit','21 khaṇḍas'],'manava-grhya-sutra':['Kṛṣṇa Yajurveda','Sanskrit','2 puruṣas'],'varaha-grhya-sutra':['Kṛṣṇa Yajurveda','Sanskrit','17 khaṇḍas'],'kausika-sutra':['Atharvaveda','Sanskrit','14 adhyāyas'],'sankhayana-srauta-sutra':['Ṛgveda','Sanskrit','18 adhyāyas'],'asvalayana-srauta-sutra':['Ṛgveda','Sanskrit','57 chapters'],'agamadambara':['','Sanskrit and Prakrit','Prologue, 4 acts'],'prabodhacandrodaya':['','Sanskrit and Prakrit','6 acts'],'tude-smriti':['Hāsya (humour)','Sanskrit','3 chapters']};
const shown={anu:false,tat:false};
function reveal(k,on){shown[k]=on;m.classList.toggle('on-'+k,on);const b=m.querySelector(`[data-c="${k}"]`);if(b)b.setAttribute('aria-pressed',on)}
const F={s:'',cat:'',type:'',au:'',lang:'',sort:''};
const meta=t=>META[t.id]||['','Sanskrit',''],catOf=t=>+t.cat.split('/')[0];let size=100;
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
const IGN=/[‘’“”'"¹²³⁴⁵⁶⁷⁸⁹⁰,\s\-।॥,;?!()—\u200c\u200d]/;
// squash drops ignored characters; with fold, a word-final म् counts as ं. map holds original positions.
function squash(x,fold){let t='';const map=[];for(let j=0;j<x.length;j++){if(fold&&x[j]=='म'&&x[j+1]=='्'&&(j+2>=x.length||IGN.test(x[j+2]))){t+='ं';map.push(j++);continue}if(!IGN.test(x[j])){t+=x[j];map.push(j)}}return[t,map]}
function locate(x,query){for(const fold of[false,true]){const k=squash(query,fold)[0];if(!k)continue;const[t,map]=squash(x,fold),n=t.indexOf(k);if(n>=0)return map[n]}return -1}
async function search(){const raw=q.value.trim(),i=cur;res.innerHTML='';if(!raw)return;msg.textContent='Searching…';let k=raw;
try{if(!(DEV.test(raw)&&(!from||from=='Devanagari')))k=await api(raw,'Devanagari',from)}catch(e){return fail()}
const found=[];if(squash(k)[0])T[i].c.forEach(([name,html],c)=>{const d=document.createElement('div');d.innerHTML=html;
[...d.children].forEach((el,b)=>{if(!el.matches('.en')&&locate(el.textContent,k)>=0)found.push([c,b,name,el.textContent])})});
msg.textContent=found.length?`${found.length} passage(s) found${found.length>50?', first 50 shown':''}`:'No match. Try another typing scheme.';
res.innerHTML=found.slice(0,50).map(([c,b,name,s])=>{const at=locate(s,k);
return `<a data-go="read:${i}:${c}:${b}"><small>${name}</small>${E(s.slice(at>30?s.indexOf(" ",at-30)+1:0,at+90))}…</a>`}).join('');paint(res)}
const E=s=>s.replace(/&/g,'&amp;').replace(/</g,'&lt;');
const option=(list,sel)=>'<option value="">All</option>'+list.map(([val,name])=>`<option value="${val}"${String(val)===sel?' selected':''}>${name}</option>`).join('');
const uniq=a=>[...new Set(a)].map(x=>[x,x]);
function library(){return `<input id="hq" type="search" placeholder="Search by title or author" aria-label="Search by title or author" value="${F.s.replace(/"/g,'&quot;')}">
<div class="filters"><label>Category<select id="fcat">${option(C.map((c,k)=>[k,c[1]]),F.cat)}</select></label><label>Type of work<select id="ftype"></select></label>
<label>Author<select id="fau">${option(uniq(T.map(t=>t.a)),F.au)}</select></label><label>Language<select id="flang">${option(uniq(T.map(t=>meta(t)[1])),F.lang)}</select></label>
<label>Sort by<select id="fsort"><option value="">Catalogue order</option><option value="r"${F.sort=='r'?' selected':''}>Title</option><option value="a"${F.sort=='a'?' selected':''}>Author</option></select></label><button data-clr>Clear filters</button></div>
<h2>Library <span id="count" role="status"></span></h2><div id="list"></div>`}
function draw(){const allow=F.cat===''?[...new Set(Object.values(SUB).flat())]:SUB[F.cat]||[];if(!allow.includes(F.type))F.type='';
ftype.innerHTML=option(allow.map(x=>[x,x]),F.type);ftype.disabled=!allow.length;
const q=F.s.trim().toLowerCase(),r=T.filter(t=>(!q||(t.t+' '+t.r+' '+t.a).toLowerCase().includes(q))&&(F.cat===''||catOf(t)==F.cat)&&(!F.type||meta(t)[0]==F.type)&&(!F.au||t.a==F.au)&&(!F.lang||meta(t)[1]==F.lang));
if(F.sort)r.sort((x,y)=>x[F.sort].localeCompare(y[F.sort]));
count.textContent=`${r.length} of ${T.length}`;
list.innerHTML=r.length?`<table><tr><th>Work</th><th>Author</th><th class="hide">Type</th><th class="hide">Extent</th></tr>${r.map(t=>`<tr><td>${L('read:'+T.indexOf(t)+':0',t.t)}<small>${t.r}</small></td><td>${t.a}</td><td class="hide">${meta(t)[0]||'—'}</td><td class="hide">${meta(t)[2]}</td></tr>`).join('')}</table>`:`<p>${F.cat!==''&&!T.some(t=>catOf(t)==F.cat)?'Coming soon':'No work matches these filters.'}</p>`}
function side(v){const on=x=>x?' aria-current="page"':'',lib=v=='home'||v=='cat';
document.getElementById('nav').innerHTML=`<li><a data-go="home"${on(lib&&F.cat==='')}>All works</a><small>${T.length}</small></li>`+C.map((c,k)=>`<li><a data-go="cat:${k}"${on(lib&&F.cat===String(k))}>${c[0]}</a><small>${c[1]}${SUB[k]?' › '+SUB[k].join(', '):''} · ${T.filter(t=>catOf(t)==k).length}</small></li>`).join('')+`<li><a data-go="cred"${on(v=='cred')}>Credits</a></li>`}
const store=(k,v)=>{try{if(v===undefined)return localStorage.getItem(k);localStorage.setItem(k,v)}catch(e){return null}};
let dim=(store('theme')||(matchMedia('(prefers-color-scheme: dark)').matches?'dim':'light'))=='dim';
function theme(){document.documentElement.dataset.theme=dim?'dim':'light';th.textContent=dim?'Light mode':'Dark mode'}
function fold(shut){app.classList.toggle('shut',shut);tg.setAttribute('aria-expanded',!shut);tg.setAttribute('aria-label',shut?'Expand sidebar':'Collapse sidebar')}
const narrow=matchMedia('(max-width:850px)').matches;theme();fold(narrow||store('side')=='shut');
function show(g){here=g.split(':').slice(0,3).join(':');const [v,i,j]=g.split(':');let h,cr=L('home','Home');
if(v=='home'||v=='cat'){if(v=='cat'){F.cat=i;F.type=j===undefined?'':SUB[i][j]||''}h=library();cr=''}
else if(v=='cred'){h='<h2>Sources of the Sanskrit texts</h2><table>'+[['आगमडम्बरः','Āgamaḍambara','Csaba Dezső'],['प्रबोधचन्द्रोदयम्','Prabodhacandrodaya','Chowkhamba Vidya Bhawan, Varanasi'],['“टुडे” स्मृतिः','Today Smṛti','Nepālarāja Saṃskṛta Mahāvidyālaya'],['आश्वलायनश्रौतसूत्रम्','Āśvalāyana Śrauta Sūtra (Ṛgveda)','<a href="http://gretil.sub.uni-goettingen.de/gretil/corpustei/sa_AzvalAyanazrautasUtra.xml" target="_blank" rel="noopener">GRETIL</a> (input: Muneo Tokunaga). <a href="https://creativecommons.org/licenses/by-nc-sa/4.0/" target="_blank" rel="noopener">CC BY-NC-SA 4.0</a>; converted to Devanāgarī'],['शाङ्खायनश्रौतसूत्रम्','Śāṅkhāyana Śrauta Sūtra (Ṛgveda)','<a href="https://gretil.sub.uni-goettingen.de/gretil/corpustei/sa_zAGkhAyanazrautasUtra.xml" target="_blank" rel="noopener">GRETIL</a> (ed. Alfred Hillebrandt; input: Muneo Tokunaga). <a href="https://creativecommons.org/licenses/by-nc-sa/4.0/" target="_blank" rel="noopener">CC BY-NC-SA 4.0</a>; converted to Devanāgarī'],['शाङ्खायनगृह्यसूत्रम्','Śāṅkhāyana Gṛhya Sūtra (Ṛgveda, Bāṣkala śākhā)','<a href="https://gretil.sub.uni-goettingen.de/gretil/corpustei/sa_zAGkhAyanagRhyasUtra.xml" target="_blank" rel="noopener">GRETIL</a> (ed. Hermann Oldenberg; input: Muneo Tokunaga). <a href="https://creativecommons.org/licenses/by-nc-sa/4.0/" target="_blank" rel="noopener">CC BY-NC-SA 4.0</a>; converted to Devanāgarī'],['जैमिनीयगृह्यसूत्रम्','Jaiminīya Gṛhya Sūtra (Sāmaveda, Jaiminīya śākhā)','<a href="https://gretil.sub.uni-goettingen.de/gretil/corpustei/sa_jaiminIyagRhyasUtra.xml" target="_blank" rel="noopener">GRETIL</a> (ed. Willem Caland; input: Sansknet Project). <a href="https://creativecommons.org/licenses/by-nc-sa/4.0/" target="_blank" rel="noopener">CC BY-NC-SA 4.0</a>; converted to Devanāgarī'],['कौथुमगृह्यसूत्रम्','Kauthuma Gṛhya Sūtra (Sāmaveda, Kauthuma śākhā)','<a href="https://gretil.sub.uni-goettingen.de/gretil/corpustei/sa_kauthumagRhyasUtra.xml" target="_blank" rel="noopener">GRETIL</a> (ed. Suryakanta; input: Jaya S. Nair). <a href="https://creativecommons.org/licenses/by-nc-sa/4.0/" target="_blank" rel="noopener">CC BY-NC-SA 4.0</a>; converted to Devanāgarī'],['मानवगृह्यसूत्रम्','Mānava Gṛhya Sūtra (Kṛṣṇa Yajurveda, Maitrāyaṇīya śākhā)','<a href="https://gretil.sub.uni-goettingen.de/gretil/corpustei/sa_mAnavagRhyasUtra-maitrAyaNIyamAnavagRhyasUtra.xml" target="_blank" rel="noopener">GRETIL</a> (ed. Ramakrishna Harshaji Sastri; input: Sansknet Project). <a href="https://creativecommons.org/licenses/by-nc-sa/4.0/" target="_blank" rel="noopener">CC BY-NC-SA 4.0</a>; converted to Devanāgarī'],['वाराहगृह्यसूत्रम्','Vārāha Gṛhya Sūtra (Kṛṣṇa Yajurveda, Maitrāyaṇīya śākhā)','<a href="https://gretil.sub.uni-goettingen.de/gretil/corpustei/sa_vArAhagRhyasUtra.xml" target="_blank" rel="noopener">GRETIL</a> (ed. Raghu Vira; input: Oliver Hellwig). <a href="https://creativecommons.org/licenses/by-nc-sa/4.0/" target="_blank" rel="noopener">CC BY-NC-SA 4.0</a>; converted to Devanāgarī'],['कौशिकसूत्रम्','Kauśika Sūtra (Atharvaveda, Śaunaka śākhā)','<a href="https://gretil.sub.uni-goettingen.de/gretil/corpustei/sa_kauzikasUtra.xml" target="_blank" rel="noopener">GRETIL</a> (input: Arlo Griffiths). <a href="https://creativecommons.org/licenses/by-nc-sa/4.0/" target="_blank" rel="noopener">CC BY-NC-SA 4.0</a>; converted to Devanāgarī'],['आपस्तम्बगृह्यसूत्रम्','Āpastamba Gṛhya Sūtra with the Anākulāvṛtti (Haradatta) and Tātparyadarśana (Sudarśana)','<a href="https://gretil.sub.uni-goettingen.de/gretil/corpustei/sa_ApastambagRhyasUtra-comm.xml" target="_blank" rel="noopener">GRETIL</a> (input: Sansknet Project). <a href="https://creativecommons.org/licenses/by-nc-sa/4.0/" target="_blank" rel="noopener">CC BY-NC-SA 4.0</a>; converted to Devanāgarī'],['आश्वलायनगृह्यसूत्रम्','Āśvalāyana Gṛhya Sūtra (Ṛgveda, Śākala śākhā)','<a href="https://gretil.sub.uni-goettingen.de/gretil/corpustei/sa_AzvalAyanagRhyasUtra.xml" target="_blank" rel="noopener">GRETIL</a> (ed. A.F. Stenzler; input: Muneo Tokunaga). <a href="https://creativecommons.org/licenses/by-nc-sa/4.0/" target="_blank" rel="noopener">CC BY-NC-SA 4.0</a>; converted to Devanāgarī']].map(([t,r,s])=>`<tr><td>${t}<small><em>${r}</em></small></td><td style="white-space:normal">${s}</td></tr>`).join('')+'</table>';cr=''}
else{const t=T[i];const[c,d]=t.cat.split('/');cr+=' › '+L('cat:'+c,C[c][1])+' › '+t.r;const n=+j;
h=`<h1>${t.t}<small>${t.r}, ${t.a}</small></h1><form class="tools" id="sf"><input id="q" type="search" placeholder="Search this text" aria-label="Search this text"><select id="from" aria-label="Typing scheme">${opt(IN,from)}</select><button>Search</button></form><div class="tools"><label>Read in <select id="to">${opt(OUT,to)}</select></label></div><div id="msg" role="status"></div><div id="res"></div>${t.c.length>20?`<div class="tools"><label>Chapter <select id="ch">${opt(t.c.map((c,k)=>[k,c[0]]),n)}</select></label></div><h2>${t.c[n][0]}</h2>`:`<nav>${t.c.map((c,k)=>`<a class="${k==n?'on':''}" data-go="read:${i}:${k}">${c[0]}</a>`).join('')}</nav>`}`
+(i==0?'<button data-t="noen" aria-pressed="true">English</button>':'')+`${t.p?`<button data-t="nopk" aria-pressed="true">${t.p}</button>`:''}${t.id=='tude-smriti'?'<button data-t="noen" aria-pressed="true">टिप्पणी</button>':''}${t.id=='apastamba-grhya-sutra'?[['anu','अनाकुलावृत्तिः'],['tat','तात्पर्यदर्शनम्']].map(([k,n])=>`<button data-c="${k}" aria-pressed="${!!shown[k]}">${n}</button>`).join(''):''}<button data-s="-10">A−</button><button data-s="10">A+</button><article style="font-size:${size}%">${t.c[n][1]}</article><p>${n?L(`read:${i}:${n-1}`,'← '+t.c[n-1][0]):''} ${t.c[n+1]?' &nbsp; '+L(`read:${i}:${n+1}`,t.c[n+1][0]+' →'):''}</p>`}
m.className=Object.keys(shown).filter(k=>shown[k]).map(k=>'on-'+k).join(' ');m.innerHTML=(cr?`<div class="crumb">${cr}</div>`:'')+h;scrollTo(0,0);cur=v=='read'?+i:null;
if(v=='home'||v=='cat')draw();side(v);return paint(m)}
document.onclick=e=>{if(e.target.closest('#th')){dim=!dim;store('theme',dim?'dim':'light');return theme()}
if(e.target.closest('#tg')){const shut=!app.classList.contains('shut');store('side',shut?'shut':'open');return fold(shut)}
if(e.target.closest('[data-clr]')){Object.keys(F).forEach(k=>F[k]='');return location.hash=='#home'||!location.hash?show('home'):location.hash='#home'}
const c=e.target.closest('[data-c]');if(c)return reveal(c.dataset.c,!shown[c.dataset.c]);
const a=e.target.closest('[data-go],[data-t],[data-s]');if(!a)return;const d=a.dataset;
if(d.go){if(d.go=='home')F.cat=F.type='';if(narrow)fold(true);const h=toHash(d.go);if(location.hash==h)route();else location.hash=h}else if(d.t){a.setAttribute('aria-pressed',!m.classList.toggle(d.t))}else{size+=+d.s;m.querySelector('article').style.fontSize=size+'%'}};
m.addEventListener('input',e=>{if(e.target.id=='hq'){F.s=e.target.value;draw()}});
m.addEventListener('change',e=>{const k={fcat:'cat',ftype:'type',fau:'au',flang:'lang',fsort:'sort'}[e.target.id];if(k){F[k]=e.target.value;draw();side('home')}});
m.addEventListener('submit',e=>{e.preventDefault();search()});
m.addEventListener('change',e=>{if(e.target.id=='ch')location.hash=toHash('read:'+cur+':'+e.target.value);if(e.target.id=='from')from=e.target.value;if(e.target.id=='to'){to=e.target.value;show(here)}});
const toHash=g=>{const a=g.split(':');if(a[0]=='read')a[1]=T[a[1]].id;return '#'+a.join('/')};
function route(){const a=location.hash.slice(1).split('/');let g='home';
if(a[0]=='cred')g='cred';if(a[0]=='cat'&&C[a[1]])g='cat:'+a[1]+(SUB[a[1]]&&SUB[a[1]][a[2]]?':'+a[2]:'');
const i=T.findIndex(t=>t.id==a[1]);if(a[0]=='read'&&i>=0)g=`read:${i}:${T[i].c[a[2]]?a[2]:0}`;
show(g);const b=a[3];if(!b||cur===null)return;const art=m.querySelector('article');let el=art.children[+b];
if(b[0]=='v'){const n=b.slice(1).replace(/\d/g,d=>'०१२३४५६७८९'[d]);el=[...art.querySelectorAll('.verse')].find(x=>new RegExp('॥\\s*'+n+'\\s*॥').test(x.textContent))}
if(el){for(const k in shown)if(el.classList.contains(k))reveal(k,true);el.classList.add('hit');el.scrollIntoView({block:'center'})}}
window.addEventListener('hashchange',route);route()