import {legacyReserveShedLocation,acceptsLegacyReserveShed,validLegacyShedSettings} from "./v4LegacyShedLocation.js";
import {expansionShedLocation,acceptsRegionalShed,retainGroundSheds,validGroundShedCapacity} from "./v4ExpansionShedLocation.js";
import {validRegionalWound,regionalWoundState} from "./v4RegionalWound.js";
import {isVisitorSlot,regionKey} from "./v4RegionSlots.js";
import {localCalendar} from "./v4RegionalCalendar.js";
import {expansionResidentAvailable,expansionResidentPartition} from "./v4ExpansionEcology.js";
import {expansionSpeciesReviewGroups} from "./v4ExpansionSpeciesReview.js";
import {expansionMammalGroupMax} from "./v4ExpansionMammals.js";
import {captureHabitat} from "./v4PropertyManagement.js";
import {archiveRelative,validFarmPedigree,beginFarmYear,recordFarmEvent,validFarmReports,archiveLineage,validLineage} from "./v4FarmEvidence.js";
import {validStudies} from "./v4HerdManagement.js";
import {validInjury,recoverySeconds} from "./impact.js";
import {genome,randomStream,validDNA} from "./dna.js";
import {wildlifeRevision,founderVariation,inheritVariation,validVariationDNA} from "./v4WildlifeFoundation.js";
import {genetics,seedId,traits,validGenes,validMetrics} from "./genetics.js";
import {formation,measure} from "./trophy.js";
import {locations,ohio,updateFarm,validFarm,bed,watch,morning} from "./farm.js";
import {reserve} from "./reserve.js";
import {visitorLearned,visitorPressureValid} from "./v4Habitat.js";

