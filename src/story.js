// Region IDs are saved game indices. Display order and case titles may change
// independently. Append new regions with five cases and a guide.
import {marsh} from "./specialists.js";
import {validShell} from "./shells.js";
import {ohio,locations} from "./farm.js";
import {genetics,validGenes} from "./genetics.js";

export const guides=[
  ["Earl Mercer","Farm owner"],["Mara Bell","Wildlife surveyor"],
  ["Jonas Ndele","Safari guide"],["Sam Gray","Backcountry outfitter"]
];
export const order=[ohio,6,0,1,2,3,4,5];
export const names=["Serengeti","Rift Valley","Okavango","Kalahari","West Congo","East Congo","Cervid Reserve","Ohio"];
const farmCases=[
  {name:"Copper King",animal:"Eastern wild turkey",art:"king",film:"crossing",site:0,guide:0,weight:26,age:5,detail:"Two beards · 11.5 and 7.2 in",
   title:"The broken lullaby",intro:"My wife Ruth kept the first field book. She marked every spring by the sound off that fence. See if the deer are still feeding out there.",
   event:"There! Hear that double gobble? Ruth drew that bird with two beards. Nobody believed her. Something white just crossed the ditch behind him.",
   tactic:"Call once. Wait for the fan, then hold the binoculars steady on the copper breast. A second call spooks him.",
   after:"Two beards. Well, Ruth, you won that bet. Put his picture on the cover."},
  {name:"Scragg",animal:"Coyote",art:"scragg",rig:"scragg-2",legacyRig:"scragg-1",film:"ridge",site:3,guide:1,weight:41,age:6,detail:"Split guard hairs · left shoulder scar",
   title:"The missing lamb",intro:"Earl lost a lamb last night. He’s ready to blame the neighbor’s dogs. Watch the deer on the south ridge while I pull the camera feed.",
   event:"I owe those dogs an apology. A coyote snagged his shoulder on that wire last spring. Find the split scar and we’ve got our raider.",
   clue:"Three coyotes crossed that fence. Find the split scar on the left shoulder.",
   camera:[
     ["05:42","fence0","Dark coat, one front paw raised. The fur across the near shoulder is smooth."],
     ["06:08","fence1","Mottled coat. Two pale lines cut across the near shoulder, one shorter than the other."],
     ["06:31","fence2","Light brown coat. Sunlit legs and an unbroken patch of tan fur above the front leg."]
   ],
   options:["05:42","06:08","06:31"],answer:1,
   tactic:"Use the distress call. Glass the scar before the wind turns. He gives you one short window.",
   after:"I found the gap he used. Earl can blame the dog all he wants. A new latch costs six bucks."},
  {name:"Silver Streak",animal:"Silver-phase red fox",art:"streak",rig:"streak-2",legacyRig:"streak-1",site:1,guide:1,weight:16,age:4,detail:"Silver guard hairs · white brush tip",
   title:"A second shadow",stalk:true,intro:"That latch you helped me fix held. Now I’ve got two trails by the creek. Follow the little prints. I’ll take the big ones.",
   event:"Did you catch that white tip? My dad trapped this creek for forty years. He never saw a silver fox. I wish I could show him.",
   tactic:"No call. Watch low on the far bank. Let her stand, then hold the binoculars on the silver coat for two seconds.",
   after:"The silver’s in the tips of the hairs. Turn the pelt and it goes black as creek mud. Those deep prints still bother me."},
  {name:"The Plow",animal:"Feral hog",art:"plow",site:2,guide:0,weight:638,age:9,detail:"Left tusk · 9.8 in · notched ear",
   title:"High water",intro:"A flood took my boar pen seven years ago. My prize breeder went down the creek with half the damn fence. Check what’s left of the corn.",
   event:"That boar on the camera’s got a V out of his left ear. Ruth kept every damn sale slip. Find the one that matches her flood notes.",
   clue:"Which boar got out when the creek rose?",
   ledger:{
     heading:"Mercer Farm",date:"June 14 · Seven years ago",
     note:"Water over the bottom rail by dawn. North pen empty. I counted every head up on the hill twice. All there.",
     signature:"Ruth Mercer",field:"Camera · V in left ear",
     lots:[
       ["North","Right","Right ear. Check the other north pen slip."],
       ["North","Left","That’s my boy. Blue ribbon at the fair. I used to rattle an iron bucket and he’d follow me anywhere."],
       ["Hill","Left","Ruth counted the hill pen twice. They all made it."]
     ]},
   options:["07","09","12"],answer:1,
   tactic:"Lot 09 · Rattle the old feed bucket once. Check the ear with binoculars and wait for the broadside signal.",
   after:"I paid more for him than my first truck. Funny what you miss. He tore up a salt lick back there. You ought to see the tracks."},
  {name:"White Ghost",animal:"Albino whitetail",site:3,guide:0,
   title:"Ruth’s last page",intro:"Ruth left the last page blank. Just the date and a little arrow from the creek to the ridge. Follow it. Tell me what you see.",
   event:"The camera went white for half a second. Look at the wire below it. Two antler scrapes, wider than my shoulders. He’s heading out to feed. You know the crossing now. Let the doe through first.",
   tactic:"Follow the trail to the crop field. Confirm the albino with binoculars. Protect the doe.",
   after:"I’ll put your picture on Ruth’s last page. I reckon she knew exactly what belonged there."}
];
// Distinct side stories keep the 66 original campaign missions and their
// existing finales playable without introducing new mandatory gates.
const ranges=[
 ["Gazelle|High Step|My daughter swears a gazelle flew across the dry wash. I told her we’d check before I call her a liar.|A line of little hoofprints stops at a dry gully and starts again six feet beyond it. The little bastard jumped the lot.|My daughter thought I made up the distance. She’s down there with a tape now.",
 "Warthog|Red Earth|You found the crossing. Now look at the termite mound beside it. Fresh red clay halfway up my chest.|Look where he dug. Those two grooves in the clay are as far apart as my boots. That’s the bastard who tore up our water line.|You could fit my whole hand in the gap between those tusks.",
 "Wildebeest|Dust Bell|Our lead cow came home without her bell. I tracked her to that black wildebeest. He’s got something red stuck on his horn.|That buckle was my sister’s work. The leather’s torn clean through. See the big round prints on top of his tracks?|We found the strap. Still no bell. Heard it again while you were out, clear across the river this time.",
 "Zebra|Ink River|I heard brass down by the river. Find the pale zebra with the lightning stripe. He’s usually the first to spot trouble.|I checked the bank where he was looking. Found a cat print as wide as my palm. And that damn bell rang again, halfway up the hill.|I owe you a drink. I was about to walk up that hill alone. Whatever’s carrying our bell just circled back toward camp.",
 "Lion|The Night Watch|We’ve followed that bell all week. Last night I heard it right outside my tent, and then a lion breathed against the canvas.|I picked up the bell after he cleared the ridge. Look at the black hair wound round the buckle. He was close enough to hear me breathe.|We hung it over the kitchen door. Woke me twice last night. I was damn glad to hear it."],
 ["Impala|The Acrobat|I used to drive the school bus over this pass. First wash on the left, look for the impala that beats it across.|That cut in the bank is wider than the truck. Both banks have the same chipped hoof mark.|I put a post at each print. Even the drivers stop to measure it.",
 "Kudu|Corkscrew|You’ve got a good eye for a landing. Try the thorn trees above the wash. Something twisted the bark clean off one.|A twist of bark still hangs above my head. The scratches spiral up the trunk in pairs.|I’ll take that strip of bark to school tomorrow. The kids will know the shape.",
 "Eland|The Passenger|The drivers know your name now. They’ve got an eland walking the salt trucks up the pass like a bloody escort.|The trucks carry salt. At each bend, white crystals spill onto the verge and the tracks stop there.|The drivers finally agreed to cover the loads. Took a damn big antelope to get that done.",
 "Leopard|Sundown|The salt trucks made it through. The lookout’s dog didn’t come home. Check the trees above his hut.|The camera below the lookout caught nothing. Above it a branch is sagging under a fresh kill.|The dog turned up three miles down the road. Wouldn’t come back up here. Can’t blame him.",
 "Buffalo|The Tollkeeper|That bus I told you about is stranded. One buffalo has the whole road to himself. I need you back on the pass.|The road is empty again. Only one side of the dust has been kicked up. The prints stop in thick thorn on the right.|First bus through in two days. I think every passenger waved."],
 ["Lechwe|Floodmark|The ferry’s our lifeline this time of year. I use the lechwe to tell which islands still have a landing.|The water rose a foot overnight. Every trail ends under water except the one to the island with the termite hill.|Tomorrow the island will be gone. A week from now you won’t believe there was land here.",
 "Waterbuck|The Ferryman|That island’s nearly under. Follow the waterbuck across the channel. He knows another way through.|The ferry rope is wet on the far side. White hair clings to it where the buck hauled himself out.|The ferryman wants the rope. Says he’ll frame that bit of it over the till.",
 "Crocodile|Dead Water|Your crossing looked good yesterday. Today even the herons won’t touch that bank. Watch the water.|That wake crossed the ferry line twice this morning. I’ve tied the boat up. Next time he comes ashore, I want you here.|Five minutes. That’s how long it took the first heron to come back.",
 "Hippo|Drumline|We cleared the landing and lost the damn boat. A hippo punched a hole right through the hull. My brother was aboard.|The hull was hit from below. The boatman heard a deep grunt, then a blow that knocked his teeth loose.|He’s naming the new boat for the bull. Says it’s cheaper than buying a new set of teeth.",
 "Elephant|The Delta Queen|My brother’s safe. He walked out on an old elephant trail. We need to find the matriarch who opened it.|The big tracks turn back for a calf that got stuck in the reeds. The calf’s on the far bank now, tucked into the herd.|The old route will stay open. Three generations learned it from her."],
 ["Oryx|Long Shadow|We’re down to half a tank. Look for twin lines in the salt. The oryx can lead us to the fence.|The first prints were filled in by last night’s wind. The pair on the lee side is sharp as a knife.|By sundown the wind will have taken those too.",
 "Springbok|The Dancer|That fence you found costs more than the truck. Every noon the springbok get across it without breaking a wire.|The wire hasn’t bent. A trail of prints disappears before it and lands in a puff of sand well beyond.|The fence man owes me a beer. Told him there wasn’t a hole.",
 "Ostrich|Dust Storm|We’re stranded. There’s a black feather in my engine grille and an ostrich out there with a hell of a story.|There’s a matching feather on the other side of the road beside two enormous toes stamped in the dust.|I got the engine running. Every fan belt in camp has a nickname now.",
 "Cheetah|The Streak|Truck’s running. Now the cheetah collar’s gone still by the waterhole. I’ve been dreading this call.|The transmitter’s in my hand. No blood. The collar has split at the safety seam and the prints run on.|You found the runner. I’ll tell the team the release worked.",
 "Rhino|Flint|Last stop before we head home. I’ve known this rhino since his horn barely cleared the grass. Look for the torn thorn bushes.|Two deep ruts end at a polished stump. White powder coats the bark and a broad three-toed print sits right beside it.|You can see that stump from miles away in the last light. I’ll miss the old brute."],
 ["Duiker|The Whisper|I’ve got a month to map a logging road the forest swallowed. Start with the fallen fruit. Watch for the little duiker.|Fresh fruit is rolling uphill. Something small under the leaves is nudging it against the slope.|The forest floor is loud when you know how to listen.",
 "Bongo|Ember|Remember where the fruit stopped? There’s a salt lick just beyond it. Find the bongo before the rain gets here.|Rain’s wiped the old tracks clean. A new pair of grooves cuts straight through the fresh silt.|The rain starts up again. You got the only record we’ll have of those grooves.",
 "Okapi|Cartographer|We lost the road in the storm. The okapi keeps finding the old turns. Let’s borrow his map.|At the fork, one logging track is blocked by a fallen tree. The striped legs in the camera frame are on its far side.|We’ve marked that trail on the survey map. Funny who knows a place best.",
 "Bushpig|Night Shift|Your trail got the survey crew home. While we were gone a bushpig dug into the cellar and ate a week’s wages.|Inside the cellar the sacks are intact. Under the sill there’s a muddy snout print and an empty crate of roots.|We set the new floor in stone. I hope the bastard appreciated the sweet potatoes.",
 "Leopard|Canopy King|I went to mark the last tree on our map. Something hauled a whole carcass up it. We’ve walked under that branch every damn day.|There’s blood on the top of the fork. A spotted tail just dropped into view above us and vanished again.|We passed under that tree every morning for a month. I keep thinking about that."],
 ["Sitatunga|Swamp Walker|The clinic’s across that swamp. I need a way through before the bridge goes. Watch where the sitatunga parts the reeds.|The reed tops are still. Down at the waterline two stems spring back and a pair of splayed hoof marks fills with water.|Two minutes later the reeds have closed. I’d lose that crossing without your notes.",
 "Bushpig|Red Lantern|Your crossing leads to a cassava patch. Our night watchman saw two red eyes there and promptly resigned.|A trail of chewed cassava ends at the clay bank. The eyes vanish when the lamp swings away and glow again when it returns.|The night watchman’s finally willing to walk that row again.",
 "Bongo|Copper Wire|He’s back on watch. He showed me a length of old wire caught in the vines. A bongo’s been rubbing there.|The marks rise in pairs, with bark peeled away to the height of my chest. Copper hair is twisted through the vines.|I took down the old wire. Would be a shame to lose another like him to a fence.",
 "Buffalo|Hard Rain|I was wrong about the bridge. The water didn’t take that gate. Have a look at the buffalo tracks.|The river never reached the bridge deck. Black hair is wedged in the splintered rail on the approach.|The carpenter’s making a wider gate this time.",
 "Elephant|Old Cathedral|The carpenter found an elephant path above the bridge. This is the one my mother took to the clinic the night I was born.|The canopy stays unbroken on both sides. The gap moves slowly as a great back bends the young trees down.|The forest filled in behind him before we could even pack."],
 ["Whitetail|Thicket Prince|Dad left me a map with five pencil marks. I haven’t sat his old stand in ten years. Start where the trail opens. Look low for a shed beside the fallen timber.|That shed has an extra branch above the brow. The pale buck has the same fork. Dad used to find his sheds all along that stand.|That was my father’s favorite stand. First good buck out of it in ten years.",
 "Mule|Switchback|Second mark’s a hairpin bend. Dad drew a mule buck facing downhill. Everyone in camp swears he drew it backwards.|He doubled back over his own trail. The doe took the lower cut. When you come back for him, give her time to cross.|He had half the valley chasing him uphill. Dad would’ve liked that one.",
 "Elk|Last Echo|You were right about the bend. From up there I heard an elk answer long after the herd went quiet. Glass the answering bull on the left, then find the dark bull above the bowl.|Count the voices. The second answer starts before the first call ends. There are two bulls in that bowl.|One voice left in the bowl. You can hear him carry all the way to camp.",
 "Moose|North Fork|Dad marked a willow thicket next. Take the low trail. Glass the big hoofprints in the mud before you look up at the bank.|Those wide prints lead straight out of the shallows. North Fork stopped at the bank before he took off through the trees.|I hung a willow tip above Dad’s old map. There’s one trail left.",
 "Elk|Thunder Crown|One pencil mark left. I put Dad’s old tine fragment beside the one I found this morning. Glass both pieces below the pass, then look up the ridge.|Dad’s tagged fragment is six years old today. The fresh one has that same curve and dark ridge. When the bull turned, I knew which way he’d go.|I thought I came up here to see that rack. Mostly I wanted one more day on this trail with him."]];

