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
  {name:"Copper King",animal:"Eastern wild turkey",art:"king",site:0,guide:0,weight:26,age:5,detail:"Two beards · 11.5 and 7.2 in",
   title:"The broken lullaby",intro:"My wife Ruth kept the first field book. She marked every spring by the sound off that fence. See if the deer are still feeding out there.",
   event:"There! Hear that double gobble? Ruth drew that bird with two beards. Nobody believed her. Something white just crossed the ditch behind him.",
   clue:"He answers once, then shuts up. Last fellow kept yelping till the whole wood emptied. What do you try?",
   options:["Call once and wait","Keep him answering"],answer:0,
   tactic:"Call once. Wait for the fan, then hold the binoculars steady on the copper breast. A second call spooks him.",
   after:"Two beards. Well, Ruth, you won that bet. Put his picture on the cover."},
  {name:"Scragg",animal:"Coyote",art:"scragg",site:3,guide:1,weight:41,age:6,detail:"Split guard hairs · left shoulder scar",
   title:"The missing lamb",intro:"Earl blames the dogs. The trail camera says otherwise. Glass the crossing at the south ridge. Watch which way the deer look.",
   event:"All those ears just swung east. I pulled a tuft of gray fur off the wire. The same scarred dog has walked past that camera three nights running.",
   clue:"One frame shows a pale cut on the shoulder. The next shows two healthy coyotes. Which mark separates the raider from the pair?",
   options:["Any gray coat","A break in the shoulder fur"],answer:1,
   tactic:"Use the distress call. Glass the scar before the wind turns. He gives you one short window.",
   after:"I found the gap he used. Earl can blame the dog all he wants. A new latch costs six bucks."},
  {name:"Silver Streak",animal:"Silver-phase red fox",art:"streak",site:1,guide:1,weight:16,age:4,detail:"Silver guard hairs · white brush tip",
   title:"A second shadow",intro:"Two sets of tracks on the creek bank. One heavy, one light. Earl thinks his white buck has a calf. Please don’t tell him I laughed.",
   event:"That silver reflection under the roots came back after the deer left. I can see a white tip on the brush. The big tracks keep going upstream.",
   clue:"We can only get one clean look. Where do you put the blind?",
   options:["Over the heavy hoofprints","By the small prints under the roots"],answer:1,
   tactic:"No call. Glass the silver coat without breaking focus for two seconds. Watch the creek bank.",
   after:"The silver’s in the tips of the hairs. Turn the pelt and it goes black as creek mud. Those deep prints still bother me."},
  {name:"The Plow",animal:"Feral hog",art:"plow",site:2,guide:0,weight:638,age:9,detail:"Left tusk · 9.8 in · notched ear",
   title:"Lot number nine",intro:"A flood took my boar pen seven years ago. My prize breeder went down the creek with half the damn fence. Check what’s left of the corn.",
   event:"Hell. That’s my ear notch on the camera. Lot nine. I taught him to come to a feed bucket and now he takes an acre of corn a night.",
   clue:"The old iron bucket still hangs on the post. What would bring him clear of the timber?",
   options:["Shake the bucket","Try a hen call"],answer:0,
   tactic:"Rattle the feed bucket, then check the ear with binoculars. Wait for the broadside signal before firing.",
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
 ["Gazelle|High Step|The short grass ripples against the wind.",
 "Warthog|Red Earth|There’s fresh clay rubbed high up the termite mound.",
 "Wildebeest|Dust Bell|An old bull has started sleeping outside the herd.",
 "Zebra|Ink River|A stripe like a fork of lightning runs down the bank.",
 "Lion|The Night Watch|Nobody has heard the camp bell since the pride moved in."],
 ["Impala|The Acrobat|A single set of tracks clears the wash in one leap.",
 "Kudu|Corkscrew|There’s bark twisted clean off the thorn tree.",
 "Eland|The Passenger|He walks beside the trucks all the way to the pass.",
 "Leopard|Sundown|The old lookout lost its dog last night.",
 "Buffalo|The Tollkeeper|A solitary bull has shut the only road out."],
 ["Lechwe|Floodmark|Only one island stayed dry in the rains.",
 "Waterbuck|The Ferryman|A buck swims the channel each evening.",
 "Crocodile|Dead Water|The herons won’t land on that bank anymore.",
 "Hippo|Drumline|A bull has split the hull of the last ferry.",
 "Elephant|The Delta Queen|The broken reed beds lead to an old matriarch."],
 ["Oryx|Long Shadow|A pair of grooves runs along the salt pan.",
 "Springbok|The Dancer|The herd jumps the same fence at noon.",
 "Ostrich|Dust Storm|I found a black feather in the engine grille.",
 "Cheetah|The Streak|The radio collar stopped moving at the waterhole.",
 "Rhino|Flint|Someone ploughed a trail straight through the thorn."],
 ["Duiker|The Whisper|Follow the fallen fruit where the birds go quiet.",
 "Bongo|Ember|The red dirt is still damp on the salt lick.",
 "Okapi|The Cartographer|One animal knows every lost logging track.",
 "Bushpig|Night Shift|The root cellar was dug out from underneath.",
 "Leopard|Canopy King|Something dragged a whole carcass up the silk cotton tree."],
 ["Sitatunga|Swamp Walker|A trail runs right into the reed wall.",
 "Bushpig|Red Lantern|Two red eyes in the cassava patch last night.",
 "Bongo|Copper Wire|Spiral marks are cut into the vines.",
 "Buffalo|Hard Rain|The old bridge is missing a rail and a gate.",
 "Elephant|Old Cathedral|His path opens a shaft of light in the canopy."],
 ["Whitetail|Thicket Prince|A sapling at the edge of camp has been rubbed raw.",
 "Mule|Switchback|His tracks double back at the bend in the trail.",
 "Elk|Last Echo|One bull answers after the herd falls silent.",
 "Moose|North Fork|There are willow tips broken higher than my head.",
 "Elk|Thunder Crown|My father left a broken tine at this pass. I found its match."]];

