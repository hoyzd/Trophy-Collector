// Region IDs are saved game indices. Display order and case titles may change
// independently. Append new regions with five cases and a guide.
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
   clue:"He answers once, then shuts up. Last fellow kept yelping till the whole wood emptied. What do you try?",
   options:["Call once and wait","Keep him answering"],answer:0,
   tactic:"Call once. Wait for the fan, then hold the binoculars steady on the copper breast. A second call spooks him.",
   after:"Two beards. Well, Ruth, you won that bet. Put his picture on the cover."},
  {name:"Scragg",animal:"Coyote",art:"scragg",rig:"scragg-1",site:3,guide:1,weight:41,age:6,detail:"Split guard hairs · left shoulder scar",
   title:"The missing lamb",intro:"Earl blames the dogs. The trail camera says otherwise. Glass the crossing at the south ridge. Watch which way the deer look.",
   event:"All those ears just swung east. I pulled a tuft of gray fur off the wire. The same scarred dog has walked past that camera three nights running.",
   clue:"Three coyotes crossed that fence. Find the split scar on the left shoulder.",
   camera:[
     ["05:42","fence0","Dark coat, one front paw raised. The fur across the near shoulder is smooth."],
     ["06:08","fence1","Mottled coat. Two pale lines cut across the near shoulder, one shorter than the other."],
     ["06:31","fence2","Light brown coat. Sunlit legs and an unbroken patch of tan fur above the front leg."]
   ],
   options:["05:42","06:08","06:31"],answer:1,
   tactic:"Use the distress call. Glass the scar before the wind turns. He gives you one short window.",
   after:"I found the gap he used. Earl can blame the dog all he wants. A new latch costs six bucks."},
  {name:"Silver Streak",animal:"Silver-phase red fox",art:"streak",rig:"streak-1",site:1,guide:1,weight:16,age:4,detail:"Silver guard hairs · white brush tip",
   title:"A second shadow",intro:"Two sets of tracks on the creek bank. One heavy, one light. Earl thinks his white buck has a calf. Please don’t tell him I laughed.",
   event:"That silver reflection under the roots came back after the deer left. I can see a white tip on the brush. The big tracks keep going upstream.",
   clue:"We can only get one clean look. Where do you put the blind?",
   options:["Over the heavy hoofprints","By the small prints under the roots"],answer:1,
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
   event:"The camera went white for half a second. Look at the wire below it. Two antler scrapes, wider than my shoulders. He’s heading out to feed.",
   clue:"Ruth wrote one rule on the back cover. The doe steps out first. Which animal do we let pass?",
   options:["The white buck","The doe"],answer:1,
   tactic:"Follow the trail to the crop field. Confirm the albino with binoculars. Protect the doe.",
   after:"I’ll put your picture on Ruth’s last page. I reckon she knew exactly what belonged there."}
];
// Distinct side stories keep the 66 original campaign missions and their
// existing finales playable without introducing new mandatory gates.
const ranges=[
 ["Gazelle|High Step|The short grass ripples against the wind.|A line of little hoofprints stops at a dry gully and starts again six feet beyond it. The little bastard jumped the lot.|Which animal did you identify before the jump?|Gazelle|Warthog|My daughter thought I made up the distance. She’s down there with a tape now.",
 "Warthog|Red Earth|There’s fresh clay rubbed high up the termite mound.|The rain washed the clay off every animal but one. See those two deep cuts beside the wallow?|What made the cuts?|Tusks|Hooves|You could fit my whole hand in the gap between those tusks.",
 "Wildebeest|Dust Bell|An old bull has started sleeping outside the herd.|A red bell strap lies in the solitary bull’s bed. We lost a bell from the lead cow last week.|What ties our wanderer to the missing bell?|Leather in the bedding|The herd’s hoofprints|It’s our strap. No bell, though. Something’s been past the fence since he left.",
 "Zebra|Ink River|A stripe like a fork of lightning runs down the bank.|Look past the herd. The same forked stripe appears twice, once upside down. There’s open water behind that grass.|How many striped animals are at the water’s edge?|One and a reflection|Two walking side by side|A single animal. The tracks on the other bank belong to a cat.",
 "Lion|The Night Watch|Nobody has heard the camp bell since the pride moved in.|I found our brass bell beside a set of round prints. A tuft of mane caught in its buckle kept it from ringing.|What silenced the bell?|A snag of hair|A missing clapper|We hung it over the kitchen door. Woke me twice last night. I was damn glad to hear it."],
 ["Impala|The Acrobat|A single set of tracks clears the wash in one leap.|That cut in the bank is wider than the truck. Both banks have the same chipped hoof mark.|Which trail belongs to our jumper?|The broken hoofprint|The tire rut|I put a post at each print. Even the drivers stop to measure it.",
 "Kudu|Corkscrew|There’s bark twisted clean off the thorn tree.|A twist of bark still hangs above my head. The scratches spiral up the trunk in pairs.|What was rubbing here?|A bull’s horns|A cat’s claws|I’ll take that strip of bark to school tomorrow. The kids will know the shape.",
 "Eland|The Passenger|He walks beside the trucks all the way to the pass.|The trucks carry salt. At each bend, white crystals spill onto the verge and the tracks stop there.|Why does he follow the convoy?|The salt on the verge|The shade of the cab|The drivers finally agreed to cover the loads. Took a damn big antelope to get that done.",
 "Leopard|Sundown|The old lookout lost its dog last night.|The camera below the lookout caught nothing. Above it a branch is sagging under a fresh kill.|Which camera needs moving?|The one at ground level|The one above the branch|The dog turned up three miles down the road. Wouldn’t come back up here. Can’t blame him.",
 "Buffalo|The Tollkeeper|A solitary bull has shut the only road out.|The road is empty again. Only one side of the dust has been kicked up. The prints stop in thick thorn on the right.|Which side is still occupied?|The right shoulder|The left ditch|First bus through in two days. I think every passenger waved."],
 ["Lechwe|Floodmark|Only one island stayed dry in the rains.|The water rose a foot overnight. Every trail ends under water except the one to the island with the termite hill.|Where is there still dry ground?|By the termite hill|Below the flood line|Tomorrow the island will be gone. A week from now you won’t believe there was land here.",
 "Waterbuck|The Ferryman|A buck swims the channel each evening.|The ferry rope is wet on the far side. White hair clings to it where the buck hauled himself out.|Where did he leave the water?|The far landing|Under our boat|The ferryman wants the rope. Says he’ll frame that bit of it over the till.",
 "Crocodile|Dead Water|The herons won’t land on that bank anymore.|Those twin ripples aren’t moving with the current. They stopped under the lowest branch. All the herons lifted at once.|What broke cover first?|The birds|A submerged log|Five minutes. That’s how long it took the first heron to come back.",
 "Hippo|Drumline|A bull has split the hull of the last ferry.|The hull was hit from below. The boatman heard a deep grunt, then a blow that knocked his teeth loose.|What rules out a collision with the pier?|The damage underneath|The missing oar|He’s naming the new boat for the bull. Says it’s cheaper than buying a new set of teeth.",
 "Elephant|The Delta Queen|The broken reed beds lead to an old matriarch.|The big tracks turn back for a calf that got stuck in the reeds. The calf’s on the far bank now, tucked into the herd.|Which trail should we leave alone?|The calves on the far bank|The lone adult’s return trail|The old route will stay open. Three generations learned it from her."],
 ["Oryx|Long Shadow|A pair of grooves runs along the salt pan.|The first prints were filled in by last night’s wind. The pair on the lee side is sharp as a knife.|Which trail is fresher?|The sharp edges|The drifted prints|By sundown the wind will have taken those too.",
 "Springbok|The Dancer|The herd jumps the same fence at noon.|The wire hasn’t bent. A trail of prints disappears before it and lands in a puff of sand well beyond.|How did he cross?|Over the wire|Through a broken strand|The fence man owes me a beer. Told him there wasn’t a hole.",
 "Ostrich|Dust Storm|I found a black feather in the engine grille.|There’s a matching feather on the other side of the road beside two enormous toes stamped in the dust.|Which print goes with the feather?|Two toes|A cloven hoof|I got the engine running. Every fan belt in camp has a nickname now.",
 "Cheetah|The Streak|The radio collar stopped moving at the waterhole.|The transmitter’s in my hand. No blood. The collar has split at the safety seam and the prints run on.|Why did the signal stop moving?|It slipped free|The animal stopped there|You found the runner. I’ll tell the team the release worked.",
 "Rhino|Flint|Someone ploughed a trail straight through the thorn.|Two deep ruts end at a polished stump. White powder coats the bark and a broad three-toed print sits right beside it.|Which mark places the animal here?|The three toes|A narrow wheel rut|You can see that stump from miles away in the last light. I’ll miss the old brute."],
 ["Duiker|The Whisper|Follow the fallen fruit where the birds go quiet.|Fresh fruit is rolling uphill. Something small under the leaves is nudging it against the slope.|Which movement gives it away?|Fruit moving uphill|Leaves falling straight down|The forest floor is loud when you know how to listen.",
 "Bongo|Ember|The red dirt is still damp on the salt lick.|Rain’s wiped the old tracks clean. A new pair of grooves cuts straight through the fresh silt.|When did it visit?|After the rain|Before the storm|The rain starts up again. You got the only record we’ll have of those grooves.",
 "Okapi|Cartographer|One animal knows every lost logging track.|At the fork, one logging track is blocked by a fallen tree. The striped legs in the camera frame are on its far side.|Which route is still passable to wildlife?|The blocked track|Only the truck road|We’ve marked that trail on the survey map. Funny who knows a place best.",
 "Bushpig|Night Shift|The root cellar was dug out from underneath.|Inside the cellar the sacks are intact. Under the sill there’s a muddy snout print and an empty crate of roots.|How did the thief get in?|Dug under the sill|Tore through the sacks|We set the new floor in stone. I hope the bastard appreciated the sweet potatoes.",
 "Leopard|Canopy King|Something dragged a whole carcass up the silk cotton tree.|There’s blood on the top of the fork. A spotted tail just dropped into view above us and vanished again.|Where was the kill taken?|Into the canopy|Down a burrow|We passed under that tree every morning for a month. I keep thinking about that."],
 ["Sitatunga|Swamp Walker|A trail runs right into the reed wall.|The reed tops are still. Down at the waterline two stems spring back and a pair of splayed hoof marks fills with water.|Where did it enter the reeds?|At the split stems|Under the dry tree|Two minutes later the reeds have closed. I’d lose that crossing without your notes.",
 "Bushpig|Red Lantern|Two red eyes in the cassava patch last night.|A trail of chewed cassava ends at the clay bank. The eyes vanish when the lamp swings away and glow again when it returns.|What made the red light?|Reflected lamplight|Fire in the field|The night watchman’s finally willing to walk that row again.",
 "Bongo|Copper Wire|Spiral marks are cut into the vines.|The marks rise in pairs, with bark peeled away to the height of my chest. Copper hair is twisted through the vines.|What caught in the vines?|A pair of spiral horns|A single straight tusk|I took down the old wire. Would be a shame to lose another like him to a fence.",
 "Buffalo|Hard Rain|The old bridge is missing a rail and a gate.|The river never reached the bridge deck. Black hair is wedged in the splintered rail on the approach.|What broke the rail?|A passing animal|Floodwater|The carpenter’s making a wider gate this time.",
 "Elephant|Old Cathedral|His path opens a shaft of light in the canopy.|The canopy stays unbroken on both sides. The gap moves slowly as a great back bends the young trees down.|Why does the shaft of light move?|The trees bend and recover|A new logging road|The forest filled in behind him before we could even pack."],
 ["Whitetail|Thicket Prince|A sapling at the edge of camp has been rubbed raw.|One antler tine left a deep score. Look below it. The bark is still damp and the shavings lie on top of last night’s frost.|When was the rub made?|After the frost|Before the frost|That was my father’s favorite stand. First good buck out of it in ten years.",
 "Mule|Switchback|His tracks double back at the bend in the trail.|The prints cross themselves at the saddle. The sharp downhill track cuts clean through the uphill one.|Which way did he go last?|Down the saddle|Up the saddle|He had half the valley chasing him uphill. Dad would’ve liked that one.",
 "Elk|Last Echo|One bull answers after the herd falls silent.|Count the voices. The second answer starts before the first call ends. There are two bulls in that bowl.|What did we hear?|A second bull|Only an echo|One voice left in the bowl. You can hear him carry all the way to camp.",
 "Moose|North Fork|There are willow tips broken higher than my head.|The pond is still, but water’s dripping off those broken willows. The tracks lead out of the shallows.|Where was he just feeding?|In the shallows|On the dry ridge|I hung a willow tip above Dad’s old map. There’s one trail left.",
 "Elk|Thunder Crown|My father left a broken tine at this pass. I found its match.|The broken tine and the piece I found fit together like torn paper. The date on Dad’s tag is six years ago today.|What proves we found the same antler?|The matching fracture|The color of the tips|I thought I came up here to see that rack. Mostly I wanted one more day on this trail with him."]];

