"""Serve independent releases under a Pages subpath in disposable storage."""
import json
from functools import partial
from hashlib import sha256
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from shutil import copytree, copy2
from subprocess import run, check_output
from tempfile import TemporaryDirectory
from threading import Thread
from playwright.sync_api import sync_playwright, expect

class Handler(SimpleHTTPRequestHandler):
    def do_GET(self):
        if self.path=="/Trophy-Collector/src/v4Phenotype.js" and self.server.fail_entry:
            self.server.fail_entry=False
            return self.send_error(503)
        if self.path==self.server.retry_css:
            self.server.css_requests+=1
            if self.server.css_requests==1:
                return self.send_error(503)
        super().do_GET()
    def log_message(self, *args):
        pass
    def end_headers(self):
        self.send_header("Cache-Control","no-store")
        super().end_headers()

def build(game):
    run(["node","dev/build.mjs"],cwd=game,check=True)
    return (game/"src/build.js").read_text().split('"')[1]

with TemporaryDirectory() as root, sync_playwright() as pw:
    game=Path(root)/"Trophy-Collector"
    game.mkdir()
    for name in ("src","vendor"):
        copytree(name,game/name)
    (game/"dev").mkdir()
    for name in ("dev/build.mjs","sw.js","index.html","style.css","manifest.webmanifest","small.png","icon.png","kudu.svg","savanna.jpg"):
        copy2(name,game/name)
    server=ThreadingHTTPServer(("127.0.0.1",0),partial(Handler,directory=root))
    server.fail_entry=True
    server.retry_css=False
    server.css_requests=0
    Thread(target=server.serve_forever,daemon=True).start()
    url=f"http://127.0.0.1:{server.server_port}/Trophy-Collector/"
    browser=pw.chromium.launch(executable_path="/usr/bin/chromium",args=["--enable-unsafe-swiftshader"])
    context=browser.new_context(viewport={"width":844,"height":390},has_touch=True,is_mobile=True)
    page=context.new_page()
    errors=[]
    context.on("weberror",lambda e:errors.append(str(e.error)))
    original=build(game)
    # Fresh tab with a failed transitive module load and no service worker yet.
    cold=browser.new_context(viewport={"width":568,"height":320},has_touch=True,is_mobile=True,service_workers="block")
    tab=cold.new_page()
    tab.goto(url)
    expect(tab.locator("#loadError")).to_be_visible()
    assert tab.evaluate("localStorage.length")==0
    tab.locator("#loadError button").tap()
    expect(tab.locator("#campBuild")).to_contain_text(original)
    cold.close()
    print("Cold module 503 recovered from a touch retry without touching storage on failure")
    # Exercise an installed production v2 client, including its legacy global
    # caches.match behavior. Restore all changed modules in that release's graph.
    legacy=check_output(["git","diff","--name-only","--diff-filter=M","e606d4f","--",
        "sw.js","src/*.js","index.html","style.css","manifest.webmanifest"],text=True).splitlines()
    for name in legacy:
        (game/name).write_bytes(check_output(["git","show","e606d4f:"+name]))
    page.goto(url)
    page.wait_for_function("!!navigator.serviceWorker.controller")
    assert "trophy-v2-reserve63" in page.evaluate("caches.keys()")
    saved=page.evaluate("""async()=>{
      await caches.open("other-app");
      const {fresh,regions}=await import("./src/game.js");
      const {habitat}=await import("./src/population.js");
      const state=fresh();
      habitat(state.freeHunt,7,regions[7],"a".repeat(32));
      state.credits=12345;
      state.freeHunt.stock.scope1=1;
      return localStorage["trophy.v2"]=JSON.stringify(state);
    }""")
    for name in legacy:
        copy2(name,game/name)
    await_ready="async()=>!!(await navigator.serviceWorker.getRegistration()).waiting"
    page.evaluate("""async()=>{
      const r=await navigator.serviceWorker.getRegistration();
      await r.update();
      const w=r.installing||r.waiting;
      if(!w)throw Error("Update not detected");
      if(w.state!=="installed")await new Promise((resolve,reject)=>{
        w.onstatechange=()=>{
          if(w.state==="installed")resolve();
          if(w.state==="redundant")reject(Error("Legacy upgrade rejected"));
        };
      });
    }""")
    assert page.evaluate(await_ready)
    assert not page.locator("#campBuild").count()
    observer=context.new_page()
    observer.goto(url.removesuffix("Trophy-Collector/"))
    page.close()
    observer.evaluate("""async url=>{
      const r=await navigator.serviceWorker.getRegistration(url);
      for(let i=0;i<300;i++){
        if(r.active?.state==="activated"&&!r.waiting&&!(await caches.has("trophy-v2-reserve63")))return;
        await new Promise(resolve=>setTimeout(resolve,50));
      }
      throw Error("Waiting build did not take over");
    }""",url)
    context.set_offline(True)
    page=context.new_page()
    page.goto(url)
    expect(page.locator("#campBuild")).to_contain_text(original)
    assert page.evaluate("localStorage['trophy.v2']")==saved
    print("Production worker waited for legacy session to close and upgraded offline")
    context.set_offline(False)
    page.reload()
    page.locator(".routes [data-action=page5]").tap()
    status=page.locator("#releaseStatus")
    button=page.locator("[data-action=checkRelease]")
    expect(status).to_contain_text("installed")
    css=game/"style.css"
    css.write_text(css.read_text()+"\n/* New build */\n")
    updated=build(game)
    assert original!=updated
    correct=css.read_text()
    css.write_text("/* 200 OK stale edge */")
    await_rejection="""async()=>{
      const reg=await navigator.serviceWorker.getRegistration();
      return new Promise((resolve,reject)=>{
        reg.onupdatefound=()=>{
          const w=reg.installing;
          w.onstatechange=()=>{if(["installed","redundant"].includes(w.state))resolve(w.state)};
        };
        reg.update().catch(reject);
      });
    }"""
    assert page.evaluate(await_rejection)=="redundant"
    expect(status).to_contain_text("Could not verify")
    context.set_offline(True)
    page.goto(url+"?standalone=1")
    expect(page.locator("#campBuild")).to_contain_text(original)
    assert page.evaluate("localStorage['trophy.v2']")==saved
    print("Rejected stale HTTP 200, prior release and Ohio herd survived offline relaunch")
    # Change the candidate again so no browser backoff on the failed build is needed.
    css.write_text(correct+"\n/* Final */\n")
    updated=build(game)
    server.retry_css="/Trophy-Collector/style.css?release="+sha256(css.read_bytes()).hexdigest()
    context.set_offline(False)
    other=context.new_page()
    other.goto(url)
    page.locator(".routes [data-action=page5]").tap()
    if button.inner_text().lower().startswith("check"):
        button.tap()
    expect(button).to_have_text("Apply update",timeout=30000)
    assert page.evaluate(await_ready)
    assert server.css_requests==2,server.css_requests
    print("Transient 503 retried once before staging the verified candidate")
    page.bring_to_front()
    button.tap()
    expect(status).to_contain_text("Close other")
    assert page.evaluate(await_ready)
    other.close()
    button.tap()
    expect(page.locator("#campBuild")).to_contain_text(updated,timeout=20000)
    keys=page.evaluate("caches.keys()")
    assert "other-app" in keys and not any(original in key for key in keys),keys
    context.set_offline(True)
    page.reload()
    page.locator("[data-action=atlasContinue]").tap()
    expect(page.locator(".atlasLaunch")).to_be_visible()
    # A verified update flushes the restored profile. The e606d4f client
    # predates exactly two supplies. Check every pre-existing value as well
    # as the new defaults, independently of the game's migration code.
    expected=json.loads(saved)
    for account in (expected,expected["freeHunt"]):
        for item in ("camera3","camera4"):
            assert item not in account["stock"]
            account["stock"][item]=0
    migrated=page.evaluate("localStorage['trophy.v2']")
    assert json.loads(migrated)==expected
    page.reload()
    expect(page.locator("#campBuild")).to_contain_text(updated)
    assert page.evaluate("localStorage['trophy.v2']")==migrated
    assert page.evaluate("""async()=>{const {restore}=await import("./src/game.js");
      const raw=localStorage["trophy.v2"];return JSON.stringify(restore(raw))===raw}""")
    assert not errors,errors
    print("Multi-window deferral, explicit activation, offline atlas, exact camera defaults and unchanged repeat load passed")
    browser.close()
    server.shutdown()
