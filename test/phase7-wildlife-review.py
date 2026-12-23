"""Inspect staged animated, textured models through the real Three renderer.
No actual campaign access, anatomy certification or physical-device claim.
"""
import base64,json,os
from pathlib import Path
from playwright.sync_api import sync_playwright
out=Path(os.getenv("PHASE7_WILDLIFE_REVIEW_DIR","phase7-wildlife-review"))
out.mkdir(parents=True,exist_ok=True)
with sync_playwright() as pw:
    browser=pw.chromium.launch(args=["--enable-unsafe-swiftshader","--no-sandbox"])
    page=browser.new_page(viewport={"width":844,"height":390},has_touch=True,is_mobile=True,service_workers="block")
    errors=[]
    page.on("pageerror",lambda error:errors.append(str(error)))
    page.on("console",lambda msg:errors.append(msg.text) if msg.type=="error" and ("Shader" in msg.text or "WebGL" in msg.text) else None)
    page.goto(os.getenv("GAME_URL","http://127.0.0.1:3000/"))
    rows=page.evaluate("""async()=>{
      const T=await import('/vendor/three.module.min.js');
      const {prepareExpansionMammalPreview}=await import('/src/v4ExpansionMammalPreview.js');
      const {expansionMammals}=await import('/src/v4ExpansionMammals.js');
      const {genetics}=await import('/src/genetics.js');
      const {skinHit}=await import('/src/buck/field.js');
      const coats=['Natural','Pale','Leucistic','Albino','Melanistic','Piebald'];
      const renderer=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});
      renderer.setSize(420,270,false);
      const rows=[];
      const sheets=[];
      for(const spec of expansionMammals){
        const make=await prepareExpansionMammalPreview(spec.name),scene=new T.Scene();
        scene.background=new T.Color('#303d38');scene.add(new T.HemisphereLight(0xfff7e9,0x78847a,2.4));
        const sun=new T.DirectionalLight(0xffedcd,2.1);sun.position.set(3,4,5);scene.add(sun);
        const camera=new T.OrthographicCamera(-1,1,.8,-.8,.025,20);
        const image=new Set(),turns=new Set();
        const sheet=document.createElement('canvas');sheet.width=840;sheet.height=810;
        const ctx=sheet.getContext('2d');ctx.fillStyle='#303d38';ctx.fillRect(0,0,840,810);
        const genes=genetics(spec,'ab'.repeat(16),0,false,{months:84,sex:'Male'});
        const frame=a=>{
          const box=new T.Box3().setFromObject(a.root),center=box.getCenter(new T.Vector3()),size=box.getSize(new T.Vector3());
          const span=Math.max(size.x*1.12,size.y*1.5,.3);
          camera.left=-span*.58;camera.right=span*.58;camera.top=span*.37;camera.bottom=-span*.37;camera.updateProjectionMatrix();
          camera.position.copy(center).add(new T.Vector3(.7,.26,4));camera.lookAt(center);
        };
        for(const [i,coat] of coats.entries()){
          const a=make(scene,{...genes,coat});if(!a.reviewOnly)throw Error('Candidate unexpectedly registered');
          frame(a);renderer.render(scene,camera);renderer.getContext().finish();
          const data=renderer.domElement.toDataURL('image/png');image.add(data);
          ctx.drawImage(renderer.domElement,(i%2)*420,Math.floor(i/2)*270);
          ctx.fillStyle='#fff';ctx.font='16px sans-serif';ctx.fillText(coat,(i%2)*420+10,Math.floor(i/2)*270+20);
          a.dispose();
        }
        if(image.size!==coats.length)throw Error('Coat renders not distinct '+spec.name);
        for(const seed of ['ab'.repeat(16),'cd'.repeat(16),'ef'.repeat(16),'ab'.repeat(16)]){
          const a=make(scene,{...genes,coat:'Piebald',seed});frame(a);renderer.render(scene,camera);
          turns.add(renderer.domElement.toDataURL());a.dispose();
        }
        if(turns.size!==3)throw Error('Individual coat mismatch '+spec.name);
        const motion=document.createElement('canvas');motion.width=840;motion.height=810;
        const mc=motion.getContext('2d');mc.fillStyle='#303d38';mc.fillRect(0,0,840,810);
        const a=make(scene,genes),separate=make(scene,genes);
        if(a.head===separate.head||a.meshes[0].material===separate.meshes[0].material)throw Error('Shared candidate state');
        separate.dispose();
        Object.assign(a,{velocity:1,mode:'walk',phase:.1,hurt:0,impacts:[]});
        const motionHash=new Set();
        frame(a);
        let steps=0;
        for(let i=0;i<60;i++){
          if(i===20)a.velocity=3;
          if(i===40){a.velocity=0;a.mode='alert'}
          a.fieldPose(a,.04,{step(){steps++}},i*.04,()=>0);
          if(i%10===9){
            renderer.render(scene,camera);motionHash.add(renderer.domElement.toDataURL());
            const k=Math.floor(i/10),x=(k%2)*420,y=Math.floor(k/2)*270;
            mc.drawImage(renderer.domElement,x,y);mc.fillStyle='#fff';mc.font='16px sans-serif';mc.fillText(i<20?'Walk':i<40?'Run':'Alert',x+10,y+20);
          }
        }
        if(steps<1||motionHash.size<4)throw Error('No visible locomotion '+spec.name);
        const mesh=a.meshes[0];mesh.computeBoundingSphere();
        let contacts=0;
        for(let i=-4;i<=4;i++)for(let j=-3;j<=3;j++){
          const origin=a.root.localToWorld(a.torso.position.clone().add(new T.Vector3(i*a.torso.scale.x/4,j*a.torso.scale.y/3,3)));
          const ray=new T.Raycaster(origin,new T.Vector3(0,0,-1));
          const hit=ray.intersectObject(mesh)[0];if(!hit)continue;
          const c=skinHit(a,hit,ray.ray.direction);if(!c.point.toArray().every(Number.isFinite)||!c.path.zone)throw Error('Invalid contact');
          contacts++;
        }
        if(!contacts)throw Error('No game-space mesh contacts '+spec.name);
        a.dispose();
        // Fixed adult framing preserves size differences: a juvenile is not
        // resized to fill the same image, and both angles show actual silhouette.
        const ageSheet=document.createElement('canvas');ageSheet.width=840;ageSheet.height=810;
        const ac=ageSheet.getContext('2d');ac.fillStyle='#303d38';ac.fillRect(0,0,840,810);
        const profiles=[['Adult male',genes],['Adult female',genetics(spec,'ab'.repeat(16),0,false,{months:84,sex:'Female'})],['Juvenile',genetics(spec,'ab'.repeat(16),0,false,{months:3,sex:'Female'})]];
        const grown=make(scene,genes);frame(grown);grown.dispose();
        const dimensions=[],ageHashes=new Set();
        for(const [index,[label,g]] of profiles.entries()){
          const p=make(scene,g),box=new T.Box3().setFromObject(p.root),size=box.getSize(new T.Vector3());
          dimensions.push(size.y);
          const center=box.getCenter(new T.Vector3());center.y=dimensions[0]*.5;
          for(const [v,offset] of [[0,new T.Vector3(.7,.26,4)],[1,new T.Vector3(3,.46,-4)]]){
            camera.position.copy(center).add(offset);camera.lookAt(center);
            renderer.render(scene,camera);ageHashes.add(renderer.domElement.toDataURL());
            ac.drawImage(renderer.domElement,v*420,index*270);
            ac.fillStyle='#fff';ac.font='16px sans-serif';
            ac.fillText(label,v*420+10,index*270+20);
          }
          p.dispose();
        }
        if(!(dimensions[0]>dimensions[1]&&dimensions[1]>dimensions[2])||ageHashes.size!==6)throw Error('Age/sex silhouette does not vary '+spec.name);
        sheets.push({name:spec.name,coat:sheet.toDataURL('image/png'),motion:motion.toDataURL('image/png'),age:ageSheet.toDataURL('image/png')});
        rows.push({species:spec.name,distinctCoats:image.size,stableIndividualPatterns:turns.size,distinctMotionFrames:motionHash.size,steps,contacts,adultMaleHeight:dimensions[0],adultFemaleHeight:dimensions[1],juvenileHeight:dimensions[2],distinctAgeSexAngles:ageHashes.size});
      }
      if(renderer.getContext().isContextLost())throw Error('Lost WebGL context');
      renderer.dispose();return {rows,sheets};
    }""")
    assert not errors,errors
    for r in rows["sheets"]:
        name=r["name"].lower().replace(" ","-")
        for key in ("coat","motion","age"):
            (out/f"{name}-{key}.png").write_bytes(base64.b64decode(r[key].split(",",1)[1]))
    (out/"review.json").write_text(json.dumps(rows["rows"],indent=2))
    print(json.dumps(rows["rows"],indent=2))
    browser.close()
