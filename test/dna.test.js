import test from "node:test";
import assert from "node:assert/strict";
import { genome,decode,validDNA,odds } from "../src/dna.js";
test("diploid segregation, independent loci and configurable mutation",()=>{
  const a=genome("A"),b=genome("B");
  const child=genome("C",a,b);
  assert.ok(validDNA(child));
  assert.deepEqual(decode(child),decode(genome("C",a,b)));
  assert.equal(decode("0".repeat(a.length)).Albino,true);
  const old=odds.mutation;
  try{
    odds.mutation=0;
    for(let i=0;i<100;i++){
      const c=genome(String(i),a,b);
      for(let j=0;j<c.length;j+=2){
        const parent=j%4?b:a,start=j-j%4;
        assert.ok([parent.slice(start,start+2),parent.slice(start+2,start+4)].includes(c.slice(j,j+2)));
      }
    }
  } finally {odds.mutation=old}
});
