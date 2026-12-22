// Fictional sporting equipment, cosmetics and field-notebook data.
// All finishes are visual-only. Existing weapon and ammunition stats stay intact.
const nat=n=>Number.isSafeInteger(n)&&n>=0;
const seed=s=>typeof s==="string"&&/^[a-f0-9]{32}$/.test(s);
const object=v=>v&&typeof v==="object"&&!Array.isArray(v);
export const makers=[
 {name:"Frontier Works",identity:"Practical field equipment"},
 {name:"Meridian Sporting",identity:"Traditional sporting craftsmanship"},
 {name:"Apex Expedition",identity:"Specialist expedition equipment"}
];
export function manufacturer(g){return makers[[0,1,2,2,1,1,0,2,0,1,1,1,1,1,2,1,0,2,0,1,1,2][g]]??null}
export const heritage=[{gun:0,label:"Frontier Scout · classic field line",target:10},{gun:5,label:"Timber Repeater · heritage action",target:10},{gun:8,label:"Marsh sporting line",target:10}];
export const finishCatalog=Object.freeze({
 walnut:{label:"Dark walnut",stock:0x8a5737,metal:0x4d555a,minimum:0},
 rosewood:{label:"Rosewood",stock:0xb7684b,metal:0xc5a16b,minimum:10},
 slate:{label:"Slate & ebony",stock:0x292b2d,metal:0x697c88,minimum:5},
 amber:{label:"Amber maple",stock:0xc69753,metal:0x4a4544,minimum:15},
 bronze:{label:"Bronze scroll",stock:0x49342b,metal:0xb17b4e,minimum:30,pattern:"scroll"},
 silver:{label:"Silver scroll & walnut",stock:0x95643c,metal:0xb9c4c7,minimum:20,pattern:"scroll"},
 gold:{label:"Commemorative gold inlay",stock:0x623f27,metal:0xd2aa56,minimum:50,pattern:"inlay"}
});
const knownFinish=k=>typeof k==="string"&&Object.hasOwn(finishCatalog,k);
const owned=(a,g)=>nat(g)&&g!==8&&Array.isArray(a?.gear?.[g]);
export function weaponUse(a,g){return new Set((a?.harvests??[]).filter(r=>!r.legend&&r.gun===g&&seed(r.genes?.seed)).map(r=>r.genes.seed)).size;}
export function finishEligible(a,g,id){
 if(!owned(a,g))return false;
 return id==="original"||knownFinish(id)&&weaponUse(a,g)>=finishCatalog[id].minimum;
}
export function selectFinish(a,g,id){
 if(!finishEligible(a,g,id))return false;
 const current=a.finishes?.[g]??"original";if(current===id)return false;
 if(id==="original"){delete a.finishes[g];if(!Object.keys(a.finishes).length)delete a.finishes}
 else (a.finishes??={})[g]=id;
 return true;
}
export function appearance(a,g){const id=a?.finishes?.[g];return finishEligible(a,g,id)&&knownFinish(id)?finishCatalog[id]:null;}
// Read-only workshop previews are deliberately separate from earned finishes.
export function finishWorkspace(a,g,selection){
 if(!owned(a,g))return null;
 const equipped=a.finishes?.[g]??"original", count=weaponUse(a,g);
 const selected=selection==="original"||knownFinish(selection)?selection:equipped;
 const cards=["original",...Object.keys(finishCatalog)].map(id=>{
  const item=finishCatalog[id],minimum=item?.minimum??0;
  return {id,label:item?.label??"Original",minimum,remaining:Math.max(0,minimum-count),
    equipped:id===equipped,eligible:finishEligible(a,g,id),appearance:item??null};
 });
 return {equipped,selected,count,cards,current:cards.find(c=>c.id===equipped),candidate:cards.find(c=>c.id===selected)};
}
export function renderFinishWorkspace(view){
 if(!view)return "";
 const {candidate,current,count}=view;
 const hex=n=>"#"+n.toString(16).padStart(6,"0");
 return `<div class="opticWorkspace" aria-label="Finish customization">
 <div class="opticHeading"><div><small>COSMETIC WORKSHOP</small><h3>Finishes</h3></div>
 <div class="opticCompare"><small>Equipped → Preview</small><b>${current.label} → ${candidate.label}</b></div>
 <button data-action="customFinish:${candidate.id}" ${candidate.eligible&&!candidate.equipped?"":"disabled"}>${candidate.equipped?"Equipped":candidate.eligible?"Apply finish":candidate.remaining+" trophies to unlock"}</button></div>
 <div class="opticCards" role="group" aria-label="Available finishes">${view.cards.map(c=>`<button class="opticCard" data-action="finishPreview:${c.id}" aria-pressed="${c.id===view.selected}"><small>${c.equipped?"EQUIPPED":c.eligible?"UNLOCKED":c.minimum+" TROPHIES"}</small><b>${c.label}</b>${c.appearance?`<span aria-hidden="true" style="display:block;height:10px;border-radius:4px;background:linear-gradient(90deg,${hex(c.appearance.stock)} 50%,${hex(c.appearance.metal)} 50%)"></span>`:"<span>Factory finish</span>"}</button>`).join("")}</div>
 <small>${count} individual trophies with this weapon · ${candidate.eligible?"Preview freely; apply to save.":candidate.remaining+" more to earn this finish."} Cosmetic only.</small></div>`;
}
export function validFinishes(a,free){
 const f=a?.finishes;
 return f===undefined||free&&object(f)&&Object.keys(f).length<=9&&Object.entries(f).every(([k,v])=>String(Number(k))===k&&knownFinish(v)&&finishEligible(a,Number(k),v));
}
// Saved names reference an observed individual or existing farm record.
// Evicted/departed records do not automatically delete an existing nickname.
export const nameLimit=128;
const validName=v=>typeof v==="string"&&v.length>0&&v.length<=40&&v===v.trim()&&!/[\u0000-\u001f\u007f]/.test(v);
export function validFieldNames(f){
 return f===undefined||object(f)&&Object.keys(f).length<=nameLimit&&Object.entries(f).every(([k,v])=>seed(k)&&validName(v));
}
export function nameAnimal(w,id,value){
 if(!seed(id)||typeof value!=="string"||!w?.farm)return false;
 const named=w.farm.names??{},name=value.trim();
 if(!name){if(!Object.hasOwn(named,id))return false;delete named[id];if(!Object.keys(named).length)delete w.farm.names;return true}
 if(!validName(name)||!((w.farm.cameraHistory&&Object.hasOwn(w.farm.cameraHistory,id))||w.regions?.[7]?.Whitetail?.some(a=>a.seed===id)||Object.hasOwn(w.farmPedigree??{},id)))return false;
 if(!Object.hasOwn(named,id)&&Object.keys(named).length>=nameLimit)return false;
 named[id]=name;w.farm.names=named;return true;
}
// Stereo pan is computed from the actual position relative to camera yaw.
export function fieldPan(x,z,yaw){
 if(![x,z,yaw].every(Number.isFinite))return 0;
 const distance=Math.hypot(x,z);if(!distance)return 0;
 return Math.max(-1,Math.min(1,(x*Math.cos(yaw)-z*Math.sin(yaw))/distance));
}
// Replay recorded contacts only; never synthesize an unrecorded impact.
export function contactReplay(r){
 if(!Array.isArray(r?.impacts))return [];
 return r.impacts.flatMap((h,i)=>h&&typeof h.zone==="string"&&Array.isArray(h.contact)&&h.contact.length===3&&h.contact.every(Number.isFinite)?[{index:i,zone:h.zone,contact:h.contact.slice()}]:[]);
}

// Listener-relative wildlife audio with distance falloff and weather masking.
export function fieldAudioCue(source,listener,{kind="call",sky=null}={}){
 if(![source?.x,source?.z,listener?.x,listener?.z,listener?.yaw].every(Number.isFinite))return {volume:0,pan:0};
 const x=source.x-listener.x,z=source.z-listener.z,distance=Math.hypot(x,z);
 const call=kind==="call",range=call?85:35;
 const fade=Math.max(0,Math.min(1,(range-distance)/(range*.35)));
 const rain=sky?.precipitation==="Rain",snow=sky?.precipitation==="Snow";
 const weather=rain?(call?.76:.58):snow?(call?.93:.67):1;
 return {volume:Math.min(call?.6:1,(call?6:5)/Math.max(1,distance))*fade*weather,pan:fieldPan(x,z,listener.yaw)};
}
