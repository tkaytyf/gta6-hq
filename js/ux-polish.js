/* Gatorline UX polish: Spotlight search (Ctrl/Cmd+K), My Gatorline drawer, hero depth.
   Loaded on every content page from app.js. Everything is stored on this device only (localStorage). */
(function(){
'use strict';
if(window.__glUx)return;window.__glUx=1;
var D=document,W=window,root=D.documentElement;
var K_RS='gl-recent-searches-v1',K_BM='gl-bookmarks-v1',K_RP='gl-recent-pages-v1';
var $=function(s,c){return(c||D).querySelector(s)},$$=function(s,c){return Array.prototype.slice.call((c||D).querySelectorAll(s))};
var esc=function(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})};
var RM=W.matchMedia?W.matchMedia('(prefers-reduced-motion: reduce)'):{matches:false};
var IS_MAC=/Mac|iPhone|iPad|iPod/.test((navigator.platform||'')+' '+(navigator.userAgent||''));

/* ---------- storage helpers (never throw) ---------- */
function lsGet(k,d){try{var v=localStorage.getItem(k);return v===null?d:JSON.parse(v)}catch(e){return d}}
function lsSet(k,v){try{localStorage.setItem(k,JSON.stringify(v));return true}catch(e){return false}}
function lsRaw(k){try{return localStorage.getItem(k)}catch(e){return null}}
function list(k){var a=lsGet(k,[]);return Array.isArray(a)?a:[]}

/* ---------- current page ---------- */
function pageUrl(){var p=location.pathname.split('/').pop();return p||'index.html'}
function pageTitle(){var t=(D.title||'').replace(/\s*[|·–-]\s*Gatorline.*$/i,'').replace(/\s+/g,' ').trim();
  if(pageUrl()==='index.html'||/^Gatorline:/.test(t))return 'Home';return (t||pageUrl()).slice(0,90)}
var SKIP_PAGES={'404.html':1,'offline.html':1};
function trackPage(){var u=pageUrl();if(SKIP_PAGES[u]||!/\.html$/.test(u))return;
  var a=list(K_RP).filter(function(x){return x&&x.u&&x.u!==u});a.unshift({u:u,t:pageTitle(),ts:Date.now()});lsSet(K_RP,a.slice(0,6))}

/* ---------- inline icons ---------- */
var I={
 search:'<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="6.5"/><path d="m20 20-4.2-4.2"/></svg>',
 mark:'<svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 4h10a1 1 0 0 1 1 1v15l-6-3.8L6 20V5a1 1 0 0 1 1-1z"/></svg>',
 x:'<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>',
 clock:'<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="8"/><path d="M12 8v4.5l3 1.8"/></svg>',
 go:'<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h13M13 6l6 6-6 6"/></svg>'
};

/* ---------- shared overlay helpers ---------- */
var openLayer=null,lastFocus=null;
function lock(on){root.classList.toggle('gl-lock',!!on)}
function focusables(c){return $$('a[href],button:not([disabled]),input:not([disabled]),select,textarea,[tabindex]:not([tabindex="-1"])',c).filter(function(e){return e.offsetParent!==null||e===D.activeElement})}
function trap(e,c){if(e.key!=='Tab')return;var f=focusables(c);if(!f.length){e.preventDefault();return}
  var i=f.indexOf(D.activeElement);if(e.shiftKey&&i<=0){e.preventDefault();f[f.length-1].focus()}else if(!e.shiftKey&&(i===f.length-1||i<0)){e.preventDefault();f[0].focus()}}
function show(el){el.hidden=false;void el.offsetWidth;el.classList.add('on')}
function hide(el,done){el.classList.remove('on');var d=RM.matches?0:220;setTimeout(function(){if(!el.classList.contains('on'))el.hidden=true;done&&done()},d)}

/* =====================================================================
   1. SPOTLIGHT SEARCH
   ===================================================================== */
var SP=null,IDX=null,idxState=0,spItems=[],spSel=-1,spCat='All',spQ='';
var CATS=[['All','All'],['Guides','Guides'],['Tools','Tools'],['Database','Database'],['Community','Community'],['Car','Cars'],['Weapon','Weapons'],['Mission','Missions'],['Section','Sections']];
var norm=function(s){return String(s==null?'':s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'')};
var CAT_BOOST={Guides:3,Tools:3,Database:3,Community:2,Home:2,Section:0};
function loadIndex(){if(idxState===2)return Promise.resolve(IDX);if(idxState===1)return IDX_P;
  idxState=1;IDX_P=fetch('search-index.json').then(function(r){if(!r.ok)throw 0;return r.json()}).then(function(j){IDX=(Array.isArray(j)?j:[]).map(function(it){
    return{it:it,t:norm(it.t),d:norm(it.d),x:norm(it.x),g:norm(it.g),k:norm(it.k==='Section'?'section':it.k)+' '+norm(CATLABEL[it.k]||''),p:norm(it.p)}});idxState=2;return IDX}).catch(function(){IDX=[];idxState=2;return IDX});return IDX_P}
