/* Wildlife Guide filters (wildlife.html): type, county, search, map pin, danger. No data leaves the browser. */
(function(){
var list=document.getElementById('wl-list');if(!list)return;
var cards=[].slice.call(list.querySelectorAll('.wl-card')),groups=[].slice.call(list.querySelectorAll('.wl-group'));
var q=document.getElementById('wl-q'),cty=document.getElementById('wl-county'),pin=document.getElementById('wl-pin'),dg=document.getElementById('wl-danger'),
 types=document.getElementById('wl-types'),cnt=document.getElementById('wl-count'),empty=document.getElementById('wl-empty');
var type='';
cards.forEach(function(c){c._t=(c.getAttribute('data-name')+' '+c.textContent).toLowerCase()});
function run(){
 var s=q.value.trim().toLowerCase(),n=0;
 cards.forEach(function(c){
  var ok=(!type||c.dataset.type===type)&&(!cty.value||(' '+c.dataset.county+' ').indexOf(' '+cty.value+' ')>-1)&&(!pin.checked||c.dataset.pin==='1')&&(!dg.checked||c.dataset.danger==='high')&&(!s||c._t.indexOf(s)>-1);
  c.hidden=!ok;if(ok)n++});
 groups.forEach(function(g){var k=g.querySelectorAll('.wl-card:not([hidden])').length,sm=g.querySelector('.wl-gh small');g.hidden=!k;if(sm)sm.textContent=k});
 cnt.textContent=n+(n===1?' animal':' animals');empty.hidden=n>0}
types.addEventListener('click',function(e){var b=e.target.closest('button[data-t]');if(!b)return;type=b.dataset.t;[].forEach.call(types.children,function(x){x.classList.toggle('on',x===b)});run()});
[q,cty,pin,dg].forEach(function(el){el.addEventListener('input',run);el.addEventListener('change',run)});
/* a link like wildlife.html#american-alligator must still land on the card if a filter hid it */
function target(){var id=location.hash.slice(1),el=id&&document.getElementById(id);if(el&&el.classList.contains('wl-card')&&el.hidden){q.value='';cty.value='';pin.checked=false;dg.checked=false;type='';[].forEach.call(types.children,function(x){x.classList.toggle('on',!x.dataset.t)});run();el.scrollIntoView()}}
window.addEventListener('hashchange',target);target();run();
})();
