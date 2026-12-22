"""Actual original grouse sex/flight/display browser pose review, no live gameplay."""
import base64,json,os
from pathlib import Path
from playwright.sync_api import sync_playwright
out=Path(os.getenv('PHASE7_DUSKY_REVIEW_DIR','phase7-dusky-grouse-review'));out.mkdir(exist_ok=True)
reports=[]
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path=os.getenv('PHASE7_CHROME'),args=['--enable-unsafe-swiftshader','--no-sandbox'])
    page=b.new_page(viewport={'width':844,'height':390},has_touch=True,is_mobile=True,service_workers='block')
    errors=[];page.on('pageerror',lambda e:errors.append(str(e)));page.goto(os.getenv('GAME_URL','http://127.0.0.1:3000/'))
    for sex in ['Male','Female']:
        result=page.evaluate("""async sex=>{
          const T=await import('/vendor/three.module.min.js');const {GLTFLoader}=await import('/src/buck/loaders/GLTFLoader.js');
          const {reviewDuskyAdult}=await import('/dev/model-intake/phase7-dusky-grouse/adult_variant.mjs');
          const p=reviewDuskyAdult({seed:'ab'.repeat(16),dna:'aa'.repeat(46),sex,months:36});if(!p||p.releaseReady)throw Error('No correct original adult grouse');
          const model=await new GLTFLoader().loadAsync('/'+p.path);const scene=new T.Scene();scene.background=new T.Color('#37403b');
          scene.add(new T.HemisphereLight(0xf3f6f4,0x8a8b80,2.3));const sun=new T.DirectionalLight(0xffefd9,2.8);sun.position.set(3,4,5);scene.add(sun);scene.add(model.scene);
          let mesh;model.scene.traverse(o=>{if(o.isSkinnedMesh)mesh=o});if(!mesh||mesh.skeleton.bones.length!==(sex==='Male'?54:52)||!mesh.material.map||!mesh.material.normalMap)throw Error('Wrong original grouse');
          mesh.frustumCulled=false;model.scene.scale.set(...p.scale);const bones=Object.fromEntries(mesh.skeleton.bones.map(x=>[x.name,x]));
          const mixer=new T.AnimationMixer(model.scene),v=new T.Vector3(),pos=mesh.geometry.attributes.position,sk=mesh.geometry.attributes.skinIndex,sw=mesh.geometry.attributes.skinWeight;
          function pose(clip,f,travel=false){const c=model.animations.find(a=>a.name===clip);if(!c)throw Error('Missing '+clip);mixer.stopAllAction();mixer.clipAction(c).reset().play();mixer.setTime(c.duration*f);model.scene.position.x=travel?model.asset.extras.walkEvidence.reviewRootTravelMps*p.scale[0]*c.duration*f:0;scene.updateMatrixWorld(true);mesh.skeleton.update();}
          function bounds(){const box=new T.Box3();for(let i=0;i<pos.count;i++)box.expandByPoint(mesh.getVertexPosition(i,v).applyMatrix4(mesh.matrixWorld));return box;}
          function sacSpan(){const index=mesh.skeleton.bones.indexOf(bones.AirSacL);if(index<0)return null;const bound=new T.Box3();
            for(let i=0;i<pos.count;i++)for(let j=0;j<4;j++)if(sk.getComponent(i,j)===index&&sw.getComponent(i,j)>.99){bound.expandByPoint(mesh.getVertexPosition(i,v).applyMatrix4(mesh.matrixWorld));break;}
            return bound.getSize(new T.Vector3()).length();}
          const duty=model.asset.extras.walkEvidence.stanceDuty,contact={L:[],R:[]};
          for(let f=0;f<49;f++){const t=f/48;pose('Walk',t,true);for(const [side,offset] of [['L',0],['R',.5]]){const q=(t+offset)%1;if(q<duty){const v=bones['Leg'+side+'Foot'].getWorldPosition(new T.Vector3());contact[side].push({frame:f,phase:q,x:v.x,y:v.y,z:v.z})}}}
          const drift={};for(const side of ['L','R']){const segments=[];for(const row of contact[side]){if(!segments.length||row.frame!==segments.at(-1).at(-1).frame+1)segments.push([]);segments.at(-1).push(row)};drift[side]=Math.max(...segments.map(rows=>Math.max(...rows.map(r=>r.x))-Math.min(...rows.map(r=>r.x))));if(drift[side]>.003)throw Error('Grounded stance drift '+side+' '+drift[side])}
          pose('Idle',.2);const hide=sacSpan();pose('Glide',.2);const wingspan=bounds().getSize(new T.Vector3()).z;
          if(wingspan<.45)throw Error('Unrealistically narrow staged flight span '+wingspan);
          pose(sex==='Male'?'Display':'Alert',.2);const reveal=sacSpan();
          if(sex==='Male'&&!(reveal>hide*40)||sex==='Female'&&reveal!==null)throw Error('Invalid sex-specific display-sac reveal');
          const forms=[['Folded adult','Idle',.2,new T.Vector3(1.5,.7,4)],['Walking','Walk',.35,new T.Vector3(1.5,.7,4)],
           [sex==='Male'?'Male display':'Female alert',sex==='Male'?'Display':'Alert',.22,new T.Vector3(4,.5,2.2)],['Wing high','Fly',0,new T.Vector3(4,.7,.8)],
           ['Wing low','Fly',.5,new T.Vector3(4,.7,.8)],['Glide top','Glide',.2,new T.Vector3(.1,4,.01)]];
          const renderer=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});renderer.outputColorSpace=T.SRGBColorSpace;
          const camera=new T.OrthographicCamera(-1,1,1,-1,.01,50);const out=[];
          for(const [width,height] of [[844,390],[568,320]]){
            renderer.setSize(width,height,false);const sheet=document.createElement('canvas');sheet.width=2*width;sheet.height=3*height;const ctx=sheet.getContext('2d');const hashes=[];
            for(const [i,[label,clip,f,offset]] of forms.entries()){
              pose(clip,f);const box=bounds(),size=box.getSize(new T.Vector3()),center=box.getCenter(new T.Vector3());
              const span=Math.max(.80,size.x*1.35,size.z*1.35,size.y*width/height*1.5);
              camera.left=-span/2;camera.right=span/2;camera.top=span*height/(2*width);camera.bottom=-camera.top;camera.updateProjectionMatrix();camera.position.copy(center).add(offset);camera.lookAt(center);
              renderer.render(scene,camera);renderer.getContext().finish();
              if(renderer.info.render.triangles<15000||renderer.getContext().isContextLost())throw Error('Invalid skinned original GPU draw');
              const cv=document.createElement('canvas');cv.width=width;cv.height=height;const cx=cv.getContext('2d',{willReadFrequently:true});cx.drawImage(renderer.domElement,0,0);
              const data=cx.getImageData(0,0,width,height).data;let visible=0;for(let i=0;i<data.length;i+=28)if(Math.abs(data[i]-data[0])+Math.abs(data[i+1]-data[1])+Math.abs(data[i+2]-data[2])>25)visible++;
              if(visible<100)throw Error('No rendered pixels '+label);
              hashes.push(cv.toDataURL());const x=i%2*width,y=Math.floor(i/2)*height;ctx.drawImage(cv,x,y);ctx.fillStyle='white';ctx.font='16px sans-serif';ctx.fillText(label,x+8,y+20);
            }
            if(new Set(hashes).size!==hashes.length)throw Error('Frozen actual candidate pose');
            out.push({width,height,png:sheet.toDataURL('image/png'),triangles:renderer.info.render.triangles});
          }
          renderer.dispose();return {id:p.id,identity:p.identity,wingspan,hide,reveal,contact,drift,proof:out,reviewOnly:true};
        }""",sex)
        for r in result.pop('proof'):(out/f"{result['id']}-{r['width']}.png").write_bytes(base64.b64decode(r['png'].split(',',1)[1]))
        reports.append(result)
    if errors:raise AssertionError(errors)
    (out/'browser-report.json').write_text(json.dumps(reports,indent=2));print(json.dumps(reports,indent=2));b.close()
