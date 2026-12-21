"""Regional Free Hunt browser smoke and actual rendered herd workload.

This is a software-WebGL regression/stress test, not an iPhone FPS claim.
The 24/40-rig stages are deliberately test-only; production admission
remains adaptive and capped at 16 until device profiling supports more.
"""
import json
import os
from playwright.sync_api import sync_playwright

with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path="/usr/bin/chromium",args=["--enable-unsafe-swiftshader"])
    page=browser.new_page(viewport={"width":844,"height":390},has_touch=True,is_mobile=True,device_scale_factor=.65,service_workers="block")
    errors=[]
    page.on("pageerror",lambda error:errors.append(str(error)))
    page.set_default_timeout(90000)
    page.goto(os.getenv("GAME_URL","http://127.0.0.1:3000/"))
    result=page.evaluate("""async()=>{
      const T=await import('./vendor/three.module.min.js');
      const {fresh,regions}=await import('./src/game.js');
      const {habitat,expandVisitorCensus,express}=await import('./src/population.js');
      const {fieldBuilder}=await import('./src/wildlife.js');
      const {world}=await import('./src/world.js');
      const {pose}=await import('./src/motion.js');
      const {captureShotPose,restoreShotPose,shotFrameMatrix}=await import('./src/v4ShotPose.js');
      const {xraySkeleton}=await import('./src/v4XraySkeleton.js');
      const state=fresh(),w=habitat(state.freeHunt,0,regions[0],"6".repeat(32),false,true);
      expandVisitorCensus(w,0,regions[0]);
      const spec=regions[0].find(s=>s.name==="Wildebeest");
      if(!spec)throw Error("Missing Serengeti wildebeest");
      const build=await fieldBuilder([spec]);
      const scene=new T.Scene(),terrain=world(scene,0,0,false,undefined,true);
      const camera=new T.PerspectiveCamera(43,480/220,.07,150);
      camera.position.set(0,2.1,0);camera.lookAt(0,1,-30);
      const renderer=new T.WebGLRenderer({antialias:false});
      renderer.setSize(480,220,false);
      const actors=[],trail={step(){}},samples=[];
      try{
        for(const count of [8,16,24,40]){
          while(actors.length<count){
            const i=actors.length,record=w.regions[0][spec.name][i],genes=express(w,spec,record);
            const a=build(scene,spec,false,genes),x=(i%8-3.5)*3.25,z=-24-Math.floor(i/8)*5;
            Object.assign(a,{spec,genes,record,routine:{},velocity:.65,mode:"walk",phase:i*.4,elapsed:0});
            a.root.position.set(x,terrain.height(x,z),z);
            a.detailLevel?.(false);
            actors.push(a);
          }
          const step=()=>{
            for(const a of actors){
              if(a.fieldPose)a.fieldPose(a,.125,trail,1.25,terrain.height);
              else if(!a.bone)pose(a,.125,.65,terrain.height);
            }
            renderer.render(scene,camera);
            renderer.getContext().finish();
          };
          step();
          if(count===8){
            const actor=actors[0],record=captureShotPose(actor,30,null);
            if(!record||record.rig!=="wildebeest-1"||!restoreShotPose(actor,record))throw Error("Imported rig pose unavailable");
            const overlay=new T.Group(),frame=shotFrameMatrix(actor);
            if(!frame||xraySkeleton(actor,frame,overlay,record.rig)<10)throw Error("Imported rig skeleton unavailable");
            overlay.traverse(o=>{o.geometry?.dispose();o.material?.dispose()});
            // Natural collapse without inventing a player contact.
            actor.impacts=[];actor.dir=1;actor.hurt=0;actor.collapse(actor,.1,terrain.height);
            actor.root.rotation.x=0;actor.fall=0;actor.settled=false;
          }
          const start=performance.now();
          for(let i=0;i<3;i++)step();
          const elapsed=(performance.now()-start)/3;
          if(!Number.isFinite(elapsed)||renderer.getContext().isContextLost())throw Error("Lost rendering context");
          const live=actors.filter(a=>a.root.parent===scene&&a.root.visible);
          if(live.length!==count||new Set(live.map(a=>a.record.seed)).size!==count)throw Error("Missing or duplicate resident");
          const {calls,triangles}=renderer.info.render;
          if(!(calls>0&&triangles>0))throw Error("No rendered geometry");
          samples.push({count,calls,triangles,msPerSample:Math.round(elapsed*10)/10,
            asset:actors[0].bodyVersion??"procedural"});
        }
        return samples;
      }finally{
        for(const a of actors){a.root.removeFromParent();a.dispose?.()}
        renderer.dispose();
      }
    }""")
    assert [x["count"] for x in result]==[8,16,24,40],result
    print("Actual regional model stress samples (software renderer; not device FPS): "+json.dumps(result),flush=True)
    # Real menu/deployment flow in a clean save; check live regional migration.
    page.evaluate("""async()=>{
      const {fresh}=await import('./src/game.js');
      localStorage['trophy.v2']=JSON.stringify(fresh());
    }""")
    page.reload()
    page.tap(".routes [data-action=page9]")
    page.tap('[data-action="region0"]')
    page.tap('[data-action="deploy"]')
    page.wait_for_selector("#field canvas",timeout=90000)
    page.wait_for_function("""()=>{
      const w=JSON.parse(localStorage['trophy.v2']).freeHunt.wildlife;
      return w?.visitorCensus?.[0]===1&&w.regions[0].Wildebeest.length>=40;
    }""")
    page.wait_for_function("""()=>{
      const w=JSON.parse(localStorage['trophy.v2']).freeHunt.wildlife;
      return Object.values(w.regions[0]).some(g=>g.some(a=>a.seen>=0));
    }""",timeout=180000)
    page.tap("#pause")
    page.tap("#quit")
    page.wait_for_selector('[data-action="deploy"]')
    assert not errors,errors
    print("Regional Free Hunt deployment, population migration, real arrival and exit passed",flush=True)
    browser.close()