var IDX_P=null,CATLABEL={Car:'cars',Weapon:'weapons',Mission:'missions',Section:'sections'};
function scoreOf(e,terms,rawq){var s=0;for(var i=0;i<terms.length;i++){var w=terms[i],m=0;
    if(e.t===w)m=14;else if(e.t.indexOf(w)===0)m=10;else if((' '+e.t).indexOf(' '+w)>-1)m=8;else if(e.t.indexOf(w)>-1)m=5;
    else if(e.g&&((' '+e.g.replace(/[,;|]/g,' ')).indexOf(' '+w)>-1))m=4;else if(e.g&&e.g.indexOf(w)>-1)m=3;else if(e.x.indexOf(w)>-1)m=3.5;else if(e.k.indexOf(w)>-1)m=3;else if(e.p.indexOf(w)>-1)m=2.5;else if(e.d.indexOf(w)>-1)m=2;
    if(!m)return 0;s+=m}
  if(e.t.indexOf(rawq)>-1)s+=4;return s+(CAT_BOOST[e.it.k]||0)-(e.it.s?2:0)}
function termsOf(q){var terms=norm(q).trim().split(/\s+/).filter(Boolean),kept=terms.filter(function(w){return !SKIPW[w]});return kept.length?kept:terms}
var SKIPW={gta:1,'6':1,vi:1,gta6:1,grand:1,theft:1,auto:1};
function runSearch(q){var terms=termsOf(q),rawq=norm(q).trim();if(!terms.length||!IDX)return[];
  return IDX.map(function(e){if(e.it.s&&rawq.length<3)return null;var sc=scoreOf(e,terms,rawq);return sc?{e:e,sc:sc}:null}).filter(Boolean)
    .sort(function(a,b){return b.sc-a.sc||a.e.it.t.length-b.e.it.t.length})}
function hl(text,terms){var out=esc(text);terms.forEach(function(w){if(w.length<1)return;try{out=out.replace(new RegExp('('+w.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+')(?![^<]*>)','ig'),'<mark>$1</mark>')}catch(e){}});return out}
function catName(k){return k==='Section'?'Section':(CATLABEL[k]?k:k)}
function buildSpotlight(){if(SP)return SP;
  SP=D.createElement('div');SP.className='gl-sp';SP.id='gl-sp';SP.hidden=true;
  SP.innerHTML='<div class="gl-sp-back" data-gl-close></div><div class="gl-sp-box" role="dialog" aria-modal="true" aria-label="Search Gatorline">'+
   '<div class="gl-sp-bar">'+I.search+'<input id="gl-sp-q" type="search" role="combobox" aria-expanded="true" aria-controls="gl-sp-list" aria-autocomplete="list" aria-label="Search Gatorline" placeholder="Search guides, cars, weapons, missions…" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" enterkeyhint="search"><kbd class="gl-kbd gl-sp-esc" aria-hidden="true">Esc</kbd><button type="button" class="gl-sp-x" aria-label="Close search" data-gl-close>'+I.x+'</button></div>'+
   '<div class="gl-sp-pills" id="gl-sp-pills" role="group" aria-label="Filter by category"></div>'+
   '<div class="gl-sp-scroll"><ul class="gl-sp-list" id="gl-sp-list" role="listbox" aria-label="Search results"></ul></div>'+
   '<div class="gl-sp-foot"><span class="gl-sp-hint"><kbd class="gl-kbd">↑</kbd><kbd class="gl-kbd">↓</kbd> move <kbd class="gl-kbd">↵</kbd> open <kbd class="gl-kbd">Esc</kbd> close</span><span class="gl-sp-count" id="gl-sp-count" role="status" aria-live="polite"></span></div></div>';
  D.body.appendChild(SP);
  SP.addEventListener('click',function(e){if(e.target.closest('[data-gl-close]'))closeSpotlight();
    var p=e.target.closest('[data-cat]');if(p){spCat=p.getAttribute('data-cat');spSel=-1;renderSpotlight();$('#gl-sp-q').focus();return}
    var rc=e.target.closest('[data-recent]');if(rc){var q=rc.getAttribute('data-recent'),inp=$('#gl-sp-q');inp.value=q;inp.focus();onSpInput();return}
    if(e.target.closest('[data-clear-recent]')){lsSet(K_RS,[]);renderSpotlight();return}
    var a=e.target.closest('a.gl-sp-link');if(a){saveSearch($('#gl-sp-q').value)}});
  SP.addEventListener('mousemove',function(e){var li=e.target.closest('li[data-i]');if(li){var i=+li.getAttribute('data-i');if(i!==spSel){spSel=i;paintSel(false)}}});
  $('#gl-sp-q').addEventListener('input',onSpInput);
  return SP}
