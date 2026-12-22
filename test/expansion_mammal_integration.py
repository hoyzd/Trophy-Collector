"""Exercise the same local asset loader and saved trophy builder used by the game."""
from playwright.sync_api import sync_playwright
import json
from pathlib import Path
with sync_playwright() as pw:
    browser=pw.chromium.launch(args=["--enable-unsafe-swiftshader","--no-sandbox"])
    page=browser.new_page(service_workers="block",viewport={"width":900,"height":600})
    page.goto("http://127.0.0.1:3092/style.css")
    result=page.evaluate("""async()=>{
      const T=await import('/vendor/three.module.min.js');
      const {species}=await import('/src/game.js');
      const {genetics}=await import('/src/genetics.js');
      const {fieldBuilder,savedBuilder}=await import('/src/wildlife.js');
      const {expansionMammalModels}=await import('/src/v4ExpansionMammalModels.js');
      const {skinHit}=await import('/src/buck/field.js');
      const {captureShotPose,restoreShotPose}=await import('/src/v4ShotPose.js');
      const {xrayViewer}=await import('/src/v4XrayViewer.js');
      const rows=[];
      const specs=species.filter(s=>expansionMammalModels[s.name]),build=await fieldBuilder(specs,{strict:true});
      for(const spec of specs){
        const g=genetics(spec,'ab'.repeat(16),0,false,{months:80,sex:'Male'});
        const scene=new T.Scene(),a=build(scene,spec,false,g);
        if(a.reviewOnly||a.bodyVersion!==expansionMammalModels[spec.name].revision)throw Error('Wrong field model');
        Object.assign(a,{velocity:1.1,mode:'walk',phase:.1,hurt:0,impacts:[],dir:1});
        for(let i=0;i<48;i++)a.fieldPose(a,.04,{step(){}},i*.04,()=>0);
        let impact=null;
        a.meshes[0].computeBoundingSphere();
        for(let i=-4;i<=4&&!impact;i++)for(let j=-3;j<=3&&!impact;j++){
          const origin=a.root.localToWorld(a.torso.position.clone().add(new T.Vector3(i*a.torso.scale.x/4,j*a.torso.scale.y/3,3)));
          const ray=new T.Raycaster(origin,new T.Vector3(0,0,-1)),hit=ray.intersectObject(a.meshes[0])[0];
          if(!hit)continue;
          const {part,point,path}=skinHit(a,hit,ray.ray.direction);
          if(!path.inside)continue;
          const inside=a.root.worldToLocal(part.localToWorld(new T.Vector3(...path.inside)));
          const pose=captureShotPose(a,32,inside,a.bodyVersion);
          if(!pose)throw Error('Missing pose');
          impact={...path,path:[],point:point.toArray(),contact:a.root.worldToLocal(hit.point.clone()).toArray(),direction:[0,0,-1],shotPose:pose};
          for(let o=part;o!==a.root;o=o.parent)impact.path.unshift(o.parent.children.indexOf(o));
        }
        if(!impact)throw Error('No actual internal virtual contact '+spec.name);
        const saved=JSON.parse(JSON.stringify({bodyVersion:a.bodyVersion,impacts:[impact],genes:g}));
        const preview=(await savedBuilder(spec,saved.bodyVersion,false))(scene,spec,false,saved.genes);
        const view={model:preview,canvas:document.createElement('canvas'),draw(){},frame(){}};
        const viewer=xrayViewer(view,saved,spec);
        if(!viewer||!viewer.show()||view.canvas.dataset.xray!=='active'||Number(view.canvas.dataset.xrayBones)<12)throw Error('No recorded X-ray '+spec.name);
        const same=captureShotPose(preview,32,new T.Vector3(...impact.shotPose.interior),preview.bodyVersion);
        if(JSON.stringify(same.bones)!==JSON.stringify(saved.impacts[0].shotPose.bones))throw Error('Pose mismatch '+spec.name);
        const part=impact.path.reduce((o,i)=>o.children[i],preview.root);if(!part?.isBone)throw Error('Lost contact attachment');
        viewer.hide();viewer.dispose();a.dispose();preview.dispose();
        rows.push({species:spec.name,bodyVersion:saved.bodyVersion,contact:impact.zone,savedPoseRoundtrip:true});
      }
      return rows;
    }""")
    print(json.dumps(result))
    root=Path("candidate-output");root.mkdir(exist_ok=True)
    (root/"integration-runtime-report.json").write_text(json.dumps(result,indent=2))
    browser.close()
