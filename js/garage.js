/* Rare Car Garage: filter by class and area, plus search. Cards are plain HTML, so the page works without this script. */
(function(){
var grid=document.getElementById('gr-grid');if(!grid)return;
var cards=[].slice.call(grid.querySelectorAll('.gr-card')),q=document.getElementById('gr-q'),area=document.getElementById('gr-area'),
 chips=document.getElementById('gr-cls'),count=document.getElementById('gr-count'),none=document.getElementById('gr-none'),reset=document.getElementById('gr-reset'),cls='';
function apply(){var s=q.value.trim().toLowerCase(),a=area.value,n=0;
 cards.forEach(function(c){var ok=(!cls||c.dataset.cls===cls)&&(!a||c.dataset.area===a)&&(!s||c.dataset.q.indexOf(s)>-1);c.hidden=!ok;if(ok)n++});
 count.innerHTML='<b>'+n+'</b> of '+cards.length+' cars';none.hidden=n>0;reset.hidden=!(cls||a||s)}
chips.addEventListener('click',function(e){var b=e.target.closest('button[data-c]');if(!b)return;cls=b.dataset.c;
 [].forEach.call(chips.querySelectorAll('button'),function(x){var on=x===b;x.classList.toggle('on',on);x.setAttribute('aria-pressed',on)});apply()});
q.addEventListener('input',apply);area.addEventListener('change',apply);
function clear(){q.value='';area.value='';cls='';[].forEach.call(chips.querySelectorAll('button'),function(x){var on=!x.dataset.c;x.classList.toggle('on',on);x.setAttribute('aria-pressed',on)});apply()}
reset.addEventListener('click',clear);
/* garage.html#some-car-slug scrolls to and highlights that card */
function hash(){var id=decodeURIComponent(location.hash.slice(1)),el=id&&document.getElementById(id);if(el&&el.classList.contains('gr-card')){clear();el.scrollIntoView({block:'center'});el.classList.remove('gr-flash');void el.offsetWidth;el.classList.add('gr-flash')}}
window.addEventListener('hashchange',hash);hash();
})();
