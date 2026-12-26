"""Sustained authored rig transitions over real terrain, with sampled WebGL frames.

Controlled animation workload, independent of encounter admission or spawn rates.
Run against a local game with GAME_URL set to its root. Timings exclude rendering.
"""
import base64
import json
import os
from pathlib import Path
from playwright.sync_api import sync_playwright

out = Path(os.getenv("HERD_SHOTS", "/tmp/low-pose-herds"))
out.mkdir(parents=True, exist_ok=True)
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path="/usr/bin/chromium", args=["--enable-unsafe-swiftshader"])
    page = browser.new_page(viewport={"width":844,"height":390}, is_mobile=True,
                            has_touch=True, service_workers="block")
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    for name in ("Buffalo", "Bushpig", "Ostrich"):
        page.goto(os.getenv("GAME_URL", "http://127.0.0.1:3000/"))
        data = page.evaluate("""async name=>{
          const T=await import('./vendor/three.module.min.js');
          const {species,regions}=await import('./src/game.js');
          const {fieldBuilder}=await import('./src/wildlife.js');
          const {genetics}=await import('./src/genetics.js');
          const {world}=await import('./src/world.js');
          const spec=species.find(s=>s.name===name),region=regions.findIndex(r=>r.includes(spec));
          const build=await fieldBuilder([spec]),scene=new T.Scene();
          const {height}=world(scene,region,0,false,undefined,true);
          scene.updateMatrixWorld(true);
          const ground=scene.children.find(o=>o.geometry?.type==="PlaneGeometry"&&o.geometry.parameters.width===280);
          const ray=new T.Raycaster(new T.Vector3(),new T.Vector3(0,-1,0));
          const renderer=new T.WebGLRenderer({antialias:false});
          renderer.setSize(844,390);
          const camera=new T.PerspectiveCamera(39,844/390,.07,150);
          camera.position.set(0,3,-15);camera.lookAt(0,height(0,-35)+.7,-35);
          const actors=Array.from({length:8},(_,i)=>{
            const genes=genetics(spec,(i+1).toString().repeat(32),0,false,{sex:i%2?'Female':'Male',months:84});
            const a=build(scene,spec,false,genes);
            a.root.position.set((i%4-1.5)*5-1+i%3,0,-32-Math.floor(i/4)*6);
            a.root.rotation.y=(i-4)*.11;
            return Object.assign(a,{spec,genes,phase:i*.53,hurt:0,dir:1});
          });
          if(new Set(actors.map(a=>a.genes.seed)).size!==8||new Set(actors.map(a=>a.head)).size!==8)
            throw Error("Shared identity or pose");
          const dt=.1,p=new T.Vector3(),frames=[],costs=[],data={name,region,rig:actors[0].bodyVersion};
          let worstClearance=0,peakChange=0,worstFoot=0,worstSupport=0;
          // Independent Three.js check of all deformed coat vertices.
          function inspect(a,planted){
            const mesh=a.meshes[0];
            const {skinWeight,skinIndex}=mesh.geometry.attributes;
            const feet=mesh.skeleton.bones.map(b=>b.name.endsWith("Foot")?Infinity:null);
            const lowest=new T.Vector3();
            let min=Infinity;
            for(let j=0;j<mesh.geometry.attributes.position.count;j++){
              mesh.getVertexPosition(j,p).applyMatrix4(mesh.matrixWorld);
              const clearance=p.y-height(p.x,p.z);
              if(planted){
                let k=0;
                for(let h=1;h<4;h++)
                  if(skinWeight.getComponent(j,h)>skinWeight.getComponent(j,k))k=h;
                const bone=skinIndex.getComponent(j,k);
                if(feet[bone]!==null)feet[bone]=Math.min(feet[bone],clearance);
              }
              if(clearance<min){min=clearance;lowest.copy(p)}
            }
            if(!Number.isFinite(min)||Math.abs(min)>.001)throw Error(name+" "+a.mode+" clearance "+min);
            if(planted){
              const gaps=feet.filter(v=>v!==null);
              if(gaps.length!==(name==="Ostrich"?2:4))throw Error("Missing foot");
              worstFoot=Math.max(worstFoot,...gaps);
              worstSupport=Math.max(worstSupport,Math.min(...gaps));
              if(!(worstFoot<.035&&worstSupport<.005))throw Error(name+" "+a.mode+" foot gaps "+gaps);
            }
            ray.ray.origin.copy(lowest);ray.ray.origin.y+=10;
            const gap=lowest.y-ray.intersectObject(ground)[0].point.y;
            if(!(Math.abs(gap)<.001))throw Error(name+" visible ground gap "+gap);
            worstClearance=Math.max(worstClearance,Math.abs(gap));
          }
          try{
            for(let f=0;f<240;f++){
              const start=performance.now();
              for(const [i,a] of actors.entries()){
                const t=f-i;
                a.mode=t<15?"walk":t<85?"graze":t<105?"alert":t<165?"rest":t<225?"drink":"watch";
                a.velocity=a.mode==="walk"?.65:a.mode==="graze"?.18:0;
                a.grazeScan=t>=48&&t<58;
                const pos=a.root.position,yaw=a.root.rotation.y,travel=a.velocity*dt;
                pos.x+=Math.cos(yaw)*travel;pos.z-=Math.sin(yaw)*travel;
                a.fieldPose(a,dt,null,f*dt,height);
                const level=pos.y-height(pos.x,pos.z);
                if(!Number.isFinite(level)||a.root.parent!==scene||!a.root.visible)throw Error("Invalid actor");
                if(f)peakChange=Math.max(peakChange,Math.abs(level-a.lastLevel));
                a.lastLevel=level;
                const head=a.head.getWorldPosition(p).y-height(p.x,p.z);
                if(t===80)a.fed=head;
                if(t===102&&!(head>a.fed+.1))throw Error("No alert head lift "+name);
              }
              if(f>=25&&f<45)costs.push(performance.now()-start);
              if([40,84,160,220,239].includes(f))actors.forEach(a=>inspect(a,f===220||f===239));
              if([40,55,101,160,220,239].includes(f)){
                renderer.render(scene,camera);
                if(renderer.getContext().isContextLost()||!renderer.info.render.calls)throw Error("Lost scene");
                frames.push([f,renderer.domElement.toDataURL("image/jpeg",.9)]);
              }
            }
            if(!(peakChange<.15))throw Error(name+" abrupt vertical step "+peakChange);
            costs.sort((a,b)=>a-b);
            return {data:{...data,worstClearance,worstFoot,worstSupport,peakChange,medianGrazeMs:(costs[9]+costs[10])/2},frames};
          }finally{
            actors.forEach(a=>a.dispose());
            renderer.dispose();
          }
        }""",name)
        print(json.dumps(data["data"]),flush=True)
        for frame, url in data["frames"]:
            (out/f"{name}-{frame}.jpg").write_bytes(base64.b64decode(url.split(",")[1]))
    assert not errors, errors
    browser.close()
