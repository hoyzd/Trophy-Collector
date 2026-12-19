import {lastPage} from "./story.js";
import {ghostSeed,ghostReport,surveyMask} from "./series.js";
import {ohio,locations} from "./farm.js";
import {deer} from "./reserve.js";
import {genetics} from "./genetics.js";
import {genome} from "./dna.js";
import {plan} from "./free.js";

// A one-off historical encounter. No wild resident is replaced, bred,
// retired or aged by this hunt. Its authored genome never enters the herd.
const dna="d5d5 afbf ceca 8585 efea f7fe dbed f1fc dcf2 8880 cece e8df c2af c6ba c0b0 0000 0000 bbbb 6666 5555 5555 5555 fffe".replaceAll(" ","");
export const whiteBuck=()=>genetics(deer[0],ghostSeed,0,false,{months:78,dna,month:10,form:"Non-typical"});
export function ready(a){
  return lastPage(a) && !!a.field?.white && (surveyMask(a)&10)===10 && !ghostReport(a);
}
export function pursuit(state){
  const a=state.freeHunt;
  if(!ready(a))return;
  const ids=["scope2","scope1","range2","range1","tripod1"].filter(id=>a.stock[id] &&
    (!id.endsWith("1")||!a.stock[id.slice(0,-1)+"2"]));
  const h=plan(state,"ohio",ids,a.gun);
  if(!h)return;
  const seconds=270;
  function visitor(seed,sex,lane,dir,x,wait){
    const speed=sex==="Male" ? .87:.69;
    return {seed,sex,health:1,nutrition:.98,prep:0,herd:0,home:0,parents:[],
      dna:sex==="Male"?dna:genome(seed),born:sex==="Male"?-69:-34,seen:-1,
      trip:{site:0,lane,span:31,speed,dir,stop:0,entry:3,exit:-3,
        start:seconds-(31+x*dir)/speed,wait}};
  }
  const buck=visitor(ghostSeed,"Male",.48,-1,7,14);
  const doe=visitor("bbaaaabbaaaabbaaaabbaaaabbaaaabb","Female",.22,1,-6,4);
  const ghost={seconds,key:"7".repeat(32),regions:{[ohio]:{Whitetail:[buck,doe]}},
    ground:[],sheds:[],farm:{site:0,plots:locations.map(()=>({log:[]}))}};
  return {...h,ghost,time:75};
}
