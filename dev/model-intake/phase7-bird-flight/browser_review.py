"""Review licensed flight candidates with actual game GLTFLoader and WebGL."""
import base64,json,os
from pathlib import Path
from playwright.sync_api import sync_playwright
rows=json.loads(Path('dev/model-intake/phase7-bird-flight/sources.json').read_text())
rows=[dict(row,path='phase7-bird-flight-sources/'+row['id']+'.glb',lod=False) for row in rows]+[dict(row,id=row['id']+'-lod',path='dev/model-intake/phase7-bird-flight/candidates/'+row['id']+'.glb',lod=True) for row in rows]
out=Path('phase7-bird-flight-review');out.mkdir(exist_ok=True)
report=[]
with sync_playwright() as pw:
    b=pw.chromium.launch(args=['--enable-unsafe-swiftshader','--no-sandbox'])
    page=b.new_page(viewport={'width':844,'height':390},has_touch=True,is_mobile=True,service_workers='block')
    errs=[];page.on('pageerror',lambda e:errs.append(str(e)))
    page.goto(os.getenv('GAME_URL','http://127.0.0.1:3000/'))
    for row in rows:
        result=page.evaluate("""async row=>{
          const T=await import('/vendor/three.module.min.js');
          const {GLTFLoader}=await import('/src/buck/loaders/GLTFLoader.js');
          let path=row.path;
          if(row.lod){
            const {reviewAdultFlightVariant}=await import('/dev/model-intake/phase7-bird-flight/adult_variant.mjs');
            const species=row.id.startsWith('mallard-')?'mallard-duck':row.id.startsWith('rock-ptarmigan')?'rock-ptarmigan':'canada-goose';
            const identity={seed:'ab'.repeat(16),dna:'aa'.repeat(46),sex:row.sex==='Female'?'Female':'Male',months:36};
            const resolved=reviewAdultFlightVariant(species,identity,row.season==='Winter'?0:undefined);
            if(!resolved||resolved.path!==path||resolved.releaseReady||resolved.identity!==identity.seed)throw Error('Wrong reviewed adult sex/identity candidate '+row.id);
            path=resolved.path;
          }
          const model=await new GLTFLoader().loadAsync('/'+path);
          const scene=new T.Scene();scene.background=new T.Color('#37403b');scene.add(new T.HemisphereLight(0xf3f6f4,0x8a8b80,2.1));
          const sun=new T.DirectionalLight(0xfff1d7,2.8);sun.position.set(2,4,5);scene.add(sun);
          const fill=new T.DirectionalLight(0xc1d6e8,1.0);fill.position.set(-3,2,-5);scene.add(fill);scene.add(model.scene);
          const meshes=[];model.scene.traverse(o=>{if(o.isSkinnedMesh){meshes.push(o);o.frustumCulled=false;}});
          if(meshes.length<4||!meshes.some(m=>m.material.map&&m.material.normalMap))throw Error('Expected separate skinned material regions');
          const mixer=new T.AnimationMixer(model.scene),v=new T.Vector3();
          const samples=()=>{scene.updateMatrixWorld(true);const all=[];for(const m of meshes){m.skeleton.update();const n=m.geometry.attributes.position.count;for(let i=0;i<n;i+=Math.max(1,Math.floor(n/400))){m.getVertexPosition(i,v).applyMatrix4(m.matrixWorld);all.push(v.toArray());}}return all;};
          const poses=[['Idle',.2],['Walk',.35],['Fly',.15],['Fly',.65],['Glide',.2],['Peck',.4]];
          function pose(name,f){const clip=model.animations.find(a=>a.name===name);if(!clip)throw Error('Missing '+name);mixer.stopAllAction();mixer.clipAction(clip).reset().play();mixer.setTime(clip.duration*f);return samples();}
          const bounds=new T.Box3(),coords=[];
          for(const [name,f] of poses){const s=pose(name,f);coords.push(s);for(const p of s)bounds.expandByPoint(new T.Vector3(...p));}
          const changed=coords[2].reduce((n,p,i)=>n+new T.Vector3(...p).distanceTo(new T.Vector3(...coords[3][i])),0);
          if(changed<.2)throw Error('No actual flight vertex movement '+row.id);
          const size=bounds.getSize(new T.Vector3()),center=bounds.getCenter(new T.Vector3());
          const renderer=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});renderer.outputColorSpace=T.SRGBColorSpace;renderer.setPixelRatio(1);
          const camera=new T.OrthographicCamera(-1,1,1,-1,.01,50);const output=[];
          for(const [width,height] of [[844,390],[568,320]]){
            renderer.setSize(width,height,false);
            const span=Math.max(size.x*1.7,size.z*1.7,size.y*(width/height)*1.7);
            camera.left=-span/2;camera.right=span/2;camera.top=span*height/(2*width);camera.bottom=-camera.top;camera.updateProjectionMatrix();
            camera.position.copy(center).add(new T.Vector3(3.2,1.7,4));camera.lookAt(center);
            const sheet=document.createElement('canvas');sheet.width=width*2;sheet.height=height*3;const ctx=sheet.getContext('2d');const hashes=[];
            for(let i=0;i<poses.length;i++){
              const [name,f]=poses[i];pose(name,f);renderer.render(scene,camera);renderer.getContext().finish();
              if(renderer.info.render.triangles<(row.lod?10500:42000)||renderer.getContext().isContextLost())throw Error('Invalid GPU model render');
              const proof=document.createElement('canvas');proof.width=width;proof.height=height;
              const pc=proof.getContext('2d',{willReadFrequently:true});pc.drawImage(renderer.domElement,0,0);const p=pc.getImageData(0,0,width,height).data;
              let visible=0;for(let j=0;j<p.length;j+=28){if(Math.abs(p[j]-p[0])+Math.abs(p[j+1]-p[1])+Math.abs(p[j+2]-p[2])>25)visible++;}
              if(visible<100)throw Error('No visible actual model pixels '+row.id+' / '+name);
              const x=i%2*width,y=Math.floor(i/2)*height;ctx.drawImage(proof,x,y);ctx.fillStyle='white';ctx.font='16px sans-serif';ctx.fillText(name+' / '+f,x+8,y+20);hashes.push(proof.toDataURL());
            }
            if(new Set(hashes).size<5)throw Error('Repeated frozen pose evidence');
            output.push({width,height,png:sheet.toDataURL('image/png'),triangles:renderer.info.render.triangles,flightChanged:changed,meshRegions:meshes.length,bounds:size.toArray()});
          }
          renderer.dispose();return output;
        }""",row)
        for r in result:
            (out/f"{row['id']}-{r['width']}.png").write_bytes(base64.b64decode(r.pop('png').split(',',1)[1]))
            report.append(dict(id=row['id'],**r))
    if errs:raise AssertionError(errs)
    (out/'browser-report.json').write_text(json.dumps(report,indent=2))
    print(f'Rendered {len(report)} actual flight candidate contact sheets; no gameplay or device verification claim.')
    b.close()