export const monthSeconds=30, capacity=9;
export const herdTarget=76;
// Design targets are ecological maxima, not guaranteed simultaneous rigs.
const groupTargets={Whitetail:15,Mule:12,Elk:25,Moose:2,Zebra:20,Wildebeest:40,Impala:30,Gazelle:24,Buffalo:25,Elephant:12,Lion:8,Leopard:2,Cheetah:3,Kudu:8,Eland:16,Warthog:6,Giraffe:10,Waterbuck:12,Lechwe:20,Hippo:8,Crocodile:2,Oryx:16,Springbok:30,Ostrich:8,Rhino:2,Bongo:3,Okapi:1,Duiker:1,Bushpig:4,Sitatunga:3,...expansionMammalGroupMax,...expansionSpeciesReviewGroups};
export const herdGoal=spec=>groupTargets[typeof spec==="string"?spec:spec?.name]??4;
export const populationLimit=(c,spec,w)=>+c===ohio?88:w?.visitorCensus?.[c]===1?Math.max(capacity,2*herdGoal(spec)):capacity;
export const seasonName=month=>["Winter","Spring","Summer","Autumn"][Math.floor(((month+1)%12)/3)];
const pick=(a,r)=>a[Math.floor(r()*a.length)];
const hex=s=>typeof s==="string" && /^[a-f0-9]{32}$/.test(s);
const fraction=n=>Number.isFinite(n)&&n>=0&&n<=1;
const nat=n=>Number.isSafeInteger(n)&&n>=0;
// The biological calendar used to follow encounter time exactly. Legacy
// saves retain their current month until their first slow-clock outing.
export const biology=w=>w.bioSeconds??w.seconds;
export const ohioRate=1/30;
export function calendar(w){
  const tick=Math.floor(biology(w)/monthSeconds);
  return {tick,year:Math.floor(tick/12),month:tick%12};
}
// Deterministic immigrant and offspring identities use a monotonic serial,
// never an array slot. Only parent alleles, not recursive pedigrees, persist.
function resident(w,spec,herd,parents,prep=0,sireInches=0,c){
  const r=randomStream(w.key+"/"+w.serial++);
  const seed=Array.from({length:4},()=>Math.floor(r()*2**32).toString(16).padStart(8,"0")).join("");
  const age=parents?0:Math.round(traits[spec.name][1]*12*(.16+.56*r()));
  const [mother,father]=parents||[];
  const revision=w.geneticsRevision===wildlifeRevision || (+c===ohio && spec.name==="Whitetail" && w.ohioGeneticsRevision===wildlifeRevision);
  const a={seed,sex:r()<.5?"Male":"Female",herd,born:calendar(w).tick-age,
    dna:genome(seed,mother?.dna,father?.dna,revision?0:sireInches),parents:parents?.map(p=>p.seed)??[],
    health:1,nutrition:.95,prep,seen:-1,home:mother?.home??Math.round(r()*8)-4};
  if(revision){
    a.generatorVersion=wildlifeRevision;
    // Known founders or two recorded parents only. Never synthesize legacy alleles.
    const variation=parents?inheritVariation(seed,mother?.variationDNA,father?.variationDNA):founderVariation(seed);
    if(variation!==null){a.variationDNA=variation;a.mutationVersion=1;}
  }
  return a;
}
export function habitat(account,c,species,key=seedId(),enableOhioGenetics=false,enableUniversalGenetics=false){
  const w=account.wildlife??={version:1,seconds:9*monthSeconds,key,serial:0,regions:{},ground:[],sheds:[]};
  // Explicit candidate rollout applies only at birth/immigration; never rewrite a living resident.
  if(enableUniversalGenetics)w.geneticsRevision=wildlifeRevision;
  if(+c===ohio&&enableOhioGenetics)w.ohioGeneticsRevision=wildlifeRevision;
  if(!w.regions[c]){
    const region=w.regions[c]={};
    for(const s of species){
      const group=region[s.name]=[];
      for(let i=0;i<6;i++){
        const a=resident(w,s,i%2,null,0,0,c);
        a.sex=i%3===1?"Female":"Male";
        group.push(a);
      }
    }
  }
  if(c===ohio){
    const group=w.regions[c].Whitetail;
    // First preserve every legacy resident and active route. Only expand
    // the census once, including after a harvest or an empty-herd reload.
    if(w.farm?.census===2 && w.farm.rackFrom===undefined){
      // Leave the current season of previously observed deer untouched.
      w.farm.rackFrom=Math.floor((calendar(w).tick-3)/12)+1;
    }
    if(w.farm?.census!==2){
      // Keep the previous rack through its shed on established properties.
      const fresh=!w.farm;
      if(w.farm)w.farm.legacySeason=Math.floor((calendar(w).tick-3)/12);
      updateFarm(w);
      while(group.length<herdTarget){
        const i=group.length, young=i>=herdTarget-6;
        const adult=sex=>group.filter(a=>a.sex===sex && calendar(w).tick-a.born>=30);
        const dams=young?adult("Female"):[], sires=young?adult("Male"):[];
        const parents=dams.length && sires.length ? [dams[i%dams.length],sires[i%sires.length]] : null;
        const a=resident(w,species[0],parents?.[0].herd??i%2,parents,0,0,c);
        if(!young)a.sex=i%2?"Female":"Male";
        if(young)a.born-=3+i%5;
        else if(i%6===0)a.born=calendar(w).tick-14-i%9;
        bed(a,w.seconds,true);
        if(fresh)morning(w,a,i);
        group.push(a);
      }
      w.farm.census=2;
      w.farm.rackFrom=Math.floor((calendar(w).tick-3)/12);
    }else updateFarm(w);
    beginFarmYear(w,calendar(w).tick,group);
    captureHabitat(w,calendar(w).tick);
  }
  return w;
}
// One-time introduction of new residents per region. Existing individuals,
// harvested identities, age, sex and genetics remain untouched.
export function expandVisitorCensus(w,c,species){
 if(!isVisitorSlot(c)||!w.regions[c]||w.visitorCensus?.[c]===1)return false;
 const groups=w.regions[c];
 if(!species.every(s=>Array.isArray(groups[s.name])))return false;
 (w.visitorCensus??={})[c]=1;
 for(const spec of species){
   const group=groups[spec.name],target=Math.max(6,Math.ceil(herdGoal(spec)*1.5));
   while(group.length<target){
     const i=group.length,member=resident(w,spec,i%2,null,0,0,c);
     member.sex=i%3===0?"Male":"Female";
     group.push(member);
   }
 }
 return true;
}
export function express(w,spec,a,c){
  const {tick}=calendar(w),{year,month}=localCalendar(tick,c);
  const season=Math.floor((tick-3)/12);
  const farmRack=a.trip && w.farm?.census===2 && w.farm.legacySeason!==season &&
    (season>=w.farm.rackFrom ? 2 : 1);
  return genetics(spec,a.seed,a.prep,false,{...a,farmRack,months:tick-a.born,year,month});
}
export function visitor(w,c,spec,effort,active,random=Math.random,eligible=()=>true,site){
  const group=w.regions?.[c]?.[spec.name]??[];
  const {tick}=calendar(w);
  const candidates=group.filter(a=>a.seen!==tick&&!active.has(a.seed)&&!a.regionalWound&&eligible(a,tick)&&(+c<8||expansionResidentAvailable(+c,spec,a,site)));
  if(!candidates.length)return;
  // Gear preferentially draws high potential residents. Never reroll a resident.
  const weights=candidates.map(a=>{
    const caution=+c===ohio?1:1-.82*visitorLearned(w,a);
    if(!effort)return caution;
    const potential=express(w,spec,a,+c).potential;
    return caution*(1+effort**3*[0,.4,1,5,199][potential]);
  });
  let roll=random()*weights.reduce((a,b)=>a+b,0);
  const a=candidates.find((_,i)=>(roll-=weights[i])<0)??candidates[0];
  a.seen=tick;
  return a;
}
// Preserve what the player could see at the time. Keep three dated
// observations per living animal, including the first for comparison.
export function observe(w,resident,description){
  const {tick}=calendar(w);
  if(resident.observed===tick)return false;
  resident.observed=tick;
  const log=resident.sightings??=[];
  if(log.length===3)log.splice(1,1);
  log.push({tick,description});
  return true;
}
function validSightings(a){
  if(a.sightings===undefined)return true;
  const log=a.sightings;
  return Array.isArray(log)&&log.length>0&&log.length<=3&&log.at(-1)?.tick===a.observed&&
    log.every((v,i)=>v&&nat(v.tick)&&v.tick>=a.born&&(!i||log[i-1].tick<v.tick)&&
      typeof v.description==="string"&&v.description.length<=256);
}
export function retire(w,c,spec,seed){
  const group=w.regions[c][spec.name],i=group.findIndex(a=>a.seed===seed);
  if(i<0)return false;
  if(+c===ohio&&spec.name==="Whitetail"){
    const tick=calendar(w).tick;
    recordFarmEvent(w,tick,group,"harvests");
    archiveRelative(w,group[i],"harvested",tick,group);
  }
  if(w.geneticsRevision===wildlifeRevision)archiveLineage(w,spec.name,group[i],"harvested",calendar(w).tick);
  group.splice(i,1);
  if(c===ohio && w.farm.watch===seed)watch(w,null);
  return true;
}
// An unrecovered downed expansion resident is not a paid trophy.
export function retireUnrecovered(w,c,spec,record){
  if(!Number.isInteger(+c)||+c<8||!isVisitorSlot(c)||!spec||!record)return false;
  const group=w.regions?.[c]?.[spec.name],i=group?.indexOf(record)??-1;
  if(i<0)return false;
  if(w.geneticsRevision===wildlifeRevision&&!archiveLineage(w,spec.name,record,"departed",calendar(w).tick))return false;
  group.splice(i,1);return true;
}
// Natural predation is a separate population event, never a player harvest.
export function retirePredated(w,c,spec,record){
  if(!isVisitorSlot(c)||!record)return false;
  const group=w.regions?.[c]?.[spec.name],i=group?.indexOf(record)??-1;
  if(i<0||record.injury||record.regionalWound)return false;
  if(!archiveLineage(w,spec.name,record,"predated",calendar(w).tick))return false;
  group.splice(i,1);
  return true;
}
function shed(w,spec,a,tick,c){
  const g=express(w,spec,a,+c);
  if(g.stage!=="Hard"||!g.length)return;
  for(const side of [-1,1]){
    const metrics=measure(formation(spec,g,side));
    const season=localCalendar(tick,+c).rackYear,legacy=+c===6&&w.legacyShedSites?.[6]===1,location=+c>=8?expansionShedLocation(+c,spec,a,season,side):legacy?legacyReserveShedLocation(spec,a,season,side):null;
    if((+c>=8||legacy)&&!location)continue;
    w.ground.push({...(a.trip?{c:ohio,site:a.trip.site}:{}),species:spec.name,side,season,
      tick,x:a.home+side*(1+(a.herd*.8)),z:-6-a.herd*3,...location,genes:g,
      score:Math.round(metrics.total+metrics.mass),metrics});
  }
}
export function collect(w,item,date=Date.now()){
  const i=w.ground.indexOf(item);
  if(i<0)return false;
  w.ground.splice(i,1);
  const pair=w.sheds.some(s=>s.genes.seed===item.genes.seed&&s.season===item.season&&s.side!==item.side);
  w.sheds.push({...item,date});
  return pair?"Matching pair":"Shed collected";
}
// Advance all discovered regions only at month boundaries. Active visitors
// finish their current encounter before mortality and migration can remove them.
// Collect actual scene evidence once. A failed persistence attempt must
// restore the same ground item and not award an uncommitted collection.
export function collectVerified(w,item,persist,date=Date.now()){
 if(typeof persist!=="function")return false;
 const index=w.ground.indexOf(item),length=w.sheds.length;
 if(index<0)return false;
 const result=collect(w,item,date);if(!result)return false;
 let ok=false;try{ok=persist()===true;}catch{}
 if(ok)return result;
 w.sheds.splice(length);w.ground.splice(index,0,item);return false;
}
export function advance(w,seconds,species,active=new Set(),effort=()=>0,rate=1){
  const start=w.seconds,end=start+seconds,from=biology(w),until=from+seconds*rate;
  const tracked=rate!==1 || w.bioSeconds!==undefined;
  let tick=calendar(w).tick;
  while((tick+1)*monthSeconds<=until){
    tick++;
    const at=Math.min(end,start+(tick*monthSeconds-from)/rate);
    w.ground=w.ground.filter(item=>tick-item.tick<5);
    for(const [c,region] of Object.entries(w.regions))for(const [name,group] of Object.entries(region)){
      const spec=species.find(s=>s.name===name),life=traits[name][1]*12,month=localCalendar(tick,+c).month;
      const r=randomStream(w.key+"/"+c+"/"+name+"/"+tick);
      const deer=spec.type==="deer",limit=populationLimit(c,spec,w);
      const ohioHerd=+c===ohio&&name==="Whitetail";
      if(ohioHerd){beginFarmYear(w,tick,group);captureHabitat(w,tick);}
      for(let i=group.length-1;i>=0;i--){
        const a=group[i],age=tick-a.born;
        // A mortally struck resident awaits recovery at its original site.
        // Off-property time cannot breed, shed, heal or retire that animal.
        if(a.injury?.pendingTag)continue;
        if(a.regionalWound){
          if(active.has(a.seed))continue;
          const recovery=regionalWoundState(a.regionalWound,at);
          if(recovery?.status==="expired"){
            if(ohioHerd){recordFarmEvent(w,tick,group,"departures");archiveRelative(w,a,"departed",tick,group);if(w.farm.watch===a.seed)watch(w,null);}
            if(w.geneticsRevision===wildlifeRevision)archiveLineage(w,name,a,"departed",tick);
            group.splice(i,1);continue;
          }
          if(recovery?.status==="healed")delete a.regionalWound;
          else continue;
        }
        if(deer && month===(name==="Moose"?0:name==="Elk"?2:1))shed(w,spec,a,tick,c);
        if(!active.has(a.seed)&&(age>=life || r()<.001+.09*Math.max(0,age/life-.72) || (group.length>=limit&&r()<.012))){
          if(ohioHerd){recordFarmEvent(w,tick,group,"departures");archiveRelative(w,a,"departed",tick,group);}
          if(w.geneticsRevision===wildlifeRevision)archiveLineage(w,name,a,"departed",tick);
          group.splice(i,1);
          continue;
        }
        if(a.injury && !active.has(a.seed) && at-a.injury.at>=recoverySeconds)delete a.injury;
        a.health=Math.min(1,a.health+.14);
        a.nutrition=.78+.16*r()+.06*Math.sin((month-2)*Math.PI/6);
      }

      if(group.length<limit && month===(deer?5:3)){
        const adults=group.filter(a=>!a.injury?.pendingTag&&!a.regionalWound && tick-a.born>=life*.21 && a.health>.65);
        const mothers=adults.filter(a=>a.sex==="Female");
        // June racks are still growing. Estimate last October's hard rack
        // at current condition once per selected resident Ohio sire.
        const racks=new Map();
        for(const mother of mothers){
          if(group.length>=limit || r()>.68)continue;
          // Dispersing sires introduce unrelated alleles into small groups.
          const father=r()<.42?resident(w,spec,1-mother.herd,null,0,0,c):pick(adults.filter(a=>a.sex==="Male"&&(+c<8||expansionResidentPartition(+c,spec,a)===expansionResidentPartition(+c,spec,mother))&&!mother.parents.includes(a.seed)&&!a.parents.includes(mother.seed)&&!a.parents.some(id=>mother.parents.includes(id))),r);
          if(father){
            father.sex="Male";
            if(+c>=8&&!group.includes(father))father.home=mother.home;
            if(+c===ohio && name==="Whitetail" && father.trip && !racks.has(father)){
              const fall=express({...w,bioSeconds:(tick-8)*monthSeconds},spec,father);
              racks.set(father,fall.farmRack && fall.development ? fall.score : 0);
            }
            const calf=resident(w,spec,mother.herd,[mother,father],0,racks.get(father),c);
            calf.born=tick;
            if(w.geneticsRevision===wildlifeRevision&&!group.includes(father))archiveLineage(w,name,father,"external",tick);
            if(ohioHerd){
              if(!group.includes(father))archiveRelative(w,father,"external",tick,[...group,calf]);
              recordFarmEvent(w,tick,group,"births");
            }
            group.push(calf);
          }
        }
      }
      // Low numbers admit a migrant at month boundaries. Never fill
      // vacancies on travel or grant the genetics of a harvested deer.
      if(group.length<(+c===ohio?65:4) || (group.length<limit-1 && r()<.085)){
        if(ohioHerd)recordFarmEvent(w,tick,group,"arrivals");
        group.push(resident(w,spec,r()<.5?0:1,null,effort(+c,spec),0,c));
      }
    }
    w.ground=retainGroundSheds(w.ground);
    w.seconds=at;
    if(tracked)w.bioSeconds=tick*monthSeconds;
    updateFarm(w);
  }
  w.seconds=end;
  if(tracked)w.bioSeconds=until;
  updateFarm(w);
  return tick;
}
export function validWildlife(w,regions){
  if(!w||w.version!==1||!hex(w.key)||!nat(w.serial)||!Number.isFinite(w.seconds)||w.seconds<0||w.seconds>1e10||
    (w.bioSeconds!==undefined && (!Number.isFinite(w.bioSeconds)||w.bioSeconds<0||w.bioSeconds>w.seconds+1e-6))||
    !w.regions||typeof w.regions!=="object"||!validGroundShedCapacity(w.ground)||!Array.isArray(w.sheds))return false;
  if((w.geneticsRevision!==undefined&&w.geneticsRevision!==wildlifeRevision)||
    (w.ohioGeneticsRevision!==undefined&&w.ohioGeneticsRevision!==wildlifeRevision)||!validFarm(w))return false;
  if(w.visitorCensus!==undefined&&(!w.visitorCensus||typeof w.visitorCensus!=="object"||Array.isArray(w.visitorCensus)||Object.entries(w.visitorCensus).some(([c,v])=>!isVisitorSlot(regionKey(c))||v!==1||!Object.hasOwn(w.regions,c)||!Object.hasOwn(regions,c))))return false;
  if(!visitorPressureValid(w)||!validLegacyShedSettings(w))return false;
  const ids=new Set(),tick=calendar(w).tick;
  for(const [c,region] of Object.entries(w.regions)){
    if(regionKey(c)===null||!Object.hasOwn(regions,c)||!Array.isArray(regions[c])||(+c>=8&&!regions[c].length)||!region||Object.keys(region).length!==regions[c].length)return false;
    for(const spec of regions[c]){
      const group=region[spec.name];
      if(!Array.isArray(group)||group.length>populationLimit(c,spec,w))return false;
      for(const a of group){
        if(a?.visitorAlarm!==undefined&&(+c===ohio||!Number.isFinite(a.visitorAlarm)||a.visitorAlarm<0||a.visitorAlarm>w.seconds+1e-6))return false;
        if(a?.regionalWound!==undefined&&(a.injury!==undefined||!validRegionalWound(a.regionalWound,a,+c,w.seconds,tick)))return false;
        if(a?.injury!==undefined){
          if(+c!==ohio || !validInjury(a.injury,w.seconds))return false;
          const g=a.injury.genes;
          if(g!==undefined && (!validGenes(g) || (!g.farmRack && !a.injury.pendingTag) || g.seed!==a.seed || g.dna!==a.dna))return false;
        }
        // Bound age at the end of the original tag year for held recoveries.
        const ageTick=a?.injury?.pendingTag ? Math.min(tick,12*a.injury.pendingTag.year+7) : a?.regionalWound ? Math.min(tick,a.born+a.regionalWound.ageMonths) : tick;
        if(!a||!validStudies(a,tick)||!validSightings(a)||(a.observed!==undefined&&(!nat(a.observed)||a.observed>tick||a.observed<a.born))||ids.has(a.seed)||!hex(a.seed)||!validDNA(a.dna)||!["Male","Female"].includes(a.sex)||
          ![0,1].includes(a.herd)||!Number.isSafeInteger(a.born)||a.born>tick||ageTick-a.born>traits[spec.name][1]*12+12||
          !Number.isInteger(a.seen)||a.seen>tick||!Number.isFinite(a.home)||Math.abs(a.home)>4||
          ![a.health,a.nutrition,a.prep].every(fraction)||!Array.isArray(a.parents)||a.parents.length>2||!a.parents.every(hex))return false;
        if((a.generatorVersion!==undefined&&a.generatorVersion!==wildlifeRevision)||
          (a.variationDNA!==undefined&&(a.generatorVersion!==wildlifeRevision||!validVariationDNA(a.variationDNA))))return false;
        if(a.mutationVersion!==undefined&&(a.mutationVersion!==1||a.generatorVersion!==wildlifeRevision||!validVariationDNA(a.variationDNA)))return false;
        ids.add(a.seed);
      }
    }
  }
  if(!validLineage(w,regions.flat(),tick,ids))return false;
  if(!validFarmPedigree(w.farmPedigree,w.regions[ohio]?.Whitetail??[],tick)||!validFarmReports(w.farmReports,tick))return false;
  if((w.farmPedigree!==undefined||w.farmReports!==undefined)&&!w.regions[ohio]?.Whitetail)return false;
  return w.sheds.every(x=>nat(x.date)) && [...w.ground,...w.sheds].every(x=>x&&(x.c===undefined||x.c===ohio&&Object.hasOwn(locations,x.site)&&Number.isInteger(x.site)||w.legacyShedSites?.[6]===1&&acceptsLegacyReserveShed(x,x.site)||acceptsRegionalShed(x,x.c,x.site))&&
    (x.c>=8?(regions[x.c]?.some(s=>s.name===x.species)??false):regions[reserve].some(s=>s.name===x.species))&&
    [-1,1].includes(x.side)&&nat(x.season)&&nat(x.tick)&&nat(x.score)&&[x.x,x.z].every(Number.isFinite)&&
    validGenes(x.genes)&&x.genes.version===2&&x.genes.feature==="Antler"&&x.genes.length>0&&
    validMetrics(x.metrics)&&(!x.nickname||typeof x.nickname==="string"));
}

