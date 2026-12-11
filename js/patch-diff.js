/* Gatorline: Patch-Day Diff Cards. Category filter, search, side-by-side/stacked layout, watchlist in localStorage (gl-patch-watchlist-v1). */
(function(){
'use strict';
var KEY='gl-patch-watchlist-v1';
var grid=document.getElementById('pd-grid');
if(!grid)return;
var cards=[].slice.call(grid.querySelectorAll('.pd-card'));
var chips=[].slice.call(document.querySelectorAll('.pd-chip'));
var q=document.getElementById('pd-q'),count=document.getElementById('pd-count'),empty=document.getElementById('pd-empty'),nowatch=document.getElementById('pd-nowatch');
var watchBtn=document.getElementById('pd-watch'),wn=document.getElementById('pd-wn');
var cat='all',onlyWatch=false,pins=load();
function load(){try{var v=JSON.parse(localStorage.getItem(KEY)||'[]');return Array.isArray(v)?v.filter(function(x){return typeof x==='string'}):[]}catch(e){return[]}}
function save(){try{localStorage.setItem(KEY,JSON.stringify(pins))}catch(e){}}
var valid={};cards.forEach(function(c){valid[c.id]=1});
pins=pins.filter(function(id){return valid[id]});
function counts(){
  var term=(q.value||'').trim().toLowerCase();
  chips.forEach(function(ch){
    var k=ch.getAttribute('data-cat'),n=cards.filter(function(c){return(k==='all'||c.dataset.cat===k)&&(!term||c.dataset.text.indexOf(term)>-1)}).length;
    var s=ch.querySelector('.pd-n');if(s)s.textContent=n;
  });
}
function apply(){
  var term=(q.value||'').trim().toLowerCase(),words=term.split(/\s+/).filter(Boolean),shown=0;
  cards.forEach(function(c){
    var ok=(cat==='all'||c.dataset.cat===cat)&&words.every(function(w){return c.dataset.text.indexOf(w)>-1})&&(!onlyWatch||pins.indexOf(c.id)>-1);
    c.hidden=!ok;if(ok)shown++;
    var p=pins.indexOf(c.id)>-1,b=c.querySelector('.pd-pin');
    c.dataset.pinned=p;b.setAttribute('aria-pressed',p);b.querySelector('.pd-star').textContent=p?'\u2605':'\u2606';b.querySelector('.pd-pin-t').textContent=p?'Pinned':'Pin';
  });
  counts();
  wn.textContent=pins.length;
  watchBtn.setAttribute('aria-pressed',onlyWatch);
  chips.forEach(function(ch){ch.setAttribute('aria-pressed',ch.getAttribute('data-cat')===cat)});
  count.textContent='Showing '+shown+' of '+cards.length+' changes'+(onlyWatch?' on your watchlist':'')+'.';
  nowatch.hidden=!(onlyWatch&&!pins.length);
  if(shown===0&&!(onlyWatch&&!pins.length))empty.hidden=false;else empty.hidden=true;
}
chips.forEach(function(ch){ch.addEventListener('click',function(){cat=ch.getAttribute('data-cat');apply()})});
q.addEventListener('input',apply);
watchBtn.addEventListener('click',function(){onlyWatch=!onlyWatch;apply()});
[].forEach.call(document.querySelectorAll('.pd-lay'),function(b){b.addEventListener('click',function(){
  grid.setAttribute('data-lay',b.getAttribute('data-lay'));
  [].forEach.call(document.querySelectorAll('.pd-lay'),function(x){x.setAttribute('aria-pressed',x===b)});
})});
grid.addEventListener('click',function(e){
  var b=e.target.closest('.pd-pin');if(!b)return;
  var id=b.getAttribute('data-pin'),i=pins.indexOf(id);
  if(i>-1)pins.splice(i,1);else pins.push(id);
  save();apply();
});
// ?q= prefill and #card deep link
try{var u=new URLSearchParams(location.search).get('q');if(u)q.value=u}catch(e){}
apply();
if(location.hash.length>1){var t=document.getElementById(decodeURIComponent(location.hash.slice(1)));if(t&&t.classList.contains('pd-card')){t.classList.add('is-hit');setTimeout(function(){t.scrollIntoView({block:'center'})},60)}}
})();
