/* Gatorline Homepage v2: instant hero search (search-index.json), quick chips, My Gatorline strip.
   Loaded only by index.html. Reads localStorage on this device only; nothing is sent anywhere. */
(function(){
'use strict';
var D=document,W=window,$=function(s,c){return(c||D).querySelector(s)};
var form=$('.hv-search');if(!form)return;
var inp=$('#hv-q'),drop=$('#hv-drop'),ul=$('#hv-res'),cnt=$('#hv-count');
var esc=function(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})};
var norm=function(s){return String(s==null?'':s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'')};
var SKIPW={gta:1,'6':1,vi:1,gta6:1,grand:1,theft:1,auto:1,the:1,a:1,of:1,in:1,best:1};
var GENERIC=/^(related pages|updated today|latest news|on the radar|what do you need\??|faq|sources?|more|see also)$/i;
var BOOST={Guides:6,Tools:6,Database:6,Community:3,Home:1,Car:1,Weapon:1,Mission:0,Section:0};
var LABEL={Guides:'Guide',Tools:'Tool',Database:'Database',Community:'Community',Home:'Home',Car:'Car',Weapon:'Weapon',Mission:'Mission',Section:'Section'};
var IDX=null,P=null,items=[],sel=-1,AR='<svg class="hv-go-ic" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h13M13 6l6 6-6 6"/></svg>';
function load(){if(P)return P;P=fetch('search-index.json').then(function(r){if(!r.ok)throw 0;return r.json()}).then(function(j){
  IDX=(Array.isArray(j)?j:[]).filter(function(it){return it&&it.u&&!(it.k==='Section'&&GENERIC.test(it.t||''))}).map(function(it){return{it:it,t:norm(it.t),d:norm(it.d),g:norm(it.g),x:norm(it.x),p:norm(it.p)}});
  var c=$('[data-hv-count]');if(c&&IDX.length)c.textContent=j.length;return IDX}).catch(function(){IDX=[];return IDX});return P}
function terms(q){var t=norm(q).trim().split(/\s+/).filter(Boolean),k=t.filter(function(w){return !SKIPW[w]});return k.length?k:t}
function score(e,ts,raw){var s=0;for(var i=0;i<ts.length;i++){var w=ts[i],m=0;
  if(e.t===w)m=16;else if(e.t.indexOf(w)===0)m=11;else if((' '+e.t).indexOf(' '+w)>-1)m=9;else if(e.t.indexOf(w)>-1)m=6;
  else if(e.g&&(' '+e.g.replace(/[,;|]/g,' ')).indexOf(' '+w)>-1)m=5;else if(e.g.indexOf(w)>-1)m=3.5;else if(e.x.indexOf(w)>-1)m=3;else if(e.p.indexOf(w)>-1)m=2.5;else if(e.d.indexOf(w)>-1)m=2;
  if(!m)return 0;s+=m}
  if(raw.length>2&&e.t.indexOf(raw)>-1)s+=5;return s+(BOOST[e.it.k]||0)-(e.it.s?3:0)}
function search(q){var ts=terms(q),raw=norm(q).trim();if(!ts.length||!IDX)return[];var seen={};
  return IDX.map(function(e){if(e.it.s&&raw.length<3)return null;var sc=score(e,ts,raw);return sc?{e:e,sc:sc}:null}).filter(Boolean)
   .sort(function(a,b){return b.sc-a.sc||a.e.it.t.length-b.e.it.t.length}).filter(function(r){var k=r.e.it.u+'|'+r.e.it.t;if(seen[k])return false;seen[k]=1;return true})}
function hl(text,ts){var out=esc(text);ts.forEach(function(w){if(w.length<2)return;try{out=out.replace(new RegExp('('+w.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+')(?![^<]*>)','ig'),'<mark>$1</mark>')}catch(e){}});return out}
var hero=D.querySelector('.hv-hero');
function open(){if(hero)hero.classList.add('hv-open');if(drop.hidden){drop.hidden=false;inp.setAttribute('aria-expanded','true')}}
function close(){if(hero)hero.classList.remove('hv-open');if(!drop.hidden){drop.hidden=true;inp.setAttribute('aria-expanded','false');inp.removeAttribute('aria-activedescendant');sel=-1}
  var on=D.querySelectorAll('.hv-chip.on');for(var i=0;i<on.length;i++)on[i].classList.remove('on')}
