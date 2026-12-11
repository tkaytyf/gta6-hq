/* Gator Phone (phone.html). Original Gatorline design. Everything runs in your browser; nothing is uploaded.
   Content in the Feed and Contacts apps is read from Gatorline's own pages (feed.xml, answers.html, characters.html). */
/* ===== Gatorline Discord settings: fill these in once the server exists (see /workspace/gatorline-audit/DISCORD-PLAN.md) =====
   DISCORD_SERVER_ID:  the numeric server ID (Server Settings > Widget > Server ID). Leave '' until the widget is enabled.
   DISCORD_INVITE_URL: a never-expiring invite, https://discord.gg/xxxx or https://discord.com/invite/xxxx. Leave '' for now.
   While both are empty, the Crew app shows a Coming soon card and nothing is requested from Discord. */
var DISCORD_SERVER_ID='';
var DISCORD_INVITE_URL='';
/* ===================================================================================================================== */
(function(){
'use strict';
var $=function(s,r){return (r||document).querySelector(s)},$$=function(s,r){return Array.prototype.slice.call((r||document).querySelectorAll(s))};
var phone=$('#phone');if(!phone)return;
var scr=$('.scr',phone),RM=window.matchMedia('(prefers-reduced-motion: reduce)');
var CFG=JSON.parse($('#ph-cfg').textContent),WALLS=CFG.walls;
var CASES=[['#1a1a1d','Obsidian'],['#3a3d42','Graphite'],['#ff9a4a','Sunset orange'],['#2fb6a8','Lagoon teal'],['#d4457a','Flamingo pink'],['#4a7c59','Swamp green'],['#e8e2d4','Bone']];
var RINGS=[['chime','Gator Chime'],['pulse','Neon Pulse'],['bell','Swamp Bell'],['classic','Old Line'],['off','Silent']];
var NOTIFS=[['ping','Ping'],['pop','Pop'],['drip','Drip'],['off','Silent']];
var KEY='gl-phone-v1',DEF={wall:'ph-cheetah',cs:'#1a1a1d',ring:'chime',notif:'ping',saved:[],fit:false};
var state=load();
function load(){var s={};try{s=JSON.parse(localStorage.getItem(KEY)||'{}')||{}}catch(e){}
  var o={wall:DEF.wall,cs:DEF.cs,ring:DEF.ring,notif:DEF.notif,saved:[],fit:s.fit===true};
  if(WALLS.some(function(w){return w.id===s.wall}))o.wall=s.wall;
  if(typeof s.cs==='string'&&/^#[0-9a-f]{6}$/i.test(s.cs))o.cs=s.cs.toLowerCase();
  if(RINGS.some(function(r){return r[0]===s.ring}))o.ring=s.ring;
  if(NOTIFS.some(function(r){return r[0]===s.notif}))o.notif=s.notif;
  if(Array.isArray(s.saved))o.saved=s.saved.filter(function(x){return typeof x==='string'}).slice(0,200);
  return o}
function save(){try{localStorage.setItem(KEY,JSON.stringify(state))}catch(e){}}
function esc(t){var d=document.createElement('div');d.textContent=t==null?'':String(t);return d.innerHTML}
var wallPath=function(id,w,ext){return 'assets/img/v2/'+id+'-'+w+'.'+(ext||'webp')};
/* wallpaper files: kind 'land' = existing 16:9 v2 image, 'port' = portrait crop in phone-walls, 'svg' = Gatorline original vector */
function wFull(w){return w.kind==='port'?'assets/img/phone-walls/'+w.id+'-720.webp':w.kind==='svg'?'assets/img/phone-walls/'+w.id+'.svg':wallPath(w.id,1600)}
function wThumb(w){return w.kind==='port'?'assets/img/phone-walls/'+w.id+'-240.webp':w.kind==='svg'?'assets/img/phone-walls/'+w.id+'.svg':wallPath(w.id,640)}
function wGlow(w){return w.kind==='port'?'assets/img/phone-walls/'+w.id+'-240.webp':w.kind==='svg'?'assets/img/phone-walls/'+w.id+'.svg':wallPath(w.id,640)}

/* ---------- clock ---------- */
function tick(){var d=new Date(),t=d.toLocaleTimeString([], {hour:'numeric',minute:'2-digit'}).replace(/\s?(AM|PM)$/i,'');
  $('#sclock').textContent=t;$('#hclock').textContent=t;
  $('#hdate').textContent=d.toLocaleDateString([], {weekday:'long',month:'long',day:'numeric'})}
tick();setInterval(tick,20000);

/* ---------- customization controls ---------- */
function buildControls(host){
  var p=host.dataset.ctlHost,h='';
  h+='<div class="ctl wctl"><div class="whead"><h3 id="wl-'+p+'">Wallpaper</h3><button type="button" class="btn btn-sm" data-act="shuffle" aria-label="Shuffle wallpaper">Shuffle</button></div><p class="wnow" data-wall-now></p>';
  (CFG.cats||['All']).forEach(function(cat){var list=WALLS.filter(function(w){return !CFG.cats||w.cat===cat});if(!list.length)return;
    h+='<fieldset class="wgroup"><legend>'+esc(cat)+(cat==='Gatorline originals'?' <small>made by Gatorline</small>':'')+'</legend><div class="walls">'+list.map(function(w){
      return '<label><input type="radio" name="wall-'+p+'" value="'+w.id+'" data-k="wall"><span class="wp"><img data-src="'+wThumb(w)+'" alt="" loading="lazy" decoding="async" width="240" height="499" style="object-position:'+(w.pos||'50%')+' 50%"><em>'+esc(w.label)+'</em></span><span class="ph-sr">'+esc(w.label)+' wallpaper</span></label>'}).join('')+'</div></fieldset>'});
  h+='</div>';
  h+='<div class="ctl"><fieldset><legend>Case color</legend><div class="cases">'+CASES.map(function(c){
    return '<label><input type="radio" name="case-'+p+'" value="'+c[0]+'" data-k="cs"><span class="sw" style="--c:'+c[0]+'"></span><span class="ph-sr">'+c[1]+'</span></label>'}).join('')+
    '<label class="custom"><input type="color" data-k="cscustom" aria-label="Pick a custom case color" value="#1a1a1d"><span>Custom</span></label></div></fieldset></div>';
  h+='<div class="ctl"><h3 id="rl-'+p+'">Ringtone</h3><div class="sel-row"><select data-k="ring" aria-labelledby="rl-'+p+'">'+RINGS.map(function(r){return '<option value="'+r[0]+'">'+r[1]+'</option>'}).join('')+'</select><button type="button" class="btn" data-act="ring">Play</button></div></div>';
  h+='<div class="ctl"><h3 id="nl-'+p+'">Notification sound</h3><div class="sel-row"><select data-k="notif" aria-labelledby="nl-'+p+'">'+NOTIFS.map(function(r){return '<option value="'+r[0]+'">'+r[1]+'</option>'}).join('')+'</select><button type="button" class="btn" data-act="notif">Play</button></div></div>';
  h+='<div class="ctl"><h3>My Fit</h3><label class="ph-chk"><input type="checkbox" data-k="fit"><span>Show my saved fit on the home screen</span></label><p class="ctl-msg" data-fit-status></p></div>';
  h+='<div class="ctl"><div class="ctl-actions"><button type="button" class="btn btn-acc" data-act="test">Send test notification</button><button type="button" class="btn" data-act="reset">Reset to defaults</button></div><p class="ctl-msg" role="status" data-msg></p></div>';
  host.innerHTML=h}
$$('[data-ctl-host]').forEach(buildControls);
/* thumbnails load only when the picker is on screen (or its Settings app is opened) */
var lazyIO=('IntersectionObserver' in window)?new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){var i=e.target;i.src=i.dataset.src;i.removeAttribute('data-src');lazyIO.unobserve(i)}})},{rootMargin:'150px'}):null;
function watchThumbs(root){$$('img[data-src]',root||document).forEach(function(i){
    if(!root){var host=i.closest('[data-ctl-host]');if(host&&getComputedStyle(host).display==='none')return;var app=i.closest('.app');if(app&&!app.classList.contains('is-on'))return}
    if(lazyIO)lazyIO.observe(i);else{i.src=i.dataset.src;i.removeAttribute('data-src')}})}
