import test from "node:test";
import assert from "node:assert/strict";
import {archivePhenotype,validArchivedPhenotype,archivedMeasurements} from "../src/v4PhenotypeArchive.js";
const spec={name:"Whitetail"},report={bodyVersion:"buck-v3",genes:{seed:"id",sex:"Male",age:5,kg:90,score:172,metrics:{points:10}}};
const rendered={identity:"id",recovered:true,bodyVersion:"buck-v3",parts:[{side:1,kind:"Beam",radius:2,path:[[0,0,0],[0,40,0]]}],coat:"Natural"};
test("legacy records stay valid and unmodified; capture requires the recovered actor",()=>{
 assert.equal(validArchivedPhenotype(report,spec),true);
 assert.equal(archivedMeasurements(report,spec).source,"legacy");
 assert.equal(archivePhenotype(report,spec,{...rendered,identity:"wrong"}),null);
 assert.equal(archivePhenotype(report,spec,{...rendered,recovered:false}),null);
 const next=archivePhenotype(report,spec,rendered);
 assert.equal(next.genes,report.genes);assert.equal(report.phenotype,undefined);
 assert.equal(validArchivedPhenotype(JSON.parse(JSON.stringify(next)),spec),true);
 assert.equal(archivePhenotype(next,spec,rendered),null);
});
test("tampered archived measurements or model revisions fail validation",()=>{
 const r=archivePhenotype(report,spec,rendered);
 assert.equal(validArchivedPhenotype({...r,bodyVersion:"different"},spec),false);
 assert.equal(validArchivedPhenotype({...r,phenotype:{...r.phenotype,metrics:{...r.phenotype.metrics,total:999}}},spec),false);
 const m=archivedMeasurements(r,spec);m.metrics.total=1;
 assert.equal(r.phenotype.metrics.total,40);
});
