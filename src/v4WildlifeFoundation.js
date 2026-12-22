import {decode,validDNA,randomStream} from "./dna.js";
// Candidate version: do not assign to live residents until renderer, save,
// population, rarity and device gates pass. Old DNA and phenotype versions stay frozen.
export const wildlifeRevision=2;
const id=s=>typeof s==="string"&&/^[a-f0-9]{32}$/.test(s);
const nat=n=>Number.isSafeInteger(n)&&n>=0;
const frac=n=>Number.isFinite(n)&&n>=0&&n<=1;
const copy=v=>JSON.parse(JSON.stringify(v));
export function inheritedAxes(dna){
 if(!validDNA(dna))return null;
 const d=decode(dna);
 const body=.06+.20*(.48*d.frame+.52*d.chest)+.74*d.build**5;
 const crown=.06+.20*(.34*d.beam+.33*d.mass+.33*d.width)+.74*d.potential**5;
 return {body,crown};
}
// Classification is a capability contract, not proof of a visible model.
// Female-specific exclusions mirror the existing game development rule.
export function wildlifeFamily(spec,reference,sex="Male"){
 if(!spec?.name||!["Male","Female"].includes(sex)||!Array.isArray(reference))return null;
 if(!Number.isFinite(reference[0])||reference[0]<=0)return null;
 const female=sex==="Female",bare=female&&(spec.type==="deer"&&spec.name!=="Caribou"||["Impala","Kudu","Waterbuck","Lechwe","Sitatunga"].includes(spec.name));
 const structure=bare||!reference[2]?null:spec.type==="deer"?"Antler":["elephant","pig","hippo"].includes(spec.type)?"Tusk":spec.type==="tall"?"Ossicone":"Horn";
 return {species:spec.name,structure,body:true,coat:true,mane:spec.type==="mane"&&!female,
  growth:structure==="Antler"?"annual":structure?"permanent":null};
}
// Four supplemental diploid loci, independent from the existing 92-char DNA.
// Preserve missing legacy alleles as unknown; a founder draw must be explicit.
const loci=["doubleBeam","facePatch","largeFrame","hornShape"];
export const validVariationDNA=s=>typeof s==="string"&&/^[a-f0-9]{16}$/.test(s);
const byte=r=>Math.floor(r()*256).toString(16).padStart(2,"0");
// Actual allele extraction: each parent contributes exactly one allele except
// bounded de novo mutation. Separate from the legacy paternal-score model.
export function inheritVariation(seed,mother,father){
 if(!id(seed)||!validVariationDNA(mother)||!validVariationDNA(father))return null;
 const r=randomStream(seed+"/variation-v2");
 return loci.map((_,i)=>[mother,father].map(p=>{if(r()<.005)return byte(r);const start=i*4+(r()<.5?0:2);return p.slice(start,start+2)}).join("")).join("");
}
export function founderVariation(seed){
 if(!id(seed))return null;
 const r=randomStream(seed+"/variation-founder-v2");
 return Array.from({length:8},()=>byte(r)).join("");
}
// Provisional candidate frequencies assume unrelated uniform founders;
// actual inherited population rates must be calibrated before rollout.
export function variationIntent(dna,family){
 if(!validVariationDNA(dna)||!family?.species)return [];
 const active=(i,threshold)=>Math.max(parseInt(dna.slice(i*4,i*4+2),16),parseInt(dna.slice(i*4+2,i*4+4),16))<threshold;
 const rows=[];
 if(family.structure==="Antler"&&active(0,9))rows.push("Double main beam");
 if(family.coat&&active(1,13))rows.push("Unusual facial marking");
 if(family.body&&active(2,10))rows.push("Exceptional body frame");
 if(["Horn","Tusk","Ossicone"].includes(family.structure)&&active(3,12))rows.push("Unusual permanent structure");
 return rows;
}
// Candidate intent cannot be awarded as a physical trait. Only a renderer-
// confirmed same-identity mark or two distinct main-beam paths can prove it.
export function confirmedVariations(intent,identity,rendered){
 if(!Array.isArray(intent)||!id(identity)||rendered?.identity!==identity)return [];
 const marks=new Set(Array.isArray(rendered.confirmedMarks)?rendered.confirmedMarks:[]);
 const parts=Array.isArray(rendered.parts)?rendered.parts:[];
 const beams=side=>parts.filter(p=>p?.kind==="Beam"&&p.side===side&&Array.isArray(p.path)&&p.path.length>=2&&p.path.every(v=>Array.isArray(v)&&v.length===3&&v.every(Number.isFinite)));
 const double=[-1,1].some(side=>{const unique=new Set(beams(side).map(p=>JSON.stringify(p.path)));return unique.size>=2});
 return intent.filter((v,i)=>intent.indexOf(v)===i&&(v==="Double main beam"?double:marks.has(v)));
}
// Inherited temperament and deterministic individual variation. No hidden
// scouting cues, AI changes or traits assigned afresh on each encounter.
export function personality(seed,dna){
 if(!id(seed)||!validDNA(dna))return null;
 const d=decode(dna),r=randomStream(seed+"/personality-v2");
 const caution=.7*d.temper+.3*r(),curiosity=.65*(1-d.temper)+.35*r();
 return {caution,curiosity,sociability:.2+.6*r(),persistence:.25+.5*r()};
}
// A complete genetic relationship needs actual saved parent IDs and DNA.
// No inference about missing parents or score-based genetic worth.
export function bloodlineEvidence(child,mother,father){
 if(!id(child?.seed)||!Array.isArray(child.parents)||child.parents.length!==2||!id(mother?.seed)||!id(father?.seed)||
  mother.seed!==child.parents[0]||father.seed!==child.parents[1]||mother.seed===father.seed||[mother.seed,father.seed].includes(child.seed)||
  mother.sex!=="Female"||father.sex!=="Male"||mother.species!==child.species||father.species!==child.species||
  !Number.isSafeInteger(child.born)||!Number.isSafeInteger(mother.born)||!Number.isSafeInteger(father.born)||
  mother.born>=child.born||father.born>=child.born)return null;
 const offspring=inheritedAxes(child.dna),dam=inheritedAxes(mother.dna),sire=inheritedAxes(father.dna);
 return offspring&&dam&&sire?{identity:child.seed,parents:[mother.seed,father.seed],offspring,dam,sire}:null;
}
// Snapshot contract for the future 3D age arrows. Actual archived frames only;
// reconstructed frames need separate explicit generator provenance later.
const partOK=p=>p&&[-1,1].includes(p.side)&&typeof p.kind==="string"&&Number.isFinite(p.radius)&&p.radius>0&&
 Array.isArray(p.path)&&p.path.length>=2&&p.path.length<=512&&p.path.every(v=>Array.isArray(v)&&v.length===3&&v.every(Number.isFinite));