function saveSearch(q){q=String(q||'').trim();if(q.length<2)return;var a=list(K_RS).filter(function(x){return typeof x==='string'&&norm(x)!==norm(q)});a.unshift(q.slice(0,60));lsSet(K_RS,a.slice(0,6))}
function onSpInput(){spQ=$('#gl-sp-q').value;spSel=-1;renderSpotlight()}
function pillsHtml(counts){return CATS.map(function(c){var n=counts?(c[0]==='All'?counts.All:(counts[c[0]]||0)):null;if(n===0&&spCat!==c[0])return '';
    return '<button type="button" class="gl-pill'+(spCat===c[0]?' on':'')+(n===0?' zero':'')+'" data-cat="'+c[0]+'" aria-pressed="'+(spCat===c[0])+'">'+c[1]+(n?'<i>'+n+'</i>':'')+'</button>'}).join('')}
var QUICK=['map.html','tracker.html','first-10-hours.html','money.html','news.html','tools.html'];
function rowHtml(r,i,terms,extra){var it=r.e.it,sub=it.k==='Section'?'Section · '+(it.p||''):catName(it.k);
  var dd=it.d||'';if(it.k==='Section'&&/^[a-z]/.test(dd))dd=dd.replace(/^[a-z]+\s+/,'');var d=dd.slice(0,118)+(dd.length>118?'…':'');
  return '<li role="option" id="gl-o'+i+'" data-i="'+i+'" aria-selected="false"><a class="gl-sp-link" href="'+esc(it.u)+'" tabindex="-1"><span class="gl-sp-k">'+esc(sub)+(it.s?'<em>Spoiler</em>':'')+'</span><b>'+hl(it.t,terms)+'</b>'+(d?'<small>'+hl(d,terms)+'</small>':'')+'<span class="gl-sp-go" aria-hidden="true">'+I.go+'</span></a></li>'}
function renderSpotlight(){var ul=$('#gl-sp-list'),pills=$('#gl-sp-pills'),cnt=$('#gl-sp-count'),inp=$('#gl-sp-q'),q=inp.value.trim();
  if(idxState!==2){ul.innerHTML='<li class="gl-sp-empty" role="presentation">Loading the index…</li>';pills.innerHTML=pillsHtml(null);cnt.textContent='';return}
  if(!q){var rec=list(K_RS).filter(function(x){return typeof x==='string'}),h='';
    pills.innerHTML=pillsHtml(null);spItems=[];
    var qk=QUICK.map(function(u){return IDX.filter(function(e){return e.it.u===u&&e.it.k!=='Section'})[0]}).filter(Boolean).map(function(e){return{e:e,sc:0}});
    if(spCat!=='All'){qk=IDX.filter(function(e){return e.it.k===spCat&&!e.it.s}).slice(0,6).map(function(e){return{e:e,sc:0}})}
    if(rec.length&&spCat==='All')h+='<li class="gl-sp-sec" role="presentation"><span>Recent searches</span><button type="button" data-clear-recent>Clear</button></li><li class="gl-sp-recents" role="presentation">'+rec.map(function(x){return '<button type="button" class="gl-chip" data-recent="'+esc(x)+'">'+I.clock+'<span>'+esc(x)+'</span></button>'}).join('')+'</li>';
    else if(spCat==='All')h+='<li class="gl-sp-sec" role="presentation"><span>Try searching</span></li><li class="gl-sp-recents" role="presentation">'+['Vice','Infernus','bigfoot','trophy'].map(function(x){return '<button type="button" class="gl-chip" data-recent="'+x+'"><span>'+x+'</span></button>'}).join('')+'</li>';
    h+='<li class="gl-sp-sec" role="presentation"><span>'+(spCat==='All'?'Jump to':'Browse '+catLabel(spCat))+'</span></li>';
    spItems=qk;h+=qk.map(function(r,i){return rowHtml(r,i,[])}).join('');ul.innerHTML=h;cnt.textContent='';inp.removeAttribute('aria-activedescendant');return}
  var all=runSearch(q),counts={All:all.length};all.forEach(function(r){counts[r.e.it.k]=(counts[r.e.it.k]||0)+1});
  var res=spCat==='All'?all:all.filter(function(r){return r.e.it.k===spCat}),terms=termsOf(q),shown=res.slice(0,40);
  pills.innerHTML=pillsHtml(counts);spItems=shown;
  ul.innerHTML=shown.length?shown.map(function(r,i){return rowHtml(r,i,terms)}).join(''):'<li class="gl-sp-empty" role="presentation">No results for “'+esc(q)+'”'+(spCat!=='All'?' in '+esc(catLabel(spCat)):'')+'.<br><small>Try a shorter word, or pick All.</small></li>';
  cnt.textContent=res.length?(res.length>shown.length?'Top '+shown.length+' of '+res.length:res.length+' result'+(res.length===1?'':'s')):'No results';
  if(shown.length&&spSel<0)spSel=0;paintSel(true)}
