/* Gatorline clothing catalog + Save My Fit. Data: data/clothing-catalog.json */
(function(){
'use strict';
var SLOTS=['set','top','bottom','shoes','hat','accessory'];
var SLOT_LABEL={set:'Full set',top:'Top',bottom:'Bottom',shoes:'Shoes',hat:'Hat',accessory:'Accessory'};
var PAGE=60;
var $=function(s,r){return (r||document).querySelector(s)};
var esc=function(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})};
var money=function(n){return '$'+Math.round(n).toLocaleString('en-US')};

var items=[],byId={},shown=PAGE;
var fit={name:'',character:'',items:{}}; // items: slot -> id

/* ---------- catalog ---------- */
function labelBadge(it){
  return it.label==='unverified'?'<span class="ob ob-unv">Unverified report</span>':'<span class="ob ob-rep">Reported</span>';
}
function srcLinks(it){
  return it.sources.map(function(s){return '<a href="'+esc(s.url)+'" target="_blank" rel="noopener">'+esc(s.name)+'</a>'}).join(' · ');
}
function fillSelect(sel,values){
  values.forEach(function(v){var o=document.createElement('option');o.value=v[0];o.textContent=v[1];sel.appendChild(o)});
}
function filters(){
  return {q:$('#cat-q').value.trim().toLowerCase(),ch:$('#cat-char').value,st:$('#cat-store').value,ty:$('#cat-type').value,pr:$('#cat-price').value};
}
function priceOk(it,p){
  if(!p) return true;
  if(p==='none') return it.pmin==null;
  if(it.pmin==null) return false;
  if(p==='free') return it.pmax===0;
  if(p==='u50') return it.pmin<50 && it.pmax>0;
  if(p==='50') return it.pmax>=50 && it.pmin<200;
  if(p==='200') return it.pmax>=200 && it.pmin<1000;
  if(p==='1000') return it.pmax>=1000;
  return true;
}
function matches(it,f){
  if(f.ch){
    if(f.ch==='Jason' && !(it.char==='Jason'||it.char==='Both')) return false;
    if(f.ch==='Lucia' && !(it.char==='Lucia'||it.char==='Both')) return false;
    if(f.ch==='Not listed' && it.char!=='Not listed') return false;
  }
  if(f.st && it.store!==f.st) return false;
  if(f.ty && it.type!==f.ty) return false;
  if(!priceOk(it,f.pr)) return false;
  if(f.q){
    var hay=(it.name+' '+it.store+' '+it.tag+' '+it.char+' '+it.unlock).toLowerCase();
    var words=f.q.split(/\s+/);
    for(var i=0;i<words.length;i++) if(hay.indexOf(words[i])<0) return false;
  }
  return true;
}
function inFit(id){for(var s in fit.items) if(fit.items[s]===id) return true; return false}
function addBtn(it){
  var on=inFit(it.id);
  return '<button type="button" class="cat-add" data-add="'+esc(it.id)+'" aria-pressed="'+on+'">'+(on?'In fit ✓':'Add to fit')+'</button>';
}
function render(){
  var f=filters();
  var list=items.filter(function(it){return matches(it,f)});
  var total=items.length;
  $('#cat-count').innerHTML='<b>'+list.length.toLocaleString('en-US')+'</b> of '+total.toLocaleString('en-US')+' items shown';
  var vis=list.slice(0,shown);
  var tb=$('#cat-tbody');
  tb.innerHTML=vis.map(function(it){
    return '<tr><td class="nm">'+esc(it.name)+'<small>'+esc(it.tag)+'</small></td><td>'+esc(SLOT_LABEL[it.type]||it.type)+'</td><td>'+esc(it.char)+'</td><td>'+esc(it.store)+'</td><td class="pr">'+esc(it.price)+'</td><td>'+(it.unlock?esc(it.unlock):'—')+'</td><td>'+labelBadge(it)+'<br><span class="cat-src">'+srcLinks(it)+'</span></td><td>'+addBtn(it)+'</td></tr>';
  }).join('');
  $('#cat-cards').innerHTML=vis.map(function(it){
    return '<article class="cat-card"><h3>'+esc(it.name)+'</h3><dl><dt>Type</dt><dd>'+esc(SLOT_LABEL[it.type]||it.type)+' · '+esc(it.tag)+'</dd><dt>For</dt><dd>'+esc(it.char)+'</dd><dt>Store</dt><dd>'+esc(it.store)+'</dd><dt>Price</dt><dd>'+esc(it.price)+'</dd>'+(it.unlock?'<dt>Unlock</dt><dd>'+esc(it.unlock)+'</dd>':'')+'</dl><div>'+labelBadge(it)+' <span class="cat-src">'+srcLinks(it)+'</span></div>'+addBtn(it)+'</article>';
  }).join('');
  $('#cat-empty').hidden=list.length>0;
  var more=$('#cat-more');
  more.hidden=list.length<=shown;
  more.textContent='Show more ('+(list.length-Math.min(shown,list.length))+' left)';
}
function refreshButtons(){
  document.querySelectorAll('[data-add]').forEach(function(b){var on=inFit(b.getAttribute('data-add'));b.setAttribute('aria-pressed',on);b.textContent=on?'In fit ✓':'Add to fit'});
}

