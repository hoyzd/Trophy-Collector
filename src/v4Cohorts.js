// Species and form cohorts prevent juvenile, shed, typical and non-typical
// trophy distributions from being compared as though they were identical.
const ageFloor={Whitetail:3.5,Mule:4,Elk:5,Moose:5,Impala:3,Gazelle:3,Zebra:4,Wildebeest:4,Lion:4,Kudu:4,Eland:4,Warthog:3,Giraffe:6,Buffalo:5,Leopard:4,Waterbuck:4,Lechwe:3,Hippo:8,Crocodile:10,Elephant:18,Oryx:4,Springbok:3,Ostrich:3,Cheetah:3,Rhino:8,Bongo:4,Okapi:4,Duiker:2,Bushpig:3,Sitatunga:3};
export function maturityCohort(species,genes,{generatorVersion=0,subspecies="unassigned"}={}){
 const floor=ageFloor[species];
 if(!floor||!genes||!Number.isFinite(genes.age)||genes.age<floor||
    !["Male","Female"].includes(genes.sex)||!Number.isSafeInteger(generatorVersion)||generatorVersion<0||
    typeof subspecies!=="string"||!subspecies)return null;
 const feature=genes.feature??"body";
 if(feature==="Antler"&&genes.stage!=="Hard")return null;
 const form=feature==="Antler"?(genes.form==="Non-typical"?"non-typical":genes.form==="Typical"?"typical":null):"standard";
 if(!form)return null;
 return {species,subspecies,sex:genes.sex,feature,form,generatorVersion,
  key:[subspecies,genes.sex.toLowerCase(),feature.toLowerCase(),form,"g"+generatorVersion].join("/")};
}
