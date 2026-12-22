"""Exact staged horned wildlife rendering: shared rig, real Colorado terrain,
actual measured paths, 2 mobile widths and continuous age/sex inherited review
phenotypes; optional explicit legacy model-review fixtures. Not production genetics
registration or campaign readiness. No public launch, weapon or live save claim.
"""
import base64,json,os
from pathlib import Path
from playwright.sync_api import sync_playwright
out=Path(os.environ.get('BIGHORN_REVIEW_DIR','candidate-output/bighorn-review-v2/browser'));out.mkdir(parents=True,exist_ok=True)
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=os.environ['CHROMIUM_BIN'],args=['--enable-unsafe-swiftshader','--no-sandbox'])
    page=browser.new_page(viewport={'width':844,'height':390},has_touch=True,is_mobile=True,device_scale_factor=1,service_workers='block')
    errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
    page.goto(os.environ.get('GAME_URL','http://127.0.0.1:3197/'))
    rows=page.evaluate('''async({modelPath,viewports,genetic,reviewSpecies,reviewSite})=>{
      const T=await import('/vendor/three.module.min.js'),{GLTFLoader}=await import('/src/buck/loaders/GLTFLoader.js');
      const {expansionCandidateModel}=await import('/src/v4ExpansionCandidateRig.js'),{expansionPermanentPair}=await import('/src/v4ExpansionPermanentGeometry.js');
      const {skin}=await import('/src/bone.js'),{measure,formation}=await import('/src/trophy.js');
      const {genetics,validGenes}=await import('/src/genetics.js'),{expansionSpeciesReview}=await import('/src/v4ExpansionSpeciesReview.js');
      const {bighornReviewAxes}=await import('/src/v4BighornReviewHorn.js'),{capturePhenotype}=await import('/src/v4Phenotype.js');
      const {mountainGoatReviewAxes}=await import('/src/v4MountainGoatReviewHorn.js');
      const {stampRenderedCrown,renderedCrown}=await import('/src/v4RenderedCrown.js');
      const {makeEdgeProbe}=await import('/test/phase7-rig-review.js'),{world}=await import('/src/world.js');
      const {regionSlot}=await import('/src/v4RegionSlots.js'),{loadExpansionScenery}=await import('/src/assets.js');
      const {visitorWeather}=await import('/src/v4Habitat.js'),{navigationSegmentClear}=await import('/src/v4Navigation.js');
      const p=modelPath;
      const meta=await (await fetch(p+'.json')).json(),bytes=await (await fetch(p+'.glb')).arrayBuffer();
      const sha=[...new Uint8Array(await crypto.subtle.digest('SHA-256',bytes))].map(b=>b.toString(16).padStart(2,'0')).join('');
      if(sha!==meta.sha256||!meta.reviewOnly)throw Error('Exact unregistered source required');
      const asset=await new GLTFLoader().parseAsync(bytes,'/candidate-output/bighorn-review-v2/');
      const roots=asset.parser.json.asset.extras.reviewRootsHeadCm;
      const renderer=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true}),out=[];
      const scenery=await loadExpansionScenery(),name=reviewSpecies,region=regionSlot('colorado');
      const fixtureSpec=expansionSpeciesReview[name];
      const explicit=[['Adult male',{unit:1,frame:1.02,chest:1.04,seed:'ab'.repeat(16),sex:'Male',maturity:1,coat:'Natural',shade:2},75],['Adult female',{unit:.79,frame:.96,chest:.89,seed:'bc'.repeat(16),sex:'Female',maturity:1,coat:'Natural',shade:2},20],['Juvenile',{unit:.52,frame:.89,chest:.90,seed:'cd'.repeat(16),sex:'Female',maturity:.2,coat:'Natural',shade:2},8]];
      for(const [width,height] of viewports){
       renderer.setSize(width,height,false);
       const scene=new T.Scene(),terrain=world(scene,region,0,false,scenery,true,{id:'colorado',site:reviewSite});
       terrain.setWeather(visitorWeather(region,'colorado/'+reviewSite,330,6));terrain(.2);
       const space={bounds:{minX:-terrain.habitat.half,maxX:terrain.habitat.half,minZ:-terrain.habitat.far,maxZ:-2},obstacles:terrain.obstacles,water:terrain.water};
       const eye=new T.Vector3(0,terrain.height(0,0)+1.46,0),ray=new T.Raycaster();
       let q;
       for(let z=-22;z>=-53&&!q;z-=2)for(const x of [0,-2,2,-4,4,-6,6,-10,10]){
        const candidate={x,z},focus=new T.Vector3(x,terrain.height(x,z)+.7,z),v=focus.clone().sub(eye);
        ray.set(eye,v.clone().normalize());
        if(navigationSegmentClear(candidate,candidate,space,1)&&!terrain.blocked(ray,v.length()-0.15)){q=candidate;break;}
       }
       if(!q)throw Error('No real visible dry Colorado review position');
       const fixtures=genetic?[['Adult male','Male',96,'ab'.repeat(16)],['Adult female','Female',60,'bc'.repeat(16)],['Juvenile','Male',6,'cd'.repeat(16)]].map(([label,sex,months,seed])=>{const g=genetics(fixtureSpec,seed,0,false,{months,sex,month:5,generatorVersion:2});if(!validGenes(g))throw Error('Invalid Bighorn candidate inherited phenotype');return [label,g,g.length];}):explicit;
       const camera=new T.PerspectiveCamera(43,width/height,.025,180);camera.position.copy(eye);
       for(const [label,genes,length] of fixtures){
        const a=expansionCandidateModel(asset,scene,name,genes);
        if(!a.reviewOnly||a.bodyVersion!==undefined)throw Error('Candidate registered');
        const parts=genetic?formation(fixtureSpec,genes):expansionPermanentPair(name,{development:length,symmetry:.95,girth:1,curve:1,width:1},{'-1':roots[0],'1':roots[1]});
        const horns=new T.Group(),axes=genetic?(name==='Mountain goat'?mountainGoatReviewAxes(genes):bighornReviewAxes(genes)):[1,1,1];horns.scale.set(...axes.map(v=>.01/v));a.head.add(horns);
        for(const part of parts)horns.add(new T.Mesh(skin([part],false,false,false),new T.MeshStandardMaterial({color:name==='Mountain goat'?0x322d29:0xe4cfa8,roughness:name==='Mountain goat'?.48:.83,vertexColors:true})));
        if(genetic&&!stampRenderedCrown(horns,fixtureSpec,genes,parts,{source:'fused-sync'}))throw Error('Rendered crown evidence stamp rejected');
        const proof=genetic?renderedCrown(horns,fixtureSpec,genes):null;
        const captured=genetic?capturePhenotype(fixtureSpec,genes,{bodyVersion:meta.candidateRevision??'bighorn-review-2',parts:proof?.parts}):null;
        if(genetic&&(!captured||JSON.stringify(captured.metrics)!==JSON.stringify(genes.metrics)))throw Error('Shared measured phenotype mismatch');
        let steps=0,t=0;
        a.root.position.set(q.x,0,q.z);a.root.rotation.y=0;Object.assign(a,{velocity:0,mode:'idle',phase:0,hurt:0,impacts:[]});
        a.fieldPose(a,.12,{step(){steps++;}},0,terrain.height);
        const frames=[],metrics=[],probe=makeEdgeProbe(a.meshes[0]);
        scene.updateMatrixWorld(true);
        const renderedLengths=parts.map(p=>{const pts=p.path.map(v=>horns.localToWorld(new T.Vector3(...v)));return 100*pts.slice(1).reduce((sum,v,i)=>sum+v.distanceTo(pts[i]),0);});
        if(genetic&&Math.abs(Math.max(...renderedLengths)-genes.length)>Math.max(.5,genes.length*.02))throw Error('Rendered physical path diverged from measured length '+label+' '+renderedLengths+' '+genes.length);
        function render(fov,angle){
          a.root.rotation.y=angle;
          const target=new T.Box3().setFromObject(a.root,true).getCenter(new T.Vector3());
          camera.fov=fov;camera.updateProjectionMatrix();camera.lookAt(target);
          renderer.render(scene,camera);renderer.getContext().finish();
          if(renderer.getContext().isContextLost()||renderer.info.render.triangles<1000)throw Error('No actual Colorado render');
          return {fov,angle,triangles:renderer.info.render.triangles,image:renderer.domElement.toDataURL('image/jpeg',.94)};
        }
        for(const fov of [43,5.5,3.66])for(const angle of [0,.85])frames.push({stage:'Field',...render(fov,angle)});
        for(const [label,speed,mode] of [['Walk',1.1,'walk'],['Run',3.1,'flee'],['Alert',0,'alert']]){
         for(let i=0;i<30;i++){
          Object.assign(a,{velocity:speed,mode});t+=.05;
          a.fieldPose(a,.05,{step(){steps++;}},t,terrain.height);
          const v=probe();metrics.push({stage:label,frame:i,...v});
          if([0,7,14,21,29].includes(i))frames.push({stage:label,frame:i,...render(3.66,0)});
         }
        }
        // Unobscured near visual QA in distinct portrait-type view; actual model
        // stays on real terrain, candidate only. This camera is not a hunt route.
        const focus=a.head.getWorldPosition(new T.Vector3()).add(new T.Vector3(0,.04,0));
        for(const angle of [.3,1.4,2.6]){
          camera.position.copy(focus).add(new T.Vector3(Math.cos(angle)*1.2,.15,Math.sin(angle)*1.2));
          camera.fov=29;camera.updateProjectionMatrix();camera.lookAt(focus);renderer.render(scene,camera);renderer.getContext().finish();
          frames.push({stage:'Close',angle,image:renderer.domElement.toDataURL('image/jpeg',.94)});
        }
        out.push({fixture:label,width,height,sha,reviewOnly:true,registered:false,site:reviewSite,actualTerrain:true,position:q,reviewHornCm:length,geneticReview:genetic,beardMorph:a.meshes[0].morphTargetDictionary?.shortBeard===undefined?null:a.meshes[0].morphTargetInfluences[a.meshes[0].morphTargetDictionary.shortBeard],renderedLengths,identity:genetic?genes.seed:null,age:genetic?genes.age:null,sex:genes.sex,pathMetrics:measure(parts),annuli:genetic?parts[0].annuli:[],turns:genetic?parts[0].turns:null,steps,metrics,frames});
        horns.removeFromParent();for(const mesh of horns.children){mesh.geometry.dispose();mesh.material.dispose();}a.dispose();camera.position.copy(eye);
       }
      }
      renderer.dispose();return out;
    }''',{'modelPath':os.environ.get('BIGHORN_CANDIDATE_PATH','/dev/model-intake/bighorn-review/bighorn-review-3'),'viewports':[[844,390],[568,320]],'genetic':os.environ.get('BIGHORN_GENETIC_REVIEW','1')=='1','reviewSpecies':os.environ.get('REVIEW_SPECIES','Bighorn sheep'),'reviewSite':int(os.environ.get('REVIEW_SITE','1'))})
    browser.close()
assert len(rows)==6 and not errors,errors
for row in rows:
    slug=row['fixture'].lower().replace(' ','-')+'-'+str(row['width'])
    for i,frame in enumerate(row['frames']):
        filename=f'{slug}-{i:02d}.jpg';(out/filename).write_bytes(base64.b64decode(frame.pop('image').split(',',1)[1]));frame['file']=filename
    assert len(row['metrics'])==90 and row['steps']>0
    row['violations']=sum(f['requiresRepair'] for f in row['metrics'])
    row['worstZone']=max(max(f['zoneStretchP99'].values()) for f in row['metrics'])
(out/'report.json').write_text(json.dumps(rows,indent=2)+'\n')
print(json.dumps([{k:r[k] for k in ['fixture','width','violations','worstZone','pathMetrics']} for r in rows],indent=2))