function catLabel(k){for(var i=0;i<CATS.length;i++)if(CATS[i][0]===k)return CATS[i][1];return k}
function paintSel(scroll){var rows=$$('#gl-sp-list li[data-i]'),inp=$('#gl-sp-q');
  rows.forEach(function(li){var on=+li.getAttribute('data-i')===spSel;li.classList.toggle('sel',on);li.setAttribute('aria-selected',on?'true':'false');if(on){inp.setAttribute('aria-activedescendant',li.id);if(scroll!==false&&li.scrollIntoView)li.scrollIntoView({block:'nearest'})}});
  if(spSel<0)inp.removeAttribute('aria-activedescendant')}
function openSpotlight(prefill){closeDrawer(true);buildSpotlight();if(openLayer==='sp')return;lastFocus=D.activeElement;openLayer='sp';lock(true);
  var inp=$('#gl-sp-q');inp.value=typeof prefill==='string'?prefill:'';spQ=inp.value;spCat='All';spSel=-1;show(SP);renderSpotlight();inp.focus();
  loadIndex().then(function(){if(openLayer==='sp')renderSpotlight()})}
function closeSpotlight(quiet){if(openLayer!=='sp')return;openLayer=null;lock(false);hide(SP);if(!quiet&&lastFocus&&lastFocus.focus)try{lastFocus.focus()}catch(e){}}
function spKey(e){var rows=$$('#gl-sp-list li[data-i]');
  if(e.key==='Escape'){e.preventDefault();e.stopPropagation();closeSpotlight();return}
  if(e.key==='ArrowDown'||e.key==='ArrowUp'){if(!rows.length)return;e.preventDefault();var n=rows.length;spSel=spSel<0?(e.key==='ArrowDown'?0:n-1):(spSel+(e.key==='ArrowDown'?1:-1)+n)%n;paintSel(true);return}
  if(e.key==='Enter'&&D.activeElement===$('#gl-sp-q')){var li=rows[spSel<0?0:spSel];if(li){e.preventDefault();saveSearch($('#gl-sp-q').value);location.assign($('a',li).getAttribute('href'))}return}
  trap(e,$('.gl-sp-box',SP))}

/* =====================================================================
   2. MY GATORLINE DRAWER
   ===================================================================== */
var DR=null,drStatus='',TOOLS=[
 {id:'tracker',name:'100% Tracker',key:'gta6hq:tracker',href:'tracker.html'},
 {id:'skills',name:'Skills & Stats',key:'gta6hq:skills-checklist',href:'skills.html',unit:'ticked'},
 {id:'ps5',name:'PS5 settings checklist',key:'gta6hq:ps5-settings',href:'ps5-settings.html',unit:'ticked'},
 {id:'checks',name:'Guide checklists & pins',key:'gta6hq:trk',href:'dashboard.html',unit:'saved'},
 {id:'fits',name:'Outfits',key:'gl-saved-fits',alt:'gl-saved-fit',href:'outfits.html',unit:'saved'},
 {id:'crew',name:'Crew Card',key:'gl-crew-card-2',href:'crew-card.html',unit:'designed'},
 {id:'phone',name:'Phone customizer',key:'gl-phone-v1',href:'phone.html',unit:'customized'},
 {id:'bingo',name:'Chaos Bingo',key:'gl-chaos-bingo-v1',unit:'marked'},
 {id:'rap',name:'Rap Sheet',key:'gl-rap-sheet-v1',unit:'logged'},
 {id:'survive',name:'Survive Leonida',key:'gl-survive-leonida-v1',unit:'saved'}];
