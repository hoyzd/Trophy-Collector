"""Private seeded Ohio survey fixture, actual WebGL/binocular dwell and proof.
No reviewed region registration, campaign receipt, or device claim.
"""
import os
from pathlib import Path
from playwright.sync_api import sync_playwright, expect
out=Path(os.getenv("PHASE7_LEGACY_SHOTS","/tmp/phase7-legacy-survey-review"));out.mkdir(parents=True,exist_ok=True)
with sync_playwright() as p:
    path=os.getenv("PHASE7_CHROMIUM",p.chromium.executable_path if Path(p.chromium.executable_path).exists() else "/usr/bin/chromium")
    browser=p.chromium.launch(executable_path=path,args=["--enable-unsafe-swiftshader"])
    page=browser.new_page(viewport={"width":844,"height":390},has_touch=True,is_mobile=True,service_workers="block",device_scale_factor=.75)
    errors=[];page.on("pageerror",lambda e:errors.append(str(e)));page.set_default_timeout(90000)
    page.goto(os.getenv("GAME_URL","http://127.0.0.1:3097/"))
    try:
        for selector in ("[data-action=page9]","[data-action=farm]",".depart"):page.locator(selector).first.tap()
        page.wait_for_function("document.querySelector('#ammo')?.textContent")
        page.evaluate("""async()=>{
          const T=await import('./vendor/three.module.min.js');const {play,stop}=await import('./src/hunt.js');
          const {fresh,restore,regions,species}=await import('./src/game.js');const {habitat}=await import('./src/population.js');
          const {prepare}=await import('./src/buck/model.js');const {loadOhio}=await import('./src/assets.js');
          const {legacyExistingDraft}=await import('./planning/v4LegacyCampaignData.js');
          const {prepareOhioRequiredSurvey}=await import('./src/v4LegacySurveyField.js');
          const {createLegacyFieldProofSession}=await import('./planning/v4LegacyFieldProof.js');const {evaluateObjective}=await import('./src/v4Objectives.js');
          stop();const state=fresh(),w=habitat(state.freeHunt,7,regions[7],'7'.repeat(32));
          // Existing deterministic farm-route fixture: position one real resident
          // on its canonical property trip; never fabricate a sighting or event.
          const resident=w.regions[7].Whitetail[0],trip=resident.trip;w.seconds=299.2;
          Object.assign(trip,{wait:24,lane:.18,stop:0,start:w.seconds-trip.span/trip.speed});
          const job={...legacyExistingDraft(7).jobs[0],readiness:'reviewed'};
          const setup=prepareOhioRequiredSurvey(state,job,{region:7,site:0,reviewed:true,routeKind:'ohio-property'},0,[],regions[7]);
          if(!setup)throw Error('Private adapter fixture failed');
          const h=setup.hunt,actors=[];
          const [build,scenery]=await Promise.all([prepare(false),loadOhio()]);h.scenery=scenery;h.build=(...args)=>{const a=build(...args);actors.push(a);return a;};
          const session=createLegacyFieldProofSession({state,job,id:'private-ohio-browser',species,readSite:setup.readSite,evaluateObjective,validateArtifact:()=>false});
          const handle={hunt:h,job,gun:0,session,clueField:()=>null,abandon:()=>session.abandon()};
          window.legacyFixture={state,actors,session,done:false,proof:null,error:null};
          const field=document.querySelector('#field');field.className='';field.querySelector('.hud h3').textContent='Ohio · test survey';field.querySelector('#pausePanel').hidden=true;
          const previous=T.Raycaster.prototype.setFromCamera;
          T.Raycaster.prototype.setFromCamera=function(coords,camera){
            const a=actors.find(x=>x.record===resident&&x.mode&&x.root?.visible&&x.root.parent);
            if(a&&camera?.isPerspectiveCamera&&Math.abs(coords.x)<.01&&Math.abs(coords.y)<.01&&a.torso){
              const point=a.torso.getWorldPosition?a.torso.getWorldPosition(new T.Vector3()):a.root.localToWorld(a.torso.position.clone());camera.lookAt(point);camera.updateMatrixWorld(true);
            }
            return previous.call(this,coords,camera);
          };
          play(field,h,state,reason=>{legacyFixture.done=true;legacyFixture.error=reason||'';legacyFixture.proof=session.finish();},()=>{restore(JSON.stringify(state));return true;},()=>null,null,handle);
        }""")
        expect(page.locator('#fire')).to_be_hidden();expect(page.locator('#scope')).to_be_hidden()
        page.wait_for_function("legacyFixture.done || legacyFixture.actors.some(a=>a.record&&a.mode&&a.root?.visible&&a.root.parent)")
        assert not page.evaluate("legacyFixture.done"),page.evaluate("({done:legacyFixture.done,error:legacyFixture.error})")
        page.tap('#binoculars')
        page.wait_for_function("legacyFixture.session.progress()?.complete || legacyFixture.done")
        page.screenshot(path=out/'legacy-survey-proof-hud.png')
        page.wait_for_function("legacyFixture.done")
        result=page.evaluate("({error:legacyFixture.error,proof:legacyFixture.proof,harvests:legacyFixture.state.freeHunt.harvests.length})")
        assert not result['error'] and result['harvests']==0,result
        ev=result['proof']['events'][0];assert ev['kind']=='sighting' and ev['site']==0 and ev['source']['dwell']['to']-ev['source']['dwell']['from']>=.65,result
        assert not errors,errors
    except Exception:
        print('Legacy fixture errors:',errors,flush=True)
        print('Legacy fixture state:',page.evaluate("({clock:document.querySelector('#clock')?.textContent,inspection:document.querySelector('#inspection')?.textContent,done:window.legacyFixture?.done,error:window.legacyFixture?.error,progress:window.legacyFixture?.session?.progress(),actors:window.legacyFixture?.actors?.filter(a=>a.record).slice(-6).map(a=>({seed:a.record.seed,visible:a.root.visible,mode:a.mode,x:a.root.position.x,z:a.root.position.z}))})"),flush=True)
        page.screenshot(path=out/'legacy-survey-failure.png');raise
    finally:browser.close()
print('Actual private seeded Ohio rendered survey dwell and field proof verified; no campaign or physical device approval')
