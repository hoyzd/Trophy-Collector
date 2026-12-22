// A downed actor is not yet a recovered trophy. The runtime retains its exact
// object identity until the visible settled pose is collected and persisted.
export function createFieldRecovery(){
 const pending=new Map(),claimed=new Set();
 return Object.freeze({
  mark(actor,facts){
   if(!actor||actor.mode!=="down"||actor.naturalLoss||actor.paid||pending.has(actor)||
    !Array.isArray(actor.impacts)||!actor.impacts.length||!Number.isFinite(facts?.distance)||facts.distance<0)return false;
   pending.set(actor,Object.freeze({...facts}));return true;
  },
  has:actor=>pending.has(actor),
  ready:actor=>pending.has(actor)&&!claimed.has(actor)&&actor.mode==="down"&&actor.settled===true&&!actor.naturalLoss&&!actor.paid,
  claim(actor,visible){
   if(!pending.has(actor)||claimed.has(actor)||actor.mode!=="down"||actor.settled!==true||actor.naturalLoss||actor.paid||visible!==true)return null;
   const facts=pending.get(actor);claimed.add(actor);return facts;
  },
  // On failed disk persistence, the original recovery remains available;
  // no second animal, regenerated report or double reward is introduced.
  resolve(actor,persisted){
   if(!claimed.delete(actor))return false;
   if(persisted===true)pending.delete(actor);
   return true;
  },
  outstanding:()=>[...pending.keys()],
  discard(actor){claimed.delete(actor);return pending.delete(actor);}
 });
}
