/* Leonida Garage & Build Planner. Car names, classes and 0-10 speed/acceleration ratings come only from window.HQ.cars (js/hq-data.js).
   Handling and price are not published, so they are never shown as numbers. Costs are numbers the visitor types. Saved in localStorage only. */
(function(){
var H=window.HQ;if(!H||!H.cars||!document.getElementById('gp-cars'))return;
var KEY='gl-garage-planner-v1',MAX=10,TIERS=['Stock','Street','Full Spec'];
var $=function(s){return document.querySelector(s)};
function esc(s){return String(s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function slug(s){return String(s).toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')}
var cars=H.cars.map(function(c){return{id:slug(c.b+' '+c.n),n:c.n,b:c.b,c:c.c,s:c.s,a:c.a==null?null:c.a,one:c.one,note:c.note||''}});
var byId={};cars.forEach(function(c){byId[c.id]=c});
function nm(c){return c.b+' '+c.n}
function money(n){return '$'+Math.round(n).toLocaleString('en-US')}
function num(v){var n=parseInt(String(v).replace(/[^0-9]/g,''),10);return isNaN(n)?null:Math.min(n,999999999)}

/* ---------- state ---------- */
var st={slots:[],cap:null,tier:1};
try{var raw=JSON.parse(localStorage.getItem(KEY)||'null');
 if(raw&&raw.v===1){st.slots=(raw.slots||[]).filter(function(s){return byId[s.id]}).slice(0,MAX).map(function(s){return{id:s.id,t:Math.max(0,Math.min(2,s.t|0)),p:num(s.p)}});
  st.cap=num(raw.cap);st.tier=Math.max(0,Math.min(2,raw.tier==null?1:raw.tier|0))}}catch(e){}
function save(){try{localStorage.setItem(KEY,JSON.stringify({v:1,slots:st.slots,cap:st.cap,tier:st.tier}))}catch(e){}}
function slotOf(id){for(var i=0;i<st.slots.length;i++)if(st.slots[i].id===id)return i;return -1}
var cmp=[],cls='',q='',sort='s';

/* ---------- toast ---------- */
var tt;function toast(m){var t=$('#gp-toast');t.textContent=m;t.classList.add('on');clearTimeout(tt);tt=setTimeout(function(){t.classList.remove('on')},2200)}

/* ---------- summary ---------- */
function total(){return st.slots.reduce(function(a,s){return a+(s.p||0)},0)}
function avg(key){var v=st.slots.map(function(s){return byId[s.id][key]}).filter(function(x){return x!=null});return v.length?v.reduce(function(a,b){return a+b},0)/v.length:null}
function drawSum(){
 $('#gp-n').innerHTML=st.slots.length+'<i>/ '+MAX+' slots</i>';
 var t=total();$('#gp-cost').textContent=money(t);
 var s=avg('s'),a=avg('a');$('#gp-avs').textContent=s==null?'\u2014':s.toFixed(1);$('#gp-ava').textContent=a==null?'\u2014':a.toFixed(1);
 var left=$('#gp-left'),m=$('#gp-meter'),cap=st.cap;
 if(!cap){left.textContent='No cap set';left.className='gp-left';m.classList.remove('over');m.firstElementChild.style.width='0'}
 else{var r=cap-t;left.textContent=r>=0?money(r)+' left':'Over by '+money(-r);left.className='gp-left '+(r>=0?'ok':'over');m.classList.toggle('over',r<0);m.firstElementChild.style.width=Math.min(100,t/cap*100)+'%'}
 $('#gp-cost').parentNode.classList.toggle('warn',!!cap&&t>cap);
 $('#gp-gar-n').textContent=st.slots.length+' / '+MAX;
 var sl=$('#gp-slots'),h='';
 for(var i=0;i<MAX;i++){var x=st.slots[i];h+=x?'<button type="button" class="gp-slot on" data-i="'+i+'" aria-label="Slot '+(i+1)+': '+esc(nm(byId[x.id]))+'. Open garage"><span>'+(i+1)+'</span></button>':'<button type="button" class="gp-slot" disabled aria-label="Slot '+(i+1)+' empty"><span>'+(i+1)+'</span></button>'}
 sl.innerHTML=h}

/* ---------- garage list ---------- */
function drawGarage(){
 var ul=$('#gp-glist');$('#gp-gempty').hidden=st.slots.length>0;
 ul.innerHTML=st.slots.map(function(s,i){var c=byId[s.id];
  return '<li class="gp-g" data-id="'+c.id+'"><h3>'+esc(nm(c))+'<small>'+(i+1)+' &middot; '+esc(c.c)+' &middot; speed '+c.s.toFixed(1)+(c.a!=null?' &middot; accel '+c.a.toFixed(1):'')+'</small></h3>'
  +'<button type="button" class="gp-x" data-rm="'+c.id+'" aria-label="Remove '+esc(nm(c))+'"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg></button>'
  +'<div class="gp-g-r"><div class="gp-seg" role="group" aria-label="Upgrade tier for '+esc(nm(c))+'">'+TIERS.map(function(t,k){return '<button type="button" data-tier="'+k+'" data-id="'+c.id+'" aria-pressed="'+(s.t===k)+'">'+t+'</button>'}).join('')+'</div>'
  +'<label class="gp-price"><span aria-hidden="true">$</span><input type="text" inputmode="numeric" data-price="'+c.id+'" value="'+(s.p?s.p.toLocaleString('en-US'):'')+'" placeholder="Your cost" aria-label="Your cost for '+esc(nm(c))+'" autocomplete="off"></label></div></li>'}).join('')}

/* ---------- compare ---------- */
function bar(v,max,lead){return '<div class="gp-bar'+(lead?' lead':'')+'"><span><i style="--w:'+(v==null?0:v/max*100)+'%"></i></span><b>'+(v==null?'\u2014':v.toFixed(1))+'</b></div>'}
function row(label,A,B,key){
 var a=A[key],b=B[key],la=a!=null&&b!=null&&a>b,lb=a!=null&&b!=null&&b>a,d='';
 if(a!=null&&b!=null){d=a===b?'<em>Tie</em>':'<em>+'+Math.abs(a-b).toFixed(1)+' '+esc((la?A:B).n)+'</em>'}
 else d='<em>No data for one car</em>';
 return '<div class="gp-row"><p><span>'+label+'</span>'+d+'</p><div class="gp-bars">'+bar(a,10,la)+bar(b,10,lb)+'</div></div>'}
function drawCmp(){
 var box=$('#gp-cmp-b'),A=byId[cmp[0]],B=byId[cmp[1]];
 $('#gp-cmp-s').textContent=cmp.length===2?'2 cars':cmp.length?'Pick 1 more':'Pick 2 cars';
 var hd=function(c){return c?'<div><b>'+esc(nm(c))+'</b><small>'+esc(c.c)+'</small></div>':'<div class="ph">Tap Compare on a car</div>'};
 var h='<div class="gp-cmp-h">'+hd(A)+hd(B)+'</div>';
 if(A&&B){h+=row('Top speed',A,B,'s')+row('Acceleration',A,B,'a')
  +'<div class="gp-row"><p><span>Class</span></p><div class="gp-txt2"><span>'+esc(A.c)+'</span><span>'+esc(B.c)+'</span></div></div>'
  +'<div class="gp-row"><p><span>Handling</span></p><p class="gp-na" style="display:block;letter-spacing:0;text-transform:none;font-weight:500;font-size:12px;margin:0">Not published yet</p></div>'
  +'<div class="gp-row"><p><span>Price</span></p><p class="gp-na" style="display:block;letter-spacing:0;text-transform:none;font-weight:500;font-size:12px;margin:0">Not published yet</p></div>'
  +'<button type="button" class="gp-btn" id="gp-cmp-x" style="width:100%;margin-top:8px">Reset compare</button>'}
 else if(cmp.length){h+='<p class="gp-note">Pick one more car to see speed and acceleration side by side.</p>'}
 else h+='<p class="gp-note">Tap <b>Compare</b> on any two cars for speed, acceleration and class side by side.</p>';
 box.innerHTML=h;$('#gp-cmp').toggleAttribute('data-empty',cmp.length===0)}

/* ---------- picker ---------- */
function drawPills(){
 var counts={};cars.forEach(function(c){counts[c.c]=(counts[c.c]||0)+1});
 var order=Object.keys(counts).sort(function(a,b){return counts[b]-counts[a]||a.localeCompare(b)});
 var h='<button type="button" data-c="" class="'+(cls===''?'on':'')+'" aria-pressed="'+(cls==='')+'">All<small>'+cars.length+'</small></button>';
 order.forEach(function(c){h+='<button type="button" data-c="'+esc(c)+'" class="'+(cls===c?'on':'')+'" aria-pressed="'+(cls===c)+'">'+esc(c)+'<small>'+counts[c]+'</small></button>'});
 $('#gp-cls').innerHTML=h}
function drawTier(){$('#gp-tier').innerHTML=TIERS.map(function(t,k){return '<button type="button" data-t="'+k+'" aria-pressed="'+(st.tier===k)+'">'+t+'</button>'}).join('')}
function drawCars(){
 var s=q.trim().toLowerCase();
 var r=cars.filter(function(c){return(!cls||c.c===cls)&&(!s||(nm(c)+' '+c.c).toLowerCase().indexOf(s)>-1)});
 r.sort(sort==='n'?function(a,b){return nm(a).localeCompare(nm(b))}:sort==='a'?function(a,b){return(b.a==null?-1:b.a)-(a.a==null?-1:a.a)||b.s-a.s}:function(a,b){return b.s-a.s||(b.a||0)-(a.a||0)});
 $('#gp-count').textContent=r.length;$('#gp-none').hidden=r.length>0;
 var full=st.slots.length>=MAX;
 $('#gp-cars').innerHTML=r.map(function(c){var inn=slotOf(c.id)>-1,cm=cmp.indexOf(c.id)>-1;
  return '<article class="gp-car'+(inn?' in':'')+'" data-id="'+c.id+'"><div class="gp-car-h"><h3><small>'+esc(c.b)+'</small>'+esc(c.n)+(c.one?' <sup title="Single source so far">&dagger;</sup>':'')+'</h3><span class="gp-tag">'+esc(c.c)+'</span></div>'
  +'<div class="gp-mini"><div><em style="font-style:normal">Speed</em><span><i style="--w:'+c.s*10+'%"></i></span><b>'+c.s.toFixed(1)+'</b></div>'
  +(c.a!=null?'<div><em style="font-style:normal">Accel.</em><span><i style="--w:'+c.a*10+'%"></i></span><b>'+c.a.toFixed(1)+'</b></div>':'<div><em style="font-style:normal">Accel.</em><span class="na">Not published</span></div>')+'</div>'
  +'<div class="gp-car-a"><button type="button" class="gp-add'+(inn?' in':'')+'" data-add="'+c.id+'"'+(full&&!inn?' disabled':'')+' aria-pressed="'+inn+'">'+(inn?'\u2713 In garage':'+ Add to garage')+'</button><button type="button" class="gp-cmpb" data-cmp="'+c.id+'" aria-pressed="'+cm+'">'+(cm?'Comparing':'Compare')+'</button></div></article>'}).join('')}

function all(){drawSum();drawGarage();drawCmp();drawCars()}

/* ---------- events ---------- */
$('#gp-cars').addEventListener('click',function(e){
 var a=e.target.closest('[data-add]'),c=e.target.closest('[data-cmp]');
 if(a){var id=a.dataset.add,i=slotOf(id);
  if(i>-1){st.slots.splice(i,1);toast('Removed '+nm(byId[id]))}
  else if(st.slots.length>=MAX){toast('Garage full (10 / 10)');return}
  else{st.slots.push({id:id,t:st.tier,p:null});toast('Added '+nm(byId[id])+' \u00b7 '+st.slots.length+' / '+MAX)}
  save();all()}
 if(c){var id2=c.dataset.cmp,j=cmp.indexOf(id2);
  if(j>-1)cmp.splice(j,1);else{cmp.push(id2);if(cmp.length>2)cmp.shift()}
  drawCmp();drawCars();
  if(cmp.length===2&&j===-1&&window.matchMedia('(max-width:979px)').matches)$('#gp-cmp').scrollIntoView({behavior:'smooth',block:'start'})}});
$('#gp-glist').addEventListener('click',function(e){
 var r=e.target.closest('[data-rm]'),t=e.target.closest('[data-tier]');
 if(r){var i=slotOf(r.dataset.rm);if(i>-1)st.slots.splice(i,1);save();all()}
 if(t){var k=slotOf(t.dataset.id);if(k>-1){st.slots[k].t=+t.dataset.tier;save();drawGarage()}}});
$('#gp-glist').addEventListener('input',function(e){
 var p=e.target.closest('[data-price]');if(!p)return;var i=slotOf(p.dataset.price);if(i<0)return;
 var n=num(p.value);st.slots[i].p=n;p.value=n?n.toLocaleString('en-US'):'';save();drawSum()});
$('#gp-cap').addEventListener('input',function(e){var n=num(e.target.value);st.cap=n;e.target.value=n?n.toLocaleString('en-US'):'';save();drawSum()});
$('#gp-slots').addEventListener('click',function(e){var b=e.target.closest('.gp-slot.on');if(!b)return;var d=$('#gp-gar');d.open=true;d.scrollIntoView({behavior:'smooth',block:'start'})});
$('#gp-q').addEventListener('input',function(e){q=e.target.value;drawCars()});
$('#gp-sort').addEventListener('change',function(e){sort=e.target.value;drawCars()});
$('#gp-cls').addEventListener('click',function(e){var b=e.target.closest('button[data-c]');if(!b)return;cls=b.dataset.c;drawPills();drawCars()});
$('#gp-tier').addEventListener('click',function(e){var b=e.target.closest('button[data-t]');if(!b)return;st.tier=+b.dataset.t;save();drawTier()});
$('#gp-cmp-b').addEventListener('click',function(e){if(e.target.closest('#gp-cmp-x')){cmp=[];drawCmp();drawCars()}});
var cc;$('#gp-clear').addEventListener('click',function(e){var b=e.target;
 if(!st.slots.length&&!st.cap){toast('Garage is already empty');return}
 if(b.dataset.arm){clearTimeout(cc);b.textContent='Clear';delete b.dataset.arm;st.slots=[];st.cap=null;$('#gp-cap').value='';save();all();toast('Garage cleared');return}
 b.dataset.arm='1';b.textContent='Tap to confirm';cc=setTimeout(function(){b.textContent='Clear';delete b.dataset.arm},3000)});

/* ---------- share ---------- */
function buildHash(){return '#g='+st.slots.map(function(s){return s.id+'.'+s.t+'.'+(s.p||0)}).join('~')+(st.cap?'&c='+st.cap:'')}
function copy(txt){
 if(navigator.clipboard&&navigator.clipboard.writeText)return navigator.clipboard.writeText(txt);
 return new Promise(function(ok,no){try{var t=document.createElement('textarea');t.value=txt;t.style.cssText='position:fixed;opacity:0';document.body.appendChild(t);t.select();document.execCommand('copy');t.remove();ok()}catch(x){no(x)}})}
$('#gp-share').addEventListener('click',function(){
 if(!st.slots.length){toast('Add a car first, then share');return}
 var url=location.origin+location.pathname+buildHash();
 copy(url).then(function(){toast('Build link copied \u00b7 '+st.slots.length+' cars')},function(){toast('Copy failed \u2014 long-press the address bar')})});
var shared=null;
function parseShared(){
 var m=/^#g=([^&]*)(?:&c=(\d+))?/.exec(location.hash);if(!m)return;
 var sl=m[1].split('~').map(function(x){var p=x.split('.');return byId[p[0]]?{id:p[0],t:Math.max(0,Math.min(2,p[1]|0)),p:num(p[2])||null}:null}).filter(Boolean).slice(0,MAX);
 if(!sl.length)return;shared={slots:sl,cap:num(m[2])};
 $('#gp-shared-t').textContent='Shared build: '+sl.length+' car'+(sl.length>1?'s':'')+' ('+sl.map(function(s){return byId[s.id].n}).slice(0,3).join(', ')+(sl.length>3?'\u2026':'')+')';$('#gp-shared').hidden=false}
$('#gp-shared-use').addEventListener('click',function(){st.slots=shared.slots;st.cap=shared.cap;$('#gp-cap').value=st.cap?st.cap.toLocaleString('en-US'):'';save();$('#gp-shared').hidden=true;history.replaceState(null,'',location.pathname);all();toast('Shared build loaded')});
$('#gp-shared-no').addEventListener('click',function(){$('#gp-shared').hidden=true;history.replaceState(null,'',location.pathname)});

/* ---------- init ---------- */
$('#gp-cap').value=st.cap?st.cap.toLocaleString('en-US'):'';
if(window.matchMedia('(min-width:980px)').matches)$('#gp-gar').open=true;
drawPills();drawTier();all();parseShared();window.addEventListener('hashchange',parseShared);
})();
