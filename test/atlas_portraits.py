"""Browser coverage for generated wildlife portraits and hidden trophy identities."""
import os
from pathlib import Path
from playwright.sync_api import sync_playwright

out = Path("atlas-review")
out.mkdir(exist_ok=True)
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path="/usr/bin/chromium", args=["--enable-unsafe-swiftshader"])
    page = browser.new_page(viewport={"width":844,"height":390},has_touch=True,is_mobile=True,device_scale_factor=1)
    page.set_default_timeout(60000)
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.goto(os.getenv("GAME_URL","http://127.0.0.1:3000/"))
    page.tap('[data-action="atlasContinue"]')
    page.tap('[data-action="atlasActivity2"]')
    selector = ".atlasPreview img[data-atlas-model]"
    page.wait_for_selector(selector)
    page.wait_for_function("""sel => {
      const img=document.querySelector(sel);
      return img?.complete && img.naturalWidth>0;
    }""", arg=selector)
    result = page.locator(selector).evaluate("""img=>{
      const c=document.createElement('canvas');c.width=img.naturalWidth;c.height=img.naturalHeight;
      const ctx=c.getContext('2d');ctx.drawImage(img,0,0);
      const d=ctx.getImageData(0,0,c.width,c.height).data;
      const colors=new Set();
      for(let i=0;i<d.length;i+=16)colors.add([d[i],d[i+1],d[i+2],d[i+3]].join(','));
      return {colors:colors.size,revision:img.dataset.atlasModel,portrait:img.dataset.atlasPortrait};
    }""")
    assert result["colors"]>32,result
    assert result["revision"] and result["portrait"],result
    page.screenshot(path=out/"regional-preview.png",animations="disabled")
    page.tap('[data-action="atlasNext"]')
    page.tap('[data-action="atlasActivity2"]')
    page.wait_for_selector(selector)
    page.wait_for_function("sel=>document.querySelector(sel)?.naturalWidth>0",arg=selector)
    page.screenshot(path=out/"next-region-preview.png",animations="disabled")
    page.tap('.atlasDirections [data-action^="board"]')
    page.wait_for_selector(".plaque")
    assert page.locator(".plaque").count()==5
    assert page.locator(".plaque:not(.won) img").count()==0
    assert page.locator(".plaque:not(.won) [data-atlas-species]").count()==0
    page.screenshot(path=out/"undiscovered-board.png",animations="disabled")
    page.wait_for_function("!document.querySelector('body > div[aria-hidden=true] canvas')")
    assert not errors,errors
    browser.close()
    print("Generated atlas portrait contains visible pixels:",result)
