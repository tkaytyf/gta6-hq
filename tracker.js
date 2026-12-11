/* Gatorline 100% Completion Tracker. Saved on this device only (localStorage), sends nothing anywhere.
   Storage key gta6hq:tracker (versioned). Share codes depend on item order in js/tracker-data.js (append-only). */
(function(){
'use strict';
var DATA=window.TK_DATA;var root=document.getElementById('tk-app');if(!DATA||!root)return;
var KEY='gta6hq:tracker',VER=1;
var $=function(s,c){return(c||document).querySelector(s)},$$=function(s,c){return Array.prototype.slice.call((c||document).querySelectorAll(s))};
var esc=function(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})};
var fmt=function(n){return Number(n||0).toLocaleString('en-US')};
var money=function(n){return '$'+fmt(n)};
var reduce=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- index the data ---------- */
var CATS=DATA.cats,ITEM={},GROUP={},CHECK_ORDER=[],COUNT_KEYS=[],COUNT_ITEMS={};
CATS.forEach(function(c){c.groups.forEach(function(g){GROUP[g.id]=g;g.cat=c;g.items.forEach(function(it){it.cat=c;it.grp=g;ITEM[it.id]=it;
  if(c.type==='check'||it.u==='auto'){CHECK_ORDER.push(it.id)}else{var k=it.key||it.id;if(!COUNT_ITEMS[k]){COUNT_ITEMS[k]=[];COUNT_KEYS.push(k)}COUNT_ITEMS[k].push(it)}})})});
var STORY=CATS[0],STORY_ITEMS=[];STORY.groups.forEach(function(g){g.items.forEach(function(it){STORY_ITEMS.push(it)})});
var capOf=function(k){var m=0;COUNT_ITEMS[k].forEach(function(it){m=Math.max(m,it.tot||0,it.u==='$'?1e9:it.tg*20)});return m||1e9};

/* ---------- state ---------- */
function fresh(){return{v:VER,d:{},n:{},m:{},p:{spoil:true,chap:'auto',col:{},f:'all'},t:0}}
var SYNC=window.GLSync||null;
function migrate(o){var s=fresh();if(!o||typeof o!=='object')return s;
  // v0 (unversioned) shape: {done:{id:true}} - accepted for safety
  if(!o.v&&o.done)o={v:1,d:o.done,n:o.counts||{},p:o.prefs||{}};
  if(o.d&&typeof o.d==='object')Object.keys(o.d).forEach(function(k){if(o.d[k]&&ITEM[k])s.d[k]=1});
  if(o.n&&typeof o.n==='object')Object.keys(o.n).forEach(function(k){var v=Math.floor(Number(o.n[k]));if(COUNT_ITEMS[k]&&v>0)s.n[k]=Math.min(v,capOf(k))});
  if(o.p&&typeof o.p==='object'){if(typeof o.p.spoil==='boolean')s.p.spoil=o.p.spoil;if(o.p.chap==='auto'||/^[1-6]$/.test(String(o.p.chap)))s.p.chap=String(o.p.chap);
    if(o.p.col&&typeof o.p.col==='object')Object.keys(o.p.col).forEach(function(k){if(GROUP[k])s.p.col[k]=o.p.col[k]?1:0});if(/^(all|todo|done|miss)$/.test(o.p.f))s.p.f=o.p.f}
  // map finds (shared with map.html via js/map-sync.js)
  if(o.m&&typeof o.m==='object')s.m=SYNC?SYNC.cleanM(o.m):o.m;if(o.mh)s.mh=1;
  s.t=Number(o.t)||0;return s}
function load(){try{var raw=localStorage.getItem(KEY);return migrate(raw?JSON.parse(raw):null)}catch(e){return fresh()}}
var S=load(),canSave=true;
function save(){S.t=Date.now();try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){if(canSave){canSave=false;toast('Your browser blocked saving (private mode?). Export your progress to keep it.')}}}
addEventListener('storage',function(e){if(e.key===KEY){S=load();renderAll()}});

/* ---------- progress maths ---------- */
var storyAll=function(){for(var i=0;i<STORY_ITEMS.length;i++)if(!S.d[STORY_ITEMS[i].id])return false;return true};
function isDone(it){if(it.u==='auto')return !!S.d[it.id]||storyAll();if(it.cat.type==='check')return !!S.d[it.id];return val(it)>=it.tg}
function val(it){return S.n[it.key||it.id]||0}
function frac(it){if(it.u==='auto'||it.cat.type==='check')return isDone(it)?1:0;return Math.min(1,val(it)/it.tg)}
function prog(items){var f=0,d=0;items.forEach(function(it){var x=frac(it);f+=x;if(x>=1)d++});return{done:d,total:items.length,pct:items.length?f/items.length*100:0}}
var catItems=function(c){var a=[];c.groups.forEach(function(g){a=a.concat(g.items)});return a};
function overall(){var t=0;CATS.forEach(function(c){t+=prog(catItems(c)).pct});return t/CATS.length}
function curChap(){if(S.p.chap!=='auto')return Number(S.p.chap);for(var i=0;i<STORY_ITEMS.length;i++)if(!S.d[STORY_ITEMS[i].id])return STORY_ITEMS[i].grp.ch;return 6}
var revealed={};
function hiddenNow(it){if(!S.p.spoil||revealed[it.id])return false;var ch=it.grp.ch||it.ch;return !!ch&&ch>curChap()}
var pctTxt=function(p){return(p>0&&p<1?'<1':Math.floor(p))+'%'};

