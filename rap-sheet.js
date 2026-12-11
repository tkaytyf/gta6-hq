/* Gatorline VCPD Rap Sheet Generator. Everything runs in your browser; nothing is uploaded or sent anywhere.
   Fan-made and fictional: not affiliated with Rockstar Games or any real police department. */
(function(){
'use strict';
var $=function(s,r){return (r||document).querySelector(s)};
var $$=function(s,r){return Array.prototype.slice.call((r||document).querySelectorAll(s))};
var CFG=JSON.parse($('#rs-cfg').textContent),CH=CFG.charges,DIST=CFG.districts,PLATS=CFG.platforms,LV=CFG.levels,THEMES=CFG.themes;
var CHBY={};CH.forEach(function(c){CHBY[c.id]=c});
var KEY='gl-rap-sheet-v1';
var DISP='"Big Shoulders Display","Arial Narrow",sans-serif',SANS='Manrope,system-ui,-apple-system,"Segoe UI",sans-serif',MONO='ui-monospace,"SF Mono",Menlo,Consolas,"Liberation Mono","Courier New",monospace';
var W=1080;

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
var state={theme:'bolo',fmt:'p',alias:'Neon Mako',tag:'neon_mako',plat:'PS5',dist:'Vice City',car:'',stars:4,charges:['watercraft','exotic','trespass'],seed:8419};
var CARS=[],photo=null,photoName='';
var A1=['Neon','Dusk','Gator','Mako','Sunset','Velvet','Marlin','Cobra','Palm','Tidal','Chrome','Heron','Ghost','Salt','Midnight','Coral','Ember','Ivory'];
var A2=['Jack','Viper','Runner','Kid','Shark','Ace','Falcon','Drifter','Bandit','Mamba','Wraith','Hustler','Fox','Rook','Raven','Saint'];
function pick(a){return a[Math.floor(Math.random()*a.length)]}
function save(){try{localStorage.setItem(KEY,JSON.stringify({theme:state.theme,fmt:state.fmt,alias:state.alias,tag:state.tag,plat:state.plat,dist:state.dist,car:state.car,stars:state.stars,charges:state.charges,seed:state.seed}))}catch(e){}}
function restore(){try{var s=JSON.parse(localStorage.getItem(KEY)||'null');if(!s||typeof s!=='object')return false;
  if(s.theme==='dark')s.theme='mdt';else if(s.theme==='red')s.theme='bolo';else if(s.theme==='paper')s.theme='case';
  if(THEMES[s.theme])state.theme=s.theme;
  if(s.fmt==='p'||s.fmt==='s')state.fmt=s.fmt;
  if(typeof s.alias==='string')state.alias=clean(s.alias,22);
  if(typeof s.tag==='string')state.tag=clean(s.tag,16).replace(/[^A-Za-z0-9_\-]/g,'');
  if(PLATS.indexOf(s.plat)>-1)state.plat=s.plat;
  if(DIST.indexOf(s.dist)>-1)state.dist=s.dist;
  if(typeof s.car==='string')state.car=s.car.slice(0,80);
  if(typeof s.stars==='number'&&s.stars>=1&&s.stars<=5)state.stars=s.stars|0;
  if(Array.isArray(s.charges))state.charges=s.charges.filter(function(id,i,a){return CHBY[id]&&a.indexOf(id)===i});
  if(typeof s.seed==='number'&&isFinite(s.seed))state.seed=Math.abs(s.seed|0)%100000;
  return true}catch(e){return false}}

/* ---------------- numbers ---------------- */
function money(n){return '$'+Math.round(n).toLocaleString('en-US')}
function sumCharges(ids){return (ids||state.charges).reduce(function(a,id){return a+(CHBY[id]?CHBY[id].amt:0)},0)}
function multOf(){return LV[state.stars-1].mult}
function bounty(){var s=sumCharges();if(!s)return 0;return Math.max(500,Math.round(s*multOf()/500)*500)}
function pad(n,l){n=String(n);while(n.length<l)n='0'+n;return n}
function rng(seed){var a=seed>>>0;return function(){a=(a+0x6D2B79F5)|0;var t=Math.imul(a^(a>>>15),1|a);t=(t+Math.imul(t^(t>>>7),61|t))^t;return((t^(t>>>14))>>>0)/4294967296}}
function lastSeenTime(){var r=rng(state.seed*31+7),h=Math.floor(r()*24),m=Math.floor(r()*60);return pad(h,2)+':'+pad(m,2)}
var TODAYD=(function(){var d=new Date();return pad(d.getDate(),2)+' '+['JAN','FEB','MAR','APR','MAY','JUN','JUL','AUG','SEP','OCT','NOV','DEC'][d.getMonth()]+' '+d.getFullYear()})();
function caseNo(){return 'VCPD-26-'+caseNum()}
function shown(){return {alias:safe(state.alias,22)||'UNKNOWN SUSPECT',tag:safe(state.tag,16),car:state.car||'UNKNOWN / ON FOOT'}}

/* ---------------- cars ---------------- */
function buildCars(){
  var seen={},list=[];
  var HQc=(window.HQ&&window.HQ.cars)||[];
  HQc.forEach(function(c){var n=c.b+' '+c.n;seen[n.toLowerCase()]=1;list.push({name:c.n,brand:c.b,cls:c.c,full:n})});
  var V=(window.GTA_DATA&&window.GTA_DATA.vehicles)||[];
  V.forEach(function(v){var k=v.name.toLowerCase();if(seen[k])return;seen[k]=1;list.push({name:v.name,brand:v.make,cls:'Other vehicles',full:v.name})});
  CARS=list;
  var sel=$('#rs-car'),groups={};
  list.forEach(function(c){(groups[c.cls]=groups[c.cls]||[]).push(c)});
  Object.keys(groups).sort(function(a,b){return a==='Other vehicles'?1:b==='Other vehicles'?-1:a.localeCompare(b)}).forEach(function(g){
    var og=document.createElement('optgroup');og.label=g==='Other vehicles'?'Vehicles from the database':g;
    groups[g].sort(function(a,b){return a.full.localeCompare(b.full)}).forEach(function(c){var o=document.createElement('option');o.value=c.full;o.textContent=c.full;og.appendChild(o)});
    sel.appendChild(og)});
  if(state.car&&!list.some(function(c){return c.full===state.car}))state.car='';
}

/* ---------------- canvas helpers ---------------- */
var cv=$('#rs-cv'),ctx=cv.getContext('2d');
function setFont(w,s,f){ctx.font=w+' '+s+'px '+f}
function tw(t,sp){var w=0;for(var i=0;i<t.length;i++)w+=ctx.measureText(t[i]).width+sp;return Math.max(0,w-sp)}
function tracked(t,x,y,sp,align){var w=tw(t,sp),sx=align==='center'?x-w/2:align==='right'?x-w:x;ctx.textAlign='left';
  for(var i=0;i<t.length;i++){ctx.fillText(t[i],sx,y);sx+=ctx.measureText(t[i]).width+sp}return w}
function fitSize(t,wt,fam,start,min,maxW,sp){var s=start;for(;s>min;s-=1){setFont(wt,s,fam);if(tw(t,sp)<=maxW)break}setFont(wt,s,fam);return s}
function star(cx,cy,R,r){ctx.beginPath();for(var i=0;i<10;i++){var a=-Math.PI/2+i*Math.PI/5,rr=i%2?r:R;ctx.lineTo(cx+Math.cos(a)*rr,cy+Math.sin(a)*rr)}ctx.closePath()}
function shield(x,y,w,h){ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+w,y);ctx.lineTo(x+w,y+h*.56);ctx.quadraticCurveTo(x+w,y+h*.9,x+w/2,y+h);ctx.quadraticCurveTo(x,y+h*.9,x,y+h*.56);ctx.closePath()}
function rrect(x,y,w,h,r){ctx.beginPath();ctx.moveTo(x+r,y);ctx.arcTo(x+w,y,x+w,y+h,r);ctx.arcTo(x+w,y+h,x,y+h,r);ctx.arcTo(x,y+h,x,y,r);ctx.arcTo(x,y,x+w,y,r);ctx.closePath()}
function arcText(t,cx,cy,rad,mid,sp,bottom){ /* text on a circle; bottom=true reads left to right along the lower arc */
  var ws=[],total=0,i;for(i=0;i<t.length;i++){var m=ctx.measureText(t[i]).width+sp;ws.push(m);total+=m}
  var ang=total/rad,a=bottom?mid+ang/2:mid-ang/2,dir=bottom?-1:1;
  for(i=0;i<t.length;i++){var step=ws[i]/rad;a+=dir*step/2;
    ctx.save();ctx.translate(cx+rad*Math.cos(a),cy+rad*Math.sin(a));ctx.rotate(bottom?a-Math.PI/2:a+Math.PI/2);ctx.textAlign='center';ctx.fillText(t[i],0,0);ctx.restore();
    a+=dir*step/2}}
var grainTile=null,maskTile=null;
function tiles(){
  if(grainTile)return;
  var g=document.createElement('canvas');g.width=g.height=220;var gc=g.getContext('2d'),id=gc.createImageData(220,220),r=rng(99);
  for(var i=0;i<id.data.length;i+=4){var v=r()*255|0;id.data[i]=id.data[i+1]=id.data[i+2]=v;id.data[i+3]=(r()*46)|0}
  gc.putImageData(id,0,0);grainTile=g;
  var m=document.createElement('canvas');m.width=m.height=256;var mc=m.getContext('2d'),r2=rng(7);
  mc.fillStyle='rgba(0,0,0,.34)';mc.fillRect(0,0,256,256);
  for(var k=0;k<1300;k++){mc.fillStyle='rgba(0,0,0,'+(.5+r2()*.5)+')';var s=1+r2()*3;mc.fillRect(r2()*256,r2()*256,s,s*(.4+r2()))}
  maskTile=m}

/* ---------------- photo (processed locally, never uploaded) ---------------- */
var gradeCache={key:'',cv:null};
var GRADE={bolo:{sat:.14,con:1.12,tr:[-2,2,7],lift:8,vig:.34},case:{sat:.05,con:1.1,tr:[24,13,-9],lift:12,vig:.4},mdt:{sat:0,con:1.3,tr:[-10,4,9],lift:-8,vig:.55}};
function gradePhoto(w,h){
  var key=[photoName,state.theme,w,h].join('|');
  if(gradeCache.key===key&&gradeCache.cv)return gradeCache.cv;
  var c=document.createElement('canvas');c.width=w;c.height=h;var g=c.getContext('2d');
  var iw=photo.width,ih=photo.height,ar=w/h,cw,ch;
  if(iw/ih>ar){ch=ih;cw=ih*ar}else{cw=iw;ch=iw/ar}
  var sx=(iw-cw)/2,sy=Math.max(0,Math.min(ih-ch,(ih-ch)*.25));
  g.drawImage(photo,sx,sy,cw,ch,0,0,w,h);
  var d=g.getImageData(0,0,w,h),p=d.data,G=GRADE[state.theme]||GRADE.bolo;
  for(var i=0;i<p.length;i+=4){
    var r=p[i],gg=p[i+1],b=p[i+2],l=.3*r+.59*gg+.11*b;
    r=l+(r-l)*G.sat;gg=l+(gg-l)*G.sat;b=l+(b-l)*G.sat;
    r=(r-128)*G.con+128+G.tr[0]+G.lift;gg=(gg-128)*G.con+128+G.tr[1]+G.lift;b=(b-128)*G.con+128+G.tr[2]+G.lift;
    p[i]=r<0?0:r>255?255:r;p[i+1]=gg<0?0:gg>255?255:gg;p[i+2]=b<0?0:b>255?255:b}
  g.putImageData(d,0,0);
  /* flat flash-lit booking-cam falloff */
  var v=g.createRadialGradient(w/2,h*.45,Math.min(w,h)*.34,w/2,h*.5,Math.max(w,h)*.8);v.addColorStop(0,'rgba(0,0,0,0)');v.addColorStop(1,'rgba(0,0,0,'+G.vig+')');
  g.fillStyle=v;g.fillRect(0,0,w,h);
  tiles();g.globalAlpha=.3;g.fillStyle=g.createPattern(grainTile,'repeat');g.fillRect(0,0,w,h);g.globalAlpha=1;
  gradeCache={key:key,cv:c};return c}

function loadPhoto(file){
  return new Promise(function(res,rej){
    if(!file||!/^image\//.test(file.type||'')||/svg/i.test(file.type))return rej(new Error('type'));
    if(file.size>25*1024*1024)return rej(new Error('size'));
    function fin(src,iw,ih){ /* downscale so memory stays small */
      var s=Math.min(1,1400/Math.max(iw,ih)),c=document.createElement('canvas');c.width=Math.max(1,Math.round(iw*s));c.height=Math.max(1,Math.round(ih*s));
      c.getContext('2d').drawImage(src,0,0,c.width,c.height);res(c)}
    if(window.createImageBitmap){createImageBitmap(file,{imageOrientation:'from-image'}).then(function(b){fin(b,b.width,b.height);if(b.close)b.close()}).catch(viaImg)}else viaImg();
    function viaImg(){var u=URL.createObjectURL(file),im=new Image();im.onload=function(){fin(im,im.naturalWidth,im.naturalHeight);URL.revokeObjectURL(u)};im.onerror=function(){URL.revokeObjectURL(u);rej(new Error('decode'))};im.src=u}
  })}

/* ---------------- document craft: fictional VCPD paperwork ---------------- */
var STAT={ /* fictional Leonida Penal Code (LPC) sections: [section, class] */
  watercraft:['327.33(1)','F3'],airboat:['327.39(2)','M1'],exotic:['812.014(2)(a)','F2'],heli:['316.1935(4)(a)','F2'],hitrun:['316.027(2)(b)','F3'],
  racing:['316.191(2)','M1'],plates:['320.261','F3'],trespass:['810.09(1)(a)','M2'],robbery:['812.13(2)(a)','F1'],bank:['777.04(3)','F1'],
  vandal:['806.13(1)(b)','F3'],jewel:['810.02(3)(c)','F2'],gator:['379.2431(1)','F3'],fishing:['379.401(2)','M2'],smuggle:['893.135(1)','F1'],
  club:['877.03','M2'],assault:['784.07(2)(a)','F3'],jail:['944.40','F2'],fraud:['831.08','F3']};
var PREC={'Vice City':['Vice Beach Division','Downtown Vice Precinct'],'Leonida Keys':['Leonida Keys Detachment'],'Grassrivers':['Grassrivers Task Force'],'Port Gellhorn':['Port Gellhorn Substation'],'Ambrosia':['Ambrosia County Unit'],'Mount Kalaga':['Mount Kalaga Highland Patrol']};
var STY={
  bolo:{paper:'#f4f2ec',ink:'#131b29',lab:'#58636f',line:'rgba(17,28,45,.66)',soft:'rgba(17,28,45,.2)',acc:'#111c2d',red:'#a31d1d',star:'#a31d1d',stamp:'#b3201f',valF:DISP,labF:MONO,txF:SANS,txW:'600',tint:'rgba(17,28,45,.055)',cell:'rgba(255,255,255,.34)'},
  'case':{paper:'#e8dec8',ink:'#2b2620',lab:'#8a2a22',line:'rgba(58,44,24,.62)',soft:'rgba(58,44,24,.26)',acc:'#8f1d1d',red:'#8f1d1d',star:'#8f1d1d',stamp:'#a3151b',valF:MONO,labF:MONO,txF:MONO,txW:'700',tint:'rgba(58,44,24,.07)',cell:'rgba(255,250,235,.16)'},
  mdt:{paper:'#0d1117',ink:'#ebe6d6',lab:'#a8935a',line:'rgba(216,184,120,.44)',soft:'rgba(216,184,120,.15)',acc:'#d8b878',red:'#e5574b',star:'#d8b878',stamp:'#e0483c',valF:MONO,labF:MONO,txF:MONO,txW:'600',tint:'rgba(216,184,120,.07)',cell:'rgba(255,255,255,.018)'}
};
var LAYOUT={
  p:{H:1350,hb:128,strip:28,banner:52,gap:24,ph:{x:56,y:204,w:332,h:432,pc:58},fv:30,fa:40,fl:12.5,chY:668,chRow:38,chMax:7,chFont:21,stFont:16,rw:{y:1014,h:124,amt:66},ftY:1170,sR:13},
  s:{H:1080,hb:108,strip:26,banner:42,gap:22,ph:{x:56,y:172,w:280,h:336,pc:48},fv:25,fa:32,fl:11.5,chY:530,chRow:32,chMax:6,chFont:19,stFont:14.5,rw:{y:796,h:104,amt:54},ftY:926,sR:11}
};
function hash32(s){var h=2166136261;s=String(s);for(var i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}return h>>>0}
function hx(n,l){var s=(n>>>0).toString(16).toUpperCase();while(s.length<l)s='0'+s;return s.slice(-l)}
function caseNum(){return pad(hash32(clean(state.alias,22).toUpperCase()+'|'+state.dist)%10000,4)}
function plateNo(){var h=hash32((state.car||'')+'|'+clean(state.alias,22).toUpperCase()+'|plate');return 'LEO-'+pad(h%1000,3)+String.fromCharCode(65+((h>>>11)%26))}
function caseHash(){var s=caseNo()+'|'+state.charges.join(',')+'|'+state.stars+'|'+state.plat+'|'+state.car;return hx(hash32(s),4)+'-'+hx(hash32(s+'#'),4)+'-'+hx(hash32('#'+s),4)}
function precinct(){var a=PREC[state.dist]||['VCPD Central Division'];return a[state.seed%a.length]}
function issuedTime(){var r=rng(state.seed*17+3),h=6+Math.floor(r()*16),m=Math.floor(r()*60);return pad(h,2)+':'+pad(m,2)}
function issuedStr(){return TODAYD+' \u00B7 '+issuedTime()}
function statCode(id){var s=STAT[id];return s?'LPC \u00A7 '+s[0]:'LPC \u00A7 \u2014'}
function bannerInfo(){var s=state.stars;
  if(s<=2)return{t:'ADVISORY \u2014 PERSON OF INTEREST',c:'#b98a2c',d:'#7a5a14',ink:'#1c1506',lt:'#ecc468'};
  if(s===3)return{t:'PRIORITY BOLO \u2014 APPROACH WITH CAUTION',c:'#c4501e',d:'#7e2f0e',ink:'#fff7ee',lt:'#ff935a'};
  return{t:'HIGH PRIORITY BOLO \u2014 ARMED & DANGEROUS',c:'#9e1b1b',d:'#5a0c0c',ink:'#fff4ef',lt:'#ff625a'}}
function fitText(t,wt,fam,start,min,maxW,sp){var s=fitSize(t,wt,fam,start,min,maxW,sp);
  if(tw(t,sp)<=maxW)return t;var o=t;while(o.length>2&&tw(o+'\u2026',sp)>maxW)o=o.slice(0,-1);return o.replace(/\s+$/,'')+'\u2026'}
function hline(x1,x2,y,col,lw){ctx.strokeStyle=col;ctx.lineWidth=lw||1;ctx.beginPath();ctx.moveTo(x1,Math.round(y)+.5);ctx.lineTo(x2,Math.round(y)+.5);ctx.stroke()}
function vline(x,y1,y2,col,lw){ctx.strokeStyle=col;ctx.lineWidth=lw||1;ctx.beginPath();ctx.moveTo(Math.round(x)+.5,y1);ctx.lineTo(Math.round(x)+.5,y2);ctx.stroke()}
function box(x,y,w,h,col,lw){ctx.strokeStyle=col;ctx.lineWidth=lw||1;ctx.strokeRect(Math.round(x)+.5,Math.round(y)+.5,Math.round(w),Math.round(h))}

/* police star badge / seal, drawn as vectors */
function seal(cx,cy,R,fg,fill,bg){
  ctx.save();ctx.strokeStyle=fg;ctx.fillStyle=fg;
  if(fill){ctx.fillStyle=fill;ctx.beginPath();ctx.arc(cx,cy,R,0,6.2832);ctx.fill();ctx.fillStyle=fg}
  ctx.lineWidth=Math.max(1.6,R*.07);ctx.beginPath();ctx.arc(cx,cy,R,0,6.2832);ctx.stroke();
  ctx.lineWidth=Math.max(1,R*.026);ctx.beginPath();ctx.arc(cx,cy,R*.88,0,6.2832);ctx.stroke();
  for(var t=0;t<48;t++){var a=t*Math.PI/24;ctx.beginPath();ctx.moveTo(cx+Math.cos(a)*R*.88,cy+Math.sin(a)*R*.88);ctx.lineTo(cx+Math.cos(a)*R*(t%4?.82:.78),cy+Math.sin(a)*R*(t%4?.82:.78));ctx.stroke()}
  var n=7,Ro=R*.7,Ri=R*.3,i;ctx.beginPath();
  for(i=0;i<n*2;i++){var ang=-Math.PI/2+i*Math.PI/n,rr=i%2?Ri:Ro;ctx.lineTo(cx+Math.cos(ang)*rr,cy+Math.sin(ang)*rr)}ctx.closePath();ctx.fill();
  for(i=0;i<n;i++){var a2=-Math.PI/2+i*2*Math.PI/n;ctx.beginPath();ctx.arc(cx+Math.cos(a2)*(Ro+R*.02),cy+Math.sin(a2)*(Ro+R*.02),R*.062,0,6.2832);ctx.fill()}
  ctx.fillStyle=bg;ctx.beginPath();ctx.arc(cx,cy,R*.27,0,6.2832);ctx.fill();
  ctx.lineWidth=Math.max(1,R*.03);ctx.strokeStyle=fg;ctx.beginPath();ctx.arc(cx,cy,R*.27,0,6.2832);ctx.stroke();
  star(cx,cy+R*.01,R*.17,R*.07);ctx.fillStyle=fg;ctx.fill();ctx.restore()}
function hazard(x,y,w,h,c1,c2){ctx.save();ctx.beginPath();ctx.rect(x,y,w,h);ctx.clip();ctx.fillStyle=c1;ctx.fillRect(x,y,w,h);ctx.fillStyle=c2;
  for(var i=-h;i<w+h;i+=h*.9){ctx.beginPath();ctx.moveTo(x+i,y+h);ctx.lineTo(x+i+h*.45,y+h);ctx.lineTo(x+i+h*.45+h,y);ctx.lineTo(x+i+h,y);ctx.closePath();ctx.fill()}ctx.restore()}

/* Code 39 barcode (real encoding) */
var C39={'0':'nnnwwnwnn','1':'wnnwnnnnw','2':'nnwwnnnnw','3':'wnwwnnnnn','4':'nnnwwnnnw','5':'wnnwwnnnn','6':'nnwwwnnnn','7':'nnnwnnwnw','8':'wnnwnnwnn','9':'nnwwnnwnn','A':'wnnnnwnnw','B':'nnwnnwnnw','C':'wnwnnwnnn','D':'nnnnwwnnw','E':'wnnnwwnnn','F':'nnwnwwnnn','G':'nnnnnwwnw','H':'wnnnnwwnn','I':'nnwnnwwnn','J':'nnnnwwwnn','K':'wnnnnnnww','L':'nnwnnnnww','M':'wnwnnnnwn','N':'nnnnwnnww','O':'wnnnwnnwn','P':'nnwnwnnwn','Q':'nnnnnnwww','R':'wnnnnnwwn','S':'nnwnnnwwn','T':'nnnnwnwwn','U':'wwnnnnnnw','V':'nwwnnnnnw','W':'wwwnnnnnn','X':'nwnnwnnnw','Y':'wwnnwnnnn','Z':'nwwnwnnnn','-':'nwnnnnwnw','*':'nwnnwnwnn'};
function barcode(txt,x,y,h,col){var s='*'+txt+'*',cx=x,N=2,Wd=5,i,j;ctx.fillStyle=col;
  for(i=0;i<s.length;i++){var p=C39[s[i]];if(!p)continue;for(j=0;j<9;j++){var wv=p[j]==='w'?Wd:N;if(j%2===0)ctx.fillRect(cx,y,wv,h);cx+=wv}cx+=N}
  return cx-x}

/* ink stamp: rotated, with a worn-ink mask */
function drawStamp(lines,cx,cy,ang,size,color,alpha,o){
  o=o||{};tiles();if(typeof lines==='string')lines=[lines];
  var sp=o.sp==null?5:o.sp,pd=o.pad==null?20:o.pad,fam=o.fam||DISP,wt=o.wt||'800',m;
  function meas(){m=0;setFont(wt,size,fam);lines.forEach(function(t){m=Math.max(m,tw(t,sp))})}
  meas();if(o.maxW){while(size>12&&m+pd*2>o.maxW){size-=1;meas()}}
  var lh=size*1.08,wd=m+pd*2,ht=lh*lines.length+pd*.9;if(o.right)cx=o.right-wd/2-6;
  var oc=document.createElement('canvas');oc.width=Math.ceil(wd+16);oc.height=Math.ceil(ht+16);var c2=oc.getContext('2d'),save=ctx;ctx=c2;
  ctx.strokeStyle=color;ctx.fillStyle=color;
  if(!o.bare){ctx.lineWidth=Math.max(3,size*.1);rrect(8,8,wd,ht,5);ctx.stroke();ctx.lineWidth=1.4;rrect(8+size*.2,8+size*.2,wd-size*.4,ht-size*.4,3);ctx.stroke()}
  setFont(wt,size,fam);ctx.fillStyle=color;
  lines.forEach(function(t,i){tracked(t,8+wd/2,8+pd*.45+lh*(i+.82),sp,'center')});
  ctx.globalCompositeOperation='destination-out';ctx.fillStyle=ctx.createPattern(maskTile,'repeat');ctx.fillRect(0,0,oc.width,oc.height);
  ctx=save;
  ctx.save();ctx.translate(cx,cy);ctx.rotate(ang);ctx.globalAlpha=alpha;ctx.drawImage(oc,-oc.width/2,-oc.height/2);ctx.restore();
  return{w:wd,h:ht}}

function paperclip(x,y,s,ang){ctx.save();ctx.translate(x,y);ctx.rotate(ang);ctx.lineCap='round';ctx.lineJoin='round';
  function path(){ctx.beginPath();ctx.moveTo(0,s*.42);ctx.lineTo(0,-s*.36);ctx.arc(s*.13,-s*.36,s*.13,Math.PI,0);ctx.lineTo(s*.26,s*.34);ctx.arc(s*.03,s*.34,s*.23,0,Math.PI);ctx.lineTo(-s*.2,-s*.2);ctx.arc(-s*.06,-s*.2,s*.14,Math.PI,0);ctx.lineTo(s*.08,s*.2)}
  ctx.strokeStyle='rgba(30,22,10,.35)';ctx.lineWidth=s*.065;ctx.translate(2.5,3.5);path();ctx.stroke();ctx.translate(-2.5,-3.5);
  ctx.strokeStyle='#8b9097';ctx.lineWidth=s*.058;path();ctx.stroke();
  ctx.strokeStyle='#dfe3e8';ctx.lineWidth=s*.022;ctx.translate(-s*.012,-s*.012);path();ctx.stroke();ctx.restore()}

/* ---------------- background & paper ---------------- */
function drawBackground(H,r,L){
  var T=state.theme,S=STY[T],i,bb=L.hb+L.banner;
  if(T==='bolo'){
    var g=ctx.createLinearGradient(0,0,W*.35,H);g.addColorStop(0,'#f7f5f0');g.addColorStop(1,'#f0ede3');ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
    for(i=0;i<10;i++){var bx=r()*W,by=r()*H,br=120+r()*300,bg=ctx.createRadialGradient(bx,by,0,bx,by,br);bg.addColorStop(0,'rgba(140,116,70,'+(.035+r()*.04)+')');bg.addColorStop(1,'rgba(140,116,70,0)');ctx.fillStyle=bg;ctx.fillRect(0,0,W,H)}
    ctx.lineWidth=1;for(i=0;i<260;i++){ctx.strokeStyle='rgba(110,92,60,'+(.035+r()*.05)+')';var fx=r()*W,fy=r()*H,fl=6+r()*22,fa=r()*6.28;ctx.beginPath();ctx.moveTo(fx,fy);ctx.lineTo(fx+Math.cos(fa)*fl,fy+Math.sin(fa)*fl);ctx.stroke()}
    ctx.strokeStyle=S.acc;ctx.lineWidth=3;ctx.strokeRect(18.5,bb+10.5,W-37,H-bb-29);ctx.lineWidth=1;ctx.strokeRect(25.5,bb+17.5,W-51,H-bb-43)}
  else if(T==='case'){
    var g2=ctx.createLinearGradient(0,0,W*.5,H);g2.addColorStop(0,'#eadfc8');g2.addColorStop(1,'#dfd2b5');ctx.fillStyle=g2;ctx.fillRect(0,0,W,H);
    for(i=0;i<12;i++){var cx2=r()*W,cy2=r()*H,cr=140+r()*320,cg=ctx.createRadialGradient(cx2,cy2,0,cx2,cy2,cr);cg.addColorStop(0,'rgba(120,86,34,'+(.05+r()*.06)+')');cg.addColorStop(1,'rgba(120,86,34,0)');ctx.fillStyle=cg;ctx.fillRect(0,0,W,H)}
    ctx.lineWidth=1;for(i=0;i<420;i++){ctx.strokeStyle=r()<.5?'rgba(96,66,24,'+(.05+r()*.07)+')':'rgba(255,246,220,'+(.08+r()*.1)+')';var ffx=r()*W,ffy=r()*H,ffl=8+r()*30,ffa=r()*6.28;ctx.beginPath();ctx.moveTo(ffx,ffy);ctx.quadraticCurveTo(ffx+Math.cos(ffa)*ffl*.5+r()*6,ffy+Math.sin(ffa)*ffl*.5+r()*6,ffx+Math.cos(ffa)*ffl,ffy+Math.sin(ffa)*ffl);ctx.stroke()}
    /* faint coffee ring in the lower-left margin */
    ctx.save();ctx.strokeStyle='rgba(98,62,22,.10)';ctx.lineWidth=5;ctx.beginPath();ctx.arc(W-64,H-30,50,.3,5.7);ctx.stroke();ctx.lineWidth=1.5;ctx.strokeStyle='rgba(98,62,22,.14)';ctx.beginPath();ctx.arc(W-64,H-30,53,.5,5.3);ctx.stroke();ctx.restore();
    ctx.strokeStyle=S.line;ctx.lineWidth=2;ctx.strokeRect(22.5,bb+12.5,W-45,H-bb-34)}
  else{
    var g3=ctx.createLinearGradient(0,0,0,H);g3.addColorStop(0,'#131820');g3.addColorStop(1,'#0d1117');ctx.fillStyle=g3;ctx.fillRect(0,0,W,H);
    var rg=ctx.createRadialGradient(W*.85,140,10,W*.85,140,780);rg.addColorStop(0,'rgba(216,184,120,.09)');rg.addColorStop(1,'rgba(216,184,120,0)');ctx.fillStyle=rg;ctx.fillRect(0,0,W,H);
    ctx.strokeStyle='rgba(216,184,120,.045)';ctx.lineWidth=1;for(i=0;i<W;i+=36){ctx.beginPath();ctx.moveTo(i+.5,0);ctx.lineTo(i+.5,H);ctx.stroke()}for(i=0;i<H;i+=36){ctx.beginPath();ctx.moveTo(0,i+.5);ctx.lineTo(W,i+.5);ctx.stroke()}
    ctx.strokeStyle=S.line;ctx.lineWidth=1.5;ctx.strokeRect(18.5,bb+10.5,W-37,H-bb-29);
    ctx.strokeStyle=S.acc;ctx.lineWidth=3;[[18,bb+10,1,1],[W-18,bb+10,-1,1],[18,H-19,1,-1],[W-18,H-19,-1,-1]].forEach(function(c){ctx.beginPath();ctx.moveTo(c[0],c[1]+c[3]*22);ctx.lineTo(c[0],c[1]);ctx.lineTo(c[0]+c[2]*22,c[1]);ctx.stroke()})}
}

/* ---------------- header, caution banner ---------------- */
function drawHeader(L){
  var T=state.theme,S=STY[T],hbm=L.hb-L.strip,p=L.H>1200,R,i;
  if(T==='bolo'||T==='mdt'){
    var navy=T==='bolo'?'#111c2d':'#080b10',gold=T==='bolo'?'#d9bd7c':'#d8b878';
    ctx.fillStyle=navy;ctx.fillRect(0,0,W,hbm);
    if(T==='bolo'){var hg=ctx.createLinearGradient(0,0,0,hbm);hg.addColorStop(0,'rgba(255,255,255,.07)');hg.addColorStop(1,'rgba(255,255,255,0)');ctx.fillStyle=hg;ctx.fillRect(0,0,W,hbm)}
    else{ctx.strokeStyle='rgba(216,184,120,.05)';ctx.lineWidth=1;for(i=0;i<hbm;i+=3){ctx.beginPath();ctx.moveTo(0,i+.5);ctx.lineTo(W,i+.5);ctx.stroke()}}
    ctx.fillStyle=T==='bolo'?'#0a1220':'#05070a';ctx.fillRect(0,hbm,W,L.strip);
    ctx.fillStyle=gold;ctx.fillRect(0,hbm,W,2);ctx.fillRect(0,L.hb-2,W,2);
    R=hbm*.38;seal(56+R,hbm/2,R,gold,navy,navy);
    var tx=56+R*2+22,rbW=p?236:204,t1,y1=hbm*.55,y2=hbm*.84;
    if(T==='bolo'){
      ctx.fillStyle='#f5f1e6';fitSize('VICE CITY POLICE DEPARTMENT','800',DISP,p?46:38,24,W-56-rbW-tx,2.4);tracked('VICE CITY POLICE DEPARTMENT',tx,y1,2.4,'left');
      ctx.fillStyle=gold;setFont('800',p?26:21,DISP);tracked('BOLO \u2014 BE ON THE LOOKOUT',tx,y2,p?6:5,'left')}
    else{
      ctx.fillStyle=gold;fitSize('VCPD CAD / MDT // ACTIVE BOLO RECORD','800',MONO,p?27:21,14,W-56-rbW-tx,1.4);tracked('VCPD CAD / MDT // ACTIVE BOLO RECORD',tx,y1,1.4,'left');
      ctx.fillStyle='#8f98a4';setFont('600',p?14:12,MONO);tracked('MOBILE DATA TERMINAL \u00B7 BOLO BROADCAST \u00B7 ALL UNITS',tx,y2,2,'left')}
    ctx.textAlign='right';setFont('700',p?12:11,MONO);ctx.fillStyle=T==='bolo'?'#a9b4c4':'#8f98a4';tracked(T==='bolo'?'BULLETIN NO.':'RECORD ID',W-56,hbm*.36,3,'right');
    ctx.fillStyle=T==='bolo'?'#f5f1e6':gold;fitSize(caseNo(),'800',MONO,p?29:23,14,rbW,1);tracked(caseNo(),W-56,hbm*.68,1,'right');
    setFont('600',p?12:11,MONO);ctx.fillStyle=T==='bolo'?'#a9b4c4':'#8f98a4';tracked(T==='bolo'?'ISSUED '+TODAYD:'\u25CF LINK SECURE',W-56,hbm*.9,2,'right');
    setFont('700',p?13.5:12,MONO);ctx.fillStyle=T==='bolo'?'#cdd5e1':gold;
    tracked('STATE OF LEONIDA \u2022 CRIMINAL INVESTIGATIONS BUREAU',56,hbm+L.strip*.67,p?3:2.4,'left');
    setFont('600',p?12:11,MONO);ctx.fillStyle=T==='bolo'?'#8f9db2':'#8f98a4';tracked(T==='bolo'?'LAW ENFORCEMENT DISTRIBUTION':'CAD LINK 04',W-56,hbm+L.strip*.67,2.4,'right');
  } else { /* detective case file: folder tab and typed header */
    var bandH=p?46:38;
    var bg=ctx.createLinearGradient(0,0,0,bandH);bg.addColorStop(0,'#b5a273');bg.addColorStop(1,'#c9b88b');ctx.fillStyle=bg;ctx.fillRect(0,0,W,bandH);
    ctx.fillStyle='rgba(60,40,10,.22)';ctx.fillRect(0,bandH,W,3);
    var tbx=56,tbw=p?440:380,tby=p?6:5;
    ctx.save();ctx.shadowColor='rgba(50,34,10,.35)';ctx.shadowBlur=8;ctx.fillStyle='#e6dbc2';ctx.beginPath();ctx.moveTo(tbx,bandH+4);ctx.lineTo(tbx+14,tby+8);ctx.quadraticCurveTo(tbx+16,tby,tbx+30,tby);ctx.lineTo(tbx+tbw-30,tby);ctx.quadraticCurveTo(tbx+tbw-16,tby,tbx+tbw-14,tby+8);ctx.lineTo(tbx+tbw,bandH+4);ctx.closePath();ctx.fill();ctx.restore();
    ctx.strokeStyle='rgba(60,40,10,.4)';ctx.lineWidth=1.5;ctx.beginPath();ctx.moveTo(tbx,bandH+3);ctx.lineTo(tbx+14,tby+8);ctx.quadraticCurveTo(tbx+16,tby,tbx+30,tby);ctx.lineTo(tbx+tbw-30,tby);ctx.quadraticCurveTo(tbx+tbw-16,tby,tbx+tbw-14,tby+8);ctx.lineTo(tbx+tbw,bandH+3);ctx.stroke();
    ctx.fillStyle='#e6dbc2';ctx.fillRect(tbx+1,bandH-1,tbw-2,6);
    ctx.fillStyle='#9b1c1c';fitSize('CASE FILE #'+caseNo(),'800',MONO,p?22:19,12,tbw-40,3);tracked('CASE FILE #'+caseNo(),tbx+tbw/2,tby+(bandH-tby)*.72+(p?2:1),3,'center');
    R=(L.hb-bandH)*.36;seal(56+R,bandH+(L.hb-bandH)*.5-2,R,'#2b2620',null,'#e4d9bf');
    var tx2=56+R*2+22,a=L.hb-bandH,yy1=bandH+a*.5,yy2=bandH+a*.76;
    ctx.fillStyle='#231f19';fitSize('VICE CITY POLICE DEPARTMENT','800',MONO,p?31:25,16,W-56-tx2-250,2.4);tracked('VICE CITY POLICE DEPARTMENT',tx2,yy1,2.4,'left');
    setFont('700',p?14.5:12.5,MONO);ctx.fillStyle='#4a4234';tracked('CRIMINAL INVESTIGATIONS BUREAU \u2022 STATE OF LEONIDA',tx2,yy2,2,'left');
    hline(56,W-56,L.hb-12,S.line,2);hline(56,W-56,L.hb-8,S.line,1);
    setFont('700',p?13:11.5,MONO);ctx.fillStyle='#8f1d1d';tracked('DETECTIVE CASE FILE',W-56,yy1-(p?4:2),2.4,'right');
    setFont('700',p?12:11,MONO);ctx.fillStyle='#4a4234';tracked('STATUS: OPEN \u2014 BOLO ISSUED',W-56,yy2,1.6,'right');
  }
}
function drawBanner(L){
  var T=state.theme,b=bannerInfo(),y=L.hb,h=L.banner,p=L.H>1200;
  var hz=p?104:84,tx=W/2;
  if(T==='mdt'){
    ctx.fillStyle='rgba(0,0,0,.5)';ctx.fillRect(0,y,W,h);
    ctx.fillStyle=b.c;ctx.globalAlpha=.2;ctx.fillRect(0,y,W,h);ctx.globalAlpha=1;
    ctx.fillStyle=b.c;ctx.fillRect(0,y,8,h);ctx.fillRect(W-8,y,8,h);hline(0,W,y+h-1,b.c,2);
    ctx.fillStyle=b.lt}
  else{
    if(T==='case'){ctx.fillStyle=b.c;ctx.globalAlpha=.94;ctx.fillRect(0,y,W,h);ctx.globalAlpha=1;ctx.fillStyle='rgba(255,240,200,.05)';ctx.fillRect(0,y,W,h*.5)}
    else{ctx.fillStyle=b.c;ctx.fillRect(0,y,W,h)}
    hazard(0,y,hz-30,h,b.c,b.d);hazard(W-hz+30,y,hz-30,h,b.c,b.d);
    ctx.fillStyle='rgba(0,0,0,.18)';ctx.fillRect(0,y+h-3,W,3);
    ctx.fillStyle=b.ink}
  fitSize(b.t,'800',DISP,p?33:27,16,W-2*hz-20,p?4:3.2);tracked(b.t,tx,y+h*.5+(p?11.5:9.5),p?4:3.2,'center')}

/* ---------------- booking mugshot frame with height chart ---------------- */
function heightChart(x,yb,yt,w,tone,sw){
  var lo=60,hi=77,ppi=(yb-yt)/(hi-lo),i,ty,lab,fs=Math.max(11,Math.round(ppi*.6));
  ctx.lineWidth=1.5;
  for(i=lo+1;i<=hi;i++){ty=Math.round(yb-(i-lo)*ppi)+.5;var major=i>=66&&i<=76&&i%2===0;
    if(major){ctx.strokeStyle=tone.maj;ctx.globalAlpha=sw?.35:.42;ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(x,ty);ctx.lineTo(x+w,ty);ctx.stroke();ctx.globalAlpha=1;ctx.lineWidth=2;
      ctx.beginPath();ctx.moveTo(x,ty);ctx.lineTo(x+34,ty);ctx.moveTo(x+w,ty);ctx.lineTo(x+w-34,ty);ctx.stroke();
      lab=Math.floor(i/12)+"'"+(i%12)+'"';setFont('800',fs,MONO);ctx.fillStyle=tone.txt;ctx.textAlign='left';ctx.fillText(lab,x+40,ty+fs*.34);ctx.textAlign='right';ctx.fillText(lab,x+w-40,ty+fs*.34);ctx.lineWidth=1.5}
    else{ctx.strokeStyle=tone.min;ctx.beginPath();ctx.moveTo(x,ty);ctx.lineTo(x+16,ty);ctx.moveTo(x+w,ty);ctx.lineTo(x+w-16,ty);ctx.stroke()}}
}
function drawPhoto(L){
  var B=L.ph,x=B.x,y=B.y,w=B.w,h=B.h,pc=B.pc,T=state.theme,S=STY[T],p=L.H>1200,yb=y+h-pc,yt=y+8,cx=x+w/2,i,stampY=y+h*.2;
  ctx.save();
  if(T==='case'){var rx=x+w/2,ry=y+h/2;ctx.translate(rx,ry);ctx.rotate(-.014);ctx.translate(-rx,-ry);
    ctx.save();ctx.shadowColor='rgba(40,26,8,.45)';ctx.shadowBlur=16;ctx.shadowOffsetY=7;ctx.fillStyle='#f4efe2';ctx.fillRect(x-11,y-11,w+22,h+22);ctx.restore()}
  ctx.save();ctx.beginPath();ctx.rect(x,y,w,h);ctx.clip();
  var tone=T==='mdt'?{maj:'#d8b878',min:'rgba(216,184,120,.7)',txt:'rgba(216,184,120,.92)'}:T==='case'?{maj:'#2b2113',min:'rgba(43,33,19,.7)',txt:'rgba(43,33,19,.86)'}:{maj:'#101826',min:'rgba(16,24,38,.7)',txt:'rgba(16,24,38,.88)'};
  if(photo){ctx.drawImage(gradePhoto(w,h),x,y);if(T!=='mdt'){tone={maj:'#ffffff',min:'rgba(255,255,255,.75)',txt:'rgba(255,255,255,.92)'}}
    ctx.save();ctx.shadowColor='rgba(0,0,0,.7)';ctx.shadowBlur=3;heightChart(x,yb,yt,w,tone,true);ctx.restore()}
  else{
    var bg=ctx.createLinearGradient(0,y,0,y+h);
    if(T==='mdt'){bg.addColorStop(0,'#1d232b');bg.addColorStop(1,'#10141a')}else if(T==='case'){bg.addColorStop(0,'#d9d0bb');bg.addColorStop(1,'#bdb39b')}else{bg.addColorStop(0,'#d3d7d9');bg.addColorStop(1,'#a9afb3')}
    ctx.fillStyle=bg;ctx.fillRect(x,y,w,h);
    var fl=ctx.createRadialGradient(cx,y+h*.4,w*.1,cx,y+h*.4,w*.9);fl.addColorStop(0,T==='mdt'?'rgba(216,184,120,.10)':'rgba(255,255,255,.4)');fl.addColorStop(1,'rgba(255,255,255,0)');ctx.fillStyle=fl;ctx.fillRect(x,y,w,h);
    ctx.strokeStyle=T==='mdt'?'rgba(216,184,120,.12)':'rgba(30,40,50,.12)';ctx.lineWidth=2;[.3,.74].forEach(function(f){ctx.beginPath();ctx.moveTo(Math.round(x+w*f),y);ctx.lineTo(Math.round(x+w*f),yb);ctx.stroke()});
    heightChart(x,yb,yt,w,tone,false);
    /* silhouette, head top set against the chart */
    var ppi=(yb-yt)/17,hin=70+(state.seed%4),top=yb-(hin-60)*ppi,rxh=w*.135,ryh=rxh*1.28,hy=top+ryh,hb=hy+ryh,shY=hb+ryh*.2;stampY=yt+(top-yt)*.5+(p?4:2);
    var sg=ctx.createLinearGradient(0,top,0,y+h);
    if(T==='mdt'){sg.addColorStop(0,'#46515e');sg.addColorStop(1,'#232a33')}else if(T==='case'){sg.addColorStop(0,'#5a5244');sg.addColorStop(1,'#322d24')}else{sg.addColorStop(0,'#4b535b');sg.addColorStop(1,'#272c32')}
    ctx.fillStyle=sg;ctx.beginPath();
    ctx.moveTo(x+w*.02,y+h+8);ctx.bezierCurveTo(x+w*.04,shY+ryh*1.1,x+w*.2,shY+ryh*.12,cx-rxh*.7,shY-ryh*.06);ctx.lineTo(cx-rxh*.5,hb-ryh*.34);ctx.lineTo(cx+rxh*.5,hb-ryh*.34);ctx.lineTo(cx+rxh*.7,shY-ryh*.06);ctx.bezierCurveTo(x+w*.8,shY+ryh*.12,x+w*.96,shY+ryh*1.1,x+w*.98,y+h+8);ctx.closePath();ctx.fill();
    ctx.beginPath();ctx.ellipse(cx,hy,rxh,ryh,0,0,6.2832);ctx.fill();
    ctx.beginPath();ctx.ellipse(cx-rxh*.97,hy+ryh*.1,rxh*.13,ryh*.2,0,0,6.2832);ctx.ellipse(cx+rxh*.97,hy+ryh*.1,rxh*.13,ryh*.2,0,0,6.2832);ctx.fill();
    var rim=ctx.createLinearGradient(cx-rxh,0,cx+rxh,0);rim.addColorStop(0,'rgba(255,255,255,.13)');rim.addColorStop(.35,'rgba(255,255,255,0)');ctx.fillStyle=rim;ctx.beginPath();ctx.ellipse(cx,hy,rxh,ryh,0,0,6.2832);ctx.fill();
    var vg=ctx.createRadialGradient(cx,y+h*.45,w*.25,cx,y+h*.45,h*.8);vg.addColorStop(0,'rgba(0,0,0,0)');vg.addColorStop(1,T==='mdt'?'rgba(0,0,0,.5)':'rgba(30,24,16,.22)');ctx.fillStyle=vg;ctx.fillRect(x,y,w,h)}
  /* booking placard strip */
  var pb=T==='mdt'?'#0a0d11':T==='case'?'#efe9d8':'#ece9df',pf=T==='mdt'?'#d8b878':'#14181f';
  ctx.fillStyle=pb;ctx.fillRect(x,yb,w,pc);hline(x,x+w,yb,T==='mdt'?'#d8b878':'#14181f',2);
  ctx.fillStyle=pf;var l1='VCPD BOOKING \u2022 #26-'+caseNum();fitSize(l1,'800',MONO,pc*.36,11,w-24,1.4);tracked(l1,cx,yb+pc*.46,1.4,'center');
  setFont('700',Math.max(10,pc*.22),MONO);ctx.globalAlpha=.78;tracked('LEONIDA CRIMINAL ID \u2022 '+TODAYD,cx,yb+pc*.83,1.2,'center');ctx.globalAlpha=1;
  ctx.restore();
  /* frame */
  if(T==='mdt'){box(x-2,y-2,w+4,h+4,'#d8b878',2);ctx.strokeStyle='#d8b878';ctx.lineWidth=3;[[x-8,y-8,1,1],[x+w+8,y-8,-1,1],[x-8,y+h+8,1,-1],[x+w+8,y+h+8,-1,-1]].forEach(function(c){ctx.beginPath();ctx.moveTo(c[0],c[1]+c[3]*16);ctx.lineTo(c[0],c[1]);ctx.lineTo(c[0]+c[2]*16,c[1]);ctx.stroke()})}
  else if(T==='case'){box(x,y,w,h,'rgba(30,22,10,.55)',1.5)}
  else{box(x-2,y-2,w+4,h+4,'#111c2d',3)}
  /* stamps / clip */
  if(!photo){drawStamp(['NO BOOKING','PHOTO ON FILE'],cx,stampY,-.1,p?20:17,T==='mdt'?'#d8b878':T==='case'?'#7a2a22':'#6b2a2a',T==='mdt'?.5:.62,{sp:2.2,pad:12,fam:MONO,wt:'800',maxW:w-60})}
  if(T==='case')paperclip(x+w*.16,y-14,p?88:74,-.22);
  ctx.restore()}

/* ---------------- suspect descriptor grid ---------------- */
function drawFields(L){
  var T=state.theme,S=STY[T],B=L.ph,x0=B.x+B.w+L.gap,x1=W-56,wd=x1-x0,rh=B.h/6,y0=B.y,sd=shown(),p=L.H>1200;
  var plat=(state.plat==='Xbox'?'XBOX':state.plat)+(sd.tag?' \u2022 '+sd.tag.toUpperCase():'');
  var rows=[
    [['CASE / DOCKET NO.',caseNo(),.5],['ISSUED',issuedStr(),.5]],
    [['SUSPECT / ALIAS',sd.alias.toUpperCase(),1,'alias']],
    [['PRECINCT / DIVISION',precinct().toUpperCase(),.58],['UNIT / PLATFORM',plat,.42]],
    [['LAST KNOWN LOCATION',state.dist.toUpperCase()+' \u2022 SEEN '+lastSeenTime(),1]],
    [['ASSOCIATED VEHICLE',sd.car.toUpperCase(),1,'veh']],
    [['WANTED STATUS','',1,'stat']]];
  rows.forEach(function(row,ri){
    var cx=x0,y=y0+ri*rh;
    row.forEach(function(c,ci){
      var cw=ci===row.length-1?x1-cx:Math.round(wd*c[2]),ch=Math.round(rh);
      ctx.fillStyle=S.cell;ctx.fillRect(cx,y,cw,ch);
      box(cx,y,cw,ch,S.line,1.5);
      ctx.fillStyle=S.lab;setFont('700',L.fl,S.labF);tracked(c[0],cx+11,y+L.fl+7,2.2,'left');
      var by=y+ch-(p?14:11),maxW=cw-22,kind=c[3],size=kind==='alias'?L.fa:L.fv;
      ctx.fillStyle=S.ink;
      if(kind==='veh'){
        var pl=plateNo();setFont('800',p?19:16,MONO);var pw=tw(pl,1.5)+22,ph2=p?30:26;
        var px=cx+cw-11-pw,py=by-ph2+6;
        ctx.fillStyle=T==='mdt'?'#e9e5d6':'#f7f5ee';rrect(px,py,pw,ph2,4);ctx.fill();ctx.strokeStyle=T==='mdt'?'#d8b878':'#1a2230';ctx.lineWidth=2;rrect(px+.5,py+.5,pw-1,ph2-1,4);ctx.stroke();
        ctx.fillStyle='#17202e';setFont('800',p?19:16,MONO);tracked(pl,px+pw/2,py+ph2*.5+(p?6.5:5.5),1.5,'center');
        maxW=cw-22-pw-14;ctx.fillStyle=S.ink}
      if(kind==='stat'){
        var R=L.sR,gap=R*2+(p?7:5),sx=cx+11+R;
        for(var k=0;k<5;k++){star(sx+k*gap,by-R+2,R,R*.42);if(k<state.stars){ctx.fillStyle=S.star;ctx.fill();ctx.strokeStyle=S.star;ctx.lineWidth=1.5;ctx.stroke()}else{ctx.strokeStyle=S.lab;ctx.globalAlpha=.55;ctx.lineWidth=1.5;ctx.stroke();ctx.globalAlpha=1}}
        var sxe=sx+gap*4+R+16,st='LVL '+state.stars+'/5 \u2022 '+LV[state.stars-1].name.toUpperCase();
        ctx.fillStyle=S.ink;var tt=fitText(st,'800',S.valF,L.fv-4,13,x1-11-sxe,1);tracked(tt,sxe,by,1,'left');return}
      var txt=fitText(c[1],'800',S.valF,size,kind==='alias'?16:13,maxW,1);ctx.fillStyle=S.ink;tracked(txt,cx+11,by,1,'left');
      cx+=cw})});
}

/* ---------------- charges & Leonida Penal Code docket ---------------- */
function drawCharges(L){
  var T=state.theme,S=STY[T],p=L.H>1200,ids=state.charges.slice(),n=ids.length,x0=56,x1=W-56;
  var cN=x0,cS=x0+(p?46:42),cC=cS+(p?232:208),cK=x1-(p?188:170),cA=x1-(p?122:110);
  setFont('800',p?27:23,DISP);ctx.fillStyle=T==='mdt'?S.acc:S.ink;
  if(T==='case')ctx.fillStyle=S.ink;
  tracked('CHARGES & LEONIDA PENAL CODE DOCKET',x0,L.chY+(p?22:19),p?3.4:2.8,'left');
  setFont('700',p?14:12.5,MONO);ctx.fillStyle=S.lab;tracked(n+(n===1?' COUNT':' COUNTS')+' ON FILE',x1,L.chY+(p?20:17),2.4,'right');
  var hy=L.chY+(p?36:30),hh=p?28:25;
  if(T==='bolo'){ctx.fillStyle='#111c2d';ctx.fillRect(x0,hy,x1-x0,hh)}else if(T==='mdt'){ctx.fillStyle='rgba(216,184,120,.16)';ctx.fillRect(x0,hy,x1-x0,hh);hline(x0,x1,hy,S.acc,2)}else{ctx.fillStyle='rgba(58,44,24,.1)';ctx.fillRect(x0,hy,x1-x0,hh);hline(x0,x1,hy,S.ink,2)}
  var hc=T==='bolo'?'#f2eee2':T==='mdt'?S.acc:S.red;setFont('800',p?12.5:11.5,MONO);ctx.fillStyle=hc;var hty=hy+hh*.5+4.4,hsp=2.4;
  tracked('NO.',cN+10,hty,hsp,'left');tracked('STATUTE',cS+10,hty,hsp,'left');tracked('CHARGE / OFFENSE',cC+10,hty,hsp,'left');tracked('CLASS',(cK+cA)/2,hty,hsp,'center');tracked('BOUNTY',x1-12,hty,hsp,'right');
  var y0=hy+hh,rh=L.chRow,over=n>L.chMax,shownN=over?L.chMax-1:n,rows=L.chMax;
  for(var i=0;i<rows;i++){
    var y=y0+i*rh,base=y+rh*.5+(p?7.5:6.5);
    if(i%2===1){ctx.fillStyle=S.tint;ctx.fillRect(x0,y,x1-x0,rh)}
    hline(x0,x1,y+rh,S.soft,1);
    if(i===n&&n>0){setFont('700',p?13:11.5,MONO);ctx.fillStyle=S.lab;ctx.globalAlpha=.8;tracked('*** END OF DOCKET \u2014 NOTHING FOLLOWS ***',(cC+cK)/2,base,3,'center');ctx.globalAlpha=1}
    if(i>=n)continue;
    var label,amt,code,cls,idx;
    if(over&&i===shownN){var rest=ids.slice(shownN);label='+ '+rest.length+' additional counts on continuation sheet';amt=sumCharges(rest);code='LPC \u00A7 VARIOUS';cls='\u2014';idx='+'}
    else{var c=CHBY[ids[i]],st=STAT[ids[i]];label=c.label;amt=c.amt;code=statCode(ids[i]);cls=st?st[1]:'\u2014';idx=pad(i+1,2)}
    ctx.fillStyle=S.lab;setFont('700',p?15:13.5,MONO);tracked(idx,cN+10,base,1,'left');
    ctx.fillStyle=T==='mdt'?S.acc:S.red;setFont('800',L.stFont,MONO);tracked(code,cS+10,base,.4,'left');
    ctx.fillStyle=S.ink;var lt=fitText(label,S.txW,S.txF,L.chFont,12.5,cK-cC-18,0);setFont(S.txW,fitSize(label,S.txW,S.txF,L.chFont,12.5,cK-cC-18,0),S.txF);ctx.textAlign='left';ctx.fillText(lt,cC+10,base);
    ctx.fillStyle=S.lab;setFont('800',p?15:13.5,MONO);tracked(cls,(cK+cA)/2,base,1.2,'center');
    ctx.fillStyle=S.ink;setFont('800',p?21:18,MONO);ctx.textAlign='right';ctx.fillText(money(amt),x1-12,base)}
  if(!n){setFont('600',p?18:16,S.txF);ctx.fillStyle=S.lab;ctx.textAlign='left';ctx.fillText('NO CHARGES ON FILE \u2014 ADD COUNTS TO RAISE THE BOUNTY',cC-80+10,y0+rh*.5+7)}
  var yE=y0+rows*rh;hline(x0,x1,yE,S.ink,2);
  [cS,cC,cK,cA].forEach(function(vx){vline(vx,hy+hh,yE,S.soft,1)});
  box(x0,hy,x1-x0,yE-hy,S.line,1.5);
}

/* ---------------- reward box, stamps, footer ---------------- */
function drawReward(L){
  var T=state.theme,S=STY[T],p=L.H>1200,B=L.rw,x=56,w=p?640:628,y=B.y,h=B.h,b=bounty(),ax=x+26;
  ctx.save();
  if(T==='bolo'){ctx.fillStyle='#ebe6d4';ctx.fillRect(x,y,w,h);box(x,y,w,h,'#111c2d',3.5);box(x+7,y+7,w-14,h-14,'#111c2d',1)}
  else if(T==='case'){ctx.fillStyle='rgba(255,250,235,.28)';ctx.fillRect(x,y,w,h);box(x,y,w,h,S.ink,2.5);box(x+6,y+6,w-12,h-12,S.ink,1)}
  else{ctx.fillStyle='rgba(216,184,120,.07)';ctx.fillRect(x,y,w,h);box(x,y,w,h,S.acc,2);ctx.strokeStyle=S.acc;ctx.lineWidth=4;[[x,y,1,1],[x+w,y,-1,1],[x,y+h,1,-1],[x+w,y+h,-1,-1]].forEach(function(c){ctx.beginPath();ctx.moveTo(c[0],c[1]+c[3]*18);ctx.lineTo(c[0],c[1]);ctx.lineTo(c[0]+c[2]*18,c[1]);ctx.stroke()})}
  ctx.restore();
  setFont('800',p?15:13,MONO);ctx.fillStyle=T==='bolo'?'#a31d1d':S.red;if(T==='mdt')ctx.fillStyle=S.acc;tracked('REWARD / BOUNTY \u2022 USD',ax,y+(p?34:30),3,'left');
  var txt=b?money(b):'$0';fitSize(txt,'800',DISP,B.amt,38,w-52-(p?210:190),1);ctx.fillStyle=S.ink;if(T==='case')ctx.fillStyle='#231f19';
  ctx.textAlign='left';tracked(txt,ax,y+h-(p?30:26),1,'left');
  setFont('600',p?12:11,MONO);ctx.fillStyle=S.lab;tracked('LEVEL '+state.stars+' \u00D7'+multOf().toFixed(1)+' \u2022 '+state.charges.length+(state.charges.length===1?' COUNT':' COUNTS')+' \u2022 FOR INFO LEADING TO ARREST',ax,y+h-(p?12:10),1.1,'left');
  /* angled worn-ink stamp straddling the corner of the box, clear of all text */
  var st=T==='mdt'?'WARRANT ACTIVE':T==='case'?'OPEN CASE FILE':(state.stars>=4?'ACTIVE WARRANT':'BOLO ACTIVE'),sx=0;
  var col=T==='mdt'?'#e0483c':S.stamp;
  drawStamp(st,sx,y+h/2-2,-.14,p?58:46,col,T==='case'?.84:.88,{maxW:W-56-(x+w)+(p?50:40),right:W-40,sp:p?5:4,pad:p?20:16})}
function drawFooter(L){
  var T=state.theme,S=STY[T],p=L.H>1200,y=L.ftY,x=56,bh=p?58:50;
  hline(56,W-56,y-14,S.line,1.5);
  var bw=barcode('VC26'+caseNum(),x,y,bh,T==='mdt'?'#e4dfcf':'#14181f');
  setFont('700',p?12:11,MONO);ctx.fillStyle=S.lab;tracked(caseNo()+' \u2022 '+TODAYD,x,y+bh+(p?18:16),1.6,'left');
  var tx=x+bw+30,mw=W-56-tx;
  setFont('800',p?15:13.5,MONO);ctx.fillStyle=T==='mdt'?S.acc:S.red;if(T==='bolo')ctx.fillStyle='#111c2d';
  var l1='FICTIONAL GTA VI FAN BOLO BULLETIN \u2022 GATORLINEHQ.COM';fitSize(l1,'800',MONO,p?15:13.5,9,mw,1.6);tracked(l1,tx,y+(p?14:12),1.6,'left');
  setFont('600',p?12:11,MONO);ctx.fillStyle=S.lab;
  var l2=['NOT AFFILIATED WITH ROCKSTAR GAMES OR ANY REAL','POLICE DEPARTMENT. ALL NAMES, CHARGES, STATUTES AND','CASE DATA ARE INVENTED. NOT A REAL RECORD.'];
  l2.forEach(function(t,i){fitSize(t,'600',MONO,p?12:11,8,mw,1);tracked(t,tx,y+(p?36:32)+i*(p?18:16),1,'left')});
  setFont('700',p?12:11,MONO);ctx.fillStyle=S.ink;tracked('CASE HASH '+caseHash(),W-56,y+bh+(p?18:16),1.6,'right')}

/* ---------------- final surface: grain, wear, scanlines ---------------- */
function drawFinish(H,r,L){
  var T=state.theme,i;tiles();
  ctx.save();ctx.globalAlpha=T==='bolo'?.34:T==='case'?.62:.4;ctx.fillStyle=ctx.createPattern(grainTile,'repeat');ctx.fillRect(0,0,W,H);ctx.restore();
  ctx.save();
  if(T==='mdt'){ctx.strokeStyle='rgba(0,0,0,.16)';ctx.lineWidth=1;for(i=0;i<H;i+=3){ctx.beginPath();ctx.moveTo(0,i+.5);ctx.lineTo(W,i+.5);ctx.stroke()}
    var sw=ctx.createLinearGradient(0,0,0,H);sw.addColorStop(0,'rgba(216,184,120,0)');sw.addColorStop(.5,'rgba(216,184,120,.02)');sw.addColorStop(1,'rgba(216,184,120,0)');ctx.fillStyle=sw;ctx.fillRect(0,0,W,H)}
  else{
    for(i=0;i<60;i++){ctx.fillStyle='rgba(60,40,12,'+(.08+r()*.18)+')';var s=.6+r()*1.6;ctx.fillRect(r()*W,r()*H,s,s)}
    var cr=[[0,H*.34,W,H*.34],[0,H*.67,W,H*.67],[W*.5,0,W*.5,H]];
    cr.forEach(function(c,k){if(T==='bolo'&&k===2)return;var hz=c[1]===c[3];var g=hz?ctx.createLinearGradient(0,c[1]-6,0,c[1]+6):ctx.createLinearGradient(c[0]-6,0,c[0]+6,0);g.addColorStop(0,'rgba(255,255,255,0)');g.addColorStop(.46,'rgba(255,255,255,'+(T==='bolo'?.35:.22)+')');g.addColorStop(.54,'rgba(70,50,20,'+(T==='bolo'?.07:.1)+')');g.addColorStop(1,'rgba(0,0,0,0)');ctx.fillStyle=g;if(hz)ctx.fillRect(0,c[1]-6,W,12);else ctx.fillRect(c[0]-6,0,12,H)})}
  ctx.restore();
  var vc=T==='mdt'?'0,0,0':T==='case'?'80,52,14':'110,90,55',va=T==='mdt'?.5:T==='case'?.34:.2;
  var v=ctx.createRadialGradient(W/2,H/2,Math.min(W,H)*.45,W/2,H/2,Math.max(W,H)*.8);v.addColorStop(0,'rgba('+vc+',0)');v.addColorStop(1,'rgba('+vc+','+va+')');ctx.fillStyle=v;ctx.fillRect(0,0,W,H)}
function draw(){
  var L=LAYOUT[state.fmt],H=L.H;
  if(cv.width!==W||cv.height!==H){cv.width=W;cv.height=H}
  ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,W,H);ctx.textBaseline='alphabetic';ctx.globalAlpha=1;ctx.shadowBlur=0;ctx.shadowColor='rgba(0,0,0,0)';
  var r=rng(state.seed*7+3);
  drawBackground(H,r,L);drawHeader(L);drawBanner(L);drawPhoto(L);drawFields(L);drawCharges(L);drawReward(L);drawFooter(L);drawFinish(H,r,L);
  cv.setAttribute('aria-label','Preview of VCPD '+STY_NAME[state.theme]+' '+caseNo()+' for '+shown().alias+': level '+state.stars+' of 5, bounty '+money(bounty()));
  cv.dataset.drawn=String(++drawCount)}
var STY_NAME={bolo:'BOLO flyer','case':'detective case file',mdt:'patrol MDT dossier'};

var drawCount=0;

/* ---------------- ui ---------------- */
var fontsReady=null,pending=0;
function ensureFonts(){if(fontsReady)return fontsReady;
  var f=document.fonts;if(!f||!f.load)return fontsReady=Promise.resolve();
  return fontsReady=Promise.all(['800 40px "Big Shoulders Display"','700 30px "Big Shoulders Display"','500 20px Manrope','600 20px Manrope','700 20px Manrope'].map(function(s){return f.load(s,'VCPD WANTED gatorlinehq.com 0123 \u00A9\u00B7\u00D7').catch(function(){})})).then(function(){})}
function render(){var tk=++pending;ensureFonts().then(function(){if(tk!==pending)return;draw();updateUi()})}
function validate(){
  var ok=true;
  [['alias','#rs-e-alias','#rs-alias'],['tag','#rs-e-tag','#rs-tag']].forEach(function(k){var el=$(k[1]),inp=$(k[2]),val=clean(state[k[0]],40),bad=!!val&&isBad(val);
    if(bad)ok=false;el.hidden=!bad;el.className='rs-err'+(bad?' bad':'');
    el.textContent=bad?'That word isn\u2019t allowed on shared posters. Please change it.':'';
    inp.setAttribute('aria-invalid',bad?'true':'false')});
  return ok}
function updateUi(){
  var ok=validate();$('#rs-case').textContent=caseNo();
  $('#rs-dl').disabled=!ok;$('#rs-copy').disabled=!ok;
  var s=sumCharges(),b=bounty();
  $('#rs-bounty').textContent=money(b);
  $('#rs-bounty-note').textContent=state.charges.length?(state.charges.length+(state.charges.length===1?' charge':' charges')+' ('+money(s)+') \u00D7 level '+state.stars+' multiplier \u00D7'+multOf().toFixed(1)+', rounded to the nearest $500'):'No charges yet. Tick a charge to start the bounty.';
  $('#rs-lvname').textContent='Level '+state.stars+': '+LV[state.stars-1].name+' \u00B7 '+LV[state.stars-1].risk+' \u00B7 bounty \u00D7'+multOf().toFixed(1);
  $('#rs-count').textContent=state.charges.length+' selected';
  $('#rs-aleft').textContent=String(22-state.alias.length);
  var ph=$('#rs-photo-state');ph.textContent=photo?('Photo loaded: '+photoName+'. It stays on this device.'):'No photo: a booking silhouette on the height chart is used.';
  $('#rs-photo-rm').hidden=!photo;
  var msg=$('#rs-status');if(!ok&&!msg.dataset.keep){msg.className='rs-status bad';msg.textContent='Fix the highlighted text to download or copy your case file.'}
  else if(ok&&msg.className.indexOf('bad')>-1&&!msg.dataset.keep){msg.className='rs-status';msg.textContent=''}
}
function say(t,bad){var m=$('#rs-status');m.className='rs-status'+(bad?' bad':'');m.textContent=t;m.dataset.keep='1';clearTimeout(say.t);say.t=setTimeout(function(){delete m.dataset.keep},4500)}
function toBlob(){return new Promise(function(res){cv.toBlob(res,'image/png')})}
function fname(){return 'gatorline-vcpd-'+caseNo().toLowerCase()+'-'+state.theme+'-'+cv.width+'x'+cv.height+'.png'}
function download(blob){var u=URL.createObjectURL(blob),a=document.createElement('a');a.href=u;a.download=fname();document.body.appendChild(a);a.click();a.remove();setTimeout(function(){URL.revokeObjectURL(u)},4000)}
function ready(){return ensureFonts().then(function(){draw();updateUi()})}
function doDownload(){if(!validate()){updateUi();return}
  ready().then(toBlob).then(function(b){if(!b){say('Could not make the image in this browser.',true);return}download(b);say('Saved '+cv.width+'\u00D7'+cv.height+' PNG to your downloads.')})}
function summary(){
  var sd=shown(),lv=LV[state.stars-1],lines=[];
  lines.push('VCPD BOLO \u2014 '+({bolo:'BOLO FLYER','case':'DETECTIVE CASE FILE',mdt:'PATROL MDT DOSSIER'}[state.theme])+' \u2014 CASE '+caseNo());
  lines.push('Precinct: '+precinct()+' \u00B7 Issued '+issuedStr());
  lines.push('Status: ACTIVE WARRANT \u00B7 '+lv.risk+' (level '+state.stars+' of 5)');
  lines.push('Suspect: '+sd.alias+(sd.tag?' ('+sd.tag+' on '+state.plat+')':' ('+state.plat+')'));
  lines.push('Last seen: '+state.dist+' at '+lastSeenTime());
  lines.push('Associated vehicle: '+(state.car||'unknown / on foot')+' (plate '+plateNo()+')');
  lines.push('Charges ('+state.charges.length+'):');
  if(!state.charges.length)lines.push('  none on file');
  state.charges.forEach(function(id,i){var c=CHBY[id];lines.push('  '+(i+1)+'. '+statCode(id)+' \u2014 '+c.label+' ('+money(c.amt)+')')});
  lines.push('BOUNTY: '+money(bounty()));
  lines.push('Fictional fan-made BOLO bulletin, not real and not from Rockstar Games. Make yours: https://gatorlinehq.com/rap-sheet.html');
  return lines.join('\n')}
function doCopy(){if(!validate()){updateUi();return}
  var t=summary();
  function fallback(){var ta=document.createElement('textarea');ta.value=t;ta.setAttribute('readonly','');ta.style.cssText='position:fixed;left:-9999px;top:0';document.body.appendChild(ta);ta.select();var ok=false;try{ok=document.execCommand('copy')}catch(e){}ta.remove();say(ok?'Case summary copied.':'Could not copy here. Select the text under the poster instead.',!ok)}
  if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(t).then(function(){say('Case summary copied.')},fallback);else fallback();
  $('#rs-summary').textContent=t}
function toggleCharge(id,on){var i=state.charges.indexOf(id);if(on&&i<0)state.charges.push(id);if(!on&&i>-1)state.charges.splice(i,1)}
function syncForm(){
  $('#rs-alias').value=state.alias;$('#rs-tag').value=state.tag;$('#rs-car').value=state.car;$('#rs-dist').value=state.dist;
  var r=$('input[name="rs-theme"][value="'+state.theme+'"]');if(r)r.checked=true;
  r=$('input[name="rs-fmt"][value="'+state.fmt+'"]');if(r)r.checked=true;
  r=$('input[name="rs-plat"][value="'+state.plat+'"]');if(r)r.checked=true;
  r=$('input[name="rs-stars"][value="'+state.stars+'"]');if(r)r.checked=true;
  $$('input[name="rs-ch"]').forEach(function(x){x.checked=state.charges.indexOf(x.value)>-1});
  $('#rs-case').textContent=caseNo()}
function randomize(){
  state.alias=pick(A1)+' '+pick(A2);state.stars=1+Math.floor(Math.random()*5);state.dist=pick(DIST);state.plat=pick(PLATS);
  if(CARS.length)state.car=pick(CARS).full;
  var pool=CH.map(function(c){return c.id}),n=2+Math.floor(Math.random()*5),out=[];
  while(out.length<n&&pool.length){out.push(pool.splice(Math.floor(Math.random()*pool.length),1)[0])}
  state.charges=out;state.seed=Math.floor(Math.random()*99999)+1;
  if(!state.tag)state.tag=state.alias.toLowerCase().replace(/[^a-z]+/g,'_')+Math.floor(10+Math.random()*89);
  syncForm();save();render();say('New rap sheet generated: '+caseNo()+'.')}
function buildForm(){
  var box=$('#rs-charges');
  CFG.groups.forEach(function(g){
    var f=document.createElement('div');f.className='rs-grp';var h=document.createElement('p');h.className='rs-lab';h.textContent=g.name;f.appendChild(h);
    var ul=document.createElement('div');ul.className='rs-chs';
    CH.filter(function(c){return c.g===g.id}).forEach(function(c){
      var l=document.createElement('label'),i=document.createElement('input'),s=document.createElement('span');
      i.type='checkbox';i.name='rs-ch';i.value=c.id;s.innerHTML='<b></b><i></i>';s.firstChild.textContent=c.label;s.lastChild.textContent=money(c.amt);
      l.appendChild(i);l.appendChild(s);ul.appendChild(l)});
    f.appendChild(ul);box.appendChild(f)});
  var ds=$('#rs-dist');DIST.forEach(function(d){var o=document.createElement('option');o.value=o.textContent=d;ds.appendChild(o)});
}
function bind(){
  $$('input[name="rs-theme"]').forEach(function(r){r.addEventListener('change',function(){state.theme=r.value;save();render()})});
  $$('input[name="rs-fmt"]').forEach(function(r){r.addEventListener('change',function(){state.fmt=r.value;save();render()})});
  $$('input[name="rs-plat"]').forEach(function(r){r.addEventListener('change',function(){state.plat=r.value;save();render()})});
  $$('input[name="rs-stars"]').forEach(function(r){r.addEventListener('change',function(){state.stars=+r.value;save();render()})});
  $('#rs-charges').addEventListener('change',function(e){if(e.target.name==='rs-ch'){toggleCharge(e.target.value,e.target.checked);save();render()}});
  $('#rs-alias').addEventListener('input',function(){state.alias=clean(this.value,22);save();render()});
  $('#rs-tag').addEventListener('input',function(){var v=this.value,c=v.replace(/[^A-Za-z0-9_\-]/g,'');if(c!==v){this.value=c;v=c}state.tag=v;save();render()});
  $('#rs-dist').addEventListener('change',function(){state.dist=this.value;save();render()});
  $('#rs-car').addEventListener('change',function(){state.car=this.value;save();render()});
  $$('.rs-rand').forEach(function(b){b.addEventListener('click',randomize)});
  $('#rs-dl').addEventListener('click',doDownload);$('#rs-copy').addEventListener('click',doCopy);
  $('#rs-file').addEventListener('change',function(){var f=this.files&&this.files[0];if(!f)return;
    loadPhoto(f).then(function(c){photo=c;photoName=clean(f.name,28)||'photo';gradeCache={key:'',cv:null};render();say('Photo added. It never leaves your device.')},function(e){say(e&&e.message==='size'?'That photo is over 25 MB. Pick a smaller one.':'That file isn\u2019t a photo this browser can read. Try a JPG, PNG or WebP.',true)});
    this.value=''});
  $('#rs-photo-rm').addEventListener('click',function(){photo=null;photoName='';gradeCache={key:'',cv:null};render();say('Photo removed.')});
  $('#rs-reset').addEventListener('click',function(){try{localStorage.removeItem(KEY)}catch(e){}state={theme:'bolo',fmt:'p',alias:'Neon Mako',tag:'neon_mako',plat:'PS5',dist:'Vice City',car:defaultCar(),stars:4,charges:['watercraft','exotic','trespass'],seed:8419};syncForm();render();say('Draft cleared and reset.')});
  var jump=$('#rs-jump');jump.addEventListener('click',function(){$('#rs-prev').scrollIntoView({behavior:'smooth',block:'start'})});
  if('IntersectionObserver' in window){new IntersectionObserver(function(en){jump.hidden=en[0].isIntersecting},{threshold:.15}).observe($('#rs-prev'))}
}
function defaultCar(){for(var i=0;i<CARS.length;i++)if(/cheetah/i.test(CARS[i].full))return CARS[i].full;return CARS.length?CARS[0].full:''}
function init(){
  buildForm();buildCars();
  var had=restore();if(!had)state.car=defaultCar();
  syncForm();bind();render();
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();
