"""Actual game-loader Eastern individual and regional-feather visual review."""
import base64,json,os
from pathlib import Path
from playwright.sync_api import sync_playwright
out=Path(os.getenv('PHASE7_EASTERN_REVIEW_DIR','phase7-eastern-turkey-review'));out.mkdir(exist_ok=True)
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path=os.getenv('PHASE7_CHROME'),args=['--enable-unsafe-swiftshader','--no-sandbox'])
    page=b.new_page(viewport={'width':844,'height':390},has_touch=True,is_mobile=True,service_workers='block')
    errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
    page.goto(os.getenv('GAME_URL','http://127.0.0.1:3000/'))
    result=page.evaluate("""async ()=>{
      const T=await import('/vendor/three.module.min.js');
      const {GLTFLoader}=await import('/src/buck/loaders/GLTFLoader.js');
      const {easternAdultMale,measuredEasternAppendages}=await import('/dev/model-intake/phase7-eastern-turkey/individual.mjs');
      const model=await new GLTFLoader().loadAsync('/dev/model-intake/phase7-eastern-turkey/candidates/eastern-wild-turkey.glb');
      const scene=new T.Scene();scene.background=new T.Color('#37403b');scene.add(new T.HemisphereLight(0xf3f6f4,0x8a8b80,2.2));
      const sun=new T.DirectionalLight(0xffefd9,2.8);sun.position.set(3,4,5);scene.add(sun);scene.add(model.scene);
      let mesh;model.scene.traverse(o=>{if(o.isSkinnedMesh)mesh=o});
      if(!mesh||!mesh.material.map||!mesh.material.normalMap||mesh.skeleton.bones.length!==34)throw Error('Wrong Eastern skinned model');
      mesh.frustumCulled=false;const bones=Object.fromEntries(mesh.skeleton.bones.map(b=>[b.name,b]));
      const mixer=new T.AnimationMixer(model.scene),v=new T.Vector3(),seed='ab'.repeat(16),dna='aa'.repeat(46);
      const geom=mesh.geometry.attributes,all=geom.position.count,partIDs=Object.fromEntries(['Beard','SpurL','SpurR'].map(n=>[n,mesh.skeleton.bones.indexOf(bones[n])]));
      function pose(clip,frac,age){
        const p=easternAdultMale({seed,dna,months:age,sex:'Male',condition:1});if(!p)throw Error('Invalid adult identity');
        mixer.stopAllAction();const c=model.animations.find(a=>a.name===clip);mixer.clipAction(c).reset().play();mixer.setTime(c.duration*frac);
        model.scene.scale.set(...p.bodyScale);
        for(const [k,s] of Object.entries(p.boneScale))bones[k].scale.set(...s);
        scene.updateMatrixWorld(true);mesh.skeleton.update();return p;
      }
      function measure(p){
        const actual={};for(const k of Object.keys(partIDs))actual[k]={anchor:bones[k].getWorldPosition(new T.Vector3()).toArray(),points:[]};
        for(let i=0;i<all;i++){for(const [k,id] of Object.entries(partIDs)){
          let belongs=false;for(let j=0;j<4;j++)if(geom.skinIndex.getComponent(i,j)===id&&geom.skinWeight.getComponent(i,j)>.99)belongs=true;
          if(belongs)actual[k].points.push(mesh.getVertexPosition(i,v).applyMatrix4(mesh.matrixWorld).toArray());
        }}
        const m=measuredEasternAppendages(p,actual);if(!m||m.trophyScore!==null||m.rarity!==null)throw Error('No physical measurement');
        const attachmentM={};
        for(const side of ['L','R']){
          const key='Spur'+side,anchor=new T.Vector3(...actual[key].anchor),legIDs=[mesh.skeleton.bones.indexOf(bones['Leg'+side]),mesh.skeleton.bones.indexOf(bones['Leg'+side+'Hock']),mesh.skeleton.bones.indexOf(bones['Leg'+side+'Foot'])];
          let best=Infinity;
          for(let i=0;i<all;i++){
            let belongs=false;for(let j=0;j<4;j++)if(legIDs.includes(geom.skinIndex.getComponent(i,j))&&geom.skinWeight.getComponent(i,j)>.2)belongs=true;
            if(belongs)best=Math.min(best,mesh.getVertexPosition(i,v).applyMatrix4(mesh.matrixWorld).distanceTo(anchor));
          }
          if(!(best<.012))throw Error('Detached physical spur '+side+' / nearest limb vertex '+best);
          attachmentM[key]=Math.round(best*10000)/10000;
        }
        return {m,counts:Object.fromEntries(Object.entries(actual).map(([k,s])=>[k,s.points.length])),attachmentM};
      }
      const young=measure(pose('Idle',0,24)),old=measure(pose('Idle',0,72));
      for(const k of Object.keys(partIDs))if(!(old.m.actualModelLengthsM[k]>young.m.actualModelLengthsM[k]))throw Error('No actual aged '+k+' growth');
      const proof=[];const renderer=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});renderer.outputColorSpace=T.SRGBColorSpace;renderer.setPixelRatio(1);
      const camera=new T.OrthographicCamera(-1,1,1,-1,.01,50);
      const forms=[['Folded young adult','Idle',.2,24,'whole'],['Folded older adult','Idle',.2,72,'whole'],
        ['Walk actual skin','Walk',.35,72,'whole'],['Display chestnut fan','Display',.25,72,'fan'],
        ['Broad bars / beard','Idle',.2,72,'head'],['Physical tarsal spurs','Idle',.2,72,'feet']];
      for(const [width,height] of [[844,390],[568,320]]){
        renderer.setSize(width,height,false);const sheet=document.createElement('canvas');sheet.width=width*2;sheet.height=height*3;const ctx=sheet.getContext('2d');
        const images=[];
        for(const [j,[label,clip,frac,age,view]] of forms.entries()){
          const p=pose(clip,frac,age);const m=measure(p);
          let center=new T.Vector3(.0,.51,0),span=Math.max(1.6,height?1.20*width/height:1.6),offset=new T.Vector3(3,1.2,4);
          if(view==='fan'){offset=new T.Vector3(-4,.9,4)}
          if(view==='head'){center=bones.Beard.getWorldPosition(new T.Vector3()).add(new T.Vector3(-.14,.02,0));span=.78;offset=new T.Vector3(1.8,.3,4)}
          if(view==='feet'){center=bones.SpurL.getWorldPosition(new T.Vector3()).add(bones.SpurR.getWorldPosition(new T.Vector3())).multiplyScalar(.5);span=.50;offset=new T.Vector3(-1.8,.6,4)}
          camera.left=-span/2;camera.right=span/2;camera.top=span*height/(2*width);camera.bottom=-camera.top;camera.updateProjectionMatrix();camera.position.copy(center).add(offset);camera.lookAt(center);
          renderer.render(scene,camera);renderer.getContext().finish();
          if(renderer.info.render.triangles<20000||renderer.getContext().isContextLost())throw Error('Invalid GPU model draw');
          const cv=document.createElement('canvas');cv.width=width;cv.height=height;const cx=cv.getContext('2d',{willReadFrequently:true});cx.drawImage(renderer.domElement,0,0);
          const data=cx.getImageData(0,0,width,height).data;let visible=0;for(let i=0;i<data.length;i+=28){if(Math.abs(data[i]-data[0])+Math.abs(data[i+1]-data[1])+Math.abs(data[i+2]-data[2])>25)visible++;}
          if(visible<100)throw Error('No GPU visible specimen '+label);
          images.push(cv.toDataURL());const x=j%2*width,y=Math.floor(j/2)*height;ctx.drawImage(cv,x,y);ctx.fillStyle='white';ctx.font='16px sans-serif';ctx.fillText(label,x+8,y+20);
          if(view==='head'||view==='feet')ctx.fillText(Object.entries(m.m.actualModelLengthsM).map(([k,v])=>k+' '+Math.round(v*1000)+'mm').join(' / '),x+8,y+43);
        }
        if(new Set(images).size!==images.length)throw Error('Duplicate rendered model evidence');
        proof.push({width,height,png:sheet.toDataURL('image/png')});
      }
      renderer.dispose();return {young,old,proof};
    }""")
    for r in result.pop('proof'):(out/f"eastern-wild-turkey-{r['width']}.png").write_bytes(base64.b64decode(r['png'].split(',',1)[1]))
    (out/'measurement-report.json').write_text(json.dumps(result,indent=2))
    if errors:raise AssertionError(errors)
    print(json.dumps(result,indent=2));b.close()
