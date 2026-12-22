// Fictional game inventory foundation. Not a real equipment fitment guide.
// Catalog values are provisional abstract game balance points, not physical
// performance or engineering specifications. No UI is exposed until the
// corresponding visual assets and game effects are implemented and tested.
const define=(id,slot,label,models,price,xp,delta)=>Object.freeze({
 id,slot,label,models:Object.freeze(models),price,xp,delta:Object.freeze(delta)
});
export const gameAttachments=Object.freeze(Object.fromEntries([
 define("scout-field-stock","stock","Frontier field", [0],320,0,{focus:3,agility:-2}),
 define("meridian-trail-stock","stock","Meridian trail", [1,5],380,250,{focus:-2,agility:3}),
 define("woodland-grip","grip","Woodland signature", [9],240,0,{comfort:3,agility:-2}),
 define("timber-grip","grip","Timber signature", [10],280,350,{comfort:2,agility:-1}),
 define("field-grip","grip","Field series", [0,1],180,0,{comfort:2,focus:-1}),
 define("woodland-string","string","Woodland alternate", [9],260,100,{agility:2,comfort:-2}),
 define("timber-string","string","Timber alternate", [10],320,350,{agility:-2,comfort:3}),
 define("scout-travel-stock","stock","Frontier travel", [0],280,0,{focus:-2,agility:3}),
 define("meridian-field-stock","stock","Meridian field", [1,5],460,500,{focus:3,agility:-2}),
 define("woodland-soft-grip","grip","Woodland soft touch", [9],200,0,{comfort:2,focus:-1}),
 define("timber-trail-grip","grip","Timber trail", [10],230,350,{comfort:-1,agility:2}),
 define("woodland-field-string","string","Woodland field", [9],340,200,{agility:-2,comfort:3}),
 define("timber-field-string","string","Timber field", [10],390,500,{agility:3,comfort:-2})
].map(item=>[item.id,item])));
const keys=Object.freeze(["focus","agility","comfort"]);
const obj=v=>v!==null&&typeof v==="object"&&!Array.isArray(v)&&Object.getPrototypeOf(v)===Object.prototype;
const known=id=>typeof id==="string"&&Object.hasOwn(gameAttachments,id);
const nat=n=>Number.isSafeInteger(n)&&n>=0;
const ownedGun=(a,g)=>nat(g)&&Array.isArray(a?.gear?.[g]);
export function compatibleAttachment(gun,id){
 return nat(gun)&&known(id)&&gameAttachments[id].models.includes(gun);
}
export function validAttachments(a,free){
 const v=a?.attachments;
 if(v===undefined)return true;
 if(!free||!obj(v)||Object.keys(v).some(k=>!["owned","equipped"].includes(k))||
    !Array.isArray(v.owned)||!obj(v.equipped)||new Set(v.owned).size!==v.owned.length||
    !v.owned.every(id=>known(id)&&gameAttachments[id].models.some(g=>ownedGun(a,g))))return false;
 return Object.entries(v.equipped).every(([g,slots])=>String(Number(g))===g&&ownedGun(a,Number(g))&&
    obj(slots)&&Object.entries(slots).every(([slot,id])=>known(id)&&gameAttachments[id].slot===slot&&
    v.owned.includes(id)&&compatibleAttachment(Number(g),id)));
}
function inventory(a){return a.attachments??{owned:[],equipped:{}};}
export function attachmentCategories(a,g){
 if(!ownedGun(a,g)||!validAttachments(a,true))return [];
 return [...new Set(Object.values(gameAttachments).filter(i=>compatibleAttachment(g,i.id)).map(i=>i.slot))];
}
export function attachmentWorkspace(a,g,slot,selection){
 if(!Array.isArray(a?.harvests)||!attachmentCategories(a,g).includes(slot))return null;
 const v=inventory(a),current=v.equipped[g]?.[slot]??"factory";
 const options=Object.values(gameAttachments).filter(i=>i.slot===slot&&compatibleAttachment(g,i.id));
 const cards=[{id:"factory",label:"Factory",price:0,xp:0,delta:{}},...options].map(i=>{
  const owned=i.id==="factory"||v.owned.includes(i.id);
  const equipped=i.id===current;
  return {...i,owned,equipped,action:equipped?"equipped":owned?"equip":a.xp<i.xp?"locked":a.credits<i.price?"unaffordable":"buy"};
 });
 const selected=cards.find(c=>c.id===selection)??cards.find(c=>c.id===current);
 return {gun:g,slot,current:cards.find(c=>c.id===current),candidate:selected,cards};
}
// Explicit purchase and explicit equip: preview never writes; a purchase never
// silently equips. Shared purchased items can be reused by compatible models.
export function commitAttachment(a,g,slot,id,action){
 if(!nat(a?.credits)||!nat(a?.xp)||!validAttachments(a,true))return false;
 const view=attachmentWorkspace(a,g,slot,id);
 if(!view||view.candidate.id!==id||view.candidate.action!==action||
    !["buy","equip"].includes(action))return false;
 const v=structuredClone(inventory(a));
 if(action==="buy")v.owned.push(id);
 else if(id==="factory"){
  delete v.equipped[g]?.[slot];
  if(v.equipped[g]&&!Object.keys(v.equipped[g]).length)delete v.equipped[g];
 }else (v.equipped[g]??={})[slot]=id;
 const candidate={...a,attachments:v,credits:a.credits-(action==="buy"?view.candidate.price:0)};
 if(!validAttachments(candidate,true))return false;
 a.attachments=v;a.credits=candidate.credits;return true;
}
export function attachmentGameDeltas(a,g){
 const total=Object.fromEntries(keys.map(k=>[k,0]));
 if(!validAttachments(a,true)||!ownedGun(a,g))return total;
 for(const id of Object.values(inventory(a).equipped[g]??{}))
  for(const k of keys)total[k]+=gameAttachments[id].delta[k]??0;
 return total;
}
