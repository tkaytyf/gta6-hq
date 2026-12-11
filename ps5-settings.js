/* PS5 settings checklist (ps5-settings.html). Ticks are saved in this browser only (localStorage) and never sent anywhere. */
(function(){
var list=document.getElementById('ps-check');if(!list)return;
var KEY='gta6hq:ps5-settings',boxes=[].slice.call(list.querySelectorAll('input[data-ck]')),
 cnt=document.getElementById('ps-count'),bar=document.getElementById('ps-bar'),reset=document.getElementById('ps-reset');
function load(){try{return JSON.parse(localStorage.getItem(KEY)||'{}')||{}}catch(e){return {}}}
function save(s){try{localStorage.setItem(KEY,JSON.stringify(s))}catch(e){}}
function paint(){var n=boxes.filter(function(b){return b.checked}).length;
 if(cnt)cnt.textContent=n+' of '+boxes.length+' done';
 if(bar)bar.style.width=(boxes.length?Math.round(n/boxes.length*100):0)+'%'}
var st=load();boxes.forEach(function(b){b.checked=st[b.dataset.ck]===true});paint();
list.addEventListener('change',function(e){var b=e.target;if(!b.dataset||!b.dataset.ck)return;
 var s=load();if(b.checked)s[b.dataset.ck]=true;else delete s[b.dataset.ck];save(s);paint()});
if(reset)reset.addEventListener('click',function(){boxes.forEach(function(b){b.checked=false});save({});paint()});
})();
