"""Reproduce read-only Reserve property footprint geometry in a browser.

Run against exact staged checkout:
  python dev/reserve-property-footprints.py /path/to/exact/atlas-checkout 171cebacb3b50f7aa5be33b037a5818e2dd96b19
Optional PHASE7_CHROMIUM path. This is software browser geometry QA, not a
live launch, resident sighting, professional visual review or ownership.
"""
from playwright.sync_api import sync_playwright
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from functools import partial
from threading import Thread
from pathlib import Path
import json
import os
import re
import sys

if len(sys.argv) != 3 or not re.fullmatch(r"[a-f0-9]{40}", sys.argv[2]):
    raise SystemExit("Pass exact source checkout and commit SHA")
root = Path(sys.argv[1]).resolve()
if not (root / "src/world.js").is_file():
    raise SystemExit("Missing canonical world source")
server = ThreadingHTTPServer(("127.0.0.1", 0), partial(SimpleHTTPRequestHandler, directory=str(root)))
Thread(target=server.serve_forever, daemon=True).start()
try:
    with sync_playwright() as p:
        opts = {"args": ["--no-sandbox", "--enable-unsafe-swiftshader"]}
        if os.getenv("PHASE7_CHROMIUM"):
            opts["executable_path"] = os.environ["PHASE7_CHROMIUM"]
        browser = p.chromium.launch(**opts)
        page = browser.new_page(viewport={"width": 844, "height": 390})
        page.goto("http://127.0.0.1:" + str(server.server_port) + "/src/build.js")
        out = page.evaluate("async()=>{const T=await import('/vendor/three.module.min.js');const {world}=await import('/src/world.js');const {legacyViewpoints,resolveLegacyViewpoint}=await import('/src/v4LegacyViewpoints.js');const scene=new T.Scene(),w=world(scene,6,0,false,undefined,true);scene.updateMatrixWorld(true);\nconst clearSightline=(a,b)=>{const v=new T.Vector3(b.x-a.x,b.y-a.y,b.z-a.z),d=v.length(),ray=new T.Raycaster(new T.Vector3(a.x,a.y,a.z),v.normalize(),0,d);return !w.blocked(ray,d-.1);};\nconst round=v=>Math.round(v*1000)/1000;\nfunction disk(p,r){if(Math.abs(p.x)+r+1>w.habitat.half||p.z-r< -w.habitat.far+1||p.z+r>0)return null;const samples=[];for(let rad=0;rad<=r;rad+=r/4)for(let i=0;i<(rad===0?1:24);i++){const a=i*Math.PI*2/24; samples.push({x:p.x+rad*Math.cos(a),z:p.z+rad*Math.sin(a)});}if(samples.some(q=>w.water(q.x,q.z)))return null;const minGap=Math.min(...w.obstacles.map(o=>Math.hypot(p.x-o.x,p.z-o.z)-o.r-r));if(minGap<.35)return null;const heights=samples.map(q=>w.height(q.x,q.z));const relief=Math.max(...heights)-Math.min(...heights);if(relief>.8)return null;return {x:round(p.x),z:round(p.z),radius:r,samples:samples.length,dry:true,minObstacleGap:round(minGap),relief:round(relief)};}\nconst result=[];for(const site of legacyViewpoints(6)){const pose=resolveLegacyViewpoint(w,6,site.id,undefined,{clearSightline});if(!pose)throw Error('No viewpoint '+site.id);const candidates=[];for(let d of [12,16,20,24,28,32])for(let side of [0,-3,3,-6,6,-9,9])candidates.push({x:pose.x-Math.sin(pose.yaw)*d+Math.cos(pose.yaw)*side,z:pose.z-Math.cos(pose.yaw)*d-Math.sin(pose.yaw)*side});\nconst cropPoints=[];if(site.id===\"reserve.meadow-shoulder\")for(let d=10;d<=44;d+=2)for(let side of [0,-2,2,-4,4,-6,6,-8,8,-10,10,-12,12])cropPoints.push({x:pose.x-Math.sin(pose.yaw)*d+Math.cos(pose.yaw)*side,z:pose.z-Math.cos(pose.yaw)*d-Math.sin(pose.yaw)*side});const crop=cropPoints.map(p=>disk(p,2)).find(Boolean)??null;const cover=candidates.map(p=>disk(p,1.25)).find(p=>p&&(!crop||Math.hypot(p.x-crop.x,p.z-crop.z)>=p.radius+crop.radius+.35))??null;\nlet bank=null;if(site.id==='reserve.pond-side-lane'){const points=[];for(let x=-w.habitat.half+1;x<=w.habitat.half-1;x+=.5)for(let z=-w.habitat.far+1;z<=0;z+=.5){\nif(w.water(x,z)||w.obstacles.some(o=>Math.hypot(x-o.x,z-o.z)<o.r+.6))continue;\nfor(const [dx,dz] of [[.75,0],[-.75,0],[0,.75],[0,-.75]])if(w.water(x+dx,z+dz)){points.push({dry:{x,z},wet:{x:x+dx,z:z+dz},distance:Math.hypot(x-pose.x,z-pose.z)});break;}}points.sort((a,b)=>a.distance-b.distance);const p=points[0];if(p&&p.distance<45)bank={dry:p.dry,wet:p.wet,distance:round(p.distance),dryVerified:!w.water(p.dry.x,p.dry.z),wetVerified:w.water(p.wet.x,p.wet.z)};}\nresult.push({siteId:site.id,index:site.index,habitat:site.habitat,pose:{x:round(pose.x),z:round(pose.z),yaw:round(pose.yaw),checkedSightline:pose.checkedSightline},cover,crop,bank});}return {region:'reserve',source:'actual Three world physical query',result};}")
        out.update(sourceCommit=sys.argv[2], releaseReady=False, browser="local Playwright headless software WebGL geometry query")
        print(json.dumps(out, indent=2))
        browser.close()
finally:
    server.shutdown()