/* ---------- builder ---------- */
function priceNum(it){return (it && it.pmin!=null)?it.pmin:null}
function fitList(){
  return SLOTS.filter(function(s){return fit.items[s]&&byId[fit.items[s]]}).map(function(s){var it=byId[fit.items[s]];return {slot:s,id:it.id,name:it.name,store:it.store,price:it.price,pmin:it.pmin}});
}
function fitTotal(){
  var t=0,missing=0;
  fitList().forEach(function(x){if(x.pmin==null) missing++; else t+=x.pmin});
  return {total:t,missing:missing};
}
function renderFit(){
  var ul=$('#fit-slots');
  ul.innerHTML=SLOTS.map(function(s){
    var it=fit.items[s]&&byId[fit.items[s]];
    if(!it) return '<li><span class="sl">'+SLOT_LABEL[s]+'</span><span class="it empty">Empty</span><span class="pp"></span><span></span></li>';
    return '<li><span class="sl">'+SLOT_LABEL[s]+'</span><span class="it">'+esc(it.name)+'<small>'+esc(it.store)+' · '+esc(it.char)+'</small></span><span class="pp">'+esc(it.pmin==null?'Not listed':it.price)+'</span><button type="button" class="fit-x" data-rm="'+s+'" aria-label="Remove '+esc(it.name)+'">×</button></li>';
  }).join('');
  var t=fitTotal();
  $('#fit-total').textContent=money(t.total);
  var ranged=fitList().some(function(x){var it=byId[x.id];return it.pmax!=null&&it.pmin!=null&&it.pmax>it.pmin});
  var notes=[];
  if(t.missing) notes.push(t.missing+' item'+(t.missing>1?'s have':' has')+' no listed price and '+(t.missing>1?'are':'is')+' not included in the total.');
  if(ranged) notes.push('Some prices are ranges across colors; the total uses the lowest listed price.');
  if(fit.items.set && SLOTS.some(function(s){return s!=='set'&&fit.items[s]})) notes.push('A full set already covers the outfit.');
  $('#fit-note').textContent=notes.join(' ');
  refreshButtons();
}
function addToFit(id){
  var it=byId[id]; if(!it) return;
  var slot=it.type;
  if(inFit(id)){ // toggle off
    for(var s in fit.items) if(fit.items[s]===id) delete fit.items[s];
    msg('Removed '+it.name+'.');
  } else {
    fit.items[slot]=id;
    msg('Added '+it.name+' as '+SLOT_LABEL[slot].toLowerCase()+'.');
    if(!fit.character && (it.char==='Jason'||it.char==='Lucia')) {fit.character=it.char;$('#fit-char').value=it.char}
  }
  renderFit();
}
function msg(t){$('#fit-msg').textContent=t}
function snapshot(){
  var list=fitList();
  return {name:fit.name||'My fit',character:fit.character||'',items:list.map(function(x){return {id:x.id,name:x.name,store:x.store,price:x.price}}),total:fitTotal().total};
}
var LIB='gl-saved-fits';
function lib(){try{return JSON.parse(localStorage.getItem(LIB)||'[]')}catch(e){return []}}
function saveLib(a){try{localStorage.setItem(LIB,JSON.stringify(a))}catch(e){}}
function renderSaved(){
  var a=lib(),ul=$('#saved-list');
  if(!a.length){ul.innerHTML='<li><span class="empty">No saved fits yet.</span></li>';return}
  ul.innerHTML=a.map(function(f,i){
    return '<li><span>'+esc(f.name)+'<small>'+(f.character?esc(f.character)+' · ':'')+f.items.length+' item'+(f.items.length===1?'':'s')+' · '+money(f.total||0)+'</small></span><span class="acts"><button type="button" data-load="'+i+'">Load</button><button type="button" data-del="'+i+'">Delete</button></span></li>';
  }).join('');
}
function saveFit(){
  if(!fitList().length){msg('Add at least one item first.');return}
  fit.name=$('#fit-name').value.trim()||'My fit';
  fit.character=$('#fit-char').value;
  var snap=snapshot();
  try{localStorage.setItem('gl-saved-fit',JSON.stringify(snap))}catch(e){}
  var a=lib().filter(function(f){return f.name!==snap.name});
  a.unshift(snap); saveLib(a.slice(0,30));
  renderSaved();
  msg('Saved "'+snap.name+'" on this device.');
}
function loadSnap(f){
  fit={name:f.name||'',character:f.character||'',items:{}};
  (f.items||[]).forEach(function(x){var it=byId[x.id]; if(it) fit.items[it.type]=it.id});
  $('#fit-name').value=fit.name; $('#fit-char').value=fit.character;
  renderFit();
}
function shareUrl(){
  var ids=fitList().map(function(x){return x.id});
  var h='#fit='+ids.join(',');
  if(fit.name) h+='&n='+encodeURIComponent(fit.name);
  if(fit.character) h+='&c='+encodeURIComponent(fit.character);
  return location.origin+location.pathname+h;
}
function shareFit(){
  if(!fitList().length){msg('Add at least one item first.');return}
  fit.name=$('#fit-name').value.trim(); fit.character=$('#fit-char').value;
  var url=shareUrl();
  var box=$('#fit-share'); box.hidden=false; var inp=$('#fit-url'); inp.value=url;
  try{history.replaceState(null,'',url.slice(url.indexOf('#')))}catch(e){}
  if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText(url).then(function(){msg('Link copied. Anyone who opens it sees this fit.')},function(){inp.select();msg('Copy the link below.')})}
  else {inp.select();msg('Copy the link below.')}
}
function loadFromHash(){
  var h=location.hash||'';
  if(h.indexOf('#fit=')!==0) return false;
  var p=new URLSearchParams(h.slice(1));
  var ids=(p.get('fit')||'').split(',').filter(Boolean);
  fit={name:p.get('n')||'',character:p.get('c')||'',items:{}};
  var miss=0;
  ids.forEach(function(id){var it=byId[id]; if(it) fit.items[it.type]=it.id; else miss++});
  $('#fit-name').value=fit.name; $('#fit-char').value=fit.character;
  if(ids.length) msg('Loaded a shared fit'+(miss?' ('+miss+' item'+(miss>1?'s':'')+' not found)':'')+'.');
  return true;
}

