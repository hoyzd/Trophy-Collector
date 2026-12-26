import test from "node:test";
import assert from "node:assert/strict";
import {fresh,restore,species,regions,settle,hunts,bystanders} from "../src/game.js";
import {plan,deploy,harvest} from "../src/free.js";
import {order,cases,champion,beginCase,evidence,investigate,collectCase,file} from "../src/story.js";
import {genetics} from "../src/genetics.js";
import {assignment} from "../src/episodes.js";
import {habitat,visitor,express} from "../src/population.js";
import {formation,measure} from "../src/trophy.js";
import {fusedCrown} from "../src/bone.js";
import {supported,savedBuilder} from "../src/wildlife.js";
import {Group} from "../vendor/three.module.min.js";

test("both reserve racks use the measured paths and preserve the harvest revision",()=>{
  const save=fresh(),account=save.freeHunt;
  for(const [i,version] of ["buck-1","mule-1"].entries()){
    const spec=regions[6][i],genes=champion(spec,6,i);
    const before=JSON.stringify(genes),parts=formation(spec,genes);
    const rack=fusedCrown(new Group(),spec,genes);
    const markers=rack.children.filter(o=>o.isPoints);
    assert.equal(markers.length,parts.length);
    for(const [j,marker] of markers.entries()){
      assert.deepEqual(marker.geometry.attributes.position.array,new Float32Array(parts[j].path.flat()));
    }
    assert.equal(rack.children.filter(o=>o.isMesh).length,2);
    assert.equal(JSON.stringify(genes),before);
    assert.deepEqual(measure(parts),genes.metrics);
    const h=plan(save,"reserve",[],0);
    deploy(account,h);
    const report=harvest(account,h,{spec,genes,bodyVersion:version,zones:["Lungs"]},14);
    assert.equal(report.bodyVersion,version);
  }
  assert.deepEqual(restore(JSON.stringify(save)).freeHunt.harvests,account.harvests);
});

// New wildlife must explicitly enter review. Keep this legacy list frozen
// and move entries out only after licensing, field and inspection checks.
test("every playable species and regional boss has a model review disposition",()=>{
  const deer=["Whitetail","Albino whitetail","Mule"];
  const antelope=["Impala","Gazelle","Springbok","Lechwe","Waterbuck","Bongo","Oryx","Kudu","Sitatunga","Eland","Duiker"];
  const heavy=["Wildebeest","Warthog","Cheetah","Lion","Zebra","Hippo","Rhino","Elephant","Okapi","Elk","Giraffe","Ostrich","Moose","Leopard","Buffalo","Bushpig","Crocodile"];
  const canids=["Coyote","Silver-phase red fox"];
  const pending=[];
  pending.push("Eastern wild turkey","Feral hog");
  const current=species.filter(supported).map(s=>s.name);
  assert.deepEqual(new Set(current),new Set([...deer.filter(n=>n!=="Albino whitetail"),...heavy,...antelope]));
  const names=new Set([...species.map(s=>s.name),...order.flatMap(c=>cases(c).map(e=>e.animal))]);
  assert.deepEqual(names,new Set([...deer,...heavy,...antelope,...canids,...pending]));
});

test("hippo campaign saves retain the actual body and legacy socket dimensions",()=>{
  const save=fresh(),spec=species.find(s=>s.name==="Hippo");
  const genes=champion(spec,2,3);
  assert.equal(genes.dentition,2);
  assert.deepEqual(measure(formation(spec,genes)),genes.metrics);
  const legacy={...genes,score:157};
  delete legacy.dentition;
  legacy.metrics=measure(formation(spec,legacy));
  assert.equal(legacy.metrics.spread,119.9);
  assert.ok(genes.metrics.spread<legacy.metrics.spread);
  assert.equal(genes.length,legacy.length);
  const h=hunts.find(h=>h.animal===spec);
  for(const earlier of hunts.slice(0,h.n))
    settle(save,earlier,Array.from({length:earlier.count},()=>["Body"]));
  const shot={zones:["Lungs"],distance:14};
  settle(save,h,[{...shot,genes:legacy},{...shot,genes,bodyVersion:"hippo-1"}]);
  const saved=restore(JSON.stringify(save));
  assert.equal(saved.next,h.n+1);
  assert.deepEqual(saved.reports.at(-2).genes,legacy);
  assert.equal(saved.reports.at(-2).bodyVersion,undefined);
  assert.equal(saved.reports.at(-1).bodyVersion,"hippo-1");
  assert.deepEqual(saved.reports.at(-1).genes,genes);
});

