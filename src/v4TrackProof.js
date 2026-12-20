// Identity is attached to each actual track slot at creation, not to the current herd.
const text=x=>typeof x==="string"&&x.length>0;
const index=x=>Number.isSafeInteger(x)&&x>=0;
const time=x=>typeof x==="number"&&Number.isFinite(x)&&x>=0;
function validTrack(t){
 return !!t&&text(t.evidenceId)&&text(t.animalId)&&text(t.species)&&index(t.region)&&index(t.site)&&
  time(t.time)&&time(t.duration)&&t.duration>0;
}
export function tagTrack(actor,{slotId,region,site,time:at,duration,ripple=false,blood=false}={}){
 if(!text(actor?.spec?.name)||!text(actor?.genes?.seed)||!text(slotId)||!index(region)||
    !index(site)||!time(at)||!time(duration)||duration<=0||ripple||blood)return null;
 return {evidenceId:"track/"+region+"/"+site+"/"+slotId,animalId:actor.genes.seed,species:actor.spec.name,region,site,time:at,duration};
}
export function readTrackProof(track,{sessionId,region,site,now,visible}={}){
 if(!validTrack(track)||!text(sessionId)||visible!==true||track.region!==region||track.site!==site||
    !time(now)||now<track.time||now-track.time>=track.duration)return null;
 return {id:track.evidenceId,kind:"track",sessionId,region,site,species:track.species,
  animalId:track.animalId,evidenceId:track.evidenceId,ageSeconds:now-track.time};
}
// Select the same live, unobstructed visible slot for the HUD and evidence.
// Projection is injected so the rules can be verified without WebGL.
export function selectVisibleTrack(slots,now,project,unblocked=()=>true){
 if(!Array.isArray(slots)||!time(now)||typeof project!=="function"||typeof unblocked!=="function")return null;
 let best=.28,found=null;
 for(const s of slots){
  if(!s||s.ripple||!time(s.t)||!time(s.duration)||s.duration<=0||now<s.t||now-s.t>=s.duration)continue;
  const v=project(s);
  if(!v||![v.x,v.y,v.z].every(Number.isFinite)||v.z>=1||v.z< -1)continue;
  const d=Math.hypot(v.x,v.y);
  if(d>=best||!unblocked(s))continue;
  best=d;found=s;
 }
 return found;
}
