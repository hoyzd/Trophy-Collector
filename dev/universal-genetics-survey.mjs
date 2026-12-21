import {species} from "../src/game.js";
import {genetics,validGenes} from "../src/genetics.js";
import {founderVariation,inheritVariation,variationIntent,wildlifeFamily} from "../src/v4WildlifeFoundation.js";
import {genome} from "../src/dna.js";
import {traits} from "../src/genetics.js";
const seed=i=>i.toString(16).padStart(32,"0");
const train=Number(process.argv[2]??8192),verify=Number(process.argv[3]??4096);
if(![train,verify].every(n=>Number.isSafeInteger(n)&&n>=100&&n<=1000000))throw Error("Invalid survey size");
const totals=[0,0,0,0];let invalid=0,draws=0;
for(const spec of species)for(const sex of ["Male","Female"]){
 if(sex==="Female"&&spec.type==="deer")continue;
 const a=[],b=[];
 for(let i=0;i<train+verify;i++){
  const key=seed(i<train?i+1:Math.max(65536,train)+i-train+1);
  const g=genetics(spec,key,0,false,{sex,month:9,generatorVersion:2,mutationVersion:1,variationDNA:founderVariation(key)});
  draws++;if(!validGenes(g))invalid++;
  if(g.maturity>=.95)(i<train?a:b).push(g.score);
 }
 a.sort((x,y)=>x-y);const q=p=>a[Math.floor((a.length-1)*p)];
 const hi=Math.min(q(.9999)+1,a.at(-1)),mid=Math.min(hi-1,q(.9995)+1),lo=Math.min(mid-1,q(.995)+1);
 const cut=[lo,mid,hi],counts=cut.map(x=>b.filter(v=>v>=x).length);
 totals[0]+=b.length;counts.forEach((v,i)=>totals[i+1]+=v);
 console.log(JSON.stringify({species:spec.name,sex,train:a.length,verify:b.length,cut,counts,max:a.at(-1)}));
}
console.log(JSON.stringify({draws,totals,invalid}));
let serial=0,invalidGenerations=0;const intents={};
for(const spec of species){
 let group=[];
 for(let generation=0;generation<4;generation++){
  const next=[];
  for(let i=0;i<512;i++){
   const key=seed(++serial),mother=group[(2*i)%512],father=group[(2*i+137)%512];
   const dna=genome(key,mother?.dna,father?.dna),vd=generation?inheritVariation(key,mother.vd,father.vd):founderVariation(key),sex=i%2?"Female":"Male";
   const g=genetics(spec,key,0,false,{dna,sex,month:9,generatorVersion:2,mutationVersion:1,variationDNA:vd});
   if(!validGenes(g))invalidGenerations++;
   for(const t of variationIntent(vd,wildlifeFamily(spec,traits[spec.name],sex)))intents[t]=(intents[t]??0)+1;
   next.push({dna,vd});
  }
  group=next;
 }
}
console.log(JSON.stringify({generations:4,individuals:serial,invalidGenerations,intents}));
if(invalid||invalidGenerations)process.exitCode=1;