test("both elephant legends mature without changing archived ivory or awards",()=>{
  const spec=species.find(s=>s.name==="Elephant");
  for(const c of [2,5]){
    const g=champion(spec,c,4);
    assert.equal(g.age,c===2?38:48);
    assert.equal(g.sex,c===2?"Female":"Male");
    assert.equal(g.maturity,1);
    assert.equal(g.dentition,2);
    const paths=formation(spec,g);
    assert.equal(paths.length,2);
    assert.deepEqual(measure(paths),g.metrics);
    const legacy=genetics(spec,g.seed,0,true,{months:90,sex:g.sex,rack:2});
    assert.ok(g.length>legacy.length);
    for(const genes of [legacy,g]){
      const save=fresh(),account=save.freeHunt;
      for(const [slot,entry] of cases(c).entries()){
        beginCase(account,c);
        const survey=assignment(save,c);
        if(slot===4){
          assert.equal(survey.survey,true);
          assert.deepEqual(survey.profile,g);
          assert.equal(survey.framing.glass,2);
          assert.equal(collectCase(account,{...survey,confirmed:true},{genes:g,zones:["Lungs"],distance:26}),undefined);
        }
        evidence(account,c,slot,entry.site);
        investigate(account,c,entry.answer);
        if(slot===4)assert.deepEqual(assignment(save,c).profile,survey.profile);
        const other=regions[c].find(s=>s.name===entry.animal);
        const hit={zones:["Lungs"],distance:26,genes:slot===4?genes:champion(other,c,slot)};
        if(slot===4&&genes===g)hit.bodyVersion="elephant-1";
        assert.ok(collectCase(account,{c,regional:true,slot,confirmed:true,gun:0},hit));
      }
      const saved=restore(JSON.stringify(save)).freeHunt;
      assert.deepEqual(file(saved,c).trophies,JSON.parse(JSON.stringify(file(account,c).trophies)));
      assert.equal(saved.credits,account.credits);
    }
  }
});

test("mission preloads use the same bystanders as the field",()=>{
  for(const h of hunts){
    const pool=hunts.filter(m=>m.c===h.c&&m.id!==h.id);
    assert.deepEqual(bystanders(h),[0,1].map(i=>pool[(h.i+i)%pool.length].animal));
  }
  for(const c of order){
    for(const [i,entry] of cases(c).entries()){
      const animal=regions[c].find(s=>s.name===entry.animal);
      const guests=bystanders({regional:true,c,i,animal});
      assert.equal(guests.length,c>=6?0:2);
      assert.ok(guests.every(s=>s!==animal&&regions[c].includes(s)));
      assert.deepEqual(bystanders({free:true,c}),[]);
    }
  }
});

test("elephant Free Hunt removes just the resident taken and preserves both measured tusks",()=>{
  const spec=species.find(s=>s.name==="Elephant");
  let state=fresh();
  for(const c of [2,5]){
    const account=state.freeHunt,h=plan(state,c,[],0);
    assert.ok(deploy(account,h));
    const world=habitat(account,c,h.species,"a1".repeat(16));
    const record=visitor(world,c,spec,0,new Set(),()=>0);
    const genes=express(world,spec,record);
    const expected=world.regions[c].Elephant.filter(a=>a!==record).map(a=>a.seed);
    const actor={spec,genes,record,zones:["Lungs"],bodyVersion:"elephant-1"};
    const report=harvest(account,h,actor,23);
    assert.ok(report);
    assert.equal(harvest(account,h,actor,23),undefined);
    state=restore(JSON.stringify(state));
    const saved=state.freeHunt.harvests.at(-1);
    assert.equal(saved.bodyVersion,"elephant-1");
    assert.equal(saved.genes.seed,record.seed);
    assert.deepEqual(measure(formation(spec,saved.genes)),genes.metrics);
    assert.deepEqual(state.freeHunt.wildlife.regions[c].Elephant.map(a=>a.seed),expected);
    assert.equal(state.freeHunt.credits,account.credits);
  }
});