/* ---------- build ---------- */
var SRC=DATA.src;
var srcLinks=function(keys){return keys.map(function(k){var s=SRC[k];return s?'<a href="'+esc(s[1])+'" target="_blank" rel="noopener">'+esc(s[0])+'</a>':''}).join(' · ')};
var TAG={night:'Night only',jason:'Jason only',lucia:'Lucia only',miss:'Missable',skip:'Skippable',ue:'Ultimate Edition'};
var GRADE={Platinum:'pl',Gold:'au',Silver:'ag',Bronze:'cu'};
function rowCheck(it){var c=it.cat,g=it.grp,meta=[],lead='';
  if(c.id==='story'){lead='<span class="tk-no" aria-hidden="true">'+(it.no<10?'0':'')+it.no+'</span>';if(it.hid)meta.push('<span class="tk-b tk-b-mut">Kept secret by PC Gamer</span>')}
  if(c.id==='trophies'){lead='<span class="tk-gr tk-gr-'+GRADE[it.g]+'" aria-hidden="true"><svg viewBox="0 0 24 24" width="22" height="22"><path d="M7 4h10v3a5 5 0 0 1-10 0z M7 5H4a3 3 0 0 0 3 4 M17 5h3a3 3 0 0 1-3 4 M12 12v4 M8.5 20h7l-1-4h-5z" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round"/></svg></span>';
    meta.push('<span class="tk-b tk-b-'+GRADE[it.g]+'">'+esc(it.g)+'</span>');if(it.r!=null)meta.push('<span class="tk-b tk-b-mut" title="PS5 players who have it (Who Finished, launch week)">'+(it.r<1?it.r.toFixed(1):it.r)+'% have it</span>')}
  (it.tags||[]).forEach(function(t){meta.push('<span class="tk-b tk-b-'+(t==='miss'?'miss':'tag')+'">'+TAG[t]+'</span>')});
  if(it.miss&&!(it.tags||[]).length)meta.push('<span class="tk-b tk-b-miss">Missable</span>');
  if(it.u==='auto')meta.push('<span class="tk-b tk-b-tag">Auto from your story list</span>');
  var desc=it.d?'<span class="tk-d">'+esc(it.d)+'</span>':'';var tip=(it.tip||it.warn)?'<span class="tk-tip">'+esc(it.tip||it.warn)+'</span>':'';
  return '<li class="tk-row'+(c.id==='story'?' tk-mis':'')+'" data-id="'+it.id+'" data-q="'+esc((it.n+' '+(it.d||'')+' '+(it.tip||'')+' '+g.name+' '+(g.sub||'')).toLowerCase())+'">'+
   '<label class="tk-lab"><input class="tk-in" type="checkbox" data-id="'+it.id+'"><span class="tk-box" aria-hidden="true"><svg viewBox="0 0 24 24" width="20" height="20"><path d="m5 12.5 4.5 4.5L19 7.5" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg></span>'+lead+
   '<span class="tk-txt"><span class="tk-n">'+esc(it.n)+'</span>'+desc+(meta.length?'<span class="tk-meta">'+meta.join('')+'</span>':'')+tip+'</span></label>'+
   '<button class="tk-reveal'+(c.id==='story'?' tk-reveal-m':'')+'" type="button" data-reveal="'+it.id+'" aria-label="Reveal hidden name: '+(g.ch?'Chapter '+g.ch+', mission '+it.no:'trophy')+'"><span>Tap to reveal</span></button></li>'}
