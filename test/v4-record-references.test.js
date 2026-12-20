import test from "node:test";
import assert from "node:assert/strict";
import {documentedRecords,findRecord,compareRecord,turkeyScore} from "../src/v4RecordReferences.js";
test("documented records distinguish species, subspecies, category and scoring method",()=>{
 assert.equal(documentedRecords.length,9);
 const key={species:"Whitetail",subspecies:"standard",category:"typical",method:"bc-final",unit:"in"};
 assert.equal(findRecord(key).value,213.625);
 assert.equal(findRecord({...key,category:"non-typical"}).value,333.875);
 assert.equal(compareRecord({...key,method:"geometry-raw-v1",value:333}),null);
 assert.equal(compareRecord({...key,value:213.625}).fraction,1);
 assert.equal(findRecord({species:"Moose",category:"standard",method:"bc-final",unit:"in"}),null);
});
test("turkey score uses complete physical measurements and counts multiple beards",()=>{
 assert.deepEqual(turkeyScore({weightLb:20,spurInches:[1,1.25],beardInches:[10,5]}),{method:"nwtf",value:72.5,category:"multiple-beards"});
 assert.equal(turkeyScore({weightLb:20,beardInches:[10]}),null);
 assert.equal(turkeyScore({weightLb:20,spurInches:[1,1],beardInches:[-1]}),null);
});
