import {readExpansionProgress,expansionProgressAt,validateExpansionArchive} from "./v4ExpansionProgression.js";
import {matchesDedicatedTrophyReport} from "./v4DedicatedTrophyAttempt.js";
import {expansionDraft} from "./v4ExpansionDrafts.js";
const nat=n=>Number.isSafeInteger(n)&&n>=0;
// Stage progression and its reward as one profile write, not two separate
// saves. Revert in-memory progress and wallet if persistence is unsuccessful.
export function commitExpansionReward(account,next,expected,reward,xp,persist,report=null,species=[],registry){
 if(!account||typeof persist!=="function"||![reward,xp,account.credits,account.xp].every(nat))return false;
 const current=readExpansionProgress(account.expansionProgress),before=readExpansionProgress(expected),after=readExpansionProgress(next);
 if(!current||!before||!after||JSON.stringify(current)!==JSON.stringify(before)||
  after.receipts.length!==before.receipts.length+1||JSON.stringify(after.receipts.slice(0,-1))!==JSON.stringify(before.receipts))return false;
 const changed=Array.from({length:12},(_,i)=>i+8).map(slot=>(after.completed[slot]??0)-(before.completed[slot]??0));
 if(changed.filter(n=>n===1).length!==1||changed.some(n=>n!==0&&n!==1))return false;
 const slot=changed.indexOf(1)+8,step=expansionProgressAt(before,slot)?.next,attempt=account.requiredTrophyAttempt;
 if(step?.kind==="trophy"){
  if(!report||attempt!==undefined&&!matchesDedicatedTrophyReport(attempt,report,"expansion")||report.expansionTrophy!==step.id||report.c!==slot||report.reward!==reward||report.xp!==xp||!Array.isArray(account.harvests)||account.harvests.some(r=>r.expansionTrophy===step.id))return false;
 }else{
  const job=expansionDraft(slot)?.jobs.find(j=>j.id===step?.id);
  if(attempt!==undefined||report||step?.kind!=="contract"||!job||reward!==job.reward||xp!==job.xp)return false;
 }
 if(report&&JSON.stringify(after.receipts.at(-1).proof)!==JSON.stringify(report))return false;
 if(!validateExpansionArchive(after,[...(account.harvests??[]),...(report?[report]:[])],species,registry))return false;
 const credits=account.credits+reward,totalXp=account.xp+xp;
 if(!nat(credits)||!nat(totalXp))return false;
 let savedReport=null;
 try{if(report)savedReport=JSON.parse(JSON.stringify(report));}catch{return false;}
 const had=Object.hasOwn(account,"expansionProgress"),old=account.expansionProgress,oldCredits=account.credits,oldXp=account.xp;
 account.expansionProgress=after;account.credits=credits;account.xp=totalXp;
 if(savedReport){account.harvests.push(savedReport);if(attempt!==undefined)delete account.requiredTrophyAttempt;}
 let ok=false;try{ok=persist()===true;}catch{}
 if(ok)return true;
 if(had)account.expansionProgress=old;else delete account.expansionProgress;
 if(savedReport){const i=account.harvests.indexOf(savedReport);if(i>=0)account.harvests.splice(i,1);if(attempt!==undefined)account.requiredTrophyAttempt=attempt;}
 account.credits=oldCredits;account.xp=oldXp;return false;
}
