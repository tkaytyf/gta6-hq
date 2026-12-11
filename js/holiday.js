/* Gatorline holiday module (Dec 2026). Loaded by app.js on every page.
   December only: runs when the visitor's local month is December (Dec 1 to Dec 31).
   From January 1 nothing here runs, so the Santa hat, snow, toggle and holiday links disappear on their own.
   Testing: ?holiday=1 forces it on, ?holiday=0 forces the post-December state.
   Stores one setting in localStorage: gl-holiday-off-v1 = "1" when a visitor turns Holiday Mode off.
   v2 (dark-luxury Christmas): warm-gold and deep-crimson string lights along the bottom edge of the header, multi-depth snowfall,
   frosted card rims. The Holiday Mode toggle sits inside the header (never floating over page content). */
(function(){
  'use strict';
  var q=location.search||'';
  var force=/[?&]holiday=1(?:&|$)/.test(q)?1:/[?&]holiday=0(?:&|$)/.test(q)?0:-1;
  var on=force===1||(force===-1&&new Date().getMonth()===11);
  var root=document.documentElement;
  if(!on){root.classList.add('gl-hol-out');return}
  var KEY='gl-holiday-off-v1';
  function get(){try{return localStorage.getItem(KEY)==='1'}catch(e){return false}}
  function set(v){try{v?localStorage.setItem(KEY,'1'):localStorage.removeItem(KEY)}catch(e){}}
  var off=get();
  var reduce=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
  // css
  var cs=document.currentScript,base=cs&&cs.src?cs.src.replace(/js\/holiday\.js(\?.*)?$/,''):'';
  if(!document.querySelector('link[data-gl-hol]')){var l=document.createElement('link');l.rel='stylesheet';l.href=base+'css/holiday.css';l.setAttribute('data-gl-hol','');l.addEventListener('load',function(){placeToggle()});document.head.appendChild(l)}
  root.classList.add('gl-hol');
  var HAT='<svg class="gl-hat" viewBox="0 0 40 34" aria-hidden="true" focusable="false"><defs><linearGradient id="glHatR" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#d42a2a"/><stop offset=".55" stop-color="#b91c1c"/><stop offset="1" stop-color="#8f1414"/></linearGradient><linearGradient id="glHatF" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fbf7f0"/><stop offset="1" stop-color="#e2d9cb"/></linearGradient></defs><path d="M6.5 26C8 15 14.5 5.2 25 3.6c4.4-.7 8.1 1 9.6 4.4-4.6-.6-7.6 2.3-8.4 6.4-.8 4.2.8 8.3 3.4 11.6z" fill="url(#glHatR)"/><path d="M12 22c2.4-7 6.6-12.6 12.4-15" fill="none" stroke="#ff8a8a" stroke-opacity=".28" stroke-width="1.4" stroke-linecap="round"/><rect x="3" y="23.2" width="30" height="8.6" rx="4.3" fill="url(#glHatF)"/><path d="M6 27.6h24" stroke="#cfc4b3" stroke-opacity=".55" stroke-width=".8" stroke-dasharray="1.2 2.2" stroke-linecap="round"/><circle cx="35" cy="8.6" r="4.2" fill="url(#glHatF)"/><circle cx="33.9" cy="7.4" r="1.3" fill="#fff" fill-opacity=".7"/></svg>';
  function hats(){
    var list=document.querySelectorAll('.brand .wm');
    for(var i=0;i<list.length;i++){var w=list[i];if(w.querySelector('.gl-hat'))continue;w.insertAdjacentHTML('afterbegin',HAT);w.classList.add('gl-hatted')}
  }
  function links(){
    var a=document.querySelectorAll('[data-hol]');for(var i=0;i<a.length;i++){a[i].hidden=false;a[i].style.removeProperty('display')}
  }
  function homePill(){
    var b=document.body;if(!b||!b.classList.contains('home')||document.querySelector('.gl-hol-pill'))return;
    var hx=document.querySelector('.hx-in .ctas')||document.querySelector('.hx-in');if(!hx)return;
    var a=document.createElement('a');a.className='gl-hol-pill';a.href='christmas-update.html';
    a.innerHTML='<span class="gl-hol-dot" aria-hidden="true"></span><span>Leonida Holiday Update Tracker</span><span aria-hidden="true">→</span>';
    hx.parentNode.insertBefore(a,hx);
  }
  // snow: three depths. layer 0 = distant soft bokeh, 1 = mid flakes, 2 = crisp foreground; a few flakes carry a faint warm-gold shimmer.
  var cv=null,ctx=null,raf=0,flakes=[],W=0,H=0,dpr=1,last=0;
  function size(){if(!cv)return;dpr=Math.min(window.devicePixelRatio||1,1.5);W=innerWidth;H=innerHeight;cv.width=Math.round(W*dpr);cv.height=Math.round(H*dpr);cv.style.width=W+'px';cv.style.height=H+'px';ctx.setTransform(dpr,0,0,dpr,0,0)}
  function mk(layer,y){
    var r=Math.random(),gold=Math.random()<.09;
    var f={l:layer,x:Math.random()*W,y:y==null?Math.random()*H:y,d:Math.random()*6.28,g:gold};
    if(layer===0){f.r=2.4+r*2.6;f.s=.07+Math.random()*.08;f.a=.07+Math.random()*.09;f.w=.12}
    else if(layer===1){f.r=1+r*1.1;f.s=.22+Math.random()*.26;f.a=.22+Math.random()*.2;f.w=.22}
    else{f.r=1.7+r*1.1;f.s=.55+Math.random()*.4;f.a=.42+Math.random()*.26;f.w=.34}
    return f}
  function frame(t){
    raf=requestAnimationFrame(frame);
    var dt=last?Math.min((t-last)/16.7,3):1;last=t;
    ctx.clearRect(0,0,W,H);
    for(var i=0;i<flakes.length;i++){var f=flakes[i];f.d+=.012*dt;f.y+=f.s*dt;f.x+=Math.sin(f.d)*f.w*dt;
      if(f.y>H+8){flakes[i]=mk(f.l,-8);continue}
      if(f.x<-8)f.x=W+8;else if(f.x>W+8)f.x=-8;
      var tw=f.g?.75+.25*Math.sin(f.d*3):1;
      ctx.globalAlpha=f.a*tw;
      if(f.l===0){var grd=ctx.createRadialGradient(f.x,f.y,0,f.x,f.y,f.r);var c=f.g?'245,208,122':'244,239,230';grd.addColorStop(0,'rgba('+c+',.9)');grd.addColorStop(.55,'rgba('+c+',.45)');grd.addColorStop(1,'rgba('+c+',0)');ctx.fillStyle=grd;ctx.beginPath();ctx.arc(f.x,f.y,f.r,0,6.283);ctx.fill()}
      else{ctx.fillStyle=f.g?'#f5d07a':'#f4efe6';ctx.beginPath();ctx.arc(f.x,f.y,f.r,0,6.283);ctx.fill()}}
    ctx.globalAlpha=1;
  }
  function snowStart(){
    if(reduce||cv)return;
    cv=document.createElement('canvas');cv.className='gl-snow';cv.setAttribute('aria-hidden','true');document.body.appendChild(cv);
    ctx=cv.getContext('2d');size();
    var m=innerWidth<700;
    var counts=m?[12,14,6]:[22,26,12];
    flakes=[];for(var l=0;l<3;l++)for(var i=0;i<counts[l];i++)flakes.push(mk(l));
    last=0;raf=requestAnimationFrame(frame);
    window.gl_snow={running:function(){return !!raf},count:flakes.length};
  }
  function snowStop(){if(raf)cancelAnimationFrame(raf);raf=0;if(cv){cv.remove();cv=null}}
  addEventListener('resize',function(){size();var el=document.querySelector('.gl-lights');if(el)drawLights(el);placeToggle()},{passive:true});
  addEventListener('load',function(){placeToggle()});
  document.addEventListener('visibilitychange',function(){if(!cv)return;if(document.hidden){cancelAnimationFrame(raf);raf=0}else if(!raf){last=0;raf=requestAnimationFrame(frame)}});
  // string lights: slim matte-black festoon wire along the bottom edge of the sticky header, just under the nav row.
  // It lives inside the header, so it never drops onto the breaking-news strip (which starts right at the header's bottom edge) or page content.
  var LW=0;
  function lights(){
    var h=document.querySelector('header.pills');if(!h)return;
    var el=h.querySelector('.gl-lights');
    if(!el){el=document.createElement('div');el.className='gl-lights';el.setAttribute('aria-hidden','true');h.appendChild(el)}
    drawLights(el);
  }
  function drawLights(el){
    var W=Math.round(el.clientWidth||innerWidth);if(!W||W===LW&&el.firstChild)return;LW=W;
    var small=W<700,sp=small?44:64,n=Math.max(4,Math.round(W/sp)),step=W/n,sag=small?3.2:4;
    var d='M0 .6',bulbs='';
    for(var i=0;i<n;i++){
      var x0=i*step,x1=(i+1)*step,mx=(x0+x1)/2;
      d+=' Q'+mx.toFixed(1)+' '+(0.6+sag*1.6).toFixed(1)+' '+x1.toFixed(1)+' .6';
      var bx=mx,by=0.6+sag*.8; // bottom of the sag curve
      var red=(i%4===2),col=red?'#b91c1c':'#f5d07a',hi=red?'#f08a8a':'#fff6dc';
      var dl=((i*0.37)%2.6).toFixed(2);
      bulbs+='<g class="gl-bulb'+(red?' gl-bulb-r':'')+'" style="animation-delay:-'+dl+'s"><rect x="'+(bx-1).toFixed(1)+'" y="'+(by-.2).toFixed(1)+'" width="2" height="1.8" rx=".5" fill="#1a1a1c"/>'+
        '<ellipse cx="'+bx.toFixed(1)+'" cy="'+(by+3.6).toFixed(1)+'" rx="2.1" ry="2.7" fill="'+col+'"/>'+
        '<ellipse cx="'+(bx-.6).toFixed(1)+'" cy="'+(by+2.8).toFixed(1)+'" rx=".6" ry=".8" fill="'+hi+'" fill-opacity=".7"/></g>';
    }
    el.innerHTML='<svg viewBox="0 0 '+W+' 10" width="'+W+'" height="10" focusable="false"><path d="'+d+'" fill="none" stroke="#0b0b0c" stroke-width="1.1" stroke-linecap="round"/>'+bulbs+'</svg>';
  }
  // Holiday Mode toggle lives in the header, centred in the free gap between the logo and the right-hand controls (or the nav on desktop).
  // On very narrow phones (about 360px and below) that gap is too small, so the toggle moves to the top of the slide-out Menu instead.
  var tbtn=null,mbtn=null;
  function menuToggle(){
    var m=document.querySelector('.mnav .mnav-in');if(!m)return null;
    if(!mbtn){
      mbtn=document.createElement('button');mbtn.type='button';mbtn.className='gl-hol-toggle gl-hol-mtoggle';
      mbtn.innerHTML='<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" aria-hidden="true"><path d="M12 3v18M4.2 7.5l15.6 9M4.2 16.5l15.6-9M9.5 4.5 12 6l2.5-1.5M9.5 19.5 12 18l2.5 1.5"/></svg><span class="gl-hol-tl"><span class="gl-hol-lb">Holiday Mode: </span><b></b></span>';
      mbtn.addEventListener('click',function(){off=!off;set(off);apply()});
      m.insertBefore(mbtn,m.firstChild);
    }
    return mbtn;
  }
  function syncLabels(){
    [tbtn,mbtn].forEach(function(b){if(!b)return;
      b.setAttribute('aria-pressed',String(!off));b.setAttribute('aria-label','Holiday Mode '+(off?'off':'on')+'. Turn '+(off?'on':'off')+' the snow and Santa hat');b.querySelector('b').textContent=off?'Off':'On'});
  }
  function placeToggle(){
    var b=tbtn,h=document.querySelector('header.pills');if(!b||!h)return;
    if(b.parentNode!==h)h.appendChild(b);
    var hr=h.getBoundingClientRect(),brand=h.querySelector('.brand');if(!brand)return;
    var L=brand.getBoundingClientRect().right+8,R=hr.right;
    var nav=h.querySelector('.hubnav'),pr=h.querySelector('.pills-r');
    if(nav&&nav.getBoundingClientRect().width>0)R=nav.getBoundingClientRect().left-8;
    else if(pr){var pk=[].slice.call(pr.children).filter(function(e){return e.getBoundingClientRect().width>0});
      if(pk.length)R=Math.min.apply(null,pk.map(function(e){return e.getBoundingClientRect().left}))-8;else if(pr.getBoundingClientRect().width>0)R=pr.getBoundingClientRect().left-8}
    var gap=R-L,compact=gap<124;
    b.classList.remove('gl-hol-hide');
    b.classList.toggle('gl-hol-compact',compact);
    var w=b.offsetWidth;
    if(compact&&gap<w+6){ // fall back to an icon-only round button
      b.classList.add('gl-hol-icon');w=b.offsetWidth;
    }else b.classList.remove('gl-hol-icon');
    if(gap<w+6){ // no room in the header: put the control in the Menu panel
      b.classList.add('gl-hol-hide');
      var mb=menuToggle();if(mb)mb.classList.add('gl-hol-needed');
      syncLabels();return}
    if(mbtn)mbtn.classList.remove('gl-hol-needed');
    b.style.left=Math.round(L+(gap-w)/2-hr.left)+'px';
  }
  function glow(){if(!document.querySelector('.gl-hol-glow')){var g=document.createElement('div');g.className='gl-hol-glow';g.setAttribute('aria-hidden','true');document.body.appendChild(g)}}
  function toggle(){
    if(document.querySelector('.gl-hol-toggle'))return;
    var b=document.createElement('button');b.type='button';b.className='gl-hol-toggle';
    b.innerHTML='<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" aria-hidden="true"><path d="M12 3v18M4.2 7.5l15.6 9M4.2 16.5l15.6-9M9.5 4.5 12 6l2.5-1.5M9.5 19.5 12 18l2.5 1.5"/></svg><span class="gl-hol-tl"><span class="gl-hol-lb">Holiday Mode: </span><b></b></span>';
    b.addEventListener('click',function(){off=!off;set(off);apply()});
    document.body.appendChild(b);tbtn=b;
  }
  function apply(){
    root.classList.toggle('gl-hol-off',off);
    root.classList.toggle('gl-hol-hero',!off); // homepage December hero (css/home-v2.css); the head script in index.html sets it before first paint
    syncLabels();
    if(off)snowStop();else snowStart();
  }
  function init(){hats();links();homePill();glow();toggle();lights();apply();placeToggle();requestAnimationFrame(placeToggle);if(document.fonts&&document.fonts.ready)document.fonts.ready.then(placeToggle)}
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
  window.gl_holiday={active:true,off:function(){return off},place:function(){placeToggle()}};
})();
