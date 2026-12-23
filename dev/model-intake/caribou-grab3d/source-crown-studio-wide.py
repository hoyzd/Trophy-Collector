"""Private actual source crown adaptation preview; no canonical score claim.
Uses existing loft/formation and translates physical parts to exact source
seats. Reports the derived measured parts separately from untouched genes.
"""
from pathlib import Path
from playwright.sync_api import sync_playwright
import json,hashlib,os
out=Path('dev/model-intake/caribou-grab3d')
dest=out/'source-crown-studio-v2-wide';dest.mkdir(exist_ok=True)
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.environ.get('CHROME_HEADLESS','/tmp/phase7-browser-local/chrome-headless-shell-linux64/chrome-headless-shell'),args=['--enable-unsafe-swiftshader'])
 p=b.new_page(viewport={'width':844,'height':390},service_workers='block');p.goto(os.environ.get('REVIEW_URL','http://127.0.0.1:3221')+'/style.css')
 errors=[];p.on('pageerror',lambda e:errors.append(str(e)))
 rows=p.evaluate("""async()=>{
 const T=await import('/vendor/three.module.min.js'),{GLTFLoader}=await import('/src/buck/loaders/GLTFLoader.js');
 const {renderedCrown}=await import('/src/v4RenderedCrown.js'),{crown}=await import('/src/anatomy.js'),{formation,measure}=await import('/src/trophy.js'),{genetics}=await import('/src/genetics.js'),{caribouReviewScore}=await import('/src/v4CaribouReview.js'),{expansionSpeciesReview}=await import('/src/v4ExpansionSpeciesReview.js'),{candidateMammalShape}=await import('/src/v4ExpansionMammalShape.js');
 const url='/dev/model-intake/caribou-grab3d/animated/reindeer-body-rig-v3.glb';
 const bytes=await(await fetch(url)).arrayBuffer(),assetHash=[...new Uint8Array(await crypto.subtle.digest('SHA-256',bytes))].map(x=>x.toString(16).padStart(2,'0')).join('');
 if(assetHash!=='ba8299ef299cf4d49260aa6c65d2149102a66419f23aa4374b626c9dd24d31c0')throw Error('exact candidate changed');
 const a=await new GLTFLoader().parseAsync(bytes,''),review=a.parser.json.asset.extras.measuredCrownSeats;
 const spec={...expansionSpeciesReview.Caribou,caribouReviewRevision:2},renderer=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true}),scene=new T.Scene();
 renderer.setSize(844,390);scene.background=new T.Color(0x565e50);document.body.innerHTML='';document.body.style.margin='0';document.body.append(renderer.domElement);
 scene.add(new T.HemisphereLight(0xe6ecf4,0x595043,1.6));const l=new T.DirectionalLight(0xffedda,1.7);l.position.set(3,5,4);scene.add(l);
 const head=a.scene.getObjectByName('Head'),body=a.scene.getObjectByName('Coat');if(!head||!body?.isSkinnedMesh)throw Error('invalid source skeleton');
 scene.add(a.scene);
 const rootCenter=review.seats.map(x=>new T.Vector3(...x.worldBindMeters));
 const headWorld=head.getWorldPosition(new T.Vector3()),sourceLocal=rootCenter.map(x=>x.clone().sub(headWorld));
 const cam=new T.PerspectiveCamera(32,844/390,.02,100),mix=new T.AnimationMixer(a.scene);
 const refs=[['Adult male','ab'.repeat(16),'Male',96,9],['Adult female','bc'.repeat(16),'Female',72,1],['Young','cd'.repeat(16),'Female',9,7],['Same male shed','ab'.repeat(16),'Male',96,1]];
 window.review=[];
 for(const [name,id,sex,months,month] of refs){
  mix.stopAllAction();a.scene.updateMatrixWorld(true);
  const g=genetics(spec,id,0,false,{sex,months,month,generatorVersion:2}),shape=candidateMammalShape('Caribou',g);
  a.scene.scale.set(shape.unit*shape.frame,shape.unit,shape.unit*shape.chest);
  head.scale.set(...shape.head);a.scene.updateMatrixWorld(true);
  const points=sourceLocal.map(v=>head.localToWorld(v.clone()));
  const delta=points[1].clone().sub(points[0]),orient=new T.Quaternion().setFromUnitVectors(new T.Vector3(0,0,1),delta.clone().normalize()),center=points[0].clone().add(points[1]).multiplyScalar(.5);
  const orientationRel=head.getWorldQuaternion(new T.Quaternion()).invert().multiply(orient);
  const root=crown(head,spec,g),parts=formation(spec,g),offsets={},adjusted=[];
  root.matrixAutoUpdate=false;root.matrix.copy(head.matrixWorld.clone().invert().multiply(new T.Matrix4().compose(center,orient,new T.Vector3().setScalar(.01))));root.updateMatrixWorld(true);
  for(const side of [-1,1]){
   const beam=parts.find(x=>x.side===side&&x.kind==='Beam');if(!beam)continue;
   const target=points[side<0?0:1],current=new T.Vector3(...beam.path[0]).applyMatrix4(root.matrixWorld);
   const error=target.distanceTo(current);if(error>0.00012)throw Error('canonical source seat '+error);offsets[side]=new T.Vector3();
  }
  parts.forEach((part,index)=>{const shift=offsets[part.side]??new T.Vector3();root.children[index].position.add(shift);adjusted.push({...part,path:part.path.map(x=>new T.Vector3(...x).add(shift).toArray())});});
  const stamped=renderedCrown(root,spec,g);if(!stamped||JSON.stringify(stamped.parts.map(p=>p.path))!==JSON.stringify(parts.map(p=>p.path)))throw Error('canonical crown evidence mismatch');const rest=root.matrix.clone(),actual=adjusted.length?measure(adjusted):null;if(actual&&JSON.stringify(actual)!==JSON.stringify(g.metrics))throw Error('canonical metrics mismatch');
  const results=[];const idle=mix.clipAction(a.animations.find(x=>x.name==='Idle'));idle.reset().play();
  for(let i=0;i<25;i++){
   mix.setTime(i/24*idle.getClip().duration);a.scene.updateMatrixWorld(true);
   // Compensated physical orientation relative to the animated skull,
   // independently pinned to the actual triangle barycentric positions.
   const pos=body.geometry.attributes.position,ix=body.geometry.index;
   const hit=review.seats.map(s=>{const v=new T.Vector3();for(let k=0;k<3;k++){const q=new T.Vector3();body.getVertexPosition(ix.getX(s.face*3+k),q);q.applyMatrix4(body.matrixWorld);v.addScaledVector(q,s.weights[k]);}return v;});
   const q=head.getWorldQuaternion(new T.Quaternion()).multiply(orientationRel),c=hit[0].clone().add(hit[1]).multiplyScalar(.5);
   root.matrix.copy(head.matrixWorld.clone().invert().multiply(new T.Matrix4().compose(c,q,new T.Vector3().setScalar(.01))));root.updateMatrixWorld(true);
   const errs=adjusted.filter(x=>x.kind==='Beam').map(x=>new T.Vector3(...x.path[0]).applyMatrix4(root.matrixWorld).distanceTo(hit[x.side<0?0:1]));
   results.push({frame:i,rootErrorsM:errs});
   if([0,12,24].includes(i)){cam.position.set(.2,1.1,4.3);cam.lookAt(0,.9,0);renderer.render(scene,cam);renderer.getContext().finish();window.review.push({name,frame:i,image:renderer.domElement.toDataURL('image/jpeg',.9)});}
  }
  for(const [view,pos] of [['angle',[2.8,1.55,3.6]],['side',[.1,1.55,4.7]],['front',[4.6,1.55,.15]]]){cam.position.set(...pos);cam.lookAt(.18,1.1,0);renderer.render(scene,cam);renderer.getContext().finish();window.review.push({name,frame:view,image:renderer.domElement.toDataURL('image/jpeg',.9)});}
  root.removeFromParent();for(const m of root.children){m.geometry?.dispose();m.material?.dispose();}
  window.review.push({name,identity:id,sex,months,month,stage:g.stage,originalScore:g.score,originalMetrics:g.metrics??null,derivedMetrics:actual,derivedScore:actual?caribouReviewScore(actual,sex):null,assetHash,sourceReviewOnly:true,results});
 }
 return window.review;
 }""")
 import base64
 evidence=[]
 for row in rows:
  if 'image' in row:
   file=row['name'].replace(' ','-').lower()+'-'+str(row['frame'])+'.jpg';(dest/file).write_bytes(base64.b64decode(row.pop('image').split(',',1)[1]));row['file']=file
  evidence.append(row)
 (dest/'report.json').write_text(json.dumps({'rows':evidence,'pageErrors':errors,'canonicalArchiveClaim':False,'canonicalPathAndMeasurementMatch':True},indent=2))
 print([(r.get('name'),r.get('derivedScore'),max((max(q['rootErrorsM'],default=0) for q in r.get('results',[])),default=0)) for r in rows if 'results' in r],errors)
 b.close()
