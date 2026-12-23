"""Private actual studio review of source-based Ovibos form/age/sex.
Every sampled frame rendered by actual software WebGL; no world launch.
"""
from pathlib import Path
from playwright.sync_api import sync_playwright
import json,os,base64
out=Path('dev/model-intake/muskox-review/phenotype-studio-v3');out.mkdir(exist_ok=True)
with sync_playwright() as pw:
 browser=pw.chromium.launch(executable_path=os.getenv('CHROMIUM_BIN','/tmp/phase7-browser-local/chrome-headless-shell-linux64/chrome-headless-shell'),args=['--enable-unsafe-swiftshader','--no-sandbox'])
 page=browser.new_page(viewport={'width':844,'height':390},service_workers='block');errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
 page.goto(os.getenv('GAME_URL','http://127.0.0.1:3226/style.css'))
 rows=page.evaluate("""async()=>{
 const T=await import('/vendor/three.module.min.js'),{GLTFLoader}=await import('/src/buck/loaders/GLTFLoader.js');
 const {genetics,validGenes}=await import('/src/genetics.js'),{expansionSpeciesReview}=await import('/src/v4ExpansionSpeciesReview.js'),{expansionCandidateModel}=await import('/src/v4ExpansionCandidateRig.js'),{formation,measure}=await import('/src/trophy.js'),{renderedCrown}=await import('/src/v4RenderedCrown.js'),{makeEdgeProbe}=await import('/test/phase7-rig-review.js');
 const url='/dev/model-intake/muskox-review/muskox-body-rig-v3.glb',bytes=await(await fetch(url)).arrayBuffer(),sha=[...new Uint8Array(await crypto.subtle.digest('SHA-256',bytes))].map(n=>n.toString(16).padStart(2,'0')).join('');
 if(sha!=='ef0fa726adc8e45b1b9890045063f76899173a36f97cbfd24ae324919dc0025e')throw Error('Wrong source model');
 const asset=await new GLTFLoader().parseAsync(bytes,''),renderer=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});renderer.setSize(844,390);document.body.innerHTML='';document.body.style.margin='0';document.body.append(renderer.domElement);
 const scene=new T.Scene();scene.background=new T.Color(0x575e53);scene.add(new T.HemisphereLight(0xe6ecf4,0x5b5149,1.7));const sun=new T.DirectionalLight(0xffedda,1.8);sun.position.set(3,5,4);scene.add(sun);
 const floor=new T.Mesh(new T.PlaneGeometry(50,50),new T.MeshStandardMaterial({color:0x4c5047}));floor.rotation.x=-Math.PI/2;floor.position.y=-.01;scene.add(floor);
 const camera=new T.PerspectiveCamera(35,844/390,.02,100),spec=expansionSpeciesReview['Musk ox'],output=[];
 for(const [label,id,sex,months] of [['Bull','ab'.repeat(16),'Male',96],['Cow','bc'.repeat(16),'Female',72],['Young male','cd'.repeat(16),'Male',9],['Calf','de'.repeat(16),'Female',2]]){
  const g=genetics(spec,id,0,false,{sex,months,month:7,generatorVersion:2});if(!validGenes(g))throw Error('invalid phenotype');
  const a=expansionCandidateModel(asset,scene,spec.name,g);if(!a.reviewOnly||a.bodyVersion||!a.crownRoot)throw Error('invalid candidate adapter');
  const parts=formation(spec,g),proof=renderedCrown(a.crownRoot,spec,g);if(!proof||JSON.stringify(proof.parts.map(p=>p.path))!==JSON.stringify(parts.map(p=>p.path)))throw Error('invalid render proof');
  const lengths=parts.map(p=>p.path.slice(1).reduce((s,v,i)=>s+new T.Vector3(...v).applyMatrix4(a.crownRoot.matrixWorld).distanceTo(new T.Vector3(...p.path[i]).applyMatrix4(a.crownRoot.matrixWorld))*100,0));
  if(parts.length&&Math.abs(Math.max(...lengths)-g.length)>.051)throw Error('invalid physical crown length');
  Object.assign(a,{velocity:0,mode:'idle',phase:0,hurt:0,impacts:[]});a.fieldPose(a,.15,null,0,()=>0);
  const mesh=a.meshes[0],probe=makeEdgeProbe(mesh,{forwardAxis:'x',diagnostics:true}),poses=[],images=[];
  const render=(view,frame=null)=>{
   if(view==='front'){camera.position.set(3.9,1.1,.05);camera.lookAt(0,.75,0);}
   else if(view==='head'){camera.position.set(1.7,1.27,1.5);camera.lookAt(.75,.94,0);}
   else if(view==='angle'){camera.position.set(2.65,1.2,3.1);camera.lookAt(0,.72,0);}
   else {camera.position.set(.1,1.1,3.5);camera.lookAt(0,.72,0);}
   renderer.render(scene,camera);renderer.getContext().finish();if(renderer.getContext().getError())throw Error('WebGL error');
   if(frame!==null)images.push({view,frame,image:renderer.domElement.toDataURL('image/jpeg',.91)});
  };
  for(const view of ['side','angle','front','head'])render(view,'bind');
  for(const [stage,velocity,mode] of [['Walk',.8,'walk'],['Run',2.6,'walk'],['Alert',0,'alert']]){
   for(let i=0;i<24;i++){Object.assign(a,{velocity,mode});a.fieldPose(a,.05,null,i*.05,()=>0);const d=probe();render('side',i%6===0?stage+'-'+i:null);poses.push({stage,i,rootErrorsM:a.crownSeatProof(),...d});}
  }
  output.push({label,id,sex,months,kg:g.kg,unit:g.unit,score:g.score,stage:g.stage,coat:g.coat,lengths,actualHornMeshes:a.crownRoot.children.length,morphs:mesh.morphTargetInfluences,poses,images,reviewOnly:true,actualField:false});a.dispose();
 }
 renderer.dispose();return output;
 }""")
 for r in rows:
  for j,im in enumerate(r['images']):
   file=r['label'].lower().replace(' ','-')+f'-{j:02d}.jpg';(out/file).write_bytes(base64.b64decode(im.pop('image').split(',',1)[1]));im['file']=file
  r['violations']=sum(p['requiresRepair'] for p in r['poses']);r['worst']=max(max(p['zoneStretchP99'].values())for p in r['poses'])
 (out/'report.json').write_text(json.dumps({'rows':rows,'pageErrors':errors},indent=2)+'\n');print([(r['label'],r['kg'],r['violations'],r['worst'],r['lengths'])for r in rows],errors)
 browser.close()
