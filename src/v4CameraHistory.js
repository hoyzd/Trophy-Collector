// Persistent evidence from actual trail camera exposures, not predicted locations.
// Optional bounded archive; old saves need no migration or invented history.
export const cameraHistoryLimit=128, cameraVisitLimit=12;
const hex=s=>typeof s==="string"&&/^[a-f0-9]{32}$/.test(s);
const nat=n=>Number.isSafeInteger(n)&&n>=0;
const finite=n=>Number.isFinite(n);
const sex=s=>s==="Male"||s==="Female";
export const photoLimit=6,photoBudget=96000;
export const validCameraPhoto=s=>typeof s==="string"&&s.length<=16000&&/^data:image\/jpeg;base64,[A-Za-z0-9+/]+={0,2}$/.test(s);
const validVisit=(v,maxAt,maxTick,sites)=>v&&nat(v.site)&&v.site<sites&&
  finite(v.at)&&v.at>=0&&v.at<=maxAt&&finite(v.entered)&&v.entered<=v.at&&
  v.entered>=-700&&nat(v.tick)&&v.tick<=maxTick&&nat(v.ageMonths)&&
  (v.photo===undefined?v.photoAt===undefined:validCameraPhoto(v.photo)&&finite(v.photoAt)&&v.photoAt>=v.at&&v.photoAt-v.at<=2.5&&v.photoAt<=maxAt);
export function validCameraHistory(history,maxAt,maxTick,sites){
  if(history===undefined)return true;
  if(!history||typeof history!=="object"||Array.isArray(history))return false;
  const entries=Object.entries(history);
  const photos=entries.flatMap(([,item])=>Array.isArray(item?.visits)?item.visits.filter(v=>v?.photo!==undefined):[]);
  return photos.length<=photoLimit&&photos.reduce((n,v)=>n+(typeof v.photo==="string"?v.photo.length:photoBudget+1),0)<=photoBudget&&entries.length<=cameraHistoryLimit&&entries.every(([seed,item])=>
    hex(seed)&&item&&sex(item.sex)&&Array.isArray(item.visits)&&item.visits.length>0&&
    item.visits.length<=cameraVisitLimit&&item.visits.every((v,i)=>validVisit(v,maxAt,maxTick,sites)&&
    (!i||(item.visits[i-1].at<=v.at&&item.visits[i-1].tick<=v.tick&&
    item.visits[i-1].ageMonths<=v.ageMonths&&
    v.tick-v.ageMonths===item.visits[i-1].tick-item.visits[i-1].ageMonths)))&&
    new Set(item.visits.map(v=>v.site+"/"+v.entered)).size===item.visits.length);
}
// An exposure is supplied by the camera simulation only. Preserve the first
// recorded sighting and the latest 11, including after the resident is retired.
export function recordCameraVisit(farm,animal,site,at,entered,tick){
  const visit={site,at,entered,tick,ageMonths:tick-animal?.born};
  if(!farm||!hex(animal?.seed)||!sex(animal.sex)||!validVisit(visit,at,tick,farm.plots?.length??0))return false;
  const history=farm.cameraHistory??={};
  const item=history[animal.seed]??={sex:animal.sex,visits:[]};
  if(item.sex!==animal.sex)return false;
  const last=item.visits.at(-1);
  if(last&&(at<last.at||tick<last.tick||tick-visit.ageMonths!==last.tick-last.ageMonths))return false;
  if(item.visits.some(v=>v.site===site&&v.entered===entered))return false;
  if(item.visits.length===cameraVisitLimit)item.visits.splice(1,1);
  item.visits.push(visit);
  if(Object.keys(history).length>cameraHistoryLimit){
    const oldest=Object.keys(history).filter(id=>id!==farm.watch&&id!==animal.seed)
      .sort((a,b)=>history[a].visits.at(-1).at-history[b].visits.at(-1).at||a.localeCompare(b))[0];
    if(oldest)delete history[oldest];
  }
  return true;
}
export function cameraHistoryEntries(farm){
  return Object.entries(farm?.cameraHistory??{}).map(([seed,item])=>({seed,sex:item.sex,
    visits:item.visits.map(v=>({...v})).reverse()}))
    .sort((a,b)=>b.visits[0].at-a.visits[0].at||a.seed.localeCompare(b.seed));
}
export function cameraAge(months){
  return Math.floor(months/12)+" yr"+(months%12?" "+months%12+" mo":"");
}

// Attach only to an existing recorded exposure in the currently loaded plot.
export function attachCameraPhoto(farm,identity,site,entered,at,photo){
 if(!hex(identity)||!farm?.plots?.[site]?.camera||farm.site!==site||!validCameraPhoto(photo)||!finite(at))return false;
 const visit=farm.cameraHistory?.[identity]?.visits?.find(v=>v.site===site&&v.entered===entered);
 if(!visit||visit.photo!==undefined||at<visit.at||at-visit.at>2.5)return false;
 visit.photo=photo;visit.photoAt=at;
 const photos=Object.values(farm.cameraHistory).flatMap(item=>item.visits.filter(v=>v.photo!==undefined)).sort((a,b)=>a.photoAt-b.photoAt);
 let used=photos.reduce((n,v)=>n+v.photo.length,0);
 while(photos.length>photoLimit||used>photoBudget){const old=photos.shift();used-=old.photo.length;delete old.photo;delete old.photoAt;}
 return true;
}
