import {species,regions,fresh} from "../src/game.js";
import {genetics} from "../src/genetics.js";
import {habitat,advance,express} from "../src/population.js";
const [count="100000",seed="survey"]=process.argv.slice(2);
function summarize(generate,n){
  const values={score:[],spread:[],points:[],kg:[],potential:[]},coats={};
  let legendary=0,compound=0,abnormal=0,antlered=0;
  for(let i=0;i<n;i++){
    const g=generate(i);
    coats[g.coat]=(coats[g.coat]||0)+1;
    if(g.tier===4){legendary++;if(g.coat!=="Natural")compound++}
    if(g.feature==="Antler"){antlered++;if(g.form!=="Typical")abnormal++}
    for(const [k,a] of Object.entries(values)){
      const v=g[k]??g.metrics?.[k];
      if(v!==undefined){if(!Number.isFinite(v))throw Error(g.seed);a.push(v)}
    }
  }
  for(const [k,a] of Object.entries(values)){
    a.sort((x,y)=>x-y);
    values[k]=[0,.5,.95,.99,1].map(p=>a[Math.floor(p*(a.length-1))]);
  }
  console.log({n,coats,legendary,compound,antlered,abnormal,values});
}
summarize(i=>genetics(species[i%species.length],seed+i),+count);
const a=fresh().freeHunt;
regions.forEach((list,c)=>habitat(a,c,list,"a".repeat(32)));
const w=a.wildlife,offspring=[];
for(let i=0;i<100;i++){
  advance(w,360,species);
  for(const region of Object.values(w.regions))for(const [name,group] of Object.entries(region)){
    const spec=species.find(s=>s.name===name);
    for(const individual of group)if(individual.parents.length&&individual.born>i*12+9)
      offspring.push(express(w,spec,individual));
  }
}
console.log("100 years, wildlife bytes",JSON.stringify(w).length,"offspring sampled in birth year");
summarize(i=>offspring[i],offspring.length);
