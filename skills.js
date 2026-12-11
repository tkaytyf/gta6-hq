// Skills & Stats checklist (skills.html). Saves per character in localStorage on this device only.
(function(){
var KEY='gta6hq:skills-checklist';
var GROUPS=[
 {g:'Levels',items:[['str4','Strength at Level 4'],['car4','Cardio at Level 4'],['foc4','Focus at Level 4']]},
 {g:'Permanent boosts',items:[['shirley','Focus: Get Shirley\'s Rum (before Tourist Trap)'],['flush','Stamina: The Final Flush (flush yourself at the end)'],['mushroom','Stamina: Mushroom Trip'],['kyle','Stamina: Kyle\'s mutated strawberry'],['ufo','All three: UFO Abduction'],['satan','Health: Circles of Hell (go alone)'],['iguana','Focus: Iguana Shooting Challenge (unverified report)'],['rumba','Focus: Project Rumba (Brainwashed)']]},
 {g:'Rewards',items:[['pb','Personal Best trophy (both at Strength Level 4)']]}
];
var root=document.getElementById('sk-ck'); if(!root) return;
var data={}; try{data=JSON.parse(localStorage.getItem(KEY)||'{}')||{}}catch(e){data={}}
var status=document.getElementById('sk-ck-status');
function save(){try{localStorage.setItem(KEY,JSON.stringify(data));if(status)status.textContent='Saved on this device.'}catch(e){if(status)status.textContent='Could not save (storage blocked).'}}
function total(){return GROUPS.reduce(function(n,g){return n+g.items.length},0)}
function update(ch){
 var done=GROUPS.reduce(function(n,g){return n+g.items.filter(function(it){return data[ch+'-'+it[0]]}).length},0), t=total();
 var n=root.querySelector('[data-n="'+ch+'"]'); if(n)n.textContent=done+' / '+t;
 var b=root.querySelector('[data-bar="'+ch+'"]'); if(b)b.style.width=(t?Math.round(done/t*100):0)+'%';
}
['jason','lucia'].forEach(function(ch){
 var list=root.querySelector('[data-list="'+ch+'"]'); if(!list)return;
 GROUPS.forEach(function(grp){
  var h=document.createElement('p'); h.className='sk-ck-g'; h.textContent=grp.g; list.appendChild(h);
  grp.items.forEach(function(it){
   var id=ch+'-'+it[0];
   var l=document.createElement('label'), c=document.createElement('input'), s=document.createElement('span');
   c.type='checkbox'; c.id='sk-'+id; c.checked=!!data[id]; s.textContent=it[1];
   c.addEventListener('change',function(){ if(c.checked)data[id]=true; else delete data[id]; save(); update(ch); });
   l.appendChild(c); l.appendChild(s); list.appendChild(l);
  });
 });
 update(ch);
});
var r=document.getElementById('sk-reset');
if(r)r.addEventListener('click',function(){
 if(!confirm('Clear your stats checklist for both characters?'))return;
 data={}; save();
 root.querySelectorAll('input[type=checkbox]').forEach(function(c){c.checked=false});
 update('jason'); update('lucia'); if(status)status.textContent='Checklist cleared.';
});
})();