export function cases(c){
  if(c===ohio)return farmCases;
  return ranges[c].map((line,i)=>{
    const [animal,name,lead,event,after]=line.split("|");
    const sign=c===6?["shed",undefined,"echo","mud","tines"][i]:animal==="Wildebeest"?"strap":animal==="Warthog"?"clay":animal==="Cheetah"?"collar":animal==="Lion"?"bell":animal==="Duiker"?"fruit":animal==="Eland"?"salt":undefined;
    return {animal,name,sign,clearLane:c===6&&i===1,channel:animal==="Crocodile",bound:["Gazelle","Impala","Springbok"].includes(animal),guide:c===6?3:2,title:["First sign","Out of sight","A broken trail","The crossing","Last light"][i],
      intro:lead,event,
      tactic:c===6&&i===1?"Confirm the buck through binoculars and wait for the doe to clear the cut.":sign==="strap"?"He’s shed the strap. Check the ink-black hide and wide hooks before you shoot.":sign==="clay"?"Confirm the clay-stained shoulders and the long ivory pair. The grazers are off limits.":animal==="Crocodile"?"Follow him onto the bank. Confirm with binoculars once he is clear of the water.":"Confirm the marked "+animal.toLowerCase()+" through binoculars. Leave other wildlife untouched.",
      after};
  });
}
export const file=(a,c)=>a.story?.[c]??{stage:0,trophies:[]};
export const lastPage=a=>file(a,ohio).trophies.length===4 && file(a,ohio).stage===3;
export const storyCredits=a=>Object.values(a.story??{}).reduce((n,f)=>n+f.trophies.length,0);
export const finalReport=a=>a.harvests.find(r=>r.legend==="white");
export function progress(a,c){
  const f=file(a,c),index=f.trophies.length;
  const complete=index===5 || c===ohio && index===4 && !!finalReport(a);
  return {index,stage:f.stage,complete,entry:complete?null:cases(c)[index]};
}
export function beginCase(a,c){
  if(!order.includes(c))return false;
  const {stage,complete}=progress(a,c);
  if(stage||complete)return false;
  const f=file(a,c);
  (a.story??={})[c]=f;
  f.stage=1;
  return true;
}
export function evidence(a,c,slot,site){
  const p=progress(a,c);
  if(p.stage!==1 || p.index!==slot || p.entry.site!==site)return false;
  file(a,c).stage=2;
  return true;
}
export const hasEvidence=e=>!!(e.camera||e.ledger);
export function objective(e){
  if(e.sign==="echo")return "Glass the answering elk on the left. Then identify the dark bull.";
  if(e.sign==="mud")return "Glass the hoofprints at the edge of the shallows, then find the moose.";
  if(e.sign==="tines")return "Glass Dad’s tagged fragment and the fresh tine. Then find the bull above them.";
  if(e.sign==="shed")return "Find the shed beside the fallen timber with binoculars. Then glass the pale buck.";
  if(e.sign==="collar")return "Find the amber light on the ground with binoculars. Then look for the cat.";
  if(e.sign==="bell")return "Find the dark mane. Keep your binoculars on the lion until he turns.";
  if(e.sign==="fruit")return "Glass the duiker beside the fallen fruit. Stay on him for a moment.";
  if(e.sign==="strap")return "Glass the dark bull. Look for red leather on his horn.";
  if(e.sign==="clay")return "Look for the red shoulders. Hold your binoculars on the boar by the torn earth.";
  if(e.sign==="salt")return "Hold your binoculars on the eland at the white salt spill.";
  if(e.channel)return "Follow the ripples. Hold binoculars on the surfacing crocodile.";
  return e.stalk?"Find the white-tipped tail on the far bank with binoculars.":
    e.site===undefined?"Identify the "+e.animal.toLowerCase()+" through binoculars.":
    ["Watch a feeding deer in the crop field.","Glass a deer at the creek.","Check the deer around the damaged corn.","Watch a deer on the ridge trail."][e.site];
}
export function investigate(a,c,choice){
  const p=progress(a,c);
  if(p.stage!==2||p.complete)return false;
  if(hasEvidence(p.entry)?choice!==p.entry.answer:choice!==undefined)return false;
  file(a,c).stage=3;
  return true;
}
export const identity=(c,i)=>"f31d"+String(c)+String(i)+"5a".repeat(13);
export function champion(spec,c,i){
  const seed=identity(c,i);
  // The matriarch and old bull predate the trails in their stories.
  const months=spec.type==="elephant"?(c===2?38:48)*12:[64,78,82,96,90][i];
  const g=genetics(spec,seed,0,true,{months,month:9,
    sex:c===2&&i===4?"Female":"Male",form:spec.type==="deer"&&i%2===0?"Non-typical":undefined});
  g.coat=["Pale","Natural","Melanistic","Leucistic","Natural"][i];
  return g;
}
// The historical story payout has been stable across archived board formats.
// Migration can verify the exact old entitlement without inventing or paying it.
export function legacyCaseReward(slot){
 return Number.isInteger(slot)&&slot>=0&&slot<5?{reward:[320,440,570,760,1200][slot],xp:[80,100,120,160,220][slot]}:null;
}
// Called only by the dedicated encounter after identification and a hit.
// Keep a compact record, distinct from natural records and the legacy buck.
export function collectCase(a,h,hit,now=Date.now()){
  const {c,slot}=h,p=progress(a,c);
  if(!h.regional||h.survey||!h.confirmed||p.stage!==3||p.index!==slot||
    (c===ohio&&slot===4)||!hit||!a.gear[h.gun]||!Number.isFinite(hit.distance)||hit.distance<0)return;
  if(c!==ohio && hit.genes?.seed!==identity(c,slot))return;
  const r={date:now,gun:h.gun,distance:Math.round(hit.distance),zones:hit.zones,
    ...legacyCaseReward(slot)};
  if(r.gun===marsh)r.shell=hit.impacts?.at(-1)?.shell??h.shell??"slug";
  if(hit.rig){
    if(hit.rig!==p.entry.rig||!validPatch(hit.contact))return;
    Object.assign(r,{rig:hit.rig,contact:hit.contact});
  }
  if(c!==ohio)Object.assign(r,{c,genes:hit.genes,impacts:hit.impacts});
  if(hit.bodyVersion)r.bodyVersion=hit.bodyVersion;
  const f=file(a,c);
  f.trophies.push(r);f.stage=0;
  a.credits+=r.reward;a.xp+=r.xp;
  return r;
}
// Both v1 canids share 7,352 indexed coat triangles.
function validPatch(p){
  return Array.isArray(p)&&p.length===4&&Number.isInteger(p[0])&&p[0]>=0&&p[0]<7352&&
    p.slice(1).every(n=>Number.isFinite(n)&&n>=-.001&&n<=1.001)&&Math.abs(p[1]+p[2]+p[3]-1)<.001;
}
export function validStory(a){
  if(a.story===undefined)return true;
  if(!a.story||typeof a.story!=="object"||Array.isArray(a.story))return false;
  return Object.entries(a.story).every(([key,f])=>{
    const c=Number(key);
    if(!order.includes(c)||key!==String(c)||!Array.isArray(f?.trophies)||
      ![0,1,2,3].includes(f.stage)||f.trophies.length>(c===ohio?4:5)||
      (f.stage && (f.trophies.length===5||c===ohio&&f.trophies.length===4&&finalReport(a))))return false;
    return f.trophies.every((r,i)=>r && [r.gun,r.date,r.reward,r.xp,r.distance].every(n=>Number.isSafeInteger(n)&&n>=0)
      && (r.rig===undefined?r.contact===undefined:c===ohio&&!!farmCases[i].rig&&[farmCases[i].rig,farmCases[i].legacyRig].includes(r.rig)&&validPatch(r.contact))
      && (r.gun===marsh?validShell(r.shell):r.shell===undefined)
      && a.gear[r.gun] && Array.isArray(r.zones)&&r.zones.length>0&&r.zones.every(z=>["Head","Body","Heart","Lungs","Abdomen","Neck","Horns"].includes(z))
      && (c===ohio ? !r.genes : r.c===c&&validGenes(r.genes)&&r.genes.seed===identity(c,i)));
  });
}
export function briefing(a,c){
  const {entry,stage}=progress(a,c);
  if(!entry)return "All five trophies collected.";
  return ["Meet your guide",c===ohio?"Glass a deer · "+locations[entry.site]:"Observe local wildlife","Review the evidence","Dedicated hunt"][stage];
}
