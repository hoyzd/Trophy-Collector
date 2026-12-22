"""Staged legacy viewpoints: actual existing field scenery, physical poses and rendered reviews."""
import base64
import hashlib
import json
import os
from pathlib import Path
from playwright.sync_api import sync_playwright
from PIL import Image, ImageDraw

out=Path(os.getenv("LEGACY_VIEWPOINT_REVIEW_DIR","legacy-viewpoint-review"))
out.mkdir(parents=True,exist_ok=True)
report=[]
failures=[]
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=os.getenv("CHROMIUM_PATH","/usr/bin/chromium"),args=["--enable-unsafe-swiftshader"])
    for width,height in [(568,320),(844,390)]:
        page=browser.new_page(viewport={"width":width,"height":height},has_touch=True,is_mobile=True,device_scale_factor=1,service_workers="block")
        errors=[]
        page.on("pageerror",lambda error:errors.append(str(error)))
        page.goto(os.getenv("GAME_URL","http://127.0.0.1:3000/"))
        rows=page.evaluate("""async({width,height})=>{
          const T=await import('./vendor/three.module.min.js');
          const {world}=await import('./src/world.js');
          const {legacyViewpoints,resolveLegacyViewpoint}=await import('./src/v4LegacyViewpoints.js');
          const renderer=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});
          renderer.setSize(width,height,false);
          const camera=new T.PerspectiveCamera(43,width/height,.025,180);camera.rotation.order='YXZ';
          const out=[];
          const ray=new T.Raycaster();
          try{
            for(let region=0;region<7;region++){
              const scene=new T.Scene(),terrain=world(scene,region,0,false,undefined,true);
              scene.updateMatrixWorld(true);
              const shot=()=>{
                renderer.render(scene,camera);
                renderer.getContext().finish();
                if(renderer.getContext().isContextLost()||renderer.info.render.triangles<1000)throw Error('Missing landscape geometry '+region);
                return renderer.domElement.toDataURL('image/png');
              };
              // Original default field camera: unchanged scene, origin, height, and pitch.
              camera.position.set(0,1.46,0);camera.rotation.set(-.039,0,0);
              const oldDefault=shot(),poses=[];
              for(const site of legacyViewpoints(region)){
                const clearSightline=(origin,target)=>{
                  const o=new T.Vector3(origin.x,origin.y,origin.z),p=new T.Vector3(target.x,target.y,target.z),delta=p.sub(o);
                  const distance=delta.length();
                  ray.set(o,delta.normalize());return !terrain.blocked(ray,distance);
                };
                const pose=resolveLegacyViewpoint(terrain,region,site.id,undefined,{clearSightline});
                if(!pose){out.push({region,id:site.id,label:site.label,error:'No safe visible pose'});continue;}
                if(terrain.water(pose.x,pose.z)||(!site.default&&!pose.checkedSightline)||
                  (!site.default&&terrain.obstacles.some(o=>Math.hypot(pose.x-o.x,pose.z-o.z)<o.r+1.05))||
                  poses.some(p=>Math.hypot(p.x-pose.x,p.z-pose.z)<6)){
                  out.push({region,id:site.id,label:site.label,error:'Unsafe or overlapping pose',pose});continue;
                }
                poses.push(pose);
                camera.position.set(pose.x,pose.y,pose.z);camera.rotation.set(pose.pitch,pose.yaw,0);
                const png=shot();
                if(site.default&&png!==oldDefault){out.push({region,id:site.id,label:site.label,error:'Default render changed'});continue;}
                out.push({region,id:site.id,label:site.label,pose,width,height,triangles:renderer.info.render.triangles,
                  defaultExact:site.default?png===oldDefault:null,png});
              }
              scene.traverse(o=>{o.geometry?.dispose();if(o.material){o.material.map?.dispose();o.material.dispose?.()}});
            }
            return out;
          }finally{renderer.dispose();}
        }""",{"width":width,"height":height})
        if errors:failures.extend(errors)
        if len(rows)!=42:failures.append(f"Expected 42 viewpoints: got {len(rows)} at {width}×{height}")
        seen=set()
        for row in rows:
            if row.get("error"):
                failures.append(f"{width}×{height} {row['id']}: {row['error']}")
                continue
            encoded=row.pop("png")
            data=base64.b64decode(encoded.split(",",1)[1])
            digest=hashlib.sha256(data).hexdigest()
            if digest in seen:failures.append(f"Duplicate rendered viewpoint: {row['id']}")
            seen.add(digest)
            file=out/f"{width}x{height}-{row['id']}.png"
            file.write_bytes(data)
            report.append({**row,"sha256":digest,"file":file.name})
        page.close()
    browser.close()

# Contact sheets facilitate actual visual review. Keep every full capture.
for width,height in [(568,320),(844,390)]:
    for region in range(7):
        records=[r for r in report if r["width"]==width and r["region"]==region]
        if len(records)!=6:continue
        thumb=(width//2,height//2)
        sheet=Image.new("RGB",(3*thumb[0],2*(thumb[1]+19)),"#20241c")
        draw=ImageDraw.Draw(sheet)
        for index,row in enumerate(records):
            x=(index%3)*thumb[0];y=(index//3)*(thumb[1]+19)
            with Image.open(out/row["file"]) as img:sheet.paste(img.resize(thumb,Image.Resampling.LANCZOS),(x,y))
            draw.text((x+5,y+thumb[1]+2),row["label"],fill="#f2e2b7")
        sheet.save(out/f"sheet-{width}x{height}-{region}.jpg",quality=90)
(out/"review.json").write_text(json.dumps({"views":report,"failures":failures},indent=2))
print(f"Rendered {len(report)}/84 staged viewpoints; exact original defaults and shared terrain verified. No physical-device performance or active route claim.",flush=True)
assert not failures,failures
