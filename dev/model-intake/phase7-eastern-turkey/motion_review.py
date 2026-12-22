"""Actual 49-frame local/CI Eastern gait and continuous fan review.
Neutral-lit review ground, perspective field-size proxy; not real Ohio site.
"""
import base64,json,os
from pathlib import Path
from playwright.sync_api import sync_playwright
out=Path(os.getenv('PHASE7_EASTERN_MOTION_DIR','phase7-eastern-motion-review'));out.mkdir(exist_ok=True)
reports=[]
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path=os.getenv('PHASE7_CHROME'),args=['--enable-unsafe-swiftshader','--no-sandbox'])
    page=b.new_page(viewport={'width':844,'height':390},has_touch=True,is_mobile=True,service_workers='block')
    errors=[];page.on('pageerror',lambda e:errors.append(str(e)));page.goto(os.getenv('GAME_URL','http://127.0.0.1:3000/'))
    for sex in ['Male','Female']:
        result=page.evaluate("""async sex=>{
          const T=await import('/vendor/three.module.min.js');const {GLTFLoader}=await import('/src/buck/loaders/GLTFLoader.js');
          const {reviewEasternAdult}=await import('/dev/model-intake/phase7-eastern-turkey/hen_variant.mjs');
          const p=reviewEasternAdult({seed:'ab'.repeat(16),dna:'aa'.repeat(46),sex,months:36,condition:1});if(!p||p.releaseReady)throw Error('Invalid candidate identity');
          const m=await new GLTFLoader().loadAsync('/'+p.path),scene=new T.Scene();scene.background=new T.Color('#465146');
          scene.add(new T.HemisphereLight(0xf3f5ec,0x827b60,2.1));const sun=new T.DirectionalLight(0xffefca,2.7);sun.position.set(3,4,5);scene.add(sun);
          const floor=new T.Mesh(new T.PlaneGeometry(60,60),new T.MeshStandardMaterial({color:0x605446,roughness:.98}));floor.rotation.x=-Math.PI/2;floor.position.y=-.004;scene.add(floor);scene.add(m.scene);
          let mesh;m.scene.traverse(o=>{if(o.isSkinnedMesh)mesh=o});mesh.frustumCulled=false;
          const bones=Object.fromEntries(mesh.skeleton.bones.map(x=>[x.name,x]));m.scene.scale.set(...p.scale);
          const mixer=new T.AnimationMixer(m.scene),v=new T.Vector3(),attrs=mesh.geometry.attributes;
          const clip=m.animations.find(c=>c.name==='Walk'),meta=m.asset.extras.walkEvidence,run=m.animations.find(c=>c.name==='Run'),runMeta=m.asset.extras.runEvidence;
          if(!meta||meta.periodS!==clip.duration&&Math.abs(meta.periodS-clip.duration)>.002)throw Error('Missing actual walk timing evidence');
          function pose(c,t,travel=false){
            mixer.stopAllAction();mixer.clipAction(c).reset().play();mixer.setTime(t);
            m.scene.position.x=travel?(c.name==='Run'?runMeta:meta).reviewRootTravelMps*p.scale[0]*t:0;
            if(p.boneScale)for(const [k,s] of Object.entries(p.boneScale))bones[k].scale.set(...s);
            scene.updateMatrixWorld(true);mesh.skeleton.update();
          }
          function bounds(inds){
            const box=new T.Box3();const pos=attrs.position;
            if(inds)for(const i of inds)box.expandByPoint(mesh.getVertexPosition(i,v).applyMatrix4(mesh.matrixWorld));
            else for(let i=0;i<pos.count;i++)box.expandByPoint(mesh.getVertexPosition(i,v).applyMatrix4(mesh.matrixWorld));
            return box;
          }
          const foot={};for(const side of ['L','R']){
            const ids=['Leg'+side+'Foot','Leg'+side+'Hock'].map(k=>mesh.skeleton.bones.indexOf(bones[k]));foot[side]=[];
            for(let i=0;i<attrs.position.count;i++){for(let j=0;j<4;j++)if(ids.includes(attrs.skinIndex.getComponent(i,j))&&attrs.skinWeight.getComponent(i,j)>.90){foot[side].push(i);break;}}
            if(foot[side].length<30)throw Error('Missing actual foot vertices');
          }
          const stance={L:{},R:{}},frameMetrics=[],sampleCount=49;
          for(let i=0;i<sampleCount;i++){
            const phase=i/(sampleCount-1),t=phase*clip.duration;pose(clip,t,true);const row={phase,rootX:m.scene.position.x};
            for(const [side,offset] of [['L',0],['R',.5]]){
              const box=bounds(foot[side]),anchor=bones['Leg'+side+'Foot'].getWorldPosition(new T.Vector3());
              row[side]={x:anchor.x,minY:box.min.y,maxY:box.max.y};
              const q=phase+offset,part=Math.floor(q);
              if(q-part<meta.stanceDuty){(stance[side][part]??=[]).push(anchor.x);}
            }
            frameMetrics.push(row);
          }
          const drift={};for(const side of ['L','R'])drift[side]=Math.max(...Object.values(stance[side]).map(a=>Math.max(...a)-Math.min(...a)));
          const minFoot=Math.min(...frameMetrics.flatMap(r=>[r.L.minY,r.R.minY]));
          // Measured actual foot anchor drift per contiguous stance interval,
          // not theoretical exact contact; report failure rather than hide it.
          if(Math.max(drift.L,drift.R)>.020||minFoot<-.020)throw Error('Actual ground gait contact failed '+sex+' drift='+JSON.stringify(drift)+' min='+minFoot);
          const runFrameMetrics=[],runStance={L:{},R:{}};
          if(!run||!runMeta)throw Error('No actual moderately faster Run clip');
          for(let i=0;i<sampleCount;i++){
            const phase=i/(sampleCount-1),t=phase*run.duration;pose(run,t,true);const row={phase,rootX:m.scene.position.x};
            for(const [side,offset] of [['L',0],['R',.5]]){
              const box=bounds(foot[side]),anchor=bones['Leg'+side+'Foot'].getWorldPosition(new T.Vector3());row[side]={x:anchor.x,minY:box.min.y,maxY:box.max.y};
              const q=phase+offset,part=Math.floor(q);if(q-part<runMeta.stanceDuty)(runStance[side][part]??=[]).push(anchor.x);
            }
            runFrameMetrics.push(row);
          }
          const runDrift={};for(const side of ['L','R'])runDrift[side]=Math.max(...Object.values(runStance[side]).map(a=>Math.max(...a)-Math.min(...a)));
          const runMinFoot=Math.min(...runFrameMetrics.flatMap(r=>[r.L.minY,r.R.minY]));
          if(Math.max(runDrift.L,runDrift.R)>.025||runMinFoot<-.025)throw Error('Actual faster gait contact failed '+sex+' drift='+JSON.stringify(runDrift)+' min='+runMinFoot);
          const transition=m.animations.find(c=>c.name==='FanTransition'),fanFrames=[];
          if(sex==='Male'){
            if(!transition)throw Error('Missing continuous display transition');
            const ids=mesh.skeleton.bones.map((b,i)=>b.name.startsWith('Rectrix')?i:-1).filter(i=>i>=0),inds=[];
            for(let i=0;i<attrs.position.count;i++)for(let j=0;j<4;j++)if(ids.includes(attrs.skinIndex.getComponent(i,j))&&attrs.skinWeight.getComponent(i,j)>.99){inds.push(i);break;}
            for(let i=0;i<sampleCount;i++){pose(transition,transition.duration*i/(sampleCount-1));fanFrames.push(bounds(inds).getSize(new T.Vector3()).z);}
            if(!(fanFrames[24]>fanFrames[0]*1.8&&Math.abs(fanFrames[0]-fanFrames[48])<.005))throw Error('Actual folded/display width transition failed');
          }
          const renderer=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});renderer.outputColorSpace=T.SRGBColorSpace;renderer.setPixelRatio(1);
          const output=[];
          for(const [width,height] of [[844,390],[568,320]]){
            renderer.setSize(width,height,false);const camera=new T.PerspectiveCamera(34,width/height,.05,80);
            for(const mode of ['near-walk','field-walk','near-run','field-run',...(sex==='Male'?['near-fan','field-fan']:[])]){
              const isFan=mode.endsWith('fan'),near=mode.startsWith('near'),c=isFan?transition:mode.endsWith('run')?run:clip;
              // Neutral perspective review only: physical proxy camera distance
              // and FOV, not any live hunt/optics or actual Ohio site.
              const dist=near?2.8:12.,fov=near?34:18;
              camera.fov=fov;camera.aspect=width/height;camera.updateProjectionMatrix();
              const y=sex==='Male'?.48:.37,offset=isFan?new T.Vector3(-dist*.66,.20,dist*.76):new T.Vector3(dist*.35,.24,dist*.94);
              const center=new T.Vector3(isFan?0:.05,y,0);camera.position.copy(center).add(offset);camera.lookAt(center);
              const sheet=document.createElement('canvas');sheet.width=width*3;sheet.height=height*4;const ctx=sheet.getContext('2d');const distinct=new Set();
              for(let frame=0;frame<12;frame++){
                pose(c,c.duration*frame/12,!isFan);renderer.render(scene,camera);renderer.getContext().finish();
                if(renderer.info.render.triangles<20000||renderer.getContext().isContextLost())throw Error('Invalid actual pose draw');
                const cv=document.createElement('canvas');cv.width=width;cv.height=height;const cx=cv.getContext('2d');cx.drawImage(renderer.domElement,0,0);distinct.add(cv.toDataURL());
                const x=(frame%3)*width,y0=Math.floor(frame/3)*height;ctx.drawImage(cv,x,y0);ctx.font='16px sans-serif';ctx.fillStyle='white';ctx.fillText(mode+' '+(frame/12).toFixed(2),x+8,y0+20);
              }
              if(distinct.size<10)throw Error('Repeated animation frames '+mode);
              output.push({width,height,mode,dist,fov,png:sheet.toDataURL('image/png')});
            }
          }
          renderer.dispose();return {sex,id:p.id,reviewOnly:true,releaseReady:false,driftM:drift,minFootM:minFoot,frameMetrics,runDriftM:runDrift,runMinFootM:runMinFoot,runFrameMetrics,fanFrames,output};
        }""",sex)
        for r in result.pop('output'):(out/f"{sex.lower()}-{r['mode']}-{r['width']}.png").write_bytes(base64.b64decode(r.pop('png').split(',',1)[1]))
        reports.append(result)
    if errors:raise AssertionError(errors)
    (out/'motion-report.json').write_text(json.dumps(reports,indent=2))
    print(json.dumps([{k:v for k,v in r.items() if k not in ['frameMetrics','runFrameMetrics','fanFrames']} for r in reports],indent=2));b.close()
