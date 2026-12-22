"""Actual whitetail rig physics on flat and sloped terrain; no FPS claim."""
import json
from playwright.sync_api import sync_playwright
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path="/usr/bin/chromium",args=["--enable-unsafe-swiftshader"])
    page=browser.new_page()
    page.goto("http://127.0.0.1:3000/")
    rows=page.evaluate("""async()=>{
      const T=await import('./vendor/three.module.min.js');
      const {prepare}=await import('./src/buck/model.js');
      const {fall}=await import('./src/buck/field.js');
      const {deer}=await import('./src/reserve.js');
      const {genetics}=await import('./src/genetics.js');
      const make=await prepare(false),scene=new T.Scene(),result=[];
      for(const [i,life] of [{months:72},{months:36,sex:'Female'},{months:4},{months:72,form:'Non-typical'}].entries()){
        const genes=genetics(deer[0],(i+10).toString(16).repeat(32),0,false,{...life,farmRack:2});
        const a={...make(scene,deer[0],false,genes),genes,shadow:new T.Group(),ragdollEnabled:true,
          velocity:i%2?3.1:.7,phase:i,impacts:[{zone:i%2?'Abdomen':'Neck',direction:[0,0,i%2?-1:1]}]};
        const height=i%2?(x,z)=>-.12*x+.045*z:()=>0;
        a.root.rotation.order='YXZ';a.root.position.y=height(0,0);
        a.pose(.3,.8,i%2?.6:0);a.root.updateMatrixWorld(true);
        const initial=a.bone('FrontLowerLeft').rotation.z;
        let maxChange=0;
        for(let k=0;k<240&&!a.settled;k++){
          fall(a,1/60,height);
          maxChange=Math.max(maxChange,Math.abs(a.bone('FrontLowerLeft').rotation.z-initial));
          if(!a.root.position.toArray().every(Number.isFinite))throw Error('nonfinite body');
          if(a.ragdoll.joints.some(j=>j.angle<j.min-1e-7||j.angle>j.max+1e-7))throw Error('joint limit');
        }
        if(!a.settled||!a.ragdoll.contacts||maxChange<.05)throw Error('no articulated settlement');
        let bottom=Infinity;const p=new T.Vector3();
        for(const mesh of [...a.meshes,...a.crownRoot.children.filter(o=>o.isMesh)]){
          for(let k=0;k<mesh.geometry.attributes.position.count;k++){
            mesh.getVertexPosition(k,p).applyMatrix4(mesh.matrixWorld);bottom=Math.min(bottom,p.y-height(p.x,p.z));
          }
        }
        if(Math.abs(bottom)>.002)throw Error('settled terrain contact '+bottom);
        const settled=a.root.matrixWorld.toArray(),steps=a.ragdoll.steps;
        for(let k=0;k<30;k++)fall(a,1/60,height);
        if(steps!==a.ragdoll.steps||settled.some((x,k)=>x!==a.root.matrixWorld.elements[k]))throw Error('settled solver still moving');
        result.push({unit:genes.unit,roll:a.root.rotation.x,steps,contacts:a.ragdoll.contacts,bottom,maxChange,x:a.root.position.x});
        a.dispose();
      }
      return result;
    }""")
    assert len(rows)==4,rows
    print("Actual whitetail articulated collapse:",json.dumps(rows),flush=True)
    browser.close()
