import test from "node:test";
import assert from "node:assert/strict";
import {fresh,restore,species,regions} from "../src/game.js";
import {plan,deploy,harvest} from "../src/free.js";
import {order,cases,champion} from "../src/story.js";
import {formation,measure} from "../src/trophy.js";
import {fusedCrown} from "../src/bone.js";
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
  const canids=["Coyote","Silver-phase red fox"];
  const pending=`Impala Gazelle Zebra Wildebeest Lion Kudu Eland Warthog Giraffe Buffalo Leopard Waterbuck Lechwe Hippo Crocodile Elephant Oryx Springbok Ostrich Cheetah Rhino Bongo Okapi Duiker Bushpig Sitatunga Elk Moose`.split(" ");
  pending.push("Eastern wild turkey","Feral hog");
  const names=new Set([...species.map(s=>s.name),...order.flatMap(c=>cases(c).map(e=>e.animal))]);
  assert.deepEqual(names,new Set([...deer,...canids,...pending]));
});
