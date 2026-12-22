"""Actual local/CI game-loader Eastern adult sex and female anatomy review."""
import base64,json,os
from pathlib import Path
from playwright.sync_api import sync_playwright
out=Path(os.getenv('PHASE7_HEN_REVIEW_DIR','phase7-eastern-hen-review'));out.mkdir(exist_ok=True)
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path=os.getenv('PHASE7_CHROME'),args=['--enable-unsafe-swiftshader','--no-sandbox'])
    page=b.new_page(viewport={'width':844,'height':390},has_touch=True,is_mobile=True,service_workers='block')
    errors=[];page.on('pageerror',lambda e:errors.append(str(e)));page.goto(os.getenv('GAME_URL','http://127.0.0.1:3000/'))
    result=page.evaluate("""async ()=>{
      const T=await import('/vendor/three.module.min.js');const {GLTFLoader}=await import('/src/buck/loaders/GLTFLoader.js');
      const {reviewEasternAdult}=await import('/dev/model-intake/phase7-eastern-turkey/hen_variant.mjs');
      const scene=new T.Scene();scene.background=new T.Color('#37403b');scene.add(new T.HemisphereLight(0xf3f6f4,0x8a8b80,2.3));
      const sun=new T.DirectionalLight(0xffecd5,2.9);sun.position.set(3,4,5);scene.add(sun);const adults={};
      for(const sex of ['Male','Female']){
        const p=reviewEasternAdult({seed:'ab'.repeat(16),dna:'aa'.repeat(46),sex,months:36,condition:1});
        if(!p||p.releaseReady)throw Error('Wrong adult sex candidate');const m=await new GLTFLoader().loadAsync('/'+p.path);let mesh;m.scene.traverse(o=>{if(o.isSkinnedMesh)mesh=o});
        const bones=Object.fromEntries(mesh.skeleton.bones.map(b=>[b.name,b]));
        if(sex==='Female'&&(bones.Beard||bones.SpurL||bones.SpurR||m.animations.some(c=>c.name==='Display')))throw Error('Female is an improperly labeled male');
        if(sex==='Male'&&(!bones.Beard||!bones.SpurL||!bones.SpurR))throw Error('Missing adult tom structures');
        if(!mesh.material.map||!mesh.material.normalMap)throw Error('Missing original female texture surface');
        m.scene.scale.set(...p.scale);mesh.frustumCulled=false;adults[sex]={p,m,mesh,bones,mixer:new T.AnimationMixer(m.scene)};
      }
      const renderer=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});renderer.outputColorSpace=T.SRGBColorSpace;
      const camera=new T.OrthographicCamera(-1,1,1,-1,.01,50);const v=new T.Vector3(),proof=[];
      const forms=[['Male comparison / folded','Male','Idle',.2,'whole'],['Female / folded','Female','Idle',.2,'whole'],['Female alert side','Female','Alert',.25,'whole'],
        ['Female peck','Female','Peck',.25,'whole'],['Female feathered neck / head','Female','Idle',.2,'head'],['Female legs / no male spurs','Female','Idle',.2,'feet']];
      const report={};
      for(const [width,height] of [[844,390],[568,320]]){
        renderer.setSize(width,height,false);const sheet=document.createElement('canvas');sheet.width=2*width;sheet.height=3*height;const ctx=sheet.getContext('2d');const images=[];
        for(const [i,[label,sex,clip,f,view]] of forms.entries()){
          for(const e of Object.values(adults))scene.remove(e.m.scene);const a=adults[sex];scene.add(a.m.scene);
          a.mixer.stopAllAction();const c=a.m.animations.find(c=>c.name===clip);a.mixer.clipAction(c).reset().play();a.mixer.setTime(c.duration*f);
          scene.updateMatrixWorld(true);a.mesh.skeleton.update();const box=new T.Box3(),pos=a.mesh.geometry.attributes.position;
          for(let j=0;j<pos.count;j+=Math.max(1,Math.floor(pos.count/1800)))box.expandByPoint(a.mesh.getVertexPosition(j,v).applyMatrix4(a.mesh.matrixWorld));
          if(i<2)report[sex]={id:a.p.id,lengthM:box.getSize(new T.Vector3()).x,heightM:box.getSize(new T.Vector3()).y,joints:a.mesh.skeleton.bones.length,path:a.p.path};
          let center=new T.Vector3(0,.46,0),span=Math.max(2.0,1.10*width/height),offset=new T.Vector3(1.6,.6,4);
          if(view==='head'){center=a.bones.Head.getWorldPosition(new T.Vector3()).add(new T.Vector3(-.045,-.045,0));span=.49;offset=new T.Vector3(2.,.5,4)}
          if(view==='feet'){center=a.bones.LegLFoot.getWorldPosition(new T.Vector3()).add(a.bones.LegRFoot.getWorldPosition(new T.Vector3())).multiplyScalar(.5);span=.45;offset=new T.Vector3(-1.8,.5,4)}
          camera.left=-span/2;camera.right=span/2;camera.top=span*height/(2*width);camera.bottom=-camera.top;camera.updateProjectionMatrix();camera.position.copy(center).add(offset);camera.lookAt(center);
          renderer.render(scene,camera);renderer.getContext().finish();if(renderer.info.render.triangles<12000||renderer.getContext().isContextLost())throw Error('Invalid actual female model render');
          const cv=document.createElement('canvas');cv.width=width;cv.height=height;const cx=cv.getContext('2d',{willReadFrequently:true});cx.drawImage(renderer.domElement,0,0);const d=cx.getImageData(0,0,width,height).data;let visible=0;
          for(let j=0;j<d.length;j+=28)if(Math.abs(d[j]-d[0])+Math.abs(d[j+1]-d[1])+Math.abs(d[j+2]-d[2])>25)visible++;
          if(visible<100)throw Error('No visible actual female depiction');images.push(cv.toDataURL());const x=i%2*width,y=Math.floor(i/2)*height;ctx.drawImage(cv,x,y);ctx.fillStyle='white';ctx.font='16px sans-serif';ctx.fillText(label,x+8,y+20);
        }
        if(new Set(images).size!==images.length)throw Error('Frozen or repeated Eastern sex depiction');
        proof.push({width,height,png:sheet.toDataURL('image/png')});
      }
      if(!(report.Female.heightM<report.Male.heightM))throw Error('Hen larger than male reference');
      renderer.dispose();return {report,proof,reviewOnly:true,releaseReady:false};
    }""")
    for r in result.pop('proof'):(out/f"eastern-sex-{r['width']}.png").write_bytes(base64.b64decode(r['png'].split(',',1)[1]))
    (out/'browser-report.json').write_text(json.dumps(result,indent=2));print(json.dumps(result,indent=2))
    if errors:raise AssertionError(errors)
    b.close()
