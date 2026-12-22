"""Real deer rigs, fixed-clock consistency and concurrent collapse workload."""
import json
from playwright.sync_api import sync_playwright

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path="/usr/bin/chromium", args=["--enable-unsafe-swiftshader"])
    page = browser.new_page()
    page.goto("http://127.0.0.1:3000/")
    result = page.evaluate("""async()=>{
      const T=await import('./vendor/three.module.min.js');
      const {prepare}=await import('./src/buck/model.js');
      const {fall}=await import('./src/buck/field.js');
      const {deer}=await import('./src/reserve.js');
      const {genetics}=await import('./src/genetics.js');
      const make=await prepare(false),scene=new T.Scene();
      const height=(x,z)=>-.08*x+.035*z;
      function actor(i){
        const seed=(16+i).toString(16).repeat(16);
        const genes=genetics(deer[0],seed,0,false,{months:[72,36,4,84][i%4],sex:i%3===1?'Female':'Male',farmRack:2});
        const a={...make(scene,deer[0],false,genes),genes,shadow:new T.Group(),ragdollEnabled:true,
          velocity:[.7,3.1,0,4.8][i%4],phase:i,impacts:[{zone:i%2?'Abdomen':'Neck',direction:[0,0,i%2?-1:1]}]};
        a.root.position.set(i*5,height(i*5,-18),-18);a.root.rotation.order='YXZ';a.root.rotation.y=.2*i;
        a.pose(.3,.8,i%2?.6:0);a.root.updateMatrixWorld(true);
        return a;
      }
      const snapshot=a=>({steps:a.ragdoll.steps,settled:a.settled,root:a.root.matrixWorld.toArray(),
        joints:a.ragdoll.joints.map(j=>j.angle),contacts:a.ragdoll.contacts});
      const cleanup=a=>{a.root.removeFromParent();a.dispose();};
      function compare(a,b){
        if(a.steps!==b.steps||a.contacts!==b.contacts||a.settled!==b.settled)throw Error('Fixed-clock step mismatch '+JSON.stringify({a,b}));
        const av=[...a.root,...a.joints],bv=[...b.root,...b.joints];
        const delta=Math.max(...av.map((v,i)=>Math.abs(v-bv[i])));
        if(delta>1e-7)throw Error('Frame partition changed final pose '+delta);
        return delta;
      }
      const parity=[];
      for(const specimen of [0,1,2,3]){
        const reference=actor(specimen);
        for(let k=0;k<480&&!reference.settled;k++)fall(reference,1/120,height);
        if(!reference.settled)throw Error('Reference did not settle');
        const target=snapshot(reference);cleanup(reference);
        for(const pattern of [[1/30],[1/60],[1/144],[1/20,1/144,1/60,1/90]]){
          const a=actor(specimen);
          for(let k=0;k<1000&&!a.settled;k++)fall(a,pattern[k%pattern.length],height);
          if(!a.settled)throw Error('Partition did not settle');
          parity.push({specimen,pattern,maxDelta:compare(target,snapshot(a)),steps:a.ragdoll.steps});
          cleanup(a);
        }
      }
      const workload=[];
      for(const count of [1,4,8]){
        const actors=Array.from({length:count},(_,i)=>actor(i));
        const stepTimes=[];
        for(let k=0;k<240&&actors.some(a=>!a.settled);k++){
          const t=performance.now();
          for(const a of actors)fall(a,1/60,height);
          stepTimes.push(performance.now()-t);
        }
        if(actors.some(a=>!a.settled||!a.root.matrixWorld.elements.every(Number.isFinite)))throw Error('Concurrent collapse failed');
        if(new Set(actors.map(a=>a.ragdoll)).size!==count)throw Error('Shared solver state');
        const before=actors.map(snapshot);
        const t=performance.now();
        for(let k=0;k<120;k++)for(const a of actors)fall(a,1/60,height);
        const inactiveMs=performance.now()-t;
        actors.forEach((a,i)=>compare(before[i],snapshot(a)));
        const sorted=stepTimes.slice().sort((a,b)=>a-b);
        workload.push({count,frames:stepTimes.length,meanMs:stepTimes.reduce((a,b)=>a+b,0)/stepTimes.length,
          p95Ms:sorted[Math.floor((sorted.length-1)*.95)],maxMs:sorted.at(-1),inactiveMs,
          steps:actors.map(a=>a.ragdoll.steps),slept:actors.map(a=>a.ragdoll.quiet>.35)});
        actors.forEach(cleanup);
      }
      return {parity,workload};
    }""")
    assert len(result["parity"]) == 16
    assert [r["count"] for r in result["workload"]] == [1,4,8]
    print("Whitetail fixed-step parity and concurrent physics CPU workload (CI machine only):", json.dumps(result), flush=True)
    browser.close()
