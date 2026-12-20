// Camera evidence comes from persisted farm logs or the watched trail, never current positions.
const finite=n=>typeof n==="number"&&Number.isFinite(n)&&n>=0;
const text=x=>typeof x==="string"&&x.length>0;
function visitsFor(world,seed,region){
 const farm=world?.farm;
 const visits=new Map();
 if(region!==7||!text(seed)||!Array.isArray(farm?.plots)||!finite(world.seconds))return visits;
 const count=Math.min(6,farm.plots.length);
 const add=(site,at)=>{
  if(Number.isSafeInteger(site)&&site>=0&&site<count&&finite(at)&&at<=world.seconds)
    visits.set(site,Math.max(visits.get(site)??0,at));
 };
 for(let site=0;site<count;site++){
  const log=farm.plots[site]?.log;
  if(!Array.isArray(log))continue;
  for(const row of log)if(row?.seed===seed)add(site,row.at);
 }
 if(farm.watch===seed&&Array.isArray(farm.trail)){
  for(const row of farm.trail)if(Number.isSafeInteger(row?.count)&&row.count>0)add(row.site,row.at);
 }
 return visits;
}
export function cameraProof(world,{seed,sessionId,region=7}={}){
 if(!text(sessionId))return [];
 return [...visitsFor(world,seed,region)].sort((a,b)=>a[0]-b[0]).map(([site,time])=>({
  id:"camera/"+seed+"/"+site,evidenceId:"camera/"+seed+"/"+site,kind:"evidence",evidenceType:"camera",
  sessionId,region,site,animalId:seed,species:"Whitetail",time
 }));
}
// Snapshot BEFORE retirement clears the watched trail; distinct sites only.
// Historic captures remain valid even when a camera is no longer installed.
export function recoveredCameraSites(world,seed,region=7){
 return [...visitsFor(world,seed,region)].sort((a,b)=>a[1]-b[1]||a[0]-b[0]).map(([site])=>site);
}
