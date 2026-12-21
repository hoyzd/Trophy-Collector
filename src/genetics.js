import {exactAgeLabel} from "./v4FieldHandling.js";
import {develop} from "./trophy.js";
import {inheritedAxes,wildlifeRevision} from "./v4WildlifeFoundation.js";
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
};
export const rarities = ["Common","Uncommon","Rare","Epic","Legendary"];
// Preserve all five saved numeric gene tiers. The eight trophy labels are
// a separate, read-only classification, with provisional Ohio score cutoffs.
export const trophyRarities=Object.freeze(["Common","Uncommon","Rare","Super Rare","Legendary","Mythical","Once in a Lifetime","Unicorn"]);
export const trophyThresholds=Object.freeze([250,300,350]);
export function trophyTier(entry){
 const g=entry?.g;
 if(!g||!Number.isInteger(g.tier)||g.tier<0||g.tier>4)return -1;
 if(entry.boss||entry.r?.legend||entry.r?.side||entry.mode==="Field trial"||entry.spec?.name!=="Whitetail"||!g.farmRack||g.feature!=="Antler"||!g.metrics||!Number.isFinite(g.score))return g.tier;
 return g.score>=350?7:g.score>=300?6:g.score>=250?5:g.tier;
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
  const prime=years*(.32+.16*d.prime);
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
  const size=(life.size||1)*(.856+.164*d.build+bodyQuality*.27)*(.46+.54*Math.min(1,Math.sqrt(maturity*1.6)))*(female?.89:1);
  const g={unit:spec.size*size*(boss?1.19:1),version:2,seed,dna,sex,tier,potential,coat:pigment(spec,d),size,age:Math.floor(age*10)/10,
    maturity,vigor,health,nutrition,month:life.month??9,year:(life.year??0)-((life.month??9)<3?1:0),
    kg:Math.max(1,Math.round(mass*size**3*(.84+.32*d.chest)*condition*vigor)),
    frame:.89+.22*d.frame,chest:(.88+.24*d.chest)*condition*vigor,shade:Math.round(d.tone*4)};
  g.score=Math.round(85*Math.cbrt(g.kg/mass)**2);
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
    g.length && g.feature+" "+displayMeasure(g.length," cm"),g.mane && "Mane "+Math.round(g.mane*100)+"%"].filter(Boolean).join(" · ");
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
    "~"+displayMeasure(Math.round(g.kg/5)*5," kg"),g.length && "~"+displayMeasure(Math.round(g.length/5)*5," cm"),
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
  if(g.version===undefined)return g.stage===undefined&&g.sex===undefined&&g.form===undefined&&g.metrics===undefined;
  if(g.farmRack!==undefined && (![1,2].includes(g.farmRack) || g.rack!==3 ||
    (g.metrics && ![g.inside,g.circumferences].every(nonnegative))))return false;
  if(g.version!==2||(g.dentition!==undefined&&g.dentition!==2)||(g.rack!==undefined && g.rack!==3)||!validDNA(g.dna)||!["Male","Female"].includes(g.sex)||
    ![g.frame,g.chest,g.unit].every(n=>nonnegative(n)&&n>0&&n<=6)||
    ![g.health,g.maturity,g.nutrition,g.vigor].every(n=>nonnegative(n)&&n<=1)||
    !Number.isSafeInteger(g.year)||!Number.isInteger(g.month)||g.month<0||g.month>11||
    !Number.isInteger(g.potential)||!rarities[g.potential])return false;
  if(g.feature===undefined)return [g.stage,g.form,g.development,g.metrics,g.length].every(v=>v===undefined);
  return features.includes(g.feature)&&
    ["Velvet","Hard","Shed","Permanent","Polishing"].includes(g.stage)&&
    ["Typical","Cactus","Non-typical","Permanent"].includes(g.form)&&
    [g.girth,g.branching,g.symmetry,g.curve].every(n=>nonnegative(n)&&n<=3)&&
    g.branching<=1&&nonnegative(g.development)&&g.development<1000&&
    (g.development?validMetrics(g.metrics)&&g.metrics.length===g.length:
      g.metrics===undefined&&g.length===undefined);
}
export function validMetrics(m){
  return m && [m.length,m.total,m.difference,m.spread,m.mass,m.longest,m.points].every(n=>Number.isFinite(n)&&n>=0) &&
    Array.isArray(m.segments)&&m.segments.length>0&&m.segments.length<=100&&m.segments.every(p=>Array.isArray(p)&&[-1,1].includes(p[0])&&
      ["Horn","Tusk","Ossicone","Beam","Brow","Tine","Drop","Fused","Split","Extra","Kicker","Sticker"].includes(p[1])&&Number.isFinite(p[2]));
}
