// Inactive regional property adapter. Reuses canonical Ohio helpers on a
// detached compatible shape; never touches w.farm, accounts, live routes,
// player entitlements or currency. No promised wildlife or score benefit.
import {legacyViewpoints,legacyViewpointProfile} from "../src/v4LegacyViewpoints.js";
import {cropSite,crops,habitatTick,validHabitatImprovement,improveHabitat,habitatEffect,habitatAttraction,habitatGrazing,habitatRest,habitatNutrition} from "../src/v4Habitat.js";
import {configure} from "../src/farm.js";
import {toggleRefuge,validPropertyExtension,mayFire} from "../src/v4PropertyManagement.js";
import {recordCameraVisit,attachCameraPhoto,validCameraHistory,cameraHistoryEntries} from "../src/v4CameraHistory.js";
import {cameraActivity,farmCensus,familyOf} from "../src/v4FarmEvidence.js";
import {calendar} from "../src/population.js";
import {validGenes} from "../src/genetics.js";
import {species as canonicalSpecies} from "../src/game.js";
import {localCalendar} from "../src/v4RegionalCalendar.js";
const nat=n=>Number.isSafeInteger(n)&&n>=0;
const finite=n=>typeof n==="number"&&Number.isFinite(n);
const text=s=>typeof s==="string"&&s.length>0;
const sha=s=>typeof s==="string"&&/^[a-f0-9]{40}$/.test(s);
const seed=s=>typeof s==="string"&&/^[a-f0-9]{32}$/.test(s);
const point=p=>finite(p?.x)&&finite(p?.z);
const own=(o,k)=>Object.prototype.hasOwnProperty.call(o??{},k);
const copy=x=>JSON.parse(JSON.stringify(x));
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const in01=n=>finite(n)&&n>=0&&n<=1;
const freeze=x=>{if(x&&typeof x==="object"){Object.values(x).forEach(freeze);Object.freeze(x);}return x;};
const region=6,regionId="reserve",version=1,proofCommit="171cebacb3b50f7aa5be33b037a5818e2dd96b19";
function verified(fn,...args){try{return typeof fn==="function"&&fn(...args)===true;}catch{return false;}}
function diskOK(p,terrain,r){
 return point(p)&&p.radius===r&&nat(p.samples)&&p.samples>=97&&p.dry===true&&finite(p.minObstacleGap)&&p.minObstacleGap>=.35&&
  finite(p.relief)&&p.relief>=0&&p.relief<=.8&&Math.abs(p.x)+r+1<=terrain.half&&p.z-r>=-terrain.far+1&&p.z+r<=0;
}
// Build-owned actual browser physical query. Never infer crop permission
// from an Ohio slot number or authored mission label. Ordinary Free Hunt
// stable viewpoint IDs are distinct from authored campaign site ordering.
export function reservePropertyConfig(proof){
 if(proof?.region!==regionId||!sha(proof.sourceCommit)||proof.sourceCommit!==proofCommit||proof.source!=="actual Three world physical query"||
    proof.releaseReady!==false||!Array.isArray(proof.result)||proof.result.length!==6)return null;
 const canonical=legacyViewpoints(region),seen=new Set(),sites=[];
 for(const row of proof.result){
  const site=canonical[row.index],profile=site&&legacyViewpointProfile(region,site.id),terrain=profile?.terrain;
  if(!site||!terrain||row.siteId!==site.id||row.habitat!==site.habitat||seen.has(site.id)||row.index!==sites.length||
    !point(row.pose)||!finite(row.pose.yaw)||Math.abs(row.pose.x)>terrain.half||row.pose.z>0||row.pose.z< -terrain.far||
    (row.index!==0&&row.pose.checkedSightline!==true)||!diskOK(row.cover,terrain,1.25))return null;
  if(row.crop!==null&&(!cropSite(row.index)||site.id!=="reserve.meadow-shoulder"||!diskOK(row.crop,terrain,2)||
    Math.hypot(row.cover.x-row.crop.x,row.cover.z-row.crop.z)<row.cover.radius+row.crop.radius+.35))return null;
  if(row.bank!==null&&(site.id!=="reserve.pond-side-lane"||!point(row.bank.dry)||!point(row.bank.wet)||
    row.bank.dryVerified!==true||row.bank.wetVerified!==true||!finite(row.bank.distance)||row.bank.distance>45||
    Math.hypot(row.bank.dry.x-row.bank.wet.x,row.bank.dry.z-row.bank.wet.z)>.8))return null;
  seen.add(site.id);
  sites.push({id:site.id,index:site.index,label:site.label,habitat:site.habitat,cover:copy(row.cover),crop:copy(row.crop),bank:copy(row.bank)});
 }
 return freeze({version,region,regionId,sourceCommit:proof.sourceCommit,reviewOnly:true,releaseAuthorized:false,sites});
}
function draftPlot(){return {blind:false,stand:false,corn:false,feeder:false,camera:false,log:[]};}
export function newReservePropertyDraft(config,account){
 if(config?.region!==region||config.reviewOnly!==true||config.releaseAuthorized!==false||config.sites?.length!==6||
    !account?.wildlife?.regions?.[region])return null;
 return {version,regionId,sourceCommit:config.sourceCommit,siteIds:config.sites.map(s=>s.id),site:0,
  reviewOnly:true,owned:false,plots:config.sites.map(draftPlot)};
}
function validPropertyDraft(d,config,w){
 const tick=w&&habitatTick(w);
 if(!d||!config||!nat(tick)||!finite(w.seconds)||w.seconds<0||d.version!==version||d.regionId!==regionId||d.sourceCommit!==config.sourceCommit||
    d.reviewOnly!==true||d.owned!==false||!same(d.siteIds,config.sites.map(s=>s.id))||!validPropertyExtension(d)||
    d.plots.length!==config.sites.length||own(d,"annex")||!validCameraHistory(d.cameraHistory,w.seconds,tick,d.plots.length))return false;
 if(!d.plots.every((p,i)=>p.blind===false&&p.stand===false&&p.corn===false&&p.feeder===false&&typeof p.camera==="boolean"&&
    Array.isArray(p.log)&&p.log.length===0&&validHabitatImprovement(p.habitat,tick,i)&&(!p.habitat?.crop||!!config.sites[i].crop)&&
    (p.habitat?.cover===undefined||!!config.sites[i].cover)&&Object.keys(p).every(k=>["blind","stand","corn","feeder","camera","log","habitat","refuge"].includes(k))))return false;
 const groups=w.regions?.[region]??{},known=new Map();
 for(const [name,group] of Object.entries(groups))for(const a of group)known.set(a.seed,{name,sex:a.sex,born:a.born});
 return Object.entries(d.cameraHistory??{}).every(([id,x])=>{
  const current=known.get(id),prior=w.lineage?.[id],truth=current??(prior?{name:prior.species,sex:prior.sex,born:prior.born}:null);
  return own(groups,x.species)&&(!truth||truth.name===x.species&&truth.sex===x.sex&&x.visits.every(v=>v.tick-v.ageMonths===truth.born));
 }); // photos use the same canonical existing exposure/time/size budget
}
const lookup=(config,id)=>config?.sites?.find(s=>s.id===id)??null;
function facade(w,draft){return {seconds:w.seconds,...(w.bioSeconds===undefined?{}:{bioSeconds:w.bioSeconds}),farm:draft};}
export function proposeReservePropertyChange({account,config,draft,siteId,operation}={}){
 const w=account?.wildlife,site=lookup(config,siteId);
 if(!site||!validPropertyDraft(draft,config,w))return null;
 const next=copy(draft),f=facade(w,next);next.site=site.index;
 let ok=false;
 if(operation==="camera"){configure(f,site.index,"camera");ok=next.plots[site.index].camera!==draft.plots[site.index].camera;}
 else if(operation==="refuge")ok=toggleRefuge(next,site.index);
 else if(operation==="cover"||operation==="clearCover"){
  if(!site.cover)return null;ok=improveHabitat(f,site.index,operation);
 }else if(operation==="clearCrop"||own(crops,operation)){
  if(!site.crop||!cropSite(site.index))return null;ok=improveHabitat(f,site.index,operation);
 }
 // Corn/feeder/stand/blind geometry and inventory integration are not
 // inferred from Ohio positions. There is no annex or new economy here.
 if(!ok||!validPropertyDraft(next,config,w))return null;
 return next;
}
export function reservePropertyView({account,config,draft,siteId}={}){
 const w=account?.wildlife,site=lookup(config,siteId);
 if(!site||!validPropertyDraft(draft,config,w))return null;
 const plot=draft.plots[site.index],tick=habitatTick(w),effect=habitatEffect(plot,tick);
 return {siteId,label:site.label,habitat:site.habitat,reviewOnly:true,active:false,owned:false,
  naturalWater:!!site.bank,cropCompatible:!!site.crop,crop:plot.habitat?.crop??null,cropReady:effect.cropReady,coverReady:effect.coverReady,
  forage:effect.forage,shelter:effect.shelter,camera:plot.camera,refuge:plot.refuge===true,proposedMayFire:mayFire(draft,site.index),
  activity:cameraActivity(draft.cameraHistory,draft.plots.length,tick)[site.index]};
}
export function reserveHabitatPreview({account,config,draft,siteId,hunger,temper,daylight,grazing,rest}={}){
 const w=account?.wildlife,site=lookup(config,siteId);
 if(!site||!validPropertyDraft(draft,config,w)||![hunger,temper,grazing,rest].every(in01)||typeof daylight!=="boolean")return null;
 const plot=draft.plots[site.index],tick=habitatTick(w);
 return {siteId,reviewOnly:true,attraction:habitatAttraction(plot,tick,hunger,temper,daylight),
  grazing:habitatGrazing(plot,tick,grazing),rest:habitatRest(plot,tick,rest),
  guaranteedEncounter:false,guaranteedTrophy:false};
}
function liveResident(w,actor,roster){
 const r=actor?.record,g=actor?.genes,name=actor?.spec?.name;
 if(!Array.isArray(roster)||!roster.includes(actor?.spec)||!Array.isArray(w?.regions?.[region]?.[name])||
    !w.regions[region][name].includes(r)||!seed(r?.seed)||r.seed!==g?.seed||r.dna!==g.dna||r.sex!==g.sex||
    !validGenes(g)||actor.paid||actor.naturalLoss||["down","departed","despawned"].includes(actor.mode))return null;
 return r;
}
// Actual completed grazing visit only; no mutation, no per-frame bonus.
// Final source callback must confirm a unique new visit using existing route
// simulation. Future live caller applies at most once in that same event.
export function proposeReserveNutrition({account,config,draft,siteId,actor,roster,visit,verifyVisit}={}){
 const w=account?.wildlife,site=lookup(config,siteId),r=liveResident(w,actor,roster),tick=w&&habitatTick(w);
 if(!site?.crop||!r||!validPropertyDraft(draft,config,w)||visit?.identity!==r.seed||visit.siteId!==siteId||visit.tick!==tick||
    visit.kind!=="grazing"||visit.completed!==true||!text(visit.eventId)||!point(actor.root?.position)||
    Math.hypot(actor.root.position.x-site.crop.x,actor.root.position.z-site.crop.z)>site.crop.radius||
    !verified(verifyVisit,visit,actor)||!in01(r.nutrition))return null;
 const delta=habitatNutrition(draft.plots[site.index],tick);
 return {identity:r.seed,eventId:visit.eventId,before:r.nutrition,after:Math.min(1,r.nutrition+delta),reviewOnly:true};
}
// Record an actual camera exposure via the canonical history API. The
// staged adapter never generates an exposure or a picture from a sighting.
export function proposeReserveCameraVisit({account,config,draft,siteId,actor,roster,exposure,verifyExposure}={}){
 const w=account?.wildlife,site=lookup(config,siteId),r=liveResident(w,actor,roster),tick=w&&habitatTick(w);
 if(!site||!r||!validPropertyDraft(draft,config,w)||!draft.plots[site.index].camera||exposure?.identity!==r.seed||
    exposure.siteId!==siteId||exposure.tick!==tick||!finite(exposure.at)||exposure.at<0||exposure.at>w.seconds||
    !finite(exposure.entered)||exposure.entered>exposure.at||!verified(verifyExposure,exposure,actor))return null;
 const next=copy(draft),prior=next.cameraHistory?.[r.seed];
 if(prior&&prior.species!==actor.spec.name)return null;
 if(!recordCameraVisit(next,r,site.index,exposure.at,exposure.entered,tick))return null;
 next.cameraHistory[r.seed].species=actor.spec.name;
 if(!validPropertyDraft(next,config,w))return null;
 return next;
}
// Future callback must independently witness the actual renderer's frame
// during the exact existing exposure. Canonical photo budget/time and
// selected-site rules are reused, never generate a photo from a sighting.
export function proposeReserveCameraPhoto({account,config,draft,siteId,identity,entered,at,photo,verifyCapture}={}){
 const w=account?.wildlife,site=lookup(config,siteId);
 if(!site||!validPropertyDraft(draft,config,w)||draft.site!==site.index||!seed(identity)||!finite(at)||at>w.seconds||
    !verified(verifyCapture,{siteId,identity,entered,at,photo}))return null;
 const next=copy(draft);
 if(!attachCameraPhoto(next,identity,site.index,entered,at,photo)||!validPropertyDraft(next,config,w))return null;
 return next;
}
export function reserveCameraArchive({account,config,draft}={}){
 const w=account?.wildlife;
 if(!validPropertyDraft(draft,config,w))return [];
 return cameraHistoryEntries(draft).map(row=>({...row,species:draft.cameraHistory[row.seed].species,
  status:"recorded exposure only",visits:row.visits.map(v=>({...v,siteId:config.sites[v.site].id}))}));
}
// Actual current simulated population census, not an observation from glass
// or a guess at exact hidden trophies. Only generic farmCensus totals/sex
// counts are shared; Ohio Whitetail mature bins are not reused for Elk/Moose.
export function captureReserveCensus(account,roster){
 const w=account?.wildlife,tick=w&&calendar(w).tick;
 if(!w?.regions?.[region]||!nat(tick)||!Array.isArray(roster)||!Array.isArray(account.harvests))return null;
 const rows=[],ids=new Set();
 for(const spec of roster){
  const group=w.regions[region][spec.name],c=farmCensus(group,tick);
  if(!c||group.some(a=>ids.has(a.seed)||!in01(a.nutrition)||!in01(a.health)||!Array.isArray(a.parents)||a.parents.length>2||a.parents.some(p=>!seed(p))))return null;
  group.forEach(a=>ids.add(a.seed));
  const mean=key=>group.length?group.reduce((n,a)=>n+a[key],0)/group.length:null;
  rows.push({species:spec.name,total:c.total,male:c.male,female:c.female,meanHealth:mean("health"),meanNutrition:mean("nutrition"),
   residents:group.map(a=>({identity:a.seed,sex:a.sex,born:a.born,parents:[...(a.parents??[])]})).sort((a,b)=>a.identity.localeCompare(b.identity))});
 }
 if(rows.length!==Object.keys(w.regions[region]).length)return null;
 return {regionId,tick,local:localCalendar(tick,region),archiveCount:account.harvests.length,rows,source:"actual simulated resident census"};
}
// Ohio population advance already records complete annual events, but
// non-Ohio does not. A snapshot comparison is intentionally PARTIAL: no
// fictional net balance transformed into exact births/arrivals/departures.
export function compareReserveCensuses({opening,closing,account,roster}={}){
 const actual=captureReserveCensus(account,roster);
 if(!opening||!closing||!actual||!same(actual,closing)||opening.regionId!==regionId||opening.source!=="actual simulated resident census"||!nat(opening.tick)||opening.tick>=closing.tick||
    !nat(opening.archiveCount)||opening.archiveCount>closing.archiveCount||opening.rows?.length!==closing.rows.length||
    new Set(opening.rows.map(r=>r.species)).size!==opening.rows.length)return null;
 const rows=[],w=account.wildlife;
 for(const end of closing.rows){
  const start=opening.rows.find(x=>x.species===end.species);
  if(!start||!nat(start.total)||!nat(start.male)||!nat(start.female)||start.male+start.female!==start.total||!Array.isArray(start.residents)||start.residents.length!==start.total||
    start.residents.filter(a=>a.sex==="Male").length!==start.male||start.residents.filter(a=>a.sex==="Female").length!==start.female||
    new Set(start.residents.map(a=>a.identity)).size!==start.residents.length||start.residents.some(a=>!seed(a.identity)||!Number.isSafeInteger(a.born)||a.born>opening.tick||!["Male","Female"].includes(a.sex)||!Array.isArray(a.parents)||a.parents.some(p=>!seed(p))))return null;
  const before=new Map(start.residents.map(a=>[a.identity,a])),after=new Map(end.residents.map(a=>[a.identity,a]));
  const retained=end.residents.filter(a=>before.has(a.identity));
  if(retained.some(a=>a.sex!==before.get(a.identity).sex||a.born!==before.get(a.identity).born||!same(a.parents,before.get(a.identity).parents)))return null;
  const added=end.residents.filter(a=>!before.has(a.identity)),missing=start.residents.filter(a=>!after.has(a.identity));
  const reports=account.harvests.slice(opening.archiveCount,closing.archiveCount).filter(r=>r.c===region&&!r.legend&&!r.expansionTrophy&&!r.requiredLegacyTrophy&&
     nat(r.id)&&canonicalSpecies[r.id]?.name===end.species&&roster.includes(canonicalSpecies[r.id])&&validGenes(r.genes));
  // Canonical report index, exact opening resident ID/sex, archived recorded
  // age bounded by the observed interval. No lineage guess or partial roster.
  const recovered=new Set(reports.filter(r=>missing.some(a=>a.identity===r.genes.seed&&a.sex===r.genes.sex&&
    r.genes.age>=Math.floor((opening.tick-a.born)/12*10)/10&&r.genes.age<=Math.floor((closing.tick-a.born)/12*10)/10)).map(r=>r.genes.seed));
  const knownDepartures=missing.filter(a=>!recovered.has(a.identity)&&w.lineage?.[a.identity]?.species===end.species&&
   ["departed","predated"].includes(w.lineage[a.identity].status)&&w.lineage[a.identity].at>opening.tick&&w.lineage[a.identity].at<=closing.tick);
  rows.push({species:end.species,opening:start.total,closing:end.total,retained:retained.length,newResidentsAtClosing:added.length,
   newResidentsBornDuringInterval:added.filter(a=>a.born>opening.tick).length,missingOpeningResidents:missing.length,
   knownRecoveredOpeningResidents:recovered.size,knownDepartedOpeningResidents:knownDepartures.length,
   unresolvedMissing:missing.length-recovered.size-knownDepartures.length,meanHealth:end.meanHealth,meanNutrition:end.meanNutrition,
   snapshotBalance:start.total+added.length-missing.length===end.total});
 }
 return {regionId,fromTick:opening.tick,toTick:closing.tick,period:closing.tick-opening.tick===12?"annual-snapshot":"partial-snapshot",
   coverage:"snapshot-only",eventComplete:false,rows,reviewOnly:true,releaseAuthorized:false};
}
export function reserveRecordedFamily(account,name,identity){
 const w=account?.wildlife,group=w?.regions?.[region]?.[name];if(!Array.isArray(group)||!seed(identity))return null;
 const history=Object.fromEntries(Object.entries(w.lineage??{}).filter(([,r])=>r.species===name));
 return familyOf(group,history,identity,calendar(w).tick);
}
