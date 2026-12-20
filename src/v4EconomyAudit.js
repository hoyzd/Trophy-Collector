// Audit guaranteed campaign income and mandatory purchases before a chapter
// ships. Optional sales, random trophies and repeated mission awards do not
// count toward the minimum affordable path.
const money=n=>Number.isSafeInteger(n)&&n>=0;
export function auditChapterEconomy({startingCredits=0,contracts,gear=[]}={}){
 if(!money(startingCredits)||!Array.isArray(contracts)||!Array.isArray(gear)||
    !Array.from(contracts).every(c=>typeof c?.id==="string"&&money(c.reward))||
    new Set(contracts.map(c=>c.id)).size!==contracts.length||
    !Array.from(gear).every(g=>typeof g?.id==="string"&&money(g.price)&&Number.isSafeInteger(g.afterContracts)&&g.afterContracts>=0&&g.afterContracts<=contracts.length)||
    new Set(gear.map(g=>g.id)).size!==gear.length)return null;
 let balance=startingCredits;
 const deficits=[],timeline=[];
 for(let i=0;i<=contracts.length;i++){
  if(i>0){balance+=contracts[i-1].reward;timeline.push({kind:"contract",id:contracts[i-1].id,balance})}
  for(const item of gear.filter(g=>g.afterContracts===i&&g.required===true&&!g.owned)){
   if(balance<item.price)deficits.push({id:item.id,afterContracts:i,shortfall:item.price-balance});
   balance-=item.price;timeline.push({kind:"gear",id:item.id,balance});
  }
 }
 return {affordable:!deficits.length,deficits,timeline,endingCredits:balance};
}