function rowCount(it){var k=it.key||it.id,step=it.u==='$'?5000:1,max=it.tot||(it.u==='$'?99999999:9999);
  var need=it.tot&&it.tot!==it.tg?'<span class="tk-b tk-b-tag">Need '+fmt(it.tg)+' of '+fmt(it.tot)+'</span>':(it.u==='$'?'<span class="tk-b tk-b-tag">Need '+money(it.tg)+'</span>':(it.tot?'<span class="tk-b tk-b-tag">All '+fmt(it.tot)+'</span>':'<span class="tk-b tk-b-tag">Need '+fmt(it.tg)+'</span>'));
  if(it.cat.id==='collect')need='';
  var unv=it.unv?'<span class="tk-b tk-b-unv">Unverified</span>':'',src=it.src?'<span class="tk-src">'+srcLinks(it.src)+'</span>':'';
  return '<li class="tk-row tk-cnt" data-id="'+it.id+'" data-k="'+k+'" data-q="'+esc((it.n+' '+(it.tip||'')+' '+it.grp.name).toLowerCase())+'">'+
   '<div class="tk-ctop"><span class="tk-dot" aria-hidden="true"><svg viewBox="0 0 24 24" width="16" height="16"><path d="m5 12.5 4.5 4.5L19 7.5" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/></svg></span>'+
   '<label class="tk-n" for="tk-n-'+it.id+'">'+esc(it.n)+'</label><span class="tk-val" aria-hidden="true"></span></div>'+
   '<div class="tk-bar" aria-hidden="true"><i></i></div>'+
   '<div class="tk-cbot"><div class="tk-step"><button type="button" class="tk-sb" data-step="-'+step+'" aria-label="Minus '+(it.u==='$'?money(step):'1')+', '+esc(it.n)+'">−</button>'+
   '<input class="tk-num" id="tk-n-'+it.id+'" type="number" inputmode="numeric" min="0" max="'+max+'" step="'+(it.u==='$'?1000:1)+'" data-k="'+k+'" aria-describedby="tk-h-'+it.id+'">'+
   '<button type="button" class="tk-sb" data-step="'+step+'" aria-label="Plus '+(it.u==='$'?money(step):'1')+', '+esc(it.n)+'">+</button></div>'+
   '<button type="button" class="tk-max" data-max="'+(it.cat.id==='collect'?it.tot:it.tg)+'" data-k="'+k+'">'+(it.cat.id==='collect'?'All found':'Done')+'</button></div>'+
   '<p class="tk-tip" id="tk-h-'+it.id+'">'+need+unv+' '+esc(it.tip||'')+' '+src+'</p></li>'}
function groupHead(g){var c=g.cat,badge='';
  if(g.sf==='y')badge='<span class="tk-b tk-b-ok">Counts</span>';else if(g.sf==='n')badge='<span class="tk-b tk-b-mut">Doesn\'t count</span>';else if(g.sf==='u')badge='<span class="tk-b tk-b-unv">Unclear</span>';
  if(g.tro)badge+='<span class="tk-b tk-b-cu">Trophy: '+esc(g.tro)+'</span>';
  if(g.id==='sf-prep')badge='<span class="tk-b tk-b-miss">Missable</span>';
  return '<h3 class="tk-gh"><button type="button" class="tk-gbtn" aria-expanded="true" aria-controls="tk-g-'+g.id+'" data-g="'+g.id+'">'+
   '<span class="tk-gt"><span class="tk-gname">'+esc(g.name)+'</span>'+(g.sub?'<span class="tk-gsub">'+esc(g.sub)+'</span>':'')+(badge?'<span class="tk-meta">'+badge+'</span>':'')+'</span>'+
   '<span class="tk-gp"><span class="tk-gnum"></span><span class="tk-gbar"><i></i></span></span><span class="tk-chev" aria-hidden="true"></span></button></h3>'}