/* ---------- init ---------- */
function init(){
  fetch('data/clothing-catalog.json').then(function(r){return r.json()}).then(function(d){
    items=d.items; items.forEach(function(it){byId[it.id]=it});
    var stores={}; items.forEach(function(it){stores[it.store]=1});
    fillSelect($('#cat-store'),Object.keys(stores).sort(function(a,b){return a.localeCompare(b)}).map(function(s){return [s,s]}));
    $('#cat-total-n').textContent=items.length.toLocaleString('en-US');
    var loaded=loadFromHash();
    if(!loaded){ try{var cur=JSON.parse(localStorage.getItem('gl-saved-fit')||'null'); if(cur) loadSnap(cur)}catch(e){} }
    render(); renderFit(); renderSaved();
  }).catch(function(){$('#cat-count').textContent='The catalog could not be loaded. Please reload the page.'});

  ['#cat-q','#cat-char','#cat-store','#cat-type','#cat-price'].forEach(function(s){$(s).addEventListener('input',function(){shown=PAGE;render()})});
  $('#cat-reset').addEventListener('click',function(){$('#cat-q').value='';$('#cat-char').value='';$('#cat-store').value='';$('#cat-type').value='';$('#cat-price').value='';shown=PAGE;render()});
  $('#cat-more').addEventListener('click',function(){shown+=PAGE;render()});
  document.addEventListener('click',function(e){
    var b=e.target.closest('[data-add]'); if(b){addToFit(b.getAttribute('data-add'));return}
    var r=e.target.closest('[data-rm]'); if(r){delete fit.items[r.getAttribute('data-rm')];renderFit();return}
    var l=e.target.closest('[data-load]'); if(l){var f=lib()[+l.getAttribute('data-load')]; if(f){loadSnap(f);msg('Loaded "'+f.name+'".')} return}
    var d=e.target.closest('[data-del]'); if(d){var a=lib(); a.splice(+d.getAttribute('data-del'),1); saveLib(a); renderSaved();return}
  });
  $('#fit-save').addEventListener('click',saveFit);
  $('#fit-share-btn').addEventListener('click',shareFit);
  $('#fit-crew').addEventListener('click',function(){
    if(!fitList().length){msg('Add at least one item first, then make a Crew Card with it.');return}
    fit.name=$('#fit-name').value.trim(); fit.character=$('#fit-char').value;
    var u=shareUrl(); location.href='crew-card.html'+u.slice(u.indexOf('#'));
  });
  $('#fit-clear').addEventListener('click',function(){fit.items={};renderFit();msg('Fit cleared.')});
  $('#fit-name').addEventListener('input',function(){fit.name=this.value});
  $('#fit-char').addEventListener('change',function(){fit.character=this.value});
  window.addEventListener('hashchange',function(){if(loadFromHash()){renderFit()}});
}
if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',init); else init();
})();
