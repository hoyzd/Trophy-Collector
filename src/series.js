// Contracts are a view of permanent records. A second scan, a restore or
// replaying a boss cannot pay twice. Keep published awards stable.
import {specialists} from "./specialists.js";
import {validStory,storyCredits} from "./story.js";
import {ohio,locations} from "./farm.js";
import {deer,reserve} from "./reserve.js";

export const permitCost=4;
// Optional sixth Free Hunt slot. Standard progression and gun IDs stay fixed.
export const repeater=5,repeaterCost=6;
export function redeemRepeater(state,species){
  const a=state.freeHunt;
  if(a.gear[repeater] || series(state,species).balance<repeaterCost)return false;
  a.gear[repeater]=[0,0,0,0];
  a.gun=repeater;
  return true;
}
export const ghostSeed="fa115e7efa115e7efa115e7e00000001";
export const ghostReport=a=>a.harvests.find(r=>r.legend==="white");
export const surveyMask=a=>a.field?.survey??0;
const sightings=a=>locations.slice(0,6).filter((_,i)=>surveyMask(a)&(1<<i)).length;
export function survey(a,site){
  if(!Number.isInteger(site)||site<0||site>=6)return false;
  const mask=surveyMask(a),bit=1<<site;
  if(mask&bit)return false;
  (a.field??={}).survey=mask|bit;
  return true;
}

// Preserve the first verified subject for each side, independent of
// later migration, death or trophy collection. Older accounts omit both.
export function notePursuit(account,role,id,seed){
  if(!["hunter","quarry"].includes(role)||account.field?.pursuit?.[role])return false;
  const notes=(account.field??={}).pursuit??={};
  notes[role]={id,seed};
  return true;
}
function validPursuit(notes,species){
  return notes===undefined || !!notes&&typeof notes==="object"&&!Array.isArray(notes)&&
    Object.entries(notes).every(([role,r])=>{
      const spec=species[r?.id];
      return spec&&Number.isInteger(r.id)&&typeof r.seed==="string"&&/^[0-9a-f]{32}$/.test(r.seed)&&
        (role==="hunter"?["cat","mane"].includes(spec.type):role==="quarry"&&!spec.hostile);
    });
}

export function remainingTargets(a,species,gun){
  const model=specialists[gun];
  if(!model?.contract||!Array.isArray(model.targets))return [];
  return model.targets.filter(name=>!a.harvests.some(r=>!r.legend && r.c===model.region &&
    r.gun===gun && species[r.id].name===name && (!model.loads||r.shell===model.loads[name]) && (!model.oneHit || r.zones.length===1)));
}

