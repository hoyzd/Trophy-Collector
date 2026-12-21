"""Sample deformed skin and antlers in the farm's level local coordinate system."""
from playwright.sync_api import sync_playwright
import os

with sync_playwright() as p:
    b=p.chromium.launch(executable_path="/usr/bin/chromium",args=["--enable-unsafe-swiftshader"])
    page=b.new_page()
    page.goto(os.getenv("GAME_URL","http://127.0.0.1:3000/"))
    results=page.evaluate("""async()=>{
      const T=await import('./vendor/three.module.min.js');
      const {prepare}=await import('./src/buck/model.js');
      const {farmPose,fall}=await import('./src/buck/field.js');
      const {flush,alertDeer}=await import('./src/farm.js');
      const {deer}=await import('./src/reserve.js');
      const {genetics}=await import('./src/genetics.js');
      const create=await prepare(false);
      const scene=new T.Scene(),seed='ccccccccccccccccccccccccccccccaf';
      const w={seconds:12,farm:{site:0,plots:[{corn:true}]}};
      const actors=[{months:72},{months:36,sex:'Female'},{months:4},{months:72,form:'Non-typical'}].map((life,i)=>{
        const genes=genetics(deer[0],seed,0,false,{...life,farmRack:2});
        return {...create(scene,deer[0],false,genes),genes,phase:i,hurt:0,
          shadow:new T.Group(),record:{trip:{site:0,start:0,speed:1,dir:1,stop:0,lane:.3,wait:10}},
          impacts:[{zone:i%2?'Abdomen':'Body',direction:[0,0,i%2?1:-1]}]};
      });
      if(new Set(actors.map(a=>a.head)).size!==actors.length)throw Error('shared rig');
      const stats=[];
      for(const a of actors){
        let min=1,max=-1,air=0,landings=0;
        for(let k=0;k<22;k++){
          w.seconds=9+k*.32;
          farmPose(a,w,.08,{step(){}},k*.39);
          const floor=new T.Box3().setFromObject(a.root,true).min.y;
          min=Math.min(min,floor);max=Math.max(max,floor);
        }
        const r=a.record.trip;
        if(a.phase===0){
          const original={...r};
          Object.assign(r,{span:15,travel:true,speed:1.6,start:0,entry:1,exit:-1});
          for(let i=0;i<24;i++){
            w.seconds=i*.35;
            farmPose(a,w,.08,{step(){}},i*.35);
            if(a.mode==="flee")throw Error("false flight");
            const floor=new T.Box3().setFromObject(a.root,true).min.y;
            min=Math.min(min,floor);max=Math.max(max,floor);
          }
          if(a.mode!=="trot")throw Error("no trot");
          delete r.travel;delete r.entry;delete r.exit;Object.assign(r,original);
        }
        Object.assign(r,{span:15,rest:true});
        for(let i=0;i<50;i++){
          w.seconds=15+i*.06;
          farmPose(a,w,.06,{step(){}},w.seconds);
          const y=new T.Box3().setFromObject(a.root,true).min.y;
          if(Math.abs(y)>.009)throw Error('rest floor '+[a.phase,i,y]);
        }
        if(a.fold!==1||a.mode!=='bedded')throw Error('rest');
        if(a.genes.length && new T.Box3().setFromObject(a.crownRoot,true).min.y<.08)
          throw Error('rack');
        if(a.phase!==2){
          if(a.phase===0)alertDeer(r,w.seconds,4);
          else flush(a.record,w.seconds,3.2);
          for(let k=0;k<16;k++){
            w.seconds+=.06;
            farmPose(a,w,.06,{step(){}},w.seconds);
            if(k<12&&Math.abs(a.root.position.x)>.001)throw Error('sliding while rising');
          }
          if(a.fold!==0)throw Error('rise');
        }
        if(a.phase%2){
          Object.assign(a.record.trip,{start:w.seconds,speed:5.1,wait:0,bolt:w.seconds});
          a.limp=.3;
          for(let k=0;k<48;k++){
            w.seconds+=.045;
            farmPose(a,w,.045,{step(){}},20+k*.045);
            const floor=new T.Box3().setFromObject(a.root,true).min.y;
            // Walk and bed remain grounded. At full gallop test each
            // staggered touchdown and require a real suspension interval.
            min=Math.min(min,floor);
            if(a.running>.99){
              const contact=[0,.09,.46,.55].some(offset=>(a.stride*.92+offset)%1<.19);
              if(contact){
                max=Math.max(max,floor);
                landings++;
              }else air=Math.max(air,floor);
            }
          }
          if(landings<4 || air<.02 || air>.13)throw Error('gallop '+[landings,air]);
          if(a.running<.99||a.bone('Tail').rotation.z>.3)throw Error('failed gait transition');
        }
        for(let k=0;k<17;k++)fall(a,.08);
        const down=new T.Box3().setFromObject(a.root,true).min.y;
        stats.push({min,max,air,landings,down,settled:a.settled});
        a.dispose();
      }
      return stats;
    }""")
    print(results)
    for row in results:
        assert row["settled"] and abs(row["down"])<.001
        assert row["min"]>-.003 and row["max"]<.003
    b.close()
