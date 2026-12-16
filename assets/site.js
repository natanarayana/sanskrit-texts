(function(){
  var root=document.documentElement;
  function get(k,d){try{return localStorage.getItem(k)||d}catch(e){return d}}
  function set(k,v){try{localStorage.setItem(k,v)}catch(e){}}
  var steps=[1.0,1.12,1.22,1.36,1.52,1.72];
  function applySize(i){i=Math.max(0,Math.min(steps.length-1,i));root.style.setProperty('--fs',steps[i]+'rem');set('ag-size',i);return i}
  var si=parseInt(get('ag-size','2'),10);applySize(isNaN(si)?2:si);
  function press(btn,on){if(btn)btn.setAttribute('aria-pressed',on?'true':'false')}
  var enBtn=document.getElementById('t-en');
  function applyEn(){var on=get('ag-en','on')!=='off';root.dataset.en=on?'on':'off';press(enBtn,on)}
  applyEn();
  if(enBtn)enBtn.addEventListener('click',function(){set('ag-en',get('ag-en','on')==='off'?'on':'off');applyEn()});
  var chBtn=document.getElementById('t-chaya'),thBtn=document.getElementById('t-theme');
  function applyChaya(){var on=get('ag-chaya','on')!=='off';root.dataset.chaya=on?'on':'off';press(chBtn,on)}
  applyChaya();
  if(chBtn)chBtn.addEventListener('click',function(){set('ag-chaya',get('ag-chaya','on')==='off'?'on':'off');applyChaya()});
  function isDark(){var t=root.dataset.theme;return t?t==='dark':window.matchMedia&&matchMedia('(prefers-color-scheme: dark)').matches}
  function syncTheme(){press(thBtn,isDark())}
  syncTheme();
  if(thBtn)thBtn.addEventListener('click',function(){var n=isDark()?'light':'dark';root.dataset.theme=n;set('ag-theme',n);syncTheme()});
  var up=document.getElementById('t-up'),dn=document.getElementById('t-down');
  if(up)up.addEventListener('click',function(){si=applySize((parseInt(get('ag-size','2'),10)||2)+1)});
  if(dn)dn.addEventListener('click',function(){si=applySize((parseInt(get('ag-size','2'),10)||2)-1)});
  var mb=document.getElementById('menu');
  if(mb)mb.addEventListener('click',function(){var o=document.body.classList.toggle('nav-open');mb.setAttribute('aria-expanded',o)});
  document.addEventListener('keydown',function(e){
    if(e.altKey||e.ctrlKey||e.metaKey||/INPUT|TEXTAREA|SELECT/.test((e.target||{}).tagName||''))return;
    var l=null;
    if(e.key==='ArrowLeft')l=document.querySelector('a[rel=prev]');
    if(e.key==='ArrowRight')l=document.querySelector('a[rel=next]');
    if(l)location.href=l.href;
  });
})();