test("African horn measurements survive sex differences, field harvest and restore",()=>{
  for(const [c,name] of [[0,"Gazelle"],[1,"Impala"],[2,"Lechwe"],[2,"Waterbuck"],[3,"Springbok"],[1,"Kudu"],[3,"Oryx"],[4,"Bongo"],[5,"Sitatunga"],[1,"Eland"],[4,"Duiker"]]){
    const state=fresh(),h=plan(state,c,[],0),spec=h.species.find(s=>s.name===name);
    deploy(state.freeHunt,h);
    for(const sex of ["Male","Female"]){
      const genes=genetics(spec,"b6".repeat(16),0,false,{sex,months:72});
      const paths=formation(spec,genes);
      const pair=sex==="Male"||["Gazelle","Springbok","Bongo","Oryx","Eland","Duiker"].includes(name);
      assert.equal(paths.length,pair?2:0,name);
      if(pair)assert.deepEqual(measure(paths),genes.metrics);
      harvest(state.freeHunt,h,{spec,genes,bodyVersion:"antelope-1",zones:["Lungs"]},20);
    }
    assert.deepEqual(restore(JSON.stringify(state)).freeHunt.harvests,state.freeHunt.harvests);
  }
});

test("protected cat and hoofed sightings preview the same individual as the dedicated hunt",()=>{
  for(const [c,slot] of [[0,0],[1,0],[2,0],[2,1],[3,1],[1,1],[3,0],[4,1],[5,0],[5,2],[1,2],[4,0],[0,3],[0,4],[3,3],[0,1],[0,2]]){
    const s=fresh(),a=s.freeHunt;
    for(let i=0;i<=slot;i++){
      beginCase(a,c);
      const sighting=assignment(s,c);
      const entry=cases(c)[i];
      evidence(a,c,i,entry.site);
      investigate(a,c,entry.answer);
      const hunt=assignment(s,c);
      if(i===slot){
        assert.equal(sighting.framing.glass,["Zebra","Kudu","Bongo","Oryx","Sitatunga","Eland"].includes(entry.animal)?2:3);
        assert.equal(sighting.survey,true);
        assert.equal(hunt.survey,false);
        if(entry.animal==="Wildebeest"){
          assert.equal(entry.sign,"strap");
          assert.equal(hunt.profile.score,160);
          assert.equal(hunt.profile.coat,"Melanistic");
          assert.equal(formation(hunt.animal,hunt.profile).length,2);
        }else if(entry.animal==="Warthog"){
          assert.equal(entry.sign,"clay");
          assert.equal(hunt.profile.score,184);
          assert.deepEqual(hunt.profile.metrics.segments,[[-1,"Tusk",38.3,false],[1,"Tusk",35.8,false]]);
        }else if(entry.animal==="Cheetah"){
          assert.equal(entry.sign,"collar");
          assert.equal(hunt.profile.score,120);
          assert.equal(hunt.profile.coat,"Leucistic");
        }else if(entry.animal==="Lion"){
          assert.equal(entry.sign,"bell");
          assert.equal(hunt.profile.score,129);
          assert.equal(hunt.framing.distance,18);
        }else if(entry.animal==="Zebra"){
          assert.deepEqual(bystanders(sighting),[hunt.animal,hunt.animal]);
          assert.equal(hunt.band,false);
          assert.equal(hunt.profile.coat,"Leucistic");
          assert.equal(hunt.profile.score,108);
          assert.equal(formation(hunt.animal,hunt.profile).length,0);
        }else assert.ok(hunt.profile.metrics);
        assert.deepEqual(hunt.profile,sighting.profile);
      }else{
        assert.ok(collectCase(a,{...hunt,confirmed:true},{zones:["Lungs"],genes:hunt.profile,distance:20}));
      }
    }
  }
});

test("new leopard harvests retain their body revision without rewriting legacy trophies",()=>{
 const save=fresh(),spec=species.find(s=>s.name==="Leopard");
 const region=regions.findIndex(pool=>pool.includes(spec));
 assert.ok(region>=0);
 const h=plan(save,region,[],0);
 assert.ok(deploy(save.freeHunt,h));
 assert.ok(h.species.includes(spec));
 for(const [seed,bodyVersion] of [["c1".repeat(16),undefined],["d2".repeat(16),"leopard-2"]]){
  const genes=genetics(spec,seed,0,false,{months:72,sex:"Male"});
  const report=harvest(save.freeHunt,h,{spec,genes,bodyVersion,zones:["Body"]},24);
  assert.ok(report);
  assert.equal(report.bodyVersion,bodyVersion);
 }
 const restored=restore(JSON.stringify(save)).freeHunt;
 assert.deepEqual(restored.harvests,save.freeHunt.harvests);
 assert.equal(restored.harvests.at(-2).bodyVersion,undefined);
 assert.equal(restored.harvests.at(-1).bodyVersion,"leopard-2");
});

