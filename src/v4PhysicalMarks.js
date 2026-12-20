// Named physical details must be present in the actual rendered model.
// Definitions are intent, not proof of a visible feature. Model builders
// acknowledge a mark only after creating its geometry/material.
const text=x=>typeof x==="string"&&x.length>0;
const sites=new Set(["eye","ear","shoulder","neck","flank","antler","tusk","muzzle","leg","chest","tail"]);
const types=new Set(["scar","missing-eye","ear-notch","broken-arrow","broken-tip","brush","coat-patch"]);
export function validMark(mark){
 return !!mark&&text(mark.id)&&sites.has(mark.site)&&types.has(mark.type)&&
  ["left","right","center"].includes(mark.side)&&Array.isArray(mark.anchor)&&mark.anchor.length===3&&
  Array.from(mark.anchor).every(n=>Number.isFinite(n)&&Math.abs(n)<=2)&&
  typeof mark.label==="string"&&mark.label.length>0&&mark.label.length<=100;
}
export function createMarkRegistry(identity,bodyVersion,definitions){
 if(!text(identity)||!text(bodyVersion)||!Array.isArray(definitions)||!Array.from(definitions).every(validMark)||
    new Set(definitions.map(m=>m.id)).size!==definitions.length)return null;
 const expected=new Map(definitions.map(m=>[m.id,{...m,anchor:[...m.anchor]}]));
 const rendered=new Set();
 return {
  confirm({id,identity:subject,bodyVersion:version,attached}={}){
   if(subject!==identity||version!==bodyVersion||attached!==true||!expected.has(id))return false;
   rendered.add(id);return true;
  },
  visible(ids){
   if(!Array.isArray(ids))return [];
   return [...rendered].filter(id=>ids.includes(id)).map(id=>expected.get(id).label);
  },
  snapshot(){
   return {identity,bodyVersion,marks:[...rendered].map(id=>({...expected.get(id),anchor:[...expected.get(id).anchor]}))};
  },
  ready(){return rendered.size===expected.size}
 };
}
