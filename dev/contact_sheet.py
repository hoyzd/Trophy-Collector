"""Rebuild Scragg's three trail-camera frames from the in-game rig and farm."""
from pathlib import Path
import base64, os
from playwright.sync_api import sync_playwright

dest=Path(os.environ.get("CONTACT_DIR","src/story"))
dest.mkdir(exist_ok=True,parents=True)
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path="/usr/bin/chromium",args=["--enable-unsafe-swiftshader"])
    page=b.new_page(service_workers="block")
    errors=[]
    page.on("console",lambda m:errors.append(m.text) if m.type=="error" else None)
    page.goto(os.getenv("GAME_URL","http://127.0.0.1:3092/"))
    frames=page.evaluate("""async()=>{
      const T=await import('./vendor/three.module.min.js');
      const {canid,loadCanid,scragg}=await import('./src/canid.js');
      const {ohioWorld}=await import('./src/ohioWorld.js');
      const {loadOhio}=await import('./src/assets.js');
      const {shadow}=await import('./src/world.js');
      const [asset,assets]=await Promise.all([loadCanid(),loadOhio()]);
      const scene=new T.Scene(), camera=new T.PerspectiveCamera(3.3,16/9,.1,900);
      const r=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});
      r.setSize(960,540);
      const w={seconds:297,key:"3".repeat(32),farm:{site:3,plots:[{},{},{},{}]}};
      const env=ohioWorld(scene,w,assets);
      env.switchTo(3);
      const spot=shadow(scene);
      const frames=[];
      for(const [key,x,z,angle,motion,phase] of [
        ["dusk",1.4,-22,.29,"Walk",.45],[scragg,.46,-21,.02,"Idle",0],["sand",-2.8,-21,-.14,"Walk",.91]]){
        w.seconds+=8;
        env(phase);
        const actor=canid(asset,key);
        scene.add(actor.root);
        const y=env.height(x,z);
        actor.root.rotation.y=-Math.PI/2+angle;
        actor.root.position.set(x,y,z);
        actor.pose(motion,phase);
        spot.position.set(x,y+.009,z);
        spot.scale.set(.68,.18,1);
        camera.position.set(0,1.03,0);
        camera.lookAt(x,y+.45,z);
        r.render(scene,camera);
        frames.push(r.domElement.toDataURL('image/webp',.89).split(',')[1]);
        scene.remove(actor.root);
        actor.dispose();
      }
      r.dispose();
      return frames;
    }""")
    assert not errors,errors
    for i,data in enumerate(frames):
        (dest/("fence"+str(i)+".webp")).write_bytes(base64.b64decode(data))
    b.close()
