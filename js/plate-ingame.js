/* In-game GTA 6 plate designs for plate-maker.js. Fan recreation, drawn in vector from the designs shown in the
   game's mod shop Plates menu (Cosmetics > Plates). Not Rockstar artwork; shapes and text are simplified.
   Only designs seen in the menu are included. See the About section on plate-maker.html for sources. */
(function(){
'use strict';
var SANS='"Manrope",system-ui,-apple-system,"Segoe UI",sans-serif';
function rr(c,x,y,w,h,r){c.beginPath();c.moveTo(x+r,y);c.lineTo(x+w-r,y);c.arcTo(x+w,y,x+w,y+r,r);c.lineTo(x+w,y+h-r);c.arcTo(x+w,y+h,x+w-r,y+h,r);c.lineTo(x+r,y+h);c.arcTo(x,y+h,x,y+h-r,r);c.lineTo(x,y+r);c.arcTo(x,y,x+r,y,r);c.closePath()}
function lin(c,x0,y0,x1,y1,st){var g=c.createLinearGradient(x0,y0,x1,y1);for(var i=0;i<st.length;i++)g.addColorStop(st[i][0],st[i][1]);return g}
function ell(c,x,y,rx,ry,rot,fill){c.beginPath();c.ellipse(x,y,rx,ry,rot||0,0,7);c.fillStyle=fill;c.fill()}
function circ(c,x,y,r,fill){c.beginPath();c.arc(x,y,r,0,7);c.fillStyle=fill;c.fill()}
function poly(c,pts,fill,ox,oy,s){c.beginPath();pts.forEach(function(p,i){c[i?'lineTo':'moveTo'](ox+p[0]*s,oy+p[1]*s)});c.closePath();c.fillStyle=fill;c.fill()}
function font(c,px,w){c.font=(w||700)+' '+px+'px '+SANS}
function txt(c,s,x,y,px,col,sp,w,al){font(c,px,w);c.fillStyle=col;c.textAlign=al||'center';c.textBaseline='alphabetic';
 if(!sp){c.fillText(s,x,y);return}
 var ws=[],t=0,i;for(i=0;i<s.length;i++){var cw=c.measureText(s[i]).width;ws.push(cw);t+=cw+sp}t-=sp;var cx=x-(al==='left'?0:al==='right'?t:t/2);c.textAlign='left';
 for(i=0;i<s.length;i++){c.fillText(s[i],cx,y);cx+=ws[i]+sp}}

/* ---------- motifs: (c,x,y,s) centred, s ~ height ---------- */
var M={
 oranges:function(c,x,y,s){ell(c,x-.2*s,y-.18*s,.2*s,.09*s,-.5,'#2f8a3c');ell(c,x+.2*s,y-.2*s,.2*s,.09*s,.5,'#3c9a45');
  circ(c,x-.15*s,y+.08*s,.28*s,'#f4891f');circ(c,x+.18*s,y+.12*s,.24*s,'#f6a02e');ell(c,x-.22*s,y,.07*s,.04*s,-.6,'#ffd08a');ell(c,x+.12*s,y+.05*s,.06*s,.035*s,-.6,'#ffe0a8')},
 bass:function(c,x,y,s){c.save();c.translate(x,y);c.rotate(-.42);ell(c,0,0,.5*s,.2*s,0,'#5f7a1c');ell(c,.02*s,.07*s,.44*s,.1*s,0,'#dccb4e');
  poly(c,[[-.46,0],[-.7,-.2],[-.66,0],[-.7,.2]],'#4a6414',0,0,s);poly(c,[[-.1,-.18],[0,-.34],[.08,-.18]],'#3f5a12',0,0,s);poly(c,[[.1,-.18],[.2,-.3],[.24,-.15]],'#3f5a12',0,0,s);
  circ(c,.3*s,-.04*s,.04*s,'#fff');circ(c,.31*s,-.04*s,.02*s,'#111');c.strokeStyle='#2f420c';c.lineWidth=.025*s;c.beginPath();c.moveTo(.5*s,.04*s);c.lineTo(.3*s,.06*s);c.stroke();c.restore()},
 flamingo:function(c,x,y,s){c.strokeStyle='#ee6f9a';c.lineCap='round';c.lineWidth=.035*s;c.beginPath();c.moveTo(x-.04*s,y+.2*s);c.lineTo(x-.04*s,y+.5*s);c.moveTo(x+.04*s,y+.2*s);c.lineTo(x+.06*s,y+.5*s);c.stroke();
  ell(c,x,y+.12*s,.2*s,.13*s,-.15,'#f27ca3');c.lineWidth=.07*s;c.beginPath();c.moveTo(x+.12*s,y+.06*s);c.bezierCurveTo(x+.34*s,y-.1*s,x-.06*s,y-.1*s,x+.12*s,y-.36*s);c.stroke();
  circ(c,x+.15*s,y-.38*s,.055*s,'#f27ca3');poly(c,[[.19,-.42],[.3,-.36],[.2,-.34]],'#2b2b2b',x,y,s)},
 dolphin:function(c,x,y,s){circ(c,x+.12*s,y+.1*s,.24*s,'#f39a2b');c.save();c.translate(x,y);var k=s;c.beginPath();c.moveTo(-.4*k,.28*k);c.quadraticCurveTo(-.34*k,-.32*k,.16*k,-.3*k);c.quadraticCurveTo(.3*k,-.3*k,.42*k,-.12*k);c.quadraticCurveTo(.3*k,-.14*k,.2*k,-.08*k);c.quadraticCurveTo(-.04*k,.04*k,-.08*k,.3*k);c.closePath();c.fillStyle='#2a8d6c';c.fill();
  poly(c,[[-.4,.28],[-.52,.4],[-.46,.2]],'#2a8d6c',0,0,k);poly(c,[[-.12,.3],[-.02,.46],[-.2,.4]],'#2a8d6c',0,0,k);poly(c,[[-.1,-.28],[-.02,-.42],[.06,-.3]],'#2a8d6c',0,0,k);c.restore()},
 copperhead:function(c,x,y,s){poly(c,[[-.42,-.12],[-.3,-.36],[0,-.26],[.3,-.36],[.42,-.12],[.26,.2],[0,.4],[-.26,.2]],'#f3c63a',x,y,s);
  poly(c,[[-.3,-.06],[-.12,-.02],[-.2,.08]],'#1a1405',x,y,s);poly(c,[[.3,-.06],[.12,-.02],[.2,.08]],'#1a1405',x,y,s);poly(c,[[-.08,.14],[-.04,.34],[0,.14]],'#fff',x,y,s);poly(c,[[.08,.14],[.04,.34],[0,.14]],'#fff',x,y,s);
  c.strokeStyle='#1a1405';c.lineWidth=.03*s;c.beginPath();c.moveTo(x-.1*s,y-.3*s);c.lineTo(x,y-.12*s);c.lineTo(x+.1*s,y-.3*s);c.stroke()},
 jackal:function(c,x,y,s){var p=[[-.3,.34],[-.4,-.34],[-.14,-.12],[0,-.16],[.14,-.12],[.4,-.34],[.3,.34],[0,.46]];poly(c,p,'#bfe0ff',x,y,s);poly(c,[[-.22,.04],[-.08,0],[-.14,.1]],'#0e2a66',x,y,s);poly(c,[[.22,.04],[.08,0],[.14,.1]],'#0e2a66',x,y,s);poly(c,[[-.06,.28],[.06,.28],[0,.38]],'#0e2a66',x,y,s)},
 flamball:function(c,x,y,s){c.strokeStyle='#2fd0c0';c.lineCap='round';c.lineWidth=.07*s;c.beginPath();c.moveTo(x-.3*s,y+.4*s);c.bezierCurveTo(x-.45*s,y-.2*s,x-.1*s,y-.5*s,x+.1*s,y-.34*s);c.stroke();poly(c,[[.08,-.4],[.28,-.3],[.14,-.24]],'#ff5fa2',x,y,s);
  circ(c,x+.04*s,y+.12*s,.24*s,'#fff');c.strokeStyle='#e03a4a';c.lineWidth=.02*s;c.beginPath();c.arc(x-.16*s,y+.12*s,.2*s,-.9,.9);c.stroke();c.beginPath();c.arc(x+.24*s,y+.12*s,.2*s,Math.PI-.9,Math.PI+.9);c.stroke()},
 ball:function(c,x,y,s){circ(c,x,y,.3*s,'#d9622b');c.strokeStyle='#2a1208';c.lineWidth=.025*s;c.beginPath();c.arc(x,y,.3*s,0,7);c.moveTo(x-.3*s,y);c.lineTo(x+.3*s,y);c.moveTo(x,y-.3*s);c.lineTo(x,y+.3*s);c.stroke();c.beginPath();c.arc(x-.34*s,y,.26*s,-.9,.9);c.arc(x+.34*s,y,.26*s,Math.PI-.9,Math.PI+.9);c.stroke()},
 macaw:function(c,x,y,s){c.save();c.translate(x,y);c.rotate(-.2);ell(c,0,0,.26*s,.36*s,.3,'#d42a2a');poly(c,[[-.1,.2],[-.2,.7],[0,.64]],'#c22',0,0,s);ell(c,.1*s,.04*s,.12*s,.26*s,.3,'#2a6fd8');ell(c,.12*s,.0,.07*s,.18*s,.3,'#f3c63a');circ(c,-.1*s,-.3*s,.15*s,'#d42a2a');ell(c,-.16*s,-.3*s,.08*s,.09*s,0,'#fff');circ(c,-.15*s,-.31*s,.025*s,'#111');poly(c,[[-.2,-.36],[-.36,-.28],[-.22,-.2]],'#f4efe4',0,0,s);c.restore()},
 gator:function(c,x,y,s){c.save();c.translate(x,y);c.rotate(-.5);c.beginPath();c.moveTo(-.5*s,.04*s);c.quadraticCurveTo(-.1*s,-.14*s,.3*s,-.06*s);c.lineTo(.56*s,-.12*s);c.lineTo(.56*s,-.04*s);c.lineTo(.34*s,.05*s);c.lineTo(.5*s,.14*s);c.lineTo(.3*s,.12*s);c.quadraticCurveTo(-.1*s,.16*s,-.5*s,.04*s);c.closePath();c.fillStyle='#2a1810';c.fill();circ(c,.22*s,-.07*s,.02*s,'#f6e08a');c.restore()},
 orca:function(c,x,y,s){[[-.14,.02,.0,.34],[.2,.2,.3,.26]].forEach(function(o){c.save();c.translate(x+o[0]*s,y+o[1]*s);c.rotate(-.5+o[2]);ell(c,0,0,o[3]*s,.11*s,0,'#10202c');ell(c,.04*s,.05*s,o[3]*s*.5,.05*s,0,'#fff');poly(c,[[-.04,-.1],[.02,-.26],[.08,-.1]],'#10202c',0,0,s);poly(c,[[-o[3],0],[-o[3]-.12,-.1],[-o[3]-.1,.1]],'#10202c',0,0,s);c.restore()})},
 marlin:function(c,x,y,s){c.save();c.translate(x,y);c.rotate(-.35);ell(c,0,0,.42*s,.1*s,0,'#1d4f95');poly(c,[[-.2,-.08],[-.04,-.4],[.2,-.08]],'#2a78d0',0,0,s);poly(c,[[.38,-.02],[.76,-.01],[.38,.04]],'#1d4f95',0,0,s);poly(c,[[-.4,0],[-.58,-.16],[-.52,0],[-.58,.16]],'#1d4f95',0,0,s);circ(c,.26*s,-.03*s,.02*s,'#fff');c.restore()},
 shield:function(c,x,y,s){poly(c,[[-.3,-.36],[.3,-.36],[.3,.1],[0,.42],[-.3,.1]],'#2f9a4c',x,y,s);poly(c,[[-.22,-.28],[.22,-.28],[.22,.08],[0,.32],[-.22,.08]],'#17692f',x,y,s);ell(c,x,y-.04*s,.12*s,.13*s,0,'#f6f0d8');poly(c,[[-.1,-.14],[-.06,-.24],[-.02,-.15]],'#f6f0d8',x,y,s);poly(c,[[.1,-.14],[.06,-.24],[.02,-.15]],'#f6f0d8',x,y,s)},
 butterflies:function(c,x,y,s){[[-.32,.04,'#f07a2a',-.5],[.22,-.08,'#2f7fe0',.5],[.0,.22,'#f07a2a',.2]].forEach(function(b){c.save();c.translate(x+b[0]*s,y+b[1]*s);c.rotate(b[3]);ell(c,-.09*s,-.05*s,.1*s,.14*s,.5,b[2]);ell(c,.09*s,-.05*s,.1*s,.14*s,-.5,b[2]);ell(c,-.06*s,.1*s,.06*s,.09*s,.3,b[2]);ell(c,.06*s,.1*s,.06*s,.09*s,-.3,b[2]);c.fillStyle='#2a1a10';c.fillRect(-.012*s,-.14*s,.024*s,.3*s);c.restore()})},
 palm:function(c,x,y,s,dir,col){c.save();c.fillStyle=col;c.strokeStyle=col;c.lineCap='round';var tx=x+dir*s*.2,ty=y-s;c.lineWidth=s*.05;c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+dir*s*.02,y-s*.6,tx,ty);c.stroke();
  [[-165,.46],[-130,.5],[-95,.42],[-55,.46],[-20,.48],[15,.3],[165,.3]].forEach(function(f){var a=f[0]*Math.PI/180,L=s*f[1],ex=tx+Math.cos(a)*L,ey=ty+Math.sin(a)*L+L*.38,mx=tx+Math.cos(a)*L*.55,my=ty+Math.sin(a)*L*.55-L*.1,w=s*.035;c.beginPath();c.moveTo(tx,ty);c.quadraticCurveTo(mx,my-w,ex,ey);c.quadraticCurveTo(mx,my+w*1.6,tx,ty);c.fill()});c.restore()},
 seal:function(c,x,y,s,a,b){circ(c,x,y,.4*s,a);circ(c,x,y,.34*s,b);circ(c,x,y,.27*s,a);c.save();c.fillStyle=b;c.translate(x,y);for(var i=0;i<8;i++){c.rotate(Math.PI/4);c.fillRect(-.02*s,-.25*s,.04*s,.12*s)}circ(c,0,0,.1*s,b);c.restore()},
 fist:function(c,x,y,s){circ(c,x,y,.4*s,'#111');c.fillStyle='#fff';rr(c,x-.16*s,y-.04*s,.32*s,.26*s,.05*s);c.fill();for(var i=0;i<4;i++){rr(c,x-.16*s+i*.08*s,y-.2*s,.075*s,.2*s,.03*s);c.fill()}rr(c,x-.24*s,y+.0*s,.1*s,.16*s,.04*s);c.fill()},
 diveflag:function(c,x,y,s){c.fillStyle='#e03a3a';c.fillRect(x-.3*s,y-.3*s,.6*s,.5*s);poly(c,[[-.3,-.3],[.3,.2],[.3,.0],[-.12,-.3]],'#fff',x,y,s);poly(c,[[-.3,-.1],[-.3,.2],[.0,.2]],'#fff',x,y,s)},
 bends:function(c,x,y,s){c.strokeStyle='#e8832a';c.lineWidth=.05*s;c.beginPath();c.arc(x,y,.38*s,0,7);c.stroke();circ(c,x-.02*s,y-.2*s,.06*s,'#e8832a');c.lineCap='round';c.beginPath();c.moveTo(x-.02*s,y-.12*s);c.lineTo(x+.04*s,y+.1*s);c.lineTo(x-.1*s,y+.28*s);c.moveTo(x+.04*s,y+.1*s);c.lineTo(x+.16*s,y+.24*s);c.moveTo(x-.14*s,y-.04*s);c.lineTo(x+.12*s,y-.08*s);c.stroke()},
 cyclist:function(c,x,y,s){c.fillStyle='#10141c';c.strokeStyle='#10141c';c.lineWidth=.03*s;[[-.22,.22],[.2,.22]].forEach(function(w){c.beginPath();c.arc(x+w[0]*s,y+w[1]*s,.14*s,0,7);c.stroke()});c.lineWidth=.04*s;c.beginPath();c.moveTo(x-.22*s,y+.22*s);c.lineTo(x-.02*s,y-.02*s);c.lineTo(x+.2*s,y+.22*s);c.moveTo(x-.02*s,y-.02*s);c.lineTo(x-.06*s,y-.2*s);c.lineTo(x+.14*s,y-.22*s);c.stroke();circ(c,x+.02*s,y-.34*s,.06*s,'#10141c')},
 car:function(c,x,y,s){c.beginPath();c.moveTo(x-.5*s,y+.2*s);c.quadraticCurveTo(x-.5*s,y-.04*s,x-.2*s,y-.1*s);c.lineTo(x+.05*s,y-.26*s);c.quadraticCurveTo(x+.34*s,y-.24*s,x+.52*s,y+.0*s);c.lineTo(x+.52*s,y+.2*s);c.closePath();c.fillStyle='#10141c';c.fill()},
 golfer:function(c,x,y,s){c.strokeStyle='#10141c';c.fillStyle='#10141c';c.lineCap='round';c.lineWidth=.045*s;circ(c,x,y-.34*s,.06*s,'#10141c');c.beginPath();c.moveTo(x,y-.26*s);c.lineTo(x-.02*s,y+.06*s);c.lineTo(x-.08*s,y+.36*s);c.moveTo(x-.02*s,y+.06*s);c.lineTo(x+.08*s,y+.36*s);c.moveTo(x-.01*s,y-.2*s);c.lineTo(x+.12*s,y-.02*s);c.lineTo(x+.2*s,y-.3*s);c.stroke();c.lineWidth=.02*s;c.beginPath();c.moveTo(x+.2*s,y-.3*s);c.lineTo(x+.34*s,y+.34*s);c.stroke()}
};

/* ---------- plate specs ---------- */
function G(id,tab,name,o){o.id='g-'+id;o.tab=tab;o.name=name;return o}
var P=[
 G('oranges','Standard','Leonida Oranges',{bg:'#fdfdf8',head:['LEONIDA','#2f7a43'],foot:['GOODTIME STATE','#2f6f48'],reg:'#1d2b22',motif:'oranges',stk:[['r','#f2c230','#3a2c00']]}),
 G('bass','Standard','Leonida Bass',{bg:'#f8f7ee',head:['LEONIDA','#6a7418'],foot:['GOODTIME STATE','#2d6a4a'],reg:'#1d2b22',motif:'bass',stk:[['l','#2f7a43','#fff'],['r','#f2c230','#3a2c00']]}),
 G('flamingo','Standard','Leonida Flamingo',{bg:'#f9fcfb',head:['LEONIDA','#2c5f5f'],foot:['GOODTIME STATE','#2c5f5f'],reg:'#1a2a2a',motif:'flamingo',stk:[['l','#2fa7a0','#fff'],['r','#161616','#fff']]}),
 G('classic-white','Standard','Leonida Classic White',{bg:'#fbf6ea',bd:['#c4222c',5],head:['LEONIDA','#c4222c'],headL:'75',foot:['GOODTIME STATE','#c4222c'],reg:'#b3202a',stk:[['r','#35a85a','#fff']]}),
 G('classic-green','Standard','Leonida Classic Green',{bg:'#1f7a3c',bd:['#f4f1e6',5],head:['LEONIDA','#f4f1e6'],foot:['GOODTIME STATE','#f4f1e6'],footL:'19',footR:'68',reg:'#f4f1e6'}),
 G('classic-red','Standard','Leonida Classic Red',{bg:'#c1121f',bd:['#f4f1e6',5],head:['LEONIDA','#f4f1e6'],headL:'19',headR:'69',foot:['GOODTIME STATE','#f4f1e6'],reg:'#f6efe2'}),
 G('dolphin-white','Standard','Gloriana Dolphin White',{bg:'#fdfdfb',head:['GLORIANA','#2a7a5a'],foot:['AMERICA','#2a7a5a'],reg:'#17231d',motif:'dolphin',stk:[['br','#f2c230','#3a2c00']]}),
 G('state-motto','Standard','Gloriana State Motto',{bg:'#fdfdfb',topBand:'#2d7a4d',botBand:['#2d7a4d','GLORIANA','#fff'],script:true,reg:'#17331f',stk:[['br','#f4f1e6','#2d3a2f']]}),
 G('dolphin-yellow','Standard','Gloriana Dolphin Yellow',{bg:'#fdfdf8',head:['Gloriana','#2a7a5a'],headL:'98',botBand:['#f0961f','UNITED STATES','#fff'],reg:'#17231d',motif:'dolphin',stk:[['r','#e9e5d6','#3a3a2a']]}),
 G('gl-red','Standard','Gloriana Classic Red',{bg:'#da4a42',head:['GL.USA','#fff7ee'],headL:'19',headR:'88',reg:'#fff7ee',plain:true}),
 G('bends','School','B.E.N.D.S.',{bg:'#0b0b0c',head:['LEONIDA','#e8832a'],foot:['B.E.N.D.S.','#e8832a'],reg:'#e8832a',motif:'bends',stk:[['r','#f2c230','#3a2c00']]}),
 G('diving','School','Diving Institute',{bg:'#f6f8f8',head:['LEONIDA','#a8305a'],botBand:['#d8346a','DIVING INSTITUTE FOR VITAL EDUCATION','#fff'],reg:'#1d1d22',motif:'diveflag',stk:[['r','#f2c230','#3a2c00']]}),
 G('griffin','School','Griffin Shooting School',{bg:'#f6f6f2',head:['LEONIDA','#8b2332'],botBand:['#8b2332','GRIFFIN SHOOTING SCHOOL','#fff'],reg:'#1d1d22',motif:'fist',stk:[['r','#f2c230','#3a2c00']]}),
 G('cognitio','School','Cognitio Sapientia',{bg:'#b02a55',orn:'rgba(255,255,255,.12)',head:['LEONIDA','#fff'],foot:['COGNITIO SAPIENTIA','#fbe6ee'],reg:'#fff',motif:'seal1',stk:[['r','#f2c230','#3a2c00']]}),
 G('college-red','School','Leonida State College Red',{bg:'#f1e6d0',orn:'rgba(125,29,52,.2)',topBand:'#7d1d34',solid:true,head:['LEONIDA','#fff'],botBand:['#7d1d34','LEONIDA STATE COLLEGE','#f1e6d0'],reg:'#4a1020',stk:[['r','#f2c230','#3a2c00']]}),
 G('college-white','School','Leonida State College White',{bg:'#eef3f2',head:['LEONIDA','#262b30'],foot:['LEONIDA STATE COLLEGE','#4a5258'],reg:'#1d2024',motif:'seal2',stk:[['r','#f2c230','#3a2c00']]}),
 G('copperheads','Sport','Ambrosia Copperheads',{bg:'#cf1f2e',head:['LEONIDA','#f6cd45'],botBand:['#8e1520','AMBROSIA COPPERHEADS','#f6cd45'],reg:'#f6cd45',motif:'copperhead',stk:[['r','#f2c230','#3a2c00']]}),
 G('lane','Sport','Stay in Your Lane',{bgG:[[0,'#2e8fd2'],[.45,'#9fd4e6'],[.62,'#f6d95a'],[1,'#f5efc9']],sun:true,head:['LEONIDA','#0f2a4a'],foot:['STAY IN YOUR LANE','#17304f'],reg:'#10141c',scene:'lane',stk:[['r','#f2c230','#3a2c00']]}),
 G('vc-flamingos','Sport','Vice City Flamingos',{bg:'#0a0a0c',head:['LEONIDA','#ff5fa2'],foot:['VICE CITY FLAMINGOS','#ff7fb8'],reg:'#f2f2f2',motif:'flamball',stk:[['r','#f2c230','#3a2c00']]}),
 G('fairway','Sport','Down in the Fairway',{bgG:[[0,'#f6dcc0'],[.62,'#f3b98a'],[.63,'#2db3a6'],[1,'#1f8c86']],sun:true,head:['LEONIDA','#17304f'],foot:['DOWN IN THE FAIRWAY','#fff'],reg:'#10141c',scene:'fairway',stk:[['r','#f2c230','#3a2c00']]}),
 G('jackals','Sport','Capri City Jackals',{bgG:[[0,'#3c82e6'],[1,'#2a62cc']],head:['LEONIDA','#fff'],botBand:['#0f1c55','CAPRI CITY JACKALS','#fff'],reg:'#fff',motif:'jackal',stk:[['r','#f2c230','#3a2c00']]}),
 G('narcos','Sport','Vice City Narcos',{bgG:[[0,'#7fe3d6'],[1,'#4cc7bb']],net:true,head:['LEONIDA','#0f2a3a'],foot:['VICE CITY NARCOS','#0f2a3a'],reg:'#0f2a3a',motif:'ball',wide:true,mal:.3,stk:[['r','#f2c230','#3a2c00']]}),
 G('beaches','Wildlife','Explore Our Beaches',{bg:'#fbf8ef',head:['LEONIDA','#d0262e'],foot:['EXPLORE OUR BEACHES','#a41f26'],reg:'#1d1d22',scene:'beaches',stk:[['r','#f2c230','#3a2c00']]}),
 G('gators','Wildlife','We Got Gators',{bgG:[[0,'#3fb0c8'],[.5,'#f0a04a'],[.66,'#e87a34'],[.67,'#2aa6b8'],[1,'#1b7e92']],sun:true,head:['LEONIDA','#e03a24'],foot:['We Got Gators','#fff'],reg:'#2a1810',motif:'gator',wide:true,stk:[['r','#f2c230','#3a2c00']]}),
 G('oceanarium','Wildlife','Vice City Oceanarium',{bgG:[[0,'#2fd0f0'],[1,'#1a8ee0']],head:['LEONIDA','#0b3a88'],foot:['VICE CITY OCEANARIUM','#fff'],reg:'#071a3a',motif:'orca',wide:true,moy:.76,mal:.95,msz:.3,stk:[['r','#f2c230','#3a2c00']]}),
 G('waters','Wildlife','Protect Leonida\u2019s Waters',{bgG:[[0,'#cdf1ec'],[1,'#a8e3dc']],rings:true,head:['LEONIDA','#0d4a58'],foot:['PROTECT LEONIDA\u2019S WATERS','#0d4a58'],reg:'#0a2f3a',motif:'marlin',wide:true,moy:.76,mal:.9,msz:.34,stk:[['r','#f2c230','#3a2c00']]}),
 G('endangered','Wildlife','I\u2019m Keeping It Endangered',{bg:'#ee7626',head:['LEONIDA','#fff4e0'],foot:['I\u2019M KEEPING IT ENDANGERED','#fff4e0'],reg:'#fff8ea',motif:'shield',stk:[['r','#f2c230','#3a2c00']]}),
 G('pollinated','Wildlife','Keep Leonida Pollinated',{bg:'#ffffff',sky:true,head:['LEONIDA','#2a8f8f'],botBand:['#a6d99f','KEEP LEONIDA POLLINATED','#1f5a2a'],reg:'#1d3a2a',motif:'butterflies',wide:true,moy:.76,mal:.95,msz:.3,stk:[['r','#f2c230','#3a2c00']]})
];
var BYID={};P.forEach(function(p){BYID[p.id]=p});
function clean(s){return String(s||'').toUpperCase().replace(/[^A-Z0-9 \-]/g,'').replace(/ {2,}/g,' ').slice(0,8).trim()}

/* ---------- drawing ---------- */
function scene(c,k,W,H,u){
 if(k==='lane'){M.cyclist(c,W*.2,H*.78,H*.3);M.car(c,W*.84,H*.78,H*.3)}
 if(k==='fairway'){M.palm(c,W*.12,H*.64,H*.4,1,'#1f8c86');M.palm(c,W*.9,H*.64,H*.38,-1,'#1f8c86');M.golfer(c,W*.22,H*.74,H*.26)}
 if(k==='beaches'){M.palm(c,W*.1,H*.86,H*.5,1,'#2f8a3c');M.macaw(c,W*.86,H*.5,H*.4)}}
function drawGame(c,spec,textRaw,W,H){
 var u=H/600,str=clean(textRaw),ph=!str;if(ph)str='YOUR TAG';
 c.save();rr(c,0,0,W,H,34*u);c.clip();
 /* background */
 if(spec.bgG)c.fillStyle=lin(c,0,0,0,H,spec.bgG);else c.fillStyle=spec.bg;c.fillRect(0,0,W,H);
 if(spec.sun){circ(c,W*.5,H*.62,H*.3,'rgba(255,170,60,.85)')}
 if(spec.sky){c.fillStyle=lin(c,0,0,0,H,[[0,'#cfe9fb'],[.45,'#eef7fd'],[1,'#fff']]);c.fillRect(0,0,W,H);c.fillStyle='#fff';[[.2,.3,.1],[.45,.36,.12],[.75,.3,.1],[.9,.4,.09]].forEach(function(q){c.beginPath();c.arc(W*q[0],H*q[1],H*q[2],0,7);c.fill()})}
 if(spec.rings){c.strokeStyle='rgba(255,255,255,.55)';c.lineWidth=2*u;for(var i=0;i<26;i++){c.beginPath();c.arc((i*173%W),(i*97%H),(20+i%5*14)*u,0,7);c.stroke()}}
 if(spec.net){c.strokeStyle='rgba(255,255,255,.28)';c.lineWidth=2*u;for(var x=-H;x<W+H;x+=28*u){c.beginPath();c.moveTo(x,0);c.lineTo(x+H,H);c.moveTo(x+H,0);c.lineTo(x,H);c.stroke()}}
 if(spec.orn){c.strokeStyle=spec.orn;c.lineWidth=3*u;for(var j=0;j<14;j++){c.beginPath();c.arc(W*(j/13),H*.5,H*.42,0,7);c.stroke()}}
 if(spec.solid){c.fillStyle=spec.topBand;c.fillRect(0,0,W,H*.3)}else if(spec.topBand){c.fillStyle=lin(c,0,0,0,H*.3,[[0,spec.topBand],[1,spec.topBand+'00']]);if(spec.topBand.length===7){c.fillStyle=lin(c,0,0,0,H*.34,[[0,spec.topBand],[.55,spec.topBand],[1,'rgba(255,255,255,0)']])}c.fillRect(0,0,W,H*.34)}
 if(spec.script){c.strokeStyle='rgba(255,255,255,.85)';c.lineWidth=3*u;c.lineCap='round';c.beginPath();for(var q=W*.28;q<W*.72;q+=6*u){var yy=H*.17+Math.sin(q/(10*u))*4*u;c[q===W*.28?'moveTo':'lineTo'](q,yy)}c.stroke()}
 scene(c,spec.scene,W,H,u);
 var botH=spec.botBand?H*.17:0;
 if(spec.botBand){c.fillStyle=spec.botBand[0];c.fillRect(0,H-botH-6*u,W,botH+6*u);if(spec.id==='g-dolphin-yellow'){c.fillStyle=lin(c,0,H*.55,0,H,[[0,'rgba(255,255,255,0)'],[1,'rgba(240,150,31,.5)']]);c.fillRect(0,H*.55,W,H*.4);c.fillStyle=spec.botBand[0];c.fillRect(0,H-botH-6*u,W,botH+6*u)}}
 c.restore();
 /* border */
 if(spec.bd){rr(c,22*u,22*u,W-44*u,H-44*u,20*u);c.strokeStyle=spec.bd[0];c.lineWidth=spec.bd[1]*u;c.stroke()}
 rr(c,.75*u,.75*u,W-1.5*u,H-1.5*u,34*u);c.strokeStyle='rgba(0,0,0,.28)';c.lineWidth=1.5*u;c.stroke();
 /* header / footer */
 var hy=H*.2,hs=Math.round(H*.105);
 if(spec.head){var hc=spec.head[1],ht=spec.head[0];
  txt(c,ht,W/2,hy,hs,hc,hs*.2,800);
  if(spec.headL)txt(c,spec.headL,W*.17,hy,hs*.8,hc,hs*.1,700,'center');if(spec.headR)txt(c,spec.headR,W*.83,hy,hs*.8,hc,hs*.1,700,'center')}
 var fy=H-botH-(spec.botBand?H*.0:0);
 if(spec.botBand){var bt=spec.botBand[1],bs=Math.round(H*.052);font(c,bs,700);var bw=c.measureText(bt).width+bs*.12*bt.length,k=Math.min(1,(W*.8)/bw);txt(c,bt,W/2,H-botH/2+bs*.34,bs*k,spec.botBand[2],bs*k*.12,700)}
 else if(spec.foot){var ft=spec.foot[0],fs=Math.round(H*.058),fyy=H*.9;font(c,fs,700);var fw=c.measureText(ft).width+fs*.16*ft.length,fk=Math.min(1,(W*.76)/fw);txt(c,ft,W/2,fyy,fs*fk,spec.foot[1],fs*fk*.16,700);
  if(spec.footL)txt(c,spec.footL,W*.14,fyy,fs,spec.foot[1],fs*.1,700);if(spec.footR)txt(c,spec.footR,W*.86,fyy,fs,spec.foot[1],fs*.1,700)}
 /* stickers */
 var d=new Date(),mm=('0'+(d.getMonth()+1)).slice(-2),yy2=String((d.getFullYear()+1)%100),sw=W*.095,sh=H*.085;
 (spec.stk||[]).forEach(function(s){var side=s[0],x=side==='l'?W*.06:side==='br'?W-sw-W*.05:W-sw-W*.06,y=side==='br'?H*.72:H*.065;
  rr(c,x,y,sw,sh,4*u);c.fillStyle=s[1];c.fill();txt(c,mm+'-'+yy2,x+sw/2,y+sh*.7,sh*.56,s[2],0,700)});
 /* slots */
 c.fillStyle='rgba(0,0,0,.28)';[[.045,.5],[.955,.5]].forEach(function(p){c.fillRect(W*p[0]-9*u,H*p[1]-2*u,18*u,4*u)});
 /* registration */
 var hasM=!!spec.motif,wide=spec.wide,ms=H*.34,gap=hasM&&!wide?ms*.95:0;
 var capMax=H*.29,maxW=(wide||spec.scene)?W*.68:W*.78,cy=spec.plain?H*.6:H*.56,base=100;
 var parts=null;
 if(gap&&str.length>3){var sp=str.indexOf(' ');parts=sp>0?[str.slice(0,sp),str.slice(sp+1)]:[str.slice(0,Math.ceil(str.length/2)),str.slice(Math.ceil(str.length/2))]}
 /* motif */
 if(spec.motif){var mx=W/2,my=cy-H*.02,al=1;if(wide){mx=W*.5;my=(spec.moy||.56)*H;al=spec.mal||.42;ms=H*(spec.msz||.6)}else if(!parts){al=.28;ms=H*.5}
  c.save();c.globalAlpha=al;
  if(spec.motif==='seal1')M.seal(c,mx,my,ms*1.05,'#fbe6ee','#b02a55');else if(spec.motif==='seal2')M.seal(c,mx,my,ms*1.05,'#7d1d34','#eef3f2');
  else if(spec.motif==='palm')M.palm(c,mx,my+ms/2,ms,1,'#2f8a3c');else M[spec.motif](c,mx,my,ms);
  c.restore()}
 font(c,base,700);var asc=c.measureText('H').actualBoundingBoxAscent||base*.72;
 function mw(s,px,sp){font(c,px,700);var t=0;for(var i=0;i<s.length;i++)t+=(s[i]===' '?px*.34:c.measureText(s[i]).width)+sp;return t-sp}
 var whole=parts?parts[0]+parts[1]:str,wb=mw(whole,base,base*.07)+(parts?base*.07:0),px=Math.min(base*(maxW-(parts?gap:0))/wb,base*capMax/asc),cap=asc/base*px,sp2=px*.07,by=cy+cap/2;
 if(ph)c.globalAlpha=.4;
 function dr(s,cx){font(c,px,700);var w=mw(s,px,sp2),x=cx-w/2;c.textAlign='left';for(var i=0;i<s.length;i++){if(s[i]!==' '){if(wide){c.fillStyle='rgba(255,255,255,.35)';c.fillText(s[i],x+2*u,by+2*u)}c.fillStyle=spec.reg;c.fillText(s[i],x,by)}x+=(s[i]===' '?px*.34:c.measureText(s[i]).width)+sp2}}
 if(parts){var wl=mw(parts[0],px,sp2),wr=mw(parts[1],px,sp2),tot=wl+gap+wr;dr(parts[0],W/2-tot/2+wl/2);dr(parts[1],W/2+tot/2-wr/2)}else dr(str,W/2);
 c.globalAlpha=1;
}
window.GLGame={list:P,byId:BYID,tabs:['Standard','School','Sport','Wildlife'],draw:function(c,id,text,W,H){var s=BYID[id];if(s)drawGame(c,s,text,W,H)}};
})();
