"""Actual Chromium seasonal surface checks. Existing real weather/calendar and
world geometry are retained. Optional expansion mode uses real staged terrain.
This is software-rendered candidate validation, not live hunt or snow physics.
"""
import base64
import json
import math
import os
from pathlib import Path
from PIL import Image, ImageDraw
from playwright.sync_api import sync_playwright

IDS=["serengeti","rift-valley","okavango","kalahari","west-congo","east-congo","reserve","ohio","colorado","florida","brazil","canada","texas","alaska","australian-outback","montana","siberia","louisiana","new-zealand","himalayas"]
expansion=os.getenv("EXPANSION_SEASON_QA")=="1"
out=Path(os.getenv("REGIONAL_SEASON_REVIEW_DIR","regional-season-review"))
out.mkdir(parents=True,exist_ok=True)
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=os.getenv("CHROMIUM_PATH","/usr/bin/chromium"),args=["--enable-unsafe-swiftshader"])
    page=browser.new_page(viewport={"width":844,"height":390},has_touch=True,is_mobile=True,device_scale_factor=1,service_workers="block")
    errors=[];page.on("pageerror",lambda e:errors.append(str(e)))
    page.goto(os.getenv("GAME_URL","http://127.0.0.1:3000/"))
    result=page.evaluate("""async({ids,expansion})=>{
      const T=await import('./vendor/three.module.min.js');
      const {world}=await import('./src/world.js');
      const {visitorWeather}=await import('./src/v4Habitat.js');
      const {ohioWorld}=await import('./src/ohioWorld.js');
      const {habitats}=await import('./src/landscape.js');
      const {conditions}=await import('./src/farm.js');
      const assets=await import('./src/assets.js'),ohioAssets=await assets.loadOhio();
      const {regionalSeasonPresenter,regionalSeasonPresentation,applySeasonalVegetationColor}=await import('./src/v4RegionalSeasonPresentation.js');
      const scenery=expansion?await assets.loadExpansionScenery():undefined;
      if(expansion&&!["litter","pine-card-1","pine-card-2","pine-card-3","mature-pine-1","mature-pine-2","sabal-palm-card","red-mangrove-card","bald-cypress-card","amazon-kapok-card","cypress-bark","kapok-bark"].every(k=>scenery[k]))throw Error("source-backed expansion scenery missing");
      if(!ohioAssets.tree||!ohioAssets.sky||!ohioAssets.straw)throw Error("source-backed Ohio assets missing");
      const width=844,height=390,renderer=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});
      renderer.setSize(width,height,false);const camera=new T.PerspectiveCamera(43,width/height,.025,180);
      const render=scene=>{scene.updateMatrixWorld(true);renderer.render(scene,camera);renderer.getContext().finish();return renderer.domElement.toDataURL("image/png");};
      const pixels=()=>{const c=document.createElement("canvas");c.width=width;c.height=height;const ctx=c.getContext("2d");ctx.drawImage(renderer.domElement,0,0);return ctx.getImageData(0,0,width,height).data;};
      const compare=(a,b)=>{let changed=0;for(let i=0;i<a.length;i+=4)if(Math.abs(a[i]-b[i])+Math.abs(a[i+1]-b[i+1])+Math.abs(a[i+2]-b[i+2])>15)changed++;return changed;};
      const rows=[],probes=[];
      try{
        for(const [slot,id] of ids.entries()){
          if(slot>=8&&!expansion)continue;
          if(slot===7){
            const scene=new T.Scene(),w={key:"6".repeat(32),seconds:12,farm:{site:0,plots:habitats.map(()=>({}))}};
            const env=ohioWorld(scene,w,ohioAssets);env();camera.position.set(0,env.height(0,0)+1.46,0);camera.rotation.set(-.04,0,0);
            const before=render(scene),p=regionalSeasonPresenter(scene,env,{id,siteId:"ohio-native",anchor:{x:0,z:0,yaw:0}});
            const style=p.apply(conditions(w)),after=render(scene);p.dispose();rows.push({id,month:0,native:true,exact:before===after&&after===render(scene),image:after,patches:0,vertices:0});continue;
          }
          const scene=new T.Scene(),field=slot>=8?{id,site:0}:null;
          const env=world(scene,slot,0,false,slot>=8?scenery:undefined,true,field);
          if(!env?.habitat)throw Error("real field missing "+id);
          camera.position.set(0,env.height(0,0)+1.46,0);camera.rotation.set(-.045,0,0);
          const p=regionalSeasonPresenter(scene,env,{id,siteId:id+".0",anchor:{x:0,z:0,yaw:0}});
          if(!p)throw Error("presenter rejected "+id);
          const beforeObstacles=JSON.stringify(env.obstacles),water=env.water,blocked=env.blocked,heightQuery=env.height;
          for(const month of (slot===6?[0,6,9]:[0,6])){
            const sky=visitorWeather(slot,"6".repeat(32),12,month);
            env.setWeather(sky);env(5,[]);const before=render(scene),a=pixels();
            const applied=p.apply(sky);if(!applied)throw Error("actual season rejected "+id+" "+sky.season);
            const stateStable=p.apply(sky)===applied;
            const image=render(scene),changed=compare(a,pixels());
            const physical=applied.patches.every(q=>!env.water(q.x,q.z)&&env.obstacles.every(o=>Math.hypot(o.x-q.x,o.z-q.z)>o.r+q.radius));
            const authority=JSON.stringify(env.obstacles)===beforeObstacles&&env.water===water&&env.blocked===blocked&&env.height===heightQuery;
            const debug=applied.group.userData.collision===false&&applied.group.children.every(o=>o.userData.collision===false);
            p.dispose();const exact=render(scene)===before;
            const style=regionalSeasonPresentation(id,sky),base=new T.Color(0x9bb578);
            const leaf=new T.MeshStandardMaterial({color:base}),evergreen=new T.MeshStandardMaterial({color:base});
            applySeasonalVegetationColor(leaf,base,style,"deciduous");applySeasonalVegetationColor(evergreen,base,style,"evergreen");
            probes.push({id,month,season:sky.season,deciduous:leaf.color.getHex(),evergreen:evergreen.color.getHex(),base:base.getHex()});
            rows.push({id,month,season:sky.season,precipitation:sky.precipitation,kind:applied.style.kind,patches:applied.patches.length,vertices:applied.vertices,changed,physical,authority,stateStable,debug,exact,image});
          }
        }
        return {rows,probes};
      }finally{renderer.dispose();}
    }""",{"ids":IDS,"expansion":expansion})
    browser.close()