function truthyCount(v){if(v==null||v===false||v==='')return 0;if(Array.isArray(v))return v.length;
  if(typeof v==='object'){var n=0;Object.keys(v).forEach(function(k){var x=v[k];if(x===true||(typeof x==='number'&&x>0)||(typeof x==='string'&&x)||(Array.isArray(x)&&x.length)||(x&&typeof x==='object'&&Object.keys(x).length))n++});return n}
  if(typeof v==='number')return v>0?1:0;if(typeof v==='boolean')return v?1:0;return 1}
function trackerState(){var s=lsGet('gta6hq:tracker',null);if(!s||typeof s!=='object')return null;return s}
function trackerPct(S,DATA){try{var cats=DATA.cats,d=S.d||{},n=S.n||{},story=[];cats[0].groups.forEach(function(g){g.items.forEach(function(it){story.push(it)})});
  var all=story.every(function(it){return d[it.id]}),tot=0;
  cats.forEach(function(c){var items=[];c.groups.forEach(function(g){items=items.concat(g.items)});var f=0;
    items.forEach(function(it){if(it.u==='auto'||c.type==='check')f+=(d[it.id]||(it.u==='auto'&&all))?1:0;else f+=it.tg>0?Math.min(1,(Number(n[it.key||it.id])||0)/it.tg):0});
    tot+=items.length?f/items.length*100:0});return tot/cats.length}catch(e){return null}}
var trkLoading=false;
function ensureTrackerData(){if(W.TK_DATA||trkLoading)return;trkLoading=true;var s=D.createElement('script');s.src=BASE+'js/tracker-data.js';s.onload=function(){if(openLayer==='dr')renderDrawer()};D.head.appendChild(s)}
function toolStatus(t){var raw=lsRaw(t.key),v=null;if(raw!==null){try{v=JSON.parse(raw)}catch(e){v=null}}
  var n=0;if(t.id==='tracker'){var S=trackerState();if(S)n=truthyCount(S.d)+truthyCount(S.n)}
  else if(t.id==='fits'){var alt=lsGet(t.alt,null);n=truthyCount(v)||(alt?1:0)}
  else if(t.id==='crew'||t.id==='phone'){n=(v&&typeof v==='object')?1:0}
  else n=truthyCount(v);
  var o={t:t,n:n,on:n>0,detail:''};
  if(t.id==='tracker'&&o.on){if(W.TK_DATA){var p=trackerPct(trackerState(),W.TK_DATA);if(p!=null){o.pct=p;o.detail=(p>0&&p<1?'<1':Math.floor(p))+'% complete'}}else{ensureTrackerData();o.detail=n+' item'+(n===1?'':'s')+' tracked'}}
  else if(o.on)o.detail=(t.id==='crew'||t.id==='phone')?'Saved ('+t.unit+')':n+' '+t.unit;
  return o}
function streakInfo(){var s=lsGet('gta6hq:streak',null);return s&&s.n>0?s.n:0}
function ringHtml(st){var started=st.filter(function(x){return x.on}).length,total=st.length,pct=total?started/total:0,C=2*Math.PI*34;
  return '<div class="gl-ring" role="img" aria-label="'+started+' of '+total+' Gatorline tools have saved progress"><svg viewBox="0 0 80 80" width="84" height="84" aria-hidden="true"><circle cx="40" cy="40" r="34" class="gl-ring-bg"/><circle cx="40" cy="40" r="34" class="gl-ring-fg" stroke-dasharray="'+(C*pct).toFixed(1)+' '+C.toFixed(1)+'" transform="rotate(-90 40 40)"/></svg><span><b>'+started+'</b><i>of '+total+'</i></span></div>'}
function bmList(){return list(K_BM).filter(function(x){return x&&x.u})}
function isMarked(){var u=pageUrl();return bmList().some(function(x){return x.u===u})}
function toggleMark(){var u=pageUrl(),a=bmList(),i=-1;a.forEach(function(x,j){if(x.u===u)i=j});
  if(i>-1)a.splice(i,1);else a.unshift({u:u,t:pageTitle(),ts:Date.now()});lsSet(K_BM,a.slice(0,60));paintHeaderBtn();renderDrawer()}
