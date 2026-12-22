// Inactive fictional Phase 7 cervid tag design, with real shared population
// simulation for balance evidence. Not a hunting law, registration or save.
import {regionSlot,regionId} from "../src/v4RegionSlots.js";
import {canonicalExpansionSpecies} from "../src/v4ExpansionRoster.js";
import {habitat,expandVisitorCensus,calendar,advance,retire,express,herdGoal,populationLimit,validWildlife,monthSeconds} from "../src/population.js";
import {traits,validGenes} from "../src/genetics.js";
import {currentBodyVersion} from "../src/wildlife.js";
import {fieldPhenotype} from "../src/v4Phenotype.js";
import {binocularProfile} from "../src/v4Binoculars.js";
import {buildRegionalTagPolicyBook,regionalTagPolicyKey,regionalHuntingYear,regionalAdultFloorAllows} from "./v4RegionalHuntingTags.js";
const cervids=new Set(["Whitetail","Mule","Elk","Moose","Caribou","Reindeer","Red deer","Red stag","Fallow deer","Sika deer","Wapiti","Brocket deer"]);
const nat=n=>Number.isSafeInteger(n)&&n>=0;
// Small game-design annual limits for existing persistent group sizes.
// Every row is inactive until explicit build review. Same deer species may
// share an adult threshold while distinct habitats get differing ceilings.
// Management tags are intentionally not included outside Ohio until the
// non-Ohio notebook actually captures the same measured inches over seasons.
const plan=Object.freeze({
 reserve:{Whitetail:[12,2,3],Mule:[18,2,2],Elk:[24,2,3],Moose:[54,1,1]},
 colorado:{Elk:[24,2,3],Mule:[18,1,2]},
 florida:{Whitetail:[12,1,2]},
 canada:{Moose:[54,1,1]},
 texas:{Whitetail:[12,2,3]},
 alaska:{Moose:[54,1,1]},
 montana:{Elk:[24,2,3],Mule:[18,2,2]},
 siberia:{Moose:[54,1,1]},
 louisiana:{Whitetail:[12,1,2]}
});
export function draftRegionalCervidPolicies(catalog,speciesTable){
 if(!Array.isArray(catalog)||catalog.length!==20||!Array.isArray(speciesTable)||new Set(catalog.map(r=>r.id)).size!==20||
    catalog.some(r=>regionSlot(r.id)<0||!Array.isArray(r.species)))throw Error("Expected exact twenty-region authored catalog");
 const rows=[],policies=[];
 for(const region of catalog){
  const slot=regionSlot(region.id);
  if(slot===7){rows.push({region:region.id,status:"existing-ohio-untouched",species:[]});continue;}
  const mapped=region.species.map(canonicalExpansionSpecies).filter(name=>cervids.has(name));
  if(new Set(mapped).size!==mapped.length)throw Error("Duplicate exact tagged cervid species: "+region.id);
  const labels=mapped;
  const status=labels.length?"staged-cervid-review":"not-applicable";
  const details=labels.map(name=>{
   const spec=speciesTable.filter(s=>s.name===name);
   const config=plan[region.id]?.[name],known=spec.length===1&&spec[0].type==="deer"&&!!traits[name]&&!!currentBodyVersion(spec[0]);
   if(!known)return {species:name,status:"pending-exact-canonical-species",policy:null};
   if(!config)return {species:name,status:"pending-authored-policy",policy:null};
   const [minimumAgeMonths,trophy,antlerless]=config;
   const p={id:regionalTagPolicyKey(slot,name,1),region:slot,species:name,revision:1,minimumAgeMonths,allowance:{trophy,antlerless},...(name==="Moose"?{adultFloor:{Male:1,Female:1}}:{}),active:false};
   policies.push(p);
   return {species:name,status:"inactive-policy-candidate",policy:p,canonicalHerdGoal:herdGoal(spec[0])};
  });
  rows.push({region:region.id,status,species:details});
 }
 // No planned policy may silently point to a species missing from authored
 // roster. Candidate-only species remain unsupported until independently reviewed.
 for(const [id,config] of Object.entries(plan))for(const name of Object.keys(config)){
  const row=rows.find(r=>r.region===id);
  if(!row?.species.some(x=>x.species===name))throw Error("Tag policy absent from authored roster: "+id+"/"+name);
 }
 const book=buildRegionalTagPolicyBook(policies);
 if(!book||policies.some(p=>p.active||book.active(p.region,p.species)))throw Error("Staged policies must remain inactive");
 return {regions:rows,policies,book,releaseAuthorized:false};
}
function adultCounts(group,policy,tick){
 const counts={Male:0,Female:0,breedingMale:0,breedingFemale:0};
 const breeding=traits[policy.species][1]*12*.21;
 for(const r of group){
  const age=tick-r.born;
  if(age>=policy.minimumAgeMonths)counts[r.sex]++;
  if(age>=breeding&&r.health>.65)counts[r.sex==="Male"?"breedingMale":"breedingFemale"]++;
 }
 return counts;
}
function observableAdults(w,slot,spec,policy,roster){
 const {tick}=calendar(w),seen={Male:[],Female:[]};
 for(const resident of roster){
  if(tick-resident.born<policy.minimumAgeMonths||resident.regionalWound||resident.injury)continue;
  const g=express(w,spec,resident,slot);
  if(!validGenes(g)||g.seed!==resident.seed||g.dna!==resident.dna||g.sex!==resident.sex)throw Error("Wildlife expression identity mismatch");
  const p=binocularProfile(fieldPhenotype(spec,g,currentBodyVersion(spec)),{identified:true,visible:["age","sex"],seconds:5,distanceM:30,optics:1,visibility:1});
  if(p?.sex===resident.sex&&p.ageYears?.low>=policy.minimumAgeMonths/12&&p.ageYears.low<=g.age&&p.ageYears.high>=g.age)seen[resident.sex].push(resident);
 }
 return seen;
}
function accum(policy,mode){return {region:regionId(policy.region),species:policy.species,mode,years:0,startAnimals:0,endAnimals:0,availableTrophy:0,availableAntlerless:0,
 fullQuotaYears:0,atLeastOneEachYears:0,harvestedTrophy:0,harvestedAntlerless:0,zeroBreedingMaleAfter:0,zeroBreedingFemaleAfter:0,minimumAfter:Infinity,maximumBefore:0};}
