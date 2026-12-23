import {alligatorGrowth,alligatorBodyMeasures,alligatorBodyScore,alligatorScoreCutoffs} from "./v4AlligatorReview.js";
import {muskoxReviewScore,muskoxScoreCutoffs} from "./v4MuskoxReview.js";
import {caribouAntlerStage,caribouReviewScore,caribouSourceCutoffs} from "./v4CaribouReview.js";
import {mountainGoatReviewScore} from "./v4MountainGoatReviewHorn.js";
import {bighornReviewScore} from "./v4BighornReviewHorn.js";
import {candidateYouth} from "./v4ExpansionMammalShape.js";
import {mammalLegacyLimits,mammalRevisionLimits} from "./v4ExpansionMammalRarity.js";
import {mammalBodyScore} from "./v4ExpansionMammalScore.js";
import {expansionSpeciesReviewTraits} from "./v4ExpansionSpeciesReview.js";
import {expansionMammalTraits} from "./v4ExpansionMammals.js";
import {exactAgeLabel} from "./v4FieldHandling.js";
import {develop,formation,measure} from "./trophy.js";
import {pronghornSheathStage} from "./v4ExpansionPronghorn.js";
import {inheritedAxes,wildlifeRevision,validVariationDNA,variationIntent,wildlifeFamily} from "./v4WildlifeFoundation.js";
import {randomStream,genome,decode,pigment,validDNA} from "./dna.js";
export {randomStream};
// Species reference mass (kg), mature age range and trophy length (cm).
export const traits = {
  Whitetail:[90,12,54], Mule:[120,13,62], Elk:[330,18,125], Moose:[560,20,80],
  Impala:[60,10,58], Gazelle:[26,11,32], Zebra:[320,23], Wildebeest:[235,17,60],
  Lion:[190,14], Kudu:[240,13,117], Eland:[650,17,65], Warthog:[95,12,28],
  Giraffe:[1150,23,18], Buffalo:[700,19,78], Leopard:[65,15], Waterbuck:[235,14,69],
  Lechwe:[105,13,70], Hippo:[1600,39,42], Crocodile:[420,55], Elephant:[5100,60,165],
  Oryx:[210,17,94], Springbok:[40,10,37], Ostrich:[110,30], Cheetah:[52,12],
  Rhino:[2100,40,60], Bongo:[270,16,76], Okapi:[240,22], Duiker:[19,11,11],
  Bushpig:[85,15,17], Sitatunga:[90,14,68],
  ...expansionMammalTraits,
  ...expansionSpeciesReviewTraits,
};
export const rarities = ["Common","Uncommon","Rare","Epic","Legendary"];
// Persisted genes and scores stay unchanged. Classify the actual species' score,
// never compare Ohio gross inches with the other species' game index.
export const trophyRarities=Object.freeze(["Common","Uncommon","Rare","Super Rare","Legendary","Mythical","Once in a Lifetime","Unicorn"]);
export const trophyThresholds=Object.freeze([250,300,350]);
// Provisional game-index thresholds [Mythical, Once in a Lifetime, Unicorn].
// Male and female rows use independent score distributions. Female cervids
// are intentionally ineligible for Legendary and above. See dev/rarity-survey.mjs.
const scoreLimits={
  Impala:[[173,179,184],[107,115,117]],
  Gazelle:[[180,187,192],[129,134,137]],
  Zebra:[[136,145,148],[108,115,117]],
  Wildebeest:[[198,208,213],[141,148,151]],
  Lion:[[173,186,190],[108,115,118]],
  Kudu:[[173,179,183],[108,115,117]],
  Eland:[[196,204,210],[140,146,149]],
  Warthog:[[215,224,230],[154,160,164]],
  Giraffe:[[298,314,320],[213,224,228]],
  Buffalo:[[246,259,264],[173,182,186]],
  Leopard:[[136,145,148],[107,115,117]],
  Waterbuck:[[176,183,187],[108,115,117]],
  Lechwe:[[174,180,186],[107,115,117]],
  Hippo:[[257,268,275],[182,190,195]],
  Crocodile:[[136,145,148],[108,115,117]],
  Elephant:[[186,193,198],[133,138,142]],
  Oryx:[[150,155,158],[108,111,114]],
  Springbok:[[189,197,202],[135,140,144]],
  Ostrich:[[136,145,148],[108,115,117]],
  Cheetah:[[136,144,148],[108,115,117]],
  Rhino:[[212,223,230],[150,157,162]],
  Bongo:[[186,193,198],[132,137,141]],
  Okapi:[[136,145,148],[108,115,117]],
  Duiker:[[228,239,245],[163,171,175]],
  Bushpig:[[222,231,237],[159,165,170]],
  Sitatunga:[[177,183,188],[107,115,117]],
  Whitetail:[[179,201,215],null],
  Mule:[[267,339,353],null],
  Elk:[[254,295,306],null],
  Moose:[[223,251,268],null],
};
for(const pair of Object.values(scoreLimits)){for(const row of pair)if(row)Object.freeze(row);Object.freeze(pair)}
Object.freeze(scoreLimits);
// Revision-2 axes are independent of preparation; these scores were calibrated on mature animals with varied nutrition.
const revisionLimits={
 "Impala": [
  [
   148,
   159,
   163
  ],
  [
   100,
   108,
   112
  ]
 ],
 "Gazelle": [
  [
   154,
   166,
   170
  ],
  [
   111,
   119,
   122
  ]
 ],
 "Zebra": [
  [
   126,
   137,
   142
  ],
  [
   100,
   108,
   113
  ]
 ],
 "Wildebeest": [
  [
   167,
   183,
   186
  ],
  [
   119,
   130,
   132
  ]
 ],
 "Lion": [
  [
   153,
   169,
   178
  ],
  [
   100,
   108,
   112
  ]
 ],
 "Kudu": [
  [
   148,
   159,
   163
  ],
  [
   100,
   108,
   113
  ]
 ],
 "Eland": [
  [
   166,
   180,
   184
  ],
  [
   119,
   129,
   131
  ]
 ],
 "Warthog": [
  [
   182,
   197,
   202
  ],
  [
   131,
   141,
   144
  ]
 ],
 "Giraffe": [
  [
   247,
   271,
   277
  ],
  [
   178,
   194,
   198
  ]
 ],
 "Buffalo": [
  [
   204,
   225,
   230
  ],
  [
   145,
   159,
   162
  ]
 ],
 "Leopard": [
  [
   126,
   137,
   142
  ],
  [
   100,
   108,
   113
  ]
 ],
 "Waterbuck": [
  [
   150,
   162,
   166
  ],
  [
   100,
   108,
   112
  ]
 ],
 "Lechwe": [
  [
   149,
   160,
   164
  ],
  [
   100,
   108,
   113
  ]
 ],
 "Hippo": [
  [
   215,
   234,
   240
  ],
  [
   154,
   167,
   170
  ]
 ],
 "Crocodile": [
  [
   126,
   137,
   142
  ],
  [
   100,
   108,
   112
  ]
 ],
 "Elephant": [
  [
   158,
   170,
   174
  ],
  [
   114,
   123,
   125
  ]
 ],
 "Oryx": [
  [
   129,
   138,
   140
  ],
  [
   93,
   100,
   101
  ]
 ],
 "Springbok": [
  [
   161,
   174,
   179
  ],
  [
   116,
   124,
   127
  ]
 ],
 "Ostrich": [
  [
   126,
   137,
   142
  ],
  [
   100,
   108,
   112
  ]
 ],
 "Cheetah": [
  [
   126,
   137,
   142
  ],
  [
   100,
   109,
   112
  ]
 ],
 "Rhino": [
  [
   176,
   194,
   199
  ],
  [
   125,
   137,
   140
  ]
 ],
 "Bongo": [
  [
   158,
   170,
   175
  ],
  [
   113,
   122,
   125
  ]
 ],
 "Okapi": [
  [
   126,
   137,
   142
  ],
  [
   100,
   108,
   113
  ]
 ],
 "Duiker": [
  [
   191,
   209,
   212
  ],
  [
   138,
   150,
   152
  ]
 ],
 "Bushpig": [
  [
   187,
   203,
   208
  ],
  [
   135,
   146,
   149
  ]
 ],
 "Sitatunga": [
  [
   151,
   163,
   167
  ],
  [
   100,
   108,
   112
  ]
 ],
 "Whitetail": [
  [
   155,
   177,
   194
  ],
  null
 ],
 "Mule": [
  [
   233,
   272,
   297
  ],
  null
 ],
 "Elk": [
  [
   218,
   246,
   257
  ],
  null
 ],
 "Moose": [
  [
   190,
   216,
   227
  ],
  null
 ]
};
for(const pair of Object.values(revisionLimits)){for(const row of pair)if(row)Object.freeze(row);Object.freeze(pair)}
Object.freeze(revisionLimits);
const cervids=new Set(["Whitetail","Mule","Elk","Moose","Caribou"]);
export function trophyScoreCutoffs(spec,g){
 const name=spec?.name;
 if(!g||!["Male","Female"].includes(g.sex))return null;
 if(name==="American alligator"&&g.alligatorBodyRevision===1)return alligatorScoreCutoffs[g.generatorVersion===wildlifeRevision||g.mutationVersion===1?"revision":"legacy"][g.sex==="Female"?1:0];
 if(name==="Musk ox"&&g.muskoxHornRevision===1)return g.sex==="Female"?null:muskoxScoreCutoffs[g.generatorVersion===wildlifeRevision||g.mutationVersion===1?"revision":"legacy"];
 if(name==="Caribou"&&g.caribouAntlerRevision===2)return g.sex==="Female"?null:caribouSourceCutoffs[g.generatorVersion===wildlifeRevision||g.mutationVersion===1?"revision":"legacy"];
 const limits=g.generatorVersion===wildlifeRevision||g.mutationVersion===1?mammalRevisionLimits:mammalLegacyLimits;
 const mammal=Object.hasOwn(limits,name)?limits[name]:null;
 if(mammal&&!g.farmRack)return mammal[g.sex==="Female"?1:0];
 if(!Object.hasOwn(scoreLimits,name))return null;
 if(g.farmRack)return name==="Whitetail"&&g.sex==="Male"&&g.feature==="Antler"&&g.metrics?trophyThresholds:null;
 return (g.generatorVersion===wildlifeRevision||g.mutationVersion===1?revisionLimits:scoreLimits)[name][g.sex==="Female"?1:0];
}
export function trophyTier(entry){
 const g=entry?.g;
 if(!g||!Number.isInteger(g.tier)||g.tier<0||g.tier>4)return -1;
 const name=entry.spec?.name;
 if(g.sex==="Female"&&(cervids.has(name)||name==="Pronghorn"||name==="Musk ox"||g.farmRack))return Math.min(3,g.tier);
 if(entry.boss||entry.r?.legend||entry.r?.side||entry.mode==="Field trial"||!Number.isFinite(g.score))return g.tier;
 // Legacy records without known sex or maturity retain their historical tier;
 // old Ohio records with a measured crown still use their existing inch rules.
 if(g.farmRack&&name==="Whitetail"&&g.feature==="Antler"&&g.metrics&&g.sex!=="Female"){
  return g.score>=350?7:g.score>=300?6:g.score>=250?5:g.tier;
 }
 if(g.version!==2||!Number.isFinite(g.maturity)||g.maturity<.95)return g.tier;
 if(name==="Pronghorn"&&g.stage!=="Hard sheath")return g.tier;
 if(name==="Caribou"&&g.stage!=="Hard")return Math.min(3,g.tier);
 const cut=trophyScoreCutoffs(entry.spec,g);
 if(!cut||g.farmRack)return g.tier;
 return g.score>=cut[2]?7:g.score>=cut[1]?6:g.score>=cut[0]?5:g.tier;
}
export const trophyRarity=entry=>trophyRarities[trophyTier(entry)];
export function trophyBonus(entry){
 const tier=trophyTier(entry);
 return tier===7?{credits:5,xp:3}:tier===6?{credits:2.5,xp:2}:tier===5?{credits:1.6,xp:1.35}:{credits:1,xp:1};
}
export const balance = { legendary: .0005, cap: .10, epic: .0095, rare: .07, uncommon: .22,
  premiums: [1,1.12,1.45,2,3], coatPremium: 1.45 };
