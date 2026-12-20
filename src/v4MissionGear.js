// Pure advisory/mandatory equipment policy. Catalog item IDs belong to the
// actual playable equipment registry; the UI and launch guard share this check.
const id=x=>typeof x==="string"&&x.length>0;
export function checkMissionGear(requirements,loadout,registry){
 if(!Array.isArray(requirements)||!Array.isArray(registry)||!loadout||
    !Array.isArray(loadout.owned)||!Array.isArray(loadout.equipped))return null;
 if(!Array.from(registry).every(x=>id(x?.id)&&x.playable===true&&id(x.kind))||
    new Set(registry.map(x=>x.id)).size!==registry.length)return null;
 const results=[];
 for(const req of requirements){
   if(!req||!id(req.kind)||!["required","recommended"].includes(req.level)||
      (req.item!==undefined&&!id(req.item)))return null;
   const candidates=registry.filter(item=>item.kind===req.kind&&(req.item===undefined||item.id===req.item));
   const owned=candidates.filter(item=>loadout.owned.includes(item.id));
   const selected=owned.find(item=>loadout.equipped.includes(item.id));
   results.push({kind:req.kind,level:req.level,satisfied:!!selected,
     reason:selected?"ready":owned.length?"equip":candidates.length?"obtain":"not-implemented",
     items:owned.length?owned.map(x=>x.id):candidates.map(x=>x.id)});
 }
 return {allowed:results.every(r=>r.level!=="required"||r.satisfied),results};
}
// An unfinished mandatory class must not be advertised as a playable launch.
export function canExposeMission(requirements,registry){
 if(!Array.isArray(requirements)||!Array.isArray(registry))return false;
 return requirements.every(r=>r.level!=="required"||
   registry.some(x=>x?.playable===true&&x.kind===r.kind&&(r.item===undefined||x.id===r.item)));
}