// Select actual living companions, never manufacture a group or change seen
// until a physically valid arrival is committed by the field controller.
const socialTypes=new Set(["lyre","spike","horse","bull","twist","pig","tall","elephant","spear","deer","antelope"]);
const solitaryNames=new Set(["Duiker","Okapi","Sitatunga","Bongo"]);
// Adults of many ungulate species form sex-specific groups. Keep known
// young with their mother, rather than gathering unrelated adult males
// and fawns just because they have the same regional herd index.
export function socialCompanion(spec,leader,other,tick,month){
 if(!leader||!other||leader===other||leader.regionalWound||other.regionalWound||solitaryNames.has(spec.name))return false;
 const age=tick-leader.born,otherAge=tick-other.born;
 const related=other.parents?.[0]===leader.seed||leader.parents?.[0]===other.seed;
 if(related&&(age<24||otherAge<24))return true;
 if(["Mountain lion","Black bear","Red fox"].includes(spec.name))return false;
 if(leader.herd!==other.herd)return false;
 if(spec.type==="deer"||spec.name==="Pronghorn"){
  if(leader.sex==="Male"&&age>=36){
   return !(month>=8&&month<=10)&&other.sex==="Male"&&otherAge>=24;
  }
  if(other.sex==="Male"&&otherAge>=36)return false;
  return leader.sex===other.sex||age<12||otherAge<12;
 }
 if(spec.name==="Bushpig")return !(leader.sex==="Male"&&age>=30)&&!(other.sex==="Male"&&otherAge>=30);
 return true;
}
export function visitorCompanions(w,c,spec,leader,active,limit=2,random=Math.random,site){
 const group=w.regions[c]?.[spec.name]??[],{tick}=calendar(w),{month}=localCalendar(tick,+c);
 if(!leader||!group.includes(leader)||limit<=0||(+c>=8&&!expansionResidentAvailable(+c,spec,leader,site))||(!socialTypes.has(spec.type)&&spec.name!=="Marmot"&&!(w.visitorCensus?.[c]===1&&["Lion","Coyote","Mountain lion","Black bear","Red fox"].includes(spec.name)))||solitaryNames.has(spec.name))return [];
 const related=r=>r.parents?.includes(leader.seed)||leader.parents?.includes(r.seed);
 const candidates=group.filter(r=>r!==leader&&r.seen!==tick&&!active.has(r.seed)&&(+c<8||expansionResidentAvailable(+c,spec,r,site))&&socialCompanion(spec,leader,r,tick,month));
 const family=candidates.filter(related),others=candidates.filter(r=>!related(r));
 if(!family.length&&random()>.62)return [];
 const count=w.visitorCensus?.[c]===1?Math.min(limit,Math.max(0,herdGoal(spec)-1),Math.max(1,Math.ceil((herdGoal(spec)-1)*(.25+.65*random())))):Math.min(limit,2,1+(random()<.4?1:0));
 return [...family,...others].slice(0,count);
}
export function claimCompanion(w,c,spec,record,active,site){
 const {tick}=calendar(w);
 if(!w.regions[c]?.[spec.name]?.includes(record)||record.seen===tick||active.has(record.seed)||record.regionalWound||(+c>=8&&!expansionResidentAvailable(+c,spec,record,site)))return false;
 record.seen=tick;return true;
}

