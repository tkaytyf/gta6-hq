/* Gatorline Crew Card Maker. Everything runs in the browser; nothing is uploaded or sent anywhere. */
(function(){
'use strict';
var $=function(s,r){return (r||document).querySelector(s)};
var $$=function(s,r){return Array.prototype.slice.call((r||document).querySelectorAll(s))};
var CFG=JSON.parse($('#cc-cfg').textContent),WALLS=CFG.walls,CATS=CFG.cats;
var KEY='gl-crew-card';
var SLOTS=['set','top','bottom','shoes','hat','accessory'];
var SLOT_LABEL={set:'Full set',top:'Top',bottom:'Bottom',shoes:'Shoes',hat:'Hat',accessory:'Accessory'};
var CHAR={Jason:{full:'Jason Duval',a:'assets/img/v2/p-jason-800.jpg',b:'assets/img/v2/p-jason-outfit-800.jpg'},Lucia:{full:'Lucia Caminos',a:'assets/img/v2/p-lucia-800.jpg',b:'assets/img/v2/p-lucia-outfit-800.jpg'}};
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
var state={fmt:'p',char:'Jason',photo:'a',items:{},fitName:'',car:'',wall:'w-nightout',cat:'All',name:'',tag:'',motto:'',accent:'#ff9a4a'};
var catalog=null,byId={},CARS=[],fitSnaps=[];
function save(){try{localStorage.setItem(KEY,JSON.stringify({fmt:state.fmt,char:state.char,photo:state.photo,car:state.car,wall:state.wall,name:state.name,tag:state.tag,motto:state.motto,accent:state.accent,fitName:state.fitName,items:state.items}))}catch(e){}}
function restore(){try{var s=JSON.parse(localStorage.getItem(KEY)||'null');if(!s||typeof s!=='object')return false;
  if(s.fmt==='p'||s.fmt==='s')state.fmt=s.fmt;
  if(s.char==='Jason'||s.char==='Lucia'||s.char==='Custom')state.char=s.char;
  if(s.photo==='a'||s.photo==='b')state.photo=s.photo;
  if(typeof s.car==='string')state.car=s.car.slice(0,80);
  if(WALLS.some(function(w){return w.id===s.wall}))state.wall=s.wall;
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

/* ---------------- wallpapers ---------------- */
function wThumb(w){return w.kind==='port'?'assets/img/phone-walls/'+w.id+'-240.webp':w.kind==='svg'?'assets/img/phone-walls/'+w.id+'.svg':'assets/img/v2/'+w.id+'-640.webp'}
function wFull(w){return w.kind==='port'?'assets/img/phone-walls/'+w.id+'-720.webp':w.kind==='svg'?'assets/img/phone-walls/'+w.id+'.svg':'assets/img/v2/'+w.id+'-1080.webp'}
function wallObj(){return WALLS.filter(function(w){return w.id===state.wall})[0]||WALLS[0]}
function renderCats(){
  var box=$('#cc-cats');box.innerHTML='';
  ['All'].concat(CATS).forEach(function(c){var b=document.createElement('button');b.type='button';b.textContent=c;b.setAttribute('data-cat',c);b.setAttribute('aria-pressed',String(c===state.cat));box.appendChild(b)})}
function renderWalls(){
  var box=$('#cc-walls');box.innerHTML='';
  WALLS.filter(function(w){return state.cat==='All'||w.cat===state.cat}).forEach(function(w){
    var l=document.createElement('label');
    l.innerHTML='<input type="radio" name="cc-wall"><span><img alt="" loading="lazy" decoding="async"></span>';
    var i=l.firstChild;i.value=w.id;i.checked=w.id===state.wall;i.setAttribute('aria-label',w.label);
    var im=l.querySelector('img');im.src=wThumb(w);l.title=w.label;box.appendChild(l)});
  $('#cc-wname').textContent='Background: '+wallObj().label+(wallObj().kind==='svg'?' (made by Gatorline)':' (© Rockstar Games)')}

/* ---------------- canvas drawing ---------------- */
var cv=$('#cc-cv'),ctx=cv.getContext('2d'),imgCache={},imgP={};
function loadImg(src){if(imgP[src])return imgP[src];
  return imgP[src]=new Promise(function(res){var im=new Image();im.onload=function(){imgCache[src]=im;res(im)};im.onerror=function(){res(null)};im.src=src})}
function hexA(h,a){var n=parseInt(h.slice(1),16);return 'rgba('+(n>>16&255)+','+(n>>8&255)+','+(n&255)+','+a+')'}
function rr(x,y,w,h,r){ctx.beginPath();ctx.moveTo(x+r,y);ctx.arcTo(x+w,y,x+w,y+h,r);ctx.arcTo(x+w,y+h,x,y+h,r);ctx.arcTo(x,y+h,x,y,r);ctx.arcTo(x,y,x+w,y,r);ctx.closePath()}
function cover(im,x,y,w,h,fx,fy){var s=Math.max(w/im.width,h/im.height),dw=im.width*s,dh=im.height*s;
  var dx=x-(dw-w)*(fx==null?.5:fx),dy=y-(dh-h)*(fy==null?.5:fy);ctx.drawImage(im,dx,dy,dw,dh)}
function tracked(t,x,y,sp,align){var w=0,i;for(i=0;i<t.length;i++)w+=ctx.measureText(t[i]).width+sp;w-=sp;
  var cx=align==='right'?x-w:align==='center'?x-w/2:x;var al=ctx.textAlign;ctx.textAlign='left';
  for(i=0;i<t.length;i++){ctx.fillText(t[i],cx,y);cx+=ctx.measureText(t[i]).width+sp}ctx.textAlign=al;return w}
function ell(t,maxW){if(ctx.measureText(t).width<=maxW)return t;while(t.length>1&&ctx.measureText(t+'…').width>maxW)t=t.slice(0,-1);return t.trim()+'…'}
function wrap(t,maxW,maxLines){
  var words=t.split(' '),lines=[],cur='';
  words.forEach(function(w){
    while(ctx.measureText(w).width>maxW){var k=w.length;while(k>1&&ctx.measureText(w.slice(0,k)).width>maxW)k--;
      if(cur){lines.push(cur);cur=''}lines.push(w.slice(0,k));w=w.slice(k)}
    var tr=cur?cur+' '+w:w;if(ctx.measureText(tr).width<=maxW)cur=tr;else{lines.push(cur);cur=w}});
  if(cur)lines.push(cur);
  var over=lines.length>maxLines;if(over){lines=lines.slice(0,maxLines)}return {lines:lines,over:over}}
/* largest font size in [min,max] whose wrapped text fits maxLines lines and maxH height */
function fitBlock(t,fam,wt,max,min,maxW,maxLines,lh,maxH,upper){
  if(upper)t=t.toUpperCase();
  for(var s=max;s>=min;s-=2){ctx.font=wt+' '+s+'px '+fam;var r=wrap(t,maxW,maxLines+1);
    if(r.lines.length<=maxLines&&r.lines.length*s*lh<=maxH)return {size:s,lines:r.lines}}
  ctx.font=wt+' '+min+'px '+fam;var r2=wrap(t,maxW,maxLines);
  if(r2.over&&r2.lines.length){var L=r2.lines[r2.lines.length-1];r2.lines[r2.lines.length-1]=ell(L+'…x',maxW).replace(/x$/,'')}
  return {size:min,lines:r2.lines}}
function panel(x,y,w,h,label,acc){
  rr(x,y,w,h,22);ctx.fillStyle='rgba(9,9,11,.66)';ctx.fill();ctx.lineWidth=2;ctx.strokeStyle='rgba(255,255,255,.15)';ctx.stroke();
  if(label){ctx.font='500 18px '+F.mono;ctx.fillStyle=acc;ctx.textBaseline='alphabetic';tracked(label,x+24,y+38,4,'left')}}

function currentValues(){
  var v={name:safe(state.name,24),tag:safe(state.tag,16),motto:safe(state.motto,60),fitName:safe(state.fitName,30)};
  return v}

function draw(){
  var sq=state.fmt==='s',W=1080,H=sq?1080:1350,acc=state.accent,v=currentValues(),w=wallObj(),car=carObj();
  if(cv.width!==W||cv.height!==H){cv.width=W;cv.height=H}
  var ch=state.char,chImg=ch==='Custom'?null:imgCache[CHAR[ch][state.photo]];
  var wImg=imgCache[wFull(w)];
  ctx.save();ctx.clearRect(0,0,W,H);ctx.fillStyle='#0a0a0b';ctx.fillRect(0,0,W,H);
  /* background */
  if(wImg){var fx=parseFloat(w.pos)/100;cover(wImg,0,0,W,H,isNaN(fx)?.5:fx,.5)}
  var g=ctx.createLinearGradient(0,0,0,H);g.addColorStop(0,'rgba(6,6,8,.50)');g.addColorStop(.5,'rgba(6,6,8,.72)');g.addColorStop(1,'rgba(6,6,8,.92)');ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
  var rg=ctx.createRadialGradient(W*.85,H*.05,10,W*.85,H*.05,W*.8);rg.addColorStop(0,hexA(acc,.30));rg.addColorStop(1,hexA(acc,0));ctx.fillStyle=rg;ctx.fillRect(0,0,W,H);
  /* frame */
  rr(28,28,W-56,H-56,34);ctx.lineWidth=3;ctx.strokeStyle=hexA(acc,.9);ctx.stroke();
  rr(40,40,W-80,H-80,26);ctx.lineWidth=1;ctx.strokeStyle='rgba(255,255,255,.10)';ctx.stroke();
  /* layout */
  var L=sq?{pt:{x:60,y:104,w:352,h:440},rc:{x:446,y:104,w:574,h:440},fit:{x:60,y:572,w:640,h:360},car:{x:722,y:572,w:298,h:360},hy:80,fy:1010,mini:true}
          :{pt:{x:64,y:130,w:480,h:600},rc:{x:586,y:130,w:430,h:600},fit:{x:64,y:760,w:952,h:322},car:{x:64,y:1098,w:952,h:136},hy:96,fy:1290,mini:false};
  /* header */
  ctx.textBaseline='alphabetic';ctx.fillStyle='#fff';ctx.font='800 40px '+F.disp;tracked('GATORLINE',64,L.hy,5,'left');
  ctx.fillStyle=acc;ctx.fillRect(64,L.hy+10,64,4);
  ctx.font='500 18px '+F.mono;ctx.fillStyle='rgba(255,255,255,.7)';tracked('CREW CARD',W-64,L.hy,5,'right');
  /* character panel */
  var p=L.pt;ctx.save();rr(p.x,p.y,p.w,p.h,24);ctx.clip();
  if(chImg){cover(chImg,p.x,p.y,p.w,p.h,.5,.25)}
  else{var cg=ctx.createLinearGradient(p.x,p.y,p.x+p.w,p.y+p.h);cg.addColorStop(0,hexA(acc,.55));cg.addColorStop(1,'#101012');ctx.fillStyle=cg;ctx.fillRect(p.x,p.y,p.w,p.h);
    var cx=p.x+p.w/2,s=p.w/480;ctx.fillStyle='rgba(8,8,10,.55)';ctx.beginPath();ctx.arc(cx,p.y+p.h*.36,86*s,0,7);ctx.fill();
    ctx.beginPath();ctx.moveTo(cx-190*s,p.y+p.h);ctx.bezierCurveTo(cx-190*s,p.y+p.h*.66,cx-120*s,p.y+p.h*.58,cx,p.y+p.h*.58);ctx.bezierCurveTo(cx+120*s,p.y+p.h*.58,cx+190*s,p.y+p.h*.66,cx+190*s,p.y+p.h);ctx.closePath();ctx.fill()}
  var sg=ctx.createLinearGradient(0,p.y+p.h-150,0,p.y+p.h);sg.addColorStop(0,'rgba(0,0,0,0)');sg.addColorStop(1,'rgba(0,0,0,.88)');ctx.fillStyle=sg;ctx.fillRect(p.x,p.y+p.h-150,p.w,150);
  ctx.restore();
  rr(p.x,p.y,p.w,p.h,24);ctx.lineWidth=4;ctx.strokeStyle=acc;ctx.stroke();
  ctx.fillStyle=acc;ctx.fillRect(p.x+24,p.y+p.h-70,6,44);
  ctx.fillStyle='#fff';ctx.font='800 '+(sq?34:46)+'px '+F.disp;ctx.fillText((ch==='Custom'?'CUSTOM CREW MEMBER':CHAR[ch].full.toUpperCase()),p.x+42,p.y+p.h-34);
  /* right column: crew name, tag, motto */
  var r=L.rc,nameTxt=v.name||'YOUR CREW NAME';
  ctx.font='500 20px '+F.mono;ctx.fillStyle=acc;tracked('THE CREW',r.x,r.y+22,6,'left');
  var nb=fitBlock(nameTxt,F.disp,'800',sq?120:128,52,r.w,sq?2:3,.92,sq?210:300,true);
  ctx.font='800 '+nb.size+'px '+F.disp;ctx.fillStyle=v.name?'#fff':'rgba(255,255,255,.35)';
  var y=r.y+22+Math.round(nb.size*.96)+14;
  nb.lines.forEach(function(l,i){ctx.fillText(l,r.x,y+i*nb.size*.92)});
  var ny=y+(nb.lines.length-1)*nb.size*.92;
  ctx.fillStyle=acc;ctx.fillRect(r.x,ny+22,110,6);
  var ty=ny+22+6;
  if(v.tag){ctx.font='500 16px '+F.mono;ctx.fillStyle='rgba(255,255,255,.62)';tracked('PSN',r.x,ty+40,4,'left');
    ctx.font='700 '+(sq?34:38)+'px '+F.sans;ctx.fillStyle='#fff';ctx.fillText(ell(v.tag,r.w-80),r.x+66,ty+42);ty+=52}
  if(v.motto){var mm=fitBlock(v.motto,F.sans,'600',sq?32:34,22,r.w-34,sq?4:5,1.32,(r.y+r.h)-(ty+50)-4,false);
    ctx.font='600 '+mm.size+'px '+F.sans;var mh=mm.lines.length*mm.size*1.32,my=r.y+r.h-mh+mm.size*.98;
    ctx.fillStyle=acc;ctx.fillRect(r.x,r.y+r.h-mh+4,6,mh-6);
    ctx.fillStyle='rgba(255,255,255,.92)';mm.lines.forEach(function(l,i){ctx.fillText(l,r.x+26,my+i*mm.size*1.32)})}
  /* fit panel */
  var fp=L.fit;panel(fp.x,fp.y,fp.w,fp.h,'THE FIT',acc);
  if(v.fitName){ctx.font='600 22px '+F.sans;ctx.fillStyle='rgba(255,255,255,.7)';ctx.fillText(ell(v.fitName,fp.w*.55),fp.x+fp.w-24-Math.min(ctx.measureText(v.fitName).width,fp.w*.55),fp.y+38)}
  var items=SLOTS.filter(function(s){return state.items[s]}).map(function(s){return {slot:s,it:state.items[s]}});
  if(!items.length){ctx.font='600 26px '+F.sans;ctx.fillStyle='rgba(255,255,255,.4)';ctx.textAlign='center';ctx.fillText('No outfit picked',fp.x+fp.w/2,fp.y+fp.h/2+30);ctx.textAlign='left'}
  else{var cols=2,rows=Math.max(2,Math.ceil(items.length/2)),cw=(fp.w-48-24)/2,ch0=Math.min(100,(fp.h-74)/rows);
    items.forEach(function(o,i){var c=i%cols,rw=Math.floor(i/cols),x=fp.x+24+c*(cw+24),yy=fp.y+64+rw*ch0;
      var dense=!sq&&rows>=3,nf=sq?24:dense?24:27,sf=sq?17:dense?17:19,no=sq?30:dense?28:34,so=sq?24:dense?22:27;
      ctx.font='500 15px '+F.mono;ctx.fillStyle=acc;tracked(SLOT_LABEL[o.slot].toUpperCase(),x,yy+14,3,'left');
      ctx.font='700 '+nf+'px '+F.sans;ctx.fillStyle='#fff';var nm=safe(o.it.name,60)||'Item';ctx.fillText(ell(nm,cw),x,yy+14+no);
      var st=safe(o.it.store,40);if(st){ctx.font='500 '+sf+'px '+F.sans;ctx.fillStyle='rgba(255,255,255,.58)';ctx.fillText(ell(st,cw),x,yy+14+no+so)}})}
  /* car panel */
  var cp=L.car;panel(cp.x,cp.y,cp.w,cp.h,'THE RIDE',acc);
  if(!car){ctx.font='600 26px '+F.sans;ctx.fillStyle='rgba(255,255,255,.4)';ctx.textAlign=sq?'left':'center';ctx.fillText('No car picked',sq?cp.x+24:cp.x+cp.w/2,sq?cp.y+84:cp.y+cp.h/2+26);ctx.textAlign='left'}
  else if(!sq){var cb=fitBlock(car.name,F.disp,'800',66,36,cp.w-48,1,1,70,true);ctx.font='800 '+cb.size+'px '+F.disp;ctx.fillStyle='#fff';ctx.fillText(cb.lines[0],cp.x+24,cp.y+100);
    ctx.font='600 23px '+F.sans;ctx.fillStyle=acc;ctx.fillText(ell(car.sub,cp.w-48),cp.x+24,cp.y+126)}
  else{var cb2=fitBlock(car.name,F.disp,'800',68,34,cp.w-48,4,.98,250,true);ctx.font='800 '+cb2.size+'px '+F.disp;ctx.fillStyle='#fff';
    cb2.lines.forEach(function(l,i){ctx.fillText(l,cp.x+24,cp.y+64+cb2.size*.86+i*cb2.size*.98)});
    ctx.font='600 22px '+F.sans;ctx.fillStyle=acc;ctx.fillText(ell(car.sub,cp.w-48),cp.x+24,cp.y+cp.h-30)}
  /* footer: watermark + fan-made line */
  var official=ch!=='Custom'||w.kind!=='svg';
  ctx.font='700 30px '+F.disp;ctx.fillStyle=acc;var wm='gatorlinehq.com',wmW=tracked(wm,W-64,L.fy+2,2,'right');
  ctx.font='500 17px '+F.sans;ctx.fillStyle='rgba(255,255,255,.66)';
  var legal='Fan-made, not affiliated with Rockstar Games.'+(official?' Images © Rockstar Games.':'');
  var maxW=W-128-wmW-30;
  if(ctx.measureText(legal).width<=maxW)ctx.fillText(legal,64,L.fy);
  else{ctx.fillText('Fan-made, not affiliated with Rockstar Games.',64,L.fy-12);if(official)ctx.fillText('Images © Rockstar Games.',64,L.fy+12)}
  ctx.restore();
}

/* ---------------- render pipeline ---------------- */
var fontsReady=null,drawing=0;
function ensureFonts(){if(fontsReady)return fontsReady;
  var f=document.fonts;if(!f||!f.load){return fontsReady=Promise.resolve()}
  return fontsReady=Promise.all(['800 40px "Big Shoulders Display"','600 20px Manrope','700 20px Manrope','500 20px Manrope','500 18px "IBM Plex Mono"'].map(function(s){return f.load(s,'GATORLINE gatorlinehq.com 0123 ©').catch(function(){})})).then(function(){})}
function needed(){var a=[wFull(wallObj())];if(state.char!=='Custom')a.push(CHAR[state.char][state.photo]);return a}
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
function setChar(c){state.char=c;var r=$('input[name="cc-char"][value="'+c+'"]');if(r)r.checked=true}
function say(t,bad){var m=$('#cc-status');m.className='cc-status'+(bad?' bad':'');m.textContent=t;m.dataset.keep='1';clearTimeout(say.t);say.t=setTimeout(function(){delete m.dataset.keep},4000)}
function toBlob(){return new Promise(function(res){cv.toBlob(res,'image/png')})}
function fname(){return 'gatorline-crew-card-'+cv.width+'x'+cv.height+'.png'}
function download(blob){var u=URL.createObjectURL(blob),a=document.createElement('a');a.href=u;a.download=fname();document.body.appendChild(a);a.click();a.remove();setTimeout(function(){URL.revokeObjectURL(u)},4000)}
function ready(){return new Promise(function(res){var t=drawing;Promise.all([ensureFonts()].concat(needed().map(loadImg))).then(function(){draw();updateUi();res()})})}
function doDownload(){if(!validate()){updateUi();return}
  ready().then(toBlob).then(function(b){if(!b){say('Could not make the image in this browser.',true);return}download(b);say('Saved '+cv.width+'×'+cv.height+' PNG to your downloads.')})}
function doShare(){if(!validate()){updateUi();return}
  ready().then(toBlob).then(function(b){
    if(!b){say('Could not make the image in this browser.',true);return}
    var file;try{file=new File([b],fname(),{type:'image/png'})}catch(e){file=null}
    if(file&&navigator.canShare&&navigator.canShare({files:[file]})&&navigator.share){
      navigator.share({files:[file],title:'My GTA 6 crew card',text:'Made at gatorlinehq.com'}).then(function(){say('Shared.')}).catch(function(e){if(e&&e.name==='AbortError')return;download(b);say('Sharing didn\'t work here, so the card was downloaded instead.')})}
    else{download(b);say('Sharing isn\'t supported in this browser, so the card was downloaded instead.')}})}

function bind(){
  $$('input[name="cc-char"]').forEach(function(r){r.addEventListener('change',function(){state.char=r.value;save();searchItems();render()})});
  $('#cc-photo').addEventListener('change',function(){state.photo=this.value;save();render()});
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
    var r=e.target.closest('[data-rm]');if(r){delete state.items[r.getAttribute('data-rm')];renderChips();save();render();return}
    var c=e.target.closest('[data-cat]');if(c){state.cat=c.getAttribute('data-cat');renderCats();renderWalls();return}});
  $('#cc-walls').addEventListener('change',function(e){if(e.target.name==='cc-wall'){state.wall=e.target.value;$('#cc-wname').textContent='Background: '+wallObj().label+(wallObj().kind==='svg'?' (made by Gatorline)':' (© Rockstar Games)');save();render()}});
  $('#cc-dl').addEventListener('click',doDownload);$('#cc-share').addEventListener('click',doShare);
  var jump=$('#cc-jump');jump.addEventListener('click',function(){$('#cc-prev').scrollIntoView({behavior:'smooth',block:'start'})});
  if('IntersectionObserver' in window){new IntersectionObserver(function(en){jump.hidden=en[0].isIntersecting},{threshold:.15}).observe($('#cc-prev'))}
  window.addEventListener('hashchange',function(){var h=parseHash();if(h&&catalog){fillFitSelect(h);$('#cc-fitsrc').value='0';fromSnapshot(h);renderChips();render()}});
}

function syncInputs(){
  $('#cc-name').value=state.name;$('#cc-tag').value=state.tag;$('#cc-motto').value=state.motto;$('#cc-fitname').value=state.fitName;
  $('#cc-photo').value=state.photo;$('#cc-car').value=state.car;setChar(state.char);
  var f=$('input[name="cc-fmt"][value="'+state.fmt+'"]');if(f)f.checked=true;
  var a=$$('input[name="cc-acc"]').filter(function(x){return x.value.toLowerCase()===state.accent.toLowerCase()})[0];if(a)a.checked=true}

function init(){
  var had=restore();
  buildCars();renderCats();renderWalls();bind();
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
