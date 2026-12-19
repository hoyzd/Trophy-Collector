"""Exercise the real GLBs, classifiers and contact paths without touching a save."""
from playwright.sync_api import sync_playwright
import os
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--enable-unsafe-swiftshader'])
    page=b.new_page(service_workers='block')
    page.goto(os.getenv('GAME_URL','http://127.0.0.1:3092/')+'style.css')
    print(page.evaluate("""async()=>{
      const T=await import('./vendor/three.module.min.js');
      const {species}=await import('./src/game.js');
      const {fieldBuilder,savedBuilder,supported}=await import('./src/wildlife.js');
      const {skinHit,reservePose,fall}=await import('./src/buck/field.js');
      const {validContact}=await import('./src/impact.js');
      const {genetics}=await import('./src/genetics.js');
      const build=await fieldBuilder(species), scene=new T.Scene();
      const log=[];
      for(const spec of species.filter(supported)){
        const {name}=spec;
        const g=genetics(spec,'d'.repeat(32));
        const a=build(scene,spec,false,g);
        if(!a.bodyVersion)throw Error('fallback '+name);
        const other=build(scene,spec,false,g);
        if(a.head===other.head||a.meshes[0].material===other.meshes[0].material)throw Error('shared pose');
        if(a.bodyVersion==='antelope-1'){
          const female=build(scene,spec,false,genetics(spec,g.seed,0,false,{sex:'Female',months:70}));
          const expected=['Springbok','Gazelle','Bongo','Oryx','Eland','Duiker'].includes(name)?2:0;
          if(a.crownRoot.parent.name!=='Pedicles'||a.crownRoot.children.length!==2||
             female.crownRoot.children.length!==expected||a.crownRoot.children[0].material===other.crownRoot.children[0].material)
            throw Error('horn sockets or shared material '+name);
          female.root.removeFromParent();female.dispose();
        }
        if(name==='Lion'||name==='Cheetah'){
          for(const [sex,months,expected] of [['Male',90,'Tawny'],['Female',90,'Sand'],['Male',10,'Sand']]){
            const genes=genetics(spec,g.seed,0,false,{months,sex});
            const cat=build(scene,spec,false,genes),mesh=cat.meshes[0];
            if(name==='Lion'&&mesh.material.name!==expected)throw Error('wrong coat '+mesh.material.name);
            let steps=0,low=Infinity,peak=-Infinity;
            const trail={step(){steps++}},v=new T.Vector3(),rest=mesh.geometry.attributes.position;
            const nose=[];
            for(let j=0;j<rest.count;j++)if(rest.getX(j)>(name==='Cheetah'?.97:expected==='Sand'?1.08:.98))nose.push(j);
            Object.assign(cat,{phase:.6,velocity:genes.unit,mode:'walk',hurt:0,genes});
            for(let i=0;i<40;i++)cat.fieldPose(cat,.04,trail,i*.04,()=>0);
            if(steps<6||steps>10)throw Error('stride '+steps);
            cat.mode='drink';cat.velocity=0;
            for(let i=0;i<118;i++){
              cat.fieldPose(cat,.04,trail,1.6+i*.04,()=>0);
              if(i<40)continue;
              let h=Infinity;
              for(const j of nose)h=Math.min(h,mesh.getVertexPosition(j,v).y);
              low=Math.min(h,low);peak=Math.max(h,peak);
            }
            if(name==="Cheetah"&&months===90&&sex==="Male"){
              // Guard against vertices assigned to a nearby limb or tail
              // across a UV seam. Inspect edges of the deformed surface.
              const verts=Array.from({length:rest.count},()=>new T.Vector3());
              const index=mesh.geometry.index.array;
              for(let frame=0;frame<11;frame++){
                for(let j=0;j<rest.count;j++)mesh.getVertexPosition(j,verts[j]);
                for(let i=0;i<index.length;i+=3){
                  for(let k=0;k<3;k++){
                    const x=index[i+k],y=index[i+(k+1)%3];
                    if(verts[x].distanceTo(verts[y])>.29)throw Error('stretched edge '+[frame,x,y]);
                  }
                }
                cat.mode="flee";cat.velocity=6;
                cat.fieldPose(cat,.046,trail,6.4+.046*frame,()=>0);
              }
            }
            log.push([name,sex,months,steps,low,peak]);
            if(!(low>=-.003&&peak<.094))throw Error(JSON.stringify(log.at(-1)));
            cat.root.removeFromParent();cat.dispose();
          }
        }
        if(['Zebra','Warthog','Wildebeest'].includes(name)){
          const hog=name==='Warthog',bull=name==='Wildebeest';
          if((hog||bull)&&(other.crownRoot.parent!==other.head||other.crownRoot.children.length!==2))throw Error('tusk sockets');
          const foot=other.root.getObjectByName('ForeLFoot'),v=new T.Vector3();
          const mesh=other.meshes[0],rest=mesh.geometry.attributes.position;
          if(hog||bull){
            // A survey ear flick once carried the bull's shoulder along
            // and classified a broadside chest contact as a head hit.
            const {skinWeight:w,skinIndex:j}=mesh.geometry.attributes;
            for(let i=0;i<rest.count;i++)for(let k=0;k<4;k++){
              const bone=mesh.skeleton.bones[j.getComponent(i,k)];
              if(rest.getX(i)<.68&&w.getComponent(i,k)>=.25&&bone.name.startsWith("Ear"))throw Error("ear on shoulder "+name);
            }
            for(const x of [-.15,0,.12,.21,.28])for(const z of [-1,1]){
              const ray=new T.Raycaster(new T.Vector3(x,.74,3*z).multiplyScalar(g.unit),new T.Vector3(0,0,-z));
              const contact=ray.intersectObject(mesh)[0];
              if(!contact)throw Error("missing torso "+name);
              const {path}=skinHit(other,contact,ray.ray.direction);
              if(["Head","Neck"].includes(path.zone))throw Error("misclassified chest "+[name,x,z,path.zone]);
            }
          }
          let low=Infinity,high=-Infinity,steps=0;
          const trail={step(){steps++}};
          Object.assign(other,{phase:.17,velocity:g.unit,hurt:0,mode:'walk'});
          for(let frame=0;frame<125;frame++){
            other.fieldPose(other,.02,trail,frame*.02,()=>0);
            const y=foot.getWorldPosition(v).y/g.unit;
            low=Math.min(low,y);high=Math.max(high,y);
          }
          if(steps<(hog?12:10)||steps>(hog?18:16)||low<.068||high<.15)throw Error(JSON.stringify({steps,low,high}));
          Object.assign(other,{velocity:0,mode:'graze'});
          let mouth=Infinity,peak=0;
          const nose=[];
          for(let i=0;i<rest.count;i++)if(rest.getX(i)>(hog?1.08:bull?.83:.98))nose.push(i);
          for(let frame=0;frame<150;frame++){
            other.fieldPose(other,.04,trail,2.5+frame*.04,()=>0);
            if(frame<45)continue;
            let y=Infinity;
            for(const i of nose)y=Math.min(y,mesh.getVertexPosition(i,v).y);
            mouth=Math.min(mouth,y);peak=Math.max(peak,y);
          }
          if(mouth<0||peak>.069)throw Error(JSON.stringify({mouth,peak}));
          log.push([name+' steps, foot range, muzzle range',steps,low,high,mouth,peak]);
        }
        if(name==='Elephant'){
          const trunk=other.root.getObjectByName('Trunk5');
          const foot=other.root.getObjectByName('ForeLFoot');
          const start=trunk.getWorldPosition(new T.Vector3());
          let low=Infinity,high=-Infinity,steps=0,travel=0;
          const stride={step(){steps++}};
          Object.assign(other,{phase:.17,velocity:g.unit,hurt:0,mode:'walk'});
          for(let frame=0;frame<125;frame++){
            other.fieldPose(other,.02,stride,frame*.02,()=>0);
            if(frame<25)continue;
            const y=foot.getWorldPosition(new T.Vector3()).y/g.unit;
            low=Math.min(low,y);high=Math.max(high,y);
            travel=Math.max(travel,trunk.getWorldPosition(new T.Vector3()).distanceTo(start));
          }
          if(steps<8||steps>14||low<.12||high<.21||travel<.1||other.crownRoot.parent!==other.head||
              other.crownRoot.children.length!==2||trunk===a.root.getObjectByName('Trunk5'))
            throw Error(JSON.stringify({steps,low,high,travel}));
          const probe=new T.Vector3();
          Object.assign(other,{mode:'watch',velocity:0,scentAt:4});
          for(let f=0;f<80;f++)other.fieldPose(other,.02,stride,4+.02*f,()=>0);
          const lift=trunk.getWorldPosition(probe).y-start.y;
          if(lift<g.unit*.25)throw Error('missing scent response '+lift);
          log.push(['Elephant steps, foot range, swing, lift',steps,low,high,travel,lift]);
        }
        if(name==='Rhino'){
          const snapshot=JSON.stringify(g);
          const young=genetics(spec,g.seed,0,false,{months:9});
          const calf=build(scene,spec,false,young);
          const horns=m=>m.crownRoot.children.map(part=>{
            const points=part.geometry.attributes.position;
            const v=new T.Vector3();
            if(!points.count||points.array.some(n=>!isFinite(n)))throw Error('missing horn');
            return new T.Box3().setFromBufferAttribute(points).getSize(v).length();
          });
          const original=horns(a);
          if(original.length!==2||original.some((n,i)=>n<=horns(calf)[i]))throw Error('no horn growth');
          const skin=a.meshes[0],idx=skin.geometry.index;
          let horn=0;
          for(let i=0;i<idx.count;i+=3){
            if(a.hornAt({a:idx.getX(i),b:idx.getX(i+1),c:idx.getX(i+2)}))horn++;
          }
          if(horn<50||horn>1800)throw Error('horn face mask '+horn);
          if(a.crownRoot.parent!==a.head||JSON.stringify(original)!==JSON.stringify(horns(other))||
            JSON.stringify(g)!==snapshot)throw Error('changed saved trophy');
          log.push(['Horn faces',horn]);
          calf.root.removeFromParent();calf.dispose();
        }
        const trail={step(){}};const ground=(x,z)=>x*.035;
        Object.assign(a,{shadow:new T.Group(),phase:1,dir:1,genes:g,velocity:0,impacts:[],hurt:0});
        for(const mode of ['watch','walk','alert','graze','drink','rest','flee']){
          a.mode=mode;a.velocity=mode==='walk'?.7:mode==='flee'?2.6:0;
          for(let i=0;i<25;i++)(a.fieldPose??reservePose)(a,.05,trail,i*.05,ground);
          if(a.mode!==mode)throw Error('state changed');
          a.root.traverse(o=>{if(o.matrixWorld.elements.some(x=>!isFinite(x)))throw Error('bad transform '+o.name)});
        }
        const target=a.root.localToWorld(a.torso.position.clone());
        const ray=new T.Raycaster(target.clone().add(new T.Vector3(0,0,8)),new T.Vector3(0,0,-1));
        const hit=ray.intersectObjects(a.meshes)[0];
        if(!hit)throw Error('miss '+name);
        const {part,point,path}=skinHit(a,hit,ray.ray.direction);
        const impact={...path,path:[],point:point.toArray(),direction:[0,0,-1],contact:a.root.worldToLocal(hit.point.clone()).toArray()};
        for(let o=part;o!==a.root;o=o.parent)impact.path.unshift(o.parent.children.indexOf(o));
        if(!validContact(impact)||!path.inside)throw Error(JSON.stringify(impact));
        a.impacts.push(impact);
        for(let i=0;i<30&&!a.settled;i++)(a.collapse??fall)(a,.05,ground);
        if(!a.settled||!isFinite(a.root.position.y))throw Error('fall '+name);
        const preview=(await savedBuilder(spec,a.bodyVersion,false))(scene,spec,false,g);
        preview.display?.();
        const bone=impact.path.reduce((m,i)=>m.children[i],preview.root);
        if(!bone.isBone||bone.name!==part.name)throw Error('impact mismatch');
        log.push([name,path.zone,bone.name,impact.path.length]);
        for(const actor of [a,other,preview]){actor.root.removeFromParent();actor.dispose()}
      }
      return log;
    }"""))
    page.route('**/hippo.glb',lambda r:r.abort())
    page.reload()
    assert page.evaluate("""async()=>{
        const {regions}=await import('./src/game.js'),T=await import('./vendor/three.module.min.js');
        const {genetics}=await import('./src/genetics.js'),{fieldBuilder}=await import('./src/wildlife.js');
        const spec=regions[2].find(s=>s.name==='Hippo');
        const model=(await fieldBuilder([spec]))(new T.Scene(),spec,false,genetics(spec));
        return !model.bodyVersion&&!!model.legs;
    }""")
    print('Unavailable hippo GLB retained classic fallback')
    b.close()
