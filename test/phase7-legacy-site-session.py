"""Actual private seeded Reserve authored-site field and real survey witness.
Candidate geometry/rig proof only, no campaign unlock or device approval.
"""
import os
from pathlib import Path
from playwright.sync_api import sync_playwright, expect
out=Path(os.getenv("PHASE7_LEGACY_SITE_SHOTS","/tmp/phase7-legacy-site-review"));out.mkdir(parents=True,exist_ok=True)
with sync_playwright() as p:
    path=os.getenv("PHASE7_CHROMIUM",p.chromium.executable_path if Path(p.chromium.executable_path).exists() else "/usr/bin/chromium")
    browser=p.chromium.launch(executable_path=path,args=["--enable-unsafe-swiftshader"])
    page=browser.new_page(viewport={"width":844,"height":390},has_touch=True,is_mobile=True,service_workers="block",device_scale_factor=.75)
    errors=[];page.on("pageerror",lambda e:errors.append(str(e)));page.on("console",lambda m:print(m.text,flush=True) if m.text.startswith("Private Reserve:") else None);page.set_default_timeout(120000)
    page.goto(os.getenv("GAME_URL","http://127.0.0.1:3097/"))
    try:
        for selector in ("[data-action=page9]","[data-action=farm]",".depart"):page.locator(selector).first.tap()
        page.wait_for_function("document.querySelector('#ammo')?.textContent")
        print("Private Reserve: actual old field markup ready",flush=True)
        page.evaluate("""async()=>{
          const T=await import('./vendor/three.module.min.js');const {play,stop}=await import('./src/hunt.js');const {world}=await import('./src/world.js');
          const {fresh,restore,regions,species}=await import('./src/game.js');const {habitat}=await import('./src/population.js');const {fieldBuilder}=await import('./src/wildlife.js');
          const {reserveLandmarkScene}=await import('./src/v4ReserveLandmarks.js');const {legacyAuthoredSiteCandidate}=await import('./src/v4LegacyAuthoredSites.js');
          const {legacyExistingDraft}=await import('./planning/v4LegacyCampaignData.js');const {prepareRegionalRequiredSurvey}=await import('./src/v4LegacySurveyField.js');
          const {createLegacyFieldProofSession}=await import('./planning/v4LegacyFieldProof.js');const {evaluateObjective}=await import('./src/v4Objectives.js');stop();
          console.log('Private Reserve: old renderer stopped');const state=fresh(),roster=regions[6].filter(s=>s.name==='Whitetail');habitat(state.freeHunt,6,regions[6],'6'.repeat(32));
          const job={...legacyExistingDraft(6).jobs[0],readiness:'reviewed'},label='Fallen timber',candidate=legacyAuthoredSiteCandidate(6,0,label);
          // Measure the exact real authored source scene/camera in private test
          // context; this is not a shipped approved review registry.
          const scene=new T.Scene(),base=world(scene,6,0,false,undefined,true);
          const clearSightline=(w,o,t)=>{const a=new T.Vector3(o.x,o.y,o.z),v=new T.Vector3(t.x,t.y,t.z).sub(a),dist=v.length();return dist>0&&!w.blocked(new T.Raycaster(a,v.normalize()),Math.max(0,dist-.03));};
          const layer=reserveLandmarkScene(scene,base,0,label,{clearSightline});if(!layer?.sightlineChecked)throw Error('Actual authored view unavailable');
          const view={routeKind:'legacy-authored',reviewed:true,region:6,site:0,label,mission:0,cover:null,viewpointId:candidate.viewpointId,siteRevision:candidate.revision,revision:'private-reserve-view',poseRevision:'private-pose',half:base.habitat.half,far:base.habitat.far,pose:{...layer.pose,checkedSightline:true}};
          layer.dispose();console.log('Private Reserve: actual authored pose measured');const setup=prepareRegionalRequiredSurvey(state,job,view,0,[],roster,label);if(!setup)throw Error('Private route adapter failed');
          const h=setup.hunt,actors=[];const build=await fieldBuilder(roster,{strict:true});console.log('Private Reserve: private actual whitetail rig loaded');h.build=(...args)=>{const a=build(...args);actors.push(a);return a;};
          const session=createLegacyFieldProofSession({state,job,id:'private-reserve-browser',species,readSite:setup.readSite,evaluateObjective,validateArtifact:()=>false});
          const handle={hunt:h,job,view,gun:0,session,clueField:()=>null,abandon:()=>session.abandon()};window.legacySiteFixture={state,actors,session,done:false,proof:null,error:null};
          const field=document.querySelector('#field');field.className='';field.querySelector('.hud h3').textContent='Reserve · authored test site';field.querySelector('#pausePanel').hidden=true;if(field.querySelector('#farmButton'))field.querySelector('#farmButton').hidden=true;
          const previous=T.Raycaster.prototype.setFromCamera;
          T.Raycaster.prototype.setFromCamera=function(coords,camera){
            const a=actors.find(x=>x.record&&x.spec?.name==='Whitetail'&&x.mode&&x.root?.visible&&x.root.parent);
            if(a&&camera?.isPerspectiveCamera&&Math.abs(coords.x)<.01&&Math.abs(coords.y)<.01&&a.torso){const point=a.torso.getWorldPosition?a.torso.getWorldPosition(new T.Vector3()):a.root.localToWorld(a.torso.position.clone());camera.lookAt(point);camera.updateMatrixWorld(true);}
            return previous.call(this,coords,camera);
          };
          console.log('Private Reserve: entering actual field');play(field,h,state,reason=>{legacySiteFixture.done=true;legacySiteFixture.error=reason||'';legacySiteFixture.proof=session.finish();},()=>{restore(JSON.stringify(state));return true;},()=>null,null,handle);console.log('Private Reserve: actual field entered');
        }""")
        expect(page.locator('#fire')).to_be_hidden();expect(page.locator('#scope')).to_be_hidden()
        page.wait_for_function("legacySiteFixture.done || legacySiteFixture.actors.some(a=>a.record&&a.spec?.name==='Whitetail'&&a.mode&&a.root?.visible&&a.root.parent)")
        assert not page.evaluate("legacySiteFixture.done"),page.evaluate("({error:legacySiteFixture.error})")
        page.screenshot(path=out/'reserve-authored-entry.png');page.tap('#binoculars')
        page.wait_for_function("legacySiteFixture.session.progress()?.complete || legacySiteFixture.done")
        page.screenshot(path=out/'reserve-authored-proof.png');page.wait_for_function("legacySiteFixture.done")
        result=page.evaluate("({error:legacySiteFixture.error,proof:legacySiteFixture.proof,harvests:legacySiteFixture.state.freeHunt.harvests.length})")
        assert not result['error'] and result['harvests']==0,result
        ev=result['proof']['events'][0];assert ev['kind']=='sighting' and ev['region']==6 and ev['site']==0 and ev['source']['dwell']['to']-ev['source']['dwell']['from']>=.65,result
        assert not errors,errors
    except Exception:
        print('Legacy authored site errors:',errors,flush=True)
        print('Legacy authored site fixture:',page.evaluate("({clock:document.querySelector('#clock')?.textContent,inspection:document.querySelector('#inspection')?.textContent,done:window.legacySiteFixture?.done,error:window.legacySiteFixture?.error,progress:window.legacySiteFixture?.session?.progress(),actors:window.legacySiteFixture?.actors?.filter(a=>a.record).slice(-8).map(a=>({name:a.spec?.name,visible:a.root.visible,mode:a.mode,x:a.root.position.x,z:a.root.position.z}))})"),flush=True)
        page.screenshot(path=out/'reserve-authored-failure.png');raise
    finally:browser.close()
print('Actual private Reserve authored physical site and sustained rendered survey witness verified; no release or device approval')
