// The existing collect() pushes a copied item to wildlife.sheds. A mission
// may count only that recovered record, not ground previews or UI selections.
function key(item){
 if(!item?.genes?.seed||![-1,1].includes(item.side)||!Number.isSafeInteger(item.season)||
    typeof item.species!=="string"||!item.species)return null;
 return "shed/"+item.genes.seed+"/"+item.season+"/"+item.side;
}
export function shedProof(world,item,{sessionId,region,site}={}){
 const evidenceId=key(item);
 if(!evidenceId||typeof sessionId!=="string"||!sessionId||!Array.isArray(world?.sheds))return null;
 const saved=world.sheds.find(s=>key(s)===evidenceId&&Number.isSafeInteger(s.date)&&s.species===item.species);
 if(!saved||saved.c!==region||saved.site!==site)return null;
 return {id:evidenceId,evidenceId,kind:"shed",sessionId,region,site,species:saved.species,animalId:saved.genes.seed};
}
