/* Gatorline Crew Card Maker. Everything runs in the browser; nothing is uploaded or sent anywhere. */
(function(){
'use strict';
var $=function(s,r){return (r||document).querySelector(s)};
var $$=function(s,r){return Array.prototype.slice.call((r||document).querySelectorAll(s))};
var CFG=JSON.parse($('#cc-cfg').textContent),BGS=CFG.bgs,CHARS=CFG.chars,STYLES=CFG.styles;
var KEY='gl-crew-card-2';
var SLOTS=['set','top','bottom','shoes','hat','accessory'];
var SLOT_LABEL={set:'Full set',top:'Top',bottom:'Bottom',shoes:'Shoes',hat:'Hat',accessory:'Accessory'};
var SLOT_SHORT={set:'SET',top:'TOP',bottom:'BOTTOM',shoes:'SHOES',hat:'HAT',accessory:'ACCESSORY'};
var F={disp:'"Big Shoulders Display","Arial Narrow",sans-serif',sans:'Manrope,system-ui,-apple-system,"Segoe UI",sans-serif',mono:'"IBM Plex Mono",ui-monospace,Menlo,monospace'};

/* ---------------- profanity filter (small local word list, stored ROT13 so the source stays readable) ---------------- */
var r13=function(s){return s.replace(/[a-z]/g,function(c){return String.fromCharCode((c.charCodeAt(0)-97+13)%26+97)})};
var STRONG='shpx fuvg phag ovgpu avtt avtn snttbg ergneq juber fyhg chffl nffubyr qvpxurnq zbgures wvmm oybjwbo cbea uvgyre gjng genaal'.split(' ').map(r13);
var WHOLE='nff nefr qvpx pbpx cevpx cvff gvg gvgf phz snt sntf qlxr xvxr fcvp fcvpx tbbx pbba cnxv arteb encr encrq encrf encvfg anmv anmvf xlf nany nahf ornare jrgonpx gneq jnax jnaxre puvax puvaxf avoon avoore'.split(' ').map(r13);
var OKWORDS=['shiitake','scunthorpe','retardant','mishit'];
function pat(w){ /* letters may repeat; a doubled letter must be doubled at least */
  var re='',i=0;while(i<w.length){var c=w[i],n=1;while(w[i+n]===c)n++;re+=c+'{'+n+',}';i+=n}return new RegExp(re)}
var STRONG_RE=STRONG.map(function(w){return pat(w)});
var WHOLE_RE=WHOLE.map(function(w){return new RegExp('^'+pat(w).source+'$')});
var LEET={'0':'o','1':'i','3':'e','4':'a','5':'s','7':'t','8':'b','@':'a','$':'s','!':'i','|':'i','+':'t'};
function tokens(s){
  s=String(s||'').normalize('NFKD').replace(/[\u0300-\u036f\u200b-\u200f\u2060\ufeff]/g,'').toLowerCase();
  s=s.replace(/[0134578@$!|+]/g,function(c){return LEET[c]});
  var t=s.split(/[^a-z]+/).filter(Boolean),out=[],run=[];
  t.forEach(function(x){ if(x.length===1){run.push(x)} else {if(run.length>=3)out.push(run.join(''));run=[];out.push(x)} });
  if(run.length>=3)out.push(run.join(''));
  return out}
function isBad(text){
  var t=tokens(text);
  for(var i=0;i<t.length;i++){
    var w=t[i],x=w;OKWORDS.forEach(function(o){x=x.split(o).join('')});
    if(STRONG_RE.some(function(re){return re.test(x)}))return true;
    if(WHOLE_RE.some(function(re){return re.test(w)}))return true}
  return false}
function clean(s,max){return String(s==null?'':s).replace(/[\u0000-\u001f\u007f\u200b-\u200f\u2060\ufeff]/g,'').replace(/\s+/g,' ').trim().slice(0,max)}
function safe(s,max){var c=clean(s,max);return c&&!isBad(c)?c:''}

/* ---------------- state ---------------- */
var state={style:'loading',fmt:'p',char:'Jason',photo:0,items:{},fitName:'',car:'',bg:'port-sunset',name:'',tag:'',motto:'',accent:STYLES.loading.acc};
var catalog=null,byId={},CARS=[],fitSnaps=[];
function save(){try{localStorage.setItem(KEY,JSON.stringify({style:state.style,fmt:state.fmt,char:state.char,photo:state.photo,car:state.car,bg:state.bg,name:state.name,tag:state.tag,motto:state.motto,accent:state.accent,fitName:state.fitName,items:state.items}))}catch(e){}}
function restore(){try{var s=JSON.parse(localStorage.getItem(KEY)||'null');if(!s||typeof s!=='object')return false;
  if(STYLES[s.style])state.style=s.style;
  if(s.fmt==='p'||s.fmt==='s')state.fmt=s.fmt;
  if(s.char==='Custom'||CHARS[s.char])state.char=s.char;
  if(typeof s.photo==='number'&&s.photo>=0&&s.photo<3)state.photo=s.photo|0;
  if(typeof s.car==='string')state.car=s.car.slice(0,80);
  if(BGS.some(function(b){return b.id===s.bg}))state.bg=s.bg;
  ['name','tag','motto','fitName'].forEach(function(k){if(typeof s[k]==='string')state[k]=clean(s[k],k==='motto'?60:k==='name'?24:k==='tag'?16:30)});
  if(/^#[0-9a-f]{6}$/i.test(s.accent||''))state.accent=s.accent;
  if(s.items&&typeof s.items==='object')SLOTS.forEach(function(k){var x=s.items[k];if(x&&typeof x==='object'){var n=safe(x.name,60);if(n)state.items[k]={id:String(x.id||'').slice(0,120),name:n,store:safe(x.store,40)}}});
  return true}catch(e){return false}}

/* ---------------- cars ---------------- */
function buildCars(){
  var seen={},list=[];
  var HQc=(window.HQ&&window.HQ.cars)||[];
  HQc.forEach(function(c){var n=c.b+' '+c.n;seen[n.toLowerCase()]=1;list.push({name:c.n,brand:c.b,sub:c.b+' · '+c.c,cls:c.c,full:n})});
  var V=(window.GTA_DATA&&window.GTA_DATA.vehicles)||[];
  V.forEach(function(v){var k=v.name.toLowerCase();if(seen[k])return;seen[k]=1;list.push({name:v.name,brand:v.make,sub:v.make,cls:'Other vehicles',full:v.name})});
  CARS=list;
  var sel=$('#cc-car'),groups={};
  list.forEach(function(c,i){(groups[c.cls]=groups[c.cls]||[]).push([c,i])});
  Object.keys(groups).sort(function(a,b){return a==='Other vehicles'?1:b==='Other vehicles'?-1:a.localeCompare(b)}).forEach(function(g){
    var og=document.createElement('optgroup');og.label=g==='Other vehicles'?'Vehicles from the database':g;
    groups[g].sort(function(a,b){return a[0].full.localeCompare(b[0].full)}).forEach(function(p){var o=document.createElement('option');o.value=p[0].full;o.textContent=p[0].full;og.appendChild(o)});
    sel.appendChild(og)});
}
function carObj(){for(var i=0;i<CARS.length;i++)if(CARS[i].full===state.car)return CARS[i];return null}

/* ---------------- outfit ---------------- */
function addItem(it){state.items[it.type]={id:it.id,name:it.name,store:it.store}}
function fromSnapshot(snap){
  state.items={};
  (snap.items||[]).forEach(function(x){
    if(!x||typeof x!=='object')return;
    var it=byId[x.id];
    if(it){addItem(it);return}
    var nm=safe(x.name,60);if(!nm)return;
    state.items.accessory=state.items.accessory||{id:String(x.id||''),name:nm,store:safe(x.store,40)}});
  var fn=safe(snap.name,30);state.fitName=fn;$('#cc-fitname').value=fn;
  if(snap.character==='Jason'||snap.character==='Lucia'){setChar(snap.character)}
}
function readLib(){var a=[];try{a=JSON.parse(localStorage.getItem('gl-saved-fits')||'[]')}catch(e){}if(!Array.isArray(a))a=[];
  var cur=null;try{cur=JSON.parse(localStorage.getItem('gl-saved-fit')||'null')}catch(e){}
  var out=[];if(cur&&typeof cur==='object'&&Array.isArray(cur.items)&&cur.items.length)out.push({label:'Latest saved fit: '+clean(cur.name||'My fit',30),snap:cur});
  a.forEach(function(f){if(f&&Array.isArray(f.items)&&f.items.length)out.push({label:clean(f.name||'My fit',30)+' ('+f.items.length+' item'+(f.items.length>1?'s':'')+')',snap:f})});
  return out}
function fillFitSelect(hashSnap){
  var sel=$('#cc-fitsrc');sel.innerHTML='<option value="none">No outfit</option>';
  fitSnaps=[];
  if(hashSnap)fitSnaps.push({label:'From the link you opened: '+clean(hashSnap.name||'My fit',30),snap:hashSnap});
  readLib().forEach(function(x){fitSnaps.push(x)});
  fitSnaps.forEach(function(f,i){var o=document.createElement('option');o.value=String(i);o.textContent=f.label;sel.appendChild(o)});
  if(!fitSnaps.length){var o=document.createElement('option');o.value='none';o.disabled=true;o.textContent='No saved fits on this device yet';sel.appendChild(o)}
}
function parseHash(){
  var h=location.hash||'';if(h.indexOf('#fit=')!==0)return null;
  var p=new URLSearchParams(h.slice(1));
  var ids=(p.get('fit')||'').split(',').filter(Boolean).slice(0,12);
  return {name:p.get('n')||'My fit',character:p.get('c')||'',items:ids.map(function(id){return {id:id.slice(0,120)}})}}
function renderChips(){
  var ul=$('#cc-chips'),n=0;ul.innerHTML='';
  SLOTS.forEach(function(s){var x=state.items[s];if(!x)return;n++;
    var li=document.createElement('li');
    li.innerHTML='<b></b><span></span><button type="button" aria-label="Remove">×</button>';
    li.children[0].textContent=SLOT_LABEL[s];li.children[1].textContent=x.name;li.children[1].title=x.name;
    li.children[2].setAttribute('aria-label','Remove '+x.name);li.children[2].setAttribute('data-rm',s);ul.appendChild(li)});
  $('#cc-emp').hidden=n>0}
function searchItems(){
  var q=$('#cc-q').value.trim().toLowerCase(),ul=$('#cc-res');ul.innerHTML='';
  if(q.length<2||!catalog)return;
  var ch=state.char,terms=q.split(/\s+/),out=[];
  for(var i=0;i<catalog.length&&out.length<8;i++){var it=catalog[i];
    if(ch!=='Custom'&&it.char!==ch&&it.char!=='Not listed')continue;
    var hay=(it.name+' '+it.store+' '+it.tag+' '+it.type).toLowerCase();
    if(terms.every(function(t){return hay.indexOf(t)>-1}))out.push(it)}
  if(!out.length){ul.innerHTML='<li class="cc-emp">No match'+(ch!=='Custom'?' for '+ch+' (items listed for the other character are hidden)':'')+'.</li>';return}
  out.forEach(function(it){var li=document.createElement('li'),b=document.createElement('button');b.type='button';b.setAttribute('data-add',it.id);
    b.innerHTML='<span></span><small></small>';b.children[0].textContent=it.name;b.children[1].textContent=SLOT_LABEL[it.type]+' · '+it.store;li.appendChild(b);ul.appendChild(li)})}

/* ---------------- builder pickers ---------------- */
function bgObj(){return BGS.filter(function(b){return b.id===state.bg})[0]||BGS[0]}
function charPhotos(){return state.char==='Custom'?[]:CHARS[state.char].photos}
function charPhoto(){var a=charPhotos();return a.length?a[Math.min(state.photo,a.length-1)]:null}
function renderBgs(){
  var box=$('#cc-bgs');box.innerHTML='';
  BGS.forEach(function(b){var l=document.createElement('label');
    l.innerHTML='<input type="radio" name="cc-bg"><span><i></i></span>';
    var i=l.firstChild;i.value=b.id;i.checked=b.id===state.bg;i.setAttribute('aria-label',b.label);
    var s=l.querySelector('i');if(b.file){s.style.backgroundImage='url('+b.thumb+')'}else{s.className='gen gen-'+b.gen}
    l.title=b.label;box.appendChild(l)});
  updateBgName()}
function updateBgName(){var b=bgObj();$('#cc-bgname').textContent='Background: '+b.label+(b.file?' (© Rockstar Games)':' (generated by Gatorline)')}
function renderPhotos(){
  var box=$('#cc-photos'),a=charPhotos();box.innerHTML='';box.hidden=!a.length;
  a.forEach(function(p,i){var l=document.createElement('label');
    l.innerHTML='<input type="radio" name="cc-photo"><span><i></i><b></b></span>';
    var inp=l.firstChild;inp.value=String(i);inp.checked=i===Math.min(state.photo,a.length-1);inp.setAttribute('aria-label',p.label);
    l.querySelector('i').style.backgroundImage='url('+p.thumb+')';l.querySelector('b').textContent=p.label;box.appendChild(l)});
  $('#cc-photo-note').hidden=!a.length}
/* ---------------- canvas helpers ---------------- */
var cv=$('#cc-cv'),ctx=cv.getContext('2d'),imgCache={},imgP={},W=1080,H=1350;
function loadImg(src){if(imgP[src])return imgP[src];
  return imgP[src]=new Promise(function(res){var im=new Image();im.onload=function(){imgCache[src]=im;res(im)};im.onerror=function(){res(null)};im.src=src})}
function hexA(h,a){var n=parseInt(h.slice(1),16);return 'rgba('+(n>>16&255)+','+(n>>8&255)+','+(n&255)+','+a+')'}
function rr(x,y,w,h,r){ctx.beginPath();ctx.moveTo(x+r,y);ctx.arcTo(x+w,y,x+w,y+h,r);ctx.arcTo(x+w,y+h,x,y+h,r);ctx.arcTo(x,y+h,x,y,r);ctx.arcTo(x,y,x+w,y,r);ctx.closePath()}
function cover(im,x,y,w,h,fx,fy){var s=Math.max(w/im.width,h/im.height),dw=im.width*s,dh=im.height*s;
  ctx.drawImage(im,x-(dw-w)*(fx==null?.5:fx),y-(dh-h)*(fy==null?.5:fy),dw,dh)}
function tracked(t,x,y,sp,align){var w=0,i;for(i=0;i<t.length;i++)w+=ctx.measureText(t[i]).width+sp;w-=sp;
  var cx=align==='right'?x-w:align==='center'?x-w/2:x;var al=ctx.textAlign;ctx.textAlign='left';
  for(i=0;i<t.length;i++){ctx.fillText(t[i],cx,y);cx+=ctx.measureText(t[i]).width+sp}ctx.textAlign=al;return w}
function trackedW(t,sp){var w=0;for(var i=0;i<t.length;i++)w+=ctx.measureText(t[i]).width+sp;return w-sp}
function ell(t,maxW){if(ctx.measureText(t).width<=maxW)return t;while(t.length>1&&ctx.measureText(t+'…').width>maxW)t=t.slice(0,-1);return t.trim()+'…'}
function wrap(t,maxW,maxLines){
  var words=t.split(' '),lines=[],cur='';
  words.forEach(function(w){
    while(ctx.measureText(w).width>maxW){var k=w.length;while(k>1&&ctx.measureText(w.slice(0,k)).width>maxW)k--;
      if(cur){lines.push(cur);cur=''}lines.push(w.slice(0,k));w=w.slice(k)}
    var tr=cur?cur+' '+w:w;if(ctx.measureText(tr).width<=maxW)cur=tr;else{lines.push(cur);cur=w}});
  if(cur)lines.push(cur);
  var over=lines.length>maxLines;if(over){lines=lines.slice(0,maxLines)}return {lines:lines,over:over}}
function fitBlock(t,fam,wt,max,min,maxW,maxLines,lh,maxH,upper){
  if(upper)t=t.toUpperCase();
  var words=t.split(/\s+/);
  for(var pass=0;pass<2;pass++)for(var s=max;s>=min;s-=2){ctx.font=wt+' '+s+'px '+fam;
    if(pass===0&&words.some(function(w){return ctx.measureText(w).width>maxW}))continue;
    var r=wrap(t,maxW,maxLines+1);
    if(r.lines.length<=maxLines&&r.lines.length*s*lh<=maxH)return {size:s,lines:r.lines}}
  ctx.font=wt+' '+min+'px '+fam;var r2=wrap(t,maxW,maxLines);
  if(r2.over&&r2.lines.length){var L=r2.lines[r2.lines.length-1];r2.lines[r2.lines.length-1]=ell(L+'…x',maxW).replace(/x$/,'')}
  return {size:min,lines:r2.lines}}
var noiseC=null;
function grain(a){if(!noiseC){noiseC=document.createElement('canvas');noiseC.width=noiseC.height=256;var x=noiseC.getContext('2d'),d=x.createImageData(256,256),s=1234567;
    for(var i=0;i<d.data.length;i+=4){s=(s*1664525+1013904223)>>>0;var v=s>>>24;d.data[i]=d.data[i+1]=d.data[i+2]=v;d.data[i+3]=255}x.putImageData(d,0,0)}
  ctx.save();ctx.globalCompositeOperation='overlay';ctx.globalAlpha=a;ctx.fillStyle=ctx.createPattern(noiseC,'repeat');ctx.fillRect(0,0,W,H);ctx.restore()}
function vignette(cx,cy,r0,r1,a){var g=ctx.createRadialGradient(cx,cy,r0,cx,cy,r1);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(1,'rgba(0,0,0,'+a+')');ctx.fillStyle=g;ctx.fillRect(0,0,W,H)}
var blurC=null;
function drawScene(st){
  var b=bgObj(),sq=state.fmt==='s';
  ctx.fillStyle='#09090b';ctx.fillRect(0,0,W,H);
  var im=b.file&&imgCache[b.file];
  if(im){
    if(st.blur){var k=st.blur,sw=Math.max(16,Math.round(W/k)),sh=Math.max(16,Math.round(H/k));
      if(!blurC)blurC=document.createElement('canvas');blurC.width=sw;blurC.height=sh;var bx=blurC.getContext('2d');bx.imageSmoothingQuality='high';
      var s=Math.max(sw/im.width,sh/im.height),dw=im.width*s,dh=im.height*s,fx=b.fx==null?.5:b.fx;bx.drawImage(im,-(dw-sw)*fx,-(dh-sh)*.5,dw,dh);
      ctx.imageSmoothingQuality='high';ctx.drawImage(blurC,0,0,W,H)}
    else cover(im,0,0,W,H,b.fx==null?.5:b.fx,.5);
    ctx.fillStyle='rgba(6,7,9,'+st.dim+')';ctx.fillRect(0,0,W,H)}
  else{var g;
    if(b.gen==='midnight'){g=ctx.createLinearGradient(0,0,0,H);g.addColorStop(0,'#111b2e');g.addColorStop(1,'#05070c');ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
      g=ctx.createRadialGradient(W*.8,H*.08,10,W*.8,H*.08,W*.9);g.addColorStop(0,'rgba(90,130,200,.20)');g.addColorStop(1,'rgba(90,130,200,0)');ctx.fillStyle=g;ctx.fillRect(0,0,W,H)}
    else if(b.gen==='dusk'){g=ctx.createLinearGradient(0,0,0,H);g.addColorStop(0,'#1a1722');g.addColorStop(1,'#2a1b1c');ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
      g=ctx.createRadialGradient(W*.5,H*1.02,10,W*.5,H*1.02,W*.95);g.addColorStop(0,'rgba(255,140,90,.24)');g.addColorStop(1,'rgba(255,140,90,0)');ctx.fillStyle=g;ctx.fillRect(0,0,W,H)}
    else{g=ctx.createLinearGradient(0,0,0,H);g.addColorStop(0,'#141416');g.addColorStop(1,'#08080a');ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
      g=ctx.createRadialGradient(W*.5,H*.18,10,W*.5,H*.18,W*.8);g.addColorStop(0,'rgba(255,255,255,.08)');g.addColorStop(1,'rgba(255,255,255,0)');ctx.fillStyle=g;ctx.fillRect(0,0,W,H)}}
}
/* character panel: path() builds the clip; box is the bounding rect */
function silhouette(box,acc){
  var g=ctx.createLinearGradient(box.x,box.y,box.x+box.w,box.y+box.h);g.addColorStop(0,'#26282e');g.addColorStop(1,'#0d0d10');ctx.fillStyle=g;ctx.fillRect(box.x,box.y,box.w,box.h);
  var rg=ctx.createRadialGradient(box.x+box.w*.5,box.y+box.h*.35,10,box.x+box.w*.5,box.y+box.h*.35,box.w*.8);rg.addColorStop(0,hexA(acc,.20));rg.addColorStop(1,hexA(acc,0));ctx.fillStyle=rg;ctx.fillRect(box.x,box.y,box.w,box.h);
  var cx=box.x+box.w/2,s=box.w/480,by=box.y+box.h;ctx.fillStyle='rgba(6,6,8,.62)';ctx.beginPath();ctx.arc(cx,box.y+box.h*.36,84*s,0,7);ctx.fill();
  ctx.beginPath();ctx.moveTo(cx-200*s,by);ctx.bezierCurveTo(cx-200*s,box.y+box.h*.67,cx-120*s,box.y+box.h*.58,cx,box.y+box.h*.58);ctx.bezierCurveTo(cx+120*s,box.y+box.h*.58,cx+200*s,box.y+box.h*.67,cx+200*s,by);ctx.closePath();ctx.fill()}
function gradePhoto(box,kind,im){
  if(im){ctx.save();ctx.globalCompositeOperation='soft-light';ctx.globalAlpha=.30;cover(im,box.x,box.y,box.w,box.h,.5,.2);ctx.restore()}
  ctx.save();var g;
  if(kind==='warm'){ctx.globalCompositeOperation='soft-light';g=ctx.createLinearGradient(0,box.y,0,box.y+box.h);g.addColorStop(0,'rgba(255,170,110,.22)');g.addColorStop(1,'rgba(190,80,110,.18)');ctx.fillStyle=g;ctx.fillRect(box.x,box.y,box.w,box.h)}
  else if(kind==='cool'){ctx.globalCompositeOperation='soft-light';g=ctx.createLinearGradient(box.x,box.y,box.x+box.w,box.y+box.h);g.addColorStop(0,'rgba(40,190,185,.22)');g.addColorStop(1,'rgba(200,70,125,.16)');ctx.fillStyle=g;ctx.fillRect(box.x,box.y,box.w,box.h)}
  else if(kind==='gold'){ctx.globalCompositeOperation='saturation';ctx.fillStyle='rgba(128,128,128,.38)';ctx.fillRect(box.x,box.y,box.w,box.h);
    ctx.globalCompositeOperation='soft-light';ctx.fillStyle='rgba(214,170,100,.16)';ctx.fillRect(box.x,box.y,box.w,box.h)}
  ctx.restore();
  g=ctx.createRadialGradient(box.x+box.w/2,box.y+box.h*.45,Math.min(box.w,box.h)*.35,box.x+box.w/2,box.y+box.h*.45,Math.max(box.w,box.h)*.8);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(1,'rgba(0,0,0,.40)');ctx.fillStyle=g;ctx.fillRect(box.x,box.y,box.w,box.h)}
function placePhoto(path,box,kind,acc,fy){
  var p=charPhoto(),im=p&&imgCache[p.file];
  ctx.save();path();ctx.clip();
  if(im)cover(im,box.x,box.y,box.w,box.h,.5,fy==null?.2:fy);else silhouette(box,acc);
  gradePhoto(box,kind,im);ctx.restore()}
function fadeBottom(box,from,a,color){var g=ctx.createLinearGradient(0,box.y+box.h*from,0,box.y+box.h);g.addColorStop(0,'rgba('+color+',0)');g.addColorStop(1,'rgba('+color+','+a+')');ctx.fillStyle=g;ctx.fillRect(box.x,box.y,box.w,box.h)}
function charLabel(){return state.char==='Custom'?'Custom crew member':CHARS[state.char].full}
function chipList(){
  var out=[],car=carObj();
  if(car)out.push({k:'RIDE',v:car.full,hi:true});
  SLOTS.forEach(function(s){var x=state.items[s];if(x)out.push({k:SLOT_SHORT[s],v:safe(x.name,60)||'Item'})});
  return out}
/* flowing spec chips; returns the bottom y used */
function drawChips(list,x,y,maxW,maxH,o){
  o=o||{};if(!list.length)return y;
  var acc=o.acc,sizes=o.sizes||[22,20,18],pill=o.pill!==false,rows,size,rh,gap=10,i,k;
  for(k=0;k<sizes.length;k++){size=sizes[k];rh=size+24;rows=[[]];var cx=0;
    list.forEach(function(c){ctx.font='500 '+Math.round(size*.62)+'px '+F.mono;var lw=trackedW(c.k,2);ctx.font='600 '+size+'px '+F.sans;
      var vw=Math.min(ctx.measureText(c.v).width,maxW-lw-56),w=lw+vw+44;c._w=w;c._vw=vw;
      if(cx+w>maxW&&rows[rows.length-1].length){rows.push([]);cx=0}rows[rows.length-1].push(c);cx+=w+gap});
    if(rows.length*rh+(rows.length-1)*gap<=maxH)break}
  var yy=y;
  rows.forEach(function(row,ri){if(ri>0&&yy+rh>y+maxH+2)return;var tw=row.reduce(function(a,c){return a+c._w+gap},-gap),cx=o.align==='center'?x+(maxW-tw)/2:x;
    row.forEach(function(c){
      rr(cx,yy,c._w,rh,pill?rh/2:8);ctx.fillStyle=o.fill||'rgba(10,11,14,.62)';ctx.fill();ctx.lineWidth=c.hi?2:1.2;ctx.strokeStyle=c.hi?acc:(o.stroke||'rgba(255,255,255,.22)');ctx.stroke();
      ctx.textBaseline='alphabetic';ctx.font='500 '+Math.round(size*.62)+'px '+F.mono;ctx.fillStyle=acc;var lw=tracked(c.k,cx+20,yy+rh/2+size*.2,2,'left');
      ctx.font='600 '+size+'px '+F.sans;ctx.fillStyle='#fff';ctx.fillText(ell(c.v,c._vw),cx+20+lw+12,yy+rh/2+size*.34);cx+=c._w+gap});
    yy+=rh+gap});
  return yy-gap}
function mark(x,y,align,acc,size){
  ctx.font='800 '+(size||34)+'px '+F.disp;ctx.fillStyle='#fff';var w=tracked('GATORLINE',x,y,5,align);
  var sx=align==='right'?x-w-14:x+w+12;ctx.fillStyle=acc;ctx.fillRect(sx,y-6,7,7)}
function footer(y,align,acc,x0,x1){
  x0=x0==null?64:x0;x1=x1==null?W-64:x1;
  ctx.textBaseline='alphabetic';ctx.font='700 28px '+F.disp;var wmw=trackedW('gatorlinehq.com',2);
  ctx.fillStyle='rgba(255,255,255,.88)';
  if(align==='center'){tracked('gatorlinehq.com',(x0+x1)/2,y+34,2,'center');ctx.font='500 16px '+F.sans;ctx.fillStyle='rgba(255,255,255,.6)';
    var t='Fan-made, not affiliated with Rockstar Games.'+(legalImg()?' Images © Rockstar Games.':'');ctx.textAlign='center';ctx.fillText(ell(t,x1-x0),(x0+x1)/2,y);ctx.textAlign='left';return}
  tracked('gatorlinehq.com',x1,y,2,'right');
  ctx.font='500 17px '+F.sans;ctx.fillStyle='rgba(255,255,255,.62)';
  var legal='Fan-made, not affiliated with Rockstar Games.'+(legalImg()?' Images © Rockstar Games.':''),maxW=x1-x0-wmw-28;
  if(ctx.measureText(legal).width<=maxW)ctx.fillText(legal,x0,y);
  else{ctx.fillText('Fan-made, not affiliated with Rockstar Games.',x0,y-11);if(legalImg())ctx.fillText('Images © Rockstar Games.',x0,y+12)}}
function legalImg(){return state.char!=='Custom'||!!bgObj().file}
function textBlock(lines,x,y,size,lh,align,color,shadow){
  ctx.fillStyle=color||'#fff';ctx.textAlign=align||'left';
  if(shadow){ctx.shadowColor='rgba(0,0,0,.55)';ctx.shadowBlur=shadow;ctx.shadowOffsetY=4}
  lines.forEach(function(l,i){ctx.fillText(l,x,y+i*size*lh)});ctx.shadowColor='transparent';ctx.shadowBlur=0;ctx.shadowOffsetY=0;ctx.textAlign='left'}
/* ---------------- styles ---------------- */
var ST={loading:{blur:0,dim:.58},sunset:{blur:6,dim:.50},neon:{blur:0,dim:.66},gold:{blur:5,dim:.82}};
function mottoLines(v,maxW,size,maxLines,weight){
  if(!v.motto)return {lines:[],size:size};
  for(var s=size;s>=Math.max(18,size-8);s-=2){ctx.font=(weight||500)+' '+s+'px '+F.sans;var r=wrap('\u201C'+v.motto+'\u201D',maxW,maxLines+1);if(r.lines.length<=maxLines)return {lines:r.lines,size:s}}
  ctx.font=(weight||500)+' '+(size-8)+'px '+F.sans;return {lines:wrap('\u201C'+v.motto+'\u201D',maxW,maxLines).lines,size:size-8}}
function nameBlock(v,maxW,maxLines,max,min,lh,maxH){
  var t=v.name||'YOUR CREW NAME';var b=fitBlock(t,F.disp,'800',max,min,maxW,maxLines,lh,maxH,true);b.dim=!v.name;return b}
function psnLine(v,x,y,acc,align,size){
  if(!v.tag)return;ctx.font='500 '+((size||17))+'px '+F.mono;var lab='PSN',lw=trackedW(lab,3);
  ctx.font='700 '+((size||17)+8)+'px '+F.sans;var tw=ctx.measureText(v.tag).width,total=lw+14+tw,sx=align==='center'?x-total/2:x;
  ctx.font='500 '+((size||17))+'px '+F.mono;ctx.fillStyle=acc;tracked(lab,sx,y,3,'left');
  ctx.font='700 '+((size||17)+8)+'px '+F.sans;ctx.fillStyle='#fff';ctx.fillText(v.tag,sx+lw+14,y+1)}

function styleLoading(v,sq){
  var acc=state.accent;drawScene(ST.loading);
  var box=sq?{x:370,y:0,w:710,h:760}:{x:300,y:0,w:780,h:990},cut=sq?64:84;
  var path=function(){ctx.beginPath();ctx.moveTo(box.x+cut,0);ctx.lineTo(box.x+box.w,0);ctx.lineTo(box.x+box.w,box.y+box.h);ctx.lineTo(box.x,box.y+box.h);ctx.closePath()};
  ctx.save();ctx.shadowColor='rgba(0,0,0,.6)';ctx.shadowBlur=50;ctx.fillStyle='#000';path();ctx.fill();ctx.restore();
  placePhoto(path,box,'neutral',acc,.12);
  ctx.save();path();ctx.clip();fadeBottom(box,.5,.97,'7,8,10');
  var sg=ctx.createLinearGradient(box.x,0,box.x+box.w,0);sg.addColorStop(0,'rgba(7,8,10,.55)');sg.addColorStop(.35,'rgba(7,8,10,0)');ctx.fillStyle=sg;ctx.fillRect(box.x,0,box.w,box.h);ctx.restore();
  var bandTop=box.h-140,g=ctx.createLinearGradient(0,bandTop,0,box.h+30);g.addColorStop(0,'rgba(7,8,10,0)');g.addColorStop(1,'rgba(7,8,10,.93)');ctx.fillStyle=g;ctx.fillRect(0,bandTop,W,box.h+30-bandTop);
  ctx.fillStyle='rgba(7,8,10,.93)';ctx.fillRect(0,box.h+30,W,H);
  ctx.strokeStyle=hexA(acc,.75);ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(box.x+cut-26,0);ctx.lineTo(box.x-26,box.h);ctx.stroke();
  mark(64,92,'left',acc);ctx.font='500 15px '+F.mono;ctx.fillStyle='rgba(255,255,255,.62)';tracked('CREW CARD',64,122,5,'left');
  ctx.save();ctx.shadowColor='rgba(0,0,0,.85)';ctx.shadowBlur=10;ctx.font='500 16px '+F.mono;ctx.fillStyle='rgba(255,255,255,.92)';tracked(charLabel().toUpperCase(),W-64,92,5,'right');ctx.restore();
  var nameBase=box.h+(sq?30:46),nb=nameBlock(v,W-128,2,sq?136:178,sq?72:92,.9,sq?280:400);
  ctx.font='800 '+nb.size+'px '+F.disp;textBlock(nb.lines,64,nameBase-(nb.lines.length-1)*nb.size*.9,nb.size,.9,'left',nb.dim?'rgba(255,255,255,.4)':'#fff',34);
  var y=nameBase+(sq?26:34);ctx.fillStyle=acc;ctx.fillRect(64,y,84,3);
  if(v.tag)psnLine(v,168,y+8,acc,'left',16);
  y+=sq?34:42;var mm=mottoLines(v,W-128,sq?26:30,sq?1:2);
  if(mm.lines.length){ctx.font='500 '+mm.size+'px '+F.sans;textBlock(mm.lines,64,y+mm.size,mm.size,1.3,'left','rgba(255,255,255,.9)');y+=mm.lines.length*mm.size*1.3+6}
  var fy=sq?1040:1306,cy=y+(sq?14:18);
  drawChips(chipList(),64,cy,W-128,fy-34-cy,{acc:acc});
  footer(fy,'left',acc)}

function styleSunset(v,sq){
  var acc=state.accent;drawScene(ST.sunset);
  ctx.save();ctx.globalCompositeOperation='soft-light';var wg=ctx.createLinearGradient(0,0,0,H);wg.addColorStop(0,'rgba(255,150,100,.30)');wg.addColorStop(1,'rgba(150,50,100,.30)');ctx.fillStyle=wg;ctx.fillRect(0,0,W,H);ctx.restore();
  vignette(W/2,H*.45,H*.3,H*.85,.5);
  ctx.strokeStyle=hexA(acc,.6);ctx.lineWidth=1.5;ctx.strokeRect(34,34,W-68,H-68);ctx.strokeStyle='rgba(255,255,255,.14)';ctx.lineWidth=1;ctx.strokeRect(46,46,W-92,H-92);
  var box,path,y;
  if(!sq){
    ctx.font='700 30px '+F.disp;ctx.fillStyle='#fff';var tw=trackedW('GATORLINE',8);tracked('GATORLINE',W/2,104,8,'center');ctx.fillStyle=hexA(acc,.7);ctx.fillRect(90,98,W/2-tw/2-90-26,1.5);ctx.fillRect(W/2+tw/2+26,98,W/2-tw/2-90-26,1.5);
    box={x:200,y:136,w:680,h:850};path=function(){ctx.beginPath();ctx.rect(box.x,box.y,box.w,box.h)};
    ctx.save();ctx.shadowColor='rgba(0,0,0,.65)';ctx.shadowBlur=60;ctx.shadowOffsetY=20;ctx.fillStyle='#000';path();ctx.fill();ctx.restore();
    placePhoto(path,box,'warm',acc,.15);ctx.save();path();ctx.clip();fadeBottom(box,.62,.9,'10,6,10');ctx.restore();
    ctx.strokeStyle=hexA(acc,.75);ctx.lineWidth=1.5;ctx.strokeRect(box.x-14,box.y-14,box.w+28,box.h+28);
    ctx.font='500 15px '+F.mono;ctx.fillStyle='rgba(255,255,255,.78)';tracked(charLabel().toUpperCase(),W/2,box.y+box.h-66,6,'center');
    var nb=nameBlock(v,900,2,150,84,.92,230),base=box.y+box.h+68;ctx.font='800 '+nb.size+'px '+F.disp;
    textBlock(nb.lines,W/2,base-(nb.lines.length-1)*nb.size*.92,nb.size,.92,'center',nb.dim?'rgba(255,255,255,.4)':'#fff',34);
    y=base+22;var mm=mottoLines(v,860,28,2);
    if(mm.lines.length){ctx.font='500 '+mm.size+'px '+F.sans;textBlock(mm.lines,W/2,y+mm.size*.9,mm.size,1.28,'center','rgba(255,255,255,.9)');y+=mm.lines.length*mm.size*1.28+10}
    if(v.tag){psnLine(v,W/2,y+16,acc,'center',16);y+=34}
    drawChips(chipList(),90,y+8,W-180,1268-y-8,{acc:acc,align:'center'});
    footer(1300,'center',acc,90,W-90)
  }else{
    box={x:72,y:88,w:520,h:650};path=function(){ctx.beginPath();ctx.rect(box.x,box.y,box.w,box.h)};
    ctx.save();ctx.shadowColor='rgba(0,0,0,.65)';ctx.shadowBlur=50;ctx.shadowOffsetY=16;ctx.fillStyle='#000';path();ctx.fill();ctx.restore();
    placePhoto(path,box,'warm',acc,.15);ctx.save();path();ctx.clip();fadeBottom(box,.78,.85,'10,6,10');ctx.restore();
    ctx.strokeStyle=hexA(acc,.75);ctx.lineWidth=1.5;ctx.strokeRect(box.x-12,box.y-12,box.w+24,box.h+24);
    ctx.font='500 14px '+F.mono;ctx.fillStyle='rgba(255,255,255,.78)';tracked(charLabel().toUpperCase(),box.x+22,box.y+box.h-24,5,'left');
    var cx=640,cw=370;mark(cx,112,'left',acc,30);
    var nb2=nameBlock(v,cw,3,120,56,.92,300);ctx.font='800 '+nb2.size+'px '+F.disp;
    textBlock(nb2.lines,cx,168+nb2.size*.82,nb2.size,.92,'left',nb2.dim?'rgba(255,255,255,.4)':'#fff',30);
    y=168+nb2.lines.length*nb2.size*.92+14;ctx.fillStyle=acc;ctx.fillRect(cx,y,80,3);y+=36;
    if(v.tag){psnLine(v,cx,y,acc,'left',15);y+=34}
    var m2=mottoLines(v,cw,24,4);if(m2.lines.length){ctx.font='500 '+m2.size+'px '+F.sans;textBlock(m2.lines,cx,y+m2.size*.9,m2.size,1.3,'left','rgba(255,255,255,.9)')}
    drawChips(chipList(),72,772,W-144,1000-772-8,{acc:acc});
    footer(1024,'left',acc,72,W-72)}
  }

function styleNeon(v,sq){
  var acc=state.accent,sec='#e0508f';drawScene(ST.neon);
  ctx.save();ctx.globalCompositeOperation='soft-light';var wg=ctx.createLinearGradient(0,0,W,H);wg.addColorStop(0,'rgba(40,200,190,.30)');wg.addColorStop(1,'rgba(200,70,130,.26)');ctx.fillStyle=wg;ctx.fillRect(0,0,W,H);ctx.restore();
  vignette(W/2,H*.45,H*.3,H*.9,.55);
  var box=sq?{x:600,y:100,w:416,h:520}:{x:470,y:116,w:546,h:858},path=function(){ctx.beginPath();ctx.rect(box.x,box.y,box.w,box.h)};
  ctx.strokeStyle=hexA(sec,.85);ctx.lineWidth=2;ctx.strokeRect(box.x-16,box.y+16,box.w,box.h);
  ctx.save();ctx.shadowColor='rgba(0,0,0,.6)';ctx.shadowBlur=40;ctx.fillStyle='#000';path();ctx.fill();ctx.restore();
  placePhoto(path,box,'cool',acc,.15);ctx.save();path();ctx.clip();fadeBottom(box,.78,.85,'4,6,10');ctx.restore();
  ctx.strokeStyle=hexA(acc,.9);ctx.lineWidth=2;ctx.strokeRect(box.x,box.y,box.w,box.h);
  ctx.font='500 15px '+F.mono;ctx.fillStyle='rgba(255,255,255,.85)';tracked(charLabel().toUpperCase(),box.x+24,box.y+box.h-26,5,'left');
  mark(64,sq?64:78,'left',acc,sq?28:30);ctx.font='500 15px '+F.mono;ctx.fillStyle='rgba(255,255,255,.6)';tracked('CREW CARD',W-64,sq?64:78,5,'right');
  var cx=64,cw=(sq?500:384),top=box.y+8;
  ctx.font='500 17px '+F.mono;ctx.fillStyle=acc;tracked('THE CREW',cx,top+14,6,'left');
  var nb=nameBlock(v,cw,sq?3:4,sq?124:150,sq?56:60,.9,sq?250:470);ctx.font='800 '+nb.size+'px '+F.disp;
  textBlock(nb.lines,cx,top+30+nb.size*.84,nb.size,.9,'left',nb.dim?'rgba(255,255,255,.4)':'#fff',26);
  var y=top+30+nb.lines.length*nb.size*.9+14;ctx.fillStyle=acc;ctx.fillRect(cx,y,96,3);ctx.fillStyle=sec;ctx.fillRect(cx+96,y,24,3);y+=40;
  if(v.tag){psnLine(v,cx,y,acc,'left',sq?15:16);y+=30}
  var mm=mottoLines(v,cw,sq?26:28,sq?3:5);
  if(mm.lines.length){var mh=mm.lines.length*mm.size*1.3,by=Math.max(y+14,box.y+box.h-mh-4);ctx.fillStyle=hexA(sec,.9);ctx.fillRect(cx,by+2,4,mh-8);ctx.font='500 '+mm.size+'px '+F.sans;textBlock(mm.lines,cx+20,by+mm.size,mm.size,1.3,'left','rgba(255,255,255,.92)')}
  var py=sq?664:1006,ph=sq?316:250;
  rr(64,py,W-128,ph,20);ctx.fillStyle='rgba(7,10,14,.66)';ctx.fill();ctx.lineWidth=1.2;ctx.strokeStyle='rgba(255,255,255,.16)';ctx.stroke();
  ctx.font='500 15px '+F.mono;ctx.fillStyle=acc;tracked('LOADOUT',64+28,py+40,6,'left');
  if(v.fitName){ctx.font='600 20px '+F.sans;ctx.fillStyle='rgba(255,255,255,.7)';ctx.textAlign='right';ctx.fillText(ell(v.fitName,420),W-64-28,py+40);ctx.textAlign='left'}
  var cl=chipList();
  if(cl.length)drawChips(cl,64+28,py+62,W-128-56,ph-62-24,{acc:acc,fill:'rgba(255,255,255,.04)'});
  else{ctx.font='500 22px '+F.sans;ctx.fillStyle='rgba(255,255,255,.4)';ctx.fillText('Pick an outfit and a ride to show them here.',64+28,py+110)}
  footer(sq?1040:1306,'left',acc)}

function goldGrad(y0,y1){var g=ctx.createLinearGradient(0,y0,0,y1);g.addColorStop(0,'#f4e4bb');g.addColorStop(.55,'#d6b777');g.addColorStop(1,'#a9854a');return g}
function ornament(cx,y,half,col){ctx.strokeStyle=col;ctx.lineWidth=1.2;ctx.beginPath();ctx.moveTo(cx-half,y);ctx.lineTo(cx-12,y);ctx.moveTo(cx+12,y);ctx.lineTo(cx+half,y);ctx.stroke();
  ctx.fillStyle=col;ctx.beginPath();ctx.moveTo(cx,y-6);ctx.lineTo(cx+6,y);ctx.lineTo(cx,y+6);ctx.lineTo(cx-6,y);ctx.closePath();ctx.fill()}
function ledger(list,x,y,w,rowH,cols,acc){
  var per=Math.ceil(list.length/cols),cw=(w-(cols-1)*40)/cols;
  list.slice(0,cols*Math.max(per,1)).forEach(function(c,i){var col=Math.floor(i/per),r=i%per,cx=x+col*(cw+40),cy=y+r*rowH;
    ctx.font='500 14px '+F.mono;ctx.fillStyle=acc;var lw=tracked(c.k,cx,cy,3,'left');
    ctx.font='600 22px '+F.sans;ctx.fillStyle='#fff';var vmax=cw-lw-60,val=ell(c.v,vmax),vw=ctx.measureText(val).width;ctx.textAlign='right';ctx.fillText(val,cx+cw,cy+1);ctx.textAlign='left';
    ctx.save();ctx.strokeStyle=hexA(acc,.4);ctx.lineWidth=1.5;ctx.setLineDash([1,6]);ctx.lineCap='round';ctx.beginPath();ctx.moveTo(cx+lw+12,cy-4);ctx.lineTo(cx+cw-vw-12,cy-4);ctx.stroke();ctx.restore()})}
function styleGold(v,sq){
  var acc=state.accent;drawScene(ST.gold);
  var g=ctx.createRadialGradient(W*.5,H*.4,50,W*.5,H*.4,H*.8);g.addColorStop(0,'rgba(255,255,255,.04)');g.addColorStop(1,'rgba(0,0,0,.6)');ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
  ctx.strokeStyle=hexA(acc,.85);ctx.lineWidth=1.6;ctx.strokeRect(34,34,W-68,H-68);ctx.strokeStyle=hexA(acc,.35);ctx.lineWidth=1;ctx.strokeRect(46,46,W-92,H-92);
  [[46,46,1,1],[W-46,46,-1,1],[46,H-46,1,-1],[W-46,H-46,-1,-1]].forEach(function(c){ctx.strokeStyle=acc;ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(c[0]+c[2]*30,c[1]);ctx.lineTo(c[0],c[1]);ctx.lineTo(c[0],c[1]+c[3]*30);ctx.stroke()});
  function arch(box,grow){var r=box.w/2+grow,x=box.x-grow,y=box.y-grow,w=box.w+grow*2,h=box.h+grow*2;ctx.beginPath();ctx.moveTo(x,y+h);ctx.lineTo(x,y+r);ctx.arc(x+r,y+r,r,Math.PI,0);ctx.lineTo(x+w,y+h);ctx.closePath()}
  var box,cx;
  if(!sq){
    ctx.strokeStyle=acc;ctx.lineWidth=1.5;ctx.beginPath();ctx.arc(W/2,98,26,0,7);ctx.stroke();ctx.font='800 30px '+F.disp;ctx.fillStyle=goldGrad(76,120);ctx.textAlign='center';ctx.fillText('G',W/2,109);ctx.textAlign='left';
    ctx.font='500 14px '+F.mono;ctx.fillStyle='rgba(255,255,255,.7)';tracked('GATORLINE  ·  CREW CARD',W/2,152,6,'center');
    box={x:270,y:176,w:540,h:690};
    ctx.save();ctx.shadowColor='rgba(0,0,0,.6)';ctx.shadowBlur=50;ctx.fillStyle='#000';arch(box,0);ctx.fill();ctx.restore();
    placePhoto(function(){arch(box,0)},box,'gold',acc,.12);ctx.save();arch(box,0);ctx.clip();fadeBottom(box,.8,.7,'8,7,6');ctx.restore();
    ctx.strokeStyle=hexA(acc,.9);ctx.lineWidth=1.5;arch(box,14);ctx.stroke();
    ctx.font='500 14px '+F.mono;ctx.fillStyle='rgba(255,255,255,.85)';tracked(charLabel().toUpperCase(),W/2,box.y+box.h-24,6,'center');
    var nb=nameBlock(v,740,2,128,78,.95,250),base=box.y+box.h+(nb.lines.length>1?96:108);ctx.font='800 '+nb.size+'px '+F.disp;
    nb.lines.forEach(function(l,i){ctx.fillStyle=nb.dim?'rgba(214,183,119,.4)':goldGrad(base-nb.size,base);tracked(l,W/2,base-(nb.lines.length-1-i)*nb.size*.95,3,'center')});
    var y=base+26;ornament(W/2,y,170,hexA(acc,.8));y+=40;
    if(v.tag){psnLine(v,W/2,y,acc,'center',15);y+=32}
    var mm=mottoLines(v,820,24,2);if(mm.lines.length){ctx.font='500 '+mm.size+'px '+F.sans;textBlock(mm.lines,W/2,y+mm.size*.8,mm.size,1.28,'center','rgba(255,255,255,.88)');y+=mm.lines.length*mm.size*1.28+8}
    var cl=chipList().slice(0,8);ledger(cl,100,Math.max(y+30,1138),W-200,32,2,acc);
    footer(1266,'center',acc,100,W-100)
  }else{
    box={x:76,y:92,w:496,h:620};
    ctx.save();ctx.shadowColor='rgba(0,0,0,.6)';ctx.shadowBlur=40;ctx.fillStyle='#000';arch(box,0);ctx.fill();ctx.restore();
    placePhoto(function(){arch(box,0)},box,'gold',acc,.12);ctx.save();arch(box,0);ctx.clip();fadeBottom(box,.8,.7,'8,7,6');ctx.restore();
    ctx.strokeStyle=hexA(acc,.9);ctx.lineWidth=1.5;arch(box,12);ctx.stroke();
    ctx.font='500 13px '+F.mono;ctx.fillStyle='rgba(255,255,255,.85)';tracked(charLabel().toUpperCase(),box.x+box.w/2,box.y+box.h-22,5,'center');
    cx=640;var cw=350;ctx.font='500 14px '+F.mono;ctx.fillStyle=acc;tracked('GATORLINE  ·  CREW CARD',cx,128,4,'left');
    var nb2=nameBlock(v,cw,3,112,56,.95,300);ctx.font='800 '+nb2.size+'px '+F.disp;var base2=160+nb2.size*.85;
    nb2.lines.forEach(function(l,i){ctx.fillStyle=nb2.dim?'rgba(214,183,119,.4)':goldGrad(base2-nb2.size,base2+nb2.size*nb2.lines.length);tracked(l,cx,base2+i*nb2.size*.95,3,'left')});
    var y=base2+(nb2.lines.length-1)*nb2.size*.95+30;ctx.fillStyle=acc;ctx.fillRect(cx,y,90,1.5);ctx.save();ctx.translate(cx+100,y+.75);ctx.rotate(Math.PI/4);ctx.fillRect(-4,-4,8,8);ctx.restore();y+=40;
    if(v.tag){psnLine(v,cx,y,acc,'left',15);y+=34}
    var m2=mottoLines(v,cw,24,4);if(m2.lines.length){ctx.font='500 '+m2.size+'px '+F.sans;textBlock(m2.lines,cx,y+m2.size*.8,m2.size,1.3,'left','rgba(255,255,255,.88)')}
    ledger(chipList().slice(0,8),84,772,W-168,40,2,acc);
    footer(986,'center',acc,100,W-100)}
  }
var STYLE_FN={loading:styleLoading,sunset:styleSunset,neon:styleNeon,gold:styleGold};
function draw(){
  var sq=state.fmt==='s';W=1080;H=sq?1080:1350;if(cv.width!==W||cv.height!==H){cv.width=W;cv.height=H}
  var v={name:safe(state.name,24),tag:safe(state.tag,16),motto:safe(state.motto,60),fitName:safe(state.fitName,30)};
  ctx.save();ctx.textBaseline='alphabetic';ctx.textAlign='left';ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over';
  STYLE_FN[state.style](v,sq);grain(state.style==='gold'?.05:.07);ctx.restore()}
/* ---------------- render pipeline ---------------- */
var fontsReady=null,drawing=0;
function ensureFonts(){if(fontsReady)return fontsReady;
  var f=document.fonts;if(!f||!f.load){return fontsReady=Promise.resolve()}
  return fontsReady=Promise.all(['800 40px "Big Shoulders Display"','700 30px "Big Shoulders Display"','500 20px Manrope','600 20px Manrope','700 20px Manrope','500 18px "IBM Plex Mono"'].map(function(s){return f.load(s,'GATORLINE gatorlinehq.com 0123 \u00A9\u201C').catch(function(){})})).then(function(){})}
function needed(){var a=[],b=bgObj(),p=charPhoto();if(b.file)a.push(b.file);if(p)a.push(p.file);return a}
function render(){
  var tk=++drawing;
  Promise.all([ensureFonts()].concat(needed().map(loadImg))).then(function(){if(tk!==drawing)return;draw();updateUi()})}

/* ---------------- ui ---------------- */
var ERR={name:'#cc-e-name',tag:'#cc-e-tag',motto:'#cc-e-motto',fitName:'#cc-e-fitname'};
var FIELD={name:'#cc-name',tag:'#cc-tag',motto:'#cc-motto',fitName:'#cc-fitname'};
function validate(){
  var ok=true;
  Object.keys(ERR).forEach(function(k){var el=$(ERR[k]),inp=$(FIELD[k]),val=clean(state[k],80),bad=!!val&&isBad(val);
    if(bad)ok=false;el.hidden=!bad;el.className='cc-err'+(bad?' bad':'');
    el.textContent=bad?'That word isn\'t allowed on shared cards. Please change it.':'';
    inp.setAttribute('aria-invalid',bad?'true':'false')});
  return ok}
function updateUi(){
  var ok=validate();
  $('#cc-dl').disabled=!ok;$('#cc-share').disabled=!ok;
  document.documentElement.style.setProperty('--cc-acc',state.accent);
  $('#cc-mleft').textContent=String(60-state.motto.length);
  var msg=$('#cc-status');if(!ok&&!msg.dataset.keep){msg.className='cc-status bad';msg.textContent='Fix the highlighted text to download or share your card.'}
  else if(ok&&msg.className.indexOf('bad')>-1&&!msg.dataset.keep){msg.className='cc-status';msg.textContent=''}
  $('#cc-photo-wrap').hidden=state.char==='Custom';
}
function setChar(c){state.char=c;var r=$('input[name="cc-char"][value="'+c+'"]');if(r)r.checked=true;renderPhotos()}
function say(t,bad){var m=$('#cc-status');m.className='cc-status'+(bad?' bad':'');m.textContent=t;m.dataset.keep='1';clearTimeout(say.t);say.t=setTimeout(function(){delete m.dataset.keep},4000)}
function toBlob(){return new Promise(function(res){cv.toBlob(res,'image/png')})}
function fname(){return 'gatorline-crew-card-'+state.style+'-'+cv.width+'x'+cv.height+'.png'}
function download(blob){var u=URL.createObjectURL(blob),a=document.createElement('a');a.href=u;a.download=fname();document.body.appendChild(a);a.click();a.remove();setTimeout(function(){URL.revokeObjectURL(u)},4000)}
function ready(){return new Promise(function(res){Promise.all([ensureFonts()].concat(needed().map(loadImg))).then(function(){draw();updateUi();res()})})}
function doDownload(){if(!validate()){updateUi();return}
  ready().then(toBlob).then(function(b){if(!b){say('Could not make the image in this browser.',true);return}download(b);say('Saved '+cv.width+'\u00D7'+cv.height+' PNG to your downloads.')})}
function doShare(){if(!validate()){updateUi();return}
  ready().then(toBlob).then(function(b){
    if(!b){say('Could not make the image in this browser.',true);return}
    var file;try{file=new File([b],fname(),{type:'image/png'})}catch(e){file=null}
    if(file&&navigator.canShare&&navigator.canShare({files:[file]})&&navigator.share){
      navigator.share({files:[file],title:'My GTA 6 crew card',text:'Made at gatorlinehq.com'}).then(function(){say('Shared.')}).catch(function(e){if(e&&e.name==='AbortError')return;download(b);say('Sharing didn\'t work here, so the card was downloaded instead.')})}
    else{download(b);say('Sharing isn\'t supported in this browser, so the card was downloaded instead.')}})}
function setAccent(a){state.accent=a;var r=$$('input[name="cc-acc"]').filter(function(x){return x.value.toLowerCase()===a.toLowerCase()})[0];if(r)r.checked=true}
function setStyle(s){state.style=s;var r=$('input[name="cc-style"][value="'+s+'"]');if(r)r.checked=true}

function bind(){
  $$('input[name="cc-style"]').forEach(function(r){r.addEventListener('change',function(){setStyle(r.value);setAccent(STYLES[r.value].acc);save();render()})});
  $$('input[name="cc-char"]').forEach(function(r){r.addEventListener('change',function(){state.char=r.value;state.photo=0;renderPhotos();save();searchItems();render()})});
  $('#cc-photos').addEventListener('change',function(e){if(e.target.name==='cc-photo'){state.photo=+e.target.value;save();render()}});
  $$('input[name="cc-fmt"]').forEach(function(r){r.addEventListener('change',function(){state.fmt=r.value;save();render()})});
  $$('input[name="cc-acc"]').forEach(function(r){r.addEventListener('change',function(){state.accent=r.value;save();render()})});
  ['name','tag','motto','fitName'].forEach(function(k){$(FIELD[k]).addEventListener('input',function(){
    var v=this.value;if(k==='tag'){var c=v.replace(/[^A-Za-z0-9_\-]/g,'');if(c!==v){this.value=c;v=c}}
    state[k]=v;save();render()})});
  $('#cc-car').addEventListener('change',function(){state.car=this.value;save();render()});
  $('#cc-fitsrc').addEventListener('change',function(){var i=this.value;if(i==='none'){state.items={};state.fitName='';$('#cc-fitname').value='';renderChips();save();render();return}
    var f=fitSnaps[+i];if(f){fromSnapshot(f.snap);renderChips();save();render()}});
  $('#cc-q').addEventListener('input',searchItems);
  $('#cc-form').addEventListener('submit',function(e){e.preventDefault()});
  $('#cc-form').addEventListener('click',function(e){
    var a=e.target.closest('[data-add]');if(a){var it=byId[a.getAttribute('data-add')];if(it){addItem(it);renderChips();save();render();$('#cc-q').value='';$('#cc-res').innerHTML=''}return}
    var r=e.target.closest('[data-rm]');if(r){delete state.items[r.getAttribute('data-rm')];renderChips();save();render();return}});
  $('#cc-bgs').addEventListener('change',function(e){if(e.target.name==='cc-bg'){state.bg=e.target.value;updateBgName();save();render()}});
  $('#cc-dl').addEventListener('click',doDownload);$('#cc-share').addEventListener('click',doShare);
  var jump=$('#cc-jump');jump.addEventListener('click',function(){$('#cc-prev').scrollIntoView({behavior:'smooth',block:'start'})});
  if('IntersectionObserver' in window){new IntersectionObserver(function(en){jump.hidden=en[0].isIntersecting},{threshold:.15}).observe($('#cc-prev'))}
  window.addEventListener('hashchange',function(){var h=parseHash();if(h&&catalog){fillFitSelect(h);$('#cc-fitsrc').value='0';fromSnapshot(h);renderChips();render()}});
}

function syncInputs(){
  $('#cc-name').value=state.name;$('#cc-tag').value=state.tag;$('#cc-motto').value=state.motto;$('#cc-fitname').value=state.fitName;
  $('#cc-car').value=state.car;setStyle(state.style);setChar(state.char);setAccent(state.accent);
  var f=$('input[name="cc-fmt"][value="'+state.fmt+'"]');if(f)f.checked=true}

function init(){
  var had=restore();
  buildCars();renderBgs();bind();
  var hashSnap=parseHash();
  fillFitSelect(hashSnap);
  syncInputs();renderChips();render();
  fetch('data/clothing-catalog.json').then(function(r){return r.json()}).then(function(d){
    catalog=d.items;catalog.forEach(function(it){byId[it.id]=it});
    var h=parseHash();
    if(h){fromSnapshot(h);$('#cc-fitsrc').value='0'}
    else if(!had){var lib=readLib();if(lib.length){fromSnapshot(lib[0].snap);var idx=fitSnaps.indexOf(fitSnaps.filter(function(x){return x.snap===lib[0].snap})[0]);if(idx>-1)$('#cc-fitsrc').value=String(idx);syncInputs()}}
    renderChips();searchItems();render();
  }).catch(function(){var e=$('#cc-emp');e.hidden=false;e.textContent='The item list could not be loaded. Reload the page to search items.'});
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();
