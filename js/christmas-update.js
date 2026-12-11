/* Holiday Update Tracker (christmas-update.html): Christmas countdown and holiday checklist.
   Checklist is stored in localStorage key gl-holiday-checklist-v1, in this browser only.
   12 Days of Leonida: opened days are stored in localStorage key gl-12days-leonida-v1, in this browser only. */
(function(){
  'use strict';
  var q=location.search||'';
  var force=/[?&]holiday=1(?:&|$)/.test(q)?1:/[?&]holiday=0(?:&|$)/.test(q)?0:-1;
  var now=new Date(),dec=force===1||(force===-1&&now.getMonth()===11);
  var box=document.getElementById('cx-count');
  function pad(n){return n<10?'0'+n:''+n}
  if(box){
    var badge=document.getElementById('cx-badge'),note=document.getElementById('cx-note');
    if(!dec){
      box.setAttribute('data-state','archive');badge.textContent='2026 Holiday Season Archive';
      note.textContent='The 2026 holiday season is over. GTA Online\u2019s event ran from December 17, 2026 to January 6, 2027. This page stays up as a record of what Rockstar confirmed.';
    }else{
      var y=now.getMonth()===11?now.getFullYear():(now.getMonth()<11?now.getFullYear():now.getFullYear()+1);
      var xmas=new Date(y,11,25,0,0,0),end=new Date(y,11,26,0,0,0);
      var ids=['cx-d','cx-h','cx-m','cx-s'].map(function(i){return document.getElementById(i)});
      var tick=function(){
        var t=Date.now(),ms=xmas-t;
        if(ms<=0){box.setAttribute('data-state',t<end?'today':'after');badge.textContent=t<end?'Merry Christmas from Gatorline':'Christmas has passed';
          ids.forEach(function(e){e.textContent='00'});
          note.textContent=t<end?'It\u2019s Christmas Day. GTA Online\u2019s holiday event runs to January 6, per Rockstar.':'GTA Online\u2019s holiday event runs to January 6, per Rockstar. This tracker becomes an archive on January 1.';return false}
        box.setAttribute('data-state','live');
        var s=Math.floor(ms/1000);ids[0].textContent=Math.floor(s/86400);ids[1].textContent=pad(Math.floor(s%86400/3600));ids[2].textContent=pad(Math.floor(s%3600/60));ids[3].textContent=pad(s%60);return true};
      if(tick()){var iv=setInterval(function(){if(!tick())clearInterval(iv)},1000)}
    }
  }
  var KEY='gl-holiday-checklist-v1',list=document.getElementById('cx-list');
  if(!list)return;
  var st={};try{st=JSON.parse(localStorage.getItem(KEY)||'{}')||{}}catch(e){st={}}
  var boxes=list.querySelectorAll('input[type=checkbox]'),prog=document.getElementById('cx-prog'),bar=document.getElementById('cx-bar');
  function save(){try{localStorage.setItem(KEY,JSON.stringify(st))}catch(e){}}
  function upd(){var n=0;for(var i=0;i<boxes.length;i++){if(boxes[i].checked)n++;boxes[i].closest('li').classList.toggle('done',boxes[i].checked)}prog.textContent=n+' of '+boxes.length+' done';bar.style.width=(boxes.length?n/boxes.length*100:0)+'%'}
  for(var i=0;i<boxes.length;i++){var b=boxes[i];b.checked=!!st[b.getAttribute('data-id')];b.addEventListener('change',function(e){var id=e.target.getAttribute('data-id');if(e.target.checked)st[id]=1;else delete st[id];save();upd()})}
  upd();
  document.getElementById('cx-reset').addEventListener('click',function(){st={};save();for(var i=0;i<boxes.length;i++)boxes[i].checked=false;upd()});
  var fb=document.querySelectorAll('.cx-filters button');
  for(var j=0;j<fb.length;j++)fb[j].addEventListener('click',function(e){var f=e.currentTarget.getAttribute('data-f');for(var k=0;k<fb.length;k++)fb[k].classList.toggle('on',fb[k]===e.currentTarget);
    var li=list.children;for(var m=0;m<li.length;m++)li[m].hidden=!(f==='all'||li[m].getAttribute('data-grp')===f)});
  // ---- 12 Days of Leonida ----
  var grid=document.getElementById('d12-grid');
  if(grid){
    var DK='gl-12days-leonida-v1',opened={};
    try{opened=JSON.parse(localStorage.getItem(DK)||'{}')||{}}catch(e){opened={}}
    grid.classList.add('js');
    var cards=[].slice.call(grid.querySelectorAll('.d12-card'));
    var t=new Date(),archive=!dec;
    var y=t.getFullYear();
    function unlockedOn(n){ // Day n opens on December 13+n (Day 1 = Dec 14 ... Day 12 = Dec 25)
      if(archive)return true; // outside December the page is an archive: every day is open
      if(force===-1&&t.getMonth()===11&&t.getDate()>=13+n)return true;
      if(force===1&&(t.getMonth()!==11||t.getDate()>=13+n))return true;
      return n===1; // Day 1 preview before Dec 14
    }
    var prog=document.getElementById('d12-prog'),sel=0,nOpen=0;
    var LOCKSVG='<svg class="d12-lock" viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="5" y="10.5" width="14" height="10" rx="2.2"/><path d="M8 10.5V7.5a4 4 0 0 1 8 0v3"/></svg>';
    function render(){
      nOpen=0;
      cards.forEach(function(c){
        var n=+c.getAttribute('data-day'),un=unlockedOn(n),btn=c.querySelector('.d12-btn'),st=c.querySelector('.d12-stxt'),pan=c.querySelector('.d12-panel');
        if(un)nOpen++;
        c.classList.toggle('locked',!un);c.classList.toggle('open',un);
        c.classList.toggle('read',un&&!!opened[n]);
        c.classList.toggle('sel',un&&sel===n);
        btn.disabled=!un;
        btn.setAttribute('aria-expanded',String(un&&sel===n));
        var d=c.querySelector('.d12-date').textContent;
        var preview=(n===1&&un&&!archive&&!(t.getMonth()===11&&t.getDate()>=14));
        st.textContent=!un?'Opens '+d:sel===n?'Showing':opened[n]?'Opened':preview?'Preview':'Tap to reveal';
        var lk=btn.querySelector('.d12-lock');if(un&&lk)lk.remove();if(!un&&!lk)st.insertAdjacentHTML('beforebegin',LOCKSVG);
        pan.hidden=!(un&&sel===n);
      });
      var readN=cards.filter(function(c){return c.classList.contains('read')}).length;
      prog.textContent=(archive?'Archive: all 12 days open':nOpen+' of 12 days open')+' · '+readN+' revealed';
    }
    cards.forEach(function(c){
      c.querySelector('.d12-btn').addEventListener('click',function(){
        var n=+c.getAttribute('data-day');if(!unlockedOn(n))return;
        sel=sel===n?0:n;
        if(sel){opened[n]=1;try{localStorage.setItem(DK,JSON.stringify(opened))}catch(e){}}
        render();
      });
    });
    // start with the newest open day shown if it was already revealed, otherwise Day 1 preview shown
    for(var q=12;q>=1;q--){if(unlockedOn(q)&&opened[q]){sel=q;break}}
    if(!sel&&unlockedOn(1))sel=1;
    render();
  }
})();
