// Persistent narrative progression is independent of hunt payouts. Introductory
// encounters are render-only actors, never inserted into the shootable roster.
const id=x=>typeof x==="string"&&x.length>0;
export function validStoryDefinition(def){
 return !!def&&id(def.id)&&id(def.bossIdentity)&&Array.isArray(def.evidenceIds)&&
   def.evidenceIds.length>0&&Array.from(def.evidenceIds).every(id)&&
   new Set(def.evidenceIds).size===def.evidenceIds.length;
}
export function initialStory(def){
 return validStoryDefinition(def)?{version:1,id:def.id,seen:false,evidence:[],harvested:false}:null;
}
export function validStoryState(def,state){
 return validStoryDefinition(def)&&state?.version===1&&state.id===def.id&&
   typeof state.seen==="boolean"&&typeof state.harvested==="boolean"&&
   Array.isArray(state.evidence)&&new Set(state.evidence).size===state.evidence.length&&
   Array.from(state.evidence).every(x=>def.evidenceIds.includes(x))&&
   (state.seen||!state.evidence.length&&!state.harvested)&&
   (!state.harvested||state.evidence.length===def.evidenceIds.length);
}
// Commit the seen flag before playing the optional film so closing/reopening
// cannot erase evidence or cause a repeated mandatory interruption.
export function discoverStory(def,state){
 if(!validStoryState(def,state)||state.seen)return null;
 return {state:{...state,seen:true},scene:{actorIdentity:def.bossIdentity,renderOnly:true,
   shootable:false,harvestable:false,resourceCost:0,apparentFailureIsProgress:true}};
}
export function recordStoryEvidence(def,state,proof){
 if(!validStoryState(def,state)||!state.seen||state.harvested||
    !proof||proof.storyId!==def.id||proof.confirmed!==true||
    !def.evidenceIds.includes(proof.evidenceId)||state.evidence.includes(proof.evidenceId))return null;
 return {...state,evidence:[...state.evidence,proof.evidenceId]};
}
export function dedicatedStoryReady(def,state,milestone,gear){
 return !!(validStoryState(def,state)&&state.seen&&!state.harvested&&
   state.evidence.length===def.evidenceIds.length&&milestone===true&&gear===true);
}
export function completeStory(def,state,proof,milestone,gear){
 if(!dedicatedStoryReady(def,state,milestone,gear)||!proof||proof.storyId!==def.id||
    proof.identity!==def.bossIdentity||proof.dedicated!==true||proof.recovered!==true||
    proof.confirmed!==true||proof.renderOnly===true)return null;
 return {...state,harvested:true};
}