export function cases(c){
  if(c===ohio)return farmCases;
  return ranges[c].map((line,i)=>{
    const [animal,name,lead,event,clue,correct,other,after]=line.split("|");
    const options=[correct,other].sort();
    return {animal,name,guide:c===6?3:2,title:["First sign","Out of sight","A broken trail","The crossing","Last light"][i],
      intro:lead+" Take a look through the binoculars. Leave the rifle down.",
      event,clue,options,answer:options.indexOf(correct),
      tactic:"Confirm the marked "+animal.toLowerCase()+" through binoculars. Leave other wildlife untouched.",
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
export function investigate(a,c,choice){
  const p=progress(a,c);
  if(p.stage!==2||p.entry.answer!==choice)return false;
  file(a,c).stage=3;
  return true;
}
export const identity=(c,i)=>"f31d"+String(c)+String(i)+"5a".repeat(13);
export function champion(spec,c,i){
  const seed=identity(c,i);
  const g=genetics(spec,seed,0,true,{months:[64,78,82,96,90][i],month:9,
    sex:c===2&&i===4?"Female":"Male",form:spec.type==="deer"&&i%2===0?"Non-typical":undefined});
  g.coat=["Pale","Natural","Melanistic","Leucistic","Natural"][i];
  return g;
}
// Called only by the dedicated encounter after identification and a hit.
// Keep a compact record, distinct from natural records and the legacy buck.
export function collectCase(a,h,hit,now=Date.now()){
  const {c,slot}=h,p=progress(a,c);
  if(!h.regional||h.survey||!h.confirmed||p.stage!==3||p.index!==slot||
    (c===ohio&&slot===4)||!hit||!a.gear[h.gun]||!Number.isFinite(hit.distance)||hit.distance<0)return;
  if(c!==ohio && hit.genes?.seed!==identity(c,slot))return;
  const r={date:now,gun:h.gun,distance:Math.round(hit.distance),zones:hit.zones,
    reward:[320,440,570,760,1200][slot],xp:[80,100,120,160,220][slot]};
  if(hit.rig){
    if(hit.rig!==p.entry.rig||!validPatch(hit.contact))return;
    Object.assign(r,{rig:hit.rig,contact:hit.contact});
  }
  if(c!==ohio)Object.assign(r,{c,genes:hit.genes,impacts:hit.impacts});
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
      && (r.rig===undefined?r.contact===undefined:c===ohio&&!!farmCases[i].rig&&r.rig===farmCases[i].rig&&validPatch(r.contact))
      && a.gear[r.gun] && Array.isArray(r.zones)&&r.zones.length>0&&r.zones.every(z=>["Head","Body","Heart","Lungs","Abdomen","Neck","Horns"].includes(z))
      && (c===ohio ? !r.genes : r.c===c&&validGenes(r.genes)&&r.genes.seed===identity(c,i)));
  });
}
export function briefing(a,c){
  const {entry,stage}=progress(a,c);
  if(!entry)return "All five trophies collected.";
  return ["Meet your guide",c===ohio?"Glass a deer · "+locations[entry.site]:"Observe local wildlife","Review the evidence","Dedicated hunt"][stage];
}
