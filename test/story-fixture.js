import {beginCase,cases,evidence,investigate,collectCase} from "../src/story.js";
export function finishOhio(a){
  for(const [slot,entry] of cases(7).entries()){
    beginCase(a,7);
    evidence(a,7,slot,entry.site);
    investigate(a,7,entry.answer);
    if(slot<4)collectCase(a,{c:7,regional:true,slot,confirmed:true,gun:a.gun},{zones:["Body"],distance:24});
  }
}
