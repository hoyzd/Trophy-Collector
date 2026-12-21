import {cameraActivity} from "./v4FarmEvidence.js";
import {habitatEffect} from "./v4Habitat.js";
// Permanent optional expansion. Six existing sites and their indices remain fixed.
export const baseSites=6;
export const expansion=Object.freeze({id:"northwoods",name:"Northwoods annex",acres:80,price:7500,sites:[6,7]});
export const ownedSites=farm=>farm?.annex===true?8:baseSites;
export const ownedAcres=(farm,base)=>base+(farm?.annex===true?expansion.acres:0);
const nat=n=>Number.isSafeInteger(n)&&n>=0;
const siteOK=(farm,site)=>nat(site)&&site<ownedSites(farm)&&Array.isArray(farm?.plots)&&site<farm.plots.length;
const seed=s=>typeof s==="string"&&/^[a-f0-9]{32}$/.test(s);
const freshPlot=()=>({blind:false,stand:false,corn:false,feeder:false,camera:false,log:[]});
export function buyAnnex(account,w){
 const f=w?.farm;
 if(account?.wildlife!==w||!f||f.annex!==undefined||f.plots?.length!==baseSites||!nat(account.credits)||account.credits<expansion.price)return false;
 account.credits-=expansion.price;f.annex=true;f.plots.push(freshPlot(),freshPlot());return true;
}
export function validPropertyExtension(f){
 return !!f&&(f.annex===undefined||f.annex===true)&&Array.isArray(f.plots)&&
 (f.annex?f.plots.length===8:f.plots.length===6||f.plots.length===4)&&siteOK(f,f.site)&&
 f.plots.every(p=>p&& (p.refuge===undefined||p.refuge===true))&&f.plots.filter(p=>p.refuge).length<=Math.floor(f.plots.length/2);
}
export const isRefuge=(farm,site)=>siteOK(farm,site)&&farm.plots[site]?.refuge===true;
export function toggleRefuge(farm,site){
 if(!siteOK(farm,site)||!farm.plots[site])return false;
 const p=farm.plots[site];
 if(p.refuge){delete p.refuge;return true;}
 if(farm.plots.filter(p=>p.refuge).length>=Math.floor(farm.plots.length/2))return false;
 p.refuge=true;return true;
}
export const refugePreference=(plot,temper,edge)=>plot?.refuge?1+.65*temper+(edge?0:.65):1;
export const mayFire=(farm,site)=>siteOK(farm,site)&&!isRefuge(farm,site);
// Monthly ground cover and stream surface offsets, in game units.
// Width and banks remain fixed so stored routes do not move.
export function seasonalSurface(tick){
 if(!nat(tick))return null;
 const m=tick%12;
 return {snow:[.82,.65,.17,0,0,0,0,0,0,0,.16,.65][m],water:[.025,.035,.065,.08,.065,.035,.012,-.018,-.025,-.012,.015,.025][m], foliage:[.24,.26,.46,.72,.93,1,1,.96,.83,.57,.36,.26][m]};
}
// Evidence is displayed only around the actual camera site, not a fabricated GPS track.
export function activityMap(history,coordinates,tick){
 const rows=cameraActivity(history,coordinates.length,tick),peak=Math.max(1,...rows.map(r=>r.visits));
 return rows.filter(r=>r.visits>0).map(r=>({...r,x:coordinates[r.site][0],y:coordinates[r.site][1],strength:r.visits/peak}));
}
export function habitatSnapshot(w,tick){
 if(!nat(tick)||!Array.isArray(w?.farm?.plots))return null;
 const rows=w.farm.plots.map(p=>habitatEffect(p,tick));
 return {tick,sites:rows.length,planted:w.farm.plots.filter(p=>p.habitat?.crop).length,established:rows.filter(r=>r.cropReady).length,
  cover:rows.filter(r=>r.coverReady).length,refuges:w.farm.plots.filter(p=>p.refuge).length,forage:Math.round(rows.reduce((n,r)=>n+r.forage,0)*100)};
}
export function validHabitatSnapshot(v,tick){
 return v===undefined||!!v&&nat(v.tick)&&v.tick<=tick&&[4,6,8].includes(v.sites)&&["planted","established","cover","refuges"].every(k=>nat(v[k])&&v[k]<=v.sites)&&v.established<=v.planted&&nat(v.forage)&&v.forage<=100*v.sites;
}
export function validQuality(v){
 return v===undefined||!!v&&nat(v.count)&&v.count<=1000000&&Number.isFinite(v.total)&&v.total>=0&&Number.isFinite(v.best)&&v.best>=0&&v.best<=v.total;
}
export function recordQuality(w,report,tick){
 const row=w?.farmReports?.at(-1),g=report?.genes;
 if(!row||row.year!==Math.floor(tick/12)||report.c!==7||report.legend||g?.sex!=="Male"||!g.farmRack||!Number.isFinite(g.score)||g.score<=0)return false;
 const q=row.quality??={count:0,total:0,best:0};
 q.count++;q.total+=g.score;q.best=Math.max(q.best,g.score);return true;
}
export function captureHabitat(w,tick){
 const row=w?.farmReports?.at(-1),v=habitatSnapshot(w,tick);
 if(!row||!v||row.year!==Math.floor(tick/12))return false;
 row.habitat=v;return true;
}
// Keep only genuine contact evidence. Pending fatal flights already retain
// their original site. Nonfatal wounds disclose only their last contact site.
export function recoveryCases(w){
 const herd=w?.regions?.[7]?.Whitetail??[],farm=w?.farm;
 return herd.filter(a=>seed(a.seed)&&a.injury&&Number.isFinite(a.injury.at)&&a.injury.at<=w.seconds)
 .map(a=>({seed:a.seed,site:a.injury.pendingTag?a.trip?.site:a.injury.site,at:a.injury.at,pending:!!a.injury.pendingTag}))
 .filter(a=>siteOK(farm,a.site)).sort((a,b)=>Number(b.pending)-Number(a.pending)||b.at-a.at||a.seed.localeCompare(b.seed));
}
