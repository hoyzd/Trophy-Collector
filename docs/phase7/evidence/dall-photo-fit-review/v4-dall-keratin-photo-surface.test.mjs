import test from 'node:test';import assert from 'node:assert/strict';
import {reviewKeratinSurface} from '../src/v4ReviewKeratinSurface.js';
test('review keratin texture maps age bands at measured positions and seals circumference',()=>{
 const p={dallHornRevision:1,kind:'Horn',side:1,annuli:[.18,.43,.71],turns:1};
 const a=reviewKeratinSurface(p),b=reviewKeratinSurface(p);assert.deepEqual(a,b);assert.equal(a.width,256);assert.equal(a.height,32);
 assert.equal(a.bump.length,a.width*a.height);assert.equal(a.color.length,a.width*a.height*4);
 for(let x=0;x<a.width;x++)assert.equal(a.bump[x],a.bump[(a.height-1)*a.width+x]);
 const at=t=>Array.from({length:a.height},(_,y)=>a.bump[y*a.width+Math.round(t*(a.width-1))]).reduce((s,v)=>s+v,0)/a.height;
 assert.ok(at(.43)<at(.39)-10&&at(.43)<at(.47)-10);
 assert.ok(at(.71)<at(.67)-10&&at(.71)<at(.75)-10);
});
test('invalid or unmarked horns are not changed, no band invented when none exist',()=>{
 assert.equal(reviewKeratinSurface({kind:'Horn'}),null);
 assert.equal(reviewKeratinSurface({dallHornRevision:1,kind:'Horn',annuli:[.4,.3],turns:1}),null);
 const p={dallHornRevision:1,kind:'Horn',side:-1,annuli:[],turns:.13};
 const a=reviewKeratinSurface(p);assert.ok(a);assert.equal(a.rings,0);
 assert.ok(a.bump.every(Number.isFinite));
});
import {reviewDallSection} from '../src/v4ReviewKeratinSurface.js';
test('Dall root-to-tip compressed triangular section preserves equivalent physical circumference',()=>{
 for(const t of [0,.25,.5,.75,1]){
  const q=reviewDallSection(t,24),length=q.slice(1).reduce((sum,b,i)=>sum+Math.hypot(b[0]-q[i][0],b[1]-q[i][1]),0);
  assert.ok(Math.abs(length-2*Math.PI)<1e-10);
  assert.deepEqual(q[0],q.at(-1));
  assert.ok(Math.max(...q.map(p=>Math.hypot(...p)))<1.3);
 }
});
