"""Render exact authored legacy landscape landmarks over shared actual field mesh."""
import base64
import hashlib
import json
import os
from pathlib import Path
from playwright.sync_api import sync_playwright
from PIL import Image, ImageDraw

def review(kind):
    if kind=="reserve":
        region=6;labels=["Fallen timber","Hairpin cut","Echo bowl","Willow thicket","High pass","Meadow spring"];module_path="./src/v4ReserveLandmarks.js";function_name="reserveLandmarkScene";empty_site=None
    elif kind=="serengeti":
        region=0;labels=["Dry wash","Termite flats","Herd crossing","River bank","Acacia ridge","Open savanna"];module_path="./src/v4SerengetiLandmarks.js";function_name="serengetiLandmarkScene";empty_site=5
    elif kind=="rift":
        region=1;labels=["Dry pass","Thorn trees","Salt truck bend","Lookout grove","Bus road","Escarpment"];module_path="./src/v4RiftLandmarks.js";function_name="riftLandmarkScene";empty_site=None
    elif kind=="okavango":
        region=2;labels=["Ferry landing","Reed island","Floodplain","Papyrus channel","Termite island","Elephant path"];module_path="./src/v4OkavangoLandmarks.js";function_name="okavangoLandmarkScene";empty_site=2
    elif kind=="kalahari":
        region=3;labels=["Salt pan","Dune crest","Thorn fence","Dry wash","Waterhole","Rock outcrop"];module_path="./src/v4KalahariLandmarks.js";function_name="kalahariLandmarkScene";empty_site=None
    elif kind=="west-congo":
        region=4;labels=["Fruit trail","Salt lick","Logging fork","Cassava edge","Canopy crossing","Swamp trail"];module_path="./src/v4CongoLandmarks.js";function_name="westCongoLandmarkScene";empty_site=None
    elif kind=="east-congo":
        region=5;labels=["Reed crossing","Cassava patch","Vine thicket","Bridge approach","Forest terrace","Clinic trail"];module_path="./src/v4CongoLandmarks.js";function_name="eastCongoLandmarkScene";empty_site=None
    else:
        raise ValueError("Unknown authored landmark region")
    out=Path(os.getenv(kind.upper()+"_LANDMARK_REVIEW_DIR",kind+"-landmark-review"))
    out.mkdir(parents=True,exist_ok=True)
    report=[];failures=[]
    with sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=os.getenv("CHROMIUM_PATH","/usr/bin/chromium"),args=["--enable-unsafe-swiftshader"])
        for width,height in [(844,390),(568,320)]:
            page=browser.new_page(viewport={"width":width,"height":height},has_touch=True,is_mobile=True,device_scale_factor=1,service_workers="block")
            errors=[];page.on("pageerror",lambda error:errors.append(str(error)))
            page.goto(os.getenv("GAME_URL","http://127.0.0.1:3000/"))
            result=page.evaluate("""async({width,height,region,labels,modulePath,functionName,emptySite})=>{
              const T=await import('./vendor/three.module.min.js');
              const {world}=await import('./src/world.js');
              const landmarkScene=(await import(modulePath))[functionName];
              const renderer=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});
              renderer.setSize(width,height,false);
              const camera=new T.PerspectiveCamera(43,width/height,.025,180);camera.rotation.order='YXZ';
              const scene=new T.Scene(),terrain=world(scene,region,0,false,undefined,true),before=JSON.stringify(terrain.obstacles);
              scene.updateMatrixWorld(true);
              const ray=new T.Raycaster(),canvas=document.createElement("canvas");canvas.width=width;canvas.height=height;
              const ctx=canvas.getContext("2d",{willReadFrequently:true});
              const render=()=>{renderer.render(scene,camera);renderer.getContext().finish();ctx.drawImage(renderer.domElement,0,0);
                return ctx.getImageData(0,0,width,height).data;};
              const capture=()=>renderer.domElement.toDataURL("image/png");
              const clearSightline=(w,origin,target)=>{
                const a=new T.Vector3(origin.x,origin.y,origin.z),b=new T.Vector3(target.x,target.y,target.z),delta=b.sub(a),range=delta.length();
                ray.set(a,delta.normalize());return !w.blocked(ray,range);
              };
              camera.position.set(0,1.46,0);camera.rotation.set(-.039,0,0);render();const old=capture(),rows=[];
              try{
                for(const [site,label] of labels.entries()){
                  const layer=landmarkScene(scene,terrain,site,label,{clearSightline});
                  if(!layer){rows.push({site,label,error:"No complete geometry or measured open pose"});continue;}
                  try{
                    const p=layer.pose;
                    camera.position.set(p.x,p.y,p.z);camera.rotation.set(p.pitch,p.yaw,0);
                    const withProps=render(),png=capture();
                    if(renderer.getContext().isContextLost()||renderer.info.render.triangles<1000)throw Error('Missing geometry');
                    layer.group.visible=false;
                    const withoutProps=render();
                    let changed=0;
                    for(let i=0;i<withProps.length;i+=4)if(Math.abs(withProps[i]-withoutProps[i])+Math.abs(withProps[i+1]-withoutProps[i+1])+Math.abs(withProps[i+2]-withoutProps[i+2])>20)changed++;
                    layer.group.visible=true;
                    const beforeCount=terrain.obstacles.length;
                    const dry=!layer.world.water(p.x,p.z)&&!layer.world.obstacles.some(o=>Math.hypot(p.x-o.x,p.z-o.z)<o.r+1.05);
                    rows.push({site,label,width,height,pose:p,features:layer.features,landmarkCollisionCount:layer.obstacles.length,
                      waterSegments:layer.waterSegments.length,paths:layer.paths??[],changedPixels:changed,dry,sightlineChecked:layer.sightlineChecked,
                      originalOpenExact:site===emptySite?png===old:null,
                      unchangedBase:JSON.stringify(terrain.obstacles)===before&&terrain.obstacles.length===beforeCount,png});
                  }finally{layer.dispose();}
                }
                camera.position.set(0,1.46,0);camera.rotation.set(-.039,0,0);render();
                return {rows,oldDefaultUnchanged:capture()===old};
              }finally{renderer.dispose();}
            }""",{"width":width,"height":height,"region":region,"labels":labels,"modulePath":module_path,"functionName":function_name,"emptySite":empty_site})
            if errors: failures.extend(errors)
            if not result["oldDefaultUnchanged"]:failures.append(f"{width}×{height}: old ordinary field render changed")
            seen=set()
            for row in result["rows"]:
                if row.get("error"):
                    failures.append(f"{width}×{height} {row['label']}: {row['error']}");continue
                data=base64.b64decode(row.pop("png").split(",",1)[1]);digest=hashlib.sha256(data).hexdigest()
                file=out/f"{width}x{height}-{row['site']}.png";file.write_bytes(data)
                if digest in seen:failures.append(f"Duplicate rendered view: {row['label']}")
                seen.add(digest)
                visible_ok=(row["changedPixels"]==0 and row["originalOpenExact"] and row["landmarkCollisionCount"]==0) if row["site"]==empty_site else row["changedPixels"]>=width*height*.002
                if not visible_ok or not row["dry"] or not row["sightlineChecked"] or not row["unchangedBase"]:
                    failures.append(f"{width}×{height}: insufficient visible landmark/physical proof {row}")
                report.append({**row,"file":file.name,"sha256":digest})
            page.close()
        browser.close()
    for width,height in [(844,390),(568,320)]:
        rows=[r for r in report if r["width"]==width]
        if len(rows)!=6:continue
        tw,th=width//2,height//2
        sheet=Image.new("RGB",(tw*3,(th+20)*2),"#24281e");draw=ImageDraw.Draw(sheet)
        for i,row in enumerate(rows):
            x=(i%3)*tw;y=(i//3)*(th+20)
            with Image.open(out/row["file"]) as img:sheet.paste(img.resize((tw,th),Image.Resampling.LANCZOS),(x,y))
            draw.text((x+5,y+th+2),row["label"],fill="#f2dfb9")
        sheet.save(out/f"sheet-{width}x{height}.jpg",quality=90)
    (out/"review.json").write_text(json.dumps({"views":report,"failures":failures},indent=2))
    print(f"Rendered {len(report)}/12 {kind} authored scenes with actual visible geometry and ray checks.",flush=True)
    assert len(report)==12 and not failures,failures