function build(){var h='';
  CATS.forEach(function(c){h+='<section class="tk-cat" id="'+c.id+'" aria-labelledby="tk-h2-'+c.id+'"><div class="tk-cathead"><div><p class="tk-eyebrow">'+esc(c.short)+'</p><h2 class="tk-h2" id="tk-h2-'+c.id+'">'+esc(c.name)+'</h2></div>'+
    '<div class="tk-catring tk-ring" data-ring="'+c.id+'"></div></div><p class="tk-note">'+esc(c.note)+'</p>'+
    (c.id==='side'?'<p class="tk-sfc" id="tk-sfc" aria-live="off"></p>':'')+
    (c.id==='story'?'<div class="tk-chaprow"><label for="tk-chap">Spoiler shield hides names after</label><span class="tk-sel"><select id="tk-chap"><option value="auto" id="tk-chap-auto">Auto</option><option value="1">Chapter 1</option><option value="2">Chapter 2</option><option value="3">Chapter 3</option><option value="4">Chapter 4</option><option value="5">Chapter 5</option><option value="6">Story finished</option></select></span></div>':'')+
    '<div class="tk-catbar"><span class="tk-src">Sources: '+srcLinks(c.src)+'</span><button type="button" class="tk-link" data-all="'+c.id+'">Collapse all</button></div>';
    c.groups.forEach(function(g){h+='<div class="tk-grp" data-gid="'+g.id+'">'+groupHead(g)+'<div class="tk-gnote" hidden><span>Names in this '+(c.id==='story'?'chapter':'group')+' are hidden so nothing gets spoiled.</span><button type="button" class="tk-link" data-showg="'+g.id+'">Show names</button></div><ul class="tk-list'+(c.type==='count'||c.id==='trophies'?' tk-cols':'')+'" id="tk-g-'+g.id+'" role="list">'+g.items.map(function(it){return(c.type==='check'||it.u==='auto')?rowCheck(it):rowCount(it)}).join('')+'</ul></div>'});
    h+='<p class="tk-empty" hidden>Nothing here matches.</p></section>'});
  $('#tk-cats').innerHTML=h;
  // overview rings
  $('#tk-rings').innerHTML=CATS.map(function(c){return '<a class="tk-mini" href="#'+c.id+'"><span class="tk-ring tk-ring-s" data-ring="'+c.id+'"></span><span class="tk-mini-t"><b>'+esc(c.short)+'</b><small data-sum="'+c.id+'"></small></span></a>'}).join('');
  if(SYNC&&SYNC.pins().length){$('#tk-rings').classList.add('has-map');$('#tk-rings').insertAdjacentHTML('beforeend','<a class="tk-mini tk-mini-map" href="#map-finds"><span class="tk-ring tk-ring-s" data-ring="map"></span><span class="tk-mini-t"><b>Map</b><small data-sum="map"></small></span></a>')}
  $('#tk-jump').innerHTML=CATS.map(function(c){return '<a href="#'+c.id+'">'+esc(c.short)+'</a>'}).join('');
  var gid=0;$$('[data-ring]').forEach(function(el){el.innerHTML=ringSvg(++gid)});
}
function ringSvg(n){var r=42,C=2*Math.PI*r;return '<svg viewBox="0 0 100 100" aria-hidden="true"><defs><linearGradient id="tkg'+n+'" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffe3a3"/><stop offset=".55" stop-color="#ffb35c"/><stop offset="1" stop-color="#d9822b"/></linearGradient></defs>'+
  '<circle cx="50" cy="50" r="'+r+'" class="tk-rbg"/><circle cx="50" cy="50" r="'+r+'" class="tk-rfg" stroke="url(#tkg'+n+')" stroke-dasharray="'+C.toFixed(2)+'" stroke-dashoffset="'+C.toFixed(2)+'" transform="rotate(-90 50 50)"/></svg><b class="tk-rnum">0%</b>'}
function setRing(el,p){var c=el.querySelector('.tk-rfg');if(!c)return;var C=2*Math.PI*42;c.setAttribute('stroke-dashoffset',(C*(1-Math.min(100,p)/100)).toFixed(2));el.querySelector('.tk-rnum').textContent=pctTxt(p);el.classList.toggle('is-full',p>=100)}

/* ---------- render ---------- */
function defaultOpen(g){if(g.cat.id==='story')return g.ch===Math.min(curChap(),5);if(g.cat.id==='side')return g.id==='sf-prep'&&curChap()<=1;return true}
function isOpen(g){return g.id in S.p.col?!!S.p.col[g.id]:defaultOpen(g)}
var q='';
function renderAll(){
  // rows
  $$('.tk-row').forEach(function(li){var it=ITEM[li.dataset.id],d=isDone(it);li.classList.toggle('is-done',d);
    if(li.classList.contains('tk-cnt')){var v=val(it),inp=li.querySelector('.tk-num');if(document.activeElement!==inp)inp.value=v||'';inp.placeholder='0';
      var shown=it.u==='$'?money(v)+' / '+money(it.tg):fmt(v)+' / '+fmt(it.cat.id==='collect'?it.tot:it.tg);li.querySelector('.tk-val').textContent=shown;
      li.querySelector('.tk-bar i').style.transform='scaleX('+(it.cat.id==='collect'?Math.min(1,v/it.tot):frac(it))+')';
      var mx=li.querySelector('.tk-max');mx.disabled=v>=Number(mx.dataset.max)}
    else{var inp2=li.querySelector('.tk-in');inp2.checked=d;if(it.u==='auto')inp2.disabled=storyAll();var hid=hiddenNow(it);li.classList.toggle('is-blur',hid);
      if(hid){inp2.setAttribute('aria-label',(it.grp.ch?'Chapter '+it.grp.ch+', mission '+it.no:it.n)+' (name hidden to avoid spoilers)');}else inp2.removeAttribute('aria-label');
      li.querySelector('.tk-reveal').hidden=!hid}
    li.dataset.miss=it.miss?'1':''});
  // filters + search
  var f=S.p.f;
  $$('.tk-cat').forEach(function(sec){var any=false;
    $$('.tk-grp',sec).forEach(function(gEl){var g=GROUP[gEl.dataset.gid],vis=0;
      $$('.tk-row',gEl).forEach(function(li){var it=ITEM[li.dataset.id],d=li.classList.contains('is-done'),ok=(f==='all')||(f==='todo'&&!d)||(f==='done'&&d)||(f==='miss'&&(it.miss||(g.id==='sf-prep')));
        if(ok&&q){var hay=hiddenNow(it)?(g.name+' '+(g.sub||'')).toLowerCase():li.dataset.q;ok=hay.indexOf(q)>=0}li.hidden=!ok;if(ok)vis++});
      gEl.hidden=!vis;if(vis)any=true;var open=q||f!=='all'?true:isOpen(g);var btn=gEl.querySelector('.tk-gbtn');btn.setAttribute('aria-expanded',open?'true':'false');gEl.querySelector('.tk-list').hidden=!open;
      var anyHid=g.items.some(hiddenNow);gEl.querySelector('.tk-gnote').hidden=!(open&&anyHid);var p=prog(g.items);gEl.querySelector('.tk-gnum').textContent=p.done+'/'+p.total;gEl.querySelector('.tk-gbar i').style.transform='scaleX('+(p.pct/100)+')';gEl.classList.toggle('is-done',p.done===p.total)});
    sec.querySelector('.tk-empty').hidden=any;var c=CATS.filter(function(x){return x.id===sec.id})[0];
    var allOpen=c.groups.every(isOpen);sec.querySelector('[data-all]').textContent=allOpen?'Collapse all':'Expand all';sec.querySelector('[data-all]').hidden=!!(q||f!=='all')});
  // rings
  CATS.forEach(function(c){var p=prog(catItems(c));$$('[data-ring="'+c.id+'"]').forEach(function(el){setRing(el,p.pct)});var s=$('[data-sum="'+c.id+'"]');if(s)s.textContent=p.done+' of '+p.total})
  renderMap();
  var o=overall();setRing($('#tk-ring-all'),o);var ob=$('#tk-obar');if(ob)ob.style.transform='scaleX('+(Math.min(100,o)/100)+')';var tot=0,dn=0;CATS.forEach(function(c){var p=prog(catItems(c));tot+=p.total;dn+=p.done});
  $('#tk-all-sum').textContent=dn+' of '+tot+' done';
  // strangers counter
  var sfDone=0,sfMax=0;GROUPS_SF.forEach(function(g){if(g.sf==='y'){sfMax++;if(g.items.every(isDone))sfDone++}});
  var sfc=$('#tk-sfc');if(sfc)sfc.innerHTML='<b>'+sfDone+' of 8</b> counting strands done for the Strangers &amp; Freaks trophy'+(sfDone>=8?' 🏆':'')+' <small>('+sfMax+' strands are listed as counting)</small>';
  renderNext();renderMiss();renderPrefs();
  $('#tk-nores').hidden=!(q||f!=='all')||$$('.tk-row').some(function(li){return !li.hidden})}
