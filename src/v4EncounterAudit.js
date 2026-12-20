// Compare unique animals with repeated encounters. A player repeatedly
// glassing one exceptional animal must not inflate population rarity rates.
const text=x=>typeof x==="string"&&x.length>0;
export function auditEncounters(events,{species,cohort}={}){
 if(!Array.isArray(events)||!text(species)||!text(cohort))return null;
 const byTier=Array(7).fill(0),uniqueByTier=Array(7).fill(0),seen=new Map(),eventIds=new Set();
 let count=0,conflicts=0;
 for(const e of events){
  if(!e||e.species!==species||e.cohort!==cohort)continue;
  if(!text(e.eventId)||!text(e.identity)||!Number.isInteger(e.tier)||e.tier<0||e.tier>6||
     !Number.isFinite(e.time)||eventIds.has(e.eventId))return null;
  eventIds.add(e.eventId);count++;byTier[e.tier]++;
  const previous=seen.get(e.identity);
  if(previous&&previous.tier!==e.tier)conflicts++;
  // Count the earliest eligible sighting only; later sightings can change
  // after a season, injury or recovery without silently rewriting history.
  if(!previous||e.time<previous.time)seen.set(e.identity,{tier:e.tier,time:e.time});
 }
 for(const e of seen.values())uniqueByTier[e.tier]++;
 return {species,cohort,encounters:count,uniqueAnimals:seen.size,byTier,uniqueByTier,conflicts};
}
export function proportionInterval(successes,total){
 if(!Number.isSafeInteger(successes)||!Number.isSafeInteger(total)||successes<0||total<=0||successes>total)return null;
 const p=successes/total,z=1.96,d=1+z*z/total;
 const center=(p+z*z/(2*total))/d,r=z*Math.sqrt((p*(1-p)+z*z/(4*total))/total)/d;
 return {estimate:p,low:Math.max(0,center-r),high:Math.min(1,center+r)};
}
