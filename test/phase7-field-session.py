"""Exercise actual staged WebGL field sessions in a disposable test roster.

This is a camera-assisted, partial-roster fixture, NOT a release review,
complete campaign, unseeded hunt, or a physical-device result.
"""
import os
from pathlib import Path
from playwright.sync_api import sync_playwright, expect

out = Path(os.getenv("PHASE7_FIELD_SHOTS", "/tmp/phase7-field-review"))
out.mkdir(parents=True, exist_ok=True)
with sync_playwright() as p:
    path = os.getenv("PHASE7_CHROMIUM",p.chromium.executable_path if Path(p.chromium.executable_path).exists() else "/usr/bin/chromium")
    browser = p.chromium.launch(executable_path=path,args=["--enable-unsafe-swiftshader"])
    page = browser.new_page(viewport={"width":844,"height":390},has_touch=True,is_mobile=True,device_scale_factor=.75,service_workers="block")
    errors = []
    page.on("pageerror",lambda error:errors.append(str(error)))
    page.set_default_timeout(90000)
    page.goto(os.getenv("GAME_URL","http://127.0.0.1:3097/"))
    def action(name):
        page.locator(f'[data-action="{name}"]').first.tap()
    # Acquire actual app field markup using the normal released entry.
    action("page9")
    action("region6")
    action("deploy")
    page.wait_for_function("document.querySelector('#ammo')?.textContent")
    async_setup = """async ([kind,resume])=>{
      const T=await import('./vendor/three.module.min.js');
      const {play,stop}=await import('./src/hunt.js');
      const {fresh,restore,species,regions}=await import('./src/game.js');
      const {fieldBuilder}=await import('./src/wildlife.js');
      const {loadExpansionScenery}=await import('./src/assets.js');
      const {habitat}=await import('./src/population.js');
      const {createExpansionSessionBook,evaluateObjective}=await import('./src/v4ExpansionObjectives.js');
      stop();
      const spec=species.find(s=>s.name==='Mule');
      // Strictly private test array: production registry remains empty.
      if(regions.length===8)regions.push([spec]);
      const state=resume?restore(localStorage.getItem("phase7.test-only.fixture")):fresh();state.freeHunt.gear[0][0]=3;
      habitat(state.freeHunt,8,[spec],"d".repeat(32),true,true);
      const field=document.querySelector('#field');
      field.className='';field.querySelector('.hud h3').textContent='Colorado · test field';field.querySelector('#pausePanel').hidden=true;field.querySelector('#collect').hidden=true;
      for(const id of ['fire','scope','reload'])field.querySelector('#'+id).hidden=false;
      if(!field.querySelector('#fieldShift')){const controls=document.createElement('div');controls.id='fieldShift';controls.hidden=true;controls.innerHTML='<button data-shift="-1">‹</button><button data-shift="1">›</button>';field.append(controls);}
      if(!field.querySelector('#recoverAnimal')){
        const btn=document.createElement('button');btn.id='recoverAnimal';btn.hidden=true;btn.textContent='Recover';
        field.append(btn);
      }
      const observed=[];
      const [build,scenery]=await Promise.all([fieldBuilder([spec],{strict:true}),loadExpansionScenery()]);
      const fixture={kind,observed,done:false,result:null,state,saveOk:true};
      window.phase7FieldFixture=fixture;
      const objective={protect:kind==='sighting'?[spec.name]:[],requirements:[{kind,count:1,distinctBy:'animalId',where:{site:0,species:spec.name}}]};
      const session=createExpansionSessionBook().start({id:'browser-private-'+kind,region:8,sites:[0],objective,assess:s=>evaluateObjective(objective,s)});
      const regionField={id:'colorado',site:0};
      const hunt={free:true,ohio:false,c:8,i:0,expansionField:regionField,...(kind==="sighting"?{}:{requiredExpansionJob:"colorado.private-fixture"}),species:[spec],kit:[],gun:0,time:150,minimum:0,title:'Private integrated field test',scenery,
        build:(...args)=>{const actor=build(...args);observed.push(actor);return actor;}};
      const launch={contract:{region:8,site:0,readiness:'reviewed',survey:kind==='sighting',objective,id:'colorado.private-fixture'},field:regionField,session,equipped:0,roster:[spec.name]};
      // Camera/ray assistance aims at an actual rendered actor's torso. The
      // game still decides occlusion, contact, recovery and objective proof.
      if(!window.phase7RayOriginal)window.phase7RayOriginal=T.Raycaster.prototype.setFromCamera;
      T.Raycaster.prototype.setFromCamera=function(coords,camera){
        const f=window.phase7FieldFixture;
        if(f&&camera?.isPerspectiveCamera)f.cameraX=camera.position.x;
        const candidates=f?.observed.filter(a=>a.root?.parent&&a.root.visible&&a.spec&&a.record&&a.mode&&!a.paid&&(f.kind==='harvest'||a.mode!=='down'))??[];
        candidates.sort((a,b)=>a.root.position.distanceTo(camera.position)-b.root.position.distanceTo(camera.position));
        const active=candidates.filter(a=>a.mode!=='down');
        const actor=f?.kind==='harvest'?(candidates.find(a=>a.mode==='down')??active.find(a=>a.record.seed===f.preferredSeed)??active[Math.floor(performance.now()/2500)%Math.max(1,active.length)]):active[Math.floor(performance.now()/1500)%Math.max(1,active.length)];
        if(actor&&f)f.lastRayActor={seed:actor.record.seed,x:actor.root.position.x,z:actor.root.position.z,mode:actor.mode,hp:actor.hp,target:actor.target};
        if(actor&&actor.torso&&camera?.isPerspectiveCamera&&Math.abs(coords.x)<.01&&Math.abs(coords.y)<.01){
          const point=actor.torso.getWorldPosition?actor.torso.getWorldPosition(new T.Vector3()):actor.root.localToWorld(actor.torso.position.clone());
          camera.lookAt(point);camera.updateMatrixWorld(true);
        }
        return window.phase7RayOriginal.call(this,coords,camera);
      };
      const save=()=>{
        try{const raw=JSON.stringify(state);restore(raw);localStorage.setItem('phase7.test-only.fixture',raw);return true;}
        catch(error){fixture.saveOk=false;fixture.saveError=String(error);return false;}
      };
      fixture.session=session;
      play(field,hunt,state,(reason)=>{fixture.done=true;fixture.error=reason||"";fixture.result=session.completedResult();},save,()=>null,launch);
    }"""
    try:
        page.evaluate(async_setup,["sighting",False])
        expect(page.locator("#fire")).to_be_hidden()
        expect(page.locator("#scope")).to_be_hidden()
        page.wait_for_function("phase7FieldFixture.done || phase7FieldFixture.observed.some(a=>a.spec&&a.root.parent)")
        assert not page.evaluate("phase7FieldFixture.done"),page.evaluate("({error:phase7FieldFixture.error,saveError:phase7FieldFixture.saveError})")
        expect(page.locator("#fieldShift")).to_be_visible()
        move=page.locator('#fieldShift [data-shift="1"]').bounding_box()
        page.mouse.move(move["x"]+move["width"]/2,move["y"]+move["height"]/2)
        page.mouse.down();page.wait_for_timeout(650);page.mouse.up()
        page.screenshot(path=out/"survey-field-entry.png")
        page.tap("#binoculars")
        page.wait_for_function("phase7FieldFixture.session.progress()?.complete || phase7FieldFixture.done",timeout=90000)
        page.screenshot(path=out/"survey-proof-hud.png")
        page.wait_for_function("phase7FieldFixture.done")
        sight=page.evaluate("({result:phase7FieldFixture.result,error:phase7FieldFixture.error,saveOk:phase7FieldFixture.saveOk,saveError:phase7FieldFixture.saveError,cameraX:phase7FieldFixture.cameraX})")
        assert sight["cameraX"]>0,sight
        assert sight["saveOk"] and not sight["error"] and sight["result"]["complete"],sight
        assert len(sight["result"]["proof"]["events"])==1,sight
        page.evaluate(async_setup,["harvest",False])
        page.wait_for_function("phase7FieldFixture.done || phase7FieldFixture.observed.some(a=>a.spec&&a.root.parent)")
        assert not page.evaluate("phase7FieldFixture.done"),page.evaluate("({error:phase7FieldFixture.error,saveError:phase7FieldFixture.saveError})")
        # Confirm an actual unobstructed resident with real glass before firing.
        # Camera assistance alone cannot choose through terrain cover.
        page.tap("#binoculars")
        page.wait_for_function("document.querySelector('#inspection').textContent.includes('Mule') && phase7FieldFixture.lastRayActor?.seed")
        page.evaluate("phase7FieldFixture.preferredSeed=phase7FieldFixture.lastRayActor.seed")
        page.tap("#binoculars")
        for attempt in range(8):
            page.tap("#fire")
            page.wait_for_timeout(1400)
            observed = page.evaluate("""()=>({notice:document.querySelector('#notice')?.textContent,ammo:document.querySelector('#ammo')?.textContent,
                selection:phase7FieldFixture.lastRayActor,actors:phase7FieldFixture.observed.filter(a=>a.record&&a.mode).map(a=>({seed:a.record.seed,hp:a.hp,mode:a.mode,contacts:a.impacts?.length}))})""")
            print("Actual virtual field attempt",attempt+1,observed,flush=True)
            if any(a["mode"]=="down" for a in observed["actors"]):
                break
            # Preserve genuine contact; if the current selection has no real
            # contact, allow another natural encounter instead of forcing a hit.
            if not any(a.get("contacts") for a in observed["actors"]):
                page.evaluate("phase7FieldFixture.preferredSeed=null")
        page.wait_for_function("phase7FieldFixture.observed.some(a=>a.mode==='down')",timeout=60000)
        # Abandon the actual rendered field before recovery, then reload the
        # exact privately persisted wound. No synthetic hit or corpse data.
        page.tap("#pause")
        page.tap("#quit")
        page.wait_for_function("phase7FieldFixture.done")
        prior=page.evaluate("""()=>{
          const saved=JSON.parse(localStorage.getItem('phase7.test-only.fixture'));
          const wounded=saved.freeHunt.wildlife.regions[8].Mule.find(a=>a.regionalWound?.hp===0);
          return {wound:wounded?.regionalWound,count:saved.freeHunt.harvests.length};
        }""")
        assert prior["count"]==0 and prior["wound"] and prior["wound"]["hp"]==0,prior
        page.reload()
        action("page9");action("region6");action("deploy")
        page.wait_for_function("document.querySelector('#ammo')?.textContent")
        page.evaluate(async_setup,["harvest",True])
        page.wait_for_function("seed=>phase7FieldFixture.observed.some(a=>a.mode==='down'&&a.record?.seed===seed)",arg=prior["wound"]["seed"],timeout=60000)
        page.tap("#binoculars")
        page.wait_for_selector("#recoverAnimal:not([hidden])",timeout=60000)
        page.screenshot(path=out/"recovery-proof-hud.png")
        page.tap("#recoverAnimal")
        page.wait_for_function("phase7FieldFixture.done",timeout=60000)
        result=page.evaluate("""()=>{
          const f=phase7FieldFixture,saved=JSON.parse(localStorage.getItem('phase7.test-only.fixture'));
          return {report:saved.freeHunt.harvests[0],count:saved.freeHunt.harvests.length,result:f.result,error:f.error,
            saveOk:f.saveOk,saveError:f.saveError,membership:saved.freeHunt.wildlife.regions[8].Mule.map(a=>a.seed)};
        }""")
        assert result["saveOk"] and not result["error"] and result["count"]==1 and result["result"]["complete"],result
        assert result["report"]["c"]==8 and result["report"]["site"]==0 and result["report"]["impacts"]
        assert result["report"]["genes"]["seed"]==prior["wound"]["seed"],result
        assert result["report"]["impacts"]==prior["wound"]["impacts"],result
        evidence=result["report"]["requiredFieldEvidence"]
        assert evidence["animalId"]==prior["wound"]["seed"] and evidence["jobId"]==prior["wound"]["originJob"],result
        assert evidence["distanceM"]==prior["wound"]["distance"] and evidence["ageMonths"]==prior["wound"]["ageMonths"],result
        assert evidence["observedAtTick"]==evidence["born"]+evidence["ageMonths"],result
        assert result["report"]["requiredFieldConditions"]=={"hour":prior["wound"]["hour"],"weather":prior["wound"]["weather"]},result
        assert result["report"]["genes"]["seed"] not in result["membership"]
        assert not errors,errors
    except Exception:
        print("Page errors:",errors,flush=True)
        try:
            print("Fixture state:",page.evaluate("""()=>{
              const f=window.phase7FieldFixture;return {clock:document.querySelector('#clock')?.textContent,notice:document.querySelector('#notice')?.textContent,
                inspection:document.querySelector('#inspection')?.textContent,done:f?.done,error:f?.error,saveError:f?.saveError,
                progress:f?.session?.progress(),selection:f?.lastRayActor,ammo:document.querySelector('#ammo')?.textContent,glass:document.querySelector('#binoculars')?.getAttribute('aria-pressed'),actors:f?.observed?.filter(a=>a.record&&a.mode).slice(-12).map(a=>({mode:a.mode,target:a.target,contacts:a.impacts?.length,visible:a.root?.visible,site:a.record?.regionalWound?.site,
                  parent:!!a.root?.parent,x:a.root?.position.x,z:a.root?.position.z,hp:a.hp,settled:a.settled,seed:a.record?.seed}))};
            }"""),flush=True)
        except Exception as diagnostic:
            print("Diagnostic unavailable:",diagnostic,flush=True)
        page.screenshot(path=out/"failure.png")
        raise
    finally:
        browser.close()
print("Actual camera-assisted staged field sighting and recovered resident verified; not a release or device test")
