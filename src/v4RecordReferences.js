// Verified public reference data, not game score thresholds. A B&C score is
// never automatically comparable to the game's geometry index.
const bc="https://www.boone-crockett.org/";
const entry=(id,species,subspecies,category,inches,year,source,origin="hunter")=>Object.freeze({
 id,species,subspecies,category,method:"bc-final",unit:"in",value:inches,year,
 source:bc+source,origin,kind:"world-record",verifiedOn:"2026-12-20"
});
export const documentedRecords=Object.freeze([
 entry("bc-whitetail-typical","Whitetail","standard","typical",213.625,1993,"bc-worlds-records-typical-whitetail-deer"),
 entry("bc-whitetail-nontypical","Whitetail","standard","non-typical",333.875,1981,"bc-worlds-record-non-typical-whitetail-deer","picked-up"),
 entry("bc-mule-typical","Mule","Rocky Mountain","typical",226.5,1972,"bc-worlds-record-typical-mule-deer"),
 entry("bc-mule-nontypical","Mule","Rocky Mountain","non-typical",355.25,1926,"bc-worlds-record-non-typical-mule-deer"),
 entry("bc-elk-typical","Elk","American","typical",442.625,1968,"bc-worlds-record-typical-american-elk"),
 entry("bc-elk-nontypical","Elk","American","non-typical",478.625,2008,"boone-and-crockett-club-confirms-new-worlds-record-non-typical-american-elk"),
 entry("bc-moose-canada","Moose","Canada","standard",242,1980,"bc-worlds-record-canada-moose"),
 entry("bc-moose-alaska-yukon","Moose","Alaska-Yukon","standard",266.5,2010,"new-bc-worlds-record-alaska-yukon-moose"),
 entry("bc-moose-shiras","Moose","Shiras","standard",205.5,1952,"bc-worlds-record-shiras-moose")
]);
export function findRecord({species,subspecies,category,method,unit}={}){
 return documentedRecords.find(r=>r.species===species&&r.subspecies===subspecies&&
  r.category===category&&r.method===method&&r.unit===unit)??null;
}
export function compareRecord(measurement){
 const record=findRecord(measurement);
 if(!record||typeof measurement?.value!=="number"||!Number.isFinite(measurement.value)||measurement.value<0)return null;
 return {recordId:record.id,reference:record.value,fraction:measurement.value/record.value,source:record.source};
}
// NWTF scoring method is a separate unit system. Only complete physically
// measured beard and spur lists can produce a score; no guesses for old plaques.
export const turkeyScoringSource="https://www.nwtf.org/the-lifestyle/turkey-records-home";
export function turkeyScore({weightLb,spurInches,beardInches}={}){
 const valid=n=>typeof n==="number"&&Number.isFinite(n)&&n>=0;
 if(!valid(weightLb)||weightLb<=0||!Array.isArray(spurInches)||spurInches.length!==2||
  !Array.from(spurInches).every(valid)||!Array.isArray(beardInches)||!Array.from(beardInches).every(valid))return null;
 const sum=a=>a.reduce((n,x)=>n+x,0);
 return {method:"nwtf",value:weightLb+10*sum(spurInches)+2*sum(beardInches),
   category:beardInches.filter(n=>n>0).length>1?"multiple-beards":"standard"};
}
