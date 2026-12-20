import test from "node:test";
import assert from "node:assert/strict";
import {archivePhenotype,validArchivedPhenotype,packArchivedPhenotype,restoreArchivedPhenotype} from "../src/v4PhenotypeArchive.js";
const spec={name:"Lion"},report={bodyVersion:"lion-v2",genes:{seed:"cat",sex:"Male",age:5,kg:200}};
const rendered={identity:"cat",recovered:true,bodyVersion:"lion-v2",parts:[],body:{measured:true,lengthCm:180,heightCm:100,widthCm:50}};
test("body measurements survive the exact archive without requiring antlers",()=>{
 const r=archivePhenotype(report,spec,rendered);
 assert.equal(r.phenotype.body.lengthCm,180);assert.equal(validArchivedPhenotype(r,spec),true);
 assert.equal(archivePhenotype(report,spec,{...rendered,body:{...rendered.body,measured:false}}),null);
});
test("compact snapshot roundtrip preserves the exact model and rejects mixed formats",()=>{
 const r=archivePhenotype(report,spec,rendered),packed=packArchivedPhenotype(r,spec);
 assert.equal(packed.phenotype.parts,undefined);
 assert.deepEqual(restoreArchivedPhenotype(JSON.parse(JSON.stringify(packed)),spec),r);
 assert.equal(restoreArchivedPhenotype({...packed,phenotype:{...packed.phenotype,parts:[]}},spec),null);
});
