"""Real skinned raycasts, deterministic recovery and offline touch inspection."""
import os
from pathlib import Path
from playwright.sync_api import sync_playwright, expect

bank = os.getenv("REPLAY_BANK") == "1"
names = ["Buffalo", "Bushpig", "Ostrich"] if bank else ["Elk", "Moose", "Okapi", "Giraffe", "Buffalo", "Bushpig", "Elephant", "Ostrich", "Crocodile", "Hippo"]
out = Path(os.getenv("REPLAY_SHOTS", "/tmp/field-replay"))
out.mkdir(exist_ok=True, parents=True)
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path="/usr/bin/chromium", args=["--enable-unsafe-swiftshader"])
    page = browser.new_page(viewport={"width":844,"height":390}, has_touch=True, is_mobile=True)
    errors = []
    page.on("pageerror", lambda error: errors.append(str(error)))
    page.goto(os.getenv("GAME_URL", "http://127.0.0.1:3000/"))
    page.wait_for_function("!!navigator.serviceWorker.controller", timeout=120000)
    print(page.evaluate("""async ({names,bank})=>{
      const T=await import('./vendor/three.module.min.js');
      const {fresh,restore,species,regions}=await import('./src/game.js');
      const {plan,deploy,harvest}=await import('./src/free.js');
      const {genetics}=await import('./src/genetics.js');
      const {fieldBuilder}=await import('./src/wildlife.js');
      const {recordShotPose,shotFrameMatrix}=await import('./src/v4ShotPose.js');
      const {skinHit}=await import('./src/buck/field.js');
      const state=fresh(),account=state.freeHunt,scene=new T.Scene();
      const list=names.map(n=>species.find(s=>s.name===n)),build=await fieldBuilder(list);
      for(const [i,spec] of list.entries()){
        const c=regions.findIndex(group=>group.includes(spec));
        const h=plan(state,c===6?'reserve':c,[],0);
        if(!h||!deploy(account,h))throw Error('deployment '+spec.name);
        const genes=genetics(spec,(bank?1:i+1).toString(16).repeat(32),0,false,{sex:'Male',months:84});
        const a=build(scene,spec,false,genes);
        if(!a.shotFrame)throw Error('missing frame '+spec.name);
        Object.assign(a,{genes,spec,shadow:new T.Group(),phase:.3,hurt:0,dir:1,impacts:[],zones:[]});
        a.root.position.set(2,0,-18);a.root.rotation.y=.42;
        let height=x=>.03*x;
        if(bank){
          // First animal from low_pose_herds.py, after approaching the pool.
          const {visitorHabitat,visitorTerrain,visitorGround}=await import('./src/v4Habitat.js');
          const profile=visitorHabitat(c),raw=(x,z)=>visitorTerrain(profile,c,x,z);
          const plane=new T.PlaneGeometry(280,280,180,180),pos=plane.attributes.position;
          for(let j=0;j<pos.count;j++)pos.setZ(j,raw(pos.getX(j),-pos.getY(j)));
          height=visitorGround(plane,raw);
          const yaw=-.44;
          a.root.position.set(-8.5+2.235*Math.cos(yaw),0,-32-2.235*Math.sin(yaw));
          a.root.rotation.y=yaw;
        }
        const second=bank?'drink':({Crocodile:'bask',Hippo:'alert'}[spec.name]??'graze');
        for(const mode of ['walk',second]){
          a.mode=mode;a.velocity=mode==='walk'?.83:0;
          for(let f=0;f<30;f++)a.fieldPose(a,.04,{step(){}},f*.04,height);
          const frame=shotFrameMatrix(a);
          if(spec.name==="Ostrich"){
            if(a.bodyVersion!=="ostrich-2"||a.meshes[0].skeleton.bones.length!==14)throw Error('bird revision');
            const center=new T.Vector3().applyMatrix4(frame);
            if(mode==='walk')a.walkHeight=center.y;
            else if(a.walkHeight-center.y<.15)throw Error('stationary bird classifier');
          }
          // The folded feather surface can sit outside the torso. Verify
          // that contact independently, without widening the classifier.
          const target=new T.Vector3(spec.name==="Ostrich"?.5:.29,spec.name==="Crocodile"?.45:0,0).applyMatrix4(frame);
          const direction=new T.Vector3(.11,.02,-1).transformDirection(a.root.matrixWorld);
          const ray=new T.Raycaster(target.clone().addScaledVector(direction,-23),direction);
          if(spec.name==="Ostrich"){
            const wing=new T.Vector3(.04,0,0).applyMatrix4(frame);
            const edge=new T.Raycaster(wing.addScaledVector(direction,-23),direction).intersectObjects(a.meshes)[0];
            const surface=skinHit(a,edge,direction),mark={...surface.path};
            recordShotPose(a,surface.part,mark,edge.distance);
            if(!surface.part.name.startsWith("Wing")||!mark.shotPose||mark.shotPose.interior)
              throw Error("invented wing interior");
          }
          if(spec.name==="Crocodile"){
            const limb=new T.Vector3(.29,.25,0).applyMatrix4(frame);
            const edge=new T.Raycaster(limb.addScaledVector(direction,-23),direction).intersectObjects(a.meshes)[0];
            const surface=skinHit(a,edge,direction),mark={...surface.path};
            recordShotPose(a,surface.part,mark,edge.distance);
            if(surface.part.name!=="ForeL"||mark.zone!=="Body"||!mark.shotPose||mark.shotPose.interior)
              throw Error("invented foreleg interior");
          }
          const hit=ray.intersectObjects(a.meshes)[0];
          if(!hit)throw Error('no surface '+spec.name);
          const {part,path,point}=skinHit(a,hit,direction);
          const impact={...path,path:[],point:point.toArray(),contact:a.root.worldToLocal(hit.point.clone()).toArray(),
            direction:direction.transformDirection(a.root.matrixWorld.clone().invert()).toArray()};
          for(let o=part;o!==a.root;o=o.parent)impact.path.unshift(o.parent.children.indexOf(o));
          recordShotPose(a,part,impact,hit.distance);
          const saved=impact.shotPose;
          if(!saved?.interior||saved.rig!==a.bodyVersion)throw Error('no interior '+spec.name+' '+mode+' '+path.zone);
          const inside=new T.Vector3(...saved.interior).sub(new T.Vector3(...impact.contact));
          if(inside.normalize().dot(direction)<.9999)throw Error('ray drift '+spec.name);
          // Compare deformed vertices after offline inspection, independently
          // of the replay markers. These test samples never enter the save.
          const samples=a.meshes.map(mesh=>{
            const count=mesh.geometry.attributes.position.count;
            return Array.from({length:32},(_,k)=>{
              const j=Math.floor(k*count/32);
              const p=mesh.getVertexPosition(j,new T.Vector3());
              return [j,a.root.worldToLocal(mesh.localToWorld(p)).toArray()];
            });
          });
          sessionStorage[a.bodyVersion+":"+a.impacts.length]=JSON.stringify(samples);
          a.impacts.push(impact);a.zones.push(path.zone);
        }
        if(JSON.stringify(a.impacts[0].shotPose.bones)===JSON.stringify(a.impacts[1].shotPose.bones))
          throw Error('static rig '+spec.name);
        const report=harvest(account,h,a,23);
        if(!report||harvest(account,h,a,23))throw Error('recovery '+spec.name);
        a.root.removeFromParent();a.dispose();
      }
      const raw=JSON.stringify(state);
      if(JSON.stringify(restore(raw).freeHunt.harvests)!==JSON.stringify(account.harvests))throw Error('save drift');
      localStorage['trophy.v2']=raw;
      return account.harvests.map(r=>[r.bodyVersion,r.impacts[0].shotPose.bones.length,r.zones]);
    }""", {"names": names, "bank": bank}), flush=True)
    page.context.set_offline(True)
    page.reload()
    for i, name in enumerate(names):
        page.evaluate("""async i=>{
          const {restore}=await import('./src/game.js');
          const {catalogue}=await import('./src/records.js');
          const {examine}=await import('./src/examine.js');
          const {savedBuilder}=await import('./src/wildlife.js');
          const state=restore(localStorage['trophy.v2']);
          const entry=catalogue(state).find(e=>e.key==='f'+i);
          const builder=await savedBuilder(entry.spec,entry.r.bodyVersion,false);
          window.review=examine(entry,()=>{},builder);
          window.savedImpacts=entry.r.impacts;
        }""", i)
        for cmd, index in [("impact", 0), ("replay", 1), ("previous", 0)]:
            page.tap(f'dialog [data-cmd="{cmd}"]')
            expect(page.locator("dialog .details")).to_contain_text(f"Contact {index+1}/2")
            page.evaluate("""index=>{
              const model=review.model,hit=savedImpacts[index],root=model.root;
              const part=hit.path.reduce((obj,j)=>obj.children[j],root);
              const local=p=>root.worldToLocal(part.localToWorld(p));
              const v=p=>root.position.clone().fromArray(p);
              const close=(a,b)=>{if(a.distanceTo(b)>.0001)throw Error('pose drift '+a.distanceTo(b))};
              close(local(v(hit.point)),v(hit.contact));
              close(local(v(hit.inside)),v(hit.shotPose.interior));
              const samples=JSON.parse(sessionStorage[hit.shotPose.rig+":"+index]);
              samples.forEach((points,k)=>{
                const mesh=model.meshes[k];
                for(const [j,p] of points){
                  const q=mesh.getVertexPosition(j,root.position.clone());
                  close(root.worldToLocal(mesh.localToWorld(q)),v(p));
                }
              });
              const group=root.getObjectByName('Recorded X-ray');
              if(!group.visible||group.children.length<35)throw Error('missing skeleton');
              close(group.children.at(-1).position,v(hit.contact));
              // Test actual pixels at the projected fit, including transparent
              // anatomy compositing. A hidden or undersized marker must fail.
              review.draw();
              const gl=review.renderer.getContext(),p=root.localToWorld(v(hit.contact)).project(review.camera);
              const x=Math.round((p.x+1)*gl.drawingBufferWidth/2),y=Math.round((p.y+1)*gl.drawingBufferHeight/2);
              const pixels=new Uint8Array(16*16*4);
              gl.readPixels(x-8,y-8,16,16,gl.RGBA,gl.UNSIGNED_BYTE,pixels);
              let gold=0;
              for(let i=0;i<pixels.length;i+=4)
                if(pixels[i]>235&&pixels[i+1]>160&&pixels[i+2]<160)gold++;
              if(gold<28)throw Error('contact not visible: '+gold);
            }""", index)
            if index == 1:
                page.screenshot(path=out/(name+".png"))
        page.tap("dialog [data-cmd=fit]")
        expect(page.locator("dialog canvas")).to_have_attribute("data-xray","normal")
        page.tap("dialog [data-cmd=exit]")
        page.wait_for_selector("dialog.examine",state="detached")
        print(name, "offline two-pose inspection passed",flush=True)
    # Carry an older injury into a recorded recovery. Use the same real
    # contacts and archive loader as above, with only the older fields.
    original = page.evaluate("localStorage['trophy.v2']")
    page.set_viewport_size({"width":568,"height":320})
    for variant in ("mixed", "legacy", "single"):
        page.evaluate("""async variant=>{
          const {restore}=await import('./src/game.js');
          const {catalogue}=await import('./src/records.js');
          const {examine}=await import('./src/examine.js');
          const {savedBuilder}=await import('./src/wildlife.js');
          const state=JSON.parse(localStorage['trophy.v2']);
          const r=state.freeHunt.harvests[0];
          if(variant==='single'){r.impacts.pop();r.zones.pop()}
          else {
            delete r.impacts[0].shotPose;
            if(variant==='legacy')delete r.impacts[1].shotPose;
          }
          const entry=catalogue(restore(JSON.stringify(state))).find(e=>e.key==='f0');
          if(JSON.stringify(entry.r.impacts)!==JSON.stringify(r.impacts))throw Error('restore drift');
          const builder=await savedBuilder(entry.spec,entry.r.bodyVersion,false);
          window.review=examine(entry,()=>{},builder);
        }""",variant)
        details = page.locator("dialog .details")
        if variant=="single":
            expect(page.locator("dialog [data-cmd=replay], dialog [data-cmd=previous]")).to_have_count(0)
            page.tap("dialog [data-cmd=impact]")
            expect(details).to_contain_text("Recorded pose · Contact 1/1")
        elif variant=="legacy":
            expect(page.locator("dialog [data-cmd=impact]")).to_have_text("Impact")
            for n in (1,2):
                page.tap("dialog [data-cmd=replay]")
                expect(details).to_contain_text(f"Contact {n}/2")
                expect(details).to_contain_text("Original pose unavailable")
        else:
            for cmd,n in (("impact",1),("replay",2),("previous",1),("previous",2),("replay",1)):
                page.tap(f"dialog [data-cmd={cmd}]")
                expect(details).to_contain_text(f"Contact {n}/2")
                expect(details).to_contain_text("Recorded pose" if n==2 else "Original pose unavailable")
                assert page.evaluate("review.model.root.getObjectByName('Recorded X-ray').visible") == (n==2)
                assert page.locator("dialog").evaluate("d=>d.scrollWidth<=d.clientWidth+2")
                assert page.locator("dialog .notes").evaluate("""panel=>{
                  const box=panel.getBoundingClientRect();
                  return panel.scrollTop===0 &&
                    [...panel.querySelectorAll('.contact-tools button,.details')].every(node=>{
                      const r=node.getBoundingClientRect();
                      return r.top>=box.top && r.bottom<=box.bottom && r.width>0 &&
                        r.left>=box.left && r.right<=box.right && node.scrollWidth<=node.clientWidth+1;
                    });
                }"""),(cmd,n)
                if cmd=="impact":
                    page.screenshot(path=out/"mixed-marker.png")
            page.tap("dialog [data-cmd=fit]")
            expect(details).not_to_contain_text("Contact")
        page.tap("dialog [data-cmd=exit]")
        page.wait_for_selector("dialog.examine",state="detached")
        assert page.evaluate("localStorage['trophy.v2']")==original
        print(variant,"offline record passed",flush=True)
    assert not errors, errors
    browser.close()
