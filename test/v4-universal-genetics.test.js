import test from "node:test";
import assert from "node:assert/strict";
import {genome} from "../src/dna.js";
import {facialMark,facialPigment} from "../src/v4WildlifeFoundation.js";
import {archiveLineage,validLineage,lineageView} from "../src/v4FarmEvidence.js";
import {habitat,express,advance,validWildlife} from "../src/population.js";
import {species,regions} from "../src/game.js";
const seed=i=>i.toString(16).padStart(32,"0");
test("facial pigment affects only eligible individual skull vertices",()=>{
 const g={seed:seed(7),coat:"Natural",mutationVersion:1,variationDNA:"ffff0000ffffffff"};
 const mark=facialMark(g);assert.ok(mark);
 assert.ok(facialPigment(mark,.53,Math.PI+.28).some(x=>x!==1));
 assert.deepEqual(facialPigment(mark,0,0),[1,1,1]);
 assert.equal(facialMark({...g,mutationVersion:undefined}),null);
 assert.equal(facialMark({...g,variationDNA:"ffffffffffffffff"}),null);
});
test("bloodline retains real grandparents, offspring and unknown parents",()=>{
 const a=(i,born,sex,parents=[])=>({seed:seed(i),born,sex,parents,dna:genome(seed(i))});
 const grandma=a(1,-60,"Female"),dam=a(2,-30,"Female",[grandma.seed,seed(99)]),child=a(3,0,"Male",[dam.seed]),calf=a(4,18,"Female",[child.seed]);
 const w={regions:{0:{Lion:[calf]}}};
 for(const r of [grandma,dam,child])assert.equal(archiveLineage(w,"Lion",r,"departed",20),true);
 assert.equal(validLineage(w,[{name:"Lion"}],20,new Set([calf.seed])),true);
 const tree=lineageView(w,"Lion",child.seed,20);
 assert.equal(tree.parents[0].seed,dam.seed);
 assert.deepEqual(tree.grandparents.map(r=>r.seed),[grandma.seed,seed(99)]);
 assert.equal(tree.grandparents[1].status,"unknown");assert.equal(tree.offspring[0].seed,calf.seed);
 assert.equal(lineageView(w,"Zebra",child.seed,20),null);
});
test("candidate universal rollout preserves old residents and produces new genomes in every region",()=>{
 const account={},w=habitat(account,0,regions[0],seed(100),false);
 const before=JSON.stringify(w.regions[0]);habitat(account,0,regions[0],seed(100),true,true);
 assert.equal(JSON.stringify(w.regions[0]),before);
 for(let c=1;c<regions.length;c++)habitat(account,c,regions[c],seed(100),true,true);
 for(let c=1;c<regions.length;c++)for(const group of Object.values(w.regions[c]))for(const a of group)assert.equal(a.generatorVersion,2);
 assert.equal(validWildlife(w,regions),true);
 // Two full years of migration/breeding and an actual save round trip.
 for(let i=0;i<24;i++)advance(w,30,species,new Set(),()=>0,1);
 assert.equal(validWildlife(JSON.parse(JSON.stringify(w)),regions),true);
 for(const [c,region] of Object.entries(w.regions))for(const [name,group] of Object.entries(region))for(const a of group){
  const g=express(w,species.find(s=>s.name===name),a);assert.equal(g.seed,a.seed);assert.equal(g.dna,a.dna);
 }
});
