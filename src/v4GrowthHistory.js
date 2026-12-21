import {genetics,traits,tierAt,balance,validGenes} from "./genetics.js";
import {decode} from "./dna.js";
import {wildlifeRevision} from "./v4WildlifeFoundation.js";

// Same animal, same DNA. Never invent a recorded season or change the saved
// harvest. Reconstruct missing years only if the original generator can be
// identified by reproducing the recovered phenotype.
const copy=g=>JSON.parse(JSON.stringify(g));
const match=(a,b)=>["seed","dna","sex","age","year","month","size","kg","score","maturity","vigor","development","stage","form","rack","farmRack","potential","mutationVersion","variationDNA"].every(k=>a[k]===b[k])&&JSON.stringify(a.metrics)===JSON.stringify(b.metrics);
function preparation(g){
 const d=decode(g.dna),roll=d.potential>.5?2*(1-d.potential)**2:1-2*d.potential**2;
 const b=balance,edges=[0,b.epic,b.epic+b.rare,b.epic+b.rare+b.uncommon];
 const chances=[b.legendary,b.cap,...edges.map(e=>roll-e).filter(c=>c>b.legendary&&c<b.cap)].sort((a,b)=>a-b);
 const samples=[...chances,...chances.slice(1).map((c,i)=>(c+chances[i])/2)];
 return samples.map(c=>Math.cbrt((c-b.legendary)/(b.cap-b.legendary))).find(p=>tierAt(roll,p)===g.potential);
}
function produce(spec,g,prep,version,months,season){
 return genetics(spec,g.seed,prep,false,{dna:g.dna,sex:g.sex,health:g.health,nutrition:g.nutrition,months,
  month:g.month,year:season+(g.month<3?1:0),rack:g.rack===3?3:2,farmRack:g.farmRack,
  ...(version?{generatorVersion:version}:{}),...(g.mutationVersion===1?{mutationVersion:1,variationDNA:g.variationDNA}:{})});
}
function provenance(spec,g){
 const prep=preparation(g);if(prep===undefined)return null;
 const matches=[];
 for(let months=Math.max(0,Math.floor(g.age*12)-1);months<=Math.ceil((g.age+.1)*12)+1;months++){
  if(Math.floor(months/12*10)/10!==g.age)continue;
  for(const version of [undefined,wildlifeRevision]){
   const candidate=produce(spec,g,prep,version,months,g.year);
   if(match(g,candidate))matches.push({months,prep,version});
  }
 }
 // Ambiguous generator revision is not sufficient evidence.
 if(!matches.length||new Set(matches.map(m=>m.version)).size!==1)return null;
 return matches[0];
}
export function lifetimeAntlers(entry,entries=[]){
 const {g,spec,r}=entry??{};
 if(!g||!r||entry.boss||r.legend||r.side||entry.mode==="Field trial"||g.forced||
  spec?.type!=="deer"||!Object.hasOwn(traits,spec.name)||g.sex!=="Male"||
  g.feature!=="Antler"||!g.metrics||!validGenes(g)||g.version!==2)return [];
 const bySeason=new Map();
 for(const e of entries){
  const old=e?.g;
  if(e?.r?.side!==-1&&e?.r?.side!==1)continue;
  if(e.spec?.name!==spec.name||old?.seed!==g.seed||old.dna!==g.dna||old.sex!==g.sex||
    old.feature!=="Antler"||!old.metrics||!validGenes(old)||!Number.isSafeInteger(e.r.season)||
    old.year!==e.r.season||old.year>=g.year||old.age>=g.age)continue;
  if(!bySeason.has(old.year))bySeason.set(old.year,{season:old.year,age:old.age,source:"Recorded shed-year · re-rendered",genes:copy(old)});
 }
 const origin=provenance(spec,g);
 if(origin){
  for(let years=1;years<=20&&origin.months-12*years>=12;years++){
   const season=g.year-years;if(bySeason.has(season))continue;
   const genes=produce(spec,g,origin.prep,origin.version,origin.months-12*years,season);
   if(genes.seed!==g.seed||genes.dna!==g.dna||!validGenes(genes))continue;
   bySeason.set(season,{season,age:genes.age,source:"Reconstructed · current condition/rack rules",genes});
  }
 }
 return [...bySeason.values()].sort((a,b)=>a.age-b.age||a.season-b.season).slice(-20)
  .concat({season:g.year,age:g.age,source:"Recovered trophy",genes:copy(g)});
}