var GROUPS_SF=CATS[3].groups;
function renderNext(){var box=$('#tk-next'),nx=null;for(var i=0;i<STORY_ITEMS.length;i++)if(!S.d[STORY_ITEMS[i].id]){nx=STORY_ITEMS[i];break}
  if(!nx){box.innerHTML='<p class="tk-k">Next up</p><p class="tk-nx-t">Story done. Credits rolled.</p><p class="tk-nx-s">Your 100% checklist is open in the game now: Progress › Stats › 100% Completion.</p><a class="tk-btn tk-btn-pri" href="#hundred">Work the 100% list</a>';return}
  var g=nx.grp,left=g.items.filter(function(x){return !S.d[x.id]}).length;
  box.innerHTML='<p class="tk-k">Next up · Chapter '+g.ch+' · Mission '+nx.no+'</p><p class="tk-nx-t">'+esc(nx.n)+'</p><p class="tk-nx-s">'+esc(g.sub)+' · '+left+' left in this chapter'+(g.ch===1&&nx.no<=21?' · Save before Tourist Trap':'')+'</p>'+
   '<div class="tk-nx-b"><button type="button" class="tk-btn tk-btn-pri" data-mark="'+nx.id+'">Mark done</button><a class="tk-btn" href="#'+g.id+'" data-goto="'+g.id+'">Show in list</a></div>'}
function renderMiss(){var list=[];CATS.forEach(function(c){catItems(c).forEach(function(it){if((it.miss)&&!isDone(it))list.push(it)})});
  var box=$('#tk-miss');if(!list.length){box.innerHTML='<p class="tk-k">Missables to watch</p><p class="tk-nx-s">Nothing missable left on your list. No trophy or 100% line can be missed anyway (PowerPyx).</p>';return}
  box.innerHTML='<p class="tk-k">Missables to watch <span class="tk-cnt-b">'+list.length+'</span></p><ul class="tk-mlist" role="list">'+list.map(function(it){var where=it.grp.id==='sf-prep'?'Before Tourist Trap':it.grp.name;
   return '<li><label class="tk-mlab"><input type="checkbox" class="tk-in" data-id="'+it.id+'"><span class="tk-box tk-box-s" aria-hidden="true"><svg viewBox="0 0 24 24" width="16" height="16"><path d="m5 12.5 4.5 4.5L19 7.5" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg></span><span><b>'+esc(it.n)+'</b><small>'+esc(where)+(it.tip?' · '+esc(it.tip):'')+'</small></span></label></li>'}).join('')+
   '</ul><p class="tk-fine">None of these affect trophies or 100%. They\'re just gone for good if you skip them.</p>'}
