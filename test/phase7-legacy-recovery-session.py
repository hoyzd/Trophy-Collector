"""Private seeded exact Ohio required-harvest reload fixture (software WebGL).
No public route, unseeded campaign completion, or physical device approval.
"""
import os
from pathlib import Path
from playwright.sync_api import sync_playwright, expect
out=Path(os.getenv('PHASE7_LEGACY_RECOVERY_SHOTS','/tmp/phase7-legacy-recovery-review'));out.mkdir(parents=True,exist_ok=True)
with sync_playwright() as p:
    path=os.getenv('PHASE7_CHROMIUM',p.chromium.executable_path if Path(p.chromium.executable_path).exists() else '/usr/bin/chromium')
    browser=p.chromium.launch(executable_path=path,args=['--enable-unsafe-swiftshader','--no-sandbox'])
    page=browser.new_page(viewport={'width':844,'height':390},has_touch=True,is_mobile=True,service_workers='block',device_scale_factor=.75)
    errors=[];page.on('pageerror',lambda e:errors.append(str(e)));page.set_default_timeout(90000)
    page.goto(os.getenv('GAME_URL','http://127.0.0.1:3097/'))
    def enter():
        for selector in ('[data-action=page9]','[data-action=farm]','.depart'):page.locator(selector).first.tap()
        page.wait_for_function("document.querySelector('#ammo')?.textContent")
    setup="""async resume=>{
      const T=await import('./vendor/three.module.min.js');const {play,stop}=await import('./src/hunt.js');
      const {fresh,restore,regions,species}=await import('./src/game.js');const {habitat,calendar}=await import('./src/population.js');
      const {prepare}=await import('./src/buck/model.js');const {loadOhio}=await import('./src/assets.js');
      const {legacyExistingDraft}=await import('./planning/v4LegacyCampaignData.js');
      const {prepareOhioRequiredHarvest}=await import('./src/v4LegacySurveyField.js');
      const {createLegacyFieldProofSession,createLegacyContractEventValidator}=await import('./planning/v4LegacyFieldProof.js');const {evaluateObjective}=await import('./src/v4Objectives.js');
      stop();const state=resume?restore(localStorage.getItem('phase7.test-only.legacy-recovery')):fresh();state.freeHunt.gear[0][0]=3;
      const w=habitat(state.freeHunt,7,regions[7],'7'.repeat(32));
      const resident=resume?w.regions[7].Whitetail.find(a=>a.regionalWound?.hp===0):w.regions[7].Whitetail.find(a=>a.sex==='Female'&&calendar(w).tick-a.born>=24&&a.trip?.site===0&&a.trip.until===undefined&&Number.isFinite(a.trip.span)&&a.trip.speed>0);
      if(!resident)throw Error('Missing exact live resident');
      // Seeded travel fixture: keep an existing valid trip and resident,
      // not a synthetic carcass, contact, proof or objective event.
      if(!resume){w.seconds=299.2;const trip=resident.trip;Object.assign(trip,{wait:24,lane:.18,stop:0,start:w.seconds-trip.span/trip.speed});restore(JSON.stringify(state));}
      const job={...legacyExistingDraft(7).jobs.find(j=>j.id==='ohio.orchard'),readiness:'reviewed'};
      const view={region:7,site:0,reviewed:true,routeKind:'ohio-property'};
      const setup=prepareOhioRequiredHarvest(state,job,view,0,[],regions[7]);if(!setup)throw Error('Private adapter fixture failed');
      const h=setup.hunt,actors=[];
      const [build,scenery]=await Promise.all([prepare(false),loadOhio()]);h.scenery=scenery;h.build=(...args)=>{const a=build(...args);actors.push(a);return a;};
      const session=createLegacyFieldProofSession({state,job,id:'private-ohio-harvest-browser',species,readSite:setup.readSite,evaluateObjective,validateArtifact:()=>false});
      const handle={hunt:h,job,view,gun:0,session,abandon:()=>session.abandon()};
      const fixture={state,actors,session,seed:resident.seed,done:false,proof:null,error:null,saveError:null};window.legacyRecoveryFixture=fixture;
      const field=document.querySelector('#field');field.className='';field.querySelector('.hud h3').textContent='Ohio · private recovery';field.querySelector('#pausePanel').hidden=true;
      for(const id of ['fire','scope','reload'])field.querySelector('#'+id).hidden=false;
      if(!field.querySelector('#recoverAnimal')){const btn=document.createElement('button');btn.id='recoverAnimal';btn.hidden=true;btn.textContent='Recover';field.append(btn);}
      const previous=T.Raycaster.prototype.setFromCamera;
      T.Raycaster.prototype.setFromCamera=function(coords,camera){
        const a=actors.find(x=>x.record===resident&&x.mode&&x.root?.visible&&x.root.parent);
        if(a&&camera?.isPerspectiveCamera&&Math.abs(coords.x)<.01&&Math.abs(coords.y)<.01&&a.torso){
          const point=a.torso.getWorldPosition?a.torso.getWorldPosition(new T.Vector3()):a.root.localToWorld(a.torso.position.clone());camera.lookAt(point);camera.updateMatrixWorld(true);
        }
        return previous.call(this,coords,camera);
      };
      const save=()=>{try{const raw=JSON.stringify(state);restore(raw);localStorage.setItem('phase7.test-only.legacy-recovery',raw);return true;}catch(e){fixture.saveError=String(e);return false;}};
      play(field,h,state,reason=>{fixture.done=true;fixture.error=reason||'';fixture.proof=session.finish();const validate=createLegacyContractEventValidator({species,validateArtifact:()=>false});fixture.verified=fixture.proof?.events.every(e=>validate(state,job,e));},save,()=>null,null,handle);
    }"""
    try:
        enter();page.evaluate(setup,False)
        expect(page.locator('#fire')).to_be_visible();expect(page.locator('#farmButton')).to_be_hidden()
        page.keyboard.press('m');expect(page.locator('#farmMap')).to_be_hidden()
        page.wait_for_function("legacyRecoveryFixture.done || legacyRecoveryFixture.actors.some(a=>a.record?.seed===legacyRecoveryFixture.seed&&a.mode&&a.root?.visible&&a.root.parent)")
        assert not page.evaluate('legacyRecoveryFixture.done')
        page.tap('#binoculars')
        page.wait_for_function("document.querySelector('#inspection').textContent.includes('Whitetail')")
        page.tap('#binoculars')
        for attempt in range(6):
            page.tap('#fire');page.wait_for_timeout(1700)
            status=page.evaluate("""()=>{const f=legacyRecoveryFixture,a=f.actors.find(a=>a.record?.seed===f.seed);return {mode:a?.mode,contacts:a?.impacts?.length,hp:a?.hp,saveError:f.saveError,notice:document.querySelector('#notice')?.textContent}}""")
            print('Actual Ohio virtual field contact attempt',attempt+1,status,flush=True)
            if status['mode']=='down':break
        page.wait_for_function("legacyRecoveryFixture.actors.some(a=>a.record?.seed===legacyRecoveryFixture.seed&&a.mode==='down')",timeout=60000)
        page.tap('#pause');page.tap('#quit');page.wait_for_function('legacyRecoveryFixture.done')
        prior=page.evaluate("""()=>{const f=legacyRecoveryFixture,saved=JSON.parse(localStorage.getItem('phase7.test-only.legacy-recovery'));return {count:saved.freeHunt.harvests.length,wound:saved.freeHunt.wildlife.regions[7].Whitetail.find(a=>a.seed===f.seed)?.regionalWound,saveError:f.saveError}}""")
        assert prior['count']==0 and prior['wound'] and prior['wound']['hp']==0 and not prior['saveError'],prior
        page.reload();enter();page.evaluate(setup,True)
        page.wait_for_function("seed=>legacyRecoveryFixture.actors.some(a=>a.mode==='down'&&a.record?.seed===seed)",arg=prior['wound']['seed'],timeout=60000)
        page.tap('#binoculars');page.wait_for_selector('#recoverAnimal:not([hidden])',timeout=60000)
        page.screenshot(path=out/'reloaded-same-resident.png');page.tap('#recoverAnimal')
        page.wait_for_function('legacyRecoveryFixture.done',timeout=60000)
        result=page.evaluate("""()=>{const f=legacyRecoveryFixture,saved=JSON.parse(localStorage.getItem('phase7.test-only.legacy-recovery'));return {count:saved.freeHunt.harvests.length,report:saved.freeHunt.harvests[0],member:saved.freeHunt.wildlife.regions[7].Whitetail.some(a=>a.seed===f.seed),proof:f.proof,verified:f.verified,error:f.error,saveError:f.saveError}}""")
        assert result['count']==1 and result['verified'] and not result['member'] and not result['error'] and not result['saveError'],result
        report=result['report'];wound=prior['wound'];exact=report['requiredFieldEvidence'];ev=result['proof']['events'][0]
        assert report['genes']['seed']==wound['seed'] and report['impacts']==wound['impacts'] and exact['jobId']==wound['originJob'],result
        assert exact['distanceM']==wound['distance'] and exact['ageMonths']==wound['ageMonths'] and ev['distanceM']==wound['distance'],result
        assert report['requiredFieldConditions']=={'hour':wound['hour'],'weather':wound['weather']},result
        assert not errors,errors
    except Exception:
        print('Page errors',errors,flush=True)
        print('Fixture state',page.evaluate("""()=>{const f=window.legacyRecoveryFixture;return {done:f?.done,error:f?.error,saveError:f?.saveError,notice:document.querySelector('#notice')?.textContent,clock:document.querySelector('#clock')?.textContent,actors:f?.actors.filter(a=>a.record?.seed===f.seed).map(a=>({mode:a.mode,hp:a.hp,visible:a.root.visible,body:a.bodyVersion,settled:a.settled,wound:a.record.regionalWound}))}}"""),flush=True)
        page.screenshot(path=out/'failure.png');raise
    finally:browser.close()
print('Actual private Ohio same-resident downed reload and archive proof passed; no release/device approval')