function paintHeaderBtn(){var b=$('.gl-me-btn');if(b){var on=isMarked();b.classList.toggle('marked',on);b.setAttribute('aria-label','My Gatorline: bookmarks, recent pages and progress'+(on?' (this page is bookmarked)':''))}}
function itemRow(x,rm){return '<li><a href="'+esc(x.u)+'"><span>'+esc(x.t||x.u)+'</span>'+(x.u===pageUrl()?'<em>Here</em>':'')+'</a>'+(rm?'<button type="button" class="gl-rm" data-rm="'+esc(x.u)+'" aria-label="Remove bookmark: '+esc(x.t||x.u)+'">'+I.x+'</button>':'')+'</li>'}
function buildDrawer(){if(DR)return DR;DR=D.createElement('div');DR.className='gl-dr';DR.id='gl-dr';DR.hidden=true;
  DR.innerHTML='<div class="gl-dr-back" data-gl-close></div><aside class="gl-dr-panel" role="dialog" aria-modal="true" aria-labelledby="gl-dr-h" tabindex="-1"><header class="gl-dr-head"><div><p>Saved on this device only</p><h2 id="gl-dr-h">My Gatorline</h2></div><button type="button" class="gl-dr-x" aria-label="Close My Gatorline" data-gl-close>'+I.x+'</button></header><div class="gl-dr-body" id="gl-dr-body"></div></aside>';
  D.body.appendChild(DR);
  DR.addEventListener('click',function(e){if(e.target.closest('[data-gl-close]')){closeDrawer();return}
    if(e.target.closest('[data-mark]')){toggleMark();var b=$('[data-mark]',DR);b&&b.focus();return}
    var rm=e.target.closest('[data-rm]');if(rm){var u=rm.getAttribute('data-rm');lsSet(K_BM,bmList().filter(function(x){return x.u!==u}));paintHeaderBtn();renderDrawer();var f=$('[data-mark]',DR);f&&f.focus();return}
    if(e.target.closest('[data-export]')){exportBackup();return}
    if(e.target.closest('[data-import]')){$('#gl-imp',DR).click();return}
    if(e.target.closest('[data-reload]'))location.reload()});
  DR.addEventListener('change',function(e){if(e.target.id==='gl-imp'&&e.target.files&&e.target.files[0]){importBackup(e.target.files[0]);e.target.value=''}});
  return DR}
function renderDrawer(){var body=$('#gl-dr-body');if(!body)return;var marked=isMarked(),bm=bmList(),rp=list(K_RP).filter(function(x){return x&&x.u}).slice(0,6),st=TOOLS.map(toolStatus),on=st.filter(function(x){return x.on}),off=st.filter(function(x){return !x.on}),sk=streakInfo(),h='';
  h+='<section class="gl-sec" aria-labelledby="gl-h-bm"><div class="gl-sec-h"><h3 id="gl-h-bm">Bookmarks</h3><span>'+bm.length+'</span></div>'+
    '<button type="button" class="gl-mark'+(marked?' on':'')+'" data-mark aria-pressed="'+marked+'">'+I.mark+'<span>'+(marked?'Bookmarked: this page':'Bookmark this page')+'</span></button>'+
    (bm.length?'<ul class="gl-lst">'+bm.map(function(x){return itemRow(x,true)}).join('')+'</ul>':'<p class="gl-none">No bookmarks yet. Save guides you want to come back to.</p>')+'</section>';
  h+='<section class="gl-sec" aria-labelledby="gl-h-rp"><div class="gl-sec-h"><h3 id="gl-h-rp">Recently visited</h3><span>Last 6</span></div>'+
    (rp.length?'<ul class="gl-lst">'+rp.map(function(x){return itemRow(x,false)}).join('')+'</ul>':'<p class="gl-none">Pages you open will show up here.</p>')+'</section>';
  h+='<section class="gl-sec" aria-labelledby="gl-h-ac"><div class="gl-sec-h"><h3 id="gl-h-ac">Your Gatorline activity</h3>'+(sk?'<span>'+sk+'-day streak</span>':'')+'</div><div class="gl-act">'+ringHtml(st)+
    '<p>'+(on.length?'<b>'+on.length+' of '+st.length+'</b> tools have progress saved on this device.':'Nothing saved yet. Tick items in the Tracker or save an outfit and your progress lands here.')+'</p></div>'+
    (on.length?'<ul class="gl-tools">'+on.map(function(o){var nm=o.t.href?'<a href="'+o.t.href+'">'+esc(o.t.name)+'</a>':'<span>'+esc(o.t.name)+'</span>';
      return '<li>'+nm+'<small>'+esc(o.detail)+'</small>'+(o.pct!=null?'<i class="gl-bar" aria-hidden="true"><u style="width:'+Math.max(2,Math.min(100,o.pct)).toFixed(1)+'%"></u></i>':'')+'</li>'}).join('')+'</ul>':'')+
    (off.length?'<details class="gl-off"><summary>Not started ('+off.length+')</summary><ul>'+off.map(function(o){return '<li>'+(o.t.href?'<a href="'+o.t.href+'">'+esc(o.t.name)+'</a>':'<span>'+esc(o.t.name)+'</span>')+'</li>'}).join('')+'</ul></details>':'')+'</section>';
  h+='<section class="gl-sec" aria-labelledby="gl-h-bk"><div class="gl-sec-h"><h3 id="gl-h-bk">Backup</h3></div><p class="gl-none">Move your progress to another browser or device. The file never leaves your device unless you send it.</p><div class="gl-bk"><button type="button" class="gl-btn" data-export>Export backup</button><button type="button" class="gl-btn ghost" data-import>Import backup</button><input type="file" id="gl-imp" accept="application/json,.json" hidden></div><p class="gl-status" role="status" aria-live="polite">'+drStatus+'</p></section>';
  var keep=body.scrollTop;body.innerHTML=h;body.scrollTop=keep}