function frameOK(f,identity,age){
 return f&&f.identity===identity&&nat(f.ageMonths)&&f.ageMonths<=age&&Number.isSafeInteger(f.season)&&
 typeof f.bodyVersion==="string"&&f.bodyVersion.length>0&&Array.isArray(f.parts)&&f.parts.length<=100&&f.parts.every(partOK);
}
export function growthFrames(recovered,history=[]){
 if(!id(recovered?.identity)||!nat(recovered?.ageMonths)||!frameOK(recovered,recovered.identity,recovered.ageMonths)||!Array.isArray(history))return [];
 const frames=new Map();
 for(const f of history){
  if(!frameOK(f,recovered.identity,recovered.ageMonths)||f.ageMonths>=recovered.ageMonths||f.season>=recovered.season||f.source!=="captured")continue;
  if(!frames.has(f.season))frames.set(f.season,copy(f));
 }
 const prior=[...frames.values()].sort((a,b)=>a.ageMonths-b.ageMonths||a.season-b.season).slice(-20);
 return [...prior,{...copy(recovered),source:"recovered"}];
}
export function stepGrowth(frames,index,direction){
 if(!Array.isArray(frames)||!frames.length||!nat(index)||index>=frames.length||![-1,1].includes(direction))return null;
 const next=Math.max(0,Math.min(frames.length-1,index+direction));
 return {index:next,frame:copy(frames[next]),canBack:next>0,canForward:next<frames.length-1};
}

