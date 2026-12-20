// Stable field estimates from an identified animal's visible phenotype.
// Actual archive measurements are never returned by this field-only API.
const finite=n=>typeof n==="number"&&Number.isFinite(n)&&n>=0;
const clamp=(n,lo,hi)=>Math.min(hi,Math.max(lo,n));
function noise(seed,key){
 let h=2166136261;
 for(const c of seed+"/"+key)h=Math.imul(h^c.charCodeAt(0),16777619);
 return (h>>>0)/4294967295*2-1;
}
function estimate(value,identity,key,quality,step){
 if(!finite(value))return undefined;
 const error=(.21-.17*quality)*Math.max(value,step);
 const center=Math.max(0,Math.round((value+noise(identity,key)*error)/step)*step);
 // The displayed interval always includes the actual value, with a minimum
 // nonzero width even after extended glassing.
 const radius=Math.max(step,Math.ceil((error+step/2)/step)*step);
 return {low:Math.max(0,center-radius),high:center+radius};
}
export function binocularProfile(phenotype,observation){
 if(typeof phenotype?.identity!=="string"||!phenotype.identity||!observation||
    observation.identified!==true||!finite(observation.distanceM)||
    !finite(observation.seconds)||!finite(observation.optics)||
    !finite(observation.visibility)||!Array.isArray(observation.visible))return null;
 const visible=new Set(observation.visible);
 const distance=observation.distanceM;
 const quality=clamp(observation.visibility,0,1)*
   clamp(observation.seconds/5,0,1)*
   clamp(observation.optics,0,1)*
   clamp(1-distance/500,.1,1);
 const id=phenotype.identity;
 const result={species:phenotype.species,quality:Math.round(quality*100)/100};
 if(visible.has("sex")&&typeof phenotype.sex==="string")result.sex=phenotype.sex;
 if(visible.has("coat")&&typeof phenotype.surface?.coat==="string")result.coat=phenotype.surface.coat;
 if(visible.has("marks")&&Array.isArray(phenotype.marks))result.marks=[...phenotype.marks];
 const fields=[
   ["age","ageYears",phenotype.age,1],
   ["weight","weightKg",phenotype.storedWeightKg,2],
   ["length","lengthCm",phenotype.metrics?.length,5],
   ["spread","spreadCm",phenotype.metrics?.spread,5],
   ["points","points",phenotype.metrics?.points,1],
   ["rack","rackInches",phenotype.rackInches,5]
 ];
 for(const [visibility,key,value,step] of fields){
   if(!visible.has(visibility))continue;
   const range=estimate(value,id,key,quality,step);
   if(range)result[key]=range;
 }
 if(visible.has("distance"))result.distanceM=observation.rangefinder===true?
   {low:Math.round(distance),high:Math.round(distance)}:estimate(distance,id,"distance",quality,5);
 return result;
}
