/* Survive 24 Hours in Leonida (survive-leonida.html). A fictional, fan-made branching text game.
   Nothing here is from GTA VI: every encounter is invented. Progress is saved in localStorage under gl-survive-leonida-v1. */
(function(){
'use strict';
var KEY='gl-survive-leonida-v1', URL_SHARE='gatorlinehq.com/survive-leonida.html';
var $=function(s,r){return (r||document).querySelector(s)};
var root=$('#sv'); if(!root) return;
var stage=$('#sv-stage'), hud=$('#sv-hud');

/* ---------- seeded randomness (?seed=123 makes a run repeatable; used for testing) ---------- */
var seedParam=(location.search.match(/[?&]seed=(\d+)/)||[])[1];
var rng=(function(){ if(!seedParam) return Math.random; var a=(+seedParam)>>>0; return function(){a|=0;a=a+0x6D2B79F5|0;var t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}; })();
var rnd=function(n){return Math.floor(rng()*n)};

/* ---------- districts ---------- */
var DIST={
 vice:{n:'Vice Beach',cash:800,hp:100,heat:0,flags:{wheels:1},tag:'Neon, money, witnesses',perk:'Starts with a clean, fast ride. Street races and tuned cars break your way.'},
 grass:{n:'Grassrivers',cash:300,hp:100,heat:0,flags:{swampwise:1},tag:'Swamp, gators, back roads',perk:'You know the swamp. Gator and airboat outcomes are kinder to you.'},
 keys:{n:'Leonida Keys',cash:500,hp:100,heat:0,flags:{boat:1},tag:'Bridges, boats, salt air',perk:'You have a boat. Water escapes work far more often.'},
 port:{n:'Port Gellhorn',cash:600,hp:100,heat:1,flags:{connected:1},tag:'Docks, pawn shops, favors',perk:'You know people. Fixers cost less and shady deals pay better, but you start with one star.'},
 ambrosia:{n:'Ambrosia',cash:400,hp:110,heat:0,flags:{biker:1},tag:'Farm roads, bikers, open sky',perk:'Tougher (110 HP) and welcome at the county line. Back roads and bikers are friendlier.'}
};
var DKEYS=['vice','grass','keys','port','ambrosia'];

/* ---------- encounter writing helpers ---------- */
function O(w,text,d,x){d=d||{};var r={w:w,text:text,d:d};['to','flag','unflag'].forEach(function(k){if(d[k]){r[k]=d[k];delete d[k]}});if(x)for(var k in x)r[k]=x[k];return r}
function C(label,risk,outs,x){var r={label:label,risk:risk,outs:outs};if(x)for(var k in x)r[k]=x[k];return r}

/* d = {c:cash change, cp:% of cash, h:health change, s:stars change (-9 clears)}; extras: log, to, flag, bonus{flag:weight}, bust, bustAt, die */
var ENC=[
{id:'bridge',ttl:'Roadblock on the Keys Bridge',at:['keys'],c:[0,5],tag:'bridge',
 scene:'The bridge is pinched down to a single lane. Two VCPD cruisers, a K-9 unit and a deputy popping trunks. You have a cooler of off-season stone crab riding shotgun, worth about $1,800 to a buyer on the far side.',
 choices:[
  C('Take the old service road',1,[O(70,'The service road is rutted and empty. You roll out the far side with the cooler cold and a bumper full of palm fronds.',{c:1400},{log:'Slipped past the Keys bridge roadblock on a service road'}),O(30,'A stray patrol spots the dust trail. Nobody chases you, but your plate is on a screen somewhere now. The buyer still pays, minus the attitude.',{c:1100,s:1},{log:'Dodged the bridge roadblock but got the plate flagged'})]),
  C('Bluff with a fake delivery manifest',2,[O(45,'The deputy squints at your clipboard, yawns and waves you through. Confidence is a currency down here.',{c:1800},{bonus:{connected:15},log:'Bluffed a deputy out of a trunk search'}),O(55,'He wants to see the trunk. You do not have a trunk story. The tires do the talking.',{c:900,h:-10,s:2},{log:'Bridge bluff failed: two stars'})]),
  C('Ditch the car and swim the channel',3,[O(60,'Salt water, a cramped swim and a long walk. The cooler floats. Your phone does not.',{c:1500,h:-10},{bonus:{boat:20}}),O(25,'Something large brushes your leg halfway across. You discover a new top speed.',{c:900,h:-35},{log:'Something brushed your leg in the channel'}),O(15,'A patrol boat sweeps the channel with a spotlight. You surface right into the beam.',{c:0,s:2,h:-5},{bustAt:5})]),
  C('Turn around and sell the crab cheap',0,[O(100,'You U-turn and sell the cooler to a seafood shack at a loss. Boring is also a strategy.',{c:500},{log:'Took a small, safe win in the Keys'})])
 ]},
{id:'gator',ttl:'A Gator on the Stash Drop',at:['grass'],c:[0,5],tag:'gator',
 scene:'A contact left a $2,000 envelope in a tackle box at the end of a rotting dock. Sunning himself across the planks is a gator the length of your car, in no hurry at all.',
 choices:[
  C('Wait him out',1,[O(60,'Forty minutes, two mosquito swarms and one deeply philosophical stare-down later, he slides off the dock. The envelope is all there.',{c:2000},{bonus:{swampwise:15},log:'Waited out a gator for a $2,000 drop'}),O(40,'He does not budge. The contact\u2019s second buyer shows up first and takes the box. You pay for the lesson in time.',{},{log:'Lost the Grassrivers drop to a patient gator'})]),
  C('Lure him off with a bucket of chicken ($60)',2,[O(65,'You hurl a bucket of fried chicken down the bank. He follows. You take the box and do not look back.',{c:1940},{bonus:{swampwise:15}}),O(35,'He is not a picky eater. He tries you first. You leave with the box, a torn jacket and a new respect for tackle boxes.',{c:1940,h:-30},{log:'Got bitten collecting a gator-guarded envelope'})]),
  C('Fire a shot to spook him',3,[O(55,'The crack sends him sliding into black water. The envelope is yours, but gunfire carries a long way over a swamp.',{c:2000,s:1}),O(45,'He does not spook. He charges. You win the footrace by an uncomfortable margin.',{c:2000,h:-40,s:1},{log:'Outran a charging gator'})]),
  C('Skip it',0,[O(100,'Some envelopes are not worth a limb. You back away slowly and promise never to tell this story at a bar.',{},{log:'Walked away from a gator and $2,000'})])
 ]},
{id:'pawn',ttl:'The Pawn Shop That Won\u2019t Look at the Serial',at:['port'],c:[1,5],
 scene:'A pawn shop off the Port Gellhorn docks offers $4,000 cash for a gold watch you won in a card game last night. The owner will not look at the serial number, which is exactly the part you are looking at.',
 choices:[
  C('Take the $4,000',2,[O(60,'Cash on the counter, no questions, no receipt. You are out the door before the bell stops ringing.',{c:4000},{bonus:{connected:15},log:'Pawned a watch for $4,000'}),O(40,'The watch was reported stolen at the marina last week. Two plainclothes officers were already parked across the street.',{c:2500,s:2},{log:'Pawned a hot watch and drew two stars'})]),
  C('Haggle for $5,500',2,[O(35,'He sighs like a man being robbed and counts out $5,500. Respect earned in both directions.',{c:5500},{log:'Haggled a pawnbroker up to $5,500'}),O(40,'He shrugs. The price is the price. $4,000, and the haggle cost you only pride.',{c:4000}),O(25,'He remembers there is a security camera and loses interest in buying. You leave with the watch and a bad feeling.',{s:1})]),
  C('Check the serial yourself first',1,[O(50,'Clean. A straight jeweler a block over pays $3,200 and you sleep fine.',{c:3200}),O(50,'Flagged. You drop it in a storm drain and keep your record spotless. Net loss: one very nice watch.',{},{log:'Ditched a hot watch before it ditched you'})])
 ]},
{id:'race',ttl:'Street Race Bet on Ocean Drive',at:['vice'],c:[3,6],
 scene:'Golden hour on Ocean Drive and a crowd is forming around two tuned coupes idling nose to nose. The organizer is taking bets with a cash bag and a smile. You can race, back a driver, or just work the crowd.',
 choices:[
  C('Enter the race ($1,000 buy-in)',3,[O(45,'You thread the Drive between two buses and take the line by half a length. The crowd roars and you pocket the pot.',{c:2500},{bonus:{wheels:20,tuned:20},log:'Won a street race on Ocean Drive'}),O(42,'A tourist wanders into the lane at the worst moment. You tap a bumper and watch the win roll past. Buy-in gone, bumper gone.',{c:-1000,h:-10}),O(13,'Halfway down the Drive, sirens. Everyone scatters. So do you, minus the buy-in.',{c:-1000,s:2},{log:'A street race ended in sirens'})],{min:1000}),
  C('Back the favorite ($500)',2,[O(60,'The favorite wins by a nose and the bookie pays out with a sigh.',{c:450}),O(40,'The favorite blows a tire in the last hundred yards. The bookie does not even look up.',{c:-500})],{min:500}),
  C('Sell cold drinks to the crowd',1,[O(100,'Twenty degrees of heat, two hundred spectators and a cooler. Nobody has ever regretted a cold drink on Ocean Drive.',{c:250},{log:'Made quick cash selling drinks at a street race'})])
 ]},
{id:'convoy',ttl:'Biker Convoy on County Road',at:['ambrosia'],c:[0,5],tag:'bikers',
 scene:'Two dozen bikes thunder through Ambrosia, patches on every back. The lead rider slows beside your window and tilts his head. \u201cYou riding, or in the way?\u201d',
 choices:[
  C('Ride along as a prospect',2,[O(55,'Three hours of open road and one very loud gas station later, the club hands you an envelope and a nod. $1,500, plus respect.',{c:1500,h:-5,flag:'biker'},{log:'Rode with a biker convoy and got paid'}),O(45,'One rider decides you are the entertainment. You finish the ride bruised, with a few hundred dollars and a better story.',{c:400,h:-25})]),
  C('Lift a saddlebag from the straggler',3,[O(45,'One bike lags at the back. The bag is light and the zipper is loud. Inside: $3,000 folded in a bandana.',{c:3000,s:1},{log:'Lifted a saddlebag from a biker convoy'}),O(55,'The zipper is not as loud as the engine behind you. The straggler brings friends.',{h:-35,s:1},{log:'A biker convoy caught you in the act'})]),
  C('Pay the road toll ($300)',1,[O(100,'The lead rider takes the cash, grins, and the convoy peels off in a roar. Cheapest peace you have ever bought.',{c:-300})],{min:300}),
  C('Wave and take the next exit',1,[O(70,'Fine by them. You wait out the dust behind a feed store.',{}),O(30,'One rider follows you to the exit and makes the point that waving people off is rude. It costs you $200 and a mirror.',{c:-200})])
 ]},
{id:'chopper',ttl:'Midnight Chopper Sweep',pursuit:true,c:[5,7],heat:[2,5],
 scene:'Past midnight. A VCPD helicopter swings low over {d}, its spotlight raking rooftops and parked cars. They know a car like yours is out here, and they have all night.',
 choices:[
  C('Kill the lights and park under an overpass',2,[O(50,'The beam slides past, comes back, slides away. You count to three hundred before you breathe.',{s:-1},{log:'Hid under an overpass during a chopper sweep'}),O(50,'They lock onto the engine heat. Radios crackle. It is a footrace now.',{s:1,h:-10},{bustAt:4})]),
  C('Run for the water',3,[O(45,'You roll the car down a boat ramp and the shoreline swallows your tail lights. They lose you in the mangroves.',{s:-2,c:-300},{bonus:{boat:20,swampwise:15},log:'Lost a helicopter in the mangroves'}),O(55,'The ramp is chained. Your suspension takes the hit and the spotlight finds you.',{s:1,h:-20},{bustAt:5})]),
  C('Pay a night attendant $400 to hide you',1,[O(75,'He shoves a tarp over your car, takes the money and watches TV through the whole sweep.',{c:-400,s:-1},{log:'Bought a hiding spot from a garage attendant'}),O(25,'He takes the money. He also calls it in. Possibly both at once.',{c:-400,s:1},{bustAt:4})],{min:400})
 ]},
{id:'tail',ttl:'A Cruiser Three Cars Back',pursuit:true,c:[1,7],heat:[2,5],
 scene:'A VCPD cruiser has been three cars behind you for six blocks in {d}. Not subtle. Not leaving. Your mirror is starting to feel like a bad relationship.',
 choices:[
  C('Cut through the alleys',2,[O(50,'Two dumpsters, a delivery van and a very surprised cat later, the lights fall away behind you.',{s:-1},{log:'Shook a cruiser in the alleys'}),O(50,'Dead end. A brick wall is not a negotiator.',{s:1,h:-15},{bustAt:4})]),
  C('Swap cars at a parking structure ($600)',1,[O(80,'A guy who asks no questions hands you new keys and a new plate. Ten minutes and you are someone else.',{c:-600,s:-2},{log:'Swapped cars to lose a tail'}),O(20,'The guy is not there. The cruiser is. Awkward.',{c:-600,s:1})],{min:600}),
  C('Floor it on the highway',3,[O(40,'You open it up and put three exits between you and the lights.',{s:-1},{bonus:{wheels:20,tuned:25},log:'Outran the VCPD on the highway'}),O(60,'They have friends, a helicopter on the radio and a spike strip two exits up.',{s:1,h:-25},{bustAt:5})]),
  C('Pull over and be polite',2,[O(35,'He is tired and it is almost shift change. A ticket, a lecture, and he drives off.',{c:-250,s:-1}),O(65,'He runs your plate, and your plate has opinions.',{s:1},{bustAt:4})])
 ]},
{id:'stickup',ttl:'Stick-up at the Gas Station',c:[1,5],
 scene:'You pull into a gas station off the highway. Inside, a guy in a hoodie has the clerk\u2019s hands up and a gun in his face. Neither of them has noticed you yet.',
 choices:[
  C('Step in',3,[O(40,'You move first. The hoodie flinches, the gun goes off into the ceiling, and he bolts. The clerk empties $500 from the till into your hands and your coffee is free for life.',{c:500,h:-5},{log:'Stopped a gas station robbery'}),O(35,'You get a nasty graze and he gets away. The clerk is still shaking. The only thing you take home is a bandage.',{h:-30}),O(25,'The hoodie is gone, but the security camera caught your face, and so did the officer on his way in.',{h:-10,s:1})]),
  C('Back out quietly',0,[O(100,'You back out and drive on. Not every story needs you in it.',{})]),
  C('Call it in from the car',1,[O(70,'Dispatch thanks you. The cruiser arrives, the hoodie runs, and a grateful officer forgets to ask your name.',{s:-1},{log:'Called in a robbery and earned goodwill'}),O(30,'They trace the call. A courteous officer asks for a statement and glances at your plate.',{s:1})])
 ]},
{id:'chopshop',ttl:'The Shop With No Name',at:['vice','port'],c:[0,4],
 scene:'A shop with a hand-painted sign and no name does \u201cdiscreet work.\u201d The owner looks at your car the way a surgeon looks at an X-ray.',
 choices:[
  C('Pay $1,200 for a performance tune',1,[O(100,'Fresh gaskets, better tires, a new chip. The engine note changes into something that expects to win.',{c:-1200,flag:'tuned'},{log:'Tuned the ride at a no-name shop'})],{min:1200}),
  C('Sell the car for $2,800 and walk',2,[O(60,'Cash in an envelope, keys in his hand. The walk home is long but your wallet is lighter on worries.',{c:2800,unflag:'wheels'},{log:'Sold the car for $2,800'}),O(40,'The no-title sale draws a plainclothes tail all the way to the bus stop.',{c:2800,s:1,unflag:'wheels'})]),
  C('Buy new plates ($500)',1,[O(70,'Same car, new plates, fewer questions.',{c:-500,s:-1}),O(30,'The plates come from a car that was reported stolen. Nobody mentioned that.',{c:-500,s:1})],{min:500}),
  C('Wash cars for tips',0,[O(100,'Three hours of suds and sunshine and a stack of small bills.',{c:300})])
 ]},
{id:'boat',ttl:'The Fisherman Who Asks No Questions',at:['keys','grass'],c:[4,7],
 scene:'At a mangrove cut, a fisherman idles a flat-bottom boat with the engine off. He will run you to any district by dawn for $400, no questions. He seems to have questions of his own.',
 choices:[
  C('Run to Vice Beach ($400)',1,[O(75,'A smooth, dark run across the water. You step out on Vice Beach with salt on your jacket and one fewer star on your mind.',{c:-400,to:'vice',s:-1},{bonus:{boat:10},log:'Took a smuggler\u2019s boat to Vice Beach'}),O(25,'A coast guard light sweeps the water. The fisherman cuts the engine and you wait, silent, in the dark.',{c:-400,to:'vice',h:-5})],{min:400}),
  C('Run to Port Gellhorn ($400)',1,[O(75,'You watch the cranes come up out of the dark. The docks are quieter at this hour.',{c:-400,to:'port',s:-1},{log:'Took a smuggler\u2019s boat to Port Gellhorn'}),O(25,'The boat takes on water near the breakwater. You arrive soaked, grumpy, and in one piece.',{c:-400,to:'port',h:-10})],{min:400}),
  C('Stay in the mangroves',0,[O(100,'The mosquitoes make you regret the decision for three hours.',{h:-8})])
 ]},
{id:'storm',ttl:'Squall Line Off the Gulf',at:['keys','grass'],c:[2,4],
 scene:'The sky goes the color of a bruise. Local radio promises a squall line in thirty minutes. You have cargo in the car and a mile of exposed road ahead.',
 choices:[
  C('Shelter in a boarded-up bait shop',1,[O(70,'You and a raccoon wait out the downpour. Behind the counter, a waterlogged wallet with $600 in it. Finders keepers.',{c:600}),O(30,'The roof leaks and the raccoon wins the argument. You leave cold and cranky.',{h:-15})]),
  C('Outrun it',2,[O(50,'You hit dry road with the sky at your back. The storm-cleared roads are empty, and so is the stash drop you were headed to. Easy $700.',{c:700}),O(50,'Hydroplane into a ditch. Towing costs $500 and some dignity.',{c:-500,h:-15})]),
  C('Wait it out in the car',0,[O(100,'Rain on the roof, windows fogged, a radio playing something slow. You almost feel rested.',{h:6})])
 ]},
{id:'airboat',ttl:'Airboat Driver Wanted',at:['grass'],c:[1,4],tag:'gator',
 scene:'An airboat tour operator is short a driver and offers $1,000 if you will take a boatload of tourists through the sawgrass for an hour.',
 choices:[
  C('Take the wheel and drive carefully',2,[O(65,'The tourists see herons, turtles and one lazy gator. Tips push the pay to $1,400.',{c:1400},{bonus:{swampwise:15},log:'Drove an airboat tour through the sawgrass'}),O(35,'You put it on a mudbank. The tourists love it. The operator, less so. $300.',{c:300,h:-10})]),
  C('Show them a gator up close',3,[O(50,'You cut the engine ten feet from a huge bull gator. The tourists scream and tip like it was planned. $2,400.',{c:2400},{bonus:{swampwise:20},log:'Gave tourists the gator experience of a lifetime'}),O(50,'The gator takes a personal interest in the boat. You get the tourists back, but the boat is missing a seat and you are missing some skin.',{c:500,h:-35})]),
  C('Decline politely',0,[O(100,'You hand back the keys. The operator finds somebody else, and mutters.',{})])
 ]},
{id:'poker',ttl:'Private Table Upstairs',at:['vice','ambrosia'],c:[4,6],
 scene:'Above a bar, six chairs and a green felt table. The buy-in is $1,500 and the host calls it a \u201cprivate\u201d room, which means somebody is paying somebody.',
 choices:[
  C('Sit in ($1,500 buy-in)',3,[O(35,'A pair of eights holds against a flush draw. You walk out $3,500 up and everyone remembers your face.',{c:3500},{log:'Won big at a private poker table'}),O(40,'You bluff at the wrong man. He calls without blinking.',{c:-1500},{log:'Lost the buy-in at a private poker table'}),O(25,'You break even and learn a lot about a man named Dennis.',{c:0})],{min:1500}),
  C('Deal for tips',1,[O(70,'Sharp hands, a polite smile, a pile of chips in tips. $600.',{c:600}),O(30,'The house catches you counting. They show you the door the hard way.',{h:-15})]),
  C('Pass',0,[O(100,'You take the stairs back down. Not tonight.',{})])
 ]},
{id:'dock',ttl:'Crane Spotter Wanted',at:['port'],c:[0,2],
 scene:'The port foreman is short a crane spotter and offers $600 cash for a half shift. Straight work. Behind him, a guy in a clean jacket offers $2,500 to \u201cmisplace\u201d a single container.',
 choices:[
  C('Take the honest shift',0,[O(100,'Eight crates, two hours and a blister. $600 and your blood pressure thanks you.',{c:600})]),
  C('Misplace the container',3,[O(50,'The container goes to the wrong stack and a sleepy foreman never notices. $2,500, easy.',{c:2500},{log:'Misplaced a container for $2,500'}),O(50,'Customs flags it and so does the foreman. Somebody points in your direction.',{c:600,s:2,h:-10},{log:'The container swap went wrong at the port'})]),
  C('Tip off the inspector',1,[O(60,'The inspector files the tip and hands you a $300 finder\u2019s fee and a business card.',{c:300,s:-1,flag:'contact'},{log:'Gave the port inspector a tip and got a contact'}),O(40,'The man you ratted on notices. He does not send a thank-you note.',{h:-25})])
 ]},
{id:'moonshine',ttl:'The Man With the Cooler',at:['grass','ambrosia'],c:[1,4],
 scene:'An old man with a porch and no shirt sells jars of clear liquid from a cooler. \u201cForty a jar. Double in Vice, easy.\u201d He has a lot of jars.',
 choices:[
  C('Buy 20 jars ($800) and flip them',2,[O(45,'Vice pays $100 a jar and nobody asks where it came from. $1,200 profit.',{c:1200},{log:'Flipped swamp moonshine for a profit'}),O(35,'A third of the batch is questionable. Customers are not thrilled.',{c:-300}),O(20,'A deputy wants a taste. And a receipt.',{c:-800,s:1})],{min:800}),
  C('Haggle him down to half',1,[O(50,'He grumbles and agrees to $20 a jar. You buy 10 and make $500 profit.',{c:500}),O(50,'He is insulted. You walk away with a lecture instead of a deal.',{})]),
  C('Walk away',0,[O(100,'You keep your money and your eyesight.',{})])
 ]},
{id:'fixer',ttl:'A Man in a Linen Suit',c:[2,6],heat:[1,5],
 scene:'A man in a linen suit taps your window at a red light. \u201cHeard you are running hot. I know a guy who knows a guy.\u201d The light stays red a long time.',
 choices:[
  C('Pay $1,500 for a clean slate',1,[O(80,'Paperwork vanishes in an afternoon. Warrants go cold. The word \u201cdiscretion\u201d gets said a lot.',{c:-1500,s:-3},{bonus:{connected:10},log:'Paid a fixer to cool the heat'}),O(20,'The guy takes your money. The guy knows a different guy. Some of it works.',{c:-1500,s:-1})],{min:1500}),
  C('Haggle for a small wipe ($800)',1,[O(70,'He grunts and does a smaller job. One star gone.',{c:-800,s:-1}),O(30,'He laughs and rolls up the window.',{})],{min:800}),
  C('Wave him off',0,[O(100,'The light turns green. The linen suit becomes a story.',{})])
 ]},
{id:'ambush',ttl:'Two Guys and a Van',at:['port','vice','ambrosia'],c:[4,6],need:function(S){return S.cash>=2500},
 scene:'Two men step out of a van. One holds a pipe, the other a phone with a photo of you on it. \u201cHeard you have been doing well,\u201d he says. \u201cThat is great. We want some.\u201d',
 choices:[
  C('Pay them off (about a third of your cash)',1,[O(80,'They count it, nod, and get back in the van. Cheaper than a hospital.',{cp:-30},{log:'Paid off a crew in an alley'}),O(20,'They take the cash and the car keys. You walk home.',{cp:-30,h:-10,unflag:'wheels'})]),
  C('Fight',3,[O(40,'Pure adrenaline. The pipe ends up in the dumpster. Their wallets end up in your pocket.',{c:500,h:-25},{log:'Won an alley fight and took the wallets'}),O(60,'The pipe works better than your fists. You wake up on the pavement lighter in every way.',{cp:-40,h:-45},{log:'Lost an alley fight and half the stash'})]),
  C('Run for it',2,[O(55,'You vault a fence and disappear through a laundromat. They are too slow and too out of breath to follow.',{},{bonus:{wheels:15,tuned:15,biker:15},log:'Escaped an ambush over a fence'}),O(45,'One of them grabs your sleeve. You drop the bag and keep running.',{cp:-40,h:-10})])
 ]},
{id:'heli',ttl:'A Helicopter Tour With a Loophole',at:['vice','keys'],c:[1,3],
 scene:'A helicopter outfit at the marina offers a \u201cscenic flight\u201d for a $250 \u201cfuel surcharge.\u201d The pilot says he can set down anywhere on the coast, no filing a flight plan.',
 choices:[
  C('Fly to Port Gellhorn ($250)',1,[O(80,'Twenty minutes over a turquoise coast. You step out at the port with a better view of everything.',{c:-250,to:'port',s:-1},{log:'Took a helicopter hop to Port Gellhorn'}),O(20,'A gust rocks the landing and your stomach. You arrive rattled.',{c:-250,to:'port',h:-10})],{min:250}),
  C('Fly to Ambrosia ($250)',1,[O(80,'Sunlit farmland, a pasture of horses, and a very quiet landing pad.',{c:-250,to:'ambrosia',s:-1},{log:'Took a helicopter hop to Ambrosia'}),O(20,'The pilot lands in a hayfield and the farmer is not impressed. You run for it.',{c:-250,to:'ambrosia',h:-5})],{min:250}),
  C('Skip it',0,[O(100,'You watch it lift off and hold your cap.',{})])
 ]},
{id:'stop',ttl:'Blue Lights in the Mirror',c:[0,5],heat:[1,5],
 scene:'Blue lights bloom behind you. One cruiser, no siren yet. The officer walks up slowly and asks for license and registration.',
 choices:[
  C('Be polite and comply',1,[O(60,'He writes a warning. You thank him like a hostage.',{s:-1}),O(40,'He runs your plate and your name. He takes his time about it.',{s:1})]),
  C('Slip him $300',2,[O(55,'He pockets it. \u201cDrive safe.\u201d',{c:-300,s:-1}),O(45,'He is a straight arrow. The cash is evidence now.',{c:-300,s:2},{bustAt:5})],{min:300}),
  C('Floor it',3,[O(45,'The cruiser spins out behind you and you are gone in a cloud of exhaust.',{s:1},{bonus:{wheels:20,tuned:25}}),O(55,'The cruiser keeps up. So do two more.',{s:2,h:-10},{bustAt:4})])
 ]},
{id:'diner',ttl:'The Diner at First Light',c:[0,1],
 scene:'A greasy diner at dawn. A trucker at the counter slides a napkin across with an address on it and \u201c$2,000, no questions.\u201d The coffee is good. The napkin is suspicious.',
 choices:[
  C('Take the napkin',2,[O(55,'A pickup behind a bowling alley. Easy $2,000.',{c:2000},{log:'Picked up an easy $2,000 from a napkin address'}),O(45,'A setup. Two guys with a complaint and a baseball bat.',{c:-200,h:-20},{log:'A napkin address led to a setup'})]),
  C('Eat breakfast, ignore him',0,[O(100,'Eggs, toast and a bottomless refill. The napkin goes in the trash.',{c:-15,h:10})]),
  C('Ask what it is first',1,[O(50,'He sighs and gives you a better job: a small delivery for $700.',{c:700}),O(50,'He suddenly remembers he has to be somewhere.',{})])
 ]},
{id:'valet',ttl:'Keys to a Convertible',at:['vice'],c:[3,5],
 scene:'At a Vice Beach hotel the valet stand is overwhelmed. A guest tosses you keys to a very nice convertible and says \u201cparking, please.\u201d Apparently you look like staff.',
 choices:[
  C('Park it and take the tip',0,[O(100,'You park it two spaces from the door and pocket a $50 tip. A rare honest moment.',{c:50})]),
  C('Take it for a joyride',3,[O(40,'The best twenty minutes of your night. You return it with a full tank and a $400 tip.',{c:400},{log:'Joyrode a convertible and returned it'}),O(60,'The valet manager notices. So does hotel security. So does the VCPD.',{s:2},{log:'A joyride in a hotel guest\u2019s convertible drew two stars'})]),
  C('Take it and sell it',3,[O(50,'A guy on the other side of town gives you $3,500 cash and no receipt.',{c:3500,s:2},{log:'Sold a hotel guest\u2019s convertible'}),O(50,'It has a tracker. The cruiser finds you first.',{s:3},{bustAt:4})])
 ]},
{id:'wreck',ttl:'Overturned Box Truck',c:[2,5],
 scene:'A box truck is on its side across the causeway, cargo spilling: cases of bottled water, crates of something. Drivers are slowing to look. The trucker sits dazed on the curb.',
 choices:[
  C('Help the trucker',1,[O(80,'You call 911, hold a bandage on his head, and his boss presses $500 into your hand afterward.',{c:500,h:-5},{log:'Helped a trucker after a wreck'}),O(20,'The cops arrive and take a statement. They also take a long look at your plate.',{s:1})]),
  C('Loot the cargo',2,[O(60,'Electronics. Two crates of them. A guy in Port Gellhorn pays $1,800.',{c:1800},{log:'Looted a wrecked truck'}),O(40,'A trooper arrives while you are hauling the second crate. You leave with half of it.',{c:600,s:1})]),
  C('Drive on',0,[O(100,'Not your wreck, not your problem.',{})])
 ]},
{id:'drivethru',ttl:'3 AM Drive-Thru',c:[5,7],
 scene:'The drive-thru line has exactly one car in it, and it is an unmarked cruiser. The speaker crackles: \u201cWelcome. What can I get you?\u201d',
 choices:[
  C('Order a large coffee and a burger',1,[O(70,'Calories and caffeine have never tasted so good. The cop does not look back.',{c:-12,h:12}),O(30,'The cop watches you in his mirror a beat too long. The coffee is still good.',{c:-12,h:12,s:1})]),
  C('Peel out of the lot',2,[O(50,'You vanish before he finishes his fries.',{}),O(50,'The cruiser lights up behind you.',{s:1},{bustAt:5})])
 ]},
{id:'stranded',ttl:'Hazards on the Shoulder',c:[5,6],
 scene:'Hazards blinking on the shoulder. A woman waves from her stalled sedan. The road is empty and dark, which is exactly how stories like this go.',
 choices:[
  C('Stop and help',2,[O(65,'Jumper cables, ten minutes, and a real thank-you: $400 and a phone number that is probably fake.',{c:400},{log:'Helped a stranded driver at night'}),O(35,'Two of her friends step out of the bushes. \u201cWe just need a ride.\u201d She is not sorry.',{c:-600,h:-15},{log:'A stranded-driver setup cost you $600'})]),
  C('Call her a tow and drive on',1,[O(100,'The dispatcher says twenty minutes. She waves, a little annoyed, a little grateful.',{c:-20})]),
  C('Drive past',0,[O(100,'You do not slow down. In the mirror, the hazards shrink.',{})])
 ]},
{id:'mudbog',ttl:'Mud Bog at the County Fair',at:['ambrosia'],c:[2,4],
 scene:'The Ambrosia fairgrounds are hosting a mud-bog tournament. The prize pot is $3,000, entry is $300, and a fire truck stands by in case things go sideways.',
 choices:[
  C('Enter the tournament ($300)',2,[O(35,'Three inches of mud, six engines screaming. You drag the last turn and take the checkered flag.',{c:2700},{bonus:{wheels:15,tuned:20,biker:10},log:'Won a county fair mud bog'}),O(65,'You sink in the second turn and wait for a tow with the whole county watching.',{c:-300,h:-10})],{min:300}),
  C('Bet on a local ($200)',1,[O(55,'The local wins in a spray of dirt. $300 profit.',{c:300}),O(45,'The local wins second place. Second is the first loser.',{c:-200})],{min:200}),
  C('Watch from the bleachers',0,[O(100,'Elephant ears and funnel cake. A good afternoon.',{h:5,c:-10})])
 ]},
{id:'bonfire',ttl:'Bonfire on the Beach',at:['keys'],c:[4,6],
 scene:'Locals light a bonfire on a dark stretch of the Keys. A retired shrimper winks and offers to share where the VCPD is thin tonight. \u201cFor a round of drinks.\u201d',
 choices:[
  C('Buy him a round ($150)',1,[O(70,'He draws a map on a napkin and the night gets quieter.',{c:-150,s:-1,flag:'tip'},{log:'Bought a shrimper a drink and got a tip'}),O(30,'His map is wrong. The beer is good, though.',{c:-150,h:3})],{min:150}),
  C('Join the dancing',0,[O(100,'Ten songs and a sunburn at midnight. You feel almost human.',{h:10})]),
  C('Slip away',0,[O(100,'The fire shrinks behind you.',{})])
 ]},
{id:'dawn',ttl:'The Last Mile',c:[7,7],final:true,
 scene:'5:10 AM and a thin line of orange is climbing over Leonida. One last stretch to your safehouse in {d}, and a VCPD checkpoint is sitting right on the best road.',
 choices:[
  C('Take the checkpoint road',2,[O(55,'You inch through at a crawl, face blank. The officer waves you on. The sun comes up behind you like a movie ending.',{cp:8},{bonus:{connected:15},log:'Rolled through the final checkpoint at sunrise'}),O(45,'A flashlight in the window. Questions. Your hands are very steady.',{s:1,cp:4},{bustAt:5})]),
  C('Take the long dirt road',1,[O(75,'An hour longer, thirty miles of dust. But there is no one out here but you.',{cp:5},{log:'Took the long dirt road to the safehouse'}),O(25,'A flat tire in the dark. You change it on the shoulder as the sun comes up.',{h:-5,cp:3})]),
  C('Walk the last mile',1,[O(85,'You leave the car behind and walk. It is not glamorous, but it is quiet.',{cp:5,h:-5},{log:'Walked the last mile home'}),O(15,'The walk becomes a jog when headlights appear. They pass.',{h:-10,cp:5})]),
  C('Bribe the checkpoint sergeant ($1,000)',2,[O(75,'He pockets it like a man who has done this before. You drive on.',{c:-1000,s:-2,cp:8},{log:'Bribed a checkpoint sergeant'}),O(25,'He is the one honest man on the force. He says so, loudly.',{c:-1000,s:2},{bustAt:4})],{min:1000})
 ]}
];

/* Balance pass: payouts scale with risk so safe play pays a little and bold play pays a lot; failures on dangerous choices bite harder. */
ENC.forEach(function(e){e.choices.forEach(function(c){var m=c.risk>=3?2.1:c.risk===2?1.7:c.risk===1?1.6:1.7,hm=c.risk>=3?1.7:c.risk===2?1.35:1;c.outs.forEach(function(o){var d=o.d;if(d.c>0)d.c=Math.round(d.c*m/10)*10;if(d.h<0)d.h=Math.round(d.h*hm);if(c.risk>=3&&d.h<0&&!d.s&&!o.to)d.s=1;if(!e.pursuit&&c.risk>=2&&d.s>0)d.s+=1;})})});

/* ---------- endings ---------- */
var END={
 clean:{n:'Clean Getaway Legend',t:'One star at most, and you still came out ahead.',hint:'Survive with $8,000+ and never go above 1 star.'},
 kingpin:{n:'Vice City Kingpin',t:'$15,000 and a reputation that walks in before you do.',hint:'Survive with $15,000 or more.'},
 ghost:{n:'Five-Star Ghost',t:'Five stars on your back, and somehow nobody caught you.',hint:'Survive after hitting 5 stars.'},
 drifter:{n:'Leonida Drifter',t:'Three districts, one night. Maps look at you with envy.',hint:'Survive after visiting 3 or more districts with $2,000+.'},
 survivor:{n:'Sunrise Survivor',t:'You made it to 6 AM with a little to show for it.',hint:'Survive the full 24 hours.'},
 broke:{n:'Broke at Sunrise',t:'Alive, upright and nearly out of cash.',hint:'Survive with less than $1,500.'},
 causeway:{n:'Busted on the Causeway',t:'The Keys are beautiful. The cell is not.',hint:'Get busted in the Leonida Keys.'},
 ocean:{n:'Cuffed on Ocean Drive',t:'Pink sunsets, flashing lights, a very public arrest.',hint:'Get busted in Vice Beach.'},
 dock:{n:'Processed at Port Gellhorn',t:'The harbor wins this one.',hint:'Get busted in Port Gellhorn.'},
 wardens:{n:'Caught in the Cypress',t:'Swamp wardens don\u2019t need a chopper.',hint:'Get busted in Grassrivers.'},
 county:{n:'Held at the County Line',t:'Ambrosia has a long memory and a short fuse.',hint:'Get busted in Ambrosia.'},
 gator:{n:'Gator Bait in Grassrivers',t:'The swamp keeps what it takes.',hint:'Go down in a gator encounter in Grassrivers.'},
 wasted:{n:'Wasted on the Strip',t:'Out of health, out of luck, out of the story.',hint:'Run out of health anywhere else.'}
};
var ENDKEYS=Object.keys(END);
var BUSTMAP={keys:'causeway',vice:'ocean',port:'dock',grass:'wardens',ambrosia:'county'};

/* ---------- save ---------- */
function load(){try{var j=JSON.parse(localStorage.getItem(KEY)||'null');if(j&&typeof j==='object')return {best:j.best||null,runs:+j.runs||0,endings:Array.isArray(j.endings)?j.endings.filter(function(e){return END[e]}):[]};}catch(e){}return {best:null,runs:0,endings:[]}}
function save(d){try{localStorage.setItem(KEY,JSON.stringify(d))}catch(e){}}
var SAVE=load();

/* ---------- state ---------- */
var S=null;
var fmt=function(n){return '$'+Math.round(n).toLocaleString('en-US')};
function clock(m){m=((m%1440)+1440)%1440;var h=Math.floor(m/60),mi=m%60,ap=h<12?'AM':'PM';var h12=h%12||12;return h12+':'+(mi<10?'0':'')+mi+' '+ap}
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function tod(min){var h=Math.floor((((min%1440)+1440)%1440)/60);return h>=5&&h<8?'dawn':h>=8&&h<17?'day':h>=17&&h<20?'dusk':'night'}
function chapStart(ch){return 360+ch*180}
function stars(n,max){var s='';for(var i=0;i<max;i++)s+='<i class="'+(i<n?'on':'')+'" aria-hidden="true">\u2605</i>';return s}

function newState(dk){
 var D=DIST[dk],f={};for(var k in D.flags)f[k]=1;
 var v={};v[dk]=1;
 return {dk:dk,dist:dk,ch:0,hp:D.hp,hpMax:D.hp,heat:D.heat,cash:D.cash,flags:f,visited:v,log:[],used:{},maxHeat:D.heat,grid:[],cur:null,off:10+rnd(40),dt:{},chStart:null,done:false,t:360,res:null,lastTag:null,lastEnc:null};
}

/* ---------- HUD ---------- */
var prev={};
function renderHud(){
 if(!S){hud.hidden=true;return}
 hud.hidden=false;
 var pct=Math.max(0,Math.min(100,S.hp/S.hpMax*100));
 var hpc=pct<=25?'low':pct<=55?'mid':'ok';
 $('#h-clock').textContent=clock(S.t);
 $('#h-hp').textContent=Math.max(0,Math.round(S.hp));
 var bar=$('#h-bar');bar.style.width=pct+'%';bar.className=hpc;
 $('#h-heat').innerHTML=stars(S.heat,5);$('#h-heat').setAttribute('aria-label',S.heat+' of 5 stars');
 $('#h-cash').textContent=fmt(S.cash);
 $('#h-dist').textContent=DIST[S.dist].n;
 root.setAttribute('data-tod',tod(S.t));
 var vals={clock:S.t,hp:S.hp,heat:S.heat,cash:S.cash,dist:S.dist};
 for(var k in vals){ if(prev[k]!==undefined&&prev[k]!==vals[k]){var cell=$('[data-cell="'+k+'"]');if(cell){cell.classList.remove('pulse-up','pulse-down');void cell.offsetWidth;var up=(k==='hp'||k==='cash'||k==='clock')?vals[k]>prev[k]:vals[k]<prev[k];if(k==='dist')up=true;cell.classList.add(k==='clock'?'pulse-up':up?'pulse-up':'pulse-down')}} prev[k]=vals[k]; }
 var prog=$('#sv-prog');if(prog){var c=S.done?8:S.ch;var h='';for(var i=0;i<8;i++)h+='<i class="'+(i<c?'done':i===c?'now':'')+'"></i>';prog.innerHTML=h;prog.setAttribute('aria-label','Chapter '+Math.min(8,S.ch+1)+' of 8')}
}

/* ---------- screens ---------- */
function show(html,focusSel){
 stage.innerHTML=html;
 root.classList.remove('sv-in');void root.offsetWidth;root.classList.add('sv-in');
 var f=focusSel&&$(focusSel,stage);
 if(f&&f.focus){try{f.focus({preventScroll:true})}catch(e){f.focus()}}
}
function bestLine(){
 var b=SAVE.best;
 return '<ul class="sv-stats" aria-label="Your saved progress"><li><b>'+(b?fmt(b.cash):'None yet')+'</b><span>Best run'+(b?' \u00b7 Rank '+b.rank:'')+'</span></li><li><b>'+SAVE.runs+'</b><span>Total runs</span></li><li><b>'+SAVE.endings.length+' / '+ENDKEYS.length+'</b><span>Endings unlocked</span></li></ul>';
}
function startScreen(){
 S=null;prev={};renderHud();root.setAttribute('data-tod','dawn');root.setAttribute('data-screen','start');
 var h='<div class="sv-pane sv-start"><p class="sv-kick">6:00 AM \u00b7 Leonida</p><h3>Pick where your day starts</h3><p class="sv-lead">Eight three-hour chapters. Survive until 6 AM with the biggest stash you can keep. Stay out of handcuffs, out of the water and out of the red.</p>';
 h+='<div class="sv-districts" role="list">';
 DKEYS.forEach(function(k){var D=DIST[k];h+='<button type="button" class="sv-dist" role="listitem" data-start="'+k+'"><span class="sv-dn">'+esc(D.n)+'</span><span class="sv-dt">'+esc(D.tag)+'</span><span class="sv-dp">'+esc(D.perk)+'</span><span class="sv-dm"><b>'+fmt(D.cash)+'</b> start \u00b7 '+D.hp+' HP \u00b7 '+D.heat+'\u2605</span></button>'});
 h+='</div>'+bestLine()+'<p class="sv-fine">Fictional fan game. Not a preview of any GTA VI mission. <button type="button" class="sv-link" id="sv-reset">Reset saved progress</button></p></div>';
 show(h);
 root.removeAttribute('data-screen');
}

function pickEncounter(){
 var ch=S.ch,heat=S.heat,pool=[],i,e;
 var pursuit=heat>=3&&ch>=1&&rng()<[0,.18,.5,.8,.97,1][heat];
 if(ch===7&&!pursuit){return ENC.filter(function(x){return x.final})[0]}
 for(i=0;i<ENC.length;i++){e=ENC[i];
  if(S.used[e.id]||e.final)continue;
  if(!!e.pursuit!==!!pursuit)continue;
  if(ch<e.c[0]||ch>e.c[1])continue;
  if(e.heat&&(heat<e.heat[0]||heat>e.heat[1]))continue;
  if(e.need&&!e.need(S))continue;
  var w=1;if(e.at){if(e.at.indexOf(S.dist)>=0)w=5;else w=0.35}
  if(e.id==='stop'&&heat<1)continue;
  pool.push({e:e,w:w});
 }
 if(!pool.length){pool=ENC.filter(function(x){return !x.final&&!x.pursuit&&!S.used[x.id]&&(!x.heat||heat>=x.heat[0])}).map(function(x){return {e:x,w:1}})}
 if(!pool.length)pool=ENC.filter(function(x){return !x.final&&!x.pursuit}).map(function(x){return {e:x,w:1}});
 var tot=pool.reduce(function(a,p){return a+p.w},0),r=rng()*tot;
 for(i=0;i<pool.length;i++){r-=pool[i].w;if(r<=0)return pool[i].e}
 return pool[pool.length-1].e;
}
function riskLabel(r){return ['Safe','Low risk','Risky','Dangerous'][r]||''}
function encounterScreen(){
 var e=pickEncounter();S.cur=e;S.used[e.id]=1;
 S.t=chapStart(S.ch)+S.off;S.chStart={c:S.cash,h:S.hp,s:S.heat};S.dt={};
 root.setAttribute('data-screen','play');renderHud();
 var h='<div class="sv-pane sv-enc"><div class="sv-chap"><span>Chapter '+(S.ch+1)+' of 8</span><span>'+clock(chapStart(S.ch))+' \u2013 '+clock(chapStart(S.ch+1))+'</span></div>';
 h+='<h3 id="sv-enc-t">'+esc(e.ttl)+'</h3><p class="sv-loc">'+esc(DIST[S.dist].n)+(e.pursuit?' \u00b7 Pursuit':'')+'</p><p class="sv-scene">'+esc(e.scene.replace('{d}',DIST[S.dist].n))+'</p>';
 h+='<div class="sv-choices" role="group" aria-labelledby="sv-enc-t">';
 e.choices.forEach(function(c,i){
  var dis=c.min&&S.cash<c.min;
  h+='<button type="button" class="sv-choice r'+c.risk+'" data-choice="'+i+'"'+(dis?' disabled':'')+'><span class="sv-n">'+(i+1)+'</span><span class="sv-cl">'+esc(c.label)+'</span><span class="sv-risk" aria-label="'+riskLabel(c.risk)+'"><i></i><i></i><i></i><em>'+(dis?'Needs '+fmt(c.min):riskLabel(c.risk))+'</em></span></button>';
 });
 h+='</div></div>';
 show(h,'.sv-choice:not([disabled])');
}

function applyD(d){
 var before={c:S.cash,h:S.hp,s:S.heat},cash=d.c||0;
 if(d.cp)cash+=Math.round(S.cash*d.cp/100);
 S.cash=Math.max(0,S.cash+cash);
 var hp=d.h||0;if(S.flags.vest&&hp<0)hp=Math.round(hp*.7);
 S.hp=Math.min(S.hpMax,S.hp+hp);
 if(d.s){S.heat=d.s<=-9?0:Math.max(0,Math.min(5,S.heat+d.s))}
 if(S.heat>S.maxHeat)S.maxHeat=S.heat;
 return {c:S.cash-before.c,h:Math.round(S.hp-before.h),s:S.heat-before.s};
}
function pickOutcome(c){
 var ws=c.outs.map(function(o){var w=o.w;if(o.bonus)for(var f in o.bonus)if(S.flags[f])w+=o.bonus[f];return Math.max(1,w)});
 var tot=ws.reduce(function(a,b){return a+b},0),r=rng()*tot;
 for(var i=0;i<ws.length;i++){r-=ws[i];if(r<=0)return c.outs[i]}
 return c.outs[c.outs.length-1];
}
function choose(i){
 var e=S.cur,c=e.choices[i];if(!c||(c.min&&S.cash<c.min))return;
 var o=pickOutcome(c),delta=applyD(o.d);
 if(o.flag)S.flags[o.flag]=1;if(o.unflag)delete S.flags[o.unflag];
 if(o.to){S.dist=o.to;S.visited[o.to]=1}
 S.lastTag=e.tag||null;S.lastEnc=e.id;
 var when=S.t;
 if(o.log)S.log.push({t:clock(when),x:o.log});
 var end=null;
 if(o.bust||(o.bustAt&&S.heat>=o.bustAt)){end='bust'}
 if(S.hp<=0)end='dead';
 S.res={e:e,c:c,o:o,delta:delta,end:end};
 if(end){S.t=when+20+rnd(60);S.log.push({t:clock(S.t),x:end==='bust'?'Busted in '+DIST[S.dist].n:'Went down in '+DIST[S.dist].n});finish(end);return}
 // laying low: no star gain this chapter and still hot
 var dS=S.heat-S.chStart.s,lay=false;
 if(dS<=0&&S.heat>0&&S.heat<=2&&delta.s>=0){S.heat=Math.max(0,S.heat-1);lay=true}
 S.res.lay=lay;
 S.grid.push(chapterGrade());
 S.t=chapStart(S.ch+1);
 outcomeScreen();
}
function chapterGrade(){
 var dc=S.cash-S.chStart.c,dh=S.hp-S.chStart.h,ds=S.heat-S.chStart.s;
 if(dh<=-30||ds>=2||dc<0)return 'r';
 if(dc>0&&dh>-15&&ds<=1)return 'g';
 return 'y';
}
function chips(delta,lay,o){
 var h='';
 if(delta.c)h+='<span class="chip '+(delta.c>0?'up':'dn')+'">'+(delta.c>0?'+':'\u2212')+fmt(Math.abs(delta.c))+'</span>';
 if(delta.h)h+='<span class="chip '+(delta.h>0?'up':'dn')+'">'+(delta.h>0?'+':'\u2212')+Math.abs(delta.h)+' HP</span>';
 if(delta.s)h+='<span class="chip '+(delta.s<0?'up':'dn')+'">'+(delta.s>0?'+':'\u2212')+Math.abs(delta.s)+'\u2605</span>';
 if(lay)h+='<span class="chip up">\u22121\u2605 laid low</span>';
 if(o&&o.to)h+='<span class="chip">Moved to '+esc(DIST[o.to].n)+'</span>';
 if(!h)h='<span class="chip">No change</span>';
 return h;
}
function fixerPrice(){return S.flags.connected?600:900}
function outcomeScreen(){
 var r=S.res;renderHud();
 var last=S.ch>=7;
 var h='<div class="sv-pane sv-out"><div class="sv-chap"><span>Chapter '+(S.ch+1)+' result</span><span>'+clock(S.t)+'</span></div><h3>'+esc(r.e.ttl)+'</h3>';
 h+='<p class="sv-picked">You chose: <b>'+esc(r.c.label)+'</b></p><p class="sv-result" role="status">'+esc(r.o.text)+'</p><div class="sv-chips">'+chips(r.delta,r.lay,r.o)+'</div>';
 if(!last){
  h+='<div class="sv-down"><p class="sv-dl">Before the next chapter</p><div class="sv-dact">';
  h+='<button type="button" data-dt="patch"'+(S.hp>=S.hpMax||S.cash<250||S.dt.patch?' disabled':'')+'>Patch up <small>$250 \u00b7 +25 HP</small></button>';
  h+='<button type="button" data-dt="fixer"'+(S.heat<1||S.cash<fixerPrice()||S.dt.fixer?' disabled':'')+'>Pay a fixer <small>'+fmt(fixerPrice())+' \u00b7 \u22121\u2605</small></button></div>';
  var others=DKEYS.filter(function(k){return k!==S.dist});
  h+='<details class="sv-move"><summary>Relocate to another district <small>$150</small></summary><div class="sv-mv">';
  others.forEach(function(k){h+='<button type="button" data-move="'+k+'"'+(S.cash<150?' disabled':'')+'>'+esc(DIST[k].n)+'</button>'});
  h+='</div></details></div>';
 }
 h+='<div class="sv-next"><button type="button" class="sv-pri" id="sv-go">'+(last?'See how it ends':'Next: '+clock(chapStart(S.ch+1))+' \u2192')+'</button></div></div>';
 show(h,'#sv-go');
}
function downtime(kind,arg){
 if(!S||!S.res||S.done)return;
 if(kind==='patch'&&!S.dt.patch&&S.cash>=250&&S.hp<S.hpMax){S.cash-=250;S.hp=Math.min(S.hpMax,S.hp+25);S.dt.patch=1}
 else if(kind==='fixer'&&!S.dt.fixer&&S.heat>0&&S.cash>=fixerPrice()){S.cash-=fixerPrice();S.heat=Math.max(0,S.heat-1);S.dt.fixer=1}
 else if(kind==='move'&&S.cash>=150&&DIST[arg]&&arg!==S.dist){S.cash-=150;S.dist=arg;S.visited[arg]=1;S.log.push({t:clock(S.t),x:'Relocated to '+DIST[arg].n})}
 else return;
 renderHud();
 // refresh buttons only
 var keepOpen=$('.sv-move',stage)&&$('.sv-move',stage).open;
 outcomeScreen();var mv=$('.sv-move',stage);if(keepOpen&&mv)mv.open=true;
}
function nextChapter(){
 if(S.ch>=7){finish('survive');return}
 S.ch++;S.off=10+rnd(45);encounterScreen();
}

/* ---------- endings ---------- */
function judge(kind){
 if(kind==='bust')return BUSTMAP[S.dist];
 if(kind==='dead')return S.lastTag==='gator'?'gator':'wasted';
 if(S.maxHeat<=1&&S.cash>=8000)return 'clean';
 if(S.cash>=15000)return 'kingpin';
 if(S.maxHeat>=5)return 'ghost';
 if(Object.keys(S.visited).length>=3&&S.cash>=2000)return 'drifter';
 if(S.cash<1500)return 'broke';
 return 'survivor';
}
function rankOf(survived){
 if(!survived)return 'F';
 var v=S.cash*(S.maxHeat<=1?1.25:1);
 return v>=18000?'S':v>=10000?'A':v>=4500?'B':'C';
}
function finish(kind){
 S.done=true;var id=judge(kind),survived=kind==='survive',rank=rankOf(survived);
 if(survived)S.t=chapStart(8);
 var newEnd=SAVE.endings.indexOf(id)<0;
 SAVE.runs++;if(newEnd)SAVE.endings.push(id);
 var b=SAVE.best,better=!b||(survived&&(!b.survived||S.cash>b.cash))||(!b.survived&&!survived&&S.cash>b.cash);
 if(better)SAVE.best={cash:S.cash,rank:rank,ending:id,survived:survived};
 save(SAVE);
 S.end={id:id,rank:rank,survived:survived,newEnd:newEnd,newBest:better&&SAVE.runs>1||better&&!b};
 // pad grid
 while(S.grid.length<8)S.grid.push('x');
 endScreen();
}
function gridEmoji(){return S.grid.map(function(g){return {g:'\ud83d\udfe9',y:'\ud83d\udfe8',r:'\ud83d\udfe5',x:'\u2b1b'}[g]}).join('')}
function shareText(){
 var E=S.end;
 return 'Survive 24 Hours in Leonida\n'+(E.survived?'Rank '+E.rank+' \u00b7 '+fmt(S.cash)+' \u00b7 '+S.maxHeat+'\u2605 max \u00b7 made it to 6 AM':'Rank '+E.rank+' \u00b7 '+fmt(S.cash)+' \u00b7 '+S.maxHeat+'\u2605 max \u00b7 down at '+clock(S.t))+'\n'+gridEmoji()+'\nEnding '+SAVE.endings.length+' of '+ENDKEYS.length+' unlocked. Can you beat it?\n'+URL_SHARE;
}
function endScreen(){
 var E=S.end,N=END[E.id];root.setAttribute('data-screen','end');renderHud();
 var h='<div class="sv-pane sv-endp"><div class="sv-recap rank-'+E.rank+'" id="sv-recap"><div class="rc-top"><p class="rc-kick">Survival recap \u00b7 '+(E.survived?'6:00 AM':'Down at '+clock(S.t))+'</p>'+(E.newEnd?'<span class="rc-new">New ending</span>':'')+'</div>';
 h+='<div class="rc-main"><div class="rc-rank" aria-label="Survival rank '+E.rank+'"><span>'+E.rank+'</span><small>Rank</small></div><div class="rc-title"><h3>'+esc(N.n)+'</h3><p>'+esc(N.t)+'</p></div></div>';
 h+='<ul class="rc-stats"><li><b>'+fmt(S.cash)+'</b><span>Final cash</span></li><li><b>'+S.maxHeat+'\u2605</b><span>Max stars</span></li><li><b>'+Math.max(0,Math.round(S.hp))+'</b><span>Health left</span></li><li><b>'+Object.keys(S.visited).length+'</b><span>Districts</span></li></ul>';
 h+='<div class="rc-grid" aria-label="Chapter results">'+S.grid.map(function(g){return '<i class="g-'+g+'"></i>'}).join('')+'</div>';
 h+='<div class="rc-log"><p class="rc-lh">Key moments</p><ol>';
 var L=S.log.slice(-6);
 if(!L.length)L=[{t:clock(S.t),x:'Quiet night. Nothing worth a headline.'}];
 L.forEach(function(m){h+='<li><time>'+esc(m.t)+'</time><span>'+esc(m.x)+'</span></li>'});
 h+='</ol></div><p class="rc-foot">gatorlinehq.com/survive-leonida</p></div>';
 h+='<div class="sv-actions"><button type="button" class="sv-pri" id="sv-share">Share recap</button><button type="button" id="sv-again">Play again</button></div><p class="sv-share-st" id="sv-share-st" role="status" aria-live="polite"></p>';
 h+=bestLine()+'</div>';
 show(h,'#sv-share');
 renderEndings();
 var rt=root.getBoundingClientRect();if(rt.top<0||rt.top>200)window.scrollTo({top:window.scrollY+rt.top-130,behavior:'instant'});
}
function copyText(t){
 if(navigator.clipboard&&navigator.clipboard.writeText){return navigator.clipboard.writeText(t)}
 return new Promise(function(res,rej){try{var a=document.createElement('textarea');a.value=t;a.setAttribute('readonly','');a.style.cssText='position:fixed;left:-9999px;top:0';document.body.appendChild(a);a.select();var ok=document.execCommand('copy');a.remove();ok?res():rej()}catch(e){rej(e)}});
}
function doShare(){
 var st=$('#sv-share-st');if(!st||!S||!S.end)return;
 copyText(shareText()).then(function(){st.textContent='Copied. Paste it anywhere to challenge a friend.';st.className='sv-share-st ok'}).catch(function(){st.textContent='Could not copy automatically. Select this text and copy it: '+shareText().replace(/\n/g,' | ');st.className='sv-share-st bad'});
}

/* ---------- endings gallery ---------- */
function renderEndings(){
 var el=$('#sv-endings');if(!el)return;
 var h='';
 ENDKEYS.forEach(function(k){var u=SAVE.endings.indexOf(k)>=0,N=END[k];
  h+='<li class="sv-e '+(u?'on':'lock')+'"><b>'+(u?esc(N.n):'Locked ending')+'</b><span>'+(u?esc(N.t):'Hint: '+esc(N.hint))+'</span></li>'});
 el.innerHTML=h;
 var c=$('#sv-ecount');if(c)c.textContent=SAVE.endings.length+' of '+ENDKEYS.length;
}

/* ---------- events ---------- */
root.addEventListener('click',function(ev){
 var t=ev.target.closest('button');if(!t||!root.contains(t))return;
 if(t.dataset.start){S=newState(t.dataset.start);S.log.push({t:clock(360),x:'Started the day in '+DIST[S.dist].n});encounterScreen();return}
 if(t.dataset.choice!==undefined&&S&&!S.done&&S.cur&&!S.res_locked){var i=+t.dataset.choice;choose(i);return}
 if(t.dataset.dt){downtime(t.dataset.dt);return}
 if(t.dataset.move){downtime('move',t.dataset.move);return}
 if(t.id==='sv-go'){if(S&&!S.done){S.res=null;nextChapter()}return}
 if(t.id==='sv-share'){doShare();return}
 if(t.id==='sv-again'){startScreen();root.scrollIntoView({block:'start'});return}
 if(t.id==='sv-reset'){if(confirm('Reset your best run, run count and unlocked endings on this device?')){SAVE={best:null,runs:0,endings:[]};save(SAVE);startScreen();renderEndings()}return}
});
document.addEventListener('keydown',function(ev){
 if(ev.metaKey||ev.ctrlKey||ev.altKey)return;
 var tag=(ev.target&&ev.target.tagName)||'';if(/INPUT|TEXTAREA|SELECT/.test(tag))return;
 if(!S||S.done||!root.contains(document.activeElement)&&document.activeElement!==document.body)return;
 if(/^[1-4]$/.test(ev.key)){var b=$('[data-choice="'+(+ev.key-1)+'"]',stage);if(b&&!b.disabled){ev.preventDefault();b.click()}}
});

/* test hook (read-only helpers for automated checks) */
window.__svDebug={get state(){return S},encounters:ENC,endings:END,key:KEY};

startScreen();renderEndings();
})();
