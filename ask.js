/* Ask Gatorline: a free question helper that runs entirely in your browser.
   It matches your question against data/faq.json (answers written from Gatorline's own pages)
   and search-index.json (every page, plus cars, weapons and missions). No AI, no server,
   no logging: your question never leaves this device. */
(function(){
'use strict';
var form=document.getElementById('askq-form'); if(!form) return;
var input=document.getElementById('askq-input'), out=document.getElementById('askq-out');
var FAQ=null, IDX=null, loading=null;

var STOP=new Set('a an the in of to do does did how what when where why who whom which whose is are was were be been can could will would shall should you i my me we our your it its this that these those for gta 6 vi six game on with and or at by from as if there any some get got have has had into about tell know need want please up so than then them they their not no yes all just also really actually way ways still yet now ever am'.split(' '));
var SYN={cops:'police',cop:'police',law:'police',heat:'police',dough:'money',cash:'money',bucks:'money',rich:'money',earn:'money',gun:'weapon',guns:'weapon',weapons:'weapon',automobile:'car',autos:'car',vehicle:'car',vehicles:'car',multiplayer:'online',multiplayr:'online',mp:'online',window:'pc',windows:'pc',computer:'pc',steam:'pc',savegame:'save',saves:'save',saving:'save',trophy:'trophy',trophies:'trophy',achievement:'trophy',achievements:'trophy',replay:'replay',replays:'replay',clothing:'clothes',clothes:'clothes',outfit:'clothes',outfits:'clothes',wardrobe:'clothes',bigfoot:'skunk',sasquatch:'skunk',alligator:'gator',alligators:'gator',gators:'gator',crocodile:'croc',character:'character',characters:'character',switch:'switch',dlc:'dlc',expansion:'dlc',expansions:'dlc',plat:'platinum',ps5:'ps5',playstation:'ps5',console:'platform',consoles:'platform',platforms:'platform',glitch:'glitch',glitches:'glitch',exploit:'glitch',patch:'patch',patches:'patch',update:'patch',updates:'patch',hurricane:'hurricane',hurricanes:'hurricane',garage:'garage',garages:'garage',properties:'property',property:'property',houses:'property',house:'property',bank:'bank',banks:'bank',heist:'bank',heists:'bank',mission:'mission',missions:'mission',chapter:'chapter',chapters:'chapter',ufo:'ufo',ufos:'ufo',aliens:'ufo',alien:'ufo',radio:'radio',station:'radio',stations:'radio',meteorite:'meteorite',meteorites:'meteorite',meteor:'meteorite',animals:'animal',animal:'animal',wildlife:'animal',fish:'fishing',phone:'phone',apps:'app',app:'app',fence:'fence',fences:'fence',sell:'sell',price:'price',cost:'price',prices:'price'};
var NUM={one:'1',two:'2',three:'3',four:'4',five:'5'};

function norm(s){return String(s||'').toLowerCase().replace(/[’'`]/g,'').replace(/[^a-z0-9$ ]+/g,' ').replace(/\s+/g,' ').trim()}
function stem(w){
  if(w.length>4&&/ies$/.test(w)) return w.slice(0,-3)+'y';
  if(w.length>4&&/(ches|shes|sses|xes)$/.test(w)) return w.slice(0,-2);
  if(w.length>3&&/s$/.test(w)&&!/ss$/.test(w)) return w.slice(0,-1);
  if(w.length>5&&/ing$/.test(w)) return w.slice(0,-3);
  if(w.length>4&&/ed$/.test(w)) return w.slice(0,-2);
  return w;
}
function canon(w){ if(NUM[w]) return NUM[w]; var s=SYN[w]||w; return stem(s); }
function toks(s,keepStop){ return norm(s).split(' ').filter(function(w){return w&&(keepStop||!STOP.has(w))}).map(canon); }
function lev(a,b){
  if(a===b) return 0; var m=a.length,n=b.length; if(Math.abs(m-n)>2) return 3;
  var p=[],i,j; for(j=0;j<=n;j++) p[j]=j;
  for(i=1;i<=m;i++){ var prev=p[0]; p[0]=i;
    for(j=1;j<=n;j++){ var t=p[j]; p[j]=Math.min(p[j]+1,p[j-1]+1,prev+(a[i-1]===b[j-1]?0:1)); prev=t; } }
  return p[n];
}
function fuzzy(q,w){ // 1 exact, 0.8 fuzzy, 0 none
  if(q===w) return 1;
  if(q.length>=4&&w.length>=4){ var d=lev(q,w); if(d<=1&&(q.length>=5||q[0]===w[0])) return .85; if(q.length>=8&&w.length>=8&&d<=2) return .75; }
  if(q.length>=4&&w.length>q.length&&w.indexOf(q)===0&&w.length-q.length<=2) return .8;
  return 0;
}
function bestIn(q,set){ var b=0; for(var i=0;i<set.length;i++){ var f=fuzzy(q,set[i]); if(f>b) b=f; if(b===1) break; } return b; }
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}

/* ---------- build searchable docs ---------- */
var docs=[], df={}, N=0, vocab={};
function addDoc(d){
  d.qt=toks(d.q||d.t||''); d.kt=toks(d.k||''); d.at=toks(d.body||'');
  d.all=d.qt.concat(d.kt,d.at);
  var seen={}; d.all.forEach(function(w){ if(!seen[w]){seen[w]=1; df[w]=(df[w]||0)+1} });
  docs.push(d); N++;
  d.all.concat(toks(d.q||d.t||'',true),toks(d.body||'',true)).forEach(function(w){ vocab[w]=1; });
}
function idf(w){ var n=df[w]||0; return Math.log(1+(N-n+0.5)/(n+0.5)); }

function build(){
  docs=[]; df={}; N=0; vocab={};
  (FAQ||[]).forEach(function(f){ addDoc({type:'faq',q:f.q,k:f.k,body:f.a,u:f.u,p:f.p,label:f.label,id:f.id}) });
  (IDX||[]).forEach(function(x){
    var kind=x.k||'';
    if(/^ask\.html/.test(x.u)) return;                 // don't answer with this page itself
    if(x.t==='Related pages') return;
    if(kind==='Car'||kind==='Weapon'||kind==='Mission'){
      addDoc({type:kind.toLowerCase(),t:x.t,body:x.d||'',k:x.g||'',u:x.u,p:kind,spoiler:!!x.s}); return;
    }
    var body=(x.x||x.d||'');
    addDoc({type:kind==='Section'?'section':'page',t:x.t,body:body,k:x.g||'',u:x.u,p:x.p||x.t,kind:kind});
  });
}

/* ---------- intent tweaks ---------- */
var INTENTS=[
  {re:/\b(release|launch|come out|coming out|out yet)\b/, need:/\b(date|when|day)\b/, words:['patch','update']},
  {re:/\bpatch|update\b/, words:['patch']}
];

function scoreDoc(qt,qnorm,d){
  if(!qt.length) return {s:0,cov:0};
  var total=0, got=0, titleHit=0, ansHit=0;
  qt.forEach(function(q){
    var w=idf(q); total+=w;
    var ft=Math.max(bestIn(q,d.qt),bestIn(q,d.kt)*0.95);
    var fa=bestIn(q,d.at);
    var f=Math.max(ft,fa*(d.type==='faq'?0.55:0.7));
    if(ft>0) titleHit+=ft;
    if(fa>0) ansHit+=fa;
    got+=w*f;
  });
  var s=total?got/total:0;
  var cov=qt.filter(function(q){return bestIn(q,d.all)>0}).length/qt.length;
  // name match for database entries: the whole name appears in the question
  if(d.type==='car'||d.type==='weapon'||d.type==='mission'){
    var nm=norm(d.t);
    if(nm.length>3&&(' '+qnorm+' ').indexOf(' '+nm+' ')>-1) s=Math.max(s,0.92);
    else s*=0.75;
  }
  if(d.type==='faq'){
    s*=1.12;            // prefer written answers over raw page text
    var tt=0, ttot=0;   // how much of the FAQ's own question the query covers
    var tq=d.qt.concat(d.kt.filter(function(w){return d.qt.indexOf(w)<0}));
    d.qt.forEach(function(w){ ttot+=1; if(bestIn(w,qt)>0) tt+=1; });
    if(ttot) s+=0.22*(tt/ttot);
  }
  if(d.type==='page') s*=0.9;
  // phrase bonus: a multi-word keyword phrase shows up in the question
  if(d.k){ var qn=' '+qnorm+' '; d.k.split(/\s{2,}|,|\|/).forEach(function(){}); }
  return {s:s,cov:cov,titleHit:titleHit};
}

function search(q){
  var qnorm=norm(q), qt=toks(q);
  if(!qt.length) qt=toks(q,true);        // "who are you" style: fall back to all words
  var res=docs.map(function(d){ var r=scoreDoc(qt,qnorm,d); return {d:d,s:r.s,cov:r.cov} });
  res.sort(function(a,b){return b.s-a.s});
  return {qt:qt,res:res};
}

/* pick the sentence(s) from a page section that best match the question */
function snippet(text,qt){
  var t=String(text||'').replace(/\s+/g,' ').trim();
  var parts=t.split(/(?<=[.!?])\s+(?=[A-Z0-9"“])/);
  if(parts.length<2) return t.length>320?t.slice(0,300).replace(/\s\S*$/,'')+'…':t;
  var scored=parts.map(function(p,i){ var pt=toks(p); var s=0; qt.forEach(function(q){ s+=bestIn(q,pt) }); return {p:p,i:i,s:s} });
  scored.sort(function(a,b){return b.s-a.s||a.i-b.i});
  var pick=scored.slice(0,2).filter(function(x){return x.s>0});
  if(!pick.length) pick=scored.slice(0,1);
  pick.sort(function(a,b){return a.i-b.i});
  var outp=pick.map(function(x){return x.p}).join(' ');
  if(outp.length>380) outp=outp.slice(0,360).replace(/\s\S*$/,'')+'…';
  return outp;
}

var LABELS={spoiler:'Minor spoiler',disputed:'Sources disagree',reported:'Reported',unconfirmed:'Unconfirmed report',unverified:'Unverified'};
var GOOD=0.5, MAYBE=0.34;

function relLinks(res,bestU,limit){
  var seen={}, list=[];
  var bu=(bestU||'').split('#')[0];
  res.forEach(function(r){
    if(list.length>=limit||r.s<0.18) return;
    var d=r.d, u=d.u, key=u.split('?')[0].split('#')[0];
    if(seen[key]||key===bu||u===bestU) return;
    if(d.type==='mission'&&d.spoiler&&r.s<0.8) return;
    seen[key]=1;
    var title=d.type==='faq'?d.q:d.t;
    var sub=d.type==='faq'?d.p:(d.p&&d.p!==d.t?d.p:(d.kind||''));
    if(d.type==='car'||d.type==='weapon'||d.type==='mission') sub=d.p+(d.spoiler?' · story spoiler':'');
    list.push({u:u,t:title,s:sub});
  });
  return list;
}

function relatedHTML(list,heading){
  if(!list.length) return '';
  return '<h3 class="ask-h">'+esc(heading||'Related on Gatorline')+'</h3><ul class="ask-res aq-rel">'+list.map(function(r){
    return '<li><a href="'+esc(r.u)+'"><b>'+esc(r.t)+'</b>'+(r.s?'<small>'+esc(r.s)+'</small>':'')+'</a></li>'}).join('')+'</ul>';
}

function answer(q){
  var R=search(q), res=R.res, top=res[0];
  // Content words of the question that appear nowhere on the site (typos of site words are corrected first).
  var unknown=R.qt.filter(function(w){
    if(w.length<4||/^\d+$/.test(w)||vocab[w]||STOP.has(w)) return false;
    if([...STOP].some(function(sw){ return lev(w,canon(sw))<=1; })) return false;   // misspelled question word
    return !Object.keys(vocab).some(function(v){ return v.length>=5 && v.slice(0,3)===w.slice(0,3) && lev(w,v)<=1; });  // misspelled site word
  });
  // prefer a FAQ if it's close to the top hit
  var faqTop=res.filter(function(r){return r.d.type==='faq'})[0];
  var pick=top;
  if(top&&faqTop&&top.d.type!=='faq'&&faqTop.s>=top.s*0.85) pick=faqTop;
  var html='';
  if(!pick||pick.s<MAYBE||pick.cov<0.34||unknown.length){
    var near=relLinks(res,'',3);
    html='<div class="answer-box ask-top aq-none"><p class="case"><span>No good match</span><span class="stamp st-pending">Not found</span></p>'+
      '<h3>We couldn\'t find a good answer for that in Gatorline\'s guides.</h3>'+
      '<p>Try different words, or a shorter question. You can also <button type="button" class="aq-linkbtn" data-search>search the whole site</button> or check the <a href="news.html">latest news and patches</a>.</p></div>'+
      relatedHTML(near,'Closest pages');
  } else {
    var d=pick.d, head, body, src, stamp='';
    if(d.type==='faq'){
      head=d.q; body=esc(d.body);
      src='From <a href="'+esc(d.u)+'">'+esc(d.p)+'</a> on Gatorline';
      if(d.label&&LABELS[d.label]) stamp='<span class="aq-tag aq-'+esc(d.label)+'">'+LABELS[d.label]+'</span>';
    } else if(d.type==='car'||d.type==='weapon'||d.type==='mission'){
      var kindName={car:'Car',weapon:'Weapon',mission:'Mission'}[d.type];
      head=d.t;
      body=d.type==='mission'?esc(d.body)+'. Mission names can be story spoilers.':esc(d.body)+'.';
      src='From <a href="'+esc(d.u)+'">'+esc(kindName)+' database</a> on Gatorline';
      if(d.spoiler) stamp='<span class="aq-tag aq-spoiler">Story spoiler</span>';
    } else {
      head=d.t; body=esc(snippet(d.body,R.qt));
      src='From <a href="'+esc(d.u)+'">'+esc(d.p||d.t)+'</a> on Gatorline';
    }
    var partial=pick.s<GOOD;
    html='<div class="answer-box ask-top'+(partial?' aq-partial':'')+'"><p class="case"><span>'+(partial?'Closest match':'Best answer')+'</span>'+stamp+'</p>'+
      (partial?'<p class="aq-note">We didn\'t find an exact answer, so here is the closest thing in our guides.</p>':'')+
      '<h3>'+esc(head)+'</h3><p class="aq-a">'+body+'</p><p class="srcs">'+src+'</p></div>';
    var rest=res.filter(function(r){return r!==pick});
    var rel=relLinks(rest,d.u,3);
    html+=relatedHTML(rel,'Related on Gatorline');
  }
  out.innerHTML=html;
  out.dataset.state=(!pick||pick.s<MAYBE||pick.cov<0.34||unknown.length)?'none':(pick.s<GOOD?'partial':'good');
  out.dataset.top=pick?((pick.d.type==='faq'?pick.d.id:(pick.d.t||''))+'|'+pick.s.toFixed(2)):'';
}

function load(){
  if(loading) return loading;
  loading=Promise.all([
    fetch('data/faq.json').then(function(r){return r.json()}).then(function(j){FAQ=j.items||j}).catch(function(){FAQ=[]}),
    fetch('search-index.json').then(function(r){return r.json()}).catch(function(){return []})
  ]).then(function(a){IDX=a[1]||[]; build()});
  return loading;
}
var pending=null;
function run(q,scroll){
  q=String(q||'').trim();
  if(!q){ out.innerHTML=''; return; }
  out.setAttribute('aria-busy','true');
  load().then(function(){ answer(q); out.removeAttribute('aria-busy');
    if(scroll){ var y=out.getBoundingClientRect().top+window.scrollY-90; if(out.getBoundingClientRect().top>window.innerHeight*0.8) window.scrollTo({top:y,behavior:'smooth'}); } });
}
form.addEventListener('submit',function(e){ e.preventDefault(); run(input.value,true); });
var deb;
input.addEventListener('input',function(){ clearTimeout(deb); deb=setTimeout(function(){ run(input.value,false) },220); });
document.querySelectorAll('#askq-chips .chip').forEach(function(b){ b.addEventListener('click',function(){ input.value=b.textContent.trim(); run(input.value,true); input.focus({preventScroll:true}); }); });
var q0=new URLSearchParams(location.search).get('q');
if(q0){ input.value=q0; run(q0,false); } else { load(); }
window.GatorAsk={debug:function(q){return load().then(function(){return search(q).res.slice(0,6).map(function(r){return [r.d.type, r.d.id||r.d.t, +r.s.toFixed(3), +r.cov.toFixed(2)]})})},run:function(q){input.value=q;return load().then(function(){answer(q);return {state:out.dataset.state,top:out.dataset.top,text:out.textContent.replace(/\s+/g,' ').trim()}})}};
})();