function openDrawer(){closeSpotlight(true);buildDrawer();if(openLayer==='dr')return;lastFocus=D.activeElement;openLayer='dr';lock(true);drStatus='';renderDrawer();show(DR);
  var b=$('.gl-me-btn');b&&b.setAttribute('aria-expanded','true');setTimeout(function(){var p=$('.gl-dr-panel',DR);p&&p.focus({preventScroll:true})},30)}
function closeDrawer(quiet){if(openLayer!=='dr')return;openLayer=null;lock(false);hide(DR);var b=$('.gl-me-btn');b&&b.setAttribute('aria-expanded','false');if(!quiet&&lastFocus&&lastFocus.focus)try{lastFocus.focus()}catch(e){}}
function drKey(e){if(e.key==='Escape'){e.preventDefault();e.stopPropagation();closeDrawer();return}trap(e,$('.gl-dr-panel',DR))}

/* ---------- backup ---------- */
function ours(k){return k.indexOf('gl-')===0||k.indexOf('gta6hq:')===0||k.indexOf('gatorline')===0}
function exportBackup(){var data={},n=0;try{for(var i=0;i<localStorage.length;i++){var k=localStorage.key(i);if(k&&ours(k)){data[k]=localStorage.getItem(k);n++}}}catch(e){}
  var blob=new Blob([JSON.stringify({app:'gatorline',kind:'backup',version:1,exported:new Date().toISOString(),data:data},null,1)],{type:'application/json'}),a=D.createElement('a'),d=new Date();
  a.href=URL.createObjectURL(blob);a.download='gatorline-backup-'+d.getFullYear()+'-'+('0'+(d.getMonth()+1)).slice(-2)+'-'+('0'+d.getDate()).slice(-2)+'.json';D.body.appendChild(a);a.click();
  setTimeout(function(){URL.revokeObjectURL(a.href);a.remove()},500);drStatus='Exported '+n+' saved item'+(n===1?'':'s')+'.';var s=$('.gl-status',DR);if(s)s.textContent=drStatus}
function importBackup(file){var set=function(msg,ok,reload){drStatus=esc(msg)+(reload?' <button type="button" class="gl-link" data-reload>Reload page</button>':'');var s=$('.gl-status',DR);if(s){s.innerHTML=drStatus;s.classList.toggle('bad',!ok)}};
  if(file.size>5e6){set('That file is too large to be a Gatorline backup.',false);return}
  var r=new FileReader();r.onerror=function(){set('Could not read that file.',false)};
  r.onload=function(){var j;try{j=JSON.parse(r.result)}catch(e){set('That is not a valid JSON file.',false);return}
    var src=j&&typeof j==='object'&&j.data&&typeof j.data==='object'?j.data:j,n=0,bad=0;if(!src||typeof src!=='object'||Array.isArray(src)){set('That file is not a Gatorline backup.',false);return}
    Object.keys(src).forEach(function(k){if(!ours(k)){bad++;return}var v=src[k];if(typeof v!=='string')v=JSON.stringify(v);try{localStorage.setItem(k,v);n++}catch(e){bad++}});
    if(!n){set('No Gatorline data found in that file.',false);return}
    paintHeaderBtn();set('Imported '+n+' saved item'+(n===1?'':'s')+(bad?' ('+bad+' skipped)':'')+'.',true,true)};
  r.readAsText(file)}

/* =====================================================================
   3. HEADER BUTTONS + HERO DEPTH + WIRING
   ===================================================================== */
