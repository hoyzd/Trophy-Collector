// Attach identity to the existing rendered track slot at creation. The
// visible evidence readout must select this exact non-expired slot.
const text=x=>typeof x==="string"&&x.length>0;
export function tagTrack(actor,{slotId,region,site,time,duration,ripple=false}={}){
 if(!text(actor?.spec?.name)||!text(actor?.genes?.seed)||!text(slotId)||!Number.isSafeInteger(region)||
    !Number.isSafeInteger(site)||site<0||!Number.isFinite(time)||!Number.isFinite(duration)||duration<=0||ripple)return null;
 return {evidenceId:"track/"+slotId,animalId:actor.genes.seed,species:actor.spec.name,region,site,time,duration};
}
export function readTrackProof(track,{sessionId,region,site,now,visible}={}){
 if(!track||!text(sessionId)||visible!==true||track.region!==region||track.site!==site||
    !Number.isFinite(now)||now<track.time||now-track.time>=track.duration)return null;
 return {id:track.evidenceId,kind:"track",sessionId,region,site,species:track.species,
  animalId:track.animalId,evidenceId:track.evidenceId,ageSeconds:now-track.time};
}