export function simulateCervidTagPolicy({slot,policies,roster,canonicalRosters,seeds=32,years=3,mode="maximum"}={}){
 if(slot===7||!regionId(slot)||!Array.isArray(policies)||!policies.length||policies.some(p=>p.region!==slot||p.active!==false)||
    !Array.isArray(roster)||!roster.length||!Array.isArray(canonicalRosters)||!nat(seeds)||seeds<1||seeds>256||
    !nat(years)||years<1||years>10||!["maximum","control"].includes(mode))throw Error("Invalid staged population simulation input");
 const book=buildRegionalTagPolicyBook(policies),specs=new Map(roster.map(s=>[s.name,s]));
 if(!book||specs.size!==roster.length||policies.some(p=>!specs.has(p.species)))throw Error("Policy lacks exact candidate population species");
 const validationRosters=canonicalRosters.slice();validationRosters[slot]=roster; // local fixture; canonical arrays never changed
 const summaries=new Map(policies.map(p=>[p.species,accum(p,mode)]));
 for(let i=0;i<seeds;i++){
  const account={harvests:[]},w=habitat(account,slot,roster,i.toString(16).padStart(32,"0"),false,true);
  if(!expandVisitorCensus(w,slot,roster)||!validWildlife(w,validationRosters))throw Error("Invalid actual initial visitor census");
  const retired=new Set(),history=new Map();
  for(let season=0;season<years;season++){
   const {tick}=calendar(w),year=regionalHuntingYear(tick,slot);
   if(!nat(year))throw Error("Invalid local hunting year");
   for(const [name,members] of Object.entries(w.regions[slot]))for(const r of members){
    if(retired.has(r.seed)||history.has(r.seed)&&(history.get(r.seed).dna!==r.dna||history.get(r.seed).sex!==r.sex))throw Error("Previously observed resident identity changed");
    history.set(r.seed,{dna:r.dna,sex:r.sex});
   }
   for(const p of policies){
    const spec=specs.get(p.species),group=w.regions[slot][p.species],summary=summaries.get(p.species),eligible=observableAdults(w,slot,spec,p,group);
    summary.years++;summary.startAnimals+=group.length;summary.maximumBefore=Math.max(summary.maximumBefore,group.length);
    summary.availableTrophy+=eligible.Male.length;summary.availableAntlerless+=eligible.Female.length;
    // Optional safeguard can leave fewer spendable tags than the allowance;
    // simulate the exact same adult-floor rule as field preflight.
    const canTake=kind=>eligible[kind].filter(r=>regionalAdultFloorAllows(p,tick,r,group));
    if(canTake("Male").length>=p.allowance.trophy&&canTake("Female").length>=p.allowance.antlerless)summary.fullQuotaYears++;
    if(canTake("Male").length&&canTake("Female").length)summary.atLeastOneEachYears++;
    // Stress test optional full allowance, not a gameplay objective, reward
    // or realistic hunter behavior. Stable ordering avoids cherry-picking
    // genetics. No fake reports or currency grants.
    if(mode==="maximum")for(const [sex,kind,metric] of [["Male","trophy","harvestedTrophy"],["Female","antlerless","harvestedAntlerless"]]){
     for(const r of eligible[sex].sort((a,b)=>a.seed.localeCompare(b.seed)).slice(0,p.allowance[kind])){
      if(!regionalAdultFloorAllows(p,tick,r,group))continue;
      if(!retire(w,slot,spec,r.seed))throw Error("Canonical retirement failed");
      retired.add(r.seed);summary[metric]++;
     }
    }
    const counts=adultCounts(group,p,tick);
    if(!counts.breedingMale)summary.zeroBreedingMaleAfter++;
    if(!counts.breedingFemale)summary.zeroBreedingFemaleAfter++;
    summary.minimumAfter=Math.min(summary.minimumAfter,group.length);
   }
   advance(w,12*monthSeconds,roster);
   if(regionalHuntingYear(calendar(w).tick,slot)!==year+1||!validWildlife(w,validationRosters))throw Error("Annual transition or wildlife validation failed");
   for(const p of policies){
    const group=w.regions[slot][p.species],max=populationLimit(slot,specs.get(p.species),w);
    if(group.length>max||group.some(r=>retired.has(r.seed)))throw Error("Population cap or identity persistence violated");
    summaries.get(p.species).endAnimals+=group.length;
   }
  }
 }
 return [...summaries.values()].map(r=>({...r,fullQuotaRate:r.fullQuotaYears/r.years,atLeastOneEachRate:r.atLeastOneEachYears/r.years,
  meanStart:r.startAnimals/r.years,meanEnd:r.endAnimals/r.years,zeroBreedingMaleRate:r.zeroBreedingMaleAfter/r.years,zeroBreedingFemaleRate:r.zeroBreedingFemaleAfter/r.years,
  // A low full-quota rate is not a user failure: quotas are optional maxima.
  // These QA flags guide smaller quotas or stocking review before activation.
  reviewRequired:r.minimumAfter<3||r.zeroBreedingFemaleAfter>r.years*.20||r.zeroBreedingMaleAfter>r.years*.20,releaseAuthorized:false}));
}