// Pigment changes are part of the skull's existing vertex colors, never a
// floating mesh or extra collision surface. The inherited locus determines
// eligibility; the individual seed selects the contrast and asymmetry.
export function facialMark(g){
 if(g?.mutationVersion!==1||!id(g.seed)||!variationIntent(g.variationDNA,{species:"Animal",coat:true}).includes("Unusual facial marking"))return null;
 const light=["Melanistic","Natural"].includes(g.coat);
 return {light,side:parseInt(g.seed.slice(-2),16)%2?1:-1};
}
export function facialPigment(mark,t,angle){
 if(!mark||!Number.isFinite(t)||!Number.isFinite(angle))return [1,1,1];
 const wrap=Math.atan2(Math.sin(angle-Math.PI-mark.side*.28),Math.cos(angle-Math.PI-mark.side*.28));
 const width=.32+.32*Math.sin(Math.PI*Math.max(0,Math.min(1,t)));
 const weight=Math.max(0,1-Math.abs(wrap)/width)*Math.max(0,1-Math.abs(t-.53)/.38);
 const rgb=mark.light?[2.4,2.15,1.75]:[.23,.16,.13];
 return rgb.map(v=>1+(v-1)*weight);
}

// Session-only decisions for the older visitor-based Free Hunt maps.
// Persistent Ohio routes use the farm clock instead. No saved trophy or
// genetic fields are changed. Scripted encounters keep their authored AI.
const unit=n=>Math.max(0,Math.min(1,n));
export function visitorDecision({seed,step=0,temper=.5,type,at=0,lastMeal=0,lastDrink=0,lastRest=0,position,water=()=>false,obstacles=[],group,habitat,sky,walkSpeed=.65}){
 const r=randomStream(seed+"/visitor/"+step),p=position;
 const hunger=unit((at-lastMeal)/50),thirst=unit((at-lastDrink)*(sky?.thirst??1)/42),fatigue=unit((at-lastRest)/65);
 const predator=["cat","mane","croc"].includes(type);
 const nocturnal=["cat","mane","pig","hippo"].includes(type),restPhase=sky?.night&&!nocturnal||sky?.phase==="Day"&&nocturnal;
 const seasonalFatigue=sky?.season==="Winter"?.18:0;
 const cover=obstacles.some(o=>o.tree&&Math.hypot(p.x-o.x,p.z-o.z)<4);
 const clear=(x,z)=>!obstacles.some(o=>Math.hypot(x-o.x,z-o.z)<o.r+.8);
 const half=habitat?.half??15,far=habitat?.far??27;
 const bounded=(x,z)=>({x:Math.max(-half,Math.min(half,x)),z:Math.max(-far,Math.min(-10,z))});
 const candidates=[];
 for(let i=0;i<12;i++){
   const angle=i*Math.PI/6,dist=3+4*r();
   const {x,z}=bounded(p.x+dist*Math.cos(angle),p.z+dist*Math.sin(angle));
   if(clear(x,z)&&Math.hypot(x-p.x,z-p.z)>1.5)candidates.push({x,z});
 }
 const wet=candidates.filter(v=>water(v.x,v.z));
 const dry=candidates.filter(v=>!water(v.x,v.z));
 const travel=(goal,purpose)=>{const baseline=5+4*r();return {mode:"walk",duration:purpose?visitorRouteDuration(p,goal,walkSpeed,baseline):baseline,goal,...(purpose?{purpose}:{})};};
 if(thirst>.45&&water(p.x,p.z))return {mode:"drink",duration:6+4*r()};
 if(thirst>.65){
   if(wet.length)return travel(wet.reduce((best,v)=>Math.hypot(v.x-p.x,v.z-p.z)<Math.hypot(best.x-p.x,best.z-p.z)?v:best),"water");
   if(thirst>.8){
     const goal=visitorResourceGoal(p,habitat,clear,water);
     if(goal)return travel(goal,"water");
   }
 }
 if(!predator&&hunger>.4&&!water(p.x,p.z)&&(!(sky?.shelter>.7&&fatigue>.5)||hunger>.85)&&r()<.45+.45*hunger)return {mode:"graze",duration:10+9*r()};
 const needsRest=fatigue>.65-seasonalFatigue||(sky?.shelter??0)>.7&&fatigue>.3||restPhase&&fatigue>.25;
 if(needsRest&&cover&&!water(p.x,p.z))return {mode:"rest",duration:14+10*r()+(restPhase?7:0)};
 // The same weather/time-of-day rest threshold must apply outside cover.
 // Seek actual dry shelter instead of waiting for exhaustion in the open.
 if(needsRest){
   const sheltered=(x,z)=>!water(x,z)&&obstacles.some(o=>o.tree&&Math.hypot(x-o.x,z-o.z)<4);
   const local=dry.filter(v=>sheltered(v.x,v.z));
   const goal=local[0]??visitorShelterGoal(p,habitat,obstacles,clear,sheltered);
   if(goal)return travel(goal,"shelter");
 }
 if(group&&Math.hypot(group.x-p.x,group.z-p.z)>2.5&&(group.family||r()<.55)){
   const goal=visitorSocialGoal(p,group,habitat,clear,water);
   if(goal)return travel(goal,group.family?"family":"group");
 }
 if(r()<.18+.3*temper)return {mode:"watch",duration:2+3*r()};
 const sheltered=dry.filter(v=>obstacles.some(o=>o.tree&&Math.hypot(v.x-o.x,v.z-o.z)<4));
 const pool=(fatigue>.5||(sky?.shelter??0)>.5)&&sheltered.length?sheltered:dry;
 if(pool.length)return travel(pool[Math.floor(r()*pool.length)]);
 return {mode:"watch",duration:2+2*r()};
}
// Wet weather and mist alter the value of cover, not a deer's genes.
export function weatherHabitat(sky,{wooded=false,field=false,temper=.5}={}){
 if(!sky?.precipitation&&sky?.weather!=="Mist")return 1;
 if(sky.precipitation==="Snow")return wooded?1.28+.22*temper:field?.82:1;
 if(sky.precipitation==="Rain")return wooded?1.2+.25*temper:field?.83:1;
 return wooded?1.08:field?1.06:1;
}

