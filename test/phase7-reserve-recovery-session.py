"""Private staged Reserve authored-site manual recovery/reload test.
Actual software WebGL, camera assisted; no reviewed public region unlock.
"""
import json,os
from pathlib import Path
from playwright.sync_api import sync_playwright, expect
out=Path(os.getenv('PHASE7_LEGACY_SITE_RECOVERY_SHOTS','/tmp/phase7-reserve-recovery-review'));out.mkdir(parents=True,exist_ok=True)
with sync_playwright() as p:
    path=os.getenv('PHASE7_CHROMIUM',p.chromium.executable_path if Path(p.chromium.executable_path).exists() else '/usr/bin/chromium')
    browser=p.chromium.launch(executable_path=path,args=['--enable-unsafe-swiftshader','--no-sandbox'])
    page=browser.new_page(viewport={'width':844,'height':390},has_touch=True,is_mobile=True,service_workers='block',device_scale_factor=float(os.getenv("PHASE7_DEVICE_SCALE",".5")))
    errors=[];page.on('pageerror',lambda e:(errors.append(str(e)),print('Actual browser error:',str(e),flush=True)));page.on('console',lambda m:print(m.text,flush=True) if m.text.startswith('Reserve fixture:') else None);page.set_default_timeout(180000)
    page.goto(os.getenv('GAME_URL','http://127.0.0.1:3097/'))
    markup_cache=[]
    def enter():
        if not markup_cache:
            # Only the ordinary source markup is needed; defer its GLB
            # requests while capturing the real app-created field controls.
            # The later private field loads all its actual assets normally.
            pattern='**/*.glb'
            page.route(pattern,lambda route:None)
            for selector in ('[data-action=page9]','[data-action=region6]','[data-action=deploy]'):page.locator(selector).first.tap()
            page.wait_for_selector('#field',state='attached')
            markup_cache.append(page.locator('#field').evaluate('el=>el.outerHTML'))
            page.goto(os.getenv('GAME_URL','http://127.0.0.1:3097/'),wait_until='domcontentloaded')
            page.unroute(pattern)
        page.wait_for_selector('[data-action=page9]')
        page.evaluate("html=>{document.body.className='playing';document.querySelector('main').innerHTML=html;}",markup_cache[0])
        print('Reserve fixture: actual app field controls captured/reused, ordinary renderer not loaded',flush=True)
    setup="""async resume=>{
      const T=await import('./vendor/three.module.min.js');const {play,stop}=await import('./src/hunt.js');const {world}=await import('./src/world.js');
      const {randomStream}=await import('./src/dna.js');const {concealedVisitorEntry,visitorOutsideView}=await import('./src/v4Habitat.js');
      const {fresh,restore,regions,species}=await import('./src/game.js');const {habitat}=await import('./src/population.js');const {fieldBuilder,loadHistoricalWoundBuilders}=await import('./src/wildlife.js');
      const {reserveLandmarkScene}=await import('./src/v4ReserveLandmarks.js');const {legacyAuthoredSiteCandidate}=await import('./src/v4LegacyAuthoredSites.js');
      const {legacyExistingDraft}=await import('./planning/v4LegacyCampaignData.js');const {prepareRegionalRequiredHarvest}=await import('./src/v4LegacySurveyField.js');
      const {createLegacyFieldProofSession,createLegacyContractEventValidator}=await import('./planning/v4LegacyFieldProof.js');const {evaluateObjective}=await import('./src/v4Objectives.js');stop();
      console.log('Reserve fixture: runtime modules ready, creating actual state');const state=resume?restore(localStorage.getItem('phase7.test-only.reserve-recovery')):fresh();state.freeHunt.gear[0][0]=3;
      const roster=regions[6].filter(s=>s.name==='Whitetail'),w=habitat(state.freeHunt,6,regions[6],'6'.repeat(32));
      const prior=resume?w.regions[6].Whitetail.find(a=>a.regionalWound?.hp===0):null;
      const job={...legacyExistingDraft(6).jobs.find(j=>j.id==='reserve.stand-return'),readiness:'reviewed'},label='Fallen timber',candidate=legacyAuthoredSiteCandidate(6,0,label);
      const scene=new T.Scene(),base=world(scene,6,0,false,undefined,true);
      const clearSightline=(world,o,t)=>{const a=new T.Vector3(o.x,o.y,o.z),v=new T.Vector3(t.x,t.y,t.z).sub(a),dist=v.length();return dist>0&&!world.blocked(new T.Raycaster(a,v.normalize()),Math.max(0,dist-.03));};
      const layer=reserveLandmarkScene(scene,base,0,label,{clearSightline});if(!layer?.sightlineChecked)throw Error('Actual authored view unavailable');
      const view={routeKind:'legacy-authored',reviewed:true,region:6,site:0,label,mission:0,cover:null,viewpointId:candidate.viewpointId,siteRevision:candidate.revision,revision:'private-reserve-view',poseRevision:'private-pose',half:base.habitat.half,far:base.habitat.far,pose:{...layer.pose,checkedSightline:true}};
      // Choose a reproducible, genuine natural encounter RNG stream.
      // Use the *same* concealed-entry rule and actual physical scene to
      // find a first entry outside the initial frustum but with a clear
      // panned sightline. Do not inject position, impact, or actor evidence.
      let encounterSeed=null;
      if(!resume){const physical=layer.world,origin={x:view.pose.x,y:view.pose.y,z:view.pose.z},observer={...origin,yaw:view.pose.yaw,fov:43,aspect:844/390};
        const clear=(x,z)=>!physical.water(x,z)&&!physical.obstacles.some(o=>Math.hypot(x-o.x,z-o.z)<o.r+1.2);
        const hidden=(x,z)=>visitorOutsideView({x,z},observer,1.7)||[[0,.55],[-1.7*.65,1.35],[1.7*.65,2.2]].every(([dx,y])=>!clearSightline(physical,origin,{x:x+dx,y:physical.height(x+dx,z)+y,z}));
        for(let i=0;i<200;i++){const seed='private-reserve-encounter-'+i,entry=concealedVisitorEntry(physical.habitat,randomStream(seed),clear,hidden);
          if(entry&&visitorOutsideView(entry,observer,1.7)&&clearSightline(physical,origin,{x:entry.x,y:physical.height(entry.x,entry.z)+1,z:entry.z})){encounterSeed=seed;break;}}
        console.log('Reserve fixture: deterministic natural entry stream '+encounterSeed);
      }
      layer.dispose();console.log('Reserve fixture: actual authored view measured');const setup=prepareRegionalRequiredHarvest(state,job,view,0,[],roster,label);if(!setup)throw Error('Private authored recovery adapter failed');
      const h=setup.hunt,actors=[],build=await fieldBuilder(roster,{strict:true});
      h.woundBuilders=await loadHistoricalWoundBuilders(state.freeHunt,6,job.site,roster,{originJob:job.id,gun:h.gun});console.log('Reserve fixture: real Whitetail mesh ready');h.build=(...args)=>{const a=build(...args);actors.push(a);return a;};
      const session=createLegacyFieldProofSession({state,job,id:'private-reserve-recovery-browser',species,readSite:setup.readSite,evaluateObjective,validateArtifact:()=>false});
      const handle={hunt:h,job,view,gun:0,session,abandon:()=>session.abandon()};
      const f={state,actors,session,seed:prior?.seed,done:false,proof:null,error:null,saveError:null};window.reserveRecoveryFixture=f;
      const log=setInterval(()=>{if(f.done){clearInterval(log);return;}console.log('Reserve fixture: field status '+JSON.stringify({clock:document.querySelector('#clock')?.textContent,notice:document.querySelector('#notice')?.textContent,actors:actors.filter(a=>a.record&&a.root?.parent).map(a=>({mode:a.mode,visible:a.root.visible})),saveError:f.saveError,glass:document.querySelector('#field')?.classList.contains('glassing'),ammo:document.querySelector('#ammo')?.textContent,paused:!document.querySelector('#pausePanel')?.hidden}));},5000);
      const field=document.querySelector('#field');field.className='';field.querySelector('.hud h3').textContent='Reserve · private recovery';field.querySelector('#pausePanel').hidden=true;if(field.querySelector('#farmButton'))field.querySelector('#farmButton').hidden=true;
      for(const id of ['fire','scope','reload'])field.querySelector('#'+id).hidden=false;
      if(!field.querySelector('#recoverAnimal')){const btn=document.createElement('button');btn.id='recoverAnimal';btn.hidden=true;btn.textContent='Recover';field.append(btn);}
      const previous=T.Raycaster.prototype.setFromCamera;T.Raycaster.prototype.setFromCamera=function(coords,camera){
        const candidates=actors.filter(a=>a.record&&a.mode&&a.root?.visible&&a.root.parent&&!a.paid);
        const a=f.seed?candidates.find(a=>a.record.seed===f.seed):candidates[Math.floor(performance.now()/1500)%Math.max(1,candidates.length)];
        if(a&&camera?.isPerspectiveCamera&&Math.abs(coords.x)<.01&&Math.abs(coords.y)<.01&&a.torso){f.camera=camera;const point=a.torso.getWorldPosition?a.torso.getWorldPosition(new T.Vector3()):a.root.localToWorld(a.torso.position.clone());camera.lookAt(point);camera.updateMatrixWorld(true);f.lastRay=a.record.seed;}
        return previous.call(this,coords,camera);
      };
      const save=()=>{try{const raw=JSON.stringify(state);restore(raw);localStorage.setItem('phase7.test-only.reserve-recovery',raw);return true;}catch(e){f.saveError=String(e);return false;}};
      console.log('Reserve fixture: entering actual staged game field');play(field,h,state,reason=>{f.done=true;f.error=reason||'';f.proof=session.finish();const validate=createLegacyContractEventValidator({species,validateArtifact:()=>false});f.verified=f.proof?.events.every(e=>validate(state,job,e));},save,()=>null,null,handle);if(encounterSeed)Math.random=randomStream(encounterSeed);console.log('Reserve fixture: actual field entered');
    }"""
    try:
        enter();page.evaluate(setup,False);expect(page.locator('#fire')).to_be_visible()
        page.wait_for_function("reserveRecoveryFixture.done || reserveRecoveryFixture.actors.some(a=>a.record&&a.mode&&a.root?.visible&&a.root.parent)")
        assert not page.evaluate('reserveRecoveryFixture.done')
        print('Reserve fixture: actual resident arrived',flush=True)
        page.tap('#binoculars');page.wait_for_function("document.querySelector('#inspection').textContent.includes('Whitetail') && reserveRecoveryFixture.lastRay")
        page.evaluate('reserveRecoveryFixture.seed=reserveRecoveryFixture.lastRay');print('Reserve fixture: actual resident visible through optics',flush=True);page.tap('#binoculars')
        page.wait_for_function("!document.querySelector('#field').classList.contains('glassing')")
        for attempt in range(5):
            before_ammo=page.locator('#ammo').inner_text();page.tap('#fire')
            page.wait_for_function("ammo=>document.querySelector('#ammo').textContent!==ammo || reserveRecoveryFixture.actors.some(a=>a.record?.seed===reserveRecoveryFixture.seed&&a.mode==='down')",arg=before_ammo,timeout=45000)
            page.wait_for_timeout(800)
            status=page.evaluate("""()=>{const f=reserveRecoveryFixture,a=f.actors.find(a=>a.record?.seed===f.seed);return {mode:a?.mode,contacts:a?.impacts?.length,hp:a?.hp,saveError:f.saveError,notice:document.querySelector('#notice')?.textContent}}""")
            print('Actual Reserve virtual field contact attempt',attempt+1,status,flush=True)
            if status['mode']=='down':break
            # Let the real game clock clear its cooldown; not a wall-time
            # shortcut or a fabricated contact when software frames are slow.
            left=page.evaluate("Number(document.querySelector('#clock').textContent.match(/(\\d+)s$/)?.[1]??0)")
            page.wait_for_function("left=>Number(document.querySelector('#clock').textContent.match(/(\\d+)s$/)?.[1]??0)<=left-2",arg=left,timeout=120000)
        page.wait_for_function("reserveRecoveryFixture.actors.some(a=>a.record?.seed===reserveRecoveryFixture.seed&&a.mode==='down'&&a.settled===true)",timeout=60000)
        before_pose=page.evaluate("()=>{const f=reserveRecoveryFixture,a=f.actors.find(a=>a.record?.seed===f.seed);return {position:a.root.position.toArray(),rotation:a.root.rotation.toArray(),bones:(()=>{const bones=[];a.root.traverse(o=>{if(o.isBone)bones.push([o.name,...o.position.toArray(),...o.quaternion.toArray()]);});return bones;})()}}")
        page.tap('#pause');page.wait_for_selector('#pausePanel:not([hidden])');page.tap('#quit');page.wait_for_function('reserveRecoveryFixture.done');print('Reserve fixture: left before recovery',flush=True)
        prior=page.evaluate("""()=>{const f=reserveRecoveryFixture,saved=JSON.parse(localStorage.getItem('phase7.test-only.reserve-recovery'));return {count:saved.freeHunt.harvests.length,legacyShedSites:saved.freeHunt.wildlife.legacyShedSites,wound:saved.freeHunt.wildlife.regions[6].Whitetail.find(a=>a.seed===f.seed)?.regionalWound,saveError:f.saveError}}""")
        assert prior['count']==0 and prior['legacyShedSites']=={'6':1} and prior['wound'] and prior['wound'].get('settledPose') and prior['wound']['hp']==0 and not prior['saveError'],prior
        (out/'actual-pre-recovery-wound.json').write_text(json.dumps(prior,indent=2))
        page.reload();enter();page.evaluate(setup,True)
        page.wait_for_function("seed=>reserveRecoveryFixture.actors.some(a=>a.mode==='down'&&a.record?.seed===seed)",arg=prior['wound']['seed'],timeout=60000)
        restored_pose=page.evaluate("seed=>{const a=reserveRecoveryFixture.actors.find(a=>a.record?.seed===seed);return {settled:a.settled,position:a.root.position.toArray(),rotation:a.root.rotation.toArray(),bones:(()=>{const bones=[];a.root.traverse(o=>{if(o.isBone)bones.push([o.name,...o.position.toArray(),...o.quaternion.toArray()]);});return bones;})()}}",prior['wound']['seed'])
        assert restored_pose['settled'] and all(abs(x-y)<.00002 for x,y in zip(before_pose['position'],restored_pose['position']))
        assert before_pose['rotation'][3]==restored_pose['rotation'][3]
        assert all(abs(__import__('math').atan2(__import__('math').sin(x-y),__import__('math').cos(x-y)))<.00002 for x,y in zip(before_pose['rotation'][:3],restored_pose['rotation'][:3]))
        assert len(before_pose['bones'])==len(restored_pose['bones'])
        assert all(a[0]==b[0] and all(abs(x-y)<.00002 for x,y in zip(a[1:],b[1:])) for a,b in zip(before_pose['bones'],restored_pose['bones']))
        (out/'actual-settled-pose-comparison.json').write_text(json.dumps({'before':before_pose,'restored':restored_pose},indent=2))
        page.tap('#binoculars');page.wait_for_selector('#recoverAnimal:not([hidden])',timeout=120000)
        # Do not alter the rendering camera after the genuine control appears.
        # A screenshot here documents the recovery control, not animal art.
        page.screenshot(path=out/'reloaded-authored-recovery-control.png')
        for touch_attempt in range(3):
            if page.evaluate('reserveRecoveryFixture.session.progress()?.complete || reserveRecoveryFixture.done'):break
            page.wait_for_selector('#recoverAnimal:not([hidden])',timeout=60000)
            page.tap('#recoverAnimal');page.wait_for_timeout(800)
            print('Actual Reserve touch recovery attempt',touch_attempt+1,page.evaluate("({progress:reserveRecoveryFixture.session.progress()?.complete,notice:document.querySelector('#notice').textContent,saveError:reserveRecoveryFixture.saveError})"),flush=True)
        page.wait_for_function('reserveRecoveryFixture.session.progress()?.complete || reserveRecoveryFixture.done',timeout=120000)
        archive=page.evaluate("""()=>{const f=reserveRecoveryFixture,saved=JSON.parse(localStorage.getItem('phase7.test-only.reserve-recovery'));return {count:saved.freeHunt.harvests.length,legacyShedSites:saved.freeHunt.wildlife.legacyShedSites,report:saved.freeHunt.harvests[0],member:saved.freeHunt.wildlife.regions[6].Whitetail.some(a=>a.seed===f.seed),saveError:f.saveError}}""")
        assert archive['count']==1 and archive['legacyShedSites']=={'6':1} and not archive['member'] and not archive['saveError'],archive
        (out/'actual-recovery-archive.json').write_text(json.dumps(archive,indent=2))
        wound=prior['wound'];report=archive['report'];exact=report['requiredFieldEvidence']
        assert report['genes']['seed']==wound['seed'] and report['impacts']==wound['impacts'] and exact['jobId']==wound['originJob'],archive
        assert exact['distanceM']==wound['distance'] and exact['ageMonths']==wound['ageMonths'] and report['requiredFieldConditions']=={'hour':wound['hour'],'weather':wound['weather']},archive
        print('Reserve fixture: exact original resident archive persisted and objective complete; awaiting final runtime proof',flush=True)
        page.wait_for_function('reserveRecoveryFixture.done',timeout=120000)
        result=page.evaluate("""()=>{const f=reserveRecoveryFixture,saved=JSON.parse(localStorage.getItem('phase7.test-only.reserve-recovery'));return {count:saved.freeHunt.harvests.length,legacyShedSites:saved.freeHunt.wildlife.legacyShedSites,report:saved.freeHunt.harvests[0],member:saved.freeHunt.wildlife.regions[6].Whitetail.some(a=>a.seed===f.seed),proof:f.proof,verified:f.verified,error:f.error,saveError:f.saveError}}""")
        assert result['count']==1 and result['legacyShedSites']=={'6':1} and result['verified'] and not result['member'] and not result['error'] and not result['saveError'],result
        report=result['report'];wound=prior['wound'];exact=report['requiredFieldEvidence'];ev=result['proof']['events'][0]
        assert wound['siteRevision']=='reserve-authored-landmark-1' and wound['viewpointId']=='reserve.woodland-reserve' and report['c']==6 and report['site']==0,result
        assert report['genes']['seed']==wound['seed'] and report['impacts']==wound['impacts'] and exact['jobId']==wound['originJob'],result
        assert exact['distanceM']==wound['distance'] and exact['ageMonths']==wound['ageMonths'] and ev['distanceM']==wound['distance'],result
        assert report['requiredFieldConditions']=={'hour':wound['hour'],'weather':wound['weather']},result
        assert not errors,errors
        (out/'actual-verified-field-proof.json').write_text(json.dumps(result,indent=2))
    except Exception:
        print('Page errors',errors,flush=True)
        print('Fixture state',page.evaluate("""()=>{const f=window.reserveRecoveryFixture;return {done:f?.done,error:f?.error,saveError:f?.saveError,notice:document.querySelector('#notice')?.textContent,clock:document.querySelector('#clock')?.textContent,actors:f?.actors.filter(a=>a.record).map(a=>({seed:a.record.seed,mode:a.mode,hp:a.hp,visible:a.root.visible,body:a.bodyVersion,settled:a.settled,wound:a.record.regionalWound}))}}"""),flush=True)
        page.screenshot(path=out/'failure.png');raise
    finally:browser.close()
print('Actual private authored Reserve same-resident downed reload and archive proof passed; no release/device approval')
