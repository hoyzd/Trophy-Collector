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
    browser=pw.chromium.launch(executable_path=os.environ.get("CHROMIUM_BIN","/usr/bin/chromium"),args=["--enable-unsafe-swiftshader"])
    page=browser.new_page(viewport={"width":844,"height":390},has_touch=True,is_mobile=True,service_workers="block")
    errors=[]
    page.on("pageerror",lambda error:errors.append(str(error)))
    page.on("console",lambda msg:errors.append(msg.text) if msg.type=="error" and ("Shader" in msg.text or "WebGL" in msg.text) else None)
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
          const {loadExpansionScenery}=await import('./src/assets.js');
          const scenery=await loadExpansionScenery();
          if(!scenery.sky)throw Error('Missing existing CC0 cloud panorama');
          if(!scenery.litter||![1,2,3].every(i=>scenery['pine-card-'+i])||![1,2].every(i=>scenery['mature-pine-'+i]))throw Error('Missing source-derived staged habitat textures');
          if(!scenery['sabal-palm-card']||!scenery['red-mangrove-card'])throw Error('Missing original coastal habitat textures');
          if(!scenery['bald-cypress-card']||!scenery['amazon-kapok-card'])throw Error('Missing original forest habitat textures');
          if(!scenery['cypress-bark']||!scenery['kapok-bark'])throw Error('Missing original physical trunk textures');
          const renderer=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});
          renderer.setSize(width,height,false);
          const camera=new T.PerspectiveCamera(43,width/height,.025,fieldView.cameraFar);
          const output=[];
          try{
            for(const id of expansionRegionIds){
              const region=regionSlot(id),siteCount=width===568?6:1;
              const sheet=document.createElement('canvas');sheet.width=width*3;sheet.height=(height+22)*2;
              const ctx=sheet.getContext('2d'),siteMeta=[];
              ctx.fillStyle='#203129';ctx.fillRect(0,0,sheet.width,sheet.height);
              for(let site=0;site<siteCount;site++){
              const scene=new T.Scene();
              const terrain=world(scene,region,0,false,scenery,true,{id,site});
              const {half,far,name,key}=terrain.habitat;
              if(key!==id+'/'+site||terrain.obstacles.length<30)throw Error('Missing cover '+key);
              if(['conifer','alpine'].includes(terrain.habitat.treeKind)&&terrain.habitat.treeCount>=12&&(!terrain.texturedSaplings||!terrain.texturedMaturePines))throw Error('Textured saplings not used '+key);
              if(id==='florida'&&['palm','mangrove'].includes(terrain.habitat.treeKind)&&terrain.habitat.treeCount>=12&&!terrain.texturedCoastalTrees)throw Error('Textured coastal trees not used '+key);
              if(['cypress','tropical'].includes(terrain.habitat.treeKind)&&terrain.habitat.treeCount>=12&&!terrain.texturedForestTrees)throw Error('Textured forest trees not used '+key);
              if((id==='colorado'&&site===0||id==='florida'&&[0,1,4].includes(site)||id==='brazil'&&site===0)&&width===568){
                const fallbackScene=new T.Scene(),fallbackScenery=Object.fromEntries(Object.entries(scenery).filter(([key])=>!key.startsWith('pine-card-')&&!key.startsWith('mature-pine-')&&!['sabal-palm-card','red-mangrove-card','bald-cypress-card','amazon-kapok-card','cypress-bark','kapok-bark'].includes(key)));
                const fallback=world(fallbackScene,region,0,false,fallbackScenery,true,{id,site});
                if(fallback.texturedSaplings!==0||fallback.texturedMaturePines!==0||fallback.texturedCoastalTrees!==0||fallback.texturedForestTrees!==0||JSON.stringify(fallback.obstacles)!==JSON.stringify(terrain.obstacles))throw Error('Optional scenery changed physical wildlife cover');
                for(const x of [-18,0,14])for(const z of [-12,-32,-45])if(fallback.height(x,z)!==terrain.height(x,z))throw Error('Optional scenery changed terrain height');
                fallbackScene.traverse(o=>{if(!Object.values(scenery).some(a=>a?.geometry===o.geometry))o.geometry?.dispose();if(o.material&&!Object.values(scenery).some(a=>a?.material===o.material))o.material.dispose?.()});
              }

              camera.position.set(0,terrain.height(0,0)+1.46,0);
              camera.rotation.order='YXZ';
              if(id==='colorado'){
                const ridges=scene.children.filter(o=>o.name.startsWith('atlas-colorado-rock-ridge-'));
                if(ridges.length!==3||ridges.some(o=>!o.material.map||!o.geometry.attributes.uv||o.geometry.attributes.uv.count!==o.geometry.attributes.position.count))throw Error('Missing actual textured mountain faces '+key);
                if(ridges.some(o=>o.material.map===scenery.stone.material.map))throw Error('Shared rock texture mutated');
              }
              if(id==='colorado'&&site===0){
                const w=terrain.habitat.water,origin=camera.position.clone();
                scene.updateMatrixWorld(true);
                let visible=0;
                for(const dx of [-.5,0,.5])for(const dz of [-.4,0,.4]){
                  const point=new T.Vector3(w.x+w.rx*dx,.012,w.z+w.rz*dz);
                  if(!terrain.water(point.x,point.z))throw Error('Missing physical alpine water');
                  const dir=point.clone().sub(origin),distance=dir.length();
                  const ray=new T.Raycaster(origin,dir.normalize());
                  if(!terrain.blocked(ray,distance-.08))visible++;
                }
                if(visible<2)throw Error('Alpine lake hidden from observer: '+visible+'/9 clear rays');
              }
              const weather=visitorWeather(region,key,330,6);
              terrain.setWeather(weather);
              for(let i=0;i<15;i++)terrain(i*.18);
              for(const [label,yaw] of (site===0?[['center',0],['right',-.6]]:[['center',0]])){
                camera.rotation.set(0,yaw,0);
                renderer.render(scene,camera);renderer.getContext().finish();
                if(renderer.getContext().isContextLost()||renderer.info.render.triangles<1000)throw Error('Missing geometry '+id);
                const evidence={site,name,viewWidth:2*half,depth:far,triangles:renderer.info.render.triangles,texturedSaplings:terrain.texturedSaplings,texturedMaturePines:terrain.texturedMaturePines,texturedCoastalTrees:terrain.texturedCoastalTrees,texturedForestTrees:terrain.texturedForestTrees};
                if(label==='center'){
                  siteMeta.push(evidence);
                  const x=(site%3)*width,y=Math.floor(site/3)*(height+22);
                  ctx.fillStyle='#fff';ctx.font='14px sans-serif';ctx.fillText(site+' · '+name,x+8,y+16);
                  ctx.drawImage(renderer.domElement,x,y+22,width,height);
                }
                if(site===0)output.push({id,label,width,height,...evidence,png:renderer.domElement.toDataURL('image/png')});
              }
              scene.traverse(o=>{if(!Object.values(scenery).some(a=>a?.geometry===o.geometry))o.geometry?.dispose();if(o.material&&!Object.values(scenery).some(a=>a?.material===o.material))o.material.dispose?.()});
              }
              if(siteCount===6)output.push({id,label:'all-sites',width,height,sites:siteMeta,jpeg:sheet.toDataURL('image/jpeg',.83)});
            }
            return output;
          }finally{renderer.dispose()}
        }""",{"width":width,"height":height})
        assert len(rows)==(36 if width==568 else 24) and not errors,errors
        for row in rows:
            kind="png" if "png" in row else "jpeg"
            encoded=row.pop(kind)
            (out/f"{row['id']}-{width}-{row['label']}.{kind}").write_bytes(base64.b64decode(encoded.split(",",1)[1]))
            metadata.append(row)
    (out/"review.json").write_text(json.dumps(metadata,indent=2))
    assert sum(len(row.get("sites",[])) for row in metadata)==72
    print(f"Captured {len(metadata)} staged screenshot artifacts, including every one of 72 viewpoints; no physical-device FPS or playable campaign claim.")
    browser.close()