function renderPrefs(){$('#tk-spoil').checked=S.p.spoil;$('#tk-chap').value=S.p.chap;var c=curChap();$('#tk-chap-auto').textContent=c>5?'Auto (story done)':'Auto (your chapter: '+c+')';
  $$('[data-f]').forEach(function(b){b.setAttribute('aria-pressed',b.dataset.f===S.p.f?'true':'false')})}

/* ---------- live announcements ---------- */
var live=$('#tk-live'),lt;function say(t){clearTimeout(lt);lt=setTimeout(function(){live.textContent=t},60)}
function toast(t){var el=$('#tk-toast');el.textContent=t;el.classList.add('on');clearTimeout(el._t);el._t=setTimeout(function(){el.classList.remove('on')},3200)}
function announce(it){var g=it.grp,p=prog(g.items);say((isDone(it)?'Done: ':'Not done: ')+(hiddenNow(it)?'hidden mission':it.n)+'. '+g.name+': '+p.done+' of '+p.total+'. Overall '+Math.floor(overall())+'%.')}

/* ---------- events ---------- */
function setCheck(id,on){var it=ITEM[id];if(!it)return;if(on)S.d[id]=1;else delete S.d[id];save();renderAll();announce(it);
  if(on&&it.cat.id==='story'&&it.grp.items.every(function(x){return S.d[x.id]}))toast(it.grp.name+' complete: '+it.grp.sub);}
function setCount(k,v){v=Math.max(0,Math.min(Math.floor(Number(v)||0),capOf(k)));if(v)S.n[k]=v;else delete S.n[k];save();renderAll();var it=COUNT_ITEMS[k][0];
  say(it.n+': '+(it.u==='$'?money(v):fmt(v))+(isDone(it)?', done.':'.')+' Overall '+Math.floor(overall())+'%.')}
root.addEventListener('change',function(e){var t=e.target;
  if(t.classList.contains('tk-in'))setCheck(t.dataset.id,t.checked);
  else if(t.classList.contains('tk-num'))setCount(t.dataset.k,t.value);
  else if(t.id==='tk-spoil'){S.p.spoil=t.checked;save();renderAll();say(t.checked?'Spoiler shield on':'Spoiler shield off. All mission names shown.')}
  else if(t.id==='tk-chap'){S.p.chap=t.value;save();renderAll()}
  else if(t.id==='tk-file'){importFile(t.files[0]);t.value=''}});
root.addEventListener('keydown',function(e){if(e.target.classList.contains('tk-num')&&e.key==='Enter'){e.preventDefault();setCount(e.target.dataset.k,e.target.value)}});
root.addEventListener('click',function(e){var b=e.target.closest('button,a');if(!b||!root.contains(b))return;
  if(b.dataset.step){var li=b.closest('.tk-cnt'),k=li.dataset.k;setCount(k,(S.n[k]||0)+Number(b.dataset.step))}
  else if(b.dataset.max){setCount(b.dataset.k,Math.max(Number(b.dataset.max),S.n[b.dataset.k]||0))}
  else if(b.dataset.showg){GROUP[b.dataset.showg].items.forEach(function(it){revealed[it.id]=1});renderAll();say('Names shown for '+GROUP[b.dataset.showg].name)}
  else if(b.dataset.reveal){revealed[b.dataset.reveal]=1;renderAll();var li2=b.closest('.tk-row');if(li2)li2.querySelector('.tk-in').focus()}
  else if(b.dataset.g){var g=GROUP[b.dataset.g];S.p.col[g.id]=isOpen(g)?0:1;save();renderAll()}
  else if(b.dataset.all){var c=CATS.filter(function(x){return x.id===b.dataset.all})[0],open=!c.groups.every(isOpen);c.groups.forEach(function(g){S.p.col[g.id]=open?1:0});save();renderAll()}
  else if(b.dataset.f){S.p.f=b.dataset.f;save();renderAll();say('Showing '+b.textContent.trim().toLowerCase())}
  else if(b.dataset.mark){setCheck(b.dataset.mark,true)}
  else if(b.dataset.goto){e.preventDefault();S.p.col[b.dataset.goto]=1;save();renderAll();var el=document.getElementById('tk-g-'+b.dataset.goto);var first=el&&el.querySelector('.tk-row:not(.is-done) .tk-in');if(first){first.closest('.tk-row').scrollIntoView({behavior:reduce?'auto':'smooth',block:'center'});first.focus({preventScroll:true})}}
  else if(b.id==='tk-export')exportFile();
  else if(b.id==='tk-import')$('#tk-file').click();
  else if(b.id==='tk-copy'||b.id==='ms-copy')copyCode();
  else if(b.id==='tk-load')loadCode($('#tk-code').value);
  else if(b.id==='tk-reset')openReset();
  else if(b.id==='tk-old')importOld();
  else if(b.id==='tk-clear'){$('#tk-q').value='';q='';renderAll();$('#tk-q').focus()}});
