// Persistent per-site game disturbance. No rarity rerolls, no forced animal
// removal and no penalty from protected narrative cutaways.
const weights={shot:.32,approach:.12,harvest:.21,travel:.025};
const key=x=>typeof x==="string"&&/^[a-z0-9-]+$/.test(x);
const finite=n=>typeof n==="number"&&Number.isFinite(n)&&n>=0;
export function pressureAt(record,now,halfLife=240){
 if(!record)return 0;
 if(!finite(record.value)||record.value>1||!finite(record.at)||!finite(now)||!finite(halfLife)||halfLife===0)return null;
 return record.value*2**(-Math.max(0,now-record.at)/halfLife);
}
export function addDisturbance(state,{region,site,kind,now,protectedScene=false}={}){
 if(!state||typeof state!=="object"||!key(region)||!Number.isSafeInteger(site)||site<0||
    !Object.hasOwn(weights,kind)||!finite(now))return null;
 if(protectedScene)return state;
 const id=region+"/"+site,old=state[id];
 if(old&&now<old.at)return null;
 const prior=pressureAt(old,now);if(prior===null)return null;
 return {...state,[id]:{at:now,value:Math.min(1,prior+weights[kind])}};
}
export function pressureEffects(value,sensitivity=1){
 if(!finite(value)||value>1||!finite(sensitivity))return null;
 const p=Math.min(1,value*sensitivity);
 return {alertness:p,openHabitatWeight:1-.55*p,coverWeight:1+.65*p,activity:1-.25*p};
}
