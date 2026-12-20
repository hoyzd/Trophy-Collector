// One canonical V4 palette. This does not reinterpret legacy rarity numbers.
export const rarityTiers=Object.freeze([
 {name:"Common",color:"#929292",target:.45},
 {name:"Uncommon",color:"#65A66C",target:.30},
 {name:"Rare",color:"#478DD9",target:.15},
 {name:"Super Rare",color:"#A16ADB",target:.07},
 {name:"Legendary",color:"#DC9A35",target:.02},
 {name:"Mythical",color:"#DC5353",target:.009},
 {name:"Once in a Lifetime",color:"#D8BF7C",target:.001}
].map(Object.freeze));
const finite=n=>typeof n==="number"&&Number.isFinite(n);
const text=x=>typeof x==="string"&&x.length>0;
const cutoffs=[.45,.75,.90,.97,.99,.999];
// Calibration uses a mature eligible cohort of measured animals. Each
// observation is a geometry-derived index, not an existing rarity roll.
// Ties are conservatively assigned to the lower tier.
export function calibrateRarity({species,method,cohort,samples,recordFloor}={}){
 if(!text(species)||!text(method)||!text(cohort)||!Array.isArray(samples)||samples.length<1000||
    !Array.from(samples).every(x=>x?.species===species&&x.method===method&&x.cohort===cohort&&finite(x.value)))return null;
 const values=samples.map(x=>x.value).sort((a,b)=>a-b);
 const thresholds=cutoffs.map(p=>values[Math.ceil(p*values.length)-1]);
 // Highest-tier record anchor must be explicit, in the same method and cohort.
 // No real-world record number is invented or implied by a sample percentile.
 const anchored=recordFloor?.species===species&&recordFloor.method===method&&recordFloor.cohort===cohort&&
    finite(recordFloor.value)&&text(recordFloor.source);
 return {species,method,cohort,thresholds,count:values.length,
   recordFloor:anchored?recordFloor.value:null,recordSource:anchored?recordFloor.source:null};
}
export function classifyRarity(measured,calibration){
 if(!measured||!calibration||measured.species!==calibration.species||measured.method!==calibration.method||
    measured.cohort!==calibration.cohort||!finite(measured.value)||!Array.isArray(calibration.thresholds)||
    calibration.thresholds.length!==6||!calibration.thresholds.every((n,i,a)=>finite(n)&&(!i||n>=a[i-1])))return null;
 let tier=calibration.thresholds.filter(n=>measured.value>n).length;
 if(tier===6&&(!finite(calibration.recordFloor)||!text(calibration.recordSource)||measured.value<calibration.recordFloor))tier=5;
 return {tier,name:rarityTiers[tier].name,color:rarityTiers[tier].color,method:measured.method};
}
