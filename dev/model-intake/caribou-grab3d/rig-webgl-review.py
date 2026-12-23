from pathlib import Path
from playwright.sync_api import sync_playwright
import json,sys,hashlib,os
out=Path('dev/model-intake/caribou-grab3d')
name=sys.argv[1] if len(sys.argv)>1 else 'reindeer-body-rig-v2'
source=out/'animated'/(name+'.glb')
dest=out/('webgl-'+name);dest.mkdir(exist_ok=True)
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.environ.get('CHROME_HEADLESS','/tmp/phase7-browser-local/chrome-headless-shell-linux64/chrome-headless-shell'),args=['--enable-unsafe-swiftshader'])
 p=b.new_page(viewport={'width':844,'height':390},service_workers='block');p.goto(os.environ.get('REVIEW_URL','http://127.0.0.1:3220')+'/style.css')
 errors=[];p.on('pageerror',lambda e:errors.append(str(e)))
 clips=p.evaluate("""async(url)=>{
 const T=await import('/vendor/three.module.min.js'),{GLTFLoader}=await import('/src/buck/loaders/GLTFLoader.js');
 const a=await new GLTFLoader().loadAsync(url);document.body.innerHTML='';document.body.style.margin='0';
 const r=new T.WebGLRenderer({antialias:true});r.setSize(844,390);document.body.append(r.domElement);
 const s=new T.Scene();s.background=new T.Color(0x565e50);s.add(a.scene,new T.HemisphereLight(0xe6ecf4,0x595043,1.6));
 const l=new T.DirectionalLight(0xffedda,1.7);l.position.set(3,5,4);s.add(l); 
 const floor=new T.Mesh(new T.PlaneGeometry(200,200),new T.MeshStandardMaterial({color:0x4f5548}));floor.rotation.x=-Math.PI/2;floor.position.y=-.004;s.add(floor);
 const c=new T.PerspectiveCamera(33,844/390,.05,100),mix=new T.AnimationMixer(a.scene),acts=a.animations.map(x=>mix.clipAction(x));let prior=-1;
 const skin=[];a.scene.traverse(x=>{if(x.isSkinnedMesh)skin.push(x)});if(skin.length!==1)throw Error('invalid source mesh');
 const mesh=skin[0],attr=mesh.geometry.attributes.position;
 window.run=([i,key,view])=>{if(prior!==i){mix.stopAllAction();acts[i].reset().play();prior=i;}mix.setTime(a.animations[i].duration*key/24);a.scene.updateMatrixWorld(true);mesh.skeleton.update();
 if(view==='head'){c.position.set(1.35,1.4,1.3);c.lookAt(.49,1.08,0);}
 else if(view==='angle'){c.position.set(2.15,1.2,2.6);c.lookAt(0,.65,0);}
 else {c.position.set(.1,1.05,3.1);c.lookAt(0,.64,0);}
 r.render(s,c);r.getContext().finish();
 let min=1e9,max=-1e9;const v=new T.Vector3();for(let j=0;j<attr.count;j++){v.fromBufferAttribute(attr,j);mesh.applyBoneTransform(j,v);min=Math.min(min,v.y);max=Math.max(max,v.y)}
 return {i,key,view,min,max,tri:r.info.render.triangles,draws:r.info.render.calls,gl:r.getContext().getError()};};
 return a.animations.map(x=>({name:x.name,duration:x.duration,tracks:x.tracks.length}));
 }""",'/'+str(source))
 rows=[]
 for i,c in enumerate(clips):
  for key in range(25):
   row=p.evaluate('run',[i,key,'side']);rows.append(row)
   if key in (0,6,12,18,24):p.locator('canvas').screenshot(path=dest/(c['name']+f'-{key:02d}.jpg'),type='jpeg',quality=87)
  for view in ['angle','head']:
   rows.append(p.evaluate('run',[i,9,view]));p.locator('canvas').screenshot(path=dest/(c['name']+'-'+view+'.jpg'),type='jpeg',quality=87)
 report={'sourceSha256':hashlib.sha256(source.read_bytes()).hexdigest(),'softwareWebGL':True,'clips':clips,'actualFrames':len(rows),'frames':rows,'pageErrors':errors,'visualAcceptance':False,'actualRegionField':False}
 (dest/'report.json').write_text(json.dumps(report,indent=2));print(json.dumps({k:v for k,v in report.items() if k!='frames'}))
 b.close()
