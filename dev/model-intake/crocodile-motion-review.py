from pathlib import Path
import json
from playwright.sync_api import sync_playwright

out=Path("candidate-review")
out.mkdir(exist_ok=True)
with sync_playwright() as pw:
    browser=pw.chromium.launch(args=["--enable-unsafe-swiftshader"])
    page=browser.new_page(viewport={"width":1160,"height":840},service_workers="block")
    errors=[]
    page.on("pageerror",lambda e:errors.append(str(e)))
    page.goto("http://127.0.0.1:3000/style.css")
    report=page.evaluate("""async()=>{
        const T=await import('/vendor/three.module.min.js');
        const {GLTFLoader}=await import('/src/buck/loaders/GLTFLoader.js');
        const {crocodileMotion,applyCrocodilePose}=await import('/dev/model-intake/crocodile-motion.mjs');
        const {scene:root}=await new GLTFLoader().loadAsync('/dev/model-intake/candidates/crocodile-archive-rig-v2.glb');
        const scene=new T.Scene();scene.background=new T.Color(0x344840);scene.add(root,new T.HemisphereLight(0xffffff,0x887768,3));
        const sun=new T.DirectionalLight(0xffffff,3);sun.position.set(3,5,4);scene.add(sun);
        const renderer=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});renderer.setSize(560,250);
        const camera=new T.PerspectiveCamera(35,560/250,.01,100);camera.position.set(.35,.55,1.95);camera.lookAt(0,.18,0);
        const skins=[];root.traverse(o=>{if(o.isSkinnedMesh)skins.push(o)});
        if(skins.length!==3)throw Error('Expected three skinned material meshes');
        const panel=document.createElement('main');panel.style.cssText='display:grid;grid-template-columns:repeat(2,560px);gap:5px;color:white;font:14px sans-serif';
        document.body.style.background='#16211f';document.body.replaceChildren(panel);
        const motion=crocodileMotion(),v=new T.Vector3(),results=[];
        for(const [mode,speed,frames] of [['watch',0,90],['walk',.6,90],['trot',1.6,90],['bask',0,240],['drink',0,120],['alert',0,120]]){
          for(let i=0;i<frames;i++){
            applyCrocodilePose(root,motion(1/60,speed,mode));
            for(const mesh of skins)mesh.skeleton.update();
            for(const mesh of skins)for(let j=0;j<mesh.geometry.attributes.position.count;j+=37){
              mesh.getVertexPosition(j,v);if(![v.x,v.y,v.z].every(Number.isFinite))throw Error('Invalid deformed vertex');
            }
          }
          root.position.y=0;root.updateMatrixWorld(true);
          let min=Infinity;
          for(const mesh of skins)for(let j=0;j<mesh.geometry.attributes.position.count;j++){mesh.getVertexPosition(j,v).applyMatrix4(mesh.matrixWorld);min=Math.min(min,v.y);}
          root.position.y=-min;root.updateMatrixWorld(true);
          renderer.render(scene,camera);const card=document.createElement('section'),img=document.createElement('img');img.src=renderer.domElement.toDataURL();await img.decode();card.append(img,mode);panel.append(card);results.push({mode,frames,groundCorrection:-min});
        }
        renderer.dispose();return results;
    }""")
    assert not errors,errors
    page.locator("main").screenshot(path=str(out/"crocodile-motion.jpg"))
    (out/"report.json").write_text(json.dumps(report,indent=2))
    browser.close()
