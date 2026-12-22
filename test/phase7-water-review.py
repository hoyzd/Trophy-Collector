"""Actual source water-surface close-up review; QA camera is not a gameplay
viewpoint. Confirms dynamic real shader pixels and three geographic palettes."""
import base64,json,os
from pathlib import Path
from playwright.sync_api import sync_playwright
out=Path(os.getenv("PHASE7_WATER_REVIEW_DIR","phase7-water-review"));out.mkdir(parents=True,exist_ok=True)
with sync_playwright() as pw:
 browser=pw.chromium.launch(executable_path=os.getenv("CHROMIUM_BIN","/usr/bin/chromium"),args=["--enable-unsafe-swiftshader"])
 page=browser.new_page(viewport={"width":844,"height":390},service_workers="block")
 errors=[];page.on("pageerror",lambda e:errors.append(str(e)))
 page.on("console",lambda m:errors.append(m.text) if m.type=="error" and ("Shader" in m.text or "WebGL" in m.text) else None)
 page.goto(os.getenv("GAME_URL","http://127.0.0.1:3092/"))
 rows=page.evaluate("""async()=>{
  const T=await import('/vendor/three.module.min.js'),{world}=await import('/src/world.js'),{expansionSite}=await import('/src/v4ExpansionTerrain.js'),{regionSlot}=await import('/src/v4RegionSlots.js'),{loadExpansionScenery}=await import('/src/assets.js');
  const scenery=await loadExpansionScenery(),renderer=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});renderer.setSize(844,390,false);
  const result=[],canvas=document.createElement('canvas');canvas.width=844;canvas.height=390;const ctx=canvas.getContext('2d');
  for(const id of ['florida','louisiana','alaska']){
   const profile=expansionSite(id,0),w=profile.water;if(!w)throw Error('Expected real water profile '+id);
   const scene=new T.Scene(),terrain=world(scene,regionSlot(id),0,false,scenery,true,{id,site:0});
   const camera=new T.PerspectiveCamera(43,844/390,.03,900),nearZ=w.z+w.rz+4;
   camera.position.set(w.x,terrain.height(w.x,nearZ)+2.2,nearZ);camera.lookAt(w.x,0,w.z);
   const calm={phase:'Day',light:.85,fog:1,wind:1,precipitation:null,season:'Summer',night:false};terrain.setWeather(calm);
   const capture=t=>{terrain(t);renderer.render(scene,camera);renderer.getContext().finish();
    ctx.drawImage(renderer.domElement,0,0);return {img:canvas.toDataURL('image/jpeg',.92),pixels:ctx.getImageData(315,160,214,78).data};};
   const a=capture(1),b=capture(2.4);terrain.setWeather({...calm,wind:6,precipitation:'Rain'});const c=capture(2.4);
   const changes=(a,b)=>{let changed=0,total=0;for(let i=0;i<a.length;i+=4){const d=Math.abs(a[i]-b[i])+Math.abs(a[i+1]-b[i+1])+Math.abs(a[i+2]-b[i+2]);if(d>10)changed++;total+=d;}return {changed,mean:total/(a.length/4)};};
   const motion=changes(a.pixels,b.pixels),rain=changes(b.pixels,c.pixels);
   if(motion.changed<100||rain.changed<100)throw Error('Missing actual rendered ripples '+id+' '+JSON.stringify({motion,rain}));
   // Verify physical same water center and dry outside edge, never recreate
   // a decorative pond with detached terrain collision.
   if(!terrain.water(w.x,w.z)||terrain.water(w.x,w.z+w.rz+2))throw Error('Water mismatch '+id);
   result.push({id,motion,rain,images:[a.img,b.img,c.img]});
   scene.traverse(o=>{if(!Object.values(scenery).some(a=>a?.geometry===o.geometry))o.geometry?.dispose();if(o.material&&!Object.values(scenery).some(a=>a?.material===o.material))o.material.dispose?.();});
  }
  renderer.dispose();return result;
 }""")
 assert not errors,errors
 for row in rows:
  for index,encoded in enumerate(row.pop("images")):(out/f"{row['id']}-{index}.jpg").write_bytes(base64.b64decode(encoded.split(",",1)[1]))
 (out/"actual-water-review.json").write_text(json.dumps(rows,indent=2));print(rows);browser.close()
