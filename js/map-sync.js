/* Gatorline Map <-> 100% Tracker sync (shared by map.html and tracker.html).
   Found map pins live inside the 100% tracker save (localStorage key gta6hq:tracker) as  m:{pinId:1}
   plus the map's Hide Found choice as  mh:1 . Nothing is sent anywhere; there is no new storage key.
   Pin IDs are the slug of the pin name (a second pin with the same name gets "-<place>" added).
   Save codes: GL1.<tracker ticks>.<tracker counts>[.<map pins>]  -- the 4th part is a bitfield over
   js/map-data.js pin order and js/tracker-data.js item order (both append-only). Old 3-part codes still load. */
(function(){
'use strict';
var KEY='gta6hq:tracker';
/* pins you can actually "find": shops (stores, clothing) are places to visit, not 100% finds */
var CHECKABLE={weapon:1,car:1,secret:1,money:1,wildlife:1,photo:1};
var CAT={weapon:['#ff4d6d','Weapons','Picked up'],car:['#ff9a4a','Cars','Found'],secret:['#b07cff','Secrets','Found'],money:['#ffe14d','Money','Done'],wildlife:['#a6ff5c','Wildlife','Found'],photo:['#4dd8ff','Photo Spots','Shot']};
var slug=function(s){return String(s).toLowerCase().replace(/['\u2019]/g,'').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')};
var PINS=null,BYID={};
function pins(){if(PINS)return PINS;var D=window.MAPD;if(!D||!D.pins)return[];var seen={};
  PINS=D.pins.map(function(p,i){var id=slug(p.n);if(seen[id])id=id+'-'+slug(p.at);var b=id,k=2;while(seen[id])id=b+'-'+(k++);seen[id]=1;
    var o={id:id,i:i,c:p.c,n:p.n,at:p.at,sub:p.sub||'',st:p.st,ok:!!CHECKABLE[p.c]};BYID[id]=o;return o});return PINS}
function raw(){try{var o=JSON.parse(localStorage.getItem(KEY)||'null');return o&&typeof o==='object'?o:{}}catch(e){return{}}}
function write(o){o.t=Date.now();if(!o.v)o.v=1;try{localStorage.setItem(KEY,JSON.stringify(o));return true}catch(e){return false}}
function cleanM(m){var out={};if(m&&typeof m==='object'){pins();Object.keys(m).forEach(function(k){if(m[k]&&BYID[k]&&BYID[k].ok)out[k]=1})}return out}
function found(){return cleanM(raw().m)}
var listeners=[];function emit(){var m=found();listeners.forEach(function(f){try{f(m)}catch(e){}})}
function onChange(f){listeners.push(f)}
addEventListener('storage',function(e){if(e.key===KEY||e.key===null)emit()});
function setFound(id,on){var o=raw();var m=cleanM(o.m);if(on)m[id]=1;else delete m[id];o.m=m;var ok=write(o);emit();return ok}
function hide(v){var o=raw();if(v===undefined)return !!o.mh;if(v)o.mh=1;else delete o.mh;write(o);return !!v}
function stats(m){m=m||found();var by={},done=0,total=0;pins().forEach(function(p){if(!p.ok)return;var c=by[p.c]||(by[p.c]={done:0,total:0});c.total++;total++;if(m[p.id]){c.done++;done++}});return{done:done,total:total,by:by}}

/* ---- save codes (shared with tracker.js) ---- */
var b64=function(a){var s='';a.forEach(function(x){s+=String.fromCharCode(x)});return btoa(s).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'')};
var unb64=function(s){s=s.replace(/-/g,'+').replace(/_/g,'/');while(s.length%4)s+='=';var bin=atob(s),a=[];for(var i=0;i<bin.length;i++)a.push(bin.charCodeAt(i));return a};
var ORDER=null;
function order(){if(ORDER)return ORDER;var T=window.TK_DATA;if(!T)return null;var chk=[],ck=[],seen={};
  T.cats.forEach(function(c){c.groups.forEach(function(g){g.items.forEach(function(it){if(c.type==='check'||it.u==='auto')chk.push(it.id);else{var k=it.key||it.id;if(!seen[k]){seen[k]=1;ck.push(k)}}})})});
  ORDER={chk:chk,cnt:ck};return ORDER}
function bits(list,has){var bytes=new Array(Math.ceil(list.length/8)).fill(0);list.forEach(function(x,i){if(has(x))bytes[i>>3]|=1<<(i&7)});while(bytes.length&&!bytes[bytes.length-1])bytes.pop();return b64(bytes)}
function encode(o){var O=order();if(!O)return '';o=o||raw();var d=o.d||{},n=o.n||{},m=cleanM(o.m);
  var counts=O.cnt.map(function(k){var v=Math.floor(Number(n[k])||0);return v>0?v.toString(36):''}).join('_').replace(/_+$/,'');
  var mp=bits(pins(),function(p){return m[p.id]});return 'GL1.'+bits(O.chk,function(id){return d[id]})+'.'+counts+(mp?'.'+mp:'')}
function decode(code){var O=order();if(!O)return null;code=String(code||'').trim().replace(/^.*#import=/,'');try{code=decodeURIComponent(code)}catch(e){}
  var x=/^GL(\d+)\.([A-Za-z0-9_-]*)\.([0-9a-z_]*)(?:\.([A-Za-z0-9_-]*))?$/.exec(code);if(!x||Number(x[1])!==1)return null;
  try{var by=unb64(x[2]),d={},n={},m={};O.chk.forEach(function(id,i){if((by[i>>3]||0)&(1<<(i&7)))d[id]=1});
    x[3].split('_').forEach(function(v,i){if(v&&O.cnt[i])n[O.cnt[i]]=parseInt(v,36)});
    if(x[4]){var mb=unb64(x[4]);pins().forEach(function(p,i){if(p.ok&&((mb[i>>3]||0)&(1<<(i&7))))m[p.id]=1})}
    return{v:1,d:d,n:n,m:m,hasMap:!!x[4]}}catch(e){return null}}
/* load a decoded code into the shared save, keeping preferences (spoiler shield, filters) */
function apply(dec){var o=raw();o.v=1;o.d=dec.d;o.n=dec.n;o.m=dec.m||{};var ok=write(o);emit();return ok}
function copy(text){return new Promise(function(res,rej){if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(text).then(res,rej);else rej()})}

window.GLSync={KEY:KEY,CAT:CAT,slug:slug,pins:pins,pin:function(id){pins();return BYID[id]},found:found,setFound:setFound,hide:hide,stats:stats,onChange:onChange,emit:emit,encode:encode,decode:decode,apply:apply,copy:copy,cleanM:cleanM};
})();