watchThumbs();
function msg(t){$$('[data-msg]').forEach(function(m){m.textContent=t});}
function applyState(){
  var w=WALLS.filter(function(x){return x.id===state.wall})[0]||WALLS[0],img=$('#wall');
  if(img.dataset.id!==w.id){img.dataset.id=w.id;img.classList.add('swap');
    var n=new Image();n.onload=n.onerror=function(){img.src=wFull(w);img.style.objectPosition=(w.pos||'50%')+' 50%';img.classList.remove('swap')};n.src=wFull(w);
    if(RM.matches){img.src=wFull(w);img.style.objectPosition=(w.pos||'50%')+' 50%';img.classList.remove('swap')}}
  document.querySelector('.ph').style.setProperty('--ph-glow','url("'+wGlow(w)+'")');
  phone.style.setProperty('--case',state.cs);
  $$('[data-k=wall]').forEach(function(i){i.checked=i.value===state.wall});
  $$('[data-wall-now]').forEach(function(e){e.textContent='Now: '+w.label+(w.cat?' · '+w.cat:'')});
  var preset=CASES.some(function(c){return c[0]===state.cs});
  $$('[data-k=cs]').forEach(function(i){i.checked=i.value===state.cs});
  $$('[data-k=cscustom]').forEach(function(i){i.value=state.cs});
  $$('select[data-k=ring]').forEach(function(i){i.value=state.ring});
  $$('select[data-k=notif]').forEach(function(i){i.value=state.notif});
  $$('.cases .custom').forEach(function(l){l.style.opacity=preset?'.75':'1'});
  renderFit();
}
document.addEventListener('change',function(e){var t=e.target,k=t.dataset&&t.dataset.k;if(!k||!t.closest('[data-ctl-host]'))return;
  if(k==='fit')state.fit=t.checked;else if(k==='wall')state.wall=t.value;else if(k==='cs'||k==='cscustom')state.cs=t.value.toLowerCase();
  else if(k==='ring'){state.ring=t.value;playRing()}else if(k==='notif'){state.notif=t.value;playNotif()}
  save();applyState();msg('Saved on this device.')});
