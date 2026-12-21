"""Exercise actual candidate GLBs using the game renderer and contact code."""
from playwright.sync_api import sync_playwright
import json
from pathlib import Path
root=Path("candidate-output")
with sync_playwright() as pw:
    browser=pw.chromium.launch(args=["--enable-unsafe-swiftshader","--no-sandbox"])
    page=browser.new_page(service_workers="block",viewport={"width":1000,"height":650})
    page.goto("http://127.0.0.1:3092/style.css")
    result=page.evaluate("""async()=>{
      const T=await import('/vendor/three.module.min.js');
      const {GLTFLoader}=await import('/src/buck/loaders/GLTFLoader.js');
      const {expansionCandidateNames,expansionCandidateFile,expansionCandidateModel}=await import('/src/v4ExpansionCandidateRig.js');
      const {skinHit}=await import('/src/buck/field.js');
      const rows=[];
      for(const name of expansionCandidateNames){
        const glb=await new GLTFLoader().loadAsync('/candidate-output/animated-candidates/'+expansionCandidateFile(name)+'.glb');
        const scene=new T.Scene(),a=expansionCandidateModel(glb,scene,name,{unit:1,frame:1,chest:1});
        const other=expansionCandidateModel(glb,scene,name,{unit:1,frame:1,chest:1});
        if(a.head===other.head||a.meshes[0].material===other.meshes[0].material)throw Error('shared candidate state '+name);
        Object.assign(a,{velocity:1,mode:'walk',phase:.1,hurt:0,impacts:[]});
        const q=a.bone('ForeL').quaternion.clone();
        let steps=0;for(let i=0;i<48;i++)a.fieldPose(a,.04,{step(){steps++}},i*.04,()=>0);
        if(!a.restOnly&&(steps<1||q.angleTo(a.bone('ForeL').quaternion)<.001))throw Error('no locomotion '+name);
        const mesh=a.meshes[0];mesh.computeBoundingSphere();
        let contacts=0;const zones=new Set();
        for(let i=-4;i<=4;i++)for(let j=-3;j<=3;j++){
          const origin=a.torso.position.clone().add(new T.Vector3(i*a.torso.scale.x/4,j*a.torso.scale.y/3,3));
          const ray=new T.Raycaster(origin,new T.Vector3(0,0,-1));
          const hit=ray.intersectObject(mesh)[0];if(!hit)continue;
          const c=skinHit(a,hit,ray.ray.direction);if(!c.point.toArray().every(Number.isFinite)||!c.path.zone)throw Error('invalid contact '+name);
          contacts++;zones.add(c.path.zone);
        }
        if(!contacts)throw Error('no real mesh contacts '+name);
        for(let i=0;i<35;i++)a.collapse(a,.05,()=>0);
        if(!a.settled||!Number.isFinite(a.root.position.y))throw Error('collapse failed '+name);
        rows.push({species:name,steps,contacts,zones:[...zones],restOnly:a.restOnly,reviewOnly:a.reviewOnly});
        a.dispose();other.dispose();
      }
      return rows;
    }""")
    print(json.dumps(result,indent=2))
    (root/"runtime-review.json").write_text(json.dumps(result,indent=2))
    browser.close()
