import {hunts,species} from "./game.js";
import {trophyRarity,trophyTier} from "./genetics.js";

export function catalogue(state){
  return [
    ...state.reports.map((r,i)=>({key:"c"+i,r,spec:hunts[r.n].animal,boss:hunts[r.n].boss,mode:"Campaign"})),
    ...state.freeHunt.harvests.map((r,i)=>({key:"f"+i,r,spec:species[r.id],mode:r.expansionTrophy?"Regional campaign":"Free Hunt",boss:!!r.expansionTrophy})),
    ...(state.freeHunt.trials??[]).map(r=>({key:"t"+r.gun,r,spec:species[r.id],mode:"Field trial"})),
    ...(state.freeHunt.wildlife?.sheds??[]).map((r,i)=>({key:"s"+i,r,spec:species.find(s=>s.name===r.species),mode:"Shed"}))
  ].map(entry=>({...entry,g:entry.r.genes,score:entry.r.side?entry.r.score:entry.r.genes?.score}));
}
const coats={Natural:0,Pale:1,Piebald:2,Melanistic:3,Leucistic:4,Albino:5};
export function records(entries){
  const best=new Map(),counts=new Map(),pairs=new Map();
  let broken=0,harvests=0,sheds=0,matches=0;
  function count(key){counts.set(key,(counts.get(key)||0)+1)}
  function track(key,value,entry,unit=" pts"){
    if(!Number.isFinite(value)||value<=0)return;
    const prev=best.get(key);
    if(!prev||value>prev.value){
      if(prev&&entry.r.date)broken++;
      best.set(key,{value,entry,unit});
    }
  }
  for(const e of entries.slice().sort((a,b)=>(a.r.date??0)-(b.r.date??0))){
    const {r,g,spec,boss}=e;
    if(r.side){
      sheds++;
      track("Largest shed",r.score,e);
      const id=g.seed+"/"+r.season;
      const other=pairs.get(id);
      if(other&&other.side!==r.side){
        matches++;
        track("Matching pair",other.score+r.score,e);
      }
      pairs.set(id,r);
      continue;
    }
    harvests++;
    count(spec.name);
    if(boss)count("Campaign bosses");
    // Authored permit trophies belong in the Lodge without displacing
    // a hunter's records for naturally occurring animals.
    if(r.legend){count("Permit legends");continue}
    if(r.expansionTrophy){count("Regional trophies");continue}
    if(!g)continue;
    const rarity=trophyRarity(e);if(rarity)count(rarity);
    if(g.coat!=="Natural")count(g.coat);
    track("Best score",g.score,e);
    track(spec.name,g.score,e);
    track("Weight",g.kg,e," kg");
    track("Oldest",g.age,e," yr");
    track("Coat rarity",coats[g.coat],e,null);
    if(g.coat!=="Natural")track("Coat + class",coats[g.coat]+trophyTier(e),e,null);
    if(["Horn","Tusk"].includes(g.feature))track(g.feature,g.length,e," cm");
    if(!g.metrics||g.feature!=="Antler")continue;
    count(g.form);
    track(g.form,g.score,e);
    for(const [name,field] of [["Spread","spread"],["Beam","length"],["Tine","longest"],["Base girth","mass"],["Points","points"]])
      track(name,g.metrics[field],e,field==="points"?"":" cm");
  }
  return {best,counts,broken,harvests,sheds,matches};
}
