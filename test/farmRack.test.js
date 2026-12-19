import {test} from "node:test";
import assert from "node:assert/strict";
import {deer} from "../src/reserve.js";
import {genetics,inspect,validGenes} from "../src/genetics.js";
import {formation,measure,boneRadius} from "../src/trophy.js";
import {fresh,regions,restore} from "../src/game.js";
import {habitat,express} from "../src/population.js";

const spec=deer[0];
const grow=(i,life={})=>genetics(spec,i.toString(16).padStart(32,"0"),0,false,
  {months:72,farmRack:1,...life});

test("natural Ohio extremes score from the preserved beam arcs, girths and inner spread",()=>{
  for(const i of [1245,20132,158877,36550]){
    const g=grow(i);
    assert.ok(validGenes(g));
    const parts=formation(spec,JSON.parse(JSON.stringify(g)));
    assert.deepEqual(measure(parts),g.metrics);
    assert.deepEqual(parts,formation(spec,grow(i)));
    const n=g.metrics.segments.reduce((s,[,kind,n])=>s+(kind==="Beam"||n>=2.54&&kind!=="Fused"?n:0),0);
    assert.ok(Math.abs((n+g.inside+g.circumferences)/2.54-g.score)<1);
    assert.ok(g.inside<g.metrics.spread);
    assert.ok(grow(i,{health:.15,nutrition:.4}).score<g.score);
    assert.doesNotMatch(inspect(spec,g,100,true),/pts|CR|Legendary/);
    assert.equal(grow(i,{months:17}).metrics.points,2);
    assert.equal(grow(i,{month:1}).metrics,undefined);
  }
  const giant=grow(158877);
  assert.equal(giant.form,"Non-typical");
  assert.ok(giant.score>=400 && giant.metrics.points>=30);
  assert.ok(grow(20132).score>=350);
  assert.ok(grow(1245).score<160);
});

test("ordinary adult bucks predominate and unusual growth occurs without boosted odds",()=>{
  const kinds=new Set();
  let ordinary=0,rare=0;
  for(let i=0;i<2000;i++){
    const g=grow(i,{month:11});
    ordinary+=g.score<150;
    rare+=g.score>=200;
    for(const [,kind,,broken] of g.metrics.segments)kinds.add(broken?"Damage":kind);
  }
  assert.ok(ordinary>1600 && rare>0 && rare<35);
  for(const kind of ["Drop","Split","Kicker","Sticker","Damage"])assert.ok(kinds.has(kind),kind);
});

test("old living Ohio racks keep revision 3 through winter, with no change to other herds",()=>{
  const s=fresh();
  const enter=s=>habitat(s.freeHunt,7,regions[7],"a".repeat(32));
  const w=enter(s);
  w.farm.census=1;
  const a=w.regions[7].Whitetail[0],original=express(w,spec,a);
  const migrated=enter(restore(JSON.stringify(s)));
  const buck=migrated.regions[7].Whitetail[0];
  assert.deepEqual(express(migrated,spec,buck),original);
  migrated.seconds+=180;
  assert.equal(express(migrated,spec,buck).farmRack,2);
  assert.equal(genetics(spec,a.seed).farmRack,undefined);
});

test("clear crowded tips without changing scores, attachment points or archived rack shapes",()=>{
  let moved=0;
  for(const i of [57165,76233,86879,128503,162744,174903,38622,158877,1245]){
    const old=grow(i),g=grow(i,{farmRack:2});
    const original=formation(spec,old);
    const parts=formation(spec,JSON.parse(JSON.stringify(g)));
    assert.ok(validGenes(g));
    assert.equal(g.score,old.score);
    assert.deepEqual(g.metrics.segments,old.metrics.segments);
    assert.deepEqual(g.metrics,measure(parts));
    assert.deepEqual(parts,[-1,1].flatMap(side=>formation(spec,g,side)));
    for(const [index,p] of parts.entries()){
      assert.deepEqual(p.path[0],original[index].path[0]);
      if(p.kind==="Beam"||p.kind==="Fused")continue;
      const tip=p.path.at(-1);
      if(tip.some((n,i)=>n!==original[index].path.at(-1)[i]))moved++;
      for(const b of parts){
        if(b===p || b.side!==p.side)continue;
        for(const [k,v] of b.path.entries()){
          const gap=Math.hypot(...v.map((n,j)=>n-tip[j]))-boneRadius(b,k/(b.path.length-1));
          assert.ok(gap>=.55,[i,p.kind,b.kind,gap].join(" "));
        }
      }
    }
    assert.deepEqual(original,formation(spec,JSON.parse(JSON.stringify(old))));
  }
  assert.ok(moved>=10);
});

test("established census-two bucks keep the issued rack through the season",()=>{
  const s=fresh(),enter=s=>habitat(s.freeHunt,7,regions[7],"c".repeat(32));
  const w=enter(s);
  delete w.farm.rackFrom;
  const a=w.regions[7].Whitetail[0],before=express(w,spec,a);
  assert.equal(before.farmRack,1);
  const upgraded=enter(restore(JSON.stringify(s)));
  assert.deepEqual(express(upgraded,spec,a),before);
  upgraded.seconds+=180;
  assert.equal(express(upgraded,spec,a).farmRack,2);
});
