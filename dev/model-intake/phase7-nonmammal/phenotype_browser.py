"""Review real GPU sex/age/body and mutation paint, no live species registration."""
import json,base64,os
from pathlib import Path
from playwright.sync_api import sync_playwright
out=Path('phase7-nonmammal-phenotype-review');out.mkdir(exist_ok=True)
rows=json.loads(Path('dev/model-intake/phase7-nonmammal/manifest.json').read_text())+json.loads(Path('dev/model-intake/phase7-serpents/manifest.json').read_text())
reports=[]
with sync_playwright() as pw:
    browser=pw.chromium.launch(args=['--enable-unsafe-swiftshader','--no-sandbox'])
    page=browser.new_page(viewport={'width':844,'height':390},has_touch=True,is_mobile=True,service_workers='block')
    errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
    page.on('console',lambda m:errors.append(m.text) if m.type=='error' and ('Shader Error' in m.text or 'VALIDATE_STATUS' in m.text) else None)
    page.goto(os.getenv('GAME_URL','http://127.0.0.1:3000/'))
    for row in rows:
        result=page.evaluate("""async row=>{
          const T=await import('/vendor/three.module.min.js');
          const {GLTFLoader}=await import('/src/buck/loaders/GLTFLoader.js');
          const {candidateSpecies,candidatePhenotype,measuredCandidateSpan,stagedCandidateMaterial}=await import('/dev/model-intake/phase7-nonmammal/phenotype.mjs');
          const loader=new GLTFLoader();const model=await loader.loadAsync('/'+row.path);
          const scene=new T.Scene();scene.background=new T.Color('#37413d');scene.add(new T.HemisphereLight(0xfcf8ef,0x8a8b80,2.4));
          const sun=new T.DirectionalLight(0xffedd5,2.9);sun.position.set(2,4,5);scene.add(sun);scene.add(model.scene);
          const meshes=[];model.scene.traverse(o=>{if(o.isSkinnedMesh)meshes.push(o)});
          if(meshes.length!==1)throw Error('Expected one model');
          const mesh=meshes[0],sourceMat=mesh.material;mesh.frustumCulled=false;
          scene.updateMatrixWorld(true);mesh.skeleton.update();
          const pos=mesh.geometry.attributes.position;
          const rawBox=new T.Box3().setFromBufferAttribute(pos),size=rawBox.getSize(new T.Vector3()),center=rawBox.getCenter(new T.Vector3());
          const box={min:rawBox.min.toArray(),size:size.toArray()};
          const getPoints=()=>{
            scene.updateMatrixWorld(true);mesh.skeleton.update();const v=new T.Vector3(),points=[];
            for(let i=0;i<pos.count;i+=Math.max(1,Math.floor(pos.count/480))){mesh.getVertexPosition(i,v).applyMatrix4(mesh.matrixWorld);points.push(v.toArray())}
            return points;
          };
          const reference=getPoints(),cfg=candidateSpecies[row.id],seed='ab'.repeat(16),dna='aa'.repeat(46);
          const mutation=dna.slice(0,16*4)+'0000'+dna.slice(17*4);
          // Constructed review inputs exercise visible trait behavior. They are
          // not actual harvested individuals or frequency/rarity claims.
          const forms=[['Adult male','Male',cfg.matureMonths,dna],['Adult female','Female',cfg.matureMonths,dna],['Juvenile','Male',Math.max(1,Math.floor(cfg.matureMonths*.12)),dna],['Albino review','Male',cfg.matureMonths,mutation]];
          const outputs=[],views=[];
          const renderer=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});renderer.setSize(568,320,false);renderer.outputColorSpace=T.SRGBColorSpace;
          renderer.debug.onShaderError=(gl,program,vs,fs)=>{throw Error("Phenotype shader compile: "+gl.getProgramInfoLog(program)+" / "+gl.getShaderInfoLog(vs)+" / "+gl.getShaderInfoLog(fs));};
          const camera=new T.OrthographicCamera(-1,1,1,-1,.01,50);
          const male=candidatePhenotype(row.id,{seed,dna,sex:'Male',months:cfg.matureMonths});
          const female=candidatePhenotype(row.id,{seed,dna,sex:'Female',months:cfg.matureMonths});
          const maxScale=Math.max(...male.scale,...female.scale);
          // Fixed adult framing; individual size differences cannot be hidden
          // by resizing each camera to its own actual length.
          const span=Math.max(size.x*1.55,size.z*1.55,size.y*(568/320)*1.55)*maxScale;
          camera.left=-span/2;camera.right=span/2;camera.top=span*320/(2*568);camera.bottom=-camera.top;camera.updateProjectionMatrix();
          const snake=row.id==='burmese-python'||row.id==='green-anaconda',look=center.clone().multiplyScalar(maxScale*.8);
          camera.position.copy(look).add(snake?new T.Vector3(.3,4,2):new T.Vector3(1.4,1.5,4));camera.lookAt(look);
          const sheet=document.createElement('canvas');sheet.width=1136;sheet.height=640;const ctx=sheet.getContext('2d');
          for(const [i,[label,sex,months,genotype]] of forms.entries()){
            const p=candidatePhenotype(row.id,{seed,dna:genotype,sex,months});const x=i%2*568,y=Math.floor(i/2)*320;
            const unsupported=p.blockers.some(b=>b.includes('female/juvenile')||b.includes('juvenile feather'));
            if(unsupported){
              ctx.fillStyle='#343d39';ctx.fillRect(x,y,568,320);ctx.fillStyle='white';ctx.font='16px sans-serif';ctx.fillText(label+' — model not supported',x+12,y+25);
              outputs.push({label,unsupported:true});continue;
            }
            model.scene.scale.set(...p.scale);mesh.material=stagedCandidateMaterial(sourceMat,p,box);
            const measured=measuredCandidateSpan(getPoints(),reference,p);
            if(!measured||measured.trophyScore!==null||measured.rarity!==null)throw Error('No valid measured visible span or fake reward label');
            renderer.render(scene,camera);renderer.getContext().finish();
            if(renderer.getContext().isContextLost()||renderer.info.render.triangles<2000)throw Error('Invalid phenotype draw');
            const evidence=document.createElement("canvas");evidence.width=568;evidence.height=320;
            const ec=evidence.getContext("2d");ec.drawImage(renderer.domElement,0,0);const pixels=ec.getImageData(0,0,568,320).data;let visible=0;
            for(let i=0;i<pixels.length;i+=4*7){if(Math.abs(pixels[i]-pixels[0])+Math.abs(pixels[i+1]-pixels[1])+Math.abs(pixels[i+2]-pixels[2])>25)visible++;}
            if(visible<5)throw Error("No visible phenotype pixels "+row.id+" / "+label);
            views.push({label,png:evidence.toDataURL()});
            ctx.drawImage(renderer.domElement,x,y);ctx.fillStyle='white';ctx.font='16px sans-serif';ctx.fillText(label+' / '+p.pigment,x+10,y+23);
            ctx.fillText(measured.modelSpanM.map(n=>n.toFixed(2)).join(' × ')+' m / review span',x+10,y+46);
            outputs.push({label,pigment:p.pigment,scale:p.scale,span:measured.modelSpanM});
            mesh.material.dispose();mesh.material=sourceMat;
          }
          if(new Set(views.map(v=>v.png)).size!==views.length){const duplicate=views.filter((v,i)=>views.slice(0,i).some(x=>x.png===v.png));throw Error('Rendered phenotype evidence not distinct '+row.id+': '+duplicate.map(v=>v.label).join(', '));}
          renderer.dispose();scene.clear();
          return {png:sheet.toDataURL('image/png'),variants:outputs};
        }""",row)
        (out/f"{row['id']}.png").write_bytes(base64.b64decode(result.pop('png').split(',',1)[1]))
        reports.append(dict(id=row['id'],**result))
    if errors:raise AssertionError(errors)
    (out/'report.json').write_text(json.dumps(reports,indent=2));print(f'Actual phenotype review: {len(reports)} distinct staged species; unsupported age/sex models withheld.')
    browser.close()