assert not errors,errors
rows=result["rows"];probes=result["probes"];failures=[]
for row in rows:
    content=base64.b64decode(row.pop("image").split(",",1)[1])
    file=out/(row["id"]+"-"+str(row["month"])+".png")
    file.write_bytes(content);row["file"]=file.name
    if row.get("native"):
        if not row["exact"]:failures.append("Ohio original scene changed")
        continue
    if not (row["patches"]>=2 and 0<row["vertices"]<23000 and row["changed"]>=80 and row["physical"] and row["authority"] and row["stateStable"] and row["debug"] and row["exact"]):
        failures.append(str({k:v for k,v in row.items() if k!="file"}))
for ids_to_show,name in [(IDS[:8],"established-season-comparison"),(IDS[8:],"expansion-season-comparison")]:
    present=[i for i in ids_to_show if any(r["id"]==i for r in rows)]
    if not present:continue
    tw,th=281,130;sheet=Image.new("RGB",(tw*3,len(present)*(th+23)),"#1d251c");draw=ImageDraw.Draw(sheet)
    for j,id in enumerate(present):
        group=[r for r in rows if r["id"]==id]
        for i,row in enumerate(group):
            x=i*tw;y=j*(th+23)
            with Image.open(out/row["file"]) as im:sheet.paste(im.resize((tw,th),Image.Resampling.LANCZOS),(x,y))
            draw.text((x+4,y+th+3),id+" "+row.get("season","native Ohio"),fill="#ede6d1")
    sheet.save(out/(name+".jpg"),quality=87)
(out/"review.json").write_text(json.dumps({"rows":rows,"explicitRoleColorProbes":probes,"failures":failures},indent=2))
print(f"Rendered {len(rows)} actual field seasonal comparisons, {len(probes)} explicit color-role probes; {len(failures)} failures.")
assert len(rows)==(40 if expansion else 16) and not failures,failures
