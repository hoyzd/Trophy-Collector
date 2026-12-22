"""Browser-only visual acceptance of staged art. Does not unlock new regions."""
import os
from pathlib import Path
from playwright.sync_api import sync_playwright

out=Path(os.getenv("ATLAS_ART_REVIEW_DIR","phase7-atlas-art-review"))
out.mkdir(parents=True,exist_ok=True)
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=os.getenv("CHROMIUM_PATH","/usr/bin/chromium"))
    for width,height in [(844,390),(568,320)]:
        page=browser.new_page(viewport={"width":width,"height":height},has_touch=True,is_mobile=True,service_workers="block")
        errors=[]
        page.on("pageerror",lambda error:errors.append(str(error)))
        page.goto(os.getenv("GAME_URL","http://127.0.0.1:3000/"))
        rendered=page.evaluate("""async()=>{
          const {landscapeArt,landscapeSheet}=await import('./src/ui/expansion/landscapes.js');
          const image=new Image();image.src=landscapeSheet;await image.decode();
          if(image.naturalWidth!==1536||image.naturalHeight!==768)throw Error('Wrong atlas image dimensions');
          const canvas=document.createElement('canvas');canvas.width=384;canvas.height=256;
          const ctx=canvas.getContext('2d',{willReadFrequently:true});
          const signatures=new Set(),result=[];
          const panel=document.createElement('section');
          panel.style.cssText='position:fixed;z-index:99999;inset:0;background:#1f251f;display:grid;grid-template-columns:repeat(4,minmax(0,1fr));grid-template-rows:repeat(3,minmax(0,1fr));gap:4px;padding:6px;overflow:hidden;box-sizing:border-box';
          document.body.append(panel);
          for(const [id,a] of Object.entries(landscapeArt)){
            ctx.drawImage(image,a.col*384,a.row*256,384,256,0,0,384,256);
            const colors=new Set(),d=ctx.getImageData(0,0,384,256).data;
            let signature='';
            for(let i=0;i<d.length;i+=64){const color=[d[i],d[i+1],d[i+2]].join(',');colors.add(color);signature+=color+';';}
            if(colors.size<128||signatures.has(signature))throw Error('Bare or duplicated art '+id);
            signatures.add(signature);
            const tile=document.createElement('div');
            tile.style.cssText='background-image:url('+a.src+');background-size:'+a.size+';background-position:'+a.position+';position:relative;overflow:hidden;border:1px solid #867452';
            const caption=document.createElement('span');caption.textContent=id;
            caption.style.cssText='position:absolute;bottom:0;left:0;right:0;background:#161815d9;color:#ffebc4;font:700 10px system-ui;padding:3px 5px;text-transform:uppercase';
            tile.append(caption);panel.append(tile);
            result.push({id,colors:colors.size});
          }
          return result;
        }""")
        assert len(rendered)==12 and not errors,(rendered,errors)
        page.screenshot(path=out/f"{width}x{height}.png",animations="disabled")
        page.close()
        print(f"{width}×{height}: rendered 12 unique art tiles",rendered)
    browser.close()