var BASE=(function(){var s=$('script[src*="ux-polish.js"]');return s?s.getAttribute('src').replace(/js\/ux-polish\.js.*$/,''):''})();
function mountButtons(){var box=$('.pills-r'),sb=$('.search-btn[data-search]',box||D);
  if(sb){sb.setAttribute('aria-label','Search the site ('+(IS_MAC?'⌘K':'Ctrl K')+' or /)');sb.setAttribute('aria-keyshortcuts',IS_MAC?'Meta+K':'Control+K');sb.classList.add('gl-search-pill');
    if(!$('.gl-kbd',sb)){var k=D.createElement('span');k.className='gl-kbd gl-hint';k.setAttribute('aria-hidden','true');k.textContent=IS_MAC?'⌘K':'Ctrl K';sb.appendChild(k)}}
  var b=D.createElement('button');b.type='button';b.className='icon-btn gl-me-btn';b.setAttribute('aria-haspopup','dialog');b.setAttribute('aria-expanded','false');b.setAttribute('title','My Gatorline');b.innerHTML=I.mark;
  b.addEventListener('click',function(){openLayer==='dr'?closeDrawer():openDrawer()});
  if(box){var menu=$('.menu-btn',box);menu?box.insertBefore(b,menu):box.appendChild(b)}
  else{ // page without the standard header: small floating pill, top right
    b.classList.add('gl-float');D.body.appendChild(b);
    if(!sb){var s2=D.createElement('button');s2.type='button';s2.className='icon-btn gl-search-float gl-float';s2.setAttribute('data-search','');s2.setAttribute('aria-label','Search the site');s2.innerHTML=I.search;D.body.appendChild(s2)}}
  paintHeaderBtn()}
/* hero depth: gentle scroll-linked translate3d on hero photos, max 20px */
var px={els:[],raf:0,on:false,max:20,k:.06};
function pxFrame(){px.raf=0;var y=Math.min(px.max,Math.max(0,(W.pageYOffset||0)*px.k)).toFixed(2);px.els.forEach(function(e){e.style.transform='translate3d(0,'+y+'px,0)'})}
function pxTick(){if(!px.raf)px.raf=requestAnimationFrame(pxFrame)}
function pxStop(){if(!px.on)return;px.on=false;W.removeEventListener('scroll',pxTick);px.els.forEach(function(e){e.style.transform='';e.classList.remove('gl-px')});if(px.raf){cancelAnimationFrame(px.raf);px.raf=0}}
function pxStart(){if(RM.matches||px.on)return;var els=$$('.phero-media img, .hx>picture img, .hx>img, .tk-hero-art img').filter(function(e){return e.offsetParent!==null&&e.getBoundingClientRect().height>40});
  if(!els.length)return;px.els=els;px.on=true;els.forEach(function(e){e.classList.add('gl-px')});W.addEventListener('scroll',pxTick,{passive:true});pxFrame()}
function pxSync(){RM.matches?pxStop():pxStart()}

function init(){trackPage();mountButtons();pxSync();
  if(RM.addEventListener)RM.addEventListener('change',pxSync);else if(RM.addListener)RM.addListener(pxSync);
  /* capture phase on window so Spotlight wins over the older overlay in app.js (which stays as a no-JS-failure fallback) */
  W.addEventListener('click',function(e){var t=e.target.closest&&e.target.closest('[data-search]');if(t){e.preventDefault();e.stopPropagation();openLayer==='sp'?closeSpotlight():openSpotlight()}},true);
  W.addEventListener('keydown',function(e){
    if((e.metaKey||e.ctrlKey)&&!e.altKey&&!e.shiftKey&&(e.key==='k'||e.key==='K')){e.preventDefault();e.stopPropagation();openLayer==='sp'?closeSpotlight():openSpotlight();return}
    if(openLayer==='sp'){e.stopPropagation();spKey(e);return}
    if(openLayer==='dr'){e.stopPropagation();drKey(e);return}
    if(e.key==='/'&&!e.metaKey&&!e.ctrlKey&&!e.altKey&&!/^(INPUT|TEXTAREA|SELECT)$/.test((D.activeElement||{}).tagName||'')&&!(D.activeElement&&D.activeElement.isContentEditable)){e.preventDefault();e.stopPropagation();openSpotlight()}
  },true);
  W.addEventListener('storage',function(e){if(openLayer==='dr'&&(!e.key||ours(e.key)))renderDrawer();paintHeaderBtn()});
  W.addEventListener('pageshow',function(e){if(e.persisted){trackPage();paintHeaderBtn()}});
  W.GLUX={openSearch:openSpotlight,openDrawer:openDrawer,summary:function(){var st=TOOLS.map(toolStatus);return{bookmarks:bmList(),recent:list(K_RP),started:st.filter(function(x){return x.on}).length,total:st.length,streak:streakInfo()}}};
  try{W.dispatchEvent(new Event('glux:ready'))}catch(e){}}
if(D.readyState==='loading')D.addEventListener('DOMContentLoaded',init);else init();
})();
