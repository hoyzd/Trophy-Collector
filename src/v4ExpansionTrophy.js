import {currentBodyVersion} from "./wildlife.js";
import {validGenes} from "./genetics.js";
import {validContact} from "./impact.js";
import {expansionSiteForSlot} from "./v4ExpansionTerrain.js";
import {validTrophyIdentity,validEncounterVersion,validTrophyClass,sameArchivedData} from "./v4ExpansionTrophyIdentity.js";
const nat=n=>Number.isSafeInteger(n)&&n>=0;
const copy=x=>JSON.parse(JSON.stringify(x));
// The profile, rig revision and equipment class are authored and reviewed,
// never generated from a display name or substituted with ordinary wildlife.
export function bindExpansionTrophy(authored,runtime){
 const p=runtime?.trophyProfiles?.[authored?.id],region=runtime?.region;
 if(!validTrophyIdentity(p,authored,region)||
 p.species!==runtime.species?.[authored.species]||!p.species||
 !expansionSiteForSlot(region,p.site)||!validGenes(p.genes)||p.genes.version!==2||
 typeof p.bodyVersion!=="string"||p.bodyVersion!==currentBodyVersion({name:p.species})||!nat(p.reward)||!nat(p.xp)||
 !Number.isFinite(p.hp)||p.hp<1||p.hp>500||!Number.isFinite(p.time)||p.time<30||p.time>600)return null;
 const models=p.requiredClass===null?Object.values(runtime.modelsByClass??{}).flatMap(ids=>Array.isArray(ids)?ids:[]):runtime.modelsByClass?.[p.requiredClass];
 if(!Array.isArray(models)||!models.length||!models.every(nat)||p.permittedModels.some(model=>!models.includes(model)))return null;
 return {id:p.id,region,site:p.site,species:p.species,bodyVersion:p.bodyVersion,genes:copy(p.genes),revision:p.revision,
 requiredClass:p.requiredClass,models:p.permittedModels.slice(),reward:p.reward,xp:p.xp,hp:p.hp,time:p.time,title:authored.name};
}
// Trophy recovery is staged, not paid by Free Hunt. Only the precise
// animated target and recorded shot contacts can produce a receipt.
export function createTrophySession(profile,weapon,speciesId){
 if(!profile||!validEncounterVersion(profile.revision)||!validTrophyClass(profile.requiredClass)||!profile.models?.includes(weapon)||!nat(speciesId))return null;
 profile=copy(profile);
 let report=null,closed=false,completed=false;
 const progress=()=>closed?null:{failed:false,complete:!!report,progress:[{kind:"harvest",count:report?1:0,required:1}]};
 return Object.freeze({
  progress,
  recover(actor,{distance,site,region,shell,date=Date.now()}={}){
   if(closed||report||!actor||actor.mode!=="down"||actor.settled!==true||actor.expansionTrophy!==profile.id||
    actor.spec?.name!==profile.species||actor.bodyVersion!==profile.bodyVersion||
    !sameArchivedData(actor.genes,profile.genes)||site!==profile.site||region!==profile.region||
    !Number.isFinite(distance)||distance<0||!nat(date)||!Array.isArray(actor.impacts)||!actor.impacts.length||
    !Array.isArray(actor.zones)||actor.zones.length!==actor.impacts.length||
    !actor.impacts.every((hit,i)=>validContact(hit)&&hit.zone===actor.zones[i]&&["Body","Head","Neck","Lungs","Heart","Horns","Abdomen"].includes(hit.zone)))return false;
   report=copy({expansionTrophy:profile.id,encounterVersion:profile.revision,requiredClass:profile.requiredClass,c:region,site,id:speciesId,genes:actor.genes,bodyVersion:actor.bodyVersion,
    gun:weapon,distance:Math.round(distance),zones:actor.zones,impacts:actor.impacts,date,reward:profile.reward,xp:profile.xp,...(shell?{shell}:{})});
   return true;
  },
  finish(){if(closed)return null;const result=progress();closed=true;completed=result.complete;return result;},
  completedResult(){return closed&&completed?{complete:true,failed:false,report:copy(report)}:null;},
  abandon(){if(closed)return false;closed=true;report=null;return true;}
 });
}
