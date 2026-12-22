// Phase 7: illustrative art only. This manifest grants no region access.
// Stable IDs match the append-only twenty-region expansion, not array slots.
export const landscapeSheet="src/ui/expansion/landscapes.webp";
const ids=Object.freeze([
  "colorado","florida","brazil","canada","texas","alaska",
  "australian-outback","montana","siberia","louisiana","new-zealand","himalayas"
]);
export const landscapeArt=Object.freeze(Object.fromEntries(ids.map((id,i)=>[id,Object.freeze({
  src:landscapeSheet,col:i%4,row:Math.floor(i/4),
  size:"400% 300%",position:(i%4)*100/3+"% "+Math.floor(i/4)*50+"%"
})])));
export function landscapeForRegion(id){return typeof id==="string"&&Object.hasOwn(landscapeArt,id)?landscapeArt[id]:null;}

// Use this accessor from the player-facing atlas only with the live campaign controller.
// A reviewed but progression-locked region, an unreviewed region, and a legacy or
// invalid ID all yield null; artwork never establishes launch permission or receipts.
export function reviewedLandscapeForRegion(id,controller){
  const art=landscapeForRegion(id);
  if(!art||typeof controller?.readySlots!=="function"||typeof controller?.status!=="function")return null;
  const slot=8+ids.indexOf(id);
  const ready=controller.readySlots();
  if(!Array.isArray(ready)||!ready.includes(slot))return null;
  return controller.status(slot)?.available===true?art:null;
}