export function seedId() {
  return Array.from(crypto.getRandomValues(new Uint32Array(4)), v=>v.toString(16).padStart(8,"0")).join("");
}
export function tierAt(roll, prep=0) {
  const b = balance, effort = Math.min(1, Math.max(0,prep));
  const chance = b.legendary + (b.cap-b.legendary)*effort**3;
  let edge = chance;
  if (roll < edge) return 4;
  if (roll < (edge += b.epic)) return 3;
  if (roll < (edge += b.rare)) return 2;
  return roll < edge+b.uncommon ? 1 : 0;
}
// Age in months. January is month 0. Prime age varies within a species.
export function genetics(spec, seed=seedId(), prep=0, boss=false, life={}) {
  const [mass,years,length]=traits[spec.name];
  const dna=life.dna??genome(seed),d=decode(dna);
  const r=randomStream(seed+"/body");
  const prime=spec.name==="Snowshoe hare"?.80+.28*d.prime:spec.name==="American alligator"?((life.sex==="Female"?16:14)+4*d.prime):years*(.32+.16*d.prime);
  const age=life.months===undefined?Math.round(prime*(.84+r()*.72)*12)/12:life.months/12;
  const maturity=Math.min(1,age/prime),vigor=1-.32*Math.max(0,(age/years-.72)/.28);
  const sex=life.sex||"Male", female=sex==="Female";
  const health=life.health??1, nutrition=life.nutrition??.98;
  const condition=.57+.23*health+.20*nutrition;
  // The sum of two independent alleles has a triangular distribution.
  const roll=d.potential>.5?2*(1-d.potential)**2:1-2*d.potential**2;
  const potential=boss?4:tierAt(roll,prep);
  const quality=(potential+.48*d.build+.52*d.beam)/5;
  // Revision 2 is explicit on new residents only. Preserve tier/effort compatibility
  // during this population trial; use separate continuous physical axes.
  const axes=life.generatorVersion===wildlifeRevision?inheritedAxes(dna):null;
  const bodyQuality=axes?.body??quality,crownQuality=axes?.crown??quality;
  const tier=boss?4:Math.min(potential,Math.floor(5*maturity*vigor*condition));
  const variation=!boss&&axes&&life.mutationVersion===1&&validVariationDNA(life.variationDNA)?life.variationDNA:null;
  const intents=variation?variationIntent(variation,wildlifeFamily(spec,traits[spec.name],sex)):[];
  const frameBoost=intents.includes("Exceptional body frame")?1.08:1;
  const size=(life.size||1)*frameBoost*(.856+.164*d.build+bodyQuality*.27)*(spec.name==="American alligator"?alligatorGrowth(age,prime):(.46+.54*Math.min(1,Math.sqrt(maturity*1.6))))*(female?(spec.name==="Snowshoe hare"?1.04:spec.name==="Caribou"?.84:spec.name==="Musk ox"?.875:spec.name==="American alligator"?.79:.89):1);
  const g={unit:(spec.physicalModel===true?(spec.name==="Musk ox"?1.10:spec.name==="American alligator"?1.10:1):spec.size)*size*(boss?1.19:1),version:2,seed,dna,sex,tier,potential,coat:pigment(spec,d),size,age:Math.floor(age*10)/10,
    maturity,vigor,health,nutrition,month:life.month??9,year:(life.year??0)-((life.month??9)<3?1:0),
    kg:Math.max(1,Math.round(mass*size**3*(.84+.32*d.chest)*condition*vigor)),
    frame:.89+.22*d.frame,chest:(.88+.24*d.chest)*condition*vigor,shade:Math.round(d.tone*4)};
  if(spec.name==="Pronghorn")g.year=life.year??0;
  if(spec.name==="American alligator")g.kg=Math.max(.05,Math.round(mass*size**3*(.84+.32*d.chest)*condition*vigor*100)/100);
  if(spec.name==="Musk ox"&&g.age<1)g.kg=Math.max(8,Math.round(g.kg*(.35+.65*g.age)));
  if(spec.name==="Caribou")g.year=(life.year??0)-(g.month<(female?6:3)?1:0);
  if(spec.name==="Marmot"||spec.name==="Snowshoe hare"){
    // This small adult weighs only a few kg; preserve real individual
    // body differences instead of collapsing all juveniles to 1kg.
    g.kg=Math.max(spec.name==="Snowshoe hare"?.1:.2,Math.round(mass*size**3*(.84+.32*d.chest)*condition*vigor*10)/10);
  }
  if(axes&&!boss)g.generatorVersion=wildlifeRevision;
  if(variation){g.mutationVersion=1;g.variationDNA=variation;g.frame*=frameBoost===1?1:1.04;}
  if(spec.physicalModel===true){
    const youth=candidateYouth(g);g.frame*=1-.10*youth;g.chest*=1+.08*youth;
  }
  if(spec.name==="American alligator"){g.alligatorBodyRevision=1;Object.assign(g,alligatorBodyMeasures(g));}
  g.score=mammalBodyScore(spec,g)??Math.round(85*Math.cbrt(g.kg/mass)**2);
  if(spec.type==="mane"&&!female){
    g.mane=(.7+bodyQuality*.63+.15*r())*maturity;
    g.maneColor=boss?"#231714":["#321d15","#5b341a","#945529","#b07938"][Math.floor(r()*4)];
    g.score=Math.round(g.score*(.61+.49*g.mane));
  }
  if(life.form)g.forced=life.form;
  if(spec.name==="Whitetail" && life.rack!==2)g.rack=3;
  if(life.farmRack && g.rack===3 && !boss)g.farmRack=life.farmRack===2?2:1;
  if((spec.type==="hippo"||spec.type==="elephant") && life.rack!==2)g.dentition=2;
  // Candidate-only inherited upper tail; never enlarge legacy or named boss racks.
  // A moderate shoulder favors strong genes, and the extreme tail remains rare.
  const crownBoost=axes&&!boss&&spec.name==="Whitetail"&&g.farmRack===2
    ?1+.19*Math.max(0,(d.potential-.58)/.42)**1.4+.45*Math.max(0,(d.potential-.91)/.09)**2:1;
  develop(spec,g,d,length*crownBoost || length,crownQuality,condition);
  if(crownBoost!==1&&g.scale!==undefined)g.scale=g.length/length;
  return g;
}
export function value(base,g) {
  return base * g.size * (.75+g.score/350) * balance.premiums[g.tier] *
    (g.coat==="Natural" ? 1 : balance.coatPremium);
}
// Keep the saved metric values and the scoring geometry at full precision.
export function displayMeasure(value,unit) {
  if(unit===" kg")return (value/0.45359237).toFixed(1)+" lbs";
  if(unit===" cm")return (value/2.54).toFixed(1)+" in";
  return value+unit;
}
// Earlier field notes contain the binocular readout as a saved string.
export function displaySighting(text) {
  return text.replace(/(\d+(?:\.\d+)?)( (?:kg|cm))\b/g,(_,n,unit)=>displayMeasure(Number(n),unit));
}
export function describe(g,entry={g}) {
  return [g.sex,g.stage,g.form && g.feature==="Antler" && g.form,trophyRarity(entry),g.coat,g.score+(g.farmRack?" in":" pts"),g.age+" yr",displayMeasure(g.kg," kg"),
    g.length && g.feature+" "+displayMeasure(g.length," cm"),g.alligatorBodyRevision===1&&"Length "+displayMeasure(g.bodyLengthCm," cm"),g.alligatorBodyRevision===1&&"Girth "+displayMeasure(g.bodyGirthCm," cm"),g.mane && "Mane "+Math.round(g.mane*100)+"%"].filter(Boolean).join(" · ");
}
export function inspect(spec,g,base,advanced,ageMonths) {
  const exactAge=exactAgeLabel(g.age,ageMonths);
  if(g.farmRack){
    const points=g.metrics?.points;
    return [spec.name,g.sex,exactAge,g.age<1?"Fawn":g.maturity<.7?"Young":g.vigor<.92?"Old":"Adult",
      g.coat!=="Natural"&&g.coat,g.stage,advanced&&points&&(points===2?"Spikes":points>=14?"Many points":points>=8?"Branched":"Few points"),
      advanced&&g.form==="Non-typical"&&points>2&&"Irregular"].filter(Boolean).join(" · ");
  }
  const lines = [spec.name,g.sex,exactAge,g.stage,g.size<1?"Small":g.size<1.12?"Mature":"Large",
    g.score<90?"Standard":g.score<140?"Fine":"Exceptional"];
  if (advanced) lines.push(trophyRarity({spec,g}),
    "~"+displayMeasure(g.alligatorBodyRevision===1&&g.kg<5?Math.max(.05,Math.round(g.kg*10)/10):Math.round(g.kg/5)*5," kg"),g.length && "~"+displayMeasure(Math.round(g.length/5)*5," cm"),
    g.alligatorBodyRevision===1&&"Length ~"+displayMeasure(Math.round(g.bodyLengthCm/5)*5," cm"),g.alligatorBodyRevision===1&&"Girth ~"+displayMeasure(Math.round(g.bodyGirthCm/5)*5," cm"),
    "~"+Math.round(g.score/10)*10+" pts","~"+Math.round(value(base,g)/10)*10+" CR");
  return lines.filter(Boolean).join(" · ");
}
const nonnegative=n=>Number.isFinite(n)&&n>=0;
const features=["Horn","Tusk","Ossicone","Antler"];
export function validGenes(g) {
  if(!g || typeof g.seed!=="string" || !/^[a-f0-9]{32}$/.test(g.seed) ||
    !Number.isInteger(g.tier) || !rarities[g.tier] ||
    !["Natural","Pale","Albino","Leucistic","Melanistic","Piebald"].includes(g.coat) ||
    ![g.score,g.age,g.kg,g.size,g.shade].every(nonnegative)||g.size<=0||g.size>5||
    (g.mane!==undefined&&!nonnegative(g.mane))||
    (g.length!==undefined&&(!nonnegative(g.length)||!features.includes(g.feature))))return false;
  if(g.generatorVersion!==undefined&&(g.version!==2||g.generatorVersion!==wildlifeRevision))return false;
  if((g.mutationVersion!==undefined||g.variationDNA!==undefined)&&(g.version!==2||g.mutationVersion!==1||!validVariationDNA(g.variationDNA)))return false;
  if(g.version===undefined)return g.stage===undefined&&g.sex===undefined&&g.form===undefined&&g.metrics===undefined;
  if(g.farmRack!==undefined && (![1,2].includes(g.farmRack) || g.rack!==3 ||
    (g.metrics && ![g.inside,g.circumferences].every(nonnegative))))return false;
  if(g.version!==2||(g.dentition!==undefined&&g.dentition!==2)||(g.rack!==undefined && g.rack!==3)||!validDNA(g.dna)||!["Male","Female"].includes(g.sex)||
    ![g.frame,g.chest,g.unit].every(n=>nonnegative(n)&&n>0&&n<=6)||
    ![g.health,g.maturity,g.nutrition,g.vigor].every(n=>nonnegative(n)&&n<=1)||
    !Number.isSafeInteger(g.year)||!Number.isInteger(g.month)||g.month<0||g.month>11||
    !Number.isInteger(g.potential)||!rarities[g.potential])return false;
  if(g.alligatorBodyRevision!==undefined){
    if(g.alligatorBodyRevision!==1||g.feature!==undefined||g.length!==undefined||g.metrics!==undefined||g.caribouAntlerRevision!==undefined||g.muskoxHornRevision!==undefined||g.mountainGoatHornRevision!==undefined||g.bighornHornRevision!==undefined||g.sheathRevision!==undefined)return false;
    const m=alligatorBodyMeasures(g);return g.bodyLengthCm===m.bodyLengthCm&&g.bodyGirthCm===m.bodyGirthCm&&g.score===alligatorBodyScore(g);
  }
  if(g.caribouAntlerRevision!==undefined){
    const stage=caribouAntlerStage(g.month,g.sex,g.age);
    if(![1,2].includes(g.caribouAntlerRevision)||g.muskoxHornRevision!==undefined||g.bighornHornRevision!==undefined||g.mountainGoatHornRevision!==undefined||g.sheathRevision!==undefined||
       !stage||g.stage!==stage.stage||g.feature!=="Antler"||!["Typical","Non-typical"].includes(g.form)||
       ![g.development,g.girth,g.curve,g.symmetry,g.branching].every(nonnegative)||g.development>(g.sex==="Female"?70:150)||g.girth>1.6||g.curve>1.3||g.symmetry>1||g.branching>1)return false;
    if(!g.development)return stage.growth===0&&g.metrics===undefined&&g.length===undefined;
    if(!stage.growth||!validMetrics(g.metrics)||g.metrics.length!==g.length)return false;
    const m=measure(formation({name:"Caribou"},g));return g.score===caribouReviewScore(m,g.sex)&&Object.keys(m).every(k=>k==="segments"?JSON.stringify(m[k])===JSON.stringify(g.metrics[k]):m[k]===g.metrics[k]);
  }
  if(g.muskoxHornRevision!==undefined){
    if(g.muskoxHornRevision!==1||g.caribouAntlerRevision!==undefined||g.bighornHornRevision!==undefined||g.mountainGoatHornRevision!==undefined||g.sheathRevision!==undefined||g.feature!=="Horn"||g.stage!=="Permanent"||g.form!=="Permanent"||g.branching!==0||
       ![g.development,g.girth,g.curve,g.symmetry].every(nonnegative)||g.development>(g.sex==="Female"?60:100)||g.girth>1.6||g.curve>1.3||g.symmetry>1)return false;
    if(!g.development)return g.age<.40&&g.metrics===undefined&&g.length===undefined;
    if(!validMetrics(g.metrics)||g.metrics.length!==g.length)return false;
    const m=measure(formation({name:"Musk ox"},g));return g.score===muskoxReviewScore(m)&&Object.keys(m).every(k=>k==="segments"?JSON.stringify(m[k])===JSON.stringify(g.metrics[k]):m[k]===g.metrics[k]);
  }
  if(g.mountainGoatHornRevision!==undefined){
    if(g.mountainGoatHornRevision!==1||g.bighornHornRevision!==undefined||g.feature!=="Horn"||g.stage!=="Permanent"||g.form!=="Permanent"||g.branching!==0||
       ![g.development,g.girth,g.curve,g.symmetry].every(nonnegative)||g.development>35||g.girth>1.6||g.curve>1.3||g.symmetry>1)return false;
    if(!g.development)return g.metrics===undefined&&g.length===undefined;
    if(!validMetrics(g.metrics)||g.metrics.length!==g.length)return false;
    const m=measure(formation({name:"Mountain goat"},g));return g.score===mountainGoatReviewScore(m)&&Object.keys(m).every(k=>k==="segments"?JSON.stringify(m[k])===JSON.stringify(g.metrics[k]):m[k]===g.metrics[k]);
  }
  if(g.bighornHornRevision!==undefined){
    if(g.bighornHornRevision!==1||g.feature!=="Horn"||g.stage!=="Permanent"||g.form!=="Permanent"||g.branching!==0||
       ![g.development,g.girth,g.curve,g.symmetry].every(nonnegative)||g.development>(g.sex==="Female"?35:125)||g.girth>1.6||g.curve>1.3||g.symmetry>1)return false;
    if(!g.development)return g.metrics===undefined&&g.length===undefined;
    if(!validMetrics(g.metrics)||g.metrics.length!==g.length)return false;
    const m=measure(formation({name:"Bighorn sheep"},g));
    return g.score===bighornReviewScore(m,g.sex)&&Object.keys(m).every(k=>k==="segments"?JSON.stringify(m[k])===JSON.stringify(g.metrics[k]):m[k]===g.metrics[k]);
  }
  if(g.sheathRevision!==undefined){
    if(g.sheathRevision!==1||g.feature!=="Horn"||g.form!=="Annual sheath"||
       !["Shed sheath","Growing sheath","Hard sheath","Small sheath"].includes(g.stage)||
       typeof g.hasSheaths!=="boolean"||![g.sheathLength,g.girth,g.branching,g.symmetry,g.curve,g.development].every(nonnegative)||
       g.sheathLength>100||g.development>g.sheathLength+1e-6||g.branching>1||g.girth>3||g.symmetry>3||g.curve>3)return false;
    const stage=pronghornSheathStage(g.month,g.sex);
    if(!stage||g.stage!==stage.stage||g.sex==="Male"&&!g.hasSheaths||
       g.sex==="Female"&&g.sheathLength>5||g.sex==="Female"&&g.branching!==0)return false;
    const expected=g.age>=.5&&g.hasSheaths?g.sheathLength*stage.growth:0;
    if(Math.abs(g.development-expected)>1e-8)return false;
    if(!g.development)return g.metrics===undefined&&g.length===undefined;
    if(!validMetrics(g.metrics,true)||g.metrics.length!==g.length)return false;
    const reconstructed=measure(formation({name:"Pronghorn"},g));
    return Object.keys(reconstructed).every(k=>k==="segments"?JSON.stringify(reconstructed[k])===JSON.stringify(g.metrics[k]):reconstructed[k]===g.metrics[k]);
  }
  if(g.feature===undefined)return [g.stage,g.form,g.development,g.metrics,g.length].every(v=>v===undefined);
  return features.includes(g.feature)&&
    ["Velvet","Hard","Shed","Permanent","Polishing"].includes(g.stage)&&
    ["Typical","Cactus","Non-typical","Permanent"].includes(g.form)&&
    [g.girth,g.branching,g.symmetry,g.curve].every(n=>nonnegative(n)&&n<=3)&&
    g.branching<=1&&nonnegative(g.development)&&g.development<1000&&
    (g.development?validMetrics(g.metrics)&&g.metrics.length===g.length:
      g.metrics===undefined&&g.length===undefined);
}
export function validMetrics(m,annualSheath=false){
  return m && [m.length,m.total,m.difference,m.spread,m.mass,m.longest,m.points].every(n=>Number.isFinite(n)&&n>=0) &&
    Array.isArray(m.segments)&&m.segments.length>0&&m.segments.length<=100&&m.segments.every(p=>Array.isArray(p)&&[-1,1].includes(p[0])&&
      (["Horn","Tusk","Ossicone","Beam","Brow","Tine","Drop","Fused","Split","Extra","Kicker","Sticker"].includes(p[1])||annualSheath&&p[1]==="Prong")&&Number.isFinite(p[2]));
}
