// Optional plot improvements; all bonuses are bounded game ecology values.
// Time uses the biological month, never the device clock.
export const crops=Object.freeze({
  clover:Object.freeze({label:"Clover",establish:2,forage:[.1,.1,.3,.8,1,1,1,.9,.8,.6,.3,.1]}),
  brassica:Object.freeze({label:"Brassica",establish:3,forage:[.7,.45,.2,.1,.1,.25,.5,.8,1,1,1,.85]}),
});
const nat=n=>Number.isSafeInteger(n)&&n>=0;
export const habitatTick=(w,at=w.seconds)=>Math.floor((w.bioSeconds??at)/30);
export const cropSite=site=>[0,2,4,7].includes(site);
export function validHabitatImprovement(value,tick,site){
  if(value===undefined)return true;
  if(!value||typeof value!=="object"||Array.isArray(value)||!nat(tick))return false;
  if(Object.keys(value).some(k=>!["crop","planted","cover"].includes(k)))return false;
  if(value.cover!==undefined&&(!nat(value.cover)||value.cover>tick))return false;
  if(value.crop===undefined)return value.planted===undefined;
  return cropSite(site)&&Object.hasOwn(crops,value.crop)&&nat(value.planted)&&value.planted<=tick;
}
export function improveHabitat(w,site,kind){
  if(!nat(site)||!w?.farm?.plots?.[site])return false;
  const tick=habitatTick(w),plot=w.farm.plots[site];
  if(!validHabitatImprovement(plot.habitat,tick,site))return false;
  const next={...plot.habitat};
  if(kind==="cover"){
    if(next.cover!==undefined)return false;
    next.cover=tick;
  }else if(kind==="clearCover"){
    if(next.cover===undefined)return false;
    delete next.cover;
  }else if(kind==="clearCrop"){
    if(next.crop===undefined)return false;
    delete next.crop;delete next.planted;
  }else if(cropSite(site)&&Object.hasOwn(crops,kind)){
    if(next.crop===kind)return false;
    next.crop=kind;next.planted=tick;
  }else return false;
  if(Object.keys(next).length)plot.habitat=next;else delete plot.habitat;
  return true;
}
export function habitatEffect(plot,tick){
  const h=plot?.habitat;
  if(!h||!nat(tick))return {forage:0,shelter:0,cropReady:false,coverReady:false};
  const crop=Object.hasOwn(crops,h.crop)?crops[h.crop]:null;
  const cropReady=!!crop&&nat(h.planted)&&tick-h.planted>=crop.establish;
  const coverReady=nat(h.cover)&&tick-h.cover>=3;
  return {forage:cropReady?crop.forage[tick%12]:0,shelter:coverReady?1:0,cropReady,coverReady};
}
// Food attracts hungry animals; cover favors cautious animals at rest.
// Never guarantees a crossing, changes genetics or overrides capacity.
export function habitatAttraction(plot,tick,hunger,temper,daylight){
  const {forage,shelter}=habitatEffect(plot,tick);
  return 1.65*forage*(.25+1.8*hunger)+shelter*(.3+.7*temper)*(daylight?1.2:.45);
}
export function habitatGrazing(plot,tick,base){
  return Math.min(1,base+habitatEffect(plot,tick).forage*.28);
}
export function habitatRest(plot,tick,base){
  return Math.min(.85,base+.22*habitatEffect(plot,tick).shelter);
}
// Applied once on an actual completed grazing visit, not on each frame.
export function habitatNutrition(plot,tick){
  return .018*habitatEffect(plot,tick).forage;
}
