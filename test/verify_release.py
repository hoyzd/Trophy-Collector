"""Check the published worker and every staged file from the checked-out release."""
from pathlib import Path
import json
import sys
from playwright.sync_api import sync_playwright, expect

url=sys.argv[1].rstrip("/")+"/"
worker=Path("sw.js").read_text()
build=worker.split('"')[1]
expected=json.loads(worker.split("const hashes = ")[1].split(";\n")[0])
with sync_playwright() as p:
    browser=p.chromium.launch(executable_path="/usr/bin/chromium",args=["--enable-unsafe-swiftshader"])
    page=browser.new_page(viewport={"width":844,"height":390},is_mobile=True,has_touch=True)
    errors=[]
    page.on("pageerror",lambda err:errors.append(str(err)))
    page.on("response",lambda r: print(r.status,r.url) if r.status>=400 else None)
    page.goto(url)
    expect(page.locator("#campBuild")).to_contain_text(build,timeout=20000)
    assert page.evaluate("async()=>await (await fetch('sw.js',{cache:'no-store'})).text()")==worker
    page.wait_for_function("!!navigator.serviceWorker.controller",timeout=120000)
    hashes=page.evaluate("""async build=>{
      const cache=await caches.open("trophy-v4:"+location.pathname+":"+build);
      const result={};
      for(const req of await cache.keys()){
        const bytes=await (await cache.match(req)).arrayBuffer();
        const hash=await crypto.subtle.digest("SHA-256",bytes);
        result[req.url.slice(location.href.length)]=Array.from(new Uint8Array(hash),b=>b.toString(16).padStart(2,"0")).join("");
      }
      return result;
    }""",build)
    assert hashes==expected,[k for k,v in expected.items() if hashes.get(k)!=v]
    print(url,build,len(hashes),"verified payloads")
    page.context.set_offline(True)
    page.reload()
    page.locator(".routes [data-action=page13]").tap()
    expect(page.locator(".atlasDestination")).to_have_count(8)
    page.locator("[data-action=atlasRegion7]").tap()
    page.locator("[data-action=atlasActivity2]").tap()
    page.locator("[data-action=atlasGo]").tap()
    expect(page.locator("#farmPlan")).to_be_visible()
    assert not errors,errors
    print("Offline region selection and Ohio setup passed")
    browser.close()
