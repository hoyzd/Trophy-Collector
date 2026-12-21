import {readExpansionProgress} from "./v4ExpansionProgression.js";
const nat=n=>Number.isSafeInteger(n)&&n>=0;
// Stage progression and its reward as one profile write, not two separate
// saves. Revert in-memory progress and wallet if persistence is unsuccessful.
export function commitExpansionReward(account,next,expected,reward,xp,persist){
 if(!account||typeof persist!=="function"||![reward,xp,account.credits,account.xp].every(nat))return false;
 const current=readExpansionProgress(account.expansionProgress),before=readExpansionProgress(expected),after=readExpansionProgress(next);
 if(!current||!before||!after||JSON.stringify(current)!==JSON.stringify(before))return false;
 const changed=Array.from({length:12},(_,i)=>i+8).map(slot=>(after.completed[slot]??0)-(before.completed[slot]??0));
 if(changed.filter(n=>n===1).length!==1||changed.some(n=>n!==0&&n!==1))return false;
 const credits=account.credits+reward,totalXp=account.xp+xp;
 if(!nat(credits)||!nat(totalXp))return false;
 const had=Object.hasOwn(account,"expansionProgress"),old=account.expansionProgress,oldCredits=account.credits,oldXp=account.xp;
 account.expansionProgress=after;account.credits=credits;account.xp=totalXp;
 let ok=false;try{ok=persist()===true;}catch{}
 if(ok)return true;
 if(had)account.expansionProgress=old;else delete account.expansionProgress;
 account.credits=oldCredits;account.xp=oldXp;return false;
}
