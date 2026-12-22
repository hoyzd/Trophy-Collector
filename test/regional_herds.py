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
    # All approved maps must build actual solid cover and provide physical
    # obstruction, not just a larger number in a configuration file.
    structures=page.evaluate("""async()=>{
      const T=await import('./vendor/three.module.min.js');
      const {world}=await import('./src/world.js');
      const {visitorLandscapeProps,visitorUnderstory}=await import('./src/v4Habitat.js');
      const result=[];
      for(let region=0;region<7;region++){
        const scene=new T.Scene(),terrain=world(scene,region,0,false,undefined,true);
        scene.updateMatrixWorld(true);
        const p=terrain.habitat,props=visitorLandscapeProps(p,region),understory=visitorUnderstory(p,region,props);
        if(!understory.every(o=>terrain.obstacles.some(b=>b.x===o.x&&b.z===o.z)))throw Error('Understory missing physical footprints '+region);
        const brush=props.find(o=>o.kind==='brush'&&o.z<-p.far*.66);
        if(!brush||!terrain.obstacles.some(o=>o.x===brush.x&&o.z===brush.z))throw Error('Missing deep brush footprint '+region);
        const ground=terrain.height(brush.x,brush.z);
        const ray=new T.Raycaster(new T.Vector3(brush.x,ground+brush.h+3,brush.z),new T.Vector3(0,-1,0));
        if(!terrain.blocked(ray,brush.h+2.8))throw Error('Deep brush has no real obstruction '+region);
        if(!props.some(o=>o.kind==='rock'&&o.z<-p.far*.66))throw Error('Missing deep rock cover '+region);
        result.push({region,width:p.half*2,depth:p.far,solid:props.length,understory:understory.length,footprints:terrain.obstacles.length});
        scene.traverse(o=>{o.geometry?.dispose();if(o.material){o.material.map?.dispose();o.material.dispose?.()}});
      }
      return result;
    }""")
    assert len(structures)==7 and all(x["solid"]>90 for x in structures),structures
    print("Seven actual regional terrain/cover obstruction checks: "+json.dumps(structures),flush=True)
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