// Only a present, calm, compatible resident can serve as a social destination.
// Juveniles prefer their actual mother to a closer unrelated adult.
export function socialLeader(actor,herd,tick,month){
 const record=actor.record,p=actor.root.position;
 if(!record)return null;
 const candidates=herd.filter(b=>b!==actor&&b.spec===actor.spec&&b.record&&!b.departing&&
  !["down","flee","charge","alert","trot"].includes(b.mode)&&
  socialCompanion(actor.spec,record,b.record,tick,month)&&b.root.position.distanceTo(p)<18);
 const mother=candidates.find(b=>record.parents?.[0]===b.record.seed&&tick-record.born<24);
 const target=mother??candidates.reduce((best,b)=>!best||b.root.position.distanceToSquared(p)<best.root.position.distanceToSquared(p)?b:best,null);
 return target?{x:target.root.position.x,z:target.root.position.z,family:target===mother}:null;
}

// A wounded/downed resident returns only to its exact previous viewpoint.
// Normal visitor rolls and companion selection never recreate it elsewhere.
export function pendingRegionalRecovery(w,region,site,roster,active,{originJob,gun}={}){
 if(!w||!Number.isSafeInteger(region)||region<0||region<8&&(typeof originJob!=="string"||!Number.isSafeInteger(gun))||region===7&&w.farm?.site!==site||!Array.isArray(roster)||!(active instanceof Set))return null;
 const tick=calendar(w).tick;
 for(const spec of roster)for(const resident of w.regions?.[region]?.[spec.name]??[]){
  const wound=resident.regionalWound;
  if(active.has(resident.seed)||wound?.site!==site||!validRegionalWound(wound,resident,region,w.seconds,tick)||
    (region>=8&&!expansionResidentAvailable(region,spec,resident,site))||
    (originJob!==undefined&&(wound.originJob!==originJob||wound.gun!==gun)))continue;
  const condition=regionalWoundState(wound,w.seconds);
  if(condition?.status==="wounded"||condition?.status==="down")return {spec,resident,wound,condition};
 }
 return null;
}