function render(){var q=inp.value.trim();if(!q){close();return}
  if(!IDX){ul.innerHTML='<li class="hv-empty" role="presentation">Loading the index…</li>';cnt.textContent='';open();load().then(render);return}
  var all=search(q),ts=terms(q),pc=D.querySelector('.hv-chip.on'),pin=pc&&pc.getAttribute('data-pin');if(pin){var pi=-1;all.forEach(function(r,i){if(pi<0&&r.e.it.u===pin)pi=i});if(pi>0)all.unshift(all.splice(pi,1)[0])}items=all.slice(0,8);sel=items.length?0:-1;
  ul.innerHTML=items.length?items.map(function(r,i){var it=r.e.it,d=it.k==='Section'?(it.p||'')+(it.d?' · '+it.d:''):(it.d||'');
    return '<li role="option" id="hv-o'+i+'" aria-selected="'+(i===sel)+'"'+(i===sel?' class="sel"':'')+'><a href="'+esc(it.u)+'" tabindex="-1"><span class="hv-rk">'+esc(LABEL[it.k]||it.k)+'</span><b>'+hl(it.t,ts)+'</b>'+AR+(d?'<small>'+hl(d.slice(0,140),ts)+'</small>':'')+'</a></li>'}).join('')
   :'<li class="hv-empty" role="presentation">No matches for “'+esc(q)+'”. <a href="ask.html?q='+encodeURIComponent(q)+'">Ask Gatorline instead</a>.</li>';
  cnt.textContent=all.length?(all.length>items.length?'Top '+items.length+' of '+all.length+' results':all.length+' result'+(all.length===1?'':'s')):'No results';
  paint();open()}
function paint(){var lis=ul.querySelectorAll('li[role=option]');for(var i=0;i<lis.length;i++){var on=i===sel;lis[i].classList.toggle('sel',on);lis[i].setAttribute('aria-selected',on);if(on){inp.setAttribute('aria-activedescendant',lis[i].id);lis[i].scrollIntoView&&lis[i].scrollIntoView({block:'nearest'})}}}
inp.addEventListener('focus',function(){load();if(inp.value.trim())render()});
inp.addEventListener('input',render);
inp.addEventListener('keydown',function(e){
  if(e.key==='ArrowDown'||e.key==='ArrowUp'){if(!items.length)return;e.preventDefault();var n=items.length;sel=sel<0?0:(sel+(e.key==='ArrowDown'?1:-1)+n)%n;paint();return}
  if(e.key==='Escape'){if(!drop.hidden){e.preventDefault();e.stopPropagation();close()}else inp.blur();return}
  if(e.key==='Enter'&&sel>-1&&items[sel]&&!drop.hidden){e.preventDefault();location.assign(items[sel].e.it.u)}});
form.addEventListener('submit',function(e){if(!inp.value.trim()){e.preventDefault();inp.focus()}});
D.addEventListener('click',function(e){if(!form.contains(e.target)&&!e.target.closest('.hv-chip'))close()});
/* "/" focuses the hero field while it is on screen (otherwise Spotlight opens as usual) */
W.addEventListener('keydown',function(e){if(e.key!=='/'||e.metaKey||e.ctrlKey||e.altKey)return;var a=D.activeElement;if(a&&(/^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName)||a.isContentEditable))return;
  var r=form.getBoundingClientRect();if(r.bottom>0&&r.top<W.innerHeight){e.preventDefault();e.stopImmediatePropagation();inp.focus()}},true);
D.addEventListener('click',function(e){var c=e.target.closest('.hv-chip');if(!c)return;e.preventDefault();
  var was=c.classList.contains('on');close();if(was){inp.value='';return}
  inp.value=c.getAttribute('data-q');c.classList.add('on');load().then(function(){render()});inp.focus({preventScroll:true})});
/* secondary links inside bento cards (span, so the card stays one link) */
D.addEventListener('click',function(e){var s=e.target.closest('.hv-sub[data-href]');if(!s)return;e.preventDefault();e.stopPropagation();location.assign(s.getAttribute('data-href'))},true);
if(W.matchMedia&&W.matchMedia('(max-width:480px)').matches)inp.setAttribute('placeholder','Search 450+ cars, weapons, patches…');
if('requestIdleCallback' in W)requestIdleCallback(function(){load()},{timeout:2500});else setTimeout(load,1200);

/* ---------- My Gatorline quick strip ---------- */
var me=$('#hv-me');
function paintMe(){if(!W.GLUX||!W.GLUX.summary)return;var s;try{s=W.GLUX.summary()}catch(e){return}
  $('#hv-me-bm').textContent=s.bookmarks.length;$('#hv-me-tools').textContent=s.started;
  var rec=s.recent.filter(function(x){return x&&x.u&&x.u!=='index.html'}).slice(0,3),bm=s.bookmarks.slice(0,3),lst=$('#hv-me-list'),lab=$('#hv-me-recent small');
  var pick=rec.length?rec:bm;
  if(pick.length){lst.innerHTML=pick.map(function(x){return '<i>'+esc(x.t||x.u)+'</i>'}).join('');lab.lastChild.textContent=rec.length?' Recently visited':' Your bookmarks'}
  me.setAttribute('aria-label','Open My Gatorline: '+s.bookmarks.length+' bookmarks, '+s.started+' of '+s.total+' tools in progress')}
if(me){me.addEventListener('click',function(){if(W.GLUX&&W.GLUX.openDrawer)W.GLUX.openDrawer();else location.href='dashboard.html'});
  if(W.GLUX)paintMe();W.addEventListener('glux:ready',paintMe);W.addEventListener('storage',paintMe);W.addEventListener('pageshow',paintMe)}
})();