var qt;$('#tk-q').addEventListener('input',function(e){clearTimeout(qt);qt=setTimeout(function(){q=e.target.value.trim().toLowerCase();renderAll();
  var n=$$('.tk-row').filter(function(li){return !li.hidden}).length;say(q?n+' match'+(n===1?'':'es'):'Search cleared')},120)});
addEventListener('keydown',function(e){if(e.key==='Escape'&&document.activeElement===$('#tk-q')&&q){$('#tk-q').value='';q='';renderAll()}});

/* ---------- export / import / share ---------- */
function exportFile(){var o={app:'gatorline-tracker',v:VER,exported:new Date().toISOString(),data:S};var a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(o,null,1)],{type:'application/json'}));
  a.download='gatorline-gta6-progress-'+new Date().toISOString().slice(0,10)+'.json';document.body.appendChild(a);a.click();setTimeout(function(){URL.revokeObjectURL(a.href);a.remove()},500);toast('Progress file downloaded.')}
function replaceWith(o,label){if(o&&o.hasMap===false)o.m=S.m;var next=migrate(o);next.mh=S.mh;next.p=Object.assign({},S.p,{f:'all'});S=next;save();renderAll();toast(label);say(label+' Overall '+Math.floor(overall())+'%.')}
function importFile(file){if(!file)return;if(file.size>500000){toast('That file is too big to be a Gatorline save.');return}var r=new FileReader();r.onload=function(){try{var o=JSON.parse(r.result);var d=o&&o.app==='gatorline-tracker'?o.data:(o&&o['gta6hq:tracker']?JSON.parse(o['gta6hq:tracker']):null);
   if(!d)throw 0;if(!confirm('Replace your progress on this device with the file?'))return;replaceWith(d,'Progress imported.')}catch(e){toast("That file isn't a Gatorline tracker save.")}};r.readAsText(file)}
var b64=function(bytes){var s='';bytes.forEach(function(b){s+=String.fromCharCode(b)});return btoa(s).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'')};
var unb64=function(s){s=s.replace(/-/g,'+').replace(/_/g,'/');while(s.length%4)s+='=';var bin=atob(s),a=[];for(var i=0;i<bin.length;i++)a.push(bin.charCodeAt(i));return a};
function encode(){if(SYNC){var c=SYNC.encode(S);if(c)return c}var bytes=new Array(Math.ceil(CHECK_ORDER.length/8)).fill(0);CHECK_ORDER.forEach(function(id,i){if(S.d[id])bytes[i>>3]|=1<<(i&7)});
  while(bytes.length&&!bytes[bytes.length-1])bytes.pop();var counts=COUNT_KEYS.map(function(k){return S.n[k]?S.n[k].toString(36):''}).join('_').replace(/_+$/,'');return 'GL'+VER+'.'+b64(bytes)+'.'+counts}
