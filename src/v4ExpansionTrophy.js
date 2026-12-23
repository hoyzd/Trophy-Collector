import {currentBodyVersion,knownBodyVersion} from "./wildlife.js";
import {validGenes} from "./genetics.js";
import {validContact} from "./impact.js";
import {expansionSiteForSlot} from "./v4ExpansionTerrain.js";
import {validTrophyIdentity,validEncounterVersion,validTrophyClass,sameArchivedData,matchingExpansionTrophyRevision} from "./v4ExpansionTrophyIdentity.js";
const nat=n=>Number.isSafeInteger(n)&&n>=0;
const copy=x=>JSON.parse(JSON.stringify(x));
// The profile, rig revision and equipment class are authored and reviewed,
// never generated from a display name or substituted with ordinary wildlife.
export function bindExpansionTrophy(authored,runtime,revision){
 const region=runtime?.region,current=runtime?.trophyProfiles?.[authored?.id],p=revision===undefined?current:matchingExpansionTrophyRevision(runtime,region,authored?.id,revision),historical=revision!==undefined&&p!==current;
 if(!validTrophyIdentity(p,authored,region)||
 p.species!==runtime.species?.[authored.species]||!p.species||
 !expansionSiteForSlot(region,p.site)||!validGenes(p.genes)||p.genes.version!==2||
 typeof p.bodyVersion!=="string"||(historical?!knownBodyVersion({name:p.species},p.bodyVersion):p.bodyVersion!==currentBodyVersion({name:p.species}))||!nat(p.reward)||!nat(p.xp)||
 !Number.isFinite(p.hp)||p.hp<1||p.hp>500||!Number.isFinite(p.time)||p.time<30||p.time>600)return null;
 const models=p.requiredClass===null?Object.values(runtime.modelsByClass??{}).flatMap(ids=>Array.isArray(ids)?ids:[]):runtime.modelsByClass?.[p.requiredClass];
 if(!historical&&(!Array.isArray(models)||!models.length||!models.every(nat)||p.permittedModels.some(model=>!models.includes(model))))return null;
 return {id:p.id,region,site:p.site,species:p.species,bodyVersion:p.bodyVersion,genes:copy(p.genes),revision:p.revision,
 requiredClass:p.requiredClass,models:p.permittedModels.slice(),reward:p.reward,xp:p.xp,hp:p.hp,time:p.time,title:authored.name};
}
// The same captured replay-contact envelope is required for both staged
// trophy types and for exact historical required trophy receipt validation.
export function validRequiredTrophyContacts(subject){
 return !!subject&&Array.isArray(subject.impacts)&&subject.impacts.length>0&&subject.impacts.length<=32&&Array.isArray(subject.zones)&&subject.zones.length===subject.impacts.length&&
  subject.impacts.every((hit,i)=>validContact(hit)&&hit.zone===subject.zones[i]&&["Body","Head","Neck","Lungs","Heart","Horns","Abdomen"].includes(hit.zone));
}
// Trophy recovery is staged, not paid by Free Hunt. Only the precise
// animated target and recorded shot contacts can produce a receipt.
function createRequiredTrophySession(profile,weapon,speciesId,marker){
 if(!profile||!validEncounterVersion(profile.revision)||!validTrophyClass(profile.requiredClass)||!profile.models?.includes(weapon)||!nat(speciesId))return null;
 profile=copy(profile);
 let report=null,closed=false,completed=false;
 const progress=()=>closed?null:{failed:false,complete:!!report,progress:[{kind:"harvest",count:report?1:0,required:1}]};
 return Object.freeze({
  progress,
  recover(actor,{distance,site,region,shell,date=Date.now()}={}){
   if(closed||report||!actor||actor.mode!=="down"||actor.settled!==true||actor[marker]!==profile.id||
    actor.spec?.name!==profile.species||actor.bodyVersion!==profile.bodyVersion||
    !sameArchivedData(actor.genes,profile.genes)||site!==profile.site||region!==profile.region||
    !Number.isFinite(distance)||distance<0||!nat(date)||!validRequiredTrophyContacts(actor))return false;
   report=copy({[marker]:profile.id,encounterVersion:profile.revision,requiredClass:profile.requiredClass,c:region,site,id:speciesId,genes:actor.genes,bodyVersion:actor.bodyVersion,
    gun:weapon,distance:Math.round(distance),zones:actor.zones,impacts:actor.impacts,date,reward:profile.reward,xp:profile.xp,...(shell?{shell}:{})});
   return true;
  },
  finish(){if(closed)return null;const result=progress();closed=true;completed=result.complete;return result;},
  completedResult(){return closed&&completed?{complete:true,failed:false,report:copy(report)}:null;},
  abandon(){if(closed)return false;closed=true;report=null;return true;}
 });
}

export function createTrophySession(profile,weapon,speciesId){
 return createRequiredTrophySession(profile,weapon,speciesId,"expansionTrophy");
}
// The existing exact animated-target recovery implementation also supports
// staged required legacy trophies. No public legacy launch uses it yet.
const legacySessions=new WeakMap();
export function createLegacyTrophySession(profile,weapon,speciesId){
 if(!Number.isSafeInteger(profile?.region)||profile.region<0||profile.region>=8)return null;
 const session=createRequiredTrophySession(profile,weapon,speciesId,"requiredLegacyTrophy");
 if(session)legacySessions.set(session,{profile:copy(profile),weapon,speciesId});return session;
}
export function ownsLegacyTrophySession(session,profile,weapon,speciesId){
 const entry=legacySessions.get(session);
 return !!entry&&entry.weapon===weapon&&entry.speciesId===speciesId&&sameArchivedData(entry.profile,profile);
}
export function closedLegacyTrophyResult(session){
 return legacySessions.has(session)?session.completedResult():null;
}
