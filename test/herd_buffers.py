"""Count live geometry buffers on repeated visits and check last-owner cleanup."""
from playwright.sync_api import sync_playwright
import os
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/chromium',args=['--enable-unsafe-swiftshader'])
    page=b.new_page(service_workers='block')
    page.goto(os.getenv('GAME_URL','http://127.0.0.1:3092/')+'style.css')
    print(page.evaluate("""async()=>{
      const T=await import('./vendor/three.module.min.js');
      const {fieldBuilder}=await import('./src/wildlife.js'),{species}=await import('./src/game.js');
      const {genetics}=await import('./src/genetics.js');
      const specs=species.filter(s=>["Cheetah","Lion","Zebra","Hippo","Elephant","Wildebeest","Warthog"].includes(s.name));
      const build=await fieldBuilder(specs),scene=new T.Scene(),other=new T.Scene();
      const results=[];
      const renderer=new T.WebGLRenderer();
      renderer.setSize(144,90);
      const camera=new T.PerspectiveCamera(45,1.6,.01,90);
      camera.position.set(0,1,8);
      for(const spec of specs){
        for(const sex of spec.name==="Lion"?["Female","Male"]:["Male"]){
          const spawn=(scene,i)=>build(scene,spec,false,genetics(spec,String(i).repeat(32),0,false,{months:82,sex}));
          const herd=Array.from({length:5},(_,i)=>spawn(scene,i+1));
          const preview=spawn(other,1);
          const bodies=herd.map(a=>a.meshes[0]);
          const geometries=new Set(herd.flatMap(a=>a.meshes.map(m=>m.geometry)));
          if(!herd.every(a=>a.bodyVersion)||new Set(bodies.map(m=>m.skeleton)).size!==5||
             new Set(bodies.map(m=>m.material)).size!==5||
             geometries.has(preview.meshes[0].geometry))throw Error("shared pose, material or renderer "+spec.name);
          const buffers=new Set();
          let releases=0;
          for(const g of geometries){
            for(const attr of [...Object.values(g.attributes),g.index].filter(Boolean))buffers.add(attr.array.buffer);
            g.addEventListener("dispose",()=>releases++);
          }
          const bytes=[...buffers].reduce((n,b)=>n+b.byteLength,0);
          results.push([spec.name,sex,geometries.size,bytes]);
          renderer.render(scene,camera);
          if(renderer.info.memory.geometries<geometries.size)throw Error("missing buffers "+spec.name);
          for(const a of herd.slice(1)){scene.remove(a.root);a.dispose()}
          const separate=bodies[0].geometry!==bodies[1].geometry;
          if(separate!==(spec.name==="Lion"&&sex==="Male"))throw Error("body ownership "+spec.name);
          if(!separate&&releases)throw Error("premature release "+spec.name);
          preview.dispose();other.remove(preview.root);
          renderer.render(scene,camera);
          if(!renderer.info.render.calls)throw Error("remaining resident invisible");
          scene.remove(herd[0].root);herd[0].dispose();
          if(renderer.info.memory.geometries!==0)throw Error("resident buffers leaked "+spec.name);
          if(releases!==geometries.size)throw Error("release count "+spec.name);
          const next=spawn(scene,1);
          if(geometries.has(next.meshes[0].geometry))throw Error("reused disposed geometry");
          next.dispose();scene.remove(next.root);
        }
      }
      renderer.dispose();
      return results;
    }"""))
    b.close()