function decode(code){if(SYNC){var r=SYNC.decode(code);if(r||window.TK_DATA)return r}code=String(code||'').trim().replace(/^.*#import=/,'');var m=/^GL(\d+)\.([A-Za-z0-9_-]*)\.([0-9a-z_]*)$/.exec(code);if(!m||Number(m[1])!==1)return null;var bytes=unb64(m[2]),d={},n={};
  CHECK_ORDER.forEach(function(id,i){if((bytes[i>>3]||0)&(1<<(i&7)))d[id]=1});m[3].split('_').forEach(function(x,i){if(x&&COUNT_KEYS[i])n[COUNT_KEYS[i]]=parseInt(x,36)});return{v:1,d:d,n:n}}
function copyCode(){var code=encode(),url='https://gatorlinehq.com/tracker.html#import='+code;$('#tk-code').value=code;
  var done=function(){toast('Share link copied. Open it on another device to load this progress.')};
  if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(url).then(done,function(){$('#tk-code').select();toast('Copy the code from the box.')});else{$('#tk-code').select();toast('Copy the code from the box.')}}
function loadCode(code){var d=decode(code);if(!d){toast("That code doesn't look right. It starts with GL1.");return}if(!confirm('Replace your progress on this device with this code?'))return;replaceWith(d,'Progress loaded from code.')}
function checkHash(){var m=/#import=(GL[^&]+)/.exec(location.hash);if(!m)return;var d=decode(decodeURIComponent(m[1]));history.replaceState(null,'',location.pathname+location.search);if(!d)return;
  var bar=$('#tk-shared');bar.hidden=false;var n=Object.keys(d.d).length;bar.querySelector('p').textContent='Someone shared their progress with you ('+n+' items ticked). Load it? This replaces your progress on this device.';
  bar.querySelector('[data-yes]').onclick=function(){bar.hidden=true;replaceWith(d,'Shared progress loaded.')};bar.querySelector('[data-no]').onclick=function(){bar.hidden=true}}
// old 100% checklist (checklist.html) stored chapter ticks under gta6hq:trk
function oldChapters(){try{var t=JSON.parse(localStorage.getItem('gta6hq:trk')||'{}');return[1,2,3,4,5].filter(function(n){return t['ck-ch'+n]})}catch(e){return[]}}
function importOld(){oldChapters().forEach(function(n){STORY.groups[n-1].items.forEach(function(it){S.d[it.id]=1})});save();$('#tk-oldbar').hidden=true;renderAll();toast('Chapters from your old checklist ticked.')}
// reset
function openReset(){var dlg=$('#tk-dlg');if(dlg&&dlg.showModal){dlg.showModal();dlg.querySelector('[data-cancel]').focus()}else if(confirm('Reset all tracker progress on this device? This cannot be undone.'))doReset()}
function doReset(){var keep=S.p;S=fresh();S.p.spoil=keep.spoil;save();revealed={};renderAll();toast('Tracker reset.');say('All progress cleared.')}
var dlg=$('#tk-dlg');if(dlg){dlg.addEventListener('click',function(e){if(e.target.dataset.cancel!=null||e.target===dlg)dlg.close();if(e.target.dataset.confirm!=null){dlg.close();doReset()}})}

/* ---------- map finds (two-way sync with map.html) ---------- */
var MAPBOX=$('#map-finds-list'),mapOpen={};
function buildMap(){if(!SYNC||!MAPBOX)return;var by={};SYNC.pins().forEach(function(p){if(p.ok)(by[p.c]=by[p.c]||[]).push(p)});
  MAPBOX.innerHTML=Object.keys(SYNC.CAT).filter(function(k){return by[k]}).map(function(k){var C=SYNC.CAT[k];
    return '<details class="ms-cat" data-c="'+k+'"><summary><i class="ms-dot" style="background:'+C[0]+'" aria-hidden="true"></i><span class="ms-cn">'+esc(C[1])+'</span><span class="ms-cnum" data-mc="'+k+'"></span><span class="ms-cbar" aria-hidden="true"><i data-mb="'+k+'"></i></span></summary><ul class="ms-list" role="list">'+
      by[k].map(function(p){return '<li class="ms-row" data-pin="'+p.id+'"><label class="ms-lab"><input type="checkbox" class="ms-in" data-pin="'+p.id+'"><span class="tk-box" aria-hidden="true"><svg viewBox="0 0 24 24" width="18" height="18"><path d="m5 12.5 4.5 4.5L19 7.5" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg></span><span class="ms-txt"><b>'+esc(p.n)+'</b><small>'+esc((p.sub||C[1])+' · '+p.at)+(p.st!=='sourced'?' · '+(p.st==='disputed'?'Disputed':'Unverified'):'')+'</small></span></label><a class="ms-go" href="map.html#pin='+p.id+'" aria-label="Show '+esc(p.n)+' on the map">Map</a></li>'}).join('')+'</ul></details>'}).join('');
  MAPBOX.addEventListener('change',function(e){var t=e.target;if(!t.classList.contains('ms-in'))return;var p=SYNC.pin(t.dataset.pin);SYNC.setFound(t.dataset.pin,t.checked);say((p?p.n:'Pin')+(t.checked?' marked found.':' unmarked.'))});
  SYNC.onChange(function(m){S.m=m;renderMap()})}
function renderMap(){if(!SYNC||!MAPBOX)return;var m=S.m||{},st=SYNC.stats(m);
  $$('.ms-in',MAPBOX).forEach(function(inp){var on=!!m[inp.dataset.pin];inp.checked=on;inp.closest('.ms-row').classList.toggle('is-done',on)});
  Object.keys(st.by).forEach(function(k){var b=st.by[k],n=$('[data-mc="'+k+'"]',MAPBOX),bar=$('[data-mb="'+k+'"]',MAPBOX);if(n)n.textContent=b.done+'/'+b.total;if(bar)bar.style.transform='scaleX('+(b.total?b.done/b.total:0)+')'});
  var pct=st.total?st.done/st.total*100:0;$$('[data-ring="map"]').forEach(function(el){setRing(el,pct)});var sm=$('[data-sum="map"]');if(sm)sm.textContent=st.done+' of '+st.total;
  var pill=$('#ms-pill');if(pill)pill.textContent=st.done+' / '+st.total+' found'}

/* ---------- boot ---------- */
build();buildMap();renderAll();checkHash();
if(!Object.keys(S.d).length&&oldChapters().length){var ob=$('#tk-oldbar');ob.hidden=false;ob.querySelector('p').textContent='You ticked '+oldChapters().map(function(n){return 'Chapter '+n}).join(', ')+' on the old 100% checklist. Tick those missions here too?'}
var hdr=document.querySelector('header.pills');function top(){document.documentElement.style.setProperty('--tk-top',(hdr?Math.round(hdr.getBoundingClientRect().height):64)+'px')}top();addEventListener('resize',top,{passive:true});
root.classList.add('is-ready');
})();
