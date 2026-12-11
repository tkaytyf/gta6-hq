/* Gatorline Weapon Comparator (weapon-comparator.html). Pure client side, no network.
   Weapon names, classes and where-to-find come from Gatorline's weapon list (data.js, GTA Town + Fextralife).
   Stat bars (Damage, Accuracy, Handling, Range 0-10), magazine size and fire style come from the weapon pages
   in Dexerto's GTA 6 weapon database (checked 2026-12-11). Attachment effects and TTK are Gatorline planning
   estimates, not game values. Saved matchup lives in localStorage key gl-weapon-comp-v1. */
(function(){
'use strict';
/* [name, class, subclass, base, damage, accuracy, handling, range, magazine|null, fire style, area, how] */
var W=[
["Assassin Nipper .38","Pistol","Compact Pistol","Scorpio Nipper ",2.8,3.5,8.7,2.7,8,"Semi-Auto","Permit Keys","Hidden spot"],
["Black Eagle Import Kalinga","Pistol",".50 Cal Pistol","Fairview Kalinga ",7.0,4.2,7.6,5.0,7,"Semi-Auto","Balsero","Hidden spot"],
["PTT Youngin$ K17","Pistol","Service Pistol","Klose K17",4.0,4.5,7.9,4.1,null,"Semi-Auto","Southside","Gang op loot"],
["San4San K17","Pistol","Service Pistol","Klose K17",4.0,4.6,7.8,3.8,null,"Semi-Auto","Stockyard","Gang op loot"],
["Stoner K17 MCD","Pistol","Automatic Pistol","Klose K17 MCD",4.0,3.2,7.3,4.2,null,"Full Auto","Ambrosia","Hidden spot"],
["The Patriarch DRX","Pistol","Tactical Pistol","Schlamm DRX",4.0,4.9,7.2,4.2,21,"Semi-Auto","Kalaga Reservoir","Hidden spot"],
["Turnt Nipper .38","Pistol","Compact Pistol","Scorpio Nipper ",2.8,3.2,8.8,3.0,8,"Semi-Auto","Bobcat Bight","Hidden spot"],
["Cargo H&L .38","Revolver","Double Action Revolver","Hawk & Little ",2.5,5.0,8.6,4.5,6,"Semi-Auto","Port Vice City","Hidden spot"],
["Couch Potato Mustang .357","Revolver","Magnum Revolver","Duke Mustang ",5.7,4.5,8.4,5.1,6,"Semi-Auto","Port Gellhorn","Hidden spot"],
["Lyle's H&L .38","Revolver","Double Action Revolver","Hawk & Little ",2.5,5.0,9.0,4.1,6,"Semi-Auto","Bonanza","Hidden spot"],
["Swamp Bait Akulus","Revolver","Heavy Revolver","Scorpio Akulus",7.0,4.2,7.2,6.4,6,"Semi-Auto","Hamlet","Hidden spot"],
["Chromium W-10","SMG","Micro SMG","Wortham W-10",4.2,3.1,6.9,3.2,50,"Full Auto","La Perle","Gang op loot"],
["Chronic Vatra","SMG","Heavy SMG","BZI Vatra",4.2,5.5,4.6,3.6,50,"Full Auto","North Mariana County","Gang op loot"],
["Conspiracist Type 9","SMG","Machine Pistol","Zhang Wu Type 9",4.2,5.0,5.8,3.9,21,"Full Auto","Balsero","Hidden spot"],
["Crabshack VF5","SMG","Military SMG","Vom Feuer VF5",4.2,4.2,7.1,4.5,30,"Full Auto","Pelican Valley","Hidden spot"],
["Double Cross Vatra","SMG","Heavy SMG","BZI Vatra",4.2,3.8,6.5,3.6,36,"Full Auto","Mariana County","Hidden spot"],
["Guardia Brothers VF5","SMG","Military SMG","Vom Feuer VF5",4.2,6.7,4.5,4.2,40,"Full Auto","Balsero","Gang op loot"],
["Little Friend W-10","SMG","Micro SMG","Wortham W-10",4.2,3.4,6.6,3.2,50,"Full Auto","Ocean Beach","Hidden spot"],
["Marabunta Grande Type 9","SMG","Machine Pistol","Zhang Wu Type 9",4.2,4.5,6.7,3.5,20,"Full Auto","East Lummox County","Gang op loot"],
["Scrapper VF5C","SMG","Compact Military SMG","Vom Feuer VF5C",4.2,3.5,8.2,3.7,40,"Full Auto","Port Gellhorn","Gang op loot"],
["Dirty Drifter","Shotgun","Double Barrel Shotgun","Shrewsbury Drifter",8.0,4.3,4.8,2.5,2,"Break Action","Bonanza","Hidden spot"],
["Final Chapter KVGA-12","Shotgun","Auto Shotgun","Kozlov KVGA-12",7.2,5.5,4.5,2.1,12,"Full Auto","Ambrosia","Gang op loot"],
["Final Chapter Shortstraw","Shotgun","Sporting Sawed-Off","Mason & Keen Shortstraw",8.0,3.6,6.0,2.4,2,"Break Action","Ambrosia","Gang op loot"],
["Gutterball Moreland 850","Shotgun","Pump Action Shotgun","Fortune & Son Moreland 850",7.5,5.7,3.6,2.9,8,"Pump Action","Port Gellhorn","During a mission"],
["Hellspawn Comshot 12","Shotgun","Combat Shotgun","Goodwin Comshot 12",7.7,4.2,4.0,2.5,7,"Semi-Auto","North Kelly County","Reward"],
["Hostile Super400","Shotgun","Heavy Shotgun","Girardi Super400",7.4,4.3,5.3,3.3,7,"Semi-Auto","Grassrivers","Gang op loot"],
["San4San Gorse 425","Shotgun","Stubby Shotgun","Fortune & Son Gorse 425",7.5,3.6,6.7,2.0,5,"Pump Action","Rockridge","Gang op loot"],
["Smuggler Gorse 425","Shotgun","Stubby Shotgun","Fortune & Son Gorse 425",7.5,3.8,6.2,2.0,5,"Pump Action","Permit Keys","Hidden spot"],
["Throttler Verro","Shotgun","Semi-Auto Stubby Shotgun","Girardi Verro",7.4,4.2,6.6,2.0,5,"Semi-Auto","Belville","Gang op loot"],
["Unpacked Comshot 12","Shotgun","Combat Shotgun","Goodwin Comshot 12",7.7,4.5,3.7,2.5,7,"Semi-Auto","Key Lento","Hidden spot"],
["Clunker 556","Assault Rifle","Carbine Rifle","Duke 556",5.0,5.8,6.8,5.8,30,"Full Auto","Port Gellhorn","Gang op loot"],
["Cockroach Xtreme 556","Assault Rifle","Carbine Rifle","Duke 556",5.0,6.1,6.1,5.5,40,"Full Auto","Tequesta","Hidden spot"],
["Cold War 556","Assault Rifle","Carbine Rifle","Duke 556",5.0,7.5,4.0,7.3,30,"Full Auto","North Mariana County","Hidden spot"],
["Drug Mule KZ-59","Assault Rifle","Assault Rifle","Kozlov KZ-59",5.4,4.5,5.9,6.5,30,"Full Auto","Riquezas Keys / Permit Keys*","Hidden spot"],
["GRX 556","Assault Rifle","Carbine Rifle","Duke 556",5.0,6.3,5.9,5.8,40,"Full Auto","Balsero","Gang op loot"],
["Kingpin Heathen","Assault Rifle","Bullpup Rifle","Hillinger Heathen",5.0,6.9,5.1,6.6,20,"3-Round Burst","Vespucci Island","Gang op loot"],
["Kolt & Associates 556","Assault Rifle","Carbine Rifle","Duke 556",5.0,7.5,5.2,6.1,30,"Full Auto","Port Gellhorn","Gang op loot"],
["La Polilla Negra KZ-59","Assault Rifle","Assault Rifle","Kozlov KZ-59",5.4,5.2,5.2,6.5,30,"Full Auto","Watson Bay","Gang op loot"],
["La Polilla Negra VF-G1","Assault Rifle","Special Carbine","Vom Feuer VF-G1",5.0,6.2,6.2,5.6,30,"Full Auto","Watson Bay","Gang op loot"],
["Marabunta Grande KZ-59","Assault Rifle","Assault Rifle","Kozlov KZ-59",5.4,4.5,6.0,6.5,30,"Full Auto","Hamlet","Gang op loot"],
["San4San KZ-59","Assault Rifle","Assault Rifle","Kozlov KZ-59",5.4,5.3,5.5,6.5,30,"Full Auto","La Perle","Gang op loot"],
["Black Eagle Import M306 TMR","Tactical Rifle","Marksman Elite Rifle","Hillinger M306 TMR",6.2,9.5,4.1,7.5,20,"Semi-Auto","Balsero","Hidden spot"],
["Kingfishers W-22","Small Game Rifle","Small Game Rifle","Wortham W-22",1.5,8.4,5.4,6.7,15,"Semi-Auto","Wetman Bay","Gang op loot"],
["Redneck W-22","Small Game Rifle","Small Game Rifle","Wortham W-22",1.5,8.3,5.6,7.0,15,"Semi-Auto","Moreau","Hidden spot"],
["Cruel Huntsman's SM-69","Sniper","Hunting Sniper Rifle","Shrewsbury SM-69",6.8,9.2,2.3,9.2,5,"Bolt Action","Pelican Valley","Hidden spot"],
["Kingfishers Laird 350","Sniper","Sporting Sniper Rifle","Fortune & Son Laird 350",6.5,8.6,3.9,8.4,5,"Bolt Action","Gullet Marsh","Gang op loot"],
["Twin's Laird 350","Sniper","Sporting Sniper Rifle","Fortune & Son Laird 350",6.5,9.1,3.7,8.0,5,"Bolt Action","Lummox County","Hidden spot"],
["Mercenary LMG 6","Machine Gun","Assault Machine Gun","Goodwin LMG 6",6.8,3.6,2.3,6.5,100,"Full Auto","Port Vice City","Hidden spot"],
["Donnie's H&L .38","Story weapon","Double Action Revolver","Hawk & Little ",2.5,5.0,9.0,4.1,6,"Semi-Auto","Key Lento","During a mission"],
["FIB SM-69","Story weapon","Hunting Sniper Rifle","Shrewsbury SM-69",6.8,8.6,2.2,8.8,6,"Bolt Action","Vice Beach","During a mission"],
["IAA SMS-01","Story weapon","Advanced Sniper Rifle","Shrewsbury SMS-01",6.8,8.8,2.8,8.0,5,"Bolt Action","Washington Beach","During a mission"],
["Internal Affairs FF-SR","Story weapon","Combat Sniper Rifle","Fairview FF-SR",8.0,9.3,2.0,8.7,10,"Bolt Action","Washington Beach","During a mission"],
["Pete's KZ-59","Story weapon","Assault Rifle","Kozlov KZ-59",5.4,5.5,5.7,6.1,30,"Full Auto","Sundown","During a mission"]
];
var CLS=[['all','All'],['Pistol','Pistol'],['Revolver','Revolver'],['SMG','SMG'],['Shotgun','Shotgun'],['Rifle','Rifles'],['Sniper','Sniper'],['Machine Gun','LMG'],['Story weapon','Story \u26A0']];
var RIFLE={'Assault Rifle':1,'Tactical Rifle':1,'Small Game Rifle':1};
var ATT=[['sup','Suppressor','Suppr.'],['mag','Extended Mag','Ext. Mag'],['opt','Optic / Scope','Optic'],['grip','Grip','Grip']];
/* PLANNING ESTIMATES (not game values): stat nudges per attachment */
var MOD={sup:{dmg:-0.2,rng:-0.3,hnd:0.2},mag:{hnd:-0.3},opt:{acc:0.5,rng:0.4,hnd:-0.2},grip:{hnd:0.5,acc:0.2}};
var FIRE={'Full Auto':[0.10,9],'3-Round Burst':[0.14,8],'Semi-Auto':[0.28,6],'Pump Action':[0.9,3.5],'Break Action':[0.7,3],'Bolt Action':[1.2,2]};
var KEY='gl-weapon-comp-v1',AIM=0.3;
var $=function(i){return document.getElementById(i)};
var S={cls:'all',a:null,b:null,aa:{},ab:{}};
var byName={};W.forEach(function(w,i){byName[w[0]]=i});
function isStory(w){return w[1]==='Story weapon'}
function inCls(w,c){if(c==='all')return !isStory(w);if(c==='Rifle')return !!RIFLE[w[1]];return w[1]===c}
function list(){return W.map(function(w,i){return i}).filter(function(i){return inCls(W[i],S.cls)})}
function clamp(v,a,b){return Math.max(a,Math.min(b,v))}
function r1(v){return Math.round(v*10)/10}
function eff(i,att){var w=W[i],o={dmg:w[4],acc:w[5],hnd:w[6],rng:w[7],mag:w[8],mod:{}};
  Object.keys(att).forEach(function(k){if(!att[k])return;var m=MOD[k];Object.keys(m).forEach(function(s){o[s]=clamp(o[s]+m[s],0,10);o.mod[s]=1});
    if(k==='mag'&&o.mag){o.mag=Math.round(o.mag*1.5);o.mod.mag=1}});
  var f=FIRE[w[9]]||[0.3,5];o.int=f[0];o.rof=f[1];
  var pts=1.6*o.dmg*o.dmg,hits=Math.max(1,Math.ceil(100/Math.max(1,pts)));o.hits=hits;
  function ttk(hc){return AIM+Math.max(0,hits/hc-1)*o.int}
  o.hcC=clamp(0.5+0.04*o.hnd+0.03*o.acc,0.3,0.97);
  o.hcM=clamp(0.12+0.05*o.acc+0.07*o.rng,0.05,0.95);
  o.hcL=clamp(0.1*o.rng+0.03*o.acc-0.45,0.03,0.95);
  o.tClose=ttk(o.hcC);o.tMid=ttk(o.hcM);o.tLong=ttk(o.hcL);o.ttk=o.tMid;
  return o}
function ttkTxt(v){return v>=30?'30+ s':(v>=10?Math.round(v):r1(v).toFixed(1))+' s'}
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function short(s){return s.length>22?s.slice(0,21)+'\u2026':s}

/* ---------- state ---------- */
function load(){var h={};try{h=JSON.parse(localStorage.getItem(KEY)||'{}')}catch(e){}
  var p={};if(location.hash.length>1)location.hash.slice(1).split('&').forEach(function(kv){var x=kv.split('=');try{p[x[0]]=decodeURIComponent(x[1]||'')}catch(e){}});
  function att(s){var o={};ATT.forEach(function(a){o[a[0]]=(s||'').indexOf(a[0].charAt(0))>-1});return o}
  var src=p.a&&byName[p.a]!=null?{a:p.a,b:p.b,aa:att(p.aa),ab:att(p.ab)}:{a:h.a,b:h.b,aa:h.aa||{},ab:h.ab||{}};
  S.a=byName[src.a]!=null?byName[src.a]:byName['Cold War 556'];
  S.b=byName[src.b]!=null?byName[src.b]:byName['Dirty Drifter'];
  S.aa=src.aa||{};S.ab=src.ab||{};
  if(isStory(W[S.a])||isStory(W[S.b])){S.cls='Story weapon'}}
function codeAtt(o){return ATT.filter(function(a){return o[a[0]]}).map(function(a){return a[0].charAt(0)}).join('')}
function save(){try{localStorage.setItem(KEY,JSON.stringify({a:W[S.a][0],b:W[S.b][0],aa:S.aa,ab:S.ab}))}catch(e){}
  try{history.replaceState(null,'','#a='+encodeURIComponent(W[S.a][0])+'&b='+encodeURIComponent(W[S.b][0])+(codeAtt(S.aa)?'&aa='+codeAtt(S.aa):'')+(codeAtt(S.ab)?'&ab='+codeAtt(S.ab):''))}catch(e){}}

/* ---------- render ---------- */
function fillSel(id,cur,other){var sel=$(id),ids=list();if(ids.indexOf(cur)<0)ids.unshift(cur);
  var groups={},order=[];ids.forEach(function(i){var c=W[i][1];if(!groups[c]){groups[c]=[];order.push(c)}groups[c].push(i)});
  sel.innerHTML=order.map(function(c){return '<optgroup label="'+esc(c)+'">'+groups[c].sort(function(x,y){return W[x][0]<W[y][0]?-1:1}).map(function(i){return '<option value="'+i+'"'+(i===cur?' selected':'')+'>'+esc(W[i][0])+'</option>'}).join('')+'</optgroup>'}).join('')}
function metaTxt(i){var w=W[i];return esc(w[2])+' \u00b7 '+esc(w[9])+' \u00b7 '+(w[8]?w[8]+' rd':'mag n/a')}
function renderAtt(box,att,side){box.innerHTML=ATT.map(function(a){return '<button type="button" class="wc-chip" data-side="'+side+'" data-att="'+a[0]+'" aria-pressed="'+(att[a[0]]?'true':'false')+'" aria-label="'+a[1]+'"><span class="l">'+a[1]+'</span><span class="s">'+a[2]+'</span></button>'}).join('')}
function row(label,sub,va,vb,fa,fb,hi,pa,pb,ma,mb){
  /* pa/pb 0-1 bar widths; hi: true = bigger wins; returns html */
  var d=va-vb,lead=Math.abs(d)<0.05?'':(((hi?d>0:d<0))?'A':'B'),amt=Math.abs(d);
  return '<div class="wc-row"><div class="wc-rl"><span class="wc-rn">'+label+(sub?'<small>'+sub+'</small>':'')+'</span>'+
   '<span class="wc-rv"><b class="a'+(lead==='A'?' w':'')+'">'+fa+(ma?'*':'')+'</b><b class="b'+(lead==='B'?' w':'')+'">'+fb+(mb?'*':'')+'</b></span>'+
   '<span class="wc-rd'+(lead?' '+lead.toLowerCase():'')+'">'+(lead?lead+' +'+fmtD(amt,label):'Tie')+'</span></div>'+
   '<div class="wc-tr"><i class="a'+(lead==='A'?' w':'')+'" style="width:'+(clamp(pa,0.02,1)*100).toFixed(1)+'%"></i></div>'+
   '<div class="wc-tr"><i class="b'+(lead==='B'?' w':'')+'" style="width:'+(clamp(pb,0.02,1)*100).toFixed(1)+'%"></i></div></div>'}
function fmtD(v,label){return label==='Magazine'?String(Math.round(v)):(label==='Est. TTK'?r1(v)+'s':r1(v).toFixed(1))}
function band(name,ta,tb){var lo=Math.min(ta,tb),hi=Math.max(ta,tb);
  var o={n:name,ta:ta,tb:tb,w:'tie'};if(hi-lo>=0.1&&hi/lo>=1.08)o.w=ta<tb?'A':'B';return o}
function nice(a){if(a.length<2)return a.join('');return a.slice(0,-1).join(', ')+' & '+a[a.length-1]}
function render(){
  var a=W[S.a],b=W[S.b],ea=eff(S.a,S.aa),eb=eff(S.b,S.ab);
  $('wc-ma').innerHTML=metaTxt(S.a);$('wc-mb').innerHTML=metaTxt(S.b);
  var bands=[band('Close',ea.tClose,eb.tClose),band('Mid',ea.tMid,eb.tMid),band('Long',ea.tLong,eb.tLong)];
  $('wc-bands').innerHTML=bands.map(function(x){var nm=x.w==='A'?a[0]:x.w==='B'?b[0]:'Tie';
    return '<div class="wc-band'+(x.w==='tie'?' tie':'')+'"><small>'+x.n+'</small><b><i class="'+(x.w==='A'?'a':x.w==='B'?'b':'')+'">'+(x.w==='tie'?'\u2014':x.w)+'</i><span class="nm">'+esc(nm)+'</span></b><em>'+ttkTxt(x.ta)+' vs '+ttkTxt(x.tb)+'</em></div>'}).join('');
  var wins={A:[],B:[]};bands.forEach(function(x){if(x.w!=='tie')wins[x.w].push(x.n)});
  var line;
  if(!wins.A.length&&!wins.B.length)line=esc(a[0])+' and '+esc(b[0])+' are too close to call at every range.';
  else{var parts=[];if(wins.A.length)parts.push(esc(a[0])+' wins '+nice(wins.A));if(wins.B.length)parts.push(esc(b[0])+' wins '+nice(wins.B));
    var ties=bands.filter(function(x){return x.w==='tie'}).map(function(x){return x.n});line=parts.join('; ')+(ties.length?'; '+nice(ties)+' is a tie':'')+'.'}
  $('wc-line').innerHTML=line;
  var ttkMax=5,mm=function(k){return ea.mod[k]},nn=function(k){return eb.mod[k]};
  var rows=
   row('Damage','',ea.dmg,eb.dmg,ea.dmg.toFixed(1),eb.dmg.toFixed(1),true,ea.dmg/10,eb.dmg/10,mm('dmg'),nn('dmg'))+
   row('Accuracy','',ea.acc,eb.acc,ea.acc.toFixed(1),eb.acc.toFixed(1),true,ea.acc/10,eb.acc/10,mm('acc'),nn('acc'))+
   row('Range','',ea.rng,eb.rng,ea.rng.toFixed(1),eb.rng.toFixed(1),true,ea.rng/10,eb.rng/10,mm('rng'),nn('rng'))+
   row('Handling','recoil control',ea.hnd,eb.hnd,ea.hnd.toFixed(1),eb.hnd.toFixed(1),true,ea.hnd/10,eb.hnd/10,mm('hnd'),nn('hnd'))+
   row('Est. TTK','mid \u00b7 lower wins',ea.ttk,eb.ttk,ttkTxt(ea.ttk),ttkTxt(eb.ttk),false,1-ea.ttk/ttkMax,1-eb.ttk/ttkMax,0,0);
  if(ea.mag&&eb.mag)rows+=row('Magazine','',ea.mag,eb.mag,ea.mag,eb.mag,true,Math.sqrt(ea.mag/100),Math.sqrt(eb.mag/100),mm('mag'),nn('mag'));
  $('wc-rows').innerHTML=rows;
  $('wc-find').innerHTML=[a,b].map(function(w,i){return '<li><b class="'+(i?'b':'a')+'">'+(i?'B':'A')+'</b><span><b>'+esc(w[0])+'</b> \u00b7 '+esc(w[10])+' \u00b7 '+esc(w[11])+(w[1]==='Story weapon'?' <em>(story spoiler)</em>':'')+'</span></li>'}).join('');
  var anyAtt=ATT.some(function(x){return S.aa[x[0]]||S.ab[x[0]]});
  $('wc-estnote').hidden=!anyAtt;
  $('wc-storywarn').hidden=!(isStory(a)||isStory(b)||S.cls==='Story weapon');
  save()}
function renderAll(){
  fillSel('wc-a',S.a);fillSel('wc-b',S.b);
  renderAtt($('wc-att-a'),S.aa,'a');renderAtt($('wc-att-b'),S.ab,'b');
  document.querySelectorAll('#wc-cls button').forEach(function(btn){var on=btn.getAttribute('data-v')===S.cls;btn.classList.toggle('on',on);btn.setAttribute('aria-pressed',on?'true':'false')});
  render()}

/* ---------- actions ---------- */
function toast(t){var e=$('wc-toast');e.textContent=t;e.classList.add('show');clearTimeout(toast.t);toast.t=setTimeout(function(){e.classList.remove('show')},1800)}
function copyText(t){return(navigator.clipboard&&window.isSecureContext?navigator.clipboard.writeText(t):Promise.reject()).catch(function(){var ta=document.createElement('textarea');ta.value=t;ta.setAttribute('readonly','');ta.style.cssText='position:fixed;opacity:0;top:0';document.body.appendChild(ta);ta.select();try{document.execCommand('copy')}catch(e){}document.body.removeChild(ta)})}
function nameWith(i,att){var c=ATT.filter(function(x){return att[x[0]]}).map(function(x){return x[1]});return W[i][0]+(c.length?' ['+c.join(', ')+']':'')}
function summary(){var ea=eff(S.a,S.aa),eb=eff(S.b,S.ab);
  var t='GTA 6 weapon comparison (Gatorline)\nA: '+nameWith(S.a,S.aa)+'\nB: '+nameWith(S.b,S.ab)+'\n'+
   'Damage '+ea.dmg.toFixed(1)+' vs '+eb.dmg.toFixed(1)+' | Accuracy '+ea.acc.toFixed(1)+' vs '+eb.acc.toFixed(1)+' | Range '+ea.rng.toFixed(1)+' vs '+eb.rng.toFixed(1)+' | Handling '+ea.hnd.toFixed(1)+' vs '+eb.hnd.toFixed(1)+'\n'+
   'Est. TTK (close / mid / long): A '+ttkTxt(ea.tClose)+' / '+ttkTxt(ea.tMid)+' / '+ttkTxt(ea.tLong)+' | B '+ttkTxt(eb.tClose)+' / '+ttkTxt(eb.tMid)+' / '+ttkTxt(eb.tLong)+' (planning estimates)\n'+$('wc-line').textContent+'\n'+
   'https://gatorlinehq.com/weapon-comparator.html'+location.hash;
  return t}
document.addEventListener('click',function(e){
  var t=e.target.closest&&e.target.closest('button');if(!t)return;
  if(t.classList.contains('wc-chip')){var o=t.getAttribute('data-side')==='a'?S.aa:S.ab,k=t.getAttribute('data-att');o[k]=!o[k];t.setAttribute('aria-pressed',o[k]?'true':'false');render();return}
  if(t.parentNode&&t.parentNode.id==='wc-cls'){S.cls=t.getAttribute('data-v');var ids=list();
    if(ids.length){if(ids.indexOf(S.a)<0)S.a=ids[0];if(ids.indexOf(S.b)<0)S.b=ids[Math.min(1,ids.length-1)];if(S.a===S.b&&ids.length>1)S.b=ids.filter(function(i){return i!==S.a})[0]}
    renderAll();return}
  if(t.id==='wc-swap'){var x=S.a;S.a=S.b;S.b=x;var y=S.aa;S.aa=S.ab;S.ab=y;renderAll();toast('Swapped A and B');return}
  if(t.id==='wc-rand'){var ids2=list();if(ids2.length<2)return;var i=ids2[Math.floor(Math.random()*ids2.length)],j;do{j=ids2[Math.floor(Math.random()*ids2.length)]}while(j===i);S.a=i;S.b=j;renderAll();toast('Random matchup');return}
  if(t.id==='wc-copy'){copyText(summary()).then(function(){t.classList.add('done');t.querySelector('span').textContent='Copied';toast('Comparison copied');setTimeout(function(){t.classList.remove('done');t.querySelector('span').textContent='Copy'},1500)});return}
  if(t.id==='wc-reset'){S.aa={};S.ab={};renderAll();toast('Attachments cleared')}
});
document.addEventListener('change',function(e){var t=e.target;if(t.id==='wc-a'){S.a=+t.value;render()}
  if(t.id==='wc-b'){S.b=+t.value;render()}});


/* ---------- share card (js/share-card.js) ---------- */
function cardData(){var a=W[S.a],b=W[S.b],ea=eff(S.a,S.aa),eb=eff(S.b,S.ab),ttkMax=5;
  function attTxt(att){return ATT.filter(function(x){return att[x[0]]}).map(function(x){return x[2]}).join(', ')}
  function bar(label,sub,va,vb,ta,tb,hi,pa,pb){return{label:label,sub:sub,va:va,vb:vb,ta:ta,tb:tb,hi:hi,pa:pa,pb:pb}}
  var bars=[bar('Damage','',ea.dmg,eb.dmg,ea.dmg.toFixed(1),eb.dmg.toFixed(1),true,ea.dmg/10,eb.dmg/10),
   bar('Accuracy','',ea.acc,eb.acc,ea.acc.toFixed(1),eb.acc.toFixed(1),true,ea.acc/10,eb.acc/10),
   bar('Range','',ea.rng,eb.rng,ea.rng.toFixed(1),eb.rng.toFixed(1),true,ea.rng/10,eb.rng/10),
   bar('Handling','recoil control',ea.hnd,eb.hnd,ea.hnd.toFixed(1),eb.hnd.toFixed(1),true,ea.hnd/10,eb.hnd/10),
   bar('Est. TTK','mid range, lower wins',ea.ttk,eb.ttk,ttkTxt(ea.ttk),ttkTxt(eb.ttk),false,1-ea.ttk/ttkMax,1-eb.ttk/ttkMax)];
  return{a:{name:a[0],sub:a[2]+' \u00b7 '+a[9],att:attTxt(S.aa)},b:{name:b[0],sub:b[2]+' \u00b7 '+b[9],att:attTxt(S.ab)},
   bands:[band('Close',ea.tClose,eb.tClose),band('Mid',ea.tMid,eb.tMid),band('Long',ea.tLong,eb.tLong)],bars:bars}}
function initCard(){var btn=$('wc-card');if(!btn||!window.GLShareCard)return;
  GLShareCard.attach(btn,function(){return GLShareCard.renderWeaponCard(cardData())},function(){return 'gatorline-'+W[S.a][0]+'-vs-'+W[S.b][0]})}

window.addEventListener('hashchange',function(){if($('wc-a')){load();renderAll()}});
function init(){if(!$('wc-a'))return;load();renderAll();initCard()}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();