// World-space unit direction, including pure depth travel. The renderer's
// heading is atan2(-z,x); a deeper destination must decrease world z.
export function visitorVector(position,goal){
 if(!goal)return null;
 const x=goal.x-position.x,z=goal.z-position.z,d=Math.hypot(x,z);
 return Number.isFinite(d)&&d>.01?{x:x/d,z:z/d}:null;
}

/** Nearest sampled real terrain resource; bounded to the current habitat. */
export function visitorResourceGoal(position,habitat,clear,resource){
 const half=habitat?.half??15,far=habitat?.far??27;
 if(!Number.isFinite(half)||half<=0||!Number.isFinite(far)||far<10)return null;
 const seen=new Set(),goals=[];
 // Bounded deterministic search beyond the immediate roaming radius.
 // Query actual terrain, never synthesize a drinking or bedding location.
 for(const radius of [8,12,16,20,24])for(let i=0;i<12;i++){
  const a=i*Math.PI/6,x=Math.max(-half,Math.min(half,position.x+radius*Math.cos(a))),z=Math.max(-far,Math.min(-10,position.z+radius*Math.sin(a)));
  const key=x.toFixed(3)+":"+z.toFixed(3),distance=Math.hypot(x-position.x,z-position.z);
  if(seen.has(key)||distance<=1.5)continue;
  seen.add(key);
  if(resource(x,z)&&clear(x,z))goals.push({x,z,distance});
 }
 goals.sort((a,b)=>a.distance-b.distance);
 return goals.length?{x:goals[0].x,z:goals[0].z}:null;
}

