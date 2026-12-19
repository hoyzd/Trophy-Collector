"""Numerical rig checks. This measures animation and ray casting, not rendering FPS."""
from playwright.sync_api import sync_playwright
import os
with sync_playwright() as p:
    b=p.chromium.launch(executable_path="/usr/bin/chromium",args=["--enable-unsafe-swiftshader"])
    page=b.new_page(service_workers="block")
    page.goto(os.getenv("GAME_URL","http://127.0.0.1:3092/"))
    results=page.evaluate("""async()=>{
      const {onTrail,contactPoint,loadCanid,silver,scragg}=await import('./src/canid.js');
      const T=await import('./vendor/three.module.min.js');
      const {elevation}=await import('./src/landscape.js');
      const asset=await loadCanid();
      return ["scragg-1","streak-1",scragg,silver].map(variant=>{
        const fox=variant.startsWith("streak-");
        const height=(x,z)=>elevation(fox?1:3,x,z);
        const model=onTrail(asset,fox?-.39:.46,fox?-18.5:-21,height,variant);
        const p=new T.Vector3();
        const ground=()=>{
          let y=Infinity;
          for(let i=0;i<model.body.geometry.attributes.position.count;i++){
            model.body.getVertexPosition(i,p).applyMatrix4(model.body.matrixWorld);
            y=Math.min(y,p.y-height(p.x,p.z));
          }
          return y;
        };
        const feet=[],down=[],cost=[],cross=[];
        let hits=0,maxError=0;
        const ray=new T.Raycaster(new T.Vector3(0,1.15,0));
        for(let i=0;i<570;i++){
          const t=performance.now();
          model.move(i/30,1/30);
          const at=model.root.position;
          // Follow the lower chest during the five-second creek stalk.
          ray.ray.direction.copy(at).add(new T.Vector3(0,fox?(i<150?.245:.3575):.5335,0)).sub(ray.ray.origin).normalize();
          const hit=i%5===0?model.hit(ray):undefined;
          cost.push(performance.now()-t);
          if(hit?.record){
            if(hit.record.rig!==variant)throw Error("Wrong skin");
            hits++;
            const c=contactPoint(model.body,hit.record.contact);
            maxError=Math.max(maxError,hit.point.distanceTo(c));
          }
          if(i%12===0)feet.push(ground());
          if(i%60===0)cross.push(at.x);
        }
        model.move(5,.02);
        for(let i=1;i<=31;i++){
          model.settle(i/30,1/30);
          down.push(ground());
        }
        model.dispose();
        const range=a=>[Math.min(...a),Math.max(...a)];
        return {variant,standing:range(feet),settling:range(down),hits,maxError,travel:range(cross),
          avg:cost.reduce((s,n)=>s+n)/cost.length,p95:cost.sort((a,b)=>a-b)[Math.floor(cost.length*.95)]};
      });
    }""")
    for result in results:
        print(result)
        assert result["travel"][0]<0 and result["travel"][1]>1
        assert result["hits"]>90 and result["maxError"]<.001
        assert min(result["standing"])>-.045 and max(result["standing"])<.13
        assert min(result["settling"])>-.04 and max(result["settling"])<.04
    b.close()
