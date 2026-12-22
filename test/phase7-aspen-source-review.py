"""Review-only source intake: no production registration or runtime network fetch."""
import base64
import hashlib
import json
import struct
from pathlib import Path
from playwright.sync_api import sync_playwright

root=Path("aspen-source-review")
source=root/"autumn-aspen.glb"
raw=source.read_bytes()
assert 100_000<len(raw)<12_000_000, "Unexpected donor size"
magic,version,total=struct.unpack_from("<4sII",raw)
assert magic==b"glTF" and version==2 and total==len(raw)
length,kind=struct.unpack_from("<I4s",raw,12)
assert kind==b"JSON" and 20+length<=len(raw)
doc=json.loads(raw[20:20+length])
assert all("uri" not in b or b["uri"].startswith("data:") for b in doc.get("buffers",[]))
assert all("uri" not in b or b["uri"].startswith("data:") for b in doc.get("images",[]))
triangles=0
for mesh in doc["meshes"]:
    for p in mesh["primitives"]:
        assert p.get("mode",4)==4
        triangles+=doc["accessors"][p["indices"] if "indices" in p else p["attributes"]["POSITION"]]["count"]//3
assert 5_000<=triangles<=30_000 and doc.get("textures"), "Unexpected source geometry/material"
report={"source":"https://mint.gg/free-3d-models/autumn-aspen-tree","license":"CC0 1.0 per publisher listing","sha256":hashlib.sha256(raw).hexdigest(),"bytes":len(raw),"triangles":triangles,"textures":len(doc["textures"]),"visualApproval":False}
with sync_playwright() as pw:
    browser=pw.chromium.launch(args=["--enable-unsafe-swiftshader"])
    page=browser.new_page(viewport={"width":640,"height":640},service_workers="block")
    page.goto("http://127.0.0.1:3000/")
    result=page.evaluate("""async()=>{
      const T=await import('./vendor/three.module.min.js');
      const {GLTFLoader}=await import('./src/buck/loaders/GLTFLoader.js');
      const {scene:tree}=await new GLTFLoader().loadAsync('./aspen-source-review/autumn-aspen.glb');
      tree.updateMatrixWorld(true);
      const bounds=new T.Box3().setFromObject(tree),size=bounds.getSize(new T.Vector3()),center=bounds.getCenter(new T.Vector3());
      if(!Number.isFinite(size.y)||size.y<=0||size.y<Math.max(size.x,size.z)*1.4)throw Error('Unexpected aspen silhouette');
      const wrapper=new T.Group();wrapper.add(tree);
      tree.position.sub(center);wrapper.scale.setScalar(9/size.y);
      const scene=new T.Scene();scene.add(wrapper,new T.HemisphereLight(0xfff5df,0x77736b,1.8));
      const sun=new T.DirectionalLight(0xffedcc,2.1);sun.position.set(-4,7,5);scene.add(sun);
      const renderer=new T.WebGLRenderer({alpha:true,antialias:true,preserveDrawingBuffer:true});renderer.setSize(640,640);renderer.setClearColor(0x000000,0);
      const camera=new T.OrthographicCamera(-5.4,5.4,5.4,-5.4,.1,100);
      const views=[];
      try{
        for(const angle of [0,Math.PI/4,Math.PI/2,Math.PI]){
          camera.position.set(18*Math.sin(angle),1.1,18*Math.cos(angle));camera.lookAt(0,0,0);
          renderer.render(scene,camera);renderer.getContext().finish();
          if(renderer.getContext().isContextLost()||renderer.info.render.triangles<5000)throw Error('Missing render');
          views.push(renderer.domElement.toDataURL('image/png'));
        }
        return {bounds:size.toArray(),views};
      }finally{renderer.dispose();}
    }""")
    browser.close()
report["bounds"]=result["bounds"]
for i,view in enumerate(result["views"]):
    (root/f"view-{i}.png").write_bytes(base64.b64decode(view.split(",",1)[1]))
(root/"source-report.json").write_text(json.dumps(report,indent=2))
print(json.dumps(report))
