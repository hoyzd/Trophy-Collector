"""Actual browser/Three WebGL candidate review, separate from gameplay and live registry."""
import json,base64,os,sys
from pathlib import Path
from playwright.sync_api import sync_playwright
out=Path(os.getenv('PHASE7_NONMAMMAL_BROWSER_DIR','phase7-nonmammal-browser-review'));out.mkdir(exist_ok=True)
rows=json.loads(Path('dev/model-intake/phase7-flightless/manifest.json').read_text()) if '--flightless' in sys.argv else json.loads(Path('dev/model-intake/phase7-nonmammal/manifest.json').read_text())+json.loads(Path('dev/model-intake/phase7-serpents/manifest.json').read_text())
reports=[]
with sync_playwright() as pw:
    browser=pw.chromium.launch(args=['--enable-unsafe-swiftshader','--no-sandbox'])
    page=browser.new_page(viewport={'width':844,'height':390},has_touch=True,is_mobile=True,service_workers='block')
    errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
    # Use the actual entry page's vendor and GLTF loader, but access the dev-only
    # assets directly; the game is never asked to expose an unreleased region.
    page.goto(os.getenv('GAME_URL','http://127.0.0.1:3000/'))
    for row in rows:
        result=page.evaluate("""async row=>{
          const T=await import('/vendor/three.module.min.js');
          const {GLTFLoader}=await import('/src/buck/loaders/GLTFLoader.js');
          const loader=new GLTFLoader();
          const model=await loader.loadAsync('/'+row.path);
          const scene=new T.Scene();scene.background=new T.Color('#37403b');
          scene.add(new T.HemisphereLight(0xf3f6f4,0x8a8b80,2.25));
          const sun=new T.DirectionalLight(0xfff1d7,2.8);sun.position.set(2,4,5);scene.add(sun);
          const fill=new T.DirectionalLight(0xc1d6e8,1.0);fill.position.set(-3,2,-5);scene.add(fill);
          scene.add(model.scene);
          const meshes=[];model.scene.traverse(o=>{if(o.isSkinnedMesh)meshes.push(o)});
          if(meshes.length!==1)throw Error('Expected one actual skinned mesh '+row.id);
          const mesh=meshes[0];mesh.frustumCulled=false;if(!mesh.material.map)throw Error('Missing textured material '+row.id);
          const isSnake=row.id==='burmese-python'||row.id==='green-anaconda';
          if(isSnake && (!mesh.material.normalMap||mesh.skeleton.bones.length<30))throw Error('Snake normal and axial rig missing');
          scene.updateMatrixWorld(true);mesh.skeleton.update();
          const sample=[];const v=new T.Vector3();
          const positions=mesh.geometry.attributes.position;
          for(let i=0;i<positions.count;i+=Math.max(1,Math.floor(positions.count/160))){mesh.getVertexPosition(i,v);sample.push(v.toArray())}
          const box=new T.Box3();for(const p of sample)box.expandByPoint(new T.Vector3(...p));
          const center=box.getCenter(new T.Vector3()),size=box.getSize(new T.Vector3()),extent=Math.max(size.x,size.y,size.z)*1.38;
          const renderer=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});
          renderer.outputColorSpace=T.SRGBColorSpace;renderer.setPixelRatio(1);
          const camera=new T.OrthographicCamera(-1,1,1,-1,.01,50);
          const mixer=new T.AnimationMixer(model.scene);const motion=model.animations.find(a=>a.name===(isSnake?'Slither':'Walk'));
          const extra=model.animations.find(a=>a.name===(row.id==='wild-turkey'?'Display':row.id==='australian-emu'?'Run':'Swim'));
          if(!motion||!extra)throw Error('Missing locomotion clips '+row.id);
          const results=[];
          function frame(width,height,focus,span,offset,mustFit){
            renderer.setSize(width,height,false);const aspect=width/height;
            camera.left=-span/2;camera.right=span/2;camera.top=span/(2*aspect);camera.bottom=-span/(2*aspect);
            camera.updateProjectionMatrix();camera.position.copy(focus).add(offset);camera.lookAt(focus);
            renderer.render(scene,camera);renderer.getContext().finish();
            const triangles=renderer.info.render.triangles;
            if(triangles<2000 || renderer.getContext().isContextLost())throw Error('Invalid WebGL render '+row.id);
            const check=document.createElement('canvas');check.width=width;check.height=height;
            const cx=check.getContext('2d',{willReadFrequently:true});cx.drawImage(renderer.domElement,0,0);
            const pixels=cx.getImageData(0,0,width,height).data;let visible=0;
            for(let i=0;i<pixels.length;i+=4*7){
              if(Math.abs(pixels[i]-pixels[0])+Math.abs(pixels[i+1]-pixels[1])+Math.abs(pixels[i+2]-pixels[2])>25)visible++;
            }
            if(visible<100)throw Error('No actual visible candidate pixels '+row.id);
            if(mustFit){let border=0;for(let y=0;y<height;y+=3){for(const x of [1,width-2]){const i=4*(y*width+x);if(Math.abs(pixels[i]-pixels[0])+Math.abs(pixels[i+1]-pixels[1])+Math.abs(pixels[i+2]-pixels[2])>25)border++;}}for(let x=0;x<width;x+=3){for(const y of [1,height-2]){const i=4*(y*width+x);if(Math.abs(pixels[i]-pixels[0])+Math.abs(pixels[i+1]-pixels[1])+Math.abs(pixels[i+2]-pixels[2])>25)border++;}}if(border>2)throw Error('Candidate cropped by preview camera '+row.id);}
            return {url:renderer.domElement.toDataURL('image/png'),triangles};
          }
          for(const [width,height] of [[844,390],[568,320]]){
            const sheet=document.createElement('canvas');sheet.width=width;sheet.height=height*3;const ctx=sheet.getContext('2d');
            function append(label,focus,span,offset,y,mustFit=true){
              const r=frame(width,height,focus,span,offset,mustFit);ctx.drawImage(renderer.domElement,0,y,width,height);
              ctx.fillStyle='#fff';ctx.font='16px sans-serif';ctx.fillText(label,8,y+19);return r;
            }
            const wholeSpan=Math.max(size.x*1.55,size.z*1.55,size.y*(width/height)*1.55,extent);
            const fixedView=isSnake?new T.Vector3(.3,4,2):new T.Vector3(1.4,1.5,4);
            mixer.stopAllAction();scene.updateMatrixWorld(true);mesh.skeleton.update();
            const a=append('Bind / actual GPU mesh',center,wholeSpan,fixedView,0);
            mixer.clipAction(motion).reset().play();mixer.setTime(motion.duration*.29);scene.updateMatrixWorld(true);mesh.skeleton.update();
            const b=append(motion.name+' / actual GPU mesh',center,wholeSpan,fixedView,height);
            if(a.url===b.url)throw Error('Unchanged screenshot '+row.id);
            let changed=0,si=0;
            for(let i=0;i<positions.count;i+=Math.max(1,Math.floor(positions.count/160))){mesh.getVertexPosition(i,v);changed+=v.distanceTo(new T.Vector3(...sample[si++]));}
            if(!(changed>0.01))throw Error('No actual skinned movement '+row.id);
            mixer.stopAllAction();mixer.clipAction(extra).reset().play();mixer.setTime(extra.duration*.42);scene.updateMatrixWorld(true);mesh.skeleton.update();
            const head=mesh.skeleton.bones.find(n=>n.name==='Head');const focus=isSnake&&head?head.getWorldPosition(new T.Vector3()):center;
            const span=isSnake?.5:wholeSpan;
            const c=append(extra.name+(isSnake?' / head detail':' / actual GPU mesh'),focus,span,new T.Vector3(1.3,1.6,4),height*2,!isSnake);
            results.push({width,height,png:sheet.toDataURL('image/png'),changed,triangles:[a.triangles,b.triangles,c.triangles],bones:mesh.skeleton.bones.length});
          }
          mixer.stopAllAction();renderer.dispose();scene.clear();
          return results;
        }""",row)
        for r in result:
            (out/f"{row['id']}-{r['width']}.png").write_bytes(base64.b64decode(r.pop('png').split(',',1)[1]))
            reports.append(dict(id=row['id'],**r))
    if errors:raise AssertionError(errors)
    (out/'browser-report.json').write_text(json.dumps(reports,indent=2))
    print(f"Verified and rendered {len(reports)} actual GPU candidate contact sheets; no region launch or physical-device claim.")
    browser.close()
