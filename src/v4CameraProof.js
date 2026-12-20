// Camera evidence comes from the persisted farm log or watched trail.
// Never read current animal positions or create sightings from a selected ID.
const finite=n=>typeof n==="number"&&Number.isFinite(n)&&n>=0;
export function cameraProof(world,{seed,sessionId,region=7}={}){
 const farm=world?.farm;
 if(region!==7||typeof seed!=="string"||!seed||typeof sessionId!=="string"||!sessionId||
    !Array.isArray(farm?.plots)||!finite(world.seconds))return [];
 const visits=new Map();
 for(const [site,plot] of farm.plots.entries()){
  for(const log of plot?.log??[]){
   if(log.seed===seed&&finite(log.at)&&log.at<=world.seconds)
    visits.set(site,Math.max(visits.get(site)??0,log.at));
  }
 }
 if(farm.watch===seed&&Array.isArray(farm.trail)){
  for(const log of farm.trail)if(Number.isSafeInteger(log.site)&&log.site>=0&&log.site<farm.plots.length&&
    finite(log.at)&&log.at<=world.seconds&&Number.isSafeInteger(log.count)&&log.count>0)
     visits.set(log.site,Math.max(visits.get(log.site)??0,log.at));
 }
 return [...visits].sort((a,b)=>a[0]-b[0]).map(([site,time])=>({
  id:"camera/"+seed+"/"+site,evidenceId:"camera/"+seed+"/"+site,kind:"evidence",evidenceType:"camera",
  sessionId,region,site,animalId:seed,species:"Whitetail",time
 }));
}