export function series(state,species){
  const a=state.freeHunt, reports=a.harvests.filter(r=>!r.legend);
  const local=reports.filter(r=>r.c===ohio);
  const north=reports.filter(r=>r.c===reserve);
  const safari=reports.filter(r=>r.c<reserve);
  const distinct=(list,key)=>new Set(list.map(key)).size;
  const has=(list,fn)=>Number(list.some(fn));
  const tasks=[];
  function task(region,title,description,count,target,award){
    tasks.push({region,title,description,count:Math.min(count,target),target,award,done:count>=target});
  }
  task(ohio,"First light","Harvest a whitetail at Big Buck Farm.",local.length,1,1);
  task(ohio,"Four corners","Identify deer with binoculars at four different farm locations.",sightings(a),4,2);
  task(ohio,"On the trail","Watch a deer from a trail camera and harvest it with sightings on two different cameras.",has(local,r=>!r.passiveCamera&&r.cameraSites?.length>=2),1,2);
  task(ohio,"Hedgerow","Harvest a buck in the travel corridor.",has(local,r=>r.site===3&&r.genes.sex==="Male"),1,1);
  task(ohio,"Far fence","Make a crop field harvest from 100 yards or farther.",has(local,r=>r.site===0&&r.distance>=92),1,2);
  task(ohio,"Old timber","Find and harvest a whitetail aged 5 or older.",has(local,r=>r.genes.age>=5),1,1);
  task(ohio,"Fork and beam","Collect a whitetail with at least ten points.",has(local,r=>r.genes.metrics?.points>=10),1,2);
  task(reserve,"Northern quartet","Collect whitetail, mule deer, elk and moose in the reserve.",distinct(north,r=>r.id),4,3);
  task(reserve,"Crown of palms","Collect an antlered bull moose in the reserve.",has(north,r=>species[r.id]===deer[3]&&r.genes.length>0),1,2);
  task(reserve,"Winter find","Collect a shed in Ohio or the Cervid Reserve.",a.wildlife?.sheds?.length??0,1,1);
  task(0,"Plains sampler","Collect three different species in Serengeti Free Hunt.",distinct(safari.filter(r=>r.c===0),r=>r.id),3,2);
  const {hunter,quarry}=a.field?.pursuit??{};
  const subject=r=>species[r.id].name+" "+r.seed.slice(0,6);
  const goal=hunter&&quarry?subject(hunter)+" · "+subject(quarry):
    hunter?subject(hunter)+" logged. Glass the animal a cat is stalking.":
    quarry?subject(quarry)+" logged. Glass a big cat stalking prey.":
    "Glass a stalking cat and its quarry in African Free Hunt. Separate sightings count.";
  task(0,"Both sides",goal,Number(!!hunter)+Number(!!quarry),2,2);
  task(1,"Spiral country","Collect a kudu in Rift Valley Free Hunt.",has(safari,r=>r.c===1&&species[r.id].name==="Kudu"),1,1);
  task(2,"River giants","Collect hippo and crocodile in Okavango Free Hunt.",distinct(safari.filter(r=>r.c===2&&["Hippo","Crocodile"].includes(species[r.id].name)),r=>r.id),2,2);
  task(3,"Desert sprint","Collect springbok with the Frontier Scout in Kalahari Free Hunt.",has(safari,r=>r.c===3&&r.gun===0&&species[r.id].name==="Springbok"),1,2);
  task(4,"Under the canopy","Collect three species across the two Congo Free Hunt areas.",distinct(safari.filter(r=>r.c>=4),r=>r.id),3,2);
  task(null,"Six legends","Complete the six African campaign finales.",Math.floor(state.next/11),6,5);
  task(null,"King of Embers","Complete the first campaign finale.",Number(state.next>=11),1,2);
  task(ohio,"Field of gold","Earn Epic or Legendary in any standard Free Hunt.",has(reports,r=>r.genes.tier>=3),1,3);
  task(ohio,"Once in a lifetime","Collect a naturally occurring rare coat in Free Hunt.",has(reports,r=>!["Natural","Pale"].includes(r.genes.coat)),1,4);
  for(const [id,model] of Object.entries(specialists)){
    if(!model.contract)continue;
    const gun=Number(id),left=remainingTargets(a,species,gun),target=model.targets.length;
    task(model.region,model.contract,model.name+" · "+model.goal,target-left.length,target,model.award);
    tasks.at(-1).gun=gun;
  }
  const earned=storyCredits(a)+tasks.reduce((sum,t)=>sum+(t.done?t.award:0),0);
  return {tasks,earned,balance:earned-(a.field?.white?permitCost:0)-(a.gear[repeater]?repeaterCost:0)};
}
export function license(state,species){
  const a=state.freeHunt;
  if(a.field?.white || series(state,species).balance<permitCost)return false;
  (a.field??={}).white=true;
  return true;
}
export function validSeries(state,species){
  const a=state.freeHunt,f=a.field;
  if(f!==undefined && (!f || typeof f!=="object" || Array.isArray(f) ||
    !validPursuit(f.pursuit,species) ||
    (f.survey!==undefined && (!Number.isInteger(f.survey)||f.survey<0||f.survey>=2**6)) ||
    (f.white!==undefined && f.white!==true) ||
    (f.frost!==undefined && typeof f.frost!=="boolean")))return false;
  if(!validStory(a))return false;
  const special=a.harvests.filter(r=>r.legend!==undefined);
  if(!special.length && f?.frost)return false;
  if(special.length && (special.length!==1 || !f?.white || special[0].legend!=="white" ||
    special[0].c!==ohio || special[0].genes.seed!==ghostSeed))return false;
  return (!f?.white && !a.gear[repeater]) || series(state,species).balance>=0;
}
