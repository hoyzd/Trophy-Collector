"""Original staged models: actual inherited sex/age dimensions, measured
annual sheaths and close fur detail from one canonical identity source.
No live registration, mission or acceptance."""
import base64,json,os
from pathlib import Path
from playwright.sync_api import sync_playwright
out=Path(os.getenv("PHASE7_ORIGINAL_PHENOTYPE_DIR","candidate-output/original-phenotypes"));out.mkdir(parents=True,exist_ok=True)
with sync_playwright() as pw:
 browser=pw.chromium.launch(executable_path=os.getenv("CHROMIUM_BIN"),args=["--enable-unsafe-swiftshader"])
 page=browser.new_page(viewport={"width":844,"height":390},service_workers="block")
 errors=[];page.on("pageerror",lambda e:errors.append(str(e)));page.on("console",lambda m:errors.append(m.text) if m.type=="error" and ("Shader" in m.text or "WebGL" in m.text) else None)
 page.goto(os.getenv("GAME_URL","http://127.0.0.1:3092/"))
 rows=page.evaluate("""async()=>{
 const T=await import('/vendor/three.module.min.js'),{GLTFLoader}=await import('/src/buck/loaders/GLTFLoader.js'),{authoredWildlife}=await import('/src/authoredWildlife.js');
 const {expansionSpeciesReview}=await import('/src/v4ExpansionSpeciesReview.js'),{genetics,validGenes}=await import('/src/genetics.js'),{formation,measure}=await import('/src/trophy.js'),{skin}=await import('/src/bone.js'),{makeEdgeProbe}=await import('/test/phase7-rig-review.js'),{wildlifeRevision}=await import('/src/v4WildlifeFoundation.js');
 const outputs=[],renderer=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});
 for(const name of ['Pronghorn','Marmot']){
  const spec=expansionSpeciesReview[name],key=name.toLowerCase(),asset=await new GLTFLoader().loadAsync('/candidate-output/'+key+'-review/'+key+'-original.glb');
  const detail=await new T.TextureLoader().loadAsync('/dev/model-intake/authored-textures/'+key+'-fur.webp');detail.wrapS=detail.wrapT=T.RepeatWrapping;
  const sheet=document.createElement('canvas');sheet.width=1080;sheet.height=780;const ctx=sheet.getContext('2d'),records=[];
  for(const [i,[sex,months]] of [['Male',72],['Female',72],['Male',name==='Pronghorn'?8:3]].entries()){
   const g=genetics(spec,'0123456789abcdef0123456789abcdef',1,false,{sex,months,month:8,year:3,generatorVersion:wildlifeRevision});if(!validGenes(g))throw Error('Invalid phenotype '+name);
   const scene=new T.Scene();scene.background=new T.Color('#39463c');scene.add(new T.HemisphereLight(0xfff1da,0x798a74,2.4));const sun=new T.DirectionalLight(0xffedce,2.3);sun.position.set(3,4,5);scene.add(sun);
   const a=authoredWildlife(asset,scene,spec,false,{...g,reviewOnly:true,reviewFurTexture:detail});if(!a.reviewOnly||a.crownRoot)throw Error('Unapproved registration '+name);
   const parts=formation(spec,g);let hornRoot=null;
   if(parts.length){
    if(JSON.stringify(measure(parts))!==JSON.stringify(g.metrics))throw Error('Measured source geometry mismatch');
    a.root.updateMatrixWorld(true);const anchor=a.root.worldToLocal(a.head.getWorldPosition(new T.Vector3()));hornRoot=new T.Group();a.head.add(hornRoot);
    hornRoot.matrix.copy(a.head.matrixWorld.clone().invert().multiply(a.root.matrixWorld).multiply(new T.Matrix4().compose(anchor,new T.Quaternion(),new T.Vector3().setScalar(.01/g.unit))));hornRoot.matrixAutoUpdate=false;
    for(const side of [-1,1]){const p=parts.filter(v=>v.side===side);if(p.length)hornRoot.add(new T.Mesh(skin(p,false,false,false),new T.MeshStandardMaterial({color:0x322d24,roughness:.79})));}
   }
   const mesh=a.meshes[0],probe=makeEdgeProbe(mesh),bounds=new T.Box3(),point=new T.Vector3();
   Object.assign(a,{velocity:0,mode:'alert',phase:0,hurt:0});for(let k=0;k<12;k++)a.fieldPose(a,.05,null,k*.05,()=>0);
   mesh.skeleton.update();for(let k=0;k<mesh.geometry.attributes.position.count;k++)bounds.expandByPoint(mesh.getVertexPosition(k,point).applyMatrix4(mesh.matrixWorld));
   const dims=bounds.getSize(new T.Vector3()).toArray(),center=bounds.getCenter(new T.Vector3());
   const bodyCam=new T.OrthographicCamera(name==='Pronghorn'?-1.35:-.57,name==='Pronghorn'?1.35:.57,name==='Pronghorn'?.90:.37,name==='Pronghorn'?-.90:-.37,.02,20);
   bodyCam.position.set(.75,name==='Pronghorn'?1.05:.32,3);bodyCam.lookAt(.0,name==='Pronghorn'?.76:.19,0);
   renderer.setSize(360,320,false);renderer.render(scene,bodyCam);renderer.getContext().finish();ctx.drawImage(renderer.domElement,i*360,20);ctx.fillStyle='#fff';ctx.font='15px sans-serif';ctx.fillText(sex+' '+months+' months, '+g.kg+' kg',i*360+8,17);
   const headPos=a.head.getWorldPosition(new T.Vector3()),close=new T.OrthographicCamera(name==='Pronghorn'?-.38:-.16,name==='Pronghorn'?.38:.16,name==='Pronghorn'?.30:.13,name==='Pronghorn'?-.30:-.13,.01,20);
   close.position.copy(headPos).add(new T.Vector3(.28,.08,2));close.lookAt(headPos.clone().add(new T.Vector3(.06,0,0)));renderer.setSize(360,400,false);renderer.render(scene,close);renderer.getContext().finish();ctx.drawImage(renderer.domElement,i*360,360);
   const frames=[];for(let f=0;f<60;f++){Object.assign(a,{velocity:f<30?(name==='Pronghorn'?1:.4):(name==='Pronghorn'?3.5:1.1),mode:f<30?'walk':'flee'});a.fieldPose(a,.045,null,1+f*.045,()=>0);const v=probe();delete v.diagnostics;frames.push(v);}
   records.push({sex,months,seed:g.seed,kg:g.kg,age:g.age,maturity:g.maturity,unit:g.unit,measured:g.metrics??null,stage:g.stage??null,dimensions:dims,frames});
   if(hornRoot)for(const h of hornRoot.children){h.geometry.dispose();h.material.dispose();}a.dispose();
  }
  detail.dispose();outputs.push({species:name,records,img:sheet.toDataURL('image/jpeg',.93),reviewOnly:true,liveRegistration:false});
 }
 renderer.dispose();return outputs;
 }""")
 assert not errors,errors
 for row in rows:
  encoded=row.pop("img");(out/f"{row['species'].lower()}-phenotypes.jpg").write_bytes(base64.b64decode(encoded.split(",",1)[1]));(out/f"{row['species'].lower()}-phenotypes.json").write_text(json.dumps(row,indent=2))
 browser.close()
