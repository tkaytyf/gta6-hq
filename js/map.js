/* Gatorline interactive map: Rockstar's official Leonida map poster as a tiled Leaflet layer (L.CRS.Simple).
   Pins come from js/map-data.js (window.MAPD). Positions are pixels on the 2805x3840 poster, 8 px = 1 map unit. */
(function(){
const D=window.MAPD,el=document.getElementById('leomap');
if(!D||!window.L||!el)return;
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const U=8,W=2805,H=3840;
const ll=(x,y)=>L.latLng(-y/U,x/U);
const bounds=L.latLngBounds(ll(0,H),ll(W,0));
const CAT={weapon:['#ff4d6d','Weapons'],car:['#ff9a4a','Cars'],secret:['#b07cff','Secrets'],store:['#ffffff','Stores'],money:['#ffe14d','Money'],clothing:['#ff6fd8','Clothing'],wildlife:['#a6ff5c','Wildlife'],photo:['#4dd8ff','Photo Spots']};
const ST={sourced:['Sourced','ok'],disputed:['Disputed: sources differ','dis'],reported:['Unverified report','rep']};
const map=L.map(el,{crs:L.CRS.Simple,minZoom:-1,maxZoom:3.75,zoomSnap:.25,zoomDelta:.5,wheelPxPerZoomLevel:110,maxBoundsViscosity:.85,attributionControl:true,zoomControl:true,bounceAtZoomLimits:false});
map.attributionControl.setPrefix('<a href="https://leafletjs.com" target="_blank" rel="noopener">Leaflet</a>');
L.tileLayer('assets/map/{z}/{x}_{y}.webp',{minZoom:-2,minNativeZoom:0,maxNativeZoom:3,maxZoom:3.75,tileSize:256,noWrap:true,bounds:bounds,detectRetina:false,keepBuffer:3,updateWhenIdle:false,attribution:'Map © Rockstar Games'}).addTo(map);
map.setMaxBounds(bounds.pad(.12));
const fit=()=>{map.invalidateSize();const z=map.getBoundsZoom(bounds,false,L.point(4,4));map.setMinZoom(Math.floor(z*4)/4-.25);return z};
let fz=fit();map.setView(bounds.getCenter(),fz,{animate:false});
let rt;const refit=()=>{clearTimeout(rt);rt=setTimeout(()=>{const was=map.getZoom()<=map.getMinZoom()+.3;fz=fit();if(was)map.setView(bounds.getCenter(),fz,{animate:false})},150)};
if(window.ResizeObserver)new ResizeObserver(refit).observe(el);
window.addEventListener('resize',refit);
/* region labels (Rockstar's six regions; the poster doesn't print "Leonida Keys") */
map.createPane('rg').style.zIndex=640;map.getPane('rg').style.pointerEvents='none';
D.regions.forEach(([n,x,y])=>L.marker(ll(x,y),{pane:'rg',interactive:false,keyboard:false,icon:L.divIcon({className:'mp-rg',html:'<span>'+esc(n)+'</span>',iconSize:null})}).addTo(map));
const zlab=()=>el.classList.toggle('zhi',map.getZoom()>=1.75);map.on('zoomend',zlab);zlab();
/* pin positions: place coordinates + the source-based offset, nudged apart if two would sit on top of each other */
const placed=[];
const pins=D.pins.map((p,i)=>{const b=D.places[p.at];let x=b[0]+p.dx,y=b[1]+p.dy,k=0;
 const clash=()=>placed.some(q=>Math.abs(q[0]-x)<18&&Math.abs(q[1]-y)<18);
 while(clash()&&k<60){k++;const a=k*2.399,r=14+k*3;x=b[0]+p.dx+Math.cos(a)*r;y=b[1]+p.dy+Math.sin(a)*r}
 placed.push([x,y]);return Object.assign({i,x,y},p)});
const slug=s=>String(s).toLowerCase().replace(/['\u2019]/g,'').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
const bslug=p=>slug(p.b||p.n);
const sibs=p=>p.b?pins.filter(q=>q.b===p.b&&q.i!==p.i).map(q=>esc(q.at+(q.p==='area'&&q.d.indexOf(' stores in ')>0?' ('+q.d.split(' ')[0]+')':''))).join(', '):'';
const mk=pins.map(p=>{const c=CAT[p.c][0];
 const m=L.marker(ll(p.x,p.y),{keyboard:true,riseOnHover:true,title:p.n,alt:p.n,zIndexOffset:p.p==='place'?200:0,icon:L.divIcon({className:'mp-pin',html:'<i class="'+(p.p==='area'?'ap':'')+'" style="--c:'+c+'"></i>',iconSize:[28,28],iconAnchor:[14,14],popupAnchor:[0,-12]})});
 const [sl,sc]=ST[p.st]||ST.reported;
 m.bindPopup('<div class="pp"><p class="pp-k"><i style="background:'+c+'"></i>'+CAT[p.c][1]+(p.sub?' · '+esc(p.sub):'')+'</p><h4>'+esc(p.n)+'</h4><p class="pp-w">Near <b>'+esc(p.at)+'</b></p><p class="pp-b"><span class="b b-'+sc+'">'+sl+'</span><span class="b '+(p.p==='area'?'b-ap':'b-pl')+'">'+(p.p==='area'?'Approximate location':'Named place on Rockstar\u2019s map')+'</span></p><p class="pp-d">'+esc(p.d)+'</p>'+(p.lk?'<p class="pp-l"><a href="'+esc(p.lk)+'">What they sell: see the outfits page \u2192</a></p>':'')+'<p class="pp-s">Source: <a href="'+esc(p.u)+'" target="_blank" rel="noopener">'+esc(p.sl)+'</a>'+(p.ex||[]).map(s=>' · <a href="'+esc(s[1])+'" target="_blank" rel="noopener">'+esc(s[0])+'</a>').join('')+'</p>'+(sibs(p)?'<p class="pp-o">Other branches: '+sibs(p)+'</p>':'')+'</div>',{maxWidth:290,minWidth:210,maxHeight:innerWidth<600?300:380,autoPanPadding:[18,70],className:'mp-popup'});
 return{m,p}});
/* filters + search */
const on=Object.fromEntries(Object.keys(CAT).map(k=>[k,true]));const qEl=document.getElementById('pin-q');
const chips=document.getElementById('pin-filters');
chips.innerHTML=Object.entries(CAT).map(([k,[c,l]])=>'<button type="button" class="on" data-c="'+k+'" aria-pressed="true"><i style="background:'+c+'"></i>'+l+' <small>'+pins.filter(p=>p.c===k).length+'</small></button>').join('');
const group=L.layerGroup().addTo(map),clus=L.layerGroup().addTo(map);
let vis=[],openPin=null;
map.on('popupopen',e=>{openPin=mk.find(o=>o.m===e.popup._source)||null});map.on('popupclose',()=>{openPin=null;render()});
function render(){clus.clearLayers();const z=map.getZoom(),cell=z>=3?0:34,cells=new Map(),single=[];
 vis.forEach(o=>{if(!cell||o===openPin){single.push(o);return}const pt=map.project(o.m.getLatLng(),z),key=Math.floor(pt.x/cell)+'_'+Math.floor(pt.y/cell);(cells.get(key)||cells.set(key,[]).get(key)).push(o)});
 cells.forEach(a=>{if(a.length===1){single.push(a[0]);return}
  const c=L.latLngBounds(a.map(o=>o.m.getLatLng())).getCenter(),cats=[...new Set(a.map(o=>o.p.c))].slice(0,3).map(k=>CAT[k][0]);
  const cm=L.marker(c,{keyboard:false,title:a.length+' pins: zoom in',icon:L.divIcon({className:'mp-cl',html:'<b>'+a.length+'</b>',iconSize:[30,30]})});
  cm.on('click',()=>map.fitBounds(L.latLngBounds(a.map(o=>o.m.getLatLng())),{maxZoom:Math.min(3.5,z+1.75),padding:[50,50],animate:true}));clus.addLayer(cm)});
 const keep=new Set(single);mk.forEach(o=>{const has=group.hasLayer(o.m);if(keep.has(o)&&!has)group.addLayer(o.m);if(!keep.has(o)&&has)group.removeLayer(o.m)})}
map.on('zoomend moveend',()=>{if(!map._mpBusy)render()});
/* grouped list under (or beside) the map */
const listEl=document.getElementById('pin-groups'),cnt=document.getElementById('mp-count');
const desk=window.matchMedia('(min-width:981px)').matches;let firstDraw=true;
function draw(){const q=qEl.value.trim().toLowerCase();
 vis=mk.filter(o=>on[o.p.c]&&(!q||(o.p.n+' '+o.p.d+' '+o.p.at+' '+o.p.sub).toLowerCase().includes(q)));
 cnt.textContent=vis.length+' of '+mk.length+' pins';
 const by={};vis.forEach(o=>(by[o.p.c]=by[o.p.c]||[]).push(o));
 const prevOpen=new Set([...listEl.querySelectorAll('details[open]')].map(d=>d.dataset.c));
 listEl.innerHTML=Object.keys(CAT).filter(k=>by[k]).map(k=>'<details class="mp-g" data-c="'+k+'"'+((q||(firstDraw?desk:prevOpen.has(k)))?' open':'')+'><summary><i style="background:'+CAT[k][0]+'"></i>'+CAT[k][1]+' <small>'+by[k].length+'</small></summary><ul>'+by[k].map(o=>'<li><button type="button" data-i="'+o.p.i+'"><b>'+esc(o.p.n)+'</b><small>'+esc(o.p.sub||CAT[k][1])+' · '+esc(o.p.at)+(o.p.st!=='sourced'?' · <em>'+(o.p.st==='disputed'?'Disputed':'Unverified')+'</em>':'')+(o.p.p==='area'?' · approx.':'')+'</small></button></li>').join('')+'</ul></details>').join('')||'<p class="hint">No pins match. Try another word or turn a filter back on.</p>';
 firstDraw=false;render()}
listEl.addEventListener('click',e=>{const b=e.target.closest('button[data-i]');if(!b)return;const o=mk[+b.dataset.i];
 const wrap=el.closest('.mp-stage')||el;if(!desk)wrap.scrollIntoView({block:'center',behavior:'smooth'});
 if(!group.hasLayer(o.m))group.addLayer(o.m);map._mpBusy=true;
 map.flyTo(o.m.getLatLng(),Math.max(map.getZoom(),2.5),{duration:.7});
 map.once('moveend',()=>{map._mpBusy=false;o.m.openPopup();render()})});
chips.addEventListener('click',e=>{const b=e.target.closest('button[data-c]');if(!b)return;on[b.dataset.c]=!on[b.dataset.c];b.classList.toggle('on');b.setAttribute('aria-pressed',on[b.dataset.c]);draw()});
qEl.addEventListener('input',draw);
/* region jump buttons */
const RG={'All Leonida':null,'Vice City':[1700,1650,2550,2550],'Leonida Keys':[480,3000,1800,3520],'Grassrivers':[900,2300,1800,3000],'Port Gellhorn':[560,1100,1250,1800],'Ambrosia':[1300,1100,1900,1700],'Mount Kalaga':[1000,640,1900,1100]};
const jump=document.getElementById('mp-jump');
jump.innerHTML=Object.keys(RG).map(n=>'<button type="button" data-r="'+esc(n)+'">'+esc(n)+'</button>').join('');
jump.addEventListener('click',e=>{const b=e.target.closest('button[data-r]');if(!b)return;const r=RG[b.dataset.r];map.closePopup();
 if(!r)map.flyTo(bounds.getCenter(),fz,{duration:.6});else map.flyToBounds(L.latLngBounds(ll(r[0],r[3]),ll(r[2],r[1])),{duration:.7,padding:[10,10],maxZoom:2.75})});
draw();
/* slug aliases for links from outfits.html whose wording differs from the pin's name */
const ALIAS={'billiesgiftshop':"billieskeylentogiftshop"};
let toastT;function toast(msg){let t=document.querySelector('.mp-toast');if(!t){t=document.createElement('div');t.className='mp-toast';t.setAttribute('role','status');el.appendChild(t)}t.textContent=msg;t.classList.add('on');clearTimeout(toastT);toastT=setTimeout(()=>t.classList.remove('on'),3200)}
/* deep link: map.html#store=ferruccio-tucci (brand) or #store=ferruccio-tucci-capri (one branch); #pin=SLUG opens any pin by its name slug, e.g. #pin=snapmatic-black-bear-south-of-hamlet */
function deep(){const m=/[#&](?:store|pin)=([^&]+)/.exec(location.hash);if(!m)return;const q=slug(decodeURIComponent(m[1]));let k=q.replace(/-/g,'');k=ALIAS[k]||k;
 let hit=mk.filter(o=>slug(o.p.n).replace(/-/g,'')===k);if(!hit.length)hit=mk.filter(o=>bslug(o.p).replace(/-/g,'')===k);if(!hit.length){toast('Location not confirmed yet');return}
 on[hit[0].p.c]=true;chips.querySelectorAll('button').forEach(b=>{b.classList.toggle('on',on[b.dataset.c]);b.setAttribute('aria-pressed',on[b.dataset.c])});qEl.value='';draw();
 const wrap=el.closest('.mp-stage')||el;wrap.scrollIntoView({block:'center'});map.closePopup();hit.forEach(o=>{if(!group.hasLayer(o.m))group.addLayer(o.m)});
 const first=hit[0];map._mpBusy=true;
 map.setView(first.m.getLatLng(),2.5,{animate:false});
 map._mpBusy=false;first.m.openPopup();render()}
window.addEventListener('hashchange',deep);map.whenReady(()=>setTimeout(deep,60));
window.__leomap=map;
})();
