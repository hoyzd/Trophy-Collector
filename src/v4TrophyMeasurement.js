// Rarity measurement families are separate. Only measurements supplied by
// confirmed render/harvest geometry are eligible. No legacy score fallback.
const positive=n=>typeof n==="number"&&Number.isFinite(n)&&n>0;
const text=x=>typeof x==="string"&&x.length>0;
export function trophyMeasurement(phenotype,cohort){
 if(!text(phenotype?.identity)||!text(phenotype.species)||!text(cohort))return null;
 const m=phenotype.metrics;
 if(m&&[m.total,m.spread,m.mass,m.difference].every(n=>Number.isFinite(n)&&n>=0)&&m.total>0){
  const value=m.total+.42*m.spread+.9*m.mass-.24*m.difference;
  return {species:phenotype.species,cohort,method:"geometry-raw-v1",value,identity:phenotype.identity};
 }
 // Body-only species may use actual model dimensions. A mass value inferred
 // from DNA or a generic rarity roll is not enough to invent a visible trophy.
 const b=phenotype.body;
 if(b?.measured===true&&positive(b.lengthCm)&&positive(b.heightCm)&&positive(b.widthCm)){
  return {species:phenotype.species,cohort,method:"body-volume-proxy-v1",
    value:b.lengthCm*b.heightCm*b.widthCm,identity:phenotype.identity};
 }
 return null;
}
export function captureBodyDimensions(phenotype,rendered){
 if(!text(phenotype?.identity)||!text(phenotype.bodyVersion)||rendered?.identity!==phenotype.identity||
    rendered.bodyVersion!==phenotype.bodyVersion||rendered.measured!==true||
    ![rendered.lengthCm,rendered.heightCm,rendered.widthCm].every(positive))return null;
 return {...phenotype,body:{measured:true,lengthCm:rendered.lengthCm,heightCm:rendered.heightCm,widthCm:rendered.widthCm}};
}