document.addEventListener('input',function(e){var t=e.target;if(t.dataset&&t.dataset.k==='cscustom'){state.cs=t.value.toLowerCase();phone.style.setProperty('--case',state.cs)}});
document.addEventListener('click',function(e){var b=e.target.closest('[data-ctl-host] [data-act]');if(!b)return;var a=b.dataset.act;
  if(a==='shuffle'){shuffleWall()}else if(a==='ring')playRing();else if(a==='notif')playNotif();else if(a==='test')testNotification();
  else if(a==='reset'){state={wall:DEF.wall,cs:DEF.cs,ring:DEF.ring,notif:DEF.notif,saved:[],fit:false};try{localStorage.removeItem(KEY)}catch(x){}applyState();renderFeed();msg('Reset to defaults. Saved posts were cleared too.')}});
applyState();

/* ---------- My Fit: reads the fit saved by the Outfits page (localStorage 'gl-saved-fit'), never writes it ---------- */
function readFit(){var f=null;try{f=JSON.parse(localStorage.getItem('gl-saved-fit')||'null')}catch(e){}
  if(!f||typeof f!=='object'||typeof f.name!=='string'||!f.name.trim()||!Array.isArray(f.items)||!f.items.length)return null;
  var items=f.items.filter(function(i){return i&&typeof i.name==='string'}).slice(0,40);if(!items.length)return null;
  return {name:f.name.trim().slice(0,60),character:typeof f.character==='string'?f.character.slice(0,30):'',items:items,total:f.total}}
function money(v){if(v==null||v==='')return '';if(typeof v==='number'&&isFinite(v))return '$'+v.toLocaleString('en-US');var s=String(v).trim();return s.slice(0,16)}
function renderFit(){var f=readFit(),card=$('#hw-fit'),news=$('#hw-news');if(!card)return;
  $$('input[data-k=fit]').forEach(function(i){i.disabled=!f;i.checked=!!f&&state.fit});
  $$('[data-fit-status]').forEach(function(p){p.innerHTML=f?'Saved fit: <b>'+esc(f.name)+'</b>'+(f.character?' · '+esc(f.character):'')+'. Change it on the <a href="outfits.html">Outfits page</a>.':'No fit saved yet. <a href="outfits.html">Build a fit on the Outfits page</a> to use it here.'});
  var on=!!f&&state.fit;card.hidden=!on;news.hidden=on;if(!on){card.innerHTML='';return}
  var show=f.items.slice(0,3),more=f.items.length-show.length,tot=money(f.total);
  card.innerHTML='<b>My Fit'+(f.character?' · '+esc(f.character):'')+'</b><span class="fit-n">'+esc(f.name)+'</span><ul>'+show.map(function(i){var pr=money(i.price);return '<li><span>'+esc(i.name)+(i.store?'<small>'+esc(i.store)+'</small>':'')+'</span>'+(pr?'<em>'+esc(pr)+'</em>':'')+'</li>'}).join('')+'</ul>'+(more>0?'<i class="fit-more">+'+more+' more</i>':'')+(tot?'<span class="fit-t"><small>Total</small>'+esc(tot)+'</span>':'')}
window.addEventListener('storage',function(e){if(e.key==='gl-saved-fit')renderFit()});
window.addEventListener('pageshow',renderFit);

/* ---------- sound (Web Audio, simple generated tones, no samples) ---------- */
var AC=null,cur=null;
function actx(){if(!AC){var C=window.AudioContext||window.webkitAudioContext;if(!C)return null;try{AC=new C()}catch(e){return null}}
  if(AC.state==='suspended')AC.resume();return AC}
function stopSound(){if(cur){try{cur.g.gain.cancelScheduledValues(0);cur.g.gain.setTargetAtTime(0,AC.currentTime,.02)}catch(e){}clearTimeout(cur.to);cur=null}phone.classList.remove('ringing')}
function voice(c,out,t,f,d,o){o=o||{};var os=c.createOscillator(),g=c.createGain();os.type=o.type||'sine';os.frequency.setValueAtTime(f,t);
  if(o.to)os.frequency.exponentialRampToValueAtTime(o.to,t+d);
  var a=o.gain||.2;g.gain.setValueAtTime(0.0001,t);g.gain.linearRampToValueAtTime(a,t+(o.att||.008));g.gain.exponentialRampToValueAtTime(0.0001,t+d);
  os.connect(g);g.connect(out);os.start(t);os.stop(t+d+.05)}