export function cases(c){
  if(c===ohio)return farmCases;
  return ranges[c].map((line,i)=>{
    const [animal,name,lead]=line.split("|");
    return {animal,name,guide:c===6?3:2,title:["First sign","Out of sight","A broken trail","The crossing","Last light"][i],
      intro:lead+" Take a look through the binoculars. Leave the rifle down.",
      event:"There’s a second trail beyond the one you surveyed. Locals call its owner "+name+".",
      clue:"Which animal did you identify on the survey?",
      options:[animal,ranges[c][(i+1)%5].split("|")[0]].sort(),answer:Number(animal>ranges[c][(i+1)%5].split("|")[0]),
      tactic:"Confirm the marked "+animal.toLowerCase()+" through binoculars. Leave other wildlife untouched.",
      after:lead+" Now we know why."};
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
  if(c!==ohio)Object.assign(r,{c,genes:hit.genes,impacts:hit.impacts});
  const f=file(a,c);
  f.trophies.push(r);f.stage=0;
  a.credits+=r.reward;a.xp+=r.xp;
  return r;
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
      && a.gear[r.gun] && Array.isArray(r.zones)&&r.zones.length>0&&r.zones.every(z=>["Head","Body","Heart","Lungs","Abdomen","Neck","Horns"].includes(z))
      && (c===ohio ? !r.genes : r.c===c&&validGenes(r.genes)&&r.genes.seed===identity(c,i)));
  });
}
export function briefing(a,c){
  const {entry,stage}=progress(a,c);
  if(!entry)return "All five trophies collected.";
  return ["Meet your guide",c===ohio?"Glass a deer · "+locations[entry.site]:"Observe local wildlife","Review the evidence","Dedicated hunt"][stage];
}
