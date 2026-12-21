"""Render actual model coat variants through the browser GPU pipeline for review."""
from playwright.sync_api import sync_playwright
from pathlib import Path
import json
out=Path('candidate-output/coat-review');out.mkdir(exist_ok=True)
with sync_playwright() as pw:
    browser=pw.chromium.launch(args=['--enable-unsafe-swiftshader','--no-sandbox'])
    page=browser.new_page(service_workers='block',viewport={'width':900,'height':620})
    errors=[]
    page.on('console',lambda msg:errors.append(msg.text) if msg.type=='error' and ('Shader' in msg.text or 'WebGL' in msg.text) else None)
    page.goto('http://127.0.0.1:3092/style.css')
    names=['Mountain lion','Black bear','Coyote','Red fox']
    result=page.evaluate("""async(names)=>{
      const T=await import('/vendor/three.module.min.js');
      const {GLTFLoader}=await import('/src/buck/loaders/GLTFLoader.js');
      const {expansionCandidateFile,expansionCandidateModel}=await import('/src/v4ExpansionCandidateRig.js');
      const coats=['Natural','Pale','Leucistic','Albino','Melanistic','Piebald'];
      const renderer=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});
      renderer.setSize(900,620);renderer.setPixelRatio(1);
      const sheet=document.createElement('canvas');sheet.width=900;sheet.height=620;
      const ctx=sheet.getContext('2d'),results=[];
      document.body.replaceChildren(sheet);document.body.style.margin='0';
      window.coatSheets={};
      for(const name of names){
        const asset=await new GLTFLoader().loadAsync('/candidate-output/animated-candidates/'+expansionCandidateFile(name)+'.glb');
        const scene=new T.Scene();scene.background=new T.Color('#303d38');
        scene.add(new T.HemisphereLight(0xfff7e9,0x78847a,2.4));
        const sun=new T.DirectionalLight(0xffedcd,2.1);sun.position.set(3,4,5);scene.add(sun);
        const camera=new T.OrthographicCamera(-1.2,1.2,.92,-.92,.01,20);
        ctx.fillStyle='#26332e';ctx.fillRect(0,0,900,620);
        ctx.fillStyle='#f2ebd7';ctx.font='20px sans-serif';ctx.fillText(name+' — coat review',14,25);
        const images=new Set();
        for(const [i,coat] of coats.entries()){
          const a=expansionCandidateModel(asset,scene,name,{unit:1,frame:1,chest:1,shade:2,coat,seed:'ab'.repeat(16)});
          const box=new T.Box3().setFromObject(a.root),center=box.getCenter(new T.Vector3()),size=box.getSize(new T.Vector3());
          const span=Math.max(size.x*1.18,size.y*1.50,.3);
          camera.left=-span*.55;camera.right=span*.55;camera.top=span*.48;camera.bottom=-span*.48;camera.updateProjectionMatrix();
          camera.position.copy(center).add(new T.Vector3(1,.26,4));camera.lookAt(center);
          renderer.setSize(300,270);renderer.render(scene,camera);
          images.add(renderer.domElement.toDataURL());
          const x=i%3*300,y=40+Math.floor(i/3)*290;
          ctx.drawImage(renderer.domElement,x,y,300,270);
          ctx.fillStyle='#f2ebd7';ctx.font='15px sans-serif';ctx.fillText(coat,x+10,y+19);
          a.dispose();
        }
        if(images.size!==coats.length)throw Error('Non-distinct rendered coats '+name+' '+images.size);
        const markingImages=new Set();
        for(const seed of ['ab'.repeat(16),'cd'.repeat(16),'ef'.repeat(16),'ab'.repeat(16)]){
          const a=expansionCandidateModel(asset,scene,name,{unit:1,frame:1,chest:1,shade:2,coat:'Piebald',seed});
          renderer.render(scene,camera);markingImages.add(renderer.domElement.toDataURL());a.dispose();
        }
        if(markingImages.size!==3)throw Error('Nonpersistent or identical individual patterns '+name+' '+markingImages.size);
        window.coatSheets[name]=sheet.toDataURL('image/png');
        results.push({species:name,distinctCoatRenders:images.size,distinctIndividualPatterns:markingImages.size});
      }
      renderer.dispose();return results;
    }""",names)
    assert not errors,errors
    import base64
    for name in names:
        data=page.evaluate("(name)=>window.coatSheets[name]",name)
        (out/(name.lower().replace(' ','-')+'.png')).write_bytes(base64.b64decode(data.split(',')[1]))
    (out/'report.json').write_text(json.dumps(result,indent=2))
    print(json.dumps(result))
    browser.close()
