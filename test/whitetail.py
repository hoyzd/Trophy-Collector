"""Isolated, reproducible asset review. No profile fixtures or live account."""
from pathlib import Path
import os
import sys
from playwright.sync_api import sync_playwright

output = Path(sys.argv[1] if len(sys.argv) > 1 else "/tmp/whitetail-review")
output.mkdir(parents=True, exist_ok=True)
url = os.getenv("GAME_URL", "http://127.0.0.1:3000/") + "dev/buck/?clean&"
with sync_playwright() as playwright:
    browser = playwright.chromium.launch(executable_path="/usr/bin/chromium",
                                         args=["--enable-unsafe-swiftshader"])
    page = browser.new_page(viewport={"width": 1250, "height": 880})
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.on("console", lambda m: errors.append(m.text) if "Shader Error" in m.text else None)

    def visit(query):
        page.goto(url + query)
        page.wait_for_function("!!window.review", timeout=60000)
        page.evaluate("document.fonts.ready")
        assert page.evaluate("localStorage.length") == 0
        assert not errors, errors

    def save(name):
        page.screenshot(path=output / (name + ".png"))
        assert not errors, errors
        print(name, page.evaluate("review.view.renderer.info.render"))

    visit("")
    before = page.evaluate("review.g")
    assert before["metrics"]["points"] == 10
    for name in ("side", "front", "rear", "quarter", "face", "rack"):
        page.evaluate("v=>review.view.frame(...review.presets[v])", name)
        save(name)

    print(page.evaluate("""async()=>{
      const {formation}=await import("../../src/trophy.js");
      const {deer}=await import("../../src/reserve.js");
      const {model}=review.view;
      const paths=formation(deer[0],review.g);
      paths.forEach(({path},i)=>{
        const p=model.crownRoot.children[i].geometry.attributes.position;
        if(p.count!==path.length || !path.every((v,n)=>v.every(
          (x,k)=>Math.abs(x-p.getComponent(n,k))<.00001)))throw Error("rack path");
      });
      const guard=model.root.getObjectByName("Guard coat");
      const {geometry,skeleton}=guard;
      if(skeleton!==model.meshes[0].skeleton)throw Error("guard skeleton");
      const w=geometry.attributes.skinWeight;
      if(!w.count || w.count>18000*3)throw Error("guard budget");
      for(let i=0;i<w.count;i++){
        const sum=w.getX(i)+w.getY(i)+w.getZ(i)+w.getW(i);
        if(!(Math.abs(sum-1)<.00001))throw Error("guard weight");
      }
      for(const mesh of [guard,...model.crownRoot.children]){
        for(const attribute of Object.values(mesh.geometry.attributes)){
          if(!attribute.array.every(Number.isFinite))throw Error("invalid surface");
        }
      }
      return {tufts:w.count/3};
    }"""))
    print(page.evaluate("""async()=>{
      const {Vector3,Box3}=await import('../../vendor/three.module.min.js');
      const {view}=review, m=view.model, mesh=m.meshes[0];
      if(m.meshes.length!==2 || mesh.skeleton.bones.length!==23 ||
         !mesh.material.normalMap || !mesh.material.map)throw Error("missing skin or materials");
      let reference, original, change=0;
      const testPoint=new Vector3();
      for(const time of [0,.1,.4,.8,1.4,2.1]){
        m.pose(time, time>0?1:0);
        const mount=m.head.worldToLocal(m.crownRoot.getWorldPosition(testPoint)).clone();
        reference??=mount;
        if(reference.distanceTo(mount)>.00001)throw Error("detached rack");
        const skin=new Box3().setFromObject(mesh,true);
        if(!Number.isFinite(skin.min.y)||skin.min.y<-.08||skin.min.y>.05)
          throw Error("invalid stance "+skin.min.y);
        const point=m.meshes[1].getVertexPosition(30,testPoint).clone();
        original??=point;
        change=Math.max(change,point.distanceTo(original));
      }
      if(change<.02)throw Error("static skin");
      // Check real skin vertices on each hoof throughout a stride.
      const feet=[[],[],[],[]], phases=[0,.5,.26,.76];
      const p=mesh.geometry.attributes.position;
      for(let i=0;i<p.count;i++){
        if(p.getY(i)<.045)feet[(p.getX(i)<0?2:0)+(p.getZ(i)>0?1:0)].push(i);
      }
      const raised=[0,0,0,0],prev=[];
      let maxGap=0,maxSlide=0;
      for(let f=0;f<40;f++){
        m.pose(f/40/.92,1);
        feet.forEach((foot,i)=>{
          const y=Math.min(...foot.map(v=>mesh.getVertexPosition(v,testPoint).y));
          const phase=(f/40+phases[i])%1;
          if(phase<=.62){
            maxGap=Math.max(maxGap,Math.abs(y));
            const planted=mesh.getVertexPosition(foot[0],testPoint).x+.49*f/40;
            if(prev[i]!==undefined)maxSlide=Math.max(maxSlide,Math.abs(planted-prev[i]));
            prev[i]=planted;
          }else{
            prev[i]=undefined;
            raised[i]=Math.max(raised[i],y);
          }
        });
      }
      if(!(maxGap<.003 && maxSlide<.003 && Math.min(...raised)>.045))
        throw Error("hoof contact "+JSON.stringify({maxGap,maxSlide,raised}));
      return {skinTravel:change,maxGap,maxSlide,raised,heap:performance.memory?.usedJSHeapSize};
    }"""))
    visit("view=field")
    assert page.evaluate("Math.abs(review.view.camera.position.z)<.01 && review.view.camera.fov===43")
    assert not page.evaluate('!!review.view.model.root.getObjectByName("Guard coat")')
    save("field")
    visit("view=harvest")
    assert page.evaluate("review.g") == before
    save("harvest")
    page.click("[data-cmd=measure]")
    assert page.locator(".segments button").count() == len(before["metrics"]["segments"])
    page.locator(".segments button").nth(2).click()
    page.fill(".notes input", "Isolated")
    page.click("[data-cmd=name]")
    assert page.evaluate("localStorage.length") == 0
    if "--skip-legacy" not in sys.argv:
        visit("old")
        save("before")
    visit("coat=Piebald&form=Non-typical")
    save("piebald")
    visit("month=2")
    assert not page.evaluate("review.view.model.crownRoot.children.length")
    save("shed-season")
    browser.close()
