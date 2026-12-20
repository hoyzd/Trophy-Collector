"""Compare the exact playable field geometry across both paths on a local server."""
import os
from playwright.sync_api import sync_playwright

with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path="/usr/bin/chromium",args=["--enable-unsafe-swiftshader"])
    page=browser.new_page(service_workers="block")
    page.goto(os.getenv("GAME_URL","http://127.0.0.1:3000/"))
    print(page.evaluate("""async()=>{
      const T=await import("./vendor/three.module.min.js");
      const {fusedCrown}=await import("./src/bone.js");
      const {genetics}=await import("./src/genetics.js");
      const {deer}=await import("./src/reserve.js");
      const spec=deer[0], worker=new Worker("./src/buck/rackWorker.js",{type:"module"});
      const {renderedCrown}=await import("./src/v4RenderedCrown.js");
      const {inspectionBreakdown}=await import("./src/v4CrownMeasure.js");
      const mesh=(g,s,expected)=>{
        const root=fusedCrown(new T.Group(),spec,g,undefined,false,s);
        const proof=renderedCrown(root,spec,g);
        if(proof?.source!==expected||!inspectionBreakdown(proof,g.metrics))throw Error("Bad geometry "+g.seed+" "+proof?.source);
        return root.children.filter(m=>m.isMesh);
      };
      const result=[];
      for(const [id,month,months] of [[1,9,72],[2,6,72],[48,9,16],[57165,9,72],[38622,9,72],[158877,9,72]]){
        const genes=genetics(spec,id.toString(16).padStart(32,"0"),0,false,{month,months,farmRack:2});
        const surfaces=await new Promise((resolve,reject)=>{
          worker.onerror=e=>reject(Error(e.message+" "+e.filename));
          worker.onmessage=e=>resolve(e.data.surfaces);
          worker.postMessage({id,genes});
        });
        const a=mesh(genes,undefined,"fused-sync"),b=mesh(genes,surfaces,"fused-worker");
        if(id===1){
          const stale={...surfaces,proof:{...surfaces.proof,identity:"other deer"},
            1:{...surfaces[1],position:new Float32Array(surfaces[1].position.length)}};
          const fallback=mesh(genes,stale,"fused-sync");
          if(!fallback[1].geometry.attributes.position.array.some(n=>n!==0))throw Error("Stale surface accepted");
        }
        if(a.length!==2 || b.length!==2 || !surfaces[-1] || !surfaces[1])throw Error("Missing side");
        for(let side=0;side<2;side++){
          for(const key of ["position","normal","color","index"]){
            const array=m=>(key==="index"?m.geometry.index:m.geometry.attributes[key]).array;
            const x=array(a[side]), y=array(b[side]);
            if(x.length!==y.length||!x.every((n,i)=>n===y[i]))throw Error(id+" differs in "+key);
          }
        }
        result.push([id,genes.stage,genes.score]);
      }
      worker.terminate();
      return result;
    }"""))
    browser.close()
