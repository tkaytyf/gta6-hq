/* GTA 6 DualSense Controls Lab (dualsense-controls.html). Layouts are IGN's Default PS5 scheme; settings are guide picks. Saves to localStorage only. */
(function(){
'use strict';
const D={"presets":[{"id":"combat","name":"Combat & Aim","short":"Combat"},{"id":"driving","name":"Driving & Racing","short":"Driving"},{"id":"roam","name":"Free Roam & Stealth","short":"Roam"}],"inputs":{"l2":{"n":"L2","k":"trigger","hw":"Adaptive trigger. Sony says adaptive triggers apply varying force and tension, in games that support them.","a":{"combat":"Hold to aim (or interact). In melee, hold to lock on and strafe.","driving":"Brake / reverse.","roam":"Hold to aim (or interact)."}},"r2":{"n":"R2","k":"trigger","hw":"Adaptive trigger. In GTA 6 the Adaptive Speed Limiter puts a soft resistance point on R2 while you drive (GameRant, ViceManual).","a":{"combat":"Shoot. In melee, grapple.","driving":"Accelerate.","roam":"Shoot."}},"l1":{"n":"L1","k":"bumper","hw":null,"a":{"combat":"Tap to holster your weapon. Hold for the loadout (weapon wheel).","driving":null,"roam":"Tap to holster your weapon. Hold for the loadout."}},"r1":{"n":"R1","k":"bumper","hw":null,"a":{"combat":"Take cover. While aiming, hold for a quick throw.","driving":"Shoot (drive-by).","roam":"Take cover. Walk behind a vehicle and press R1 to push it (IGN tip)."}},"ls":{"n":"Left stick","k":"stick","hw":null,"a":{"combat":"Move.","driving":"Turn.","roam":"Move. By default a full push only walks; Movement Speed can change that."}},"l3":{"n":"L3 (left stick click)","k":"stick","hw":null,"a":{"combat":"Run / sprint on the Default scheme (Classic moves it to Cross).","driving":"Horn / nitrous. GameRant sets the Nitrous option to Press so you can steer while it runs.","roam":"Run / sprint on the Default scheme. Sprint then press Cross to slide across a car (IGN tip)."}},"rs":{"n":"Right stick","k":"stick","hw":null,"a":{"combat":"Look and aim.","driving":"Look.","roam":"Look around."}},"r3":{"n":"R3 (right stick click)","k":"stick","hw":null,"a":{"combat":"While aiming: zoom / throw path. IGN also lists aim with L2, then R3, for aim down sights.","driving":"Hold to look behind. IGN lists a tap as road rage.","roam":"Hold to look behind. IGN lists a tap as leaning on a wall (rest)."}},"touch":{"n":"Touch pad","k":"touch","hw":"The DualSense touch pad. GTA 6 has a Touch Pad Button setting (Map by default, or camera view).","a":{"combat":"Map.","driving":"Map.","roam":"Map."}},"create":{"n":"Create button","k":"system","hw":"PS5 system button for screenshots and video. Not a GTA 6 control.","a":{"combat":"PS5 system capture (not a GTA 6 action).","driving":"PS5 system capture (not a GTA 6 action).","roam":"PS5 system capture (not a GTA 6 action)."}},"options":{"n":"Options button","k":"system","hw":null,"a":{"combat":"Pause menu, then Settings. Switch Settings tabs with L1 and R1.","driving":"Pause menu, then Settings.","roam":"Pause menu, then Settings."}},"ps":{"n":"PS button","k":"system","hw":"PS5 system button. Opens the PS5 control center. Not a GTA 6 control.","a":{"combat":"PS5 system menu (not a GTA 6 action).","driving":"PS5 system menu (not a GTA 6 action).","roam":"PS5 system menu (not a GTA 6 action)."}},"light":{"n":"Light bar","k":"light","hw":"The light bar beside the touch pad. GTA 6 has a Light Bar Effect setting (on by default); it reacts to the game, for example when you are wanted.","a":{"combat":"Light Bar Effect setting (no button).","driving":"Light Bar Effect setting (no button).","roam":"Light Bar Effect setting (no button)."}},"up":{"n":"D-pad up","k":"dpad","hw":null,"a":{"combat":"While aiming: zoom scope in.","driving":"Cellphone. Hold to interact.","roam":"Cellphone. Hold for the WAiNK app."}},"down":{"n":"D-pad down","k":"dpad","hw":null,"a":{"combat":"While aiming: zoom scope out.","driving":"Objective / minimap. Hold for Quick Navigation.","roam":"Objective / minimap. Hold for Quick Navigation."}},"left":{"n":"D-pad left","k":"dpad","hw":null,"a":{"combat":"While aiming: switch shoulder.","driving":"Indicate left. Hold for the vehicle menu.","roam":"Radio controls. Hold for the radio menu."}},"right":{"n":"D-pad right","k":"dpad","hw":null,"a":{"combat":"Detonate explosives.","driving":"Indicate right. Hold for the partner menu.","roam":"Detonate explosives. Hold for the partner menu."}},"tri":{"n":"Triangle","k":"face","hw":null,"a":{"combat":"Interact on foot. While aiming: quick swap weapon.","driving":"Exit vehicle.","roam":"Interact."}},"cir":{"n":"Circle","k":"face","hw":null,"a":{"combat":"Crouch.","driving":"Headlights. Hold to duck.","roam":"Crouch. Hold to rest."}},"cro":{"n":"Cross","k":"face","hw":null,"a":{"combat":"Jump / climb.","driving":"Handbrake.","roam":"Jump / climb."}},"squ":{"n":"Square","k":"face","hw":null,"a":{"combat":"Melee.","driving":"Melee.","roam":"Melee."}}},"order":["l2","r2","l1","r1","ls","l3","rs","r3","touch","create","options","ps","light","up","down","left","right","tri","cir","cro","squ"],"settings":{"combat":[{"s":"Targeting","v":"Partial","w":"Gameplay > Combat","b":"ok"},{"s":"Aim Assist Strength","v":"4","w":"Gameplay > Combat","b":"ok"},{"s":"Shooting Assist and Quick Draw","v":"On","w":"Gameplay > Combat","b":"ok"},{"s":"Horizontal / Vertical Aim Sensitivity","v":"5","w":"Controller > Aim & Look Sensitivity","b":"ok"},{"s":"Look Sensitivity","v":"Horizontal 8, vertical 7","w":"Controller > Aim & Look Sensitivity","b":"unv"},{"s":"Aim Acceleration","v":"4","w":"Controller > Aim & Look Sensitivity","b":"unv"},{"s":"Deadzone (Left Stick and Right Stick)","v":"2 each","w":"Controller > DualSense Wireless Controller Features","b":"ok"},{"s":"Adaptive Triggers Resistance","v":"Your choice: On for weapon feel, Off for comfort","w":"Controller > DualSense Wireless Controller Features","b":"unv"},{"s":"Adaptive Triggers Vibration","v":"Your choice: On for feel, Off for comfort","w":"Controller > DualSense Wireless Controller Features","b":"unv"},{"s":"Vibration & Haptics Strength","v":"5","w":"Controller > DualSense Wireless Controller Features","b":"unv"}],"driving":[{"s":"Deadzone (Left Stick)","v":"4 default; 7 if your car oversteers","w":"Controller > DualSense Wireless Controller Features","b":"unv"},{"s":"Adaptive Speed Limiter","v":"On to cruise, Off to drive fast","w":"Controller > DualSense Wireless Controller Features","b":"ok"},{"s":"Horizontal Look Sensitivity","v":"3 (try 4 or 5 if it feels slow)","w":"Controller > Aim & Look Sensitivity","b":"unv"},{"s":"Height (All Vehicles)","v":"High","w":"Camera > Land & Water Vehicles","b":"ok"},{"s":"Follow Delay (Driver)","v":"0","w":"Camera > Land & Water Vehicles","b":"unv"},{"s":"Cinematic Vehicle Crash Frequency","v":"0","w":"Camera > Cinematic","b":"unv"},{"s":"Nitrous","v":"Press","w":"Gameplay > Accessibility","b":"unv"},{"s":"Adaptive Triggers Resistance and Vibration","v":"On for throttle feel; Dexerto picks Off","w":"Controller > DualSense Wireless Controller Features","b":"unv"},{"s":"Vibration & Haptics Strength","v":"5","w":"Controller > DualSense Wireless Controller Features","b":"unv"}],"roam":[{"s":"Control Scheme","v":"Default (Classic if you know GTA 5)","w":"Control Scheme tab","b":"ok"},{"s":"Movement Speed","v":"Walk (default) for sneaking; Run or Jog to move faster","w":"Gameplay > Movement","b":"ok"},{"s":"Touch Pad Button","v":"Map","w":"Controller > DualSense Wireless Controller Features","b":"unv"},{"s":"Targeting","v":"Partial","w":"Gameplay > Combat","b":"ok"},{"s":"Height (On Foot)","v":"Medium","w":"Camera > On Foot","b":"ok"},{"s":"Adaptive Triggers Resistance and Vibration","v":"On for immersion","w":"Controller > DualSense Wireless Controller Features","b":"unv"},{"s":"Vibration & Haptics Strength","v":"10 (default) for full feedback; 5 if it is too much","w":"Controller > DualSense Wireless Controller Features","b":"unv"},{"s":"Light Bar Effect","v":"On","w":"Controller > DualSense Wireless Controller Features","b":"unv"}]},"tune":{"combat":{"hap":5,"res":false,"vib":false,"lim":false},"driving":{"hap":5,"res":true,"vib":true,"lim":false},"roam":{"hap":10,"res":true,"vib":true,"lim":true}},"url":"https://gatorlinehq.com/dualsense-controls.html","answer":"The best GTA 6 DualSense settings on PS5, per published guides: keep Targeting on Partial with Aim Assist 4, set both stick dead zones to 2, and lower Vibration and Haptics to 5. Adaptive triggers are your call: on for immersion, or off for comfort."};
var KEY='gl-dualsense-preset-v1';
var $=function(s,r){return (r||document).querySelector(s)};
var $$=function(s,r){return Array.prototype.slice.call((r||document).querySelectorAll(s))};
var hotEls=$$('.ds-hot'),chipEls=$$('.ds-chip'),tabEls=$$('.ds-tab'),paneEls=$$('.ds-pane');
if(!hotEls.length||!tabEls.length)return;
var ids=D.presets.map(function(p){return p.id});
function defState(){var s={preset:'combat',sel:'l2',p:{}};ids.forEach(function(id){var t=D.tune[id];s.p[id]={hap:t.hap,res:t.res,vib:t.vib,lim:t.lim,notes:''}});return s}
var st=defState();
function load(){try{var r=JSON.parse(localStorage.getItem(KEY)||'null');if(!r||typeof r!=='object')return;
 if(ids.indexOf(r.preset)>-1)st.preset=r.preset;
 ids.forEach(function(id){var q=r.p&&r.p[id];if(!q)return;var t=st.p[id];
  if(typeof q.hap==='number'&&q.hap>=0&&q.hap<=10)t.hap=Math.round(q.hap);
  ['res','vib','lim'].forEach(function(k){if(typeof q[k]==='boolean')t[k]=q[k]});
  if(typeof q.notes==='string')t.notes=q.notes.slice(0,800)})}catch(e){}}
function save(){try{localStorage.setItem(KEY,JSON.stringify({preset:st.preset,p:st.p}))}catch(e){}}
load();
var h=(location.hash||'').replace('#','');
if(ids.indexOf(h)>-1)st.preset=h;
function pre(id){return D.presets.filter(function(p){return p.id===id})[0]}
function onoff(v){return v?'On':'Off'}
function renderDetail(){
 var inp=D.inputs[st.sel],p=pre(st.preset),act=inp.a[st.preset];
 $('#ds-d-kicker').textContent=p.name;
 $('#ds-d-name').textContent=inp.n;
 $('#ds-d-act').textContent=act||'Not used in this preset\u2019s default layout.';
 var hw=$('#ds-d-hw');if(inp.hw){hw.hidden=false;hw.textContent='';var b=document.createElement('span');b.className='ob ob-hw';b.textContent='Sony hardware';hw.appendChild(b);hw.appendChild(document.createTextNode(' '+inp.hw))}else{hw.hidden=true}
 var tip='';
 if(st.sel==='l2'||st.sel==='r2'){var t=st.p[st.preset];tip='Your tuning for this preset: adaptive trigger resistance '+onoff(t.res)+', vibration '+onoff(t.vib)+(st.sel==='r2'&&st.preset==='driving'?', Speed Limiter '+onoff(t.lim):'')+'. Change it under My preset.'}
 $('#ds-d-tip').textContent=tip;
}
function renderMarks(){
 hotEls.forEach(function(e){var i=e.getAttribute('data-in'),a=D.inputs[i].a[st.preset];e.classList.toggle('is-idle',!a);e.classList.toggle('is-on',i===st.sel);e.setAttribute('aria-pressed',i===st.sel?'true':'false')});
 chipEls.forEach(function(e){var i=e.getAttribute('data-in');e.classList.toggle('is-idle',!D.inputs[i].a[st.preset]);e.setAttribute('aria-pressed',i===st.sel?'true':'false')});
}
function renderPreset(){
 tabEls.forEach(function(e){e.setAttribute('aria-pressed',e.getAttribute('data-preset')===st.preset?'true':'false')});
 paneEls.forEach(function(e){e.hidden=e.getAttribute('data-preset')!==st.preset});
 var t=st.p[st.preset];
 $('#ds-tune-name').textContent=pre(st.preset).name;
 $('#ds-hap').value=t.hap;$('#ds-hap-v').textContent=t.hap;
 $('#ds-res').checked=t.res;$('#ds-vib').checked=t.vib;$('#ds-lim').checked=t.lim;
 $('#ds-notes').value=t.notes;
 renderMarks();renderDetail();renderSummary();
}
function summary(){
 var p=pre(st.preset),t=st.p[st.preset],L=[];
 L.push('GTA 6 DualSense preset: '+p.name+' (PS5)');
 L.push('Layout: Default control scheme (IGN Controls Guide)');L.push('');L.push('Key inputs:');
 ['l2','r2','l1','r1','l3','r3','touch','cro','cir','squ','tri'].forEach(function(i){var inp=D.inputs[i];if(!inp)return;var a=inp.a[st.preset];if(a)L.push('- '+inp.n+': '+a)});
 L.push('');L.push('Settings to try (guide picks, not tested by Gatorline):');
 D.settings[st.preset].forEach(function(r){L.push('- '+r.s+': '+r.v+' ('+(r.b==='ok'?'sourced':'unverified report')+')')});
 L.push('');L.push('My tuning: Vibration & Haptics '+t.hap+'/10, Adaptive Triggers Resistance '+onoff(t.res)+', Adaptive Triggers Vibration '+onoff(t.vib)+', Adaptive Speed Limiter '+onoff(t.lim));
 if(t.notes.trim())L.push('Notes: '+t.notes.trim());
 L.push('');L.push('Full guide: '+D.url);
 return L.join('\n');
}
function renderSummary(){$('#ds-sum').textContent=summary()}
function select(i,focus){st.sel=i;renderMarks();renderDetail();if(focus){var d=$('#ds-detail');if(window.matchMedia('(max-width:900px)').matches&&d.scrollIntoView)d.scrollIntoView({block:'nearest',behavior:'smooth'})}}
hotEls.forEach(function(e){
 e.addEventListener('click',function(){select(e.getAttribute('data-in'),true)});
 e.addEventListener('keydown',function(ev){if(ev.key==='Enter'||ev.key===' '){ev.preventDefault();select(e.getAttribute('data-in'),true)}});
});
chipEls.forEach(function(e){e.addEventListener('click',function(){select(e.getAttribute('data-in'),true)})});
tabEls.forEach(function(e){e.addEventListener('click',function(){st.preset=e.getAttribute('data-preset');save();renderPreset()})});
$('#ds-hap').addEventListener('input',function(){var t=st.p[st.preset];t.hap=parseInt(this.value,10)||0;$('#ds-hap-v').textContent=t.hap;save();renderSummary()});
[['res','#ds-res'],['vib','#ds-vib'],['lim','#ds-lim']].forEach(function(x){$(x[1]).addEventListener('change',function(){st.p[st.preset][x[0]]=this.checked;save();renderSummary();renderDetail()})});
$('#ds-notes').addEventListener('input',function(){st.p[st.preset].notes=this.value.slice(0,800);save();renderSummary()});
var statusEl=$('#ds-status'),timer;
function say(m){statusEl.textContent=m;clearTimeout(timer);timer=setTimeout(function(){statusEl.textContent=''},3500)}
$('#ds-reset').addEventListener('click',function(){var t=D.tune[st.preset];st.p[st.preset]={hap:t.hap,res:t.res,vib:t.vib,lim:t.lim,notes:''};save();renderPreset();say('Preset reset to its starting point.')});
function legacyCopy(text){var ta=document.createElement('textarea');ta.value=text;ta.setAttribute('readonly','');ta.style.position='fixed';ta.style.opacity='0';document.body.appendChild(ta);ta.select();var ok=false;try{ok=document.execCommand('copy')}catch(e){}document.body.removeChild(ta);return ok}
$('#ds-copy').addEventListener('click',function(){
 var text=summary();
 function done(ok){say(ok?'Copied. Paste it anywhere.':'Copy failed. Select the summary below and copy it.')}
 if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText(text).then(function(){done(true)},function(){done(legacyCopy(text))})}else{done(legacyCopy(text))}
});
renderPreset();
})();