test("authored wildlife revisions preserve existing individual trophies and legacy previews",()=>{
 for(const name of ["Buffalo","Bushpig","Ostrich"]){
  const save=fresh(),spec=species.find(s=>s.name===name),region=regions.findIndex(r=>r.includes(spec));
  const h=plan(save,region,[],0);assert.ok(deploy(save.freeHunt,h));
  for(const [seed,bodyVersion] of [["c1".repeat(16),name==="Ostrich"?"ostrich-1":undefined],["d2".repeat(16),name.toLowerCase()+"-2"]]){
   const genes=genetics(spec,seed,0,false,{months:72,sex:"Male"});
   const report=harvest(save.freeHunt,h,{spec,genes,bodyVersion,zones:["Body"]},24);
   assert.ok(report);assert.equal(report.bodyVersion,bodyVersion);
   if(genes.length)assert.deepEqual(measure(formation(spec,genes)),genes.metrics);
  }
  assert.deepEqual(restore(JSON.stringify(save)).freeHunt.harvests,save.freeHunt.harvests);
 }
});

test("new crocodile harvests retain their body revision without rewriting legacy trophies",()=>{
 const save=fresh(),spec=species.find(s=>s.name==="Crocodile");
 const region=regions.findIndex(pool=>pool.includes(spec));
 assert.ok(region>=0);
 const h=plan(save,region,[],0);
 assert.ok(deploy(save.freeHunt,h));
 assert.ok(h.species.includes(spec));
 for(const [seed,bodyVersion] of [["c1".repeat(16),undefined],["d2".repeat(16),"crocodile-2"]]){
  const genes=genetics(spec,seed,0,false,{months:72,sex:"Male"});
  const report=harvest(save.freeHunt,h,{spec,genes,bodyVersion,zones:["Body"]},24);
  assert.ok(report);
  assert.equal(report.bodyVersion,bodyVersion);
 }
 const restored=restore(JSON.stringify(save)).freeHunt;
 assert.deepEqual(restored.harvests,save.freeHunt.harvests);
 assert.equal(restored.harvests.at(-2).bodyVersion,undefined);
 assert.equal(restored.harvests.at(-1).bodyVersion,"crocodile-2");
});


test("replacement wildlife removes only the harvested persistent resident and cannot pay twice",()=>{
 for(const name of ["Buffalo","Bushpig","Ostrich"]){
  const spec=species.find(s=>s.name===name),c=regions.findIndex(pool=>pool.includes(spec));
  const save=fresh(),account=save.freeHunt,h=plan(save,c,[],0);
  assert.ok(deploy(account,h));assert.ok(h.species.includes(spec));
  const world=habitat(account,c,h.species,"a1".repeat(16));
  const record=visitor(world,c,spec,0,new Set(),()=>0);
  const genes=express(world,spec,record),version=name.toLowerCase()+"-2";
  const before=world.regions[c][name].filter(r=>r!==record).map(r=>r.seed);
  const actor={spec,genes,record,bodyVersion:version,zones:["Body"]};
  const report=harvest(account,h,actor,24);
  assert.ok(report,name);assert.equal(report.bodyVersion,version);
  const credits=account.credits;
  assert.equal(harvest(account,h,actor,24),undefined);
  assert.equal(account.credits,credits);
  const restored=restore(JSON.stringify(save)).freeHunt;
  assert.deepEqual(restored.wildlife.regions[c][name].map(r=>r.seed),before);
  assert.deepEqual(restored.harvests.at(-1).genes,report.genes);
  assert.equal(restored.harvests.at(-1).genes.seed,record.seed);
  assert.equal(restored.harvests.at(-1).bodyVersion,version);
  assert.equal(restored.credits,credits);
 }
});

test("archived model revisions cannot be resolved under the wrong species",()=>{
 const names=["Buffalo","Bushpig","Ostrich","Leopard","Crocodile"];
 for(const name of names){
  const spec=species.find(s=>s.name===name);
  assert.ok(supported(spec));
  for(const other of names.filter(n=>n!==name)){
   assert.throws(()=>savedBuilder(spec,other.toLowerCase()+"-2",true),/Unknown model revision/);
  }
  assert.throws(()=>savedBuilder(spec,name.toLowerCase()+"-999",true),/Unknown model revision/);
 }
});
