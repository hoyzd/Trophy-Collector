"""Verify actual game loader, actor and saved-revision preview in a browser."""
from pathlib import Path
import json
from playwright.sync_api import sync_playwright

out=Path("candidate-review")
out.mkdir(exist_ok=True)
with sync_playwright() as p:
    browser=p.chromium.launch(args=["--enable-unsafe-swiftshader"])
    page=browser.new_page(viewport={"width":960,"height":440},is_mobile=True,has_touch=True,device_scale_factor=1,service_workers="block")
    errors=[]
    page.on("pageerror",lambda e:errors.append(str(e)))
    page.goto("http://127.0.0.1:3000/style.css")
    report=page.evaluate("""async()=>{
      const T=await import('/vendor/three.module.min.js');
      const {species,regions,fresh,restore}=await import('/src/game.js');
      const {genetics}=await import('/src/genetics.js');
      const {fieldBuilder,savedBuilder}=await import('/src/wildlife.js');
      const {skinHit}=await import('/src/buck/field.js');
      const {validContact}=await import('/src/impact.js');
      const {studio}=await import('/src/studio.js');
      const {plan,deploy,harvest}=await import('/src/free.js');
      const spec=species.find(s=>s.name==="Leopard"),region=regions.findIndex(r=>r.includes(spec));
      const g=genetics(spec,'ab'.repeat(16),0,false,{months:72,sex:'Male'});
      const before=JSON.stringify(g);
      const build=await fieldBuilder([spec]),scene=new T.Scene();
      const a=build(scene,spec,false,g),b=build(scene,spec,false,{...g,coat:"Melanistic"});
      if(a.bodyVersion!=="leopard-2"||b.bodyVersion!==a.bodyVersion)throw Error("Registry fell back");
      if(a.meshes[0].geometry!==b.meshes[0].geometry||a.meshes[0].skeleton===b.meshes[0].skeleton||a.meshes[0].material===b.meshes[0].material)throw Error("Bad resource ownership");
      Object.assign(a,{spec,genes:g,mode:"walk",velocity:.7,hurt:0,impacts:[],dir:1,phase:1});
      a.root.position.set(2,0,-18);a.root.rotation.y=.45;
      const terrain=(x,z)=>.04*x+.02*z,trail={step(){}};
      for(let i=0;i<30;i++)a.fieldPose(a,1/60,trail,i/60,terrain);
      a.fieldPose(a,.3,trail,.8,terrain);
      a.root.updateMatrixWorld(true);
      const target=a.root.localToWorld(a.torso.position.clone());
      const ray=new T.Raycaster(target.clone().add(new T.Vector3(0,0,6)),new T.Vector3(0,0,-1));
      const hits=ray.intersectObjects(a.meshes,false);
      if(!hits.length)throw Error("No actual skinned ray contact");
      const hit=hits[0],result=skinHit(a,hit,ray.ray.direction),path=[];
      for(let node=result.part;node!==a.root;node=node.parent){
        if(!node.parent)throw Error("Unanchored contact");
        path.unshift(node.parent.children.indexOf(node));
      }
      const impact={...result.path,path,point:result.point.toArray(),direction:ray.ray.direction.clone().transformDirection(a.root.matrixWorld.clone().invert()).toArray(),contact:a.root.worldToLocal(hit.point.clone()).toArray()};
      if(!validContact(impact))throw Error("Invalid saved impact");
      const state=fresh(),h=plan(state,region,[],0);
      if(!deploy(state.freeHunt,h))throw Error("Cannot deploy");
      a.zones=[impact.zone];a.impacts=[impact];
      const trophy=harvest(state.freeHunt,h,a,18),saved=restore(JSON.stringify(state)).freeHunt.harvests.at(-1);
      if(!trophy||saved.bodyVersion!=="leopard-2"||JSON.stringify(saved.genes)!==before||JSON.stringify(saved.impacts)!==JSON.stringify([impact]))throw Error("Harvest changed identity");
      const archived=await savedBuilder(spec,saved.bodyVersion,true);
      const host=document.createElement('div');host.style.cssText='width:920px;height:400px';document.body.replaceChildren(host);
      const view=studio(host,spec,saved.genes,false,undefined,archived);
      const anchor=impact.path.reduce((node,i)=>node?.children[i],view.model.root);
      if(!anchor?.isBone||anchor.name!==result.part.name)throw Error("Saved contact path changed");
      view.frame(.7,.16);
      const image=view.canvas.toDataURL(),visual=document.createElement('img');visual.src=image;await visual.decode();
      view.dispose();
      a.dispose();
      if(!b.meshes[0].geometry.attributes.position.count)throw Error("Shared geometry lost");
      b.dispose();
      document.body.replaceChildren(visual);
      return {bodyVersion:saved.bodyVersion,contactZone:impact.zone,contactDepth:path.length,poseAndSizeStable:JSON.stringify(g)===before,assetVertices:view.model.meshes[0].geometry.attributes.position.count};
    }""")
    assert not errors,errors
    assert report["poseAndSizeStable"],report
    page.screenshot(path=str(out/"leopard-runtime.jpg"))
    (out/"leopard-runtime.json").write_text(json.dumps(report,indent=2))
    browser.close()
