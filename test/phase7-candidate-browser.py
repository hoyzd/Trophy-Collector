"""Browser render intake candidates, not a live-game registration.
Source-body shortcomings remain review findings; successful render never
means a model may be shipped or a region unlocked.
"""
import base64,json,os
from pathlib import Path
from playwright.sync_api import sync_playwright
out=Path(os.getenv("PHASE7_CANDIDATE_BROWSER_DIR","candidate-output/browser-review"))
out.mkdir(parents=True,exist_ok=True)
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=os.getenv("CHROMIUM_BIN"),args=["--enable-unsafe-swiftshader","--no-sandbox"])
    page=browser.new_page(viewport={"width":844,"height":390},has_touch=True,is_mobile=True,service_workers="block")
    errors=[]
    page.on("pageerror",lambda error:errors.append(str(error)))
    page.on("console",lambda msg:errors.append(msg.text) if msg.type=="error" and ("Shader" in msg.text or "WebGL" in msg.text) else None)
    page.goto(os.getenv("GAME_URL","http://127.0.0.1:3092/"))
    if not os.getenv("PHASE7_ONLY_ORIGINAL"):
        result=page.evaluate("""async()=>{
          const T=await import('/vendor/three.module.min.js'),{GLTFLoader}=await import('/src/buck/loaders/GLTFLoader.js');
          const {expansionCandidateNames,expansionCandidateFile,expansionCandidateModel}=await import('/src/v4ExpansionCandidateRig.js');
          const renderer=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});
          renderer.setSize(420,250,false);
          const rows=[];
          for(const name of expansionCandidateNames){
            const slug=expansionCandidateFile(name);
            const asset=await new GLTFLoader().loadAsync('/candidate-output/animated-candidates/'+slug+'.glb');
            const scene=new T.Scene();scene.background=new T.Color('#34443c');
            scene.add(new T.HemisphereLight(0xf6f0dd,0x688073,2.5));
            const sun=new T.DirectionalLight(0xffefd8,2.4);sun.position.set(3,4,5);scene.add(sun);
            const floor=new T.Mesh(new T.PlaneGeometry(10,10),new T.MeshStandardMaterial({color:0x5c6959}));
            floor.rotation.x=-Math.PI/2;floor.position.y=-.004;scene.add(floor);
            const a=expansionCandidateModel(asset,scene,name,{unit:1,frame:1,chest:1,seed:'ab'.repeat(16),shade:2,coat:'Natural',sex:'Male',maturity:1});
            if(!a.reviewOnly||a.bodyVersion!==undefined)throw Error('Intake asset incorrectly assigned an immutable released revision '+name);
            const camera=new T.OrthographicCamera(-1,1,.8,-.8,.01,25);
            const box=new T.Box3().setFromObject(a.root),center=box.getCenter(new T.Vector3()),size=box.getSize(new T.Vector3());
            const span=Math.max(size.x*1.15,size.y*1.6,.3);
            camera.left=-span*.58;camera.right=span*.58;camera.top=span*.34;camera.bottom=-span*.34;camera.updateProjectionMatrix();
            const sheet=document.createElement('canvas');sheet.width=840;sheet.height=750;
            const ctx=sheet.getContext('2d'),images=new Set();
            const motion=document.createElement('canvas');motion.width=1260;motion.height=500;
            const motionCtx=motion.getContext('2d'),walkRenders=new Set();
            let steps=0,maxHeight=0;
            const stages=[['Rest',0,'idle'],['Move',1,'walk'],['Fast or alert',a.restOnly?0:3,a.restOnly?'alert':'walk']];
            for(const [i,[label,speed,mode]] of stages.entries()){
              Object.assign(a,{velocity:speed,mode,phase:.1,hurt:0,impacts:[]});
              for(let step=0;step<12;step++){a.fieldPose(a,.045,{step(){steps++}},step*.045,()=>0);maxHeight=Math.max(maxHeight,a.root.position.y);}
              for(const [side,dir] of [[0,new T.Vector3(.5,.18,4)],[1,new T.Vector3(3,.24,-4)]]){
                camera.position.copy(center).add(dir);camera.lookAt(center);
                renderer.render(scene,camera);renderer.getContext().finish();
                if(renderer.getContext().isContextLost()||renderer.info.render.triangles<1000)throw Error('Missing rendered body '+name);
                const x=side*420,y=i*250;
                ctx.drawImage(renderer.domElement,x,y);ctx.fillStyle='#fff';ctx.font='16px sans-serif';
                ctx.fillText(a.restOnly&&i===1?'Rest-only source — no walk':label,x+8,y+20);
                if(side===0)images.add(renderer.domElement.toDataURL());
              }
            }
            // Six actual sequential frames at one camera angle. A motion
            // strip is review evidence, not numerical acceptance.
            camera.position.copy(center).add(new T.Vector3(.5,.18,4));camera.lookAt(center);
            Object.assign(a,{velocity:a.restOnly?0:1,mode:a.restOnly?'alert':'walk'});
            for(let frame=0;frame<6;frame++){
              for(let j=0;j<5;j++)a.fieldPose(a,.045,{step(){steps++}},frame*.225+j*.045,()=>0);
              renderer.render(scene,camera);renderer.getContext().finish();
              const x=frame%3*420,y=Math.floor(frame/3)*250;
              motionCtx.drawImage(renderer.domElement,x,y);motionCtx.fillStyle='#fff';motionCtx.font='15px sans-serif';
              motionCtx.fillText((a.restOnly?'Alert ':'Movement ')+(frame*.225).toFixed(2)+'s',x+8,y+20);
              walkRenders.add(renderer.domElement.toDataURL());
            }
            const image=sheet.toDataURL('image/jpeg',.91),motionImage=motion.toDataURL('image/jpeg',.9);
            // Different visible frames and gait events are reported honestly.
            // A source that cannot meet motion criteria remains blocked.
            rows.push({name,slug,bodyRevisionAssigned:false,restOnly:a.restOnly,
              distinctStageRenders:images.size,distinctSequentialRenders:walkRenders.size,steps,maxRootHeight:maxHeight,requiresLocomotionReview:a.restOnly||steps<1||walkRenders.size<4,img:image,motion:motionImage});
            a.dispose();floor.geometry.dispose();floor.material.dispose();
          }
          renderer.dispose();return rows;
        }""")
        assert len(result)>=10 and not errors,errors
        for r in result:
            data=r.pop("img")
            motion=r.pop("motion")
            (out/(r["slug"]+".jpeg")).write_bytes(base64.b64decode(data.split(",",1)[1]))
            (out/(r["slug"]+"-sequence.jpeg")).write_bytes(base64.b64decode(motion.split(",",1)[1]))
        (out/"browser-report.json").write_text(json.dumps(result,indent=2))
        print(json.dumps(result,indent=2))
        for species,asset_name,sizes in [("Mountain goat","mountain-goat-hornless",[12,21,30]),("Wild boar","wild-boar-tuskless",[5,13,22]),("Dall sheep","dall-sheep-hornless",[35,65,95]),("Bighorn sheep","bighorn-sheep-hornless",[40,75,110])]:
          hornless=page.evaluate("""async({species,assetName,sizes})=>{
          const T=await import('/vendor/three.module.min.js'),{GLTFLoader}=await import('/src/buck/loaders/GLTFLoader.js');
          const {expansionCandidateModel}=await import('/src/v4ExpansionCandidateRig.js');
          const {expansionPermanentPair}=await import('/src/v4ExpansionPermanentGeometry.js');
          const {skin}=await import('/src/bone.js');
          const {measure}=await import('/src/trophy.js');
          const asset=await new GLTFLoader().loadAsync('/candidate-output/trophy-reconstruction/'+assetName+'.glb');
          const roots=asset.parser.json.asset.extras.reviewRootsHeadCm;
          if(!roots||roots.length!==2)throw Error('No reviewed reconstructed socket coordinates');
          const scene=new T.Scene();scene.background=new T.Color('#34443c');
          scene.add(new T.HemisphereLight(0xeef3ed,0x687a72,2.5));const sun=new T.DirectionalLight(0xffeedd,2.4);sun.position.set(4,4,3);scene.add(sun);
          const a=expansionCandidateModel(asset,scene,species,{unit:1,frame:1,chest:1,seed:'ab'.repeat(16),shade:2,coat:'Natural',sex:'Male',maturity:1});
          const camera=new T.PerspectiveCamera(29,1.5,.025,15);
          const renderer=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});renderer.setSize(420,280,false);
          const sheet=document.createElement('canvas');sheet.width=840;sheet.height=840;const ctx=sheet.getContext('2d'),scores=[];
          for(const [i,length] of sizes.entries()){
            const parts=expansionPermanentPair(species,{development:length,symmetry:.95,girth:1,curve:1,width:1},{'-1':roots[0],'1':roots[1]});
            if(parts.length!==2)throw Error('Missing measured horn paths');
            const horns=new T.Group();horns.scale.setScalar(.01);a.head.add(horns);
            for(const part of parts)horns.add(new T.Mesh(skin([part],false,false,false),new T.MeshStandardMaterial({color:species==='Mountain goat'?0x211f1c:species==='Dall sheep'||species==='Bighorn sheep'?0xb49865:0xd8cfb2,roughness:.78})));
            scores.push({length,measures:measure(parts)});
            a.root.updateMatrixWorld(true);const focus=a.head.getWorldPosition(new T.Vector3()).add(new T.Vector3(0,.10,0));
            for(const [j,angle] of [[0,new T.Vector3(.23,.10,1.30)],[1,new T.Vector3(1.05,.23,.8)]]){
              camera.position.copy(focus).add(angle);camera.lookAt(focus);renderer.render(scene,camera);renderer.getContext().finish();
              if(renderer.getContext().isContextLost())throw Error('Horn seating render lost');
              ctx.drawImage(renderer.domElement,j*420,i*280);ctx.fillStyle='#fff';ctx.font='15px sans-serif';ctx.fillText(length+'cm — review only',j*420+8,i*280+22);
            }
            horns.removeFromParent();for(const mesh of horns.children){mesh.geometry.dispose();mesh.material.dispose();}
          }
          const img=sheet.toDataURL('image/jpeg',.94);a.dispose();renderer.dispose();
          return {rootCoordinatesHeadCm:roots,bodyRevisionAssigned:false,visualAcceptance:false,scores,img};
        }""",{"species":species,"assetName":asset_name,"sizes":sizes})
          assert not errors,errors
          data=hornless.pop("img")
          (out/(asset_name+"-seating-review.jpeg")).write_bytes(base64.b64decode(data.split(",",1)[1]))
          (out/(asset_name+"-seating-report.json")).write_text(json.dumps(hornless,indent=2))
    pronghorn=page.evaluate("""async()=>{
      const T=await import('/vendor/three.module.min.js'),{GLTFLoader}=await import('/src/buck/loaders/GLTFLoader.js');
      const {authoredWildlife}=await import('/src/authoredWildlife.js'),{pronghornSheathPair}=await import('/src/v4ExpansionPronghorn.js');
      const {makeEdgeProbe}=await import('/test/phase7-rig-review.js');
      const {skin}=await import('/src/bone.js'),{measure}=await import('/src/trophy.js');
      const asset=await new GLTFLoader().loadAsync('/candidate-output/pronghorn-review/pronghorn-original.glb');
      const scene=new T.Scene(),renderer=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});
      scene.background=new T.Color('#39463c');scene.add(new T.HemisphereLight(0xfff1da,0x798a74,2.4));
      const sun=new T.DirectionalLight(0xffedce,2.3);sun.position.set(3,4,5);scene.add(sun);
      const detail=await new T.TextureLoader().loadAsync('/dev/model-intake/authored-textures/pronghorn-fur.webp');detail.wrapS=detail.wrapT=T.RepeatWrapping;
      const genes={reviewOnly:true,reviewFurTexture:detail,unit:1,frame:1,chest:1,sex:'Male',shade:2,coat:'Natural',seed:'ab'.repeat(16),maturity:1};
      let denied=false;try{authoredWildlife(asset,scene,{name:'Pronghorn',type:'antelope'},false,{...genes,reviewOnly:false});}catch{denied=true;}
      if(!denied)throw Error('Unapproved original model accepted');
      const a=authoredWildlife(asset,scene,{name:'Pronghorn',type:'antelope'},false,genes);
      if(!a.reviewOnly||a.crownRoot)throw Error('Unapproved regional crown assigned');
      const probe=makeEdgeProbe(a.meshes[0]),poseMetrics=[],frameMetrics=[];
      const positions=a.meshes[0].geometry.attributes.position,roots={};
      // Derive base center height from actual authored skull surface around
      // each explicit temple location rather than substitute generic deer rack.
      for(const side of [-1,1]){
        let y=-Infinity;for(let i=0;i<positions.count;i++){
          if(Math.abs(positions.getX(i)-.51)<.022&&Math.abs(positions.getZ(i)-side*.048)<.018)y=Math.max(y,positions.getY(i));
        }
        if(!Number.isFinite(y))throw Error('Missing actual pronghorn socket');
        roots[side]=[-2,(y-1.08-.008)*100,side*4.8];
      }
      const paths=pronghornSheathPair({month:8,sex:'Male',development:37,symmetry:.94,maturity:1,girth:1,curve:1},roots),horns=new T.Group();
      horns.scale.setScalar(.01);a.head.add(horns);
      for(const side of [-1,1])horns.add(new T.Mesh(skin(paths.filter(p=>p.side===side),false,false,false),new T.MeshStandardMaterial({color:0x29241f,roughness:.8})));
      const sheet=document.createElement('canvas');sheet.width=840;sheet.height=900;const ctx=sheet.getContext('2d'),seen=new Set();
      renderer.setSize(420,300,false);const camera=new T.OrthographicCamera(-1,1,.72,-.72,.03,15);
      let steps=0;
      for(let i=0;i<6;i++){
        Object.assign(a,{velocity:i<2?0:i<4?1:3.5,mode:i===1?'alert':i<2?'idle':i<4?'walk':'flee',phase:0,hurt:0,impacts:[]});
        for(let j=0;j<10;j++){a.fieldPose(a,.045,{step(){steps++;}},i*.45+j*.045,()=>0);frameMetrics.push({stage:i,frame:j,...probe()});}
        poseMetrics.push({stage:i,...probe()});
        camera.position.set(i%2?2.5:.5,1.03,3.1);camera.lookAt(.03,.73,0);
        renderer.render(scene,camera);renderer.getContext().finish();
        const x=i%2*420,y=Math.floor(i/2)*300;ctx.drawImage(renderer.domElement,x,y);ctx.fillStyle='#fff';ctx.font='14px sans-serif';ctx.fillText(i<2?'Neutral and alert':i<4?'Actual walk':'Actual run',x+8,y+20);
        seen.add(renderer.domElement.toDataURL());
      }
      const img=sheet.toDataURL('image/jpeg',.94);
      for(const h of horns.children){h.geometry.dispose();h.material.dispose();}a.dispose();renderer.dispose();
      return {reviewOnly:true,liveRegistration:false,rootsHeadCm:roots,measures:measure(paths),steps,distinctPoses:seen.size,poseMetrics,frameMetrics,img};
    }""")
    assert not errors,errors
    data=pronghorn.pop("img")
    (out/"pronghorn-original-review.jpeg").write_bytes(base64.b64decode(data.split(",",1)[1]))
    (out/"pronghorn-original-review.json").write_text(json.dumps(pronghorn,indent=2))
    marmot=page.evaluate("""async()=>{
      const T=await import('/vendor/three.module.min.js'),{GLTFLoader}=await import('/src/buck/loaders/GLTFLoader.js');
      const {authoredWildlife}=await import('/src/authoredWildlife.js');
      const {makeEdgeProbe}=await import('/test/phase7-rig-review.js');
      const asset=await new GLTFLoader().loadAsync('/candidate-output/marmot-review/marmot-original.glb');
      const scene=new T.Scene(),renderer=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});
      scene.background=new T.Color('#39463c');scene.add(new T.HemisphereLight(0xfff2d9,0x7b8d76,2.5));
      const sun=new T.DirectionalLight(0xffead4,2.3);sun.position.set(2,3,4);scene.add(sun);
      const detail=await new T.TextureLoader().loadAsync('/dev/model-intake/authored-textures/marmot-fur.webp');detail.wrapS=detail.wrapT=T.RepeatWrapping;
      const genes={reviewOnly:true,reviewFurTexture:detail,unit:1,frame:1,chest:1,sex:'Male',shade:2,coat:'Natural',seed:'bc'.repeat(16),maturity:1};
      let denied=false;try{authoredWildlife(asset,scene,{name:'Marmot',type:'small'},false,{...genes,reviewOnly:false});}catch{denied=true;}
      if(!denied)throw Error('Unapproved marmot accepted');
      const a=authoredWildlife(asset,scene,{name:'Marmot',type:'small'},false,genes);
      if(!a.reviewOnly||a.crownRoot)throw Error('Unapproved marmot game body assigned');
      const probe=makeEdgeProbe(a.meshes[0]),poseMetrics=[],frameMetrics=[];
      renderer.setSize(420,250,false);const camera=new T.OrthographicCamera(-.45,.45,.28,-.28,.01,5);
      const sheet=document.createElement('canvas');sheet.width=840;sheet.height=750;const ctx=sheet.getContext('2d'),seen=new Set();let steps=0;
      for(let i=0;i<6;i++){
        Object.assign(a,{velocity:i<2?0:i<4?.4:1.1,mode:i<2?'alert':i<4?'walk':'flee',phase:0,hurt:0,impacts:[]});
        for(let j=0;j<10;j++){a.fieldPose(a,.045,{step(){steps++;}},i*.45+j*.045,()=>0);frameMetrics.push({stage:i,frame:j,...probe()});}
        poseMetrics.push({stage:i,...probe()});
        camera.position.set(i%2?.6:.07,.23,.8);camera.lookAt(-.02,.14,0);
        renderer.render(scene,camera);renderer.getContext().finish();
        const x=i%2*420,y=Math.floor(i/2)*250;ctx.drawImage(renderer.domElement,x,y);
        ctx.fillStyle='#fff';ctx.font='14px sans-serif';ctx.fillText(i<2?'Grounded alert':i<4?'Actual quadruped walk':'Actual run',x+8,y+20);seen.add(renderer.domElement.toDataURL());
      }
      const img=sheet.toDataURL('image/jpeg',.94);a.dispose();renderer.dispose();
      return {reviewOnly:true,liveRegistration:false,restOnly:false,steps,distinctPoses:seen.size,poseMetrics,frameMetrics,img};
    }""")
    assert not errors,errors
    data=marmot.pop("img")
    (out/"marmot-original-review.jpeg").write_bytes(base64.b64decode(data.split(",",1)[1]))
    (out/"marmot-original-review.json").write_text(json.dumps(marmot,indent=2))
    browser.close()