function play(kind,type){if(kind==='off')return;var c=actx();if(!c)return;stopSound();
  var g=c.createGain();g.gain.value=.9;var lp=c.createBiquadFilter();lp.type='lowpass';lp.frequency.value=5200;g.connect(lp);lp.connect(c.destination);
  var t=c.currentTime+.03,len=.6;
  if(type==='ring'){
    if(kind==='chime'){for(var r=0;r<2;r++)[523.25,659.25,783.99,1046.5].forEach(function(f,i){voice(c,g,t+r*1.4+i*.13,f,.7,{gain:.22})});len=2.9}
    else if(kind==='pulse'){for(var r2=0;r2<2;r2++)for(var i2=0;i2<4;i2++){var tt=t+r2*1.3+i2*.16;voice(c,g,tt,i2%2?329.63:220,.12,{type:'sawtooth',gain:.1});voice(c,g,tt,(i2%2?329.63:220)*1.005,.12,{type:'sawtooth',gain:.1})}len=2.4}
    else if(kind==='bell'){for(var r3=0;r3<2;r3++){var b=t+r3*1.5;[1,2.76,5.4].forEach(function(m,j){voice(c,g,b,392*m,1.3/(j+1),{gain:.2/(j+1)})});[1,2.76,5.4].forEach(function(m,j){voice(c,g,b+.5,493.88*m,1.1/(j+1),{gain:.2/(j+1)})})}len=3.2}
    else{for(var r4=0;r4<2;r4++)for(var i4=0;i4<2;i4++){var s=t+r4*1.6+i4*.5;voice(c,g,s,440,.38,{gain:.12,att:.02});voice(c,g,s,480,.38,{gain:.12,att:.02})}len=3}
    if(!RM.matches)phone.classList.add('ringing')}
  else{
    if(kind==='ping'){voice(c,g,t,880,.5,{gain:.25});voice(c,g,t+.09,1318.5,.6,{gain:.2});len=.9}
    else if(kind==='pop'){voice(c,g,t,720,.14,{to:220,gain:.3,att:.004});len=.3}
    else{voice(c,g,t,987.77,.35,{gain:.22});voice(c,g,t+.16,739.99,.5,{gain:.2});len=.8}}
  cur={g:g,to:setTimeout(stopSound,len*1000)}}
function shuffleWall(){var pool=WALLS.filter(function(w){return w.id!==state.wall});state.wall=pool[Math.floor(Math.random()*pool.length)].id;save();applyState();
  var w=WALLS.filter(function(x){return x.id===state.wall})[0];msg('Shuffled to '+w.label+'.')}
function playRing(){play(state.ring,'ring')}
function playNotif(){play(state.notif,'notif')}

/* ---------- banner ---------- */
var bt;
function banner(title,text,openApp){var b=$('#banner');b.innerHTML='<b>'+esc(title)+'</b><span>'+esc(text)+'</span>';b.dataset.open=openApp||'';b.classList.add('is-on');clearTimeout(bt);bt=setTimeout(function(){b.classList.remove('is-on')},4500)}
$('#banner').addEventListener('click',function(){var a=this.dataset.open;this.classList.remove('is-on');if(a)openApp(a,this)});
function testNotification(){playNotif();loadFeed().then(function(){var n=DATA.news[0];banner('Gatorline',n?n.title:'This is how a notification looks.','feed')},function(){banner('Gatorline','This is how a notification looks.')})}

/* ---------- apps: open / close ---------- */
var openId=null,openFrom=null,closing=null;
function appEl(id){return document.getElementById('app-'+id)}
function openApp(id,from){var a=appEl(id);if(!a||openId===id)return;if(openId)closeApp(true);
  var sr=scr.getBoundingClientRect(),r=(from||scr).getBoundingClientRect();
  a.style.transformOrigin=(r.left+r.width/2-sr.left)+'px '+(r.top+r.height/2-sr.top)+'px';
  a.inert=false;a.removeAttribute('aria-hidden');openId=id;openFrom=from||null;
  void a.offsetWidth;a.classList.add('is-on');scr.classList.add('app-open');
  $('.ph-home',scr).inert=true;
  if(id==='feed')showFeed();if(id==='contacts')showContacts();if(id==='camera')camInit();if(id==='settings')watchThumbs($('#app-settings'));
  setTimeout(function(){var h=$('h2',a);if(h&&openId===id)h.focus({preventScroll:true})},RM.matches?0:380)}
function closeApp(quick){if(!openId)return;var id=openId,a=appEl(id),from=openFrom;openId=null;
  a.classList.remove('is-on');scr.classList.remove('app-open');a.inert=true;
  $('.ph-home',scr).inert=false;
  if(from&&document.contains(from)&&!quick){try{from.focus({preventScroll:true})}catch(e){}}
  if(id==='contacts')ctBack(true)}
