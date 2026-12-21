"""Review acquired raw meshes against actual current animals.

Unrigged source screenshots are geometry comparisons only. This is not
a gameplay quality gate and never modifies the production model registry.
"""
import base64
import json
from pathlib import Path
from playwright.sync_api import sync_playwright

root=Path(__file__).resolve().parent
out=root/"reviews"
out.mkdir(exist_ok=True)
rows=[r for r in json.loads((root/"candidates/manifest.json").read_text()) if r["status"]=="downloaded-not-approved" and not r["extensions"]]
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path="/usr/bin/chromium",args=["--enable-unsafe-swiftshader"])
    page=browser.new_page(viewport={"width":1040,"height":280},device_scale_factor=1,service_workers="block")
    errors=[]
    page.on("pageerror",lambda e:errors.append(str(e)))
    page.goto("http://127.0.0.1:3000/style.css")
    page.evaluate("""()=>{
        document.body.innerHTML='<main></main><div id="stage"></div>';
        const css=document.createElement('style');
        css.textContent='body{margin:0;background:#16211f;color:#eee9d7;font:13px sans-serif}main{display:grid;grid-template-columns:repeat(4,1fr);gap:4px;padding:8px}h2{font-size:15px;grid-column:span 4;margin:3px}section{background:#22312d}img{width:100%;display:block}span{display:block;padding:5px}#stage{position:fixed;left:-1000px;top:0;width:250px;height:160px}';
        document.head.append(css);
    }""")
    for row in rows:
        page.evaluate("""async row=>{
          const T=await import('./vendor/three.module.min.js');
          const {GLTFLoader}=await import('./src/buck/loaders/GLTFLoader.js');
          const {studio}=await import('./src/studio.js');
          const {genetics}=await import('./src/genetics.js');
          const {species}=await import('./src/game.js');
          const {fieldBuilder}=await import('./src/wildlife.js');
          const name=row.species.startsWith('Elk')?'Elk':row.species.startsWith('Moose')?'Moose':row.species;
          const spec=species.find(s=>s.name===name);
          if(!spec)throw Error('Missing species '+name);
          const g=genetics(spec,'abcdef01'.repeat(4),0,false,{sex:row.species==='Elk'?'Female':'Male',months:60});
          const field=await fieldBuilder([spec]),main=document.querySelector('main'),stage=document.querySelector('#stage');
          main.replaceChildren();
          const title=document.createElement('h2');
          title.textContent=row.species+' | Actual current game model vs. raw source candidate';
          main.append(title);
          for(const [source,yaw] of [[false,0],[true,0],[false,Math.PI/2],[true,Math.PI/2]]){
            let build=field;
            if(source){
              const asset=await new GLTFLoader().loadAsync('/dev/model-intake/candidates/'+row.file);
              build=scene=>{
                const root=new T.Group();
                root.add(asset.scene);
                scene.add(root);
                // Raw source files are Y-up, no orientation guessed. Both
                // orthogonal views are shown to support landmark inspection.
                return {root,dispose(){
                  const resources=new Set();
                  root.traverse(o=>{if(o.geometry)resources.add(o.geometry);if(o.material)for(const m of (Array.isArray(o.material)?o.material:[o.material]))resources.add(m)});
                  for(const r of resources)r.dispose();
                }};
              };
            }
            const view=studio(stage,spec,g,false,undefined,build);
            view.frame(yaw,.08,undefined,1);
            const card=document.createElement('section'),img=document.createElement('img'),caption=document.createElement('span');
            img.src=view.canvas.toDataURL();await img.decode();
            caption.textContent=(source?'Raw candidate':'Current game')+' · view '+(yaw===0?'A':'B');
            card.append(img,caption);main.append(card);
            view.dispose();
          }
        }""",row)
        dest=out/(row["species"].lower()+".jpg")
        page.locator("main").screenshot(path=str(dest),type="jpeg",quality=70)
        print("PREVIEW "+row["species"]+" "+base64.b64encode(dest.read_bytes()).decode(),flush=True)
    assert not errors,errors
    browser.close()
