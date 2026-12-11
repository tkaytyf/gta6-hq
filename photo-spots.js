/* Best Photo Spots filters (photo-spots.html): area, best time of day, search. No data leaves the browser. */
(function(){
var list=document.getElementById('ps-list');if(!list)return;
var cards=[].slice.call(list.querySelectorAll('.ps-card')),groups=[].slice.call(list.querySelectorAll('.ps-group'));
var q=document.getElementById('ps-q'),area=document.getElementById('ps-area'),tod=document.getElementById('ps-tod'),
 cnt=document.getElementById('ps-count'),empty=document.getElementById('ps-empty');
var t='';
cards.forEach(function(c){c._t=(c.getAttribute('data-name')+' '+c.textContent).toLowerCase()});
function run(){
 var s=q.value.trim().toLowerCase(),n=0;
 cards.forEach(function(c){
  var td=' '+c.dataset.tod+' ';
  var ok=(!area.value||c.dataset.area===area.value)&&(!t||td.indexOf(' '+t+' ')>-1||td.indexOf(' any ')>-1)&&(!s||c._t.indexOf(s)>-1);
  c.hidden=!ok;if(ok)n++});
 groups.forEach(function(g){var k=g.querySelectorAll('.ps-card:not([hidden])').length,sm=g.querySelector('.wl-gh small');g.hidden=!k;if(sm)sm.textContent=k});
 cnt.textContent=n+(n===1?' photo spot':' photo spots');empty.hidden=n>0}
tod.addEventListener('click',function(e){var b=e.target.closest('button[data-t]');if(!b)return;t=b.dataset.t;[].forEach.call(tod.children,function(x){x.classList.toggle('on',x===b);x.setAttribute('aria-pressed',x===b)});run()});
[q,area].forEach(function(el){el.addEventListener('input',run);el.addEventListener('change',run)});
/* a link like photo-spots.html#selkie-hole must still land on the card if a filter hid it */
function target(){var id=location.hash.slice(1),el=id&&document.getElementById(id);if(el&&el.classList.contains('ps-card')&&el.hidden){q.value='';area.value='';t='';[].forEach.call(tod.children,function(x){x.classList.toggle('on',!x.dataset.t);x.setAttribute('aria-pressed',!x.dataset.t)});run();el.scrollIntoView()}}
window.addEventListener('hashchange',target);target();run();
})();