$$('.ph-ic[data-app],.hw-news[data-app]').forEach(function(b){b.addEventListener('click',function(){openApp(b.dataset.app,b)})});
$$('[data-back]').forEach(function(b){b.addEventListener('click',function(){if(openId==='contacts'&&!$('#ct-detail').hidden){ctBack();return}closeApp()})});
var hb=$('#homebar'),y0=null;
hb.addEventListener('click',function(){closeApp()});
hb.addEventListener('pointerdown',function(e){y0=e.clientY});
hb.addEventListener('pointerup',function(e){if(y0!=null&&y0-e.clientY>22)closeApp();y0=null});
document.addEventListener('keydown',function(e){if(e.key==='Escape'&&openId&&!e.defaultPrevented){var t=e.target;if(t&&t.closest&&t.closest('.sov'))return;
  if(openId==='contacts'&&!$('#ct-detail').hidden)ctBack();else closeApp();e.preventDefault()}});
/* link apps: play the opening animation, then go to the real page. Modified clicks still open normally. */
$$('a.ph-ic[data-link]').forEach(function(a){a.addEventListener('click',function(e){
  if(e.defaultPrevented||e.button!==0||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
  e.preventDefault();var l=$('#app-launch'),svg=a.querySelector('svg').cloneNode(true);
  var cs=getComputedStyle(a);l.style.setProperty('--g1',cs.getPropertyValue('--g1'));l.style.setProperty('--g2',cs.getPropertyValue('--g2'));
  $('#launch-ic').innerHTML='';$('#launch-ic').appendChild(svg);$('#launch-t').textContent='Opening '+(a.dataset.label||a.textContent)+'…';
  l.removeAttribute('aria-hidden');openApp('launch',a);
  setTimeout(function(){location.href=a.getAttribute('href')},RM.matches?0:420)})});
window.addEventListener('pageshow',function(e){if(e.persisted&&openId==='launch')closeApp(true)});

/* ---------- content loading (from Gatorline's own pages) ---------- */
var DATA={news:[],tips:[],people:[]},P={};
function fetchText(u){return fetch(u,{credentials:'same-origin'}).then(function(r){if(!r.ok)throw new Error(u);return r.text()})}
function host(u){try{return new URL(u).hostname.replace(/^www\./,'')}catch(e){return u}}
function loadFeed(){if(P.feed)return P.feed;
  P.feed=Promise.all([fetchText('feed.xml'),fetchText('answers.html')]).then(function(r){
    var x=new DOMParser().parseFromString(r[0],'text/xml');
    DATA.news=$$('item',x).slice(0,12).map(function(it){var q=function(n){var e=it.getElementsByTagName(n)[0];return e?e.textContent:''};
      var title=q('title'),desc=q('description'),m=title.match(/^([A-Za-z ]{3,14}):\s*(.*)$/),srcs=[],txt=desc;
      var i=desc.search(/\bSources?:\s/);if(i>-1){txt=desc.slice(0,i).trim();srcs=desc.slice(i).replace(/^Sources?:\s*/,'').split(/\s+·\s+/).filter(function(s){return /^https?:\/\//.test(s.trim())}).map(function(s){return s.trim()})}
      return {id:q('link'),kind:'news',label:m?m[1]:'News',title:m?m[2]:title,text:txt,srcs:srcs,href:q('link').replace('https://gatorlinehq.com/',''),date:new Date(q('pubDate'))}});
    var d=new DOMParser().parseFromString(r[1],'text/html');
    DATA.tips=$$('article.answer',d).map(function(a){var s=$('.stamp',a),ps=$$('.answer-box p',a).filter(function(p){return !p.classList.contains('case')&&!p.classList.contains('srcs')})[0];
      return {id:'tip:'+a.id,kind:'tip',label:'Tip',stamp:s?s.textContent.trim():'',title:$('h3',a).textContent.trim(),text:ps?ps.textContent.trim():'',
        srcs:$$('.srcs a',a).map(function(l){return l.href}),href:'answers.html#'+a.id}}).filter(function(t){return t.text});
    var n=DATA.news[0];if(n)$('#hw-news-t').textContent=n.title;
  });
  P.feed.then(null,function(){});return P.feed}
var ff='all';
function posts(){var out=[],n=DATA.news,t=DATA.tips,i=0,j=0;
  if(ff==='news')return n;if(ff==='tip')return t;
  if(ff==='saved')return n.concat(t).filter(function(p){return state.saved.indexOf(p.id)>-1});
  while(i<n.length||j<t.length){if(i<n.length)out.push(n[i++]);if(i<n.length)out.push(n[i++]);if(j<t.length)out.push(t[j++])}return out}
function trim(s,n){if(s.length<=n)return s;var c=s.slice(0,n),k=Math.max(c.lastIndexOf('. '),c.lastIndexOf('; '));return (k>n*.5?c.slice(0,k+1):c.replace(/\s+\S*$/,'')+'…')}
function renderFeed(){var ul=$('#feed-list');if(!ul)return;var list=posts();
  if(!list.length){ul.innerHTML='<li class="ph-empty">'+(ff==='saved'?'Nothing saved yet. Tap Save on a post.':P.feedErr?'Couldn\'t load the feed. <a href="news.html">Read the news page</a>.':'Loading from Gatorline…')+'</li>';return}
  ul.innerHTML=list.map(function(p){var saved=state.saved.indexOf(p.id)>-1,unc=/^report$/i.test(p.label),
    tag=p.kind==='tip'?'Tip'+(p.stamp?' · '+esc(p.stamp):''):(unc?'Unconfirmed report':esc(p.label));
    var sub=p.kind==='news'&&p.date&&!isNaN(p.date)?p.date.toLocaleDateString([], {month:'short',day:'numeric'}):'Quick answer';
    return '<li class="post"><div class="post-h"><span class="av" aria-hidden="true">G.</span><div><b>Gatorline</b><small>'+sub+'</small></div><span class="ph-tag'+(unc?' ph-warn':'')+'">'+tag+'</span></div>'+
    '<h3>'+esc(p.title)+'</h3><p>'+esc(trim(p.text,230))+'</p>'+
    (p.srcs.length?'<p class="post-src">Sources: '+p.srcs.slice(0,3).map(function(s){return '<a href="'+esc(s)+'" target="_blank" rel="noopener">'+esc(host(s))+'</a>'}).join(' · ')+'</p>':'')+
    '<div class="post-f"><a href="'+esc(p.href)+'">'+(p.kind==='tip'?'See the answer':'Read on Gatorline')+'</a><button class="save" type="button" data-save="'+esc(p.id)+'" aria-pressed="'+saved+'"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><path d="M6 4h12v16l-6-4-6 4z"/></svg>'+(saved?'Saved':'Save')+'</button></div></li>'}).join('')}
function showFeed(){loadFeed().then(renderFeed,function(){P.feedErr=1;renderFeed()});renderFeed()}
$('#app-feed').addEventListener('click',function(e){var f=e.target.closest('[data-ff]'),s=e.target.closest('[data-save]');
  if(f){ff=f.dataset.ff;$$('[data-ff]').forEach(function(b){b.setAttribute('aria-pressed',b===f)});renderFeed();return}
  if(s){var id=s.dataset.save,i=state.saved.indexOf(id);if(i>-1)state.saved.splice(i,1);else state.saved.push(id);save();
    s.setAttribute('aria-pressed',i<0);s.lastChild.textContent=i<0?'Saved':'Save';if(ff==='saved'&&i>-1)renderFeed()}});
loadFeed();

/* contacts */
function loadPeople(){if(P.people)return P.people;
  P.people=fetchText('characters.html').then(function(t){var d=new DOMParser().parseFromString(t,'text/html');
    DATA.people=$$('article.cx-card',d).map(function(a){var im=$('img.cx-photo',a),ph=im?im.getAttribute('src'):'',m=ph.match(/p-([a-z]+)-\d+\.jpg$/);
      var g=function(s){var e=$(s,a);return e?e.textContent.replace(/\s+/g,' ').trim():''};
      return {id:a.id,name:g('.cx-name'),tag:g('.cx-tag'),role:g('.cx-role'),bio:g('.cx-bio'),img:m?m[1]:'',alt:im?im.getAttribute('alt'):''}}).filter(function(p){return p.name&&p.bio})});
  P.people.then(null,function(){});return P.people}
function photo(p,w){return 'assets/img/v2/p-'+p.img+'-'+w+'.jpg'}
function renderContacts(){var q=($('#ct-q').value||'').toLowerCase(),ul=$('#ct-list');
  var l=DATA.people.filter(function(p){return !q||(p.name+' '+p.tag+' '+p.role).toLowerCase().indexOf(q)>-1});
  if(!l.length){ul.innerHTML='<li class="ph-empty">'+(P.peopleErr?'Couldn\'t load the cast. <a href="characters.html">Open Characters</a>.':DATA.people.length?'No contacts match.':'Loading the cast…')+'</li>';return}
  ul.innerHTML=l.map(function(p){return '<li><button type="button" data-ct="'+esc(p.id)+'">'+(p.img?'<img class="ct-av" src="'+photo(p,480)+'" alt="" width="48" height="48" loading="lazy">':'<span class="ct-av"></span>')+'<span><b>'+esc(p.name)+'</b><small>'+esc(p.tag)+'</small></span></button></li>'}).join('')}
function showContacts(){loadPeople().then(renderContacts,function(){P.peopleErr=1;renderContacts()});renderContacts()}
$('#ct-q').addEventListener('input',renderContacts);
$('#ct-list').addEventListener('click',function(e){var b=e.target.closest('[data-ct]');if(!b)return;var p=DATA.people.filter(function(x){return x.id===b.dataset.ct})[0];if(!p)return;
  var d=$('#ct-detail');d.innerHTML='<div class="ct-d">'+(p.img?'<img src="'+photo(p,800)+'" alt="'+esc(p.alt)+'" width="800" height="600">':'')+'<h3>'+esc(p.name)+'</h3><span class="ph-tag">'+esc(p.tag)+'</span><p>'+esc(p.role)+'</p><p>'+esc(p.bio)+'</p><p class="cr">'+(p.img?'Image © Rockstar Games. ':'')+'Bio in our own words.</p><a class="btn btn-acc" href="characters.html#'+esc(p.id)+'">Full profile</a></div>';
  $('#ct-list-view').hidden=true;d.hidden=false;$('#app-contacts .app-b').scrollTop=0;$('#app-contacts-t').textContent=p.name.split(' ')[0];var bk=$('#app-contacts .app-back span');bk.textContent='Contacts';$('#app-contacts-t').focus({preventScroll:true})});
function ctBack(q){var d=$('#ct-detail');d.hidden=true;$('#ct-list-view').hidden=false;$('#app-contacts-t').textContent='Contacts';$('#app-contacts .app-back span').textContent='Home';
  if(!q){var b=$('#ct-list button');if(b)b.focus({preventScroll:true})}}

/* ---------- camera: frame overlay drawn on a canvas, all client-side ---------- */
var cam={img:null,inited:false},cv=$('#cam-canvas'),cx=cv.getContext('2d');
var SHAPES={'45':[1080,1350],'11':[1080,1080],'916':[1080,1920]};
function camInit(){if(cam.inited)return;cam.inited=true;
  $('#cam-file').addEventListener('change',function(e){var f=e.target.files&&e.target.files[0];if(!f)return;
    if(!/^image\//.test(f.type)){$('#cam-empty').textContent='That file isn\'t an image. Pick a PNG, JPG or WebP.';return}
    var url=URL.createObjectURL(f),im=new Image();im.onload=function(){cam.img=im;URL.revokeObjectURL(url);drawCam()};im.onerror=function(){URL.revokeObjectURL(url);$('#cam-empty').textContent='Couldn\'t read that image. Try another one.'};im.src=url});
  $$('input[name=cam-frame],input[name=cam-shape]').forEach(function(i){i.addEventListener('change',drawCam)});
  $('#cam-cap').addEventListener('input',drawCam);
  $('#cam-save').addEventListener('click',function(){cv.toBlob(function(b){if(!b)return;var a=document.createElement('a');a.href=URL.createObjectURL(b);a.download='gatorline-frame.png';document.body.appendChild(a);a.click();setTimeout(function(){URL.revokeObjectURL(a.href);a.remove()},1000)},'image/png')});
  if(document.fonts&&document.fonts.load){document.fonts.load('800 60px "Big Shoulders Display"');document.fonts.load('700 30px Manrope')}}
function cover(im,x,y,w,h){var s=Math.max(w/im.naturalWidth,h/im.naturalHeight),dw=im.naturalWidth*s,dh=im.naturalHeight*s;cx.save();cx.beginPath();cx.rect(x,y,w,h);cx.clip();cx.drawImage(im,x+(w-dw)/2,y+(h-dh)/2,dw,dh);cx.restore()}
function drawCam(){if(!cam.img)return;var fr=($('input[name=cam-frame]:checked')||{}).value||'signal',sh=SHAPES[($('input[name=cam-shape]:checked')||{}).value]||SHAPES['45'],
  W=sh[0],H=sh[1],cap=($('#cam-cap').value||'').trim().toUpperCase(),acc='#ff9a4a',DISP='800 {s}px "Big Shoulders Display","Arial Narrow",Impact,sans-serif',SANS='700 {s}px Manrope,system-ui,sans-serif';
  var F=function(t,s){return t.replace('{s}',s)};
  cv.width=W;cv.height=H;cx.clearRect(0,0,W,H);cx.fillStyle='#0a0a0b';cx.fillRect(0,0,W,H);
  if(fr==='signal'){cover(cam.img,0,0,W,H);var g=cx.createLinearGradient(0,H-420,0,H);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(1,'rgba(0,0,0,.82)');cx.fillStyle=g;cx.fillRect(0,H-420,W,420);
    cx.lineWidth=6;cx.strokeStyle=acc;cx.strokeRect(34,34,W-68,H-68);cx.lineWidth=2;cx.strokeStyle='rgba(255,255,255,.7)';cx.strokeRect(50,50,W-100,H-100);
    var bx=80,by=H-190,s=96;cx.fillStyle=acc;rr(bx,by,s,s,22);cx.fill();cx.fillStyle='#140b04';cx.font=F(DISP,78);cx.textBaseline='alphabetic';cx.textAlign='center';cx.fillText('G.',bx+s/2,by+s-20);
    cx.textAlign='left';cx.fillStyle='#fff';cx.font=F(DISP,70);cx.fillText('GATORLINE',bx+s+26,by+60);cx.font=F(SANS,28);cx.fillStyle='rgba(255,255,255,.85)';cx.fillText('gatorlinehq.com',bx+s+28,by+98);
    if(cap){cx.textAlign='right';cx.fillStyle='#fff';cx.font=F(DISP,56);cx.fillText(fit(cap,W*.44,56,DISP),W-82,by+68)}}
  else if(fr==='cinema'){var bar=Math.round(H*.12);cover(cam.img,0,bar,W,H-bar*2);var v=cx.createRadialGradient(W/2,H/2,H*.25,W/2,H/2,H*.75);v.addColorStop(0,'rgba(0,0,0,0)');v.addColorStop(1,'rgba(0,0,0,.55)');cx.fillStyle=v;cx.fillRect(0,bar,W,H-bar*2);
    cx.fillStyle='#000';cx.fillRect(0,0,W,bar);cx.fillRect(0,H-bar,W,bar);cx.fillStyle=acc;cx.fillRect(0,bar-4,W,4);
    cx.textBaseline='middle';cx.textAlign='left';cx.fillStyle='#fff';cx.font=F(DISP,Math.round(bar*.42));cx.fillText('GATORLINE',60,bar/2);cx.textAlign='right';cx.fillStyle='rgba(255,255,255,.7)';cx.font=F(SANS,Math.round(bar*.2));cx.fillText('gatorlinehq.com',W-60,bar/2);
    cx.textAlign='center';cx.fillStyle='#fff';cx.font=F(DISP,Math.round(bar*.46));cx.fillText(cap?fit(cap,W-120,Math.round(bar*.46),DISP):'',W/2,H-bar/2)}
  else{var side=64,top=64,bot=Math.round(Math.min(H*.2,260));cx.fillStyle='#f1ebdc';cx.fillRect(0,0,W,H);cover(cam.img,side,top,W-side*2,H-top-bot);cx.fillStyle='rgba(0,0,0,.12)';cx.fillRect(side,top,W-side*2,3);
    cx.textBaseline='middle';cx.textAlign='left';cx.fillStyle='#17171a';cx.font=F(DISP,Math.round(bot*.3));cx.fillText('GATORLINE',side,H-bot/2-8);cx.fillStyle=acc;cx.fillRect(side,H-bot/2+Math.round(bot*.12),Math.round(bot*.5),6);
    cx.textAlign='right';cx.fillStyle='#17171a';cx.font=F(DISP,Math.round(bot*.3));cx.fillText(cap?fit(cap,W*.5,Math.round(bot*.3),DISP):'',W-side,H-bot/2-8);cx.font=F(SANS,Math.round(bot*.1));cx.fillStyle='#6b665c';cx.fillText('gatorlinehq.com',W-side,H-bot/2+Math.round(bot*.18))}
  $('.cam-view').classList.add('has');$('#cam-save').disabled=false}
function rr(x,y,w,h,r){cx.beginPath();cx.moveTo(x+r,y);cx.arcTo(x+w,y,x+w,y+h,r);cx.arcTo(x+w,y+h,x,y+h,r);cx.arcTo(x,y+h,x,y,r);cx.arcTo(x,y,x+w,y,r);cx.closePath()}
function fit(t,maxw,size,tpl){var s0=size;cx.font=tpl.replace('{s}',s0);while(s0>size*.62&&cx.measureText(t).width>maxw){s0-=2;cx.font=tpl.replace('{s}',s0)}var s=t;while(s.length>1&&cx.measureText(s).width>maxw)s=s.slice(0,-1);return s===t?t:s.trim()+'…'}

/* ---------- Crew (Discord). The widget iframe is only created after the visitor taps Load chat. ---------- */
(function(){var id=/^\d{15,25}$/.test(String(DISCORD_SERVER_ID).trim())?String(DISCORD_SERVER_ID).trim():'',
  inv=/^https:\/\/(discord\.gg|discord\.com\/invite)\/[A-Za-z0-9-]+\/?$/.test(String(DISCORD_INVITE_URL).trim())?String(DISCORD_INVITE_URL).trim():'';
  if(!id&&!inv)return;
  $('#crew-soon').hidden=true;$('#crew-live').hidden=false;
  if(inv){var a=$('#crew-join');a.href=inv;a.hidden=false}
  if(id){var lb=$('#crew-load'),note=$('#crew-load-note');lb.hidden=false;note.hidden=false;
    lb.addEventListener('click',function(){var f=document.createElement('iframe');f.src='https://discord.com/widget?id='+id+'&theme=dark';f.title='Gatorline Discord server widget';
      f.width='350';f.height='420';f.setAttribute('sandbox','allow-popups allow-popups-to-escape-sandbox allow-same-origin allow-scripts');f.setAttribute('loading','lazy');f.style.cssText='border:0;width:100%;height:420px;border-radius:12px;background:#2b2d31;margin-top:.8em';
      $('#crew-frame').appendChild(f);lb.hidden=true;note.hidden=true})}
})();
})();
