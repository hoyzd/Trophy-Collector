"""Private actual expansion named-target downed save/reload/recovery at a Colorado authored view.
Existing registered Mule model only, test-only roster; fixture profile is not approved
campaign art, public launch, or progression. Actual software WebGL + touch.
"""
import json, os
from pathlib import Path
from playwright.sync_api import sync_playwright, expect
out=Path(os.getenv('PHASE7_EXPANSION_TROPHY_SHOTS','/tmp/phase7-expansion-trophy-review'));out.mkdir(parents=True,exist_ok=True)
with sync_playwright() as p:
    path=os.getenv('PHASE7_CHROMIUM',p.chromium.executable_path if Path(p.chromium.executable_path).exists() else '/usr/bin/chromium')
    browser=p.chromium.launch(executable_path=path,args=['--enable-unsafe-swiftshader','--no-sandbox'])
    page=browser.new_page(viewport={'width':844,'height':390},has_touch=True,is_mobile=True,service_workers='block',device_scale_factor=float(os.getenv('PHASE7_DEVICE_SCALE','.5')))
    errors=[];page.on('pageerror',lambda e:(errors.append(str(e)),print('Actual browser error:',str(e),flush=True)));page.on('console',lambda m:print(m.text,flush=True) if m.text.startswith('Named trophy fixture:') else None);page.set_default_timeout(180000)
    page.goto(os.getenv('GAME_URL','http://127.0.0.1:3097/'))
    try:
        # Capture genuine app controls while deferring only unrelated ordinary
        # field GLBs; later private named field loads actual assets normally.
        page.route('**/*.glb',lambda route:None)
        for selector in ('[data-action=page9]','[data-action=region6]','[data-action=deploy]'):page.locator(selector).first.tap()
        page.wait_for_selector('#field',state='attached');markup=page.locator('#field').evaluate('el=>el.outerHTML')
        page.goto(os.getenv('GAME_URL','http://127.0.0.1:3097/'),wait_until='domcontentloaded');page.unroute('**/*.glb')
        page.wait_for_selector('[data-action=page9]');page.evaluate("html=>{document.body.className='playing';document.querySelector('main').innerHTML=html;}",markup)
        setup="""async resume=>{
          const T=await import('./vendor/three.module.min.js'),{play,stop}=await import('./src/hunt.js'),{world}=await import('./src/world.js');
          const {fresh,restore,regions,species}=await import('./src/game.js'),{genetics}=await import('./src/genetics.js'),{habitat}=await import('./src/population.js');
          const {fieldBuilder,currentBodyVersion}=await import('./src/wildlife.js'),{randomStream}=await import('./src/dna.js'),{concealedVisitorEntry,visitorOutsideView}=await import('./src/v4Habitat.js');
          const {expansionCatalog}=await import('./src/v4ExpansionCampaignData.js'),{prepareExpansionHunt}=await import('./src/v4ExpansionLaunch.js'),{loadExpansionScenery}=await import('./src/assets.js');
          const {createTrophySession}=await import('./src/v4ExpansionTrophy.js'),{matchingTrophyIdentity}=await import('./src/v4ExpansionTrophyIdentity.js');
          const {validDedicatedTrophyAttempt,matchesDedicatedTrophyReport}=await import('./src/v4DedicatedTrophyAttempt.js'),{validDedicatedTrophySave}=await import('./src/v4DedicatedTrophySave.js');stop();
          const spec=species.find(s=>s.name==='Mule'),roster=[spec];if(regions.length===8)regions.push(roster); // strictly private fixture, no public registry
          let pending=null,state;
          if(resume){const raw=JSON.parse(localStorage.getItem('phase7.test-only.expansion-named-trophy'));pending=raw.freeHunt.requiredTrophyAttempt;delete raw.freeHunt.requiredTrophyAttempt;state=restore(JSON.stringify(raw));}
          else state=fresh();state.freeHunt.gear[0][0]=3;habitat(state.freeHunt,8,roster,'d'.repeat(32),true,true);
          const authored=expansionCatalog[0].chapters[0].trophy,regionField={id:'colorado',site:0};
          // A private test phenotype using the existing real Mule model,
          // not a new owner-approved named boss profile or exposed story.
          const profile={id:authored.id,region:8,site:0,species:spec.name,revision:'private-expansion-render-v1',requiredClass:null,bodyVersion:currentBodyVersion(spec),genes:genetics(spec,'a5'.repeat(16),0,true,{months:72,month:9,sex:'Male'}),models:[0],permittedModels:[0],reward:280,xp:60,hp:80,time:300};
          const registry=new Map([[8,{region:8,regionId:'colorado',trophyProfiles:{[authored.id]:profile}}]]); // private exact profile only; no build review registry
          const [build,scenery]=await Promise.all([fieldBuilder(roster,{strict:true}),loadExpansionScenery()]);
          const scene=new T.Scene(),physical=world(scene,8,0,false,scenery,true,regionField),clearSightline=(world,o,t)=>{const a=new T.Vector3(o.x,o.y,o.z),v=new T.Vector3(t.x,t.y,t.z).sub(a),dist=v.length();return dist>0&&!world.blocked(new T.Raycaster(a,v.normalize()),Math.max(0,dist-.03));};
          let encounterSeed=null;const origin={x:0,y:physical.height(0,0)+1.46,z:0},observer={...origin,yaw:0,fov:43,aspect:844/390};
          const clear=(x,z)=>!physical.water(x,z)&&!physical.obstacles.some(o=>Math.hypot(x-o.x,z-o.z)<o.r+1.2);
          const hidden=(x,z)=>visitorOutsideView({x,z},observer,1.7)||[[0,.55],[-1.7*.65,1.35],[1.7*.65,2.2]].every(([dx,y])=>!clearSightline(physical,origin,{x:x+dx,y:physical.height(x+dx,z)+y,z}));
          for(let i=0;i<200;i++){const seed='private-colorado-named-'+i,entry=concealedVisitorEntry(physical.habitat,randomStream(seed),clear,hidden);if(entry&&visitorOutsideView(entry,observer,1.7)&&clearSightline(physical,origin,{x:entry.x,y:physical.height(entry.x,entry.z)+1,z:entry.z})){encounterSeed=seed;break;}}
          if(resume){if(!pending||!validDedicatedTrophyAttempt(pending,profile,{kind:'expansion',now:state.freeHunt.wildlife.seconds,gun:0}))throw Error('Private exact saved expansion attempt refused');state.freeHunt.requiredTrophyAttempt=pending;}
          const session=createTrophySession(profile,0,species.indexOf(spec)),launch={trophy:profile,equipped:0,session,field:regionField,roster:[spec.name],contract:{id:authored.id,region:8,site:0,title:'Private expansion named target',reward:profile.reward,xp:profile.xp,readiness:'reviewed',survey:false,objective:{protect:[],requirements:[{kind:'harvest',count:1,distinctBy:'animalId',where:{species:spec.name,site:0}}]}}};
          const h=prepareExpansionHunt(state,launch,[]);if(!h)throw Error('Private expansion trophy adapter refused exact fixture');
          const actors=[];h.scenery=scenery;h.build=(...args)=>{const a=build(...args);actors.push(a);return a;};
          const f={state,actors,session,profile,done:false,error:null,saveError:null,proof:null,verified:false,pending,attemptMatches:false,canonicalRefused:false};window.namedTrophyFixture=f;
          setInterval(()=>{if(!f.done)console.log('Named trophy fixture: '+JSON.stringify({clock:document.querySelector('#clock')?.textContent,notice:document.querySelector('#notice')?.textContent,actors:actors.filter(a=>a.root?.parent).map(a=>({named:!!a.expansionTrophy,mode:a.mode,target:a.target,visible:a.root.visible})),ammo:document.querySelector('#ammo')?.textContent,saveError:f.saveError}));},5000);
          const field=document.querySelector('#field');field.className='';field.querySelector('.hud h3').textContent='Colorado · private named target';field.querySelector('#pausePanel').hidden=true;
          for(const id of ['fire','scope','reload'])field.querySelector('#'+id).hidden=false;
          if(!field.querySelector('#recoverAnimal')){const b=document.createElement('button');b.id='recoverAnimal';b.hidden=true;b.textContent='Recover';field.append(b);}
          const namedActor=()=>actors.find(a=>a.expansionTrophy===profile.id&&a.root?.parent&&a.root.visible);
          const center=a=>a.torso.getWorldPosition?a.torso.getWorldPosition(new T.Vector3()):a.root.localToWorld(a.torso.position.clone());
          const previous=T.Raycaster.prototype.setFromCamera;T.Raycaster.prototype.setFromCamera=function(coords,camera){const a=namedActor();if(a?.torso&&camera?.isPerspectiveCamera&&Math.abs(coords.x)<.01&&Math.abs(coords.y)<.01){f.camera=camera;camera.lookAt(center(a));camera.updateMatrixWorld(true);f.lastRay=a.genes.seed;}return previous.call(this,coords,camera);};
          // Keep only the screenshot view centered on the actual named actor;
          // shot/recovery ray checks still use actual animated geometry.
          const oldMatrix=T.PerspectiveCamera.prototype.updateMatrixWorld;T.PerspectiveCamera.prototype.updateMatrixWorld=function(force){const a=namedActor();if(this===f.camera&&f.pinRender&&a?.torso)this.quaternion.setFromRotationMatrix(new T.Matrix4().lookAt(this.position,center(a),this.up));return oldMatrix.call(this,force);};
          const save=()=>{try{const raw=JSON.stringify(state),base=JSON.parse(raw),attempt=base.freeHunt.requiredTrophyAttempt;
            if(attempt){if(!validDedicatedTrophyAttempt(attempt,profile,{kind:'expansion',now:base.freeHunt.wildlife.seconds,gun:0}))throw Error('Exact private attempt invalid');delete base.freeHunt.requiredTrophyAttempt;}
            // Canonical save deliberately refuses this unreviewed staged named
            // profile. Validate the real base save and exact private snapshot
            // separately; only the test-specific localStorage key is written.
            restore(JSON.stringify(base));localStorage.setItem('phase7.test-only.expansion-named-trophy',raw);return true;
          }catch(e){f.saveError=String(e);return false;}};
          play(field,h,state,reason=>{f.done=true;f.error=reason||'';f.proof=session.completedResult();f.verified=!!matchingTrophyIdentity(f.proof?.report,species,registry);f.attemptMatches=matchesDedicatedTrophyReport(state.freeHunt.requiredTrophyAttempt,f.proof?.report,"expansion");f.canonicalRefused=!validDedicatedTrophySave(state,species,new Map());},save,()=>null,launch);
          if(encounterSeed)Math.random=randomStream(encounterSeed);console.log('Named trophy fixture: actual staged field entered, seed '+encounterSeed);
        }"""
        page.evaluate(setup,False)
        expect(page.locator('#fire')).to_be_visible();page.wait_for_function("namedTrophyFixture.done || namedTrophyFixture.actors.some(a=>a.expansionTrophy&&a.root?.parent&&a.root.visible)")
        assert not page.evaluate('namedTrophyFixture.done')
        page.tap('#binoculars');page.wait_for_function("document.querySelector('#inspection').textContent.includes('Mule') && namedTrophyFixture.lastRay===namedTrophyFixture.profile.genes.seed")
        print('Named trophy actual optics witness',flush=True);page.evaluate('namedTrophyFixture.pinRender=true');page.evaluate('()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))');page.screenshot(path=out/'named-trophy-optics.png');page.evaluate('namedTrophyFixture.pinRender=false')
        page.tap('#binoculars');page.wait_for_function("!document.querySelector('#field').classList.contains('glassing')")
        for n in range(5):
            ammo=page.locator('#ammo').inner_text();page.tap('#fire');page.wait_for_function("ammo=>document.querySelector('#ammo').textContent!==ammo || namedTrophyFixture.done || namedTrophyFixture.actors.some(a=>a.expansionTrophy&&a.mode==='down')",arg=ammo,timeout=45000)
            page.wait_for_timeout(800)
            status=page.evaluate("()=>{const f=namedTrophyFixture,a=f.actors.find(a=>a.expansionTrophy);return {mode:a?.mode,hp:a?.hp,contacts:a?.impacts?.length,error:f.error,saveError:f.saveError}}")
            print('Named trophy actual contact attempt',n+1,status,flush=True)
            if status['mode']=='down':break
            left=page.evaluate("Number(document.querySelector('#clock').textContent.match(/(\\d+)s$/)?.[1]??0)");page.wait_for_function("left=>Number(document.querySelector('#clock').textContent.match(/(\\d+)s$/)?.[1]??0)<=left-2",arg=left,timeout=120000)
        page.wait_for_function("namedTrophyFixture.actors.some(a=>a.expansionTrophy&&a.mode==='down'&&a.settled===true)")
        before=page.evaluate("()=>{const f=namedTrophyFixture,a=f.actors.find(a=>a.expansionTrophy);return {pose:{position:a.root.position.toArray(),rotation:a.root.rotation.toArray(),bones:(()=>{const bones=[];a.root.traverse(o=>{if(o.isBone)bones.push([o.name,...o.position.toArray(),...o.quaternion.toArray()]);});return bones;})()},genes:a.genes,bodyVersion:a.bodyVersion,impacts:a.impacts,zones:a.zones,seed:a.genes.seed,harvests:f.state.freeHunt.harvests.length,receiptCount:f.state.freeHunt.expansionProgress?.receipts?.length??0,saveError:f.saveError}}")
        assert before['harvests']==0 and before['receiptCount']==0 and before['impacts'] and not before['saveError'],before
        (out/'actual-named-contact.json').write_text(json.dumps(before,indent=2))
        page.tap('#pause');page.wait_for_selector('#pausePanel:not([hidden])');page.tap('#quit');page.wait_for_function('namedTrophyFixture.done')
        prior=page.evaluate("()=>{const f=namedTrophyFixture,saved=JSON.parse(localStorage.getItem('phase7.test-only.expansion-named-trophy'));return {attempt:saved.freeHunt.requiredTrophyAttempt,harvests:saved.freeHunt.harvests.length,receiptCount:saved.freeHunt.expansionProgress?.receipts?.length??0,saveError:f.saveError,proof:f.proof}}")
        wound=prior['attempt'];assert wound and wound.get('settledPose') and wound['hp']==0 and wound['genes']==before['genes'] and wound['impacts']==before['impacts'] and not prior['harvests'] and not prior['receiptCount'] and not prior['saveError'] and not prior['proof'],prior
        (out/'actual-named-pending-wound.json').write_text(json.dumps(prior,indent=2));print('Named trophy actual downed snapshot persisted before recovery',flush=True)
        page.reload();page.wait_for_selector('[data-action=page9]');page.evaluate("html=>{document.body.className='playing';document.querySelector('main').innerHTML=html;}",markup);page.evaluate(setup,True)
        page.wait_for_function("seed=>namedTrophyFixture.actors.some(a=>a.expansionTrophy&&a.genes.seed===seed&&a.mode==='down')",arg=before['seed'],timeout=120000)
        restored=page.evaluate("()=>{const f=namedTrophyFixture,a=f.actors.find(a=>a.expansionTrophy);return {pose:{position:a.root.position.toArray(),rotation:a.root.rotation.toArray(),bones:(()=>{const bones=[];a.root.traverse(o=>{if(o.isBone)bones.push([o.name,...o.position.toArray(),...o.quaternion.toArray()]);});return bones;})()},settled:a.settled,pending:f.pending,genes:a.genes,bodyVersion:a.bodyVersion,hp:a.hp,impacts:a.impacts,zones:a.zones,marker:a.expansionTrophy,saveError:f.saveError}}")
        assert restored['settled'] and restored['pending']==wound and restored['genes']==before['genes'] and restored['bodyVersion']==before['bodyVersion'] and restored['hp']==0 and restored['impacts']==before['impacts'] and not restored['saveError'],restored
        assert all(abs(x-y)<.00002 for x,y in zip(before['pose']['position'],restored['pose']['position']))
        assert before['pose']['rotation'][3]==restored['pose']['rotation'][3]
        assert all(abs(__import__('math').atan2(__import__('math').sin(x-y),__import__('math').cos(x-y)))<.00002 for x,y in zip(before['pose']['rotation'][:3],restored['pose']['rotation'][:3]))
        assert len(before['pose']['bones'])==len(restored['pose']['bones'])
        assert all(a[0]==b[0] and all(abs(x-y)<.00002 for x,y in zip(a[1:],b[1:])) for a,b in zip(before['pose']['bones'],restored['pose']['bones']))
        (out/'actual-named-restored-wound.json').write_text(json.dumps(restored,indent=2));print('Named trophy exact downed resident restored at original authored view',flush=True)
        page.tap('#binoculars');page.wait_for_selector('#recoverAnimal:not([hidden])',timeout=120000)
        page.evaluate('namedTrophyFixture.pinRender=true');page.evaluate('()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))');page.screenshot(path=out/'named-trophy-recovery.png');page.evaluate('namedTrophyFixture.pinRender=false')
        for n in range(3):
            if page.evaluate('namedTrophyFixture.session.progress()?.complete || namedTrophyFixture.done'):break
            page.wait_for_selector('#recoverAnimal:not([hidden])',timeout=60000);page.tap('#recoverAnimal');page.wait_for_timeout(800)
            print('Named trophy actual recovery touch',n+1,flush=True)
        page.wait_for_function('namedTrophyFixture.done',timeout=120000)
        result=page.evaluate("()=>{const f=namedTrophyFixture;return {proof:f.proof,verified:f.verified,attemptMatches:f.attemptMatches,canonicalRefused:f.canonicalRefused,error:f.error,saveError:f.saveError,harvests:f.state.freeHunt.harvests.length,receiptCount:f.state.freeHunt.expansionProgress?.receipts?.length??0}}")
        assert result['verified'] and result['attemptMatches'] and result['canonicalRefused'] and not result['error'] and not result['saveError'] and result['harvests']==0 and result['receiptCount']==0,result
        report=result['proof']['report'];assert report['genes']==before['genes'] and report['bodyVersion']==before['bodyVersion'] and report['impacts']==before['impacts'] and report['zones']==before['zones'],result
        assert not errors,errors;(out/'actual-named-closed-proof.json').write_text(json.dumps(result,indent=2))
    except Exception:
        print('Named trophy page errors',errors,flush=True);print('Fixture',page.evaluate("()=>{const f=window.namedTrophyFixture;return {done:f?.done,error:f?.error,saveError:f?.saveError,notice:document.querySelector('#notice')?.textContent,clock:document.querySelector('#clock')?.textContent}}"),flush=True)
        page.screenshot(path=out/'failure.png');raise
    finally:browser.close()
print('Actual private expansion named trophy animated target/contact/downed reload/manual recovery closed proof PASS; no payout, public launch, model or device approval')
