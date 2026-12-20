// A mission may count only a recovered record, not a preview or UI selection.
function key(item){
 if(typeof item?.genes?.seed!=="string"||!item.genes.seed||![-1,1].includes(item.side)||!Number.isSafeInteger(item.season)||
    typeof item.species!=="string"||!item.species)return null;
 return "shed/"+item.genes.seed+"/"+item.season+"/"+item.side;
}
const index=x=>Number.isSafeInteger(x)&&x>=0;
export function shedProof(world,item,{sessionId,region,site}={}){
 const evidenceId=key(item);
 if(!evidenceId||typeof sessionId!=="string"||!sessionId||!index(region)||!index(site)||!Array.isArray(world?.sheds))return null;
 const saved=world.sheds.find(s=>key(s)===evidenceId&&Number.isSafeInteger(s.date)&&s.date>=0&&s.species===item.species&&s.c===region&&s.site===site);
 if(!saved)return null;
 return {id:evidenceId,evidenceId,kind:"shed",sessionId,region,site,species:saved.species,animalId:saved.genes.seed};
}
// A single selection rule for the binocular highlight and collection button.
export function selectVisibleShed(entries,project,unblocked=()=>true){
 let best=.57,focused=null;
 for(const [item,mesh] of entries){
  const p=project(mesh);
  if(!p||![p.x,p.y,p.z].every(Number.isFinite)||p.z< -1||p.z>=1)continue;
  const d=Math.hypot(p.x,p.y);
  if(d>=best||!unblocked(mesh))continue;
  best=d;focused=item;
 }
 return focused;
}