/** Search actual sheltered terrain without missing narrow tree-cover bands. */
export function visitorShelterGoal(position,habitat,obstacles,clear,sheltered){
 const half=habitat?.half??15,far=habitat?.far??27;
 if(!Number.isFinite(half)||half<=0||!Number.isFinite(far)||far<10)return null;
 let best=null,distance=Infinity;
 // Sample the usable cover annulus around actual trees. Broad radial
 // samples from the animal can miss a narrow ring between trunk and cover.
 for(const tree of obstacles){
  if(!tree.tree||!Number.isFinite(tree.r)||tree.r<0||tree.r+.8>=4)continue;
  if(Math.hypot(tree.x-position.x,tree.z-position.z)>28)continue;
  const radius=(tree.r+.8+4)/2;
  for(let i=0;i<12;i++){
   const angle=i*Math.PI/6,x=tree.x+radius*Math.cos(angle),z=tree.z+radius*Math.sin(angle);
   if(x<-half||x>half||z<-far||z>-10)continue;
   const d=Math.hypot(x-position.x,z-position.z);
   if(d<=1.5||d>24||d>=distance||!clear(x,z)||!sheltered(x,z))continue;
   best={x,z};distance=d;
  }
 }
 return best??visitorResourceGoal(position,habitat,clear,sheltered);
}

/** Allow real resource trips enough simulated time to arrive, with a bounded retry. */
export function visitorRouteDuration(position,goal,speed,baseline){
 const d=Math.hypot(position.x-goal.x,position.z-goal.z);
 if(!Number.isFinite(d)||!Number.isFinite(speed)||speed<=0)return baseline;
 return Math.min(90,Math.max(baseline,d/Math.max(.15,speed)*1.5+3));
}
/** Do not stop short of a narrow water edge or shelter band. */
export function visitorArrival(position,goal,purpose,water,obstacles){
 if(!goal)return false;
 const d=Math.hypot(position.x-goal.x,position.z-goal.z);
 if(!Number.isFinite(d)||d>.75)return false;
 if(purpose==="water")return water(position.x,position.z)||d<=.12;
 if(purpose==="shelter"){
  const covered=!water(position.x,position.z)&&obstacles.some(o=>o.tree&&Math.hypot(position.x-o.x,position.z-o.z)<4);
  return covered||d<=.12;
 }
 return true;
}

/** Follow near a companion without walking into its body or a water hazard. */
export function visitorSocialGoal(position,group,habitat,clear,water){
 const half=habitat?.half??15,far=habitat?.far??27;
 const dx=position.x-group.x,dz=position.z-group.z,d=Math.hypot(dx,dz);
 if(!Number.isFinite(d)||d<=2.5)return null;
 const radius=group.family?1.6:2.5,base=Math.atan2(dz,dx);
 for(const angle of [0,.7,-.7,1.4,-1.4,Math.PI]){
  const x=group.x+radius*Math.cos(base+angle),z=group.z+radius*Math.sin(base+angle);
  if(x>=-half&&x<=half&&z>=-far&&z<=-10&&clear(x,z)&&!water(x,z))return {x,z};
 }
 return null;
}

/** Finish purposeful activity, without indefinitely extending a visitor's stay. */
export function visitorActivityExpiry(expires,baseExpiry,at,choice){
 if(![expires,baseExpiry,at,choice?.duration].every(Number.isFinite)||choice.duration<=0||expires<=at)return expires;
 const purposeful=choice.mode==="walk"&&["water","shelter","family"].includes(choice.purpose)||["graze","drink","rest"].includes(choice.mode);
 if(!purposeful)return expires;
 return Math.max(expires,Math.min(baseExpiry+60,at+choice.duration+2));
}
