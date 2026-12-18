"""Orbit both inspection assets in disposable software WebGL contexts."""
from playwright.sync_api import sync_playwright
import os
import sys

with sync_playwright() as p:
    browser = p.chromium.launch(executable_path="/usr/bin/chromium",
                                args=["--enable-unsafe-swiftshader"])
    for variant in sys.argv[1:] or ["old", "skinned"]:
        page = browser.new_page(viewport={"width": 704, "height": 396})
        page.goto(os.getenv("GAME_URL", "http://127.0.0.1:3000/") +
                  "dev/buck/?clean&" + variant)
        page.wait_for_function("!!window.review", timeout=60000)
        print(variant, page.evaluate("""async()=>{
          const {view}=review, marks=[];
          for(let i=0;i<25;i++){
            marks.push(await new Promise(requestAnimationFrame));
            view.frame(i*Math.PI/12,.065);
          }
          const elapsed=marks.at(-1)-marks[0];
          const times=marks.slice(1).map((t,i)=>t-marks[i]).sort((a,b)=>a-b);
          const {triangles,calls}=view.renderer.info.render;
          return {ready:marks[0],avg:elapsed/24,p95:times[22],fps:24000/elapsed,
            triangles,calls,heap:performance.memory?.usedJSHeapSize};
        }"""))
        page.close()
    browser.close()
