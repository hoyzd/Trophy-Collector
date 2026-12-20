// Staged named encounter requirements. These IDs describe intended visible
// traits, not proof that the corresponding asset or game mechanic exists.
export const SURVIVOR_ARROW_EVIDENCE="ohio.survivor.broken-arrow";
export const legendDefinitions=Object.freeze([
 {id:"ohio.the-survivor",region:"ohio",bossIdentity:"ohio.survivor.v1",required:true,
  evidenceIds:["survivor.scar-trail",SURVIVOR_ARROW_EVIDENCE,"survivor.camera"],
  marks:["healed-shoulder","embedded-broken-arrow"],gear:["compound-bow"]},
 {id:"ohio.the-protector",region:"ohio",bossIdentity:"ohio.protector.v1",required:false,
  evidenceIds:["protector.brush","protector.crossing","protector.camera"],
  marks:["white-gray-coat","brush-antlers","irregular-rack"],gear:[]},
 {id:"serengeti.maneater",region:"serengeti",bossIdentity:"serengeti.maneater.v1",required:false,
  evidenceIds:["maneater.track","maneater.sighting","maneater.den"],
  marks:["missing-eye","facial-scar"],gear:[]}
].map(d=>Object.freeze({...d,evidenceIds:Object.freeze(d.evidenceIds),marks:Object.freeze(d.marks),gear:Object.freeze(d.gear)})));
export function legendAvailability(id,{model,gearRegistry,sceneReady,storyReady}={}){
 const def=legendDefinitions.find(d=>d.id===id);if(!def)return null;
 const blockers=[];
 if(!model||model.identity!==def.bossIdentity||model.playable!==true||
    !Array.isArray(model.confirmedMarks)||!def.marks.every(m=>model.confirmedMarks.includes(m)))blockers.push("physical-model");
 if(!Array.isArray(gearRegistry)||!def.gear.every(id=>gearRegistry.some(g=>g?.id===id&&g.playable===true)))blockers.push("gear");
 if(sceneReady!==true)blockers.push("encounter");
 if(storyReady!==true)blockers.push("story");
 return {id,required:def.required,available:!blockers.length,blockers};
}
