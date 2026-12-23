"""Private source-backed natural Reserve shed collection in actual WebGL.
No unseeded campaign, reviewed public route or physical-device approval.
"""
import os
from pathlib import Path
from playwright.sync_api import sync_playwright, expect
out=Path(os.getenv('PHASE7_LEGACY_SHED_SHOTS','/tmp/phase7-legacy-shed-review'));out.mkdir(parents=True,exist_ok=True)
with sync_playwright() as p:
    path=os.getenv('PHASE7_CHROMIUM',p.chromium.executable_path if Path(p.chromium.executable_path).exists() else '/usr/bin/chromium')
    browser=p.chromium.launch(executable_path=path,args=['--enable-unsafe-swiftshader','--no-sandbox'])
    page=browser.new_page(viewport={'width':844,'height':390},has_touch=True,is_mobile=True,service_workers='block',device_scale_factor=.75)
    errors=[];page.on('pageerror',lambda e:errors.append(str(e)));page.set_default_timeout(120000)
    page.goto(os.getenv('GAME_URL','http://127.0.0.1:3097/'))
    page.wait_for_selector('[data-action=page9]')
    try:
        data=page.evaluate("""async()=>{
          const T=await import('./vendor/three.module.min.js');const {world}=await import('./src/world.js');
          const {fresh,restore,regions,species}=await import('./src/game.js');const {habitat,advance}=await import('./src/population.js');
          const {enableLegacyReserveSheds,legacyReserveShedDry,legacyReserveShedCandidatePoints,legacyReserveShedPointDry}=await import('./src/v4LegacyShedLocation.js');
          const {legacyAuthoredSiteIdentity}=await import('./src/v4LegacyAuthoredSites.js');const {reserveLandmarkScene}=await import('./src/v4ReserveLandmarks.js');
          const {createLegacyAuthoredField}=await import('./src/v4LegacySiteField.js');const {prepareRegionalRequiredSurvey,legacySurveyField}=await import('./src/v4LegacySurveyField.js');
          const {legacyCampaignDraft}=await import('./planning/v4LegacyCampaignData.js');const {compileDraft}=await import('./src/v4ExpansionDraftCompiler.js');
          const {createLegacyFieldProofSession,createLegacyContractEventValidator}=await import('./planning/v4LegacyFieldProof.js');const {evaluateObjective}=await import('./src/v4Objectives.js');const {shedField}=await import('./src/sheds.js');
          const state=fresh(),w=habitat(state.freeHunt,6,regions[6],'6'.repeat(32),true,true);enableLegacyReserveSheds(w);advance(w,4*30,species);restore(JSON.stringify(state));
          const job={...legacyCampaignDraft(6,compileDraft).jobs.find(j=>j.id==='reserve.brow-sign'),readiness:'reviewed'};
          document.body.className='playing';document.querySelector('main').innerHTML='<div id="field" style="position:relative;width:100%;height:100%;"><button id="collect" hidden>Collect</button></div>';
          const host=document.querySelector('#field'),button=document.querySelector('#collect');
          const clearSightline=(w,o,t)=>{const a=new T.Vector3(o.x,o.y,o.z),d=new T.Vector3(t.x,t.y,t.z).sub(a),l=d.length();return l>0&&!w.blocked(new T.Raycaster(a,d.normalize()),Math.max(0,l-.03));};
          const cases=[];let chosen=null;
          // Generate actual world and authored land features, not the source
          // unit approximation. A failed dry/ray condition is a real blocker.
          for(let site=0;site<6;site++){
            const candidate=legacyAuthoredSiteIdentity(6,site),scene=new T.Scene(),base=world(scene,6,0,false,undefined,true);
            const layer=reserveLandmarkScene(scene,base,site,candidate.label,{clearSightline});if(!layer?.sightlineChecked)throw Error('Missing authored view '+site);
            const view={routeKind:'legacy-authored',reviewed:true,region:6,site,label:candidate.label,mission:0,cover:null,viewpointId:candidate.viewpointId,siteRevision:candidate.revision,revision:'private-reserve-shed-view',poseRevision:'private-pose',half:base.habitat.half,far:base.habitat.far,pose:{...layer.pose,checkedSightline:true}};
            layer.dispose();const actual=createLegacyAuthoredField(scene,base,view,null);if(!actual)throw Error('Actual composed view rejected '+site);
            const items=w.ground.filter(x=>x.site===site);const dry=items.filter(x=>legacyReserveShedDry(x,site,actual.world));const candidates=legacyReserveShedCandidatePoints(site),origin={x:view.pose.x,y:view.pose.y,z:view.pose.z};
            const clear=p=>legacyReserveShedPointDry(p,site,actual.world)&&clearSightline(actual.world,origin,{x:p.x,z:p.z,y:actual.world.height(p.x,p.z)+.2});
            const rejected=candidates.filter(p=>!clear(p));const alternatives=[];
            if(rejected.length)for(const d of [8,10,12,14,16,18,20,23,26])for(const side of [0,-2,2,-4,4,-6,6]){
              const x=Math.round((view.pose.x-Math.sin(view.pose.yaw)*d+Math.cos(view.pose.yaw)*side)*100)/100,z=Math.round((view.pose.z-Math.cos(view.pose.yaw)*d-Math.sin(view.pose.yaw)*side)*100)/100;
              if(Math.abs(x)>actual.world.habitat.half-2||z>-4||z<-actual.world.habitat.far+2)continue;
              if([-1,1].every(s=>clear({x:Math.round((x+s*.35)*100)/100,z})))alternatives.push([x,z]);
            }
            cases.push({site,total:items.length,dry:dry.length,candidateCount:candidates.length,rejected,alternatives:alternatives.slice(0,10)});
            if(!chosen){
              for(const item of dry.filter(x=>x.species==='Whitetail')){
                const setup=prepareRegionalRequiredSurvey(state,job,view,0,[],regions[6],view.label);if(!setup)throw Error('Staged shed plan rejected');
                const session=createLegacyFieldProofSession({state,job,id:'private-natural-reserve-shed-browser',species,readSite:setup.readSite,evaluateObjective,validateArtifact:()=>false});
                const handle={hunt:setup.hunt,job,view,gun:0,session};if(!legacySurveyField(setup.hunt,handle))throw Error('Exact field adapter rejected');
                let saved=null;const field=shedField(scene,w,button,()=>{restore(JSON.stringify(state));return true;},()=>{},actual.world.height,x=>x===item&&legacyReserveShedDry(x,site,actual.world),{species:regions[6],blocked:actual.world.blocked,canCollect:()=>true,verified:true,onCollected:(ground,archive)=>{if(!session.shed(ground,archive))throw Error('Actual natural shed proof rejected');saved=archive;}});
                const mesh=scene.children.find(x=>x.userData?.center);if(!mesh)throw Error('Actual shed model missing');
                const camera=new T.PerspectiveCamera(5.5,844/390,.025,180);camera.position.set(view.pose.x,view.pose.y,view.pose.z);camera.lookAt(mesh.userData.center);camera.updateMatrixWorld(true);
                field.scan(camera,true);if(button.hidden){mesh.removeFromParent();mesh.geometry.dispose();session.abandon();continue;}
                chosen={site,item,scene,actual,camera,field,session,getSaved:()=>saved,job};break;
              }
            }
            if(!chosen||chosen.site!==site){actual.dispose();scene.traverse(o=>o.geometry?.dispose());}
          }
          if(!chosen)throw Error('No legally visible naturally generated Whitetail shed in authored scene');
          const renderer=new T.WebGLRenderer({antialias:false});renderer.setPixelRatio(.75);renderer.setSize(844,390);host.prepend(renderer.domElement);renderer.render(chosen.scene,chosen.camera);
          window.reserveShedFixture={state,w,chosen,cases,finish:()=>{const saved=chosen.getSaved(),proof=chosen.session.finish();const validate=createLegacyContractEventValidator({species,validateArtifact:()=>false});return {saved,proof,remaining:w.ground.includes(chosen.item),validated:proof?.events.every(e=>validate(state,job,e)),restored:!!restore(JSON.stringify(state))};}};
          return {cases,selected:{site:chosen.site,seed:chosen.item.genes.seed,side:chosen.item.side,siteRevision:chosen.item.siteRevision}};
        }""")
        print('Actual composed Reserve shed dry review',data,flush=True)
        assert sum(x['total'] for x in data['cases'])>0 and all(x['total']==x['dry'] and not x['rejected'] for x in data['cases']),data
        expect(page.locator('#collect')).to_be_visible();page.screenshot(path=out/'natural-shed-field.png');page.tap('#collect')
        result=page.evaluate('reserveShedFixture.finish()')
        assert result['validated'] and result['restored'] and not result['remaining'],result
        assert result['saved']['genes']['seed']==data['selected']['seed'] and result['saved']['site']==data['selected']['site'],result
        assert result['proof']['events'][0]['animalId']==data['selected']['seed'],result
        assert not errors,errors
    except Exception:
        print('Page errors',errors,flush=True);page.screenshot(path=out/'failure.png');raise
    finally:browser.close()
print('Actual private naturally generated Reserve shed rendering, touch collection and archive proof passed; no release/device approval')
