// Compact authored assignment briefs for the final expansion regions.
 // Each line explicitly selects eight distinct assignments. This is not random
 // mission generation or a playable registry; prose is first-pass templated.
const weapons={r:"rifle",q:"shotgun",b:"bow",a:"air-rifle",k:"small-game",x:"crossbow",c:"combination-gun",u:"over-under",v:"revolver",g:"ar",p:"pistol",l:"lever-action",n:"falling-block",y:"recurve",w:"longbow",z:"flintlock",j:"straight-pull",D:"double-rifle",H:"heavy-rifle",B:"blowgun",M:"muzzleloader",s:"spear",L:"slingshot"};
const labels={s:"Field census",f:"Feeding watch",r:"Distant glass",l:"Evening watch",m:"Shared habitat",t:"Fresh trail",d:"Shed record",h:"Recovery ledger",e:"Case evidence"};
const words={s:"Identify independent residents before recording the census.",f:"Wait for actual sustained feeding; an idle pose does not qualify.",r:"Record a measured distant observation, not an estimated screen position.",l:"Confirm the late-day route after 4 PM.",m:"Keep the two species' records separate.",t:"Read actual fresh sign from the field, not a map marker.",d:"Collect a real shed in an accessible season.",h:"Recover the assigned ordinary resident animals; keep the named case separate.",e:"Document the authored physical clue; this is not a trophy recovery."};
export function expandCompactBriefs(catalog,briefs){
 const result={};
 for(const [regionId,lines] of Object.entries(briefs)){
  const region=catalog.find(r=>r.id===regionId);
  if(!region||!Array.isArray(lines)||lines.length!==5)throw Error("Bad region "+regionId);
  result[regionId]=lines.map((line,i)=>{
   const [hook,raw]=line.split("|");
   const tokens=raw?.trim().split(/\s+/)??[];
   if(!hook||tokens.length!==8)throw Error("Eight assignments required "+regionId+"/"+i);
   const trophy=region.chapters[i].trophy;
   const jobs=tokens.map((token,j)=>{
    const match=/^([sfrlmtdhe])(\d+)\.(\d+)(?:\.(\d+))?(?:\.([A-Za-z]))?$/.exec(token);
    if(!match)throw Error("Bad assignment "+regionId+" "+token);
    const [,type,sp,loc,n,gear]=match, species=region.species[Number(sp)],site=Number(loc);
    const count=type==="m"?1:Number(n??1),other=type==="m"?region.species[Number(n)]:null;
    if(!species||!region.sites[site]||!Number.isInteger(count)||count<1||count>5||
      (type==="m"&&(!other||other===species))||(type==="h"?!weapons[gear]:gear!==undefined)||
      (type==="e"&&(species!==trophy.species||count!==1)))throw Error("Bad assignment fields "+regionId+" "+token);
    const kind=type==="h"?"harvest":type==="t"?"track":type==="d"?"shed":type==="e"?"evidence":"sighting";
    const condition=type==="f"?{mode:"feeding"}:type==="r"?{minDistanceM:75}:type==="l"?{minHour:16}:null;
    const title=type==="e"?trophy.name+" — the clue":labels[type]+" · "+species+" · "+region.sites[site];
    return ["chapter-"+(i+1)+"-assignment-"+(j+1),title,kind,species,site,count,type==="h"?weapons[gear]:null,
      type==="e"?words.e+" "+trophy.clue+".":words[type],other,condition];
   });
   if(jobs.filter(j=>j[2]==="evidence").length!==1||jobs[7][2]!=="evidence")throw Error("Final clue required "+regionId);
   return {intro:region.guide.split(" / ")[0]+": "+hook,after:"This entry belongs in the "+trophy.name+" investigation.",jobs};
  });
 }
 return result;
}
