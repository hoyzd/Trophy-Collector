import test from "node:test";
import assert from "node:assert/strict";
import {archiveRecoveredCrown,restoreArchivedPhenotype,archivedMeasurements,archivedCrownInspection} from "../src/v4PhenotypeArchive.js";
import {stampRenderedCrown} from "../src/v4RenderedCrown.js";

const spec={name:"Whitetail"},genes={seed:"live-buck",sex:"Male",age:5,kg:90,score:172,metrics:{points:10}};
const part={side:1,kind:"Beam",radius:2,path:[[0,0,0],[0,40,0]]};
const root={children:[{isMesh:true,geometry:{}}]};
const report={genes,bodyVersion:"buck-1",reward:250};
const actor={spec,genes,bodyVersion:"buck-1",mode:"down",paid:true,crownRoot:root};
assert.equal(stampRenderedCrown(root,spec,genes,[part],{source:"loft"}),true);

test("recovered crown is stored compactly with exact geometry, original reward and identity",()=>{
 const saved=archiveRecoveredCrown(report,actor);
 assert.notEqual(saved,report);
 assert.equal(saved.reward,250);
 assert.equal(saved.genes,genes);
 assert.equal(report.phenotype,undefined);
 assert.ok(saved.phenotype.packed);
 assert.equal(saved.phenotype.parts,undefined);
 const persisted=JSON.parse(JSON.stringify(saved));
 const restored=restoreArchivedPhenotype(persisted,spec);
 assert.deepEqual(restored.phenotype.parts[0].path,part.path);
 assert.equal(archivedMeasurements(persisted,spec).metrics.total,40);
 assert.equal(archivedMeasurements(persisted,spec).source,"captured");
});

test("unrecovered, unpaid, stale or unstamped actors preserve the original report",()=>{
 for(const change of [{mode:"walk"},{paid:false},{genes:{...genes}},{bodyVersion:"buck-2"},{crownRoot:{}},{spec:{name:"Mule"}}])
  assert.equal(archiveRecoveredCrown(report,{...actor,...change}),report);
 assert.equal(archiveRecoveredCrown({...report,bodyVersion:undefined},actor).phenotype,undefined);
});

test("archive size budget never erases previous trophies or blocks ordinary rewards",()=>{
 const prior=[{phenotype:{data:"x".repeat(256*1024)}}];
 assert.equal(archiveRecoveredCrown(report,actor,prior),report);
 assert.equal(prior[0].phenotype.data.length,256*1024);
});

test("tampered stored measurement fails rather than falling back to a new rack",()=>{
 const saved=JSON.parse(JSON.stringify(archiveRecoveredCrown(report,actor)));
 saved.phenotype.metrics.total=999;
 assert.equal(archivedMeasurements(saved,spec),null);
});

test("Lodge uses original measurements and only focuses matching rendered paths",()=>{
 const stored=JSON.parse(JSON.stringify(archiveRecoveredCrown(report,actor)));
 const result=archivedCrownInspection(stored,spec,root,genes);
 assert.equal(result.source,"captured");
 assert.equal(result.metrics.total,40);
 assert.equal(result.breakdown.sides[1].primary[0].lengthCm,40);
 assert.equal(result.focus,true);
 const changed={children:[{isMesh:true,geometry:{}}]};
 assert.equal(stampRenderedCrown(changed,spec,genes,[{...part,path:[[0,0,0],[0,60,0]]}],{source:"loft"}),true);
 const mismatch=archivedCrownInspection(stored,spec,changed,genes);
 assert.equal(mismatch.focus,false);
 assert.equal(mismatch.metrics.total,40);
 assert.equal(archivedCrownInspection(stored,spec,{},genes).focus,false);
});

test("Lodge distinguishes corrupt archives from old unarchived trophies",()=>{
 const stored=JSON.parse(JSON.stringify(archiveRecoveredCrown(report,actor)));
 stored.phenotype.metrics.total=999;
 assert.deepEqual(archivedCrownInspection(stored,spec,root,genes),{source:"unavailable",metrics:null,breakdown:null,focus:false});
 const legacy=archivedCrownInspection(report,spec,root,genes);
 assert.equal(legacy.source,"legacy");
 assert.equal(legacy.metrics.points,10);
});

test("Lodge refuses another animal or another growth season even when the paths match",()=>{
 const original={...genes,stage:"Hard",year:3};
 const source={children:[{isMesh:true,geometry:{}}]};
 assert.equal(stampRenderedCrown(source,spec,original,[part],{source:"loft"}),true);
 const archived=archiveRecoveredCrown({...report,genes:original},{...actor,genes:original,crownRoot:source});
 assert.equal(archivedCrownInspection(archived,spec,source,original).focus,true);
 for(const changed of [{...original,seed:"other-buck"},{...original,year:4},{...original,stage:"Velvet"}]){
  const other={children:[{isMesh:true,geometry:{}}]};
  assert.equal(stampRenderedCrown(other,spec,changed,[part],{source:"loft"}),true);
  const inspection=archivedCrownInspection(archived,spec,other,changed);
  assert.equal(inspection.focus,false);
  assert.equal(inspection.metrics.total,40);
  assert.equal(inspection.source,"captured");
 }
 // Save reload creates a different genes object, but the same recorded identity is valid.
 const cloned={...original},reloaded={children:[{isMesh:true,geometry:{}}]};
 assert.equal(stampRenderedCrown(reloaded,spec,cloned,[part],{source:"loft"}),true);
 assert.equal(archivedCrownInspection(archived,spec,reloaded,cloned).focus,true);
});
