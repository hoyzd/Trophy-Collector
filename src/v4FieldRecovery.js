// Recovery is a separate field action, using the downed animal's actual
// position and pose. No trophy credits are issued merely on impact.
export function createFieldRecovery(){
 const pending=new Map();
 return Object.freeze({
  mark(actor,facts){
   if(!actor||actor.mode!=="down"||actor.naturalLoss||actor.paid||pending.has(actor)||
    !Array.isArray(actor.impacts)||!actor.impacts.length||!Number.isFinite(facts?.distance)||facts.distance<0)return false;
   pending.set(actor,Object.freeze({...facts}));return true;
  },
  has:actor=>pending.has(actor),
  ready:actor=>pending.has(actor)&&actor.mode==="down"&&actor.settled===true&&!actor.naturalLoss&&!actor.paid,
  claim(actor,visible){
   if(!pending.has(actor)||actor.mode!=="down"||actor.settled!==true||actor.naturalLoss||actor.paid||visible!==true)return null;
   const facts=pending.get(actor);pending.delete(actor);return facts;
  },
  outstanding:()=>[...pending.keys()],
  discard(actor){return pending.delete(actor);}
 });
}
