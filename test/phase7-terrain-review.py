"""Staged field-render harness: all 12 region profiles, no campaign unlock.
It uses the production field renderer and camera from an isolated page.
It does not attest to a playable region, full campaign, or physical-device FPS.
"""
import base64
import json
import os
from pathlib import Path
from playwright.sync_api import sync_playwright

out=Path(os.environ.get("PHASE7_TERRAIN_REVIEW_DIR","phase7-terrain-review"))
out.mkdir(parents=True,exist_ok=True)
sizes=[(844,390),(568,320)]
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path="/usr/bin/chromium",args=["--enable-unsafe-swiftshader"])
    page=browser.new_page(viewport={"width":844,"height":390},has_touch=True,is_mobile=True,service_workers="block")
    errors=[]
    page.on("pageerror",lambda error:errors.append(str(error)))
    page.goto(os.environ.get("GAME_URL","http://127.0.0.1:3000/"))
    metadata=[]
    for width,height in sizes:
        rows=page.evaluate("""async({width,height})=>{
          const T=await import('./vendor/three.module.min.js');
          const {world}=await import('./src/world.js');
          const {expansionRegionIds}=await import('./src/v4ExpansionTerrain.js');
          const {regionSlot}=await import('./src/v4RegionSlots.js');
          const {fieldView}=await import('./src/v4FieldScale.js');
          const {visitorWeather}=await import('./src/v4Habitat.js');
          const {loadScenery}=await import('./src/assets.js');
          const scenery=await loadScenery(['grass.glb','shrub.glb','stone.glb','fern.glb','timber.glb']);
          const renderer=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});
          renderer.setSize(width,height,false);
          const camera=new T.PerspectiveCamera(43,width/height,.025,fieldView.cameraFar);
          const output=[];
          try{
            for(const id of expansionRegionIds){
              const scene=new T.Scene(),region=regionSlot(id),site=0;
              const terrain=world(scene,region,0,false,scenery,true,{id,site});
              const {half,far,name,key}=terrain.habitat;
              if(key!==id+'/0'||terrain.obstacles.length<30)throw Error('Missing cover '+id);
              camera.position.set(0,terrain.height(0,0)+1.46,0);
              camera.rotation.order='YXZ';
              const weather=visitorWeather(region,key,330,6);
              terrain.setWeather(weather);
              for(let i=0;i<15;i++)terrain(i*.18);
              for(const [label,yaw] of [['center',0],['right',-.6]]){
                camera.rotation.set(0,yaw,0);
                renderer.render(scene,camera);renderer.getContext().finish();
                if(renderer.getContext().isContextLost()||renderer.info.render.triangles<1000)throw Error('Missing geometry '+id);
                output.push({id,name,label,width,height,viewWidth:2*half,depth:far,triangles:renderer.info.render.triangles,png:renderer.domElement.toDataURL('image/png')});
              }
              scene.traverse(o=>{if(!Object.values(scenery).some(a=>a?.geometry===o.geometry))o.geometry?.dispose();if(o.material&&!Object.values(scenery).some(a=>a?.material===o.material))o.material.dispose?.()});
            }
            return output;
          }finally{renderer.dispose()}
        }""",{"width":width,"height":height})
        assert len(rows)==24 and not errors,errors
        for row in rows:
            encoded=row.pop("png")
            (out/f"{row['id']}-{width}-{row['label']}.png").write_bytes(base64.b64decode(encoded.split(",",1)[1]))
            metadata.append(row)
    (out/"review.json").write_text(json.dumps(metadata,indent=2))
    print(f"Captured {len(metadata)} staged player-height landscape renders; no physical-device FPS or playable campaign claim.")
    browser.close()
