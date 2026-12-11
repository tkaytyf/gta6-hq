/* Leonida License Plate Maker (plate-maker.html). Fan-made, runs entirely in the browser.
   Draws a 1200x600 canvas plate (1200x600 internal = sharp on retina). Saved config lives in
   localStorage key gl-plate-maker-v1 (last design + up to 6 saved plates). Nothing is uploaded. */
(function(){
'use strict';
var KEY='gl-plate-maker-v1',MAXC=8,MAXSAVED=6;
var FONT='"Big Shoulders Display","Barlow Condensed","Arial Narrow",sans-serif';
var $=function(s,r){return (r||document).querySelector(s)};
var cv=$('#pm-cv');if(!cv)return;
var ctx=cv.getContext('2d');

var COUNTIES=[
 {id:'vice-dale',name:'Vice-Dale County',tag:'NEON NEVER SLEEPS'},
 {id:'keys',name:'Leonida Keys',tag:'ISLAND TIME'},
 {id:'grassrivers',name:'Grassrivers',tag:'GATOR COUNTRY'},
 {id:'gellhorn',name:'Port Gellhorn',tag:'WORKING WATERFRONT'},
 {id:'ambrosia',name:'Ambrosia',tag:'THE SWEET LIFE'},
 {id:'kalaga',name:'Mount Kalaga',tag:'HIGH AND WILD'}];
var PRESETS=['VICE 6','LEONIDA','JASON','LUCIA','6 STARS','GATOR'];
var POOL=PRESETS.concat(['BOLO','GETAWAY','HEIST','NEON 86','SWAMP','WANTED','KALAGA','AMBROSIA','GRASS 1','JET SKI','CASH 4 U','LOOT']);
var GAME=window.GLGame||{list:[],tabs:[],byId:{}};
var CUSTOM_IDS=['midnight','vice','vcpd','keys','holiday'];
var STYLE_IDS=CUSTOM_IDS.concat(GAME.list.map(function(p){return p.id}));
function isGame(id){return /^g-/.test(id)}
function styleName(id){return isGame(id)?(GAME.byId[id]||{}).name:(STYLES[id]||{}).name}
var SAMPLE='EM1 79W';
var FRAMES=['none','carbon','gold'];

/* ---------- tiny helpers ---------- */
function rng(seed){return function(){seed|=0;seed=seed+0x6D2B79F5|0;var t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function rr(c,x,y,w,h,r){c.beginPath();c.moveTo(x+r,y);c.lineTo(x+w-r,y);c.arcTo(x+w,y,x+w,y+r,r);c.lineTo(x+w,y+h-r);c.arcTo(x+w,y+h,x+w-r,y+h,r);c.lineTo(x+r,y+h);c.arcTo(x,y+h,x,y+h-r,r);c.lineTo(x,y+r);c.arcTo(x,y,x+r,y,r);c.closePath()}
function lin(c,x0,y0,x1,y1,st){var g=c.createLinearGradient(x0,y0,x1,y1);for(var i=0;i<st.length;i++)g.addColorStop(st[i][0],st[i][1]);return g}
function star(c,cx,cy,r,rot){c.beginPath();for(var i=0;i<10;i++){var a=-Math.PI/2+(rot||0)+i*Math.PI/5,d=i%2?r*.42:r;c[i?'lineTo':'moveTo'](cx+Math.cos(a)*d,cy+Math.sin(a)*d)}c.closePath()}
function clean(s){return String(s||'').toUpperCase().replace(/[^A-Z0-9 \-]/g,'').replace(/ {2,}/g,' ').slice(0,MAXC)}
function county(id){for(var i=0;i<COUNTIES.length;i++)if(COUNTIES[i].id===id)return COUNTIES[i];return COUNTIES[0]}

/* spaced text: returns total width; draws when draw=true */
function setFont(c,px){c.font='800 '+px+'px '+FONT}
function widths(c,str,px,sp){var w=[],t=0;setFont(c,px);for(var i=0;i<str.length;i++){var ch=str[i],cw=ch===' '?px*.34:c.measureText(ch).width;w.push(cw);t+=cw}return{w:w,total:t+sp*Math.max(0,str.length-1)}}
function spaced(c,str,cx,y,px,sp,paint){
 var m=widths(c,str,px,sp),x=cx-m.total/2;c.textAlign='left';c.textBaseline='alphabetic';setFont(c,px);
 for(var i=0;i<str.length;i++){if(str[i]!==' ')paint(str[i],x,y);x+=m.w[i]+sp}
 return m.total}

/* ---------- styles ---------- */
function carbon(c,W,H,u,a){c.save();c.globalAlpha=a;c.strokeStyle='#fff';c.lineWidth=1*u;var s=9*u;
 for(var x=-H;x<W+H;x+=s){c.beginPath();c.moveTo(x,0);c.lineTo(x+H,H);c.stroke()}
 c.globalAlpha=a*.7;c.strokeStyle='#000';for(var y=-W;y<W+H;y+=s){c.beginPath();c.moveTo(W,y);c.lineTo(W-H,y+H);c.stroke()}c.restore()}
function speckle(c,W,H,u,n,col,seed){var r=rng(seed);c.save();c.fillStyle=col;for(var i=0;i<n;i++){c.globalAlpha=.03+r()*.07;c.fillRect(r()*W,r()*H,(.8+r()*1.6)*u,(.8+r()*1.6)*u)}c.restore()}
function wave(c,W,y,amp,len,phase,H){c.beginPath();c.moveTo(0,H);for(var x=0;x<=W+8;x+=8)c.lineTo(x,y+Math.sin(x/len+phase)*amp);c.lineTo(W,H);c.closePath()}
function palm(c,x,y,h,dir,col){c.save();c.fillStyle=col;c.strokeStyle=col;c.lineCap='round';
 var tx=x+dir*h*.2,ty=y-h;c.lineWidth=h*.05;c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+dir*h*.01,y-h*.6,tx,ty);c.stroke();
 [[-165,.46],[-135,.5],[-105,.42],[-72,.44],[-42,.5],[-12,.46],[20,.3],[160,.3]].forEach(function(f){
  var a=f[0]*Math.PI/180,L=h*f[1],ex=tx+Math.cos(a)*L,ey=ty+Math.sin(a)*L+L*.38,mx=tx+Math.cos(a)*L*.55,my=ty+Math.sin(a)*L*.55-L*.1,w=h*.035;
  c.beginPath();c.moveTo(tx,ty);c.quadraticCurveTo(mx,my-w,ex,ey);c.quadraticCurveTo(mx,my+w*1.6,tx,ty);c.fill()});c.restore()}

var STYLES={
 midnight:{name:'Midnight Gold',bolt:'dark',
  bg:function(c,W,H,u){c.fillStyle=lin(c,0,0,W*.4,H,[[0,'#1d1d21'],[.55,'#0e0e10'],[1,'#070708']]);c.fillRect(0,0,W,H);carbon(c,W,H,u,.05);
   var g=c.createRadialGradient(W*.5,H*.45,10,W*.5,H*.45,W*.55);g.addColorStop(0,'rgba(216,184,120,.10)');g.addColorStop(1,'rgba(216,184,120,0)');c.fillStyle=g;c.fillRect(0,0,W,H)},
  tex:'#d8b878',bd:['#d8b878','rgba(216,184,120,.35)'],head:'#d8b878',tag:'#8f7a52',foot:'#d8b878',sticker:['#d8b878','#14110a'],
  txt:{face:['#f7e6bd','#b98a3e'],hi:'rgba(255,248,222,.85)',lo:'rgba(0,0,0,.75)',sh:'rgba(0,0,0,.6)',edge:'rgba(110,78,24,.8)'}},
 vice:{name:'Vice Neon',bolt:'dark',
  bg:function(c,W,H,u){c.fillStyle=lin(c,0,0,0,H,[[0,'#150a38'],[.3,'#6a1fb0'],[.62,'#ff2f9b'],[1,'#12bde8']]);c.fillRect(0,0,W,H);
   c.save();c.beginPath();c.rect(0,H*.72,W,H*.28);c.clip();c.fillStyle='rgba(8,4,28,.28)';c.fillRect(0,H*.72,W,H*.28);c.strokeStyle='rgba(120,245,255,.65)';c.lineWidth=2*u;
   for(var i=-14;i<=14;i++){c.beginPath();c.moveTo(W/2+i*20*u,H*.72);c.lineTo(W/2+i*100*u,H);c.stroke()}
   for(var j=0;j<6;j++){var y=H*.72+Math.pow(j/5,1.8)*H*.28;c.beginPath();c.moveTo(0,y);c.lineTo(W,y);c.stroke()}c.restore();
   c.save();c.fillStyle='rgba(255,210,120,.0)';c.restore()},
  tex:'#ffffff',bd:['#ffe3f4','rgba(120,245,255,.8)'],head:'#7ff3ff',tag:'#ffd0ec',foot:'#ffffff',sticker:['#7ff3ff','#150a38'],neon:true,
  txt:{face:['#ffffff','#ffe8f6'],glow:'#ff2f9b',glow2:'#19d8ff',edge:'rgba(255,47,155,.9)',sh:'rgba(20,0,40,.5)'}},
 vcpd:{name:'VCPD Unit',bolt:'silver',
  bg:function(c,W,H,u){c.fillStyle=lin(c,0,0,0,H,[[0,'#102849'],[1,'#07132a']]);c.fillRect(0,0,W,H);
   c.save();c.globalAlpha=.05;c.fillStyle='#fff';for(var i=-3;i<8;i++){c.beginPath();c.moveTo(i*220*u,0);c.lineTo(i*220*u+90*u,0);c.lineTo(i*220*u-110*u,H);c.lineTo(i*220*u-200*u,H);c.closePath();c.fill()}c.restore();
   c.save();c.globalAlpha=.07;c.fillStyle='#fff';star(c,W/2,H*.58,H*.36);c.fill();c.restore();
   c.fillStyle='#d62839';c.fillRect(0,0,W/2,10*u);c.fillStyle='#1f6fe5';c.fillRect(W/2,0,W/2,10*u)},
  tex:'#ffffff',bd:['#e9f1ff','rgba(120,170,255,.45)'],head:'#ffffff',tag:'#8fb6f5',foot:'#ffffff',sticker:['#ffffff','#0b1d3a'],stars:true,
  txt:{face:['#ffffff','#cfdcf2'],hi:'rgba(255,255,255,.9)',lo:'rgba(0,10,40,.8)',sh:'rgba(0,0,0,.55)',edge:'rgba(70,100,160,.8)'}},
 keys:{name:'Keys Ocean',bolt:'silver',
  bg:function(c,W,H,u){c.fillStyle=lin(c,0,0,0,H,[[0,'#c9fbf0'],[.45,'#34d1c6'],[1,'#0a7c9a']]);c.fillRect(0,0,W,H);
   palm(c,W*.09,H*.9,H*.58,1,'rgba(6,70,92,.42)');palm(c,W*.93,H*.92,H*.5,-1,'rgba(6,70,92,.38)');
   var bands=[['rgba(255,255,255,.18)',.76,0],['rgba(255,255,255,.14)',.82,1.4],['rgba(7,70,100,.55)',.88,2.6]];
   bands.forEach(function(b){c.fillStyle=b[0];wave(c,W,H*b[1],9*u,70*u,b[2],H);c.fill()})},
  tex:'#ffffff',bd:['#05384b','rgba(255,255,255,.7)'],head:'#05384b',tag:'#0a5870',foot:'#ffffff',sticker:['#05384b','#c9fbf0'],
  txt:{face:['#0a4a63','#05324a'],hi:'rgba(255,255,255,.9)',lo:'rgba(2,30,45,.4)',sh:'rgba(2,60,80,.35)',edge:'rgba(2,28,42,.6)'}},
 holiday:{name:'Holiday Snow',bolt:'silver',
  bg:function(c,W,H,u){c.fillStyle=lin(c,0,0,0,H,[[0,'#0a1422'],[1,'#1b3752']]);c.fillRect(0,0,W,H);var r=rng(26);
   for(var i=0;i<90;i++){c.fillStyle='rgba(255,255,255,'+(.25+r()*.6)+')';c.beginPath();c.arc(r()*W,r()*H*.9,(1.2+r()*3.4)*u,0,7);c.fill()}
   c.save();for(var k=0;k<26;k++){c.save();c.translate(r()*W,r()*H*.85);c.rotate(r()*3);c.fillStyle='rgba(232,200,114,'+(.45+r()*.4)+')';var s=(2+r()*4)*u;c.fillRect(-s,-s/2,s*2,s);c.restore()}c.restore();
   c.fillStyle=lin(c,0,H*.84,0,H,[[0,'#f2f8ff'],[1,'#b9d3ec']]);wave(c,W,H*.855,8*u,80*u,.6,H);c.fill()},
  tex:'#ffffff',bd:['#e8c872','rgba(255,255,255,.35)'],head:'#e8c872',tag:'#9fc3e6',foot:'#0b1b2e',sticker:['#c62f3e','#ffffff'],lights:true,
  txt:{face:['#ffffff','#bcd6f0'],hi:'rgba(255,255,255,.9)',lo:'rgba(0,5,20,.85)',sh:'rgba(0,0,0,.55)',edge:'rgba(232,200,114,.9)'}}
};

/* ---------- plate ---------- */
function bolt(c,x,y,r,kind){c.save();c.beginPath();c.arc(x+r*.12,y+r*.18,r*1.15,0,7);c.fillStyle='rgba(0,0,0,.35)';c.fill();
 var g=c.createRadialGradient(x-r*.35,y-r*.4,r*.1,x,y,r*1.05);
 if(kind==='dark'){g.addColorStop(0,'#5a5a60');g.addColorStop(.6,'#232327');g.addColorStop(1,'#0c0c0e')}else{g.addColorStop(0,'#ffffff');g.addColorStop(.45,'#bfc4cc');g.addColorStop(1,'#6c727c')}
 c.beginPath();c.arc(x,y,r,0,7);c.fillStyle=g;c.fill();c.lineWidth=r*.12;c.strokeStyle=kind==='dark'?'rgba(216,184,120,.7)':'rgba(40,44,52,.55)';c.stroke();
 c.lineWidth=r*.2;c.lineCap='round';c.strokeStyle=kind==='dark'?'rgba(0,0,0,.8)':'rgba(30,34,42,.65)';c.beginPath();c.moveTo(x-r*.5,y-r*.08);c.lineTo(x+r*.5,y+r*.08);c.stroke();
 c.lineWidth=r*.07;c.strokeStyle='rgba(255,255,255,.35)';c.beginPath();c.moveTo(x-r*.5,y-r*.08+r*.14);c.lineTo(x+r*.5,y+r*.08+r*.14);c.stroke();c.restore()}

function drawPlate(c,cfg,W,H){
 if(isGame(cfg.style)){GAME.draw(c,cfg.style,cfg.text,W,H);return}
 var S=STYLES[cfg.style]||STYLES.midnight,u=H/600,cty=county(cfg.county),T=S.txt;
 c.save();rr(c,0,0,W,H,36*u);c.clip();S.bg(c,W,H,u);speckle(c,W,H,u,420,S.tex,7);
 var gl=lin(c,0,0,0,H,[[0,'rgba(255,255,255,.16)'],[.45,'rgba(255,255,255,0)'],[1,'rgba(0,0,0,.14)']]);c.fillStyle=gl;c.fillRect(0,0,W,H);c.restore();
 /* stamped border */
 c.save();c.lineJoin='round';
 rr(c,20*u+1.5*u,20*u+1.5*u,W-40*u,H-40*u,26*u);c.strokeStyle='rgba(0,0,0,.35)';c.lineWidth=6*u;c.stroke();
 rr(c,20*u,20*u,W-40*u,H-40*u,26*u);c.strokeStyle=S.bd[0];c.lineWidth=6*u;c.stroke();
 rr(c,31*u,31*u,W-62*u,H-62*u,18*u);c.strokeStyle=S.bd[1];c.lineWidth=2*u;c.stroke();c.restore();
 if(S.lights){var cols=['#ff4d5e','#ffd36b','#5fe08a','#6cc4ff'],p=[],x,y,i=0,s=44*u;
  for(x=70*u;x<W-60*u;x+=s)p.push([x,31*u]);for(x=70*u;x<W-60*u;x+=s)p.push([x,H-31*u]);for(y=70*u;y<H-60*u;y+=s)p.push([31*u,y],[W-31*u,y]);
  p.forEach(function(q){c.save();c.shadowColor=cols[i%4];c.shadowBlur=14*u;c.fillStyle=cols[i%4];c.beginPath();c.arc(q[0],q[1],5.5*u,0,7);c.fill();c.restore();i++})}
 if(S.neon){c.save();c.shadowColor='#19d8ff';c.shadowBlur=18*u;rr(c,31*u,31*u,W-62*u,H-62*u,18*u);c.strokeStyle='rgba(120,245,255,.9)';c.lineWidth=2.5*u;c.stroke();c.restore()}
 /* header + tagline */
 var hp=70*u,hs=hp*.2;
 if(S.stars){star(c,W*.5-widths(c,'LEONIDA',hp,hs).total/2-44*u,H*.155,15*u);c.fillStyle='#d6a82c';c.fill();star(c,W*.5+widths(c,'LEONIDA',hp,hs).total/2+44*u,H*.155,15*u);c.fill()}
 spaced(c,'LEONIDA',W/2,H*.205,hp,hs,function(ch,x,y){c.fillStyle='rgba(0,0,0,.35)';c.fillText(ch,x+1.5*u,y+2*u);c.fillStyle=S.head;if(S.neon){c.save();c.shadowColor='#19d8ff';c.shadowBlur=14*u;c.fillText(ch,x,y);c.restore()}else c.fillText(ch,x,y)});
 spaced(c,cty.tag,W/2,H*.205+30*u,25*u,25*u*.16,function(ch,x,y){c.fillStyle=S.tag;c.fillText(ch,x,y)});
 /* main text */
 var str=clean(cfg.text).trim(),ph=false;if(!str){str='YOUR TAG';ph=true}
 var base=100,sp0=.07;setFont(c,base);var asc=c.measureText('H').actualBoundingBoxAscent||base*.72;
 var maxW=W*.74,maxCap=H*.42,wb=widths(c,str,base,base*sp0).total;
 var px=Math.min(base*maxW/wb,base*maxCap/asc),cap=asc/base*px,sp=px*sp0;
 var cy=H*.57,by=cy+cap/2,tw=widths(c,str,px,sp).total;
 if(ph)c.globalAlpha=.3;
 function pass(dx,dy,fill,blur,shc){spaced(c,str,W/2,by,px,sp,function(ch,x,y){c.save();if(blur){c.shadowColor=shc;c.shadowBlur=blur}c.fillStyle=fill;c.fillText(ch,x+dx,y+dy);c.restore()})}
 if(S.neon){pass(0,0,T.glow,46*u,T.glow);pass(0,0,T.glow2,22*u,T.glow2);pass(3*u,4*u,'rgba(20,0,40,.55)');
  spaced(c,str,W/2,by,px,sp,function(ch,x,y){c.lineWidth=5*u;c.lineJoin='round';c.strokeStyle=T.edge;c.strokeText(ch,x,y);c.fillStyle=lin(c,0,by-cap,0,by,[[0,T.face[0]],[1,T.face[1]]]);c.fillText(ch,x,y)})}
 else{pass(5*u,7*u,T.sh,10*u,T.sh);pass(3*u,4*u,T.lo);pass(-2.5*u,-3*u,T.hi);
  var fg=lin(c,0,by-cap,0,by,[[0,T.face[0]],[1,T.face[1]]]);
  spaced(c,str,W/2,by,px,sp,function(ch,x,y){c.fillStyle=fg;c.fillText(ch,x,y);c.lineWidth=1.6*u;c.lineJoin='round';c.strokeStyle=T.edge;c.strokeText(ch,x,y)})}
 c.globalAlpha=1;
 /* footer */
 var fp=44*u,fs=fp*.2;
 if(S.stars){var fw=widths(c,cty.name.toUpperCase(),fp,fs).total;star(c,W/2-fw/2-34*u,H*.915,11*u);c.fillStyle='#d6a82c';c.fill();star(c,W/2+fw/2+34*u,H*.915,11*u);c.fill()}
 spaced(c,cty.name.toUpperCase(),W/2,H*.935,fp,fs,function(ch,x,y){c.fillStyle=(cfg.style==='classic'||cfg.style==='holiday')?'rgba(255,255,255,.35)':'rgba(0,0,0,.4)';if(cfg.style==='classic'||cfg.style==='holiday')c.fillStyle='rgba(255,255,255,.4)';c.fillText(ch,x+1*u,y+1.5*u);c.fillStyle=S.foot;c.fillText(ch,x,y)});
 /* registration sticker */
 var sx=W-W*.07-56*u-8*u,sy=H*.185+8*u,sw=84*u,sh=76*u,d=new Date(),mo=['JAN','FEB','MAR','APR','MAY','JUN','JUL','AUG','SEP','OCT','NOV','DEC'][d.getMonth()],yr=String((d.getFullYear()+1)%100);
 sx=W*.835;sy=H*.2;sw=W*.105;sh=H*.15;
 c.save();c.shadowColor='rgba(0,0,0,.35)';c.shadowBlur=6*u;c.shadowOffsetY=2*u;rr(c,sx,sy,sw,sh,7*u);c.fillStyle=S.sticker[0];c.fill();c.restore();
 rr(c,sx+4*u,sy+4*u,sw-8*u,sh-8*u,4*u);c.strokeStyle=S.sticker[1];c.globalAlpha=.55;c.lineWidth=1.2*u;c.stroke();c.globalAlpha=1;
 c.fillStyle=S.sticker[1];c.textAlign='center';c.textBaseline='alphabetic';setFont(c,sh*.5);c.fillText(yr,sx+sw/2,sy+sh*.62);setFont(c,sh*.22);c.fillText(mo,sx+sw/2,sy+sh*.86);c.textAlign='left';
 /* bolts */
 bolt(c,W*.07,H*.115,17*u,S.bolt);bolt(c,W*.93,H*.115,17*u,S.bolt);
 /* edge shine */
 c.save();rr(c,1*u,1*u,W-2*u,H-2*u,35*u);c.lineWidth=2*u;c.strokeStyle='rgba(255,255,255,.22)';c.stroke();rr(c,.5*u,.5*u,W-u,H-u,36*u);c.strokeStyle='rgba(0,0,0,.45)';c.lineWidth=1*u;c.stroke();c.restore();
}

function drawFrame(c,kind,W,H){
 var m=30;c.save();rr(c,0,0,W,H,56);c.clip();
 if(kind==='gold'){c.fillStyle=lin(c,0,0,W,H,[[0,'#f7e6b6'],[.25,'#d8b878'],[.5,'#fff0c6'],[.75,'#b98a3e'],[1,'#e6c98a']]);c.fillRect(0,0,W,H);
  c.globalAlpha=.12;c.strokeStyle='#5a3d0c';c.lineWidth=1;for(var y=0;y<H;y+=4){c.beginPath();c.moveTo(0,y);c.lineTo(W,y);c.stroke()}c.globalAlpha=1}
 else{c.fillStyle=lin(c,0,0,W,H,[[0,'#202024'],[.5,'#0d0d0f'],[1,'#1b1b1f']]);c.fillRect(0,0,W,H);carbon(c,W,H,1.1,.1)}
 c.restore();
 rr(c,1.5,1.5,W-3,H-3,55);c.lineWidth=3;c.strokeStyle=kind==='gold'?'rgba(255,255,255,.65)':'rgba(255,255,255,.2)';c.stroke();
 rr(c,.5,.5,W-1,H-1,56);c.lineWidth=1;c.strokeStyle='rgba(0,0,0,.5)';c.stroke();
 /* recess */
 c.save();rr(c,m-5,m-5,W-2*m+10,H-2*m+10,36);c.fillStyle='rgba(0,0,0,.65)';c.fill();c.restore();
}

function render(c,cfg,w,h,scale){
 c.save();c.clearRect(0,0,w,h);c.scale(scale,scale);
 if(cfg.frame==='carbon'||cfg.frame==='gold'){drawFrame(c,cfg.frame,1200,600);c.save();c.translate(30,30);drawPlate(c,cfg,1140,540);c.restore()}
 else drawPlate(c,cfg,1200,600);
 c.restore()}

/* ---------- state ---------- */
var cfg={text:'VICE 6',style:'midnight',county:'vice-dale',frame:'none'},saved=[];
function mig(o){if(o&&o.style==='classic')o.style='g-oranges';return o}
function valid(o){mig(o);return o&&typeof o==='object'&&STYLE_IDS.indexOf(o.style)>-1&&FRAMES.indexOf(o.frame)>-1&&county(o.county).id===o.county}
function load(){try{var d=JSON.parse(localStorage.getItem(KEY)||'null');if(d){if(valid(d.cur)){cfg={text:clean(d.cur.text),style:d.cur.style,county:d.cur.county,frame:d.cur.frame}}
  if(Array.isArray(d.saved))saved=d.saved.filter(valid).slice(0,MAXSAVED).map(function(o){return{text:clean(o.text),style:o.style,county:o.county,frame:o.frame}})}}catch(e){}
 try{var q=new URLSearchParams(location.search),t=q.get('t'),s=q.get('s'),k=q.get('c'),f=q.get('f');
  if(t!=null)cfg.text=clean(t);if(s==='classic')s='g-oranges';if(STYLE_IDS.indexOf(s)>-1)cfg.style=s;if(county(k).id===k)cfg.county=k;if(FRAMES.indexOf(f)>-1)cfg.frame=f}catch(e){}}
function store(){try{localStorage.setItem(KEY,JSON.stringify({cur:cfg,saved:saved}))}catch(e){}}

/* ---------- ui ---------- */
var tab=GAME.tabs[0]||'Standard';
var el={cnote:$('#pm-cnote'),strip:$('#pm-strip'),tabs:$('#pm-tabs'),text:$('#pm-text'),count:$('#pm-count'),county:$('#pm-county'),dl:$('#pm-dl'),rand:$('#pm-rand'),save:$('#pm-save'),
 presets:$('#pm-presets'),status:$('#pm-status'),saved:$('#pm-saved'),savedWrap:$('#pm-saved-wrap'),stage:$('#pm-stage')};
function say(m){if(el.status){el.status.textContent=m}}
function draw(){render(ctx,cfg,1200,600,1);
 var st=styleName(cfg.style),ct=county(cfg.county).name;cv.setAttribute('aria-label','License plate preview: '+(clean(cfg.text)||'blank')+', '+st+(isGame(cfg.style)?' (in-game design)':', '+ct)+(cfg.frame!=='none'?', '+(cfg.frame==='gold'?'Gatorline Gold':'Obsidian Carbon')+' frame':''))}
function sync(){
 el.text.value=cfg.text;el.count.textContent=cfg.text.length+'/'+MAXC;
 el.county.value=cfg.county;
 document.querySelectorAll('input[name="pm-style"]').forEach(function(i){i.checked=i.value===cfg.style});
 if(isGame(cfg.style)&&GAME.byId[cfg.style]&&GAME.byId[cfg.style].tab!==tab){tab=GAME.byId[cfg.style].tab;buildStrip()}
 markStrip();
 var g=isGame(cfg.style);el.county.disabled=g;el.cnote.hidden=!g;
 document.querySelectorAll('input[name="pm-frame"]').forEach(function(i){i.checked=i.value===cfg.frame});
 document.querySelectorAll('#pm-presets button[data-t]').forEach(function(b){b.setAttribute('aria-pressed',b.dataset.t===cfg.text?'true':'false')});
 draw();store()}
function renderSaved(){
 el.saved.innerHTML='';el.savedWrap.hidden=!saved.length;
 saved.forEach(function(p,i){var li=document.createElement('li'),b=document.createElement('button'),c2=document.createElement('canvas'),sp=document.createElement('span'),x=document.createElement('button');
  c2.width=300;c2.height=150;render(c2.getContext('2d'),p,300,150,.25);c2.setAttribute('aria-hidden','true');
  b.type='button';b.className='pm-sv';b.setAttribute('aria-label','Load saved plate '+(p.text||'blank')+', '+styleName(p.style));
  sp.textContent=(p.text||'BLANK');b.appendChild(c2);b.appendChild(sp);
  b.addEventListener('click',function(){cfg={text:p.text,style:p.style,county:p.county,frame:p.frame};sync();say('Loaded saved plate '+(p.text||'blank')+'.')});
  x.type='button';x.className='pm-svx';x.textContent='\u00d7';x.setAttribute('aria-label','Delete saved plate '+(p.text||'blank'));
  x.addEventListener('click',function(){saved.splice(i,1);store();renderSaved();say('Saved plate removed.')});
  li.appendChild(b);li.appendChild(x);el.saved.appendChild(li)})}

function buildStrip(){
 document.querySelectorAll('#pm-tabs button').forEach(function(b){b.setAttribute('aria-selected',b.dataset.tab===tab?'true':'false');b.tabIndex=b.dataset.tab===tab?0:-1});
 el.strip.innerHTML='';
 GAME.list.filter(function(p){return p.tab===tab}).forEach(function(p){
  var b=document.createElement('button'),c2=document.createElement('canvas'),sp=document.createElement('span');
  b.type='button';b.className='pm-gt';b.dataset.id=p.id;b.setAttribute('role','radio');b.setAttribute('aria-label',p.name+' (in-game '+tab.toLowerCase()+' plate)');
  c2.width=240;c2.height=120;c2.setAttribute('aria-hidden','true');render(c2.getContext('2d'),{text:SAMPLE,style:p.id,county:'vice-dale',frame:'none'},240,120,.2);
  sp.textContent=p.name;b.appendChild(c2);b.appendChild(sp);
  b.addEventListener('click',function(){cfg.style=p.id;sync()});el.strip.appendChild(b)});markStrip()}
function markStrip(){document.querySelectorAll('#pm-strip .pm-gt').forEach(function(b){var on=b.dataset.id===cfg.style;b.setAttribute('aria-checked',on?'true':'false');b.classList.toggle('on',on)})}
el.tabs.addEventListener('click',function(e){var b=e.target.closest('button[data-tab]');if(!b)return;tab=b.dataset.tab;buildStrip()});
el.text.addEventListener('input',function(){var v=clean(el.text.value),pos=el.text.selectionStart;if(v!==el.text.value){el.text.value=v;try{el.text.setSelectionRange(pos,pos)}catch(e){}}cfg.text=v;el.count.textContent=v.length+'/'+MAXC;
 document.querySelectorAll('#pm-presets button[data-t]').forEach(function(b){b.setAttribute('aria-pressed',b.dataset.t===v?'true':'false')});draw();store()});
document.querySelectorAll('input[name="pm-style"]').forEach(function(i){i.addEventListener('change',function(){cfg.style=i.value;sync()})});
document.querySelectorAll('input[name="pm-frame"]').forEach(function(i){i.addEventListener('change',function(){cfg.frame=i.value;sync()})});
el.county.addEventListener('change',function(){cfg.county=el.county.value;sync()});
el.presets.addEventListener('click',function(e){var b=e.target.closest('button[data-t]');if(!b)return;cfg.text=b.dataset.t;sync()});
function pick(a){return a[Math.floor(Math.random()*a.length)]}
el.rand.addEventListener('click',function(){var t;do{t=pick(POOL)}while(t===cfg.text&&POOL.length>1);
 cfg={text:t,style:pick(STYLE_IDS),county:pick(COUNTIES).id,frame:Math.random()<.4?'none':pick(['carbon','gold'])};sync();say('Random plate: '+t+' in '+styleName(cfg.style)+'.')});
el.save.addEventListener('click',function(){var key=JSON.stringify(cfg);
 for(var i=0;i<saved.length;i++)if(JSON.stringify(saved[i])===key){say('That plate is already saved.');return}
 saved.unshift({text:cfg.text,style:cfg.style,county:cfg.county,frame:cfg.frame});if(saved.length>MAXSAVED)saved.length=MAXSAVED;store();renderSaved();say('Saved on this device ('+saved.length+' of '+MAXSAVED+').')});
el.dl.addEventListener('click',function(){
 var name='leonida-plate-'+(clean(cfg.text).replace(/[ \-]/g,'')||'blank').toLowerCase()+'.png';
 function done(){say('Downloaded '+name+' (1200\u00d7600 PNG).')}
 if(cv.toBlob){cv.toBlob(function(b){if(!b){fallback();return}var url=URL.createObjectURL(b),a=document.createElement('a');a.href=url;a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(function(){URL.revokeObjectURL(url)},4000);done()},'image/png')}else fallback();
 function fallback(){try{window.open(cv.toDataURL('image/png'),'_blank');say('Opened the image. Press and hold it to save.')}catch(e){say('Could not export the image on this browser.')}}});

load();if(isGame(cfg.style)&&GAME.byId[cfg.style])tab=GAME.byId[cfg.style].tab;buildStrip();sync();renderSaved();
var f=document.fonts;if(f&&f.load){Promise.all([f.load('800 100px "Big Shoulders Display"'),f.load('700 100px Manrope')]).then(function(){draw();buildStrip();renderSaved()},function(){});f.ready&&f.ready.then(function(){draw();buildStrip();renderSaved()})}
window.GLPlate={cfg:function(){return cfg},set:function(o){for(var k in o)cfg[k]=k==='text'?clean(o[k]):o[k];sync()}};
})();
