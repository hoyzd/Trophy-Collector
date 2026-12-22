"""Browser render intake candidates, not a live-game registration.
Source-body shortcomings remain review findings; successful render never
means a model may be shipped or a region unlocked.
"""
import base64,json,os
from pathlib import Path
from playwright.sync_api import sync_playwright
out=Path(os.getenv("PHASE7_CANDIDATE_BROWSER_DIR","candidate-output/browser-review"))
out.mkdir(parents=True,exist_ok=True)
with sync_playwright() as pw:
    browser=pw.chromium.launch(args=["--enable-unsafe-swiftshader","--no-sandbox"])
    page=browser.new_page(viewport={"width":844,"height":390},has_touch=True,is_mobile=True,service_workers="block")
    errors=[]
    page.on("pageerror",lambda error:errors.append(str(error)))
    page.on("console",lambda msg:errors.append(msg.text) if msg.type=="error" and ("Shader" in msg.text or "WebGL" in msg.text) else None)
    page.goto(os.getenv("GAME_URL","http://127.0.0.1:3092/"))
    result=page.evaluate("""async()=>{
      const T=await import('/vendor/three.module.min.js'),{GLTFLoader}=await import('/src/buck/loaders/GLTFLoader.js');
      const {expansionCandidateNames,expansionCandidateFile,expansionCandidateModel}=await import('/src/v4ExpansionCandidateRig.js');
      const renderer=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});
      renderer.setSize(420,250,false);
      const rows=[];
      for(const name of expansionCandidateNames){
        const slug=expansionCandidateFile(name);
        const asset=await new GLTFLoader().loadAsync('/candidate-output/animated-candidates/'+slug+'.glb');
        const scene=new T.Scene();scene.background=new T.Color('#34443c');
        scene.add(new T.HemisphereLight(0xf6f0dd,0x688073,2.5));
        const sun=new T.DirectionalLight(0xffefd8,2.4);sun.position.set(3,4,5);scene.add(sun);
        const floor=new T.Mesh(new T.PlaneGeometry(10,10),new T.MeshStandardMaterial({color:0x5c6959}));
        floor.rotation.x=-Math.PI/2;floor.position.y=-.004;scene.add(floor);
        const a=expansionCandidateModel(asset,scene,name,{unit:1,frame:1,chest:1,seed:'ab'.repeat(16),shade:2,coat:'Natural',sex:'Male',maturity:1});
        if(!a.reviewOnly||a.bodyVersion!==undefined)throw Error('Intake asset incorrectly assigned an immutable released revision '+name);
        const camera=new T.OrthographicCamera(-1,1,.8,-.8,.01,25);
        const box=new T.Box3().setFromObject(a.root),center=box.getCenter(new T.Vector3()),size=box.getSize(new T.Vector3());
        const span=Math.max(size.x*1.15,size.y*1.6,.3);
        camera.left=-span*.58;camera.right=span*.58;camera.top=span*.34;camera.bottom=-span*.34;camera.updateProjectionMatrix();
        const sheet=document.createElement('canvas');sheet.width=840;sheet.height=750;
        const ctx=sheet.getContext('2d'),images=new Set();
        let steps=0,maxHeight=0;
        const stages=[['Rest',0,'idle'],['Move',1,'walk'],['Fast or alert',a.restOnly?0:3,a.restOnly?'alert':'walk']];
        for(const [i,[label,speed,mode]] of stages.entries()){
          Object.assign(a,{velocity:speed,mode,phase:.1,hurt:0,impacts:[]});
          for(let step=0;step<12;step++){a.fieldPose(a,.045,{step(){steps++}},step*.045,()=>0);maxHeight=Math.max(maxHeight,a.root.position.y);}
          for(const [side,dir] of [[0,new T.Vector3(.5,.18,4)],[1,new T.Vector3(3,.24,-4)]]){
            camera.position.copy(center).add(dir);camera.lookAt(center);
            renderer.render(scene,camera);renderer.getContext().finish();
            if(renderer.getContext().isContextLost()||renderer.info.render.triangles<1000)throw Error('Missing rendered body '+name);
            const x=side*420,y=i*250;
            ctx.drawImage(renderer.domElement,x,y);ctx.fillStyle='#fff';ctx.font='16px sans-serif';
            ctx.fillText(a.restOnly&&i===1?'Rest-only source — no walk':label,x+8,y+20);
            if(side===0)images.add(renderer.domElement.toDataURL());
          }
        }
        const image=sheet.toDataURL('image/jpeg',.91);
        // Different visible frames and gait events are reported honestly.
        // A source that cannot meet motion criteria remains blocked.
        rows.push({name,slug,bodyRevisionAssigned:false,restOnly:a.restOnly,
          distinctStageRenders:images.size,steps,maxRootHeight:maxHeight,requiresLocomotionReview:a.restOnly||steps<1,img:image});
        a.dispose();floor.geometry.dispose();floor.material.dispose();
      }
      renderer.dispose();return rows;
    }""")
    assert len(result)>=10 and not errors,errors
    for r in result:
        data=r.pop("img")
        (out/(r["slug"]+".jpeg")).write_bytes(base64.b64decode(data.split(",",1)[1]))
    (out/"browser-report.json").write_text(json.dumps(result,indent=2))
    print(json.dumps(result,indent=2))
    browser.close()
