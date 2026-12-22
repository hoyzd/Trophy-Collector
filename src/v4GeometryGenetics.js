import {traits,validGenes} from "./genetics.js";
import {inheritedAxes,wildlifeRevision} from "./v4WildlifeFoundation.js";
import {develop} from "./trophy.js";
import {genome,decode,pigment,randomStream,validDNA} from "./dna.js";
// Staged generation version. Existing residents and archived genes keep their
// original generator. Never switch their version when a new build loads.
export const GEOMETRY_GENERATOR_VERSION=1;
const frac=x=>typeof x==="number"&&Number.isFinite(x)&&x>=0&&x<=1;
const validSeed=x=>typeof x==="string"&&/^[a-f0-9]{32}$/.test(x);
// Most animals remain ordinary. The continuous inherited growth locus
// creates a long physical tail without sampling a rarity tier.
export function physicalQuality(d){
 const structure=.28*d.build+.28*d.beam+.24*d.mass+.20*d.width;
 return .06+.20*structure+.74*d.potential**5;
}
export function geometryFirstGenes(spec,seed,life={}){
 return generate(spec,seed,life,false);
}
// Explicit candidate only. No live resident is assigned revision 2 here.
export function geometryFirstGenesV2(spec,seed,life={}){
 return generate(spec,seed,life,true);
}
function generate(spec,seed,life,split){
 const refs=traits[spec?.name];
 if((life.antlerMorph!==undefined&&life.antlerMorph!==1)||(life.permanentMorph!==undefined&&life.permanentMorph!==1)||!refs||!validSeed(seed)||!Number.isFinite(spec.size)||spec.size<=0||
    !["Male","Female"].includes(life.sex??"Male")||
    (life.dna!==undefined&&!validDNA(life.dna)))return null;
 const [mass,years,length]=refs;
 const health=life.health??1,nutrition=life.nutrition??.98,month=life.month??9,year=life.year??0;
 if(!frac(health)||!frac(nutrition)||!Number.isInteger(month)||month<0||month>11||
    !Number.isSafeInteger(year)||!Number.isFinite(life.size??1)||(life.size??1)<=0)return null;
 const dna=life.dna??genome(seed),d=decode(dna),r=randomStream(seed+"/body");
 const prime=years*(.32+.16*d.prime);
 const age=life.months===undefined?Math.round(prime*(.84+r()*.72)*12)/12:life.months/12;
 if(!Number.isFinite(age)||age<0||age>years+1)return null;
 const maturity=Math.min(1,age/prime),vigor=Math.max(0,1-.32*Math.max(0,(age/years-.72)/.28));
 const sex=life.sex??"Male",female=sex==="Female",condition=.57+.23*health+.20*nutrition;
 // Continuous inherited physical traits feed development directly. No rarity
 // roll, prep multiplier, or named-boss tier can enlarge the geometry.
 const quality=physicalQuality(d),axes=split?inheritedAxes(dna):null;
 const bodyQuality=axes?.body??quality,crownQuality=axes?.crown??quality;
 const size=(life.size??1)*(.856+.164*d.build+bodyQuality*.27)*
   (.46+.54*Math.min(1,Math.sqrt(maturity*1.6)))*(female?.89:1);
 const g={unit:spec.size*size,version:2,seed,dna,sex,tier:0,potential:0,coat:pigment(spec,d),size,
  age:Math.floor(age*10)/10,maturity,vigor,health,nutrition,month,year:year-(month<3?1:0),
  kg:Math.max(1,Math.round(mass*size**3*(.84+.32*d.chest)*condition*vigor)),
  frame:.89+.22*d.frame,chest:(.88+.24*d.chest)*condition*vigor,shade:Math.round(d.tone*4)};
 g.score=Math.round(85*Math.cbrt(g.kg/mass)**2);
 if(spec.type==="mane"&&!female){
  g.mane=(.7+bodyQuality*.63+.15*r())*maturity;
  g.maneColor=["#321d15","#5b341a","#945529","#b07938"][Math.floor(r()*4)];
  g.score=Math.round(g.score*(.61+.49*g.mane));
 }
 if(spec.name==="Whitetail"&&life.rack!==2)g.rack=3;
 if(life.farmRack&&g.rack===3)g.farmRack=life.farmRack===2?2:1;
 if((spec.type==="hippo"||spec.type==="elephant")&&life.rack!==2)g.dentition=2;
 // Explicit candidate only; existing generator-v1 residents stay unchanged.
 if(life.permanentMorph===1&&length&&spec.type!=="deer"&&!(female&&["Impala","Kudu","Waterbuck","Lechwe","Sitatunga"].includes(spec.name)))g.permanentMorph=1;
 if(life.antlerMorph===1&&["Mule","Elk","Moose"].includes(spec.name)&&!female)g.antlerMorph=1;
 develop(spec,g,d,length,crownQuality,condition);
 // Compatibility fields remain in the old 0–4 range, not V4 rarity.
 if(!validGenes(g))return null;
 return {generatorVersion:split?wildlifeRevision:GEOMETRY_GENERATOR_VERSION,genes:g};
}
