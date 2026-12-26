"""Capture actual player-height landscapes for the seven approved regional maps."""
import base64
import json
import os
from pathlib import Path
from playwright.sync_api import sync_playwright

out=Path(os.getenv("LANDSCAPE_REVIEW_DIR","regional-landscape-review"))
out.mkdir(parents=True,exist_ok=True)
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path="/usr/bin/chromium",args=["--enable-unsafe-swiftshader"])
    page=browser.new_page(viewport={"width":844,"height":390},has_touch=True,is_mobile=True,service_workers="block")
    errors=[]
    page.on("pageerror",lambda error:errors.append(str(error)))
    page.goto(os.getenv("GAME_URL","http://127.0.0.1:3000/"))
    rows=page.evaluate("""async()=>{
      const T=await import('./vendor/three.module.min.js');
      const {world}=await import('./src/world.js');
      const renderer=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});
      renderer.setSize(844,390,false);
      const camera=new T.PerspectiveCamera(43,844/390,.025,180);
      const output=[];
      try{
        for(let region=0;region<7;region++){
          const scene=new T.Scene();
          const terrain=world(scene,region,0,false,undefined,true);
          const {half,far,name}=terrain.habitat;
          camera.position.set(0,terrain.height(0,0)+1.46,0);
          camera.rotation.order='YXZ';
          for(const [label,yaw] of [['left',.65],['center',0],['right',-.65]]){
            camera.rotation.set(0,yaw,0);
            renderer.render(scene,camera);
            renderer.getContext().finish();
            if(renderer.getContext().isContextLost()||renderer.info.render.triangles<1000)throw Error('Missing landscape geometry '+region);
            output.push({region,name,label,width:2*half,depth:far,triangles:renderer.info.render.triangles,png:renderer.domElement.toDataURL('image/png')});
          }
          scene.traverse(o=>{o.geometry?.dispose();if(o.material){o.material.map?.dispose();o.material.dispose?.()}});
        }
        return output;
      }finally{renderer.dispose()}
    }""")
    assert len(rows)==21 and not errors,errors
    for row in rows:
        encoded=row.pop("png")
        (out/f"{row['region']}-{row['label']}.png").write_bytes(base64.b64decode(encoded.split(",",1)[1]))
    (out/"review.json").write_text(json.dumps(rows,indent=2))
    print("Captured 21 real player-height landscape renders; no physical-device FPS claim.",flush=True)
    browser.close()
