"""Read-only comparable actual GLB visual inspection in software WebGL.
Serve workspace containing wildlife-terrain/vendor and model files.
"""
import base64,json,os,sys
from pathlib import Path
from PIL import Image,ImageDraw
from playwright.sync_api import sync_playwright
ref=sys.argv[1];out=Path(sys.argv[2]);out.mkdir(parents=True,exist_ok=True)
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.getenv('CHROMIUM_BIN','/tmp/phase7-browser-local/chrome-headless-shell-linux64/chrome-headless-shell'),args=['--enable-unsafe-swiftshader','--no-sandbox'])
 p=b.new_page(viewport={'width':844,'height':390},has_touch=True,is_mobile=True,service_workers='block');errors=[];p.on('pageerror',lambda e:errors.append(str(e)));p.goto(os.getenv('GAME_URL','http://127.0.0.1:3240/wildlife-terrain/style.css'))
 result=p.evaluate("""async(url)=>{
 const T=await import('/wildlife-terrain/vendor/three.module.min.js'),{GLTFLoader}=await import('/wildlife-terrain/src/buck/loaders/GLTFLoader.js');
 const bytes=await(await fetch(url)).arrayBuffer(),sha=[...new Uint8Array(await crypto.subtle.digest('SHA-256',bytes))].map(x=>x.toString(16).padStart(2,'0')).join('');
 const asset=await new GLTFLoader().parseAsync(bytes,''),model=asset.scene;model.updateMatrixWorld(true);
 const bounds=new T.Box3().setFromObject(model,true),center=bounds.getCenter(new T.Vector3()),size=bounds.getSize(new T.Vector3());
 if(![size.x,size.y,size.z].every(x=>Number.isFinite(x)&&x>0))throw Error('invalid actual GLB bounds');
 const pivot=new T.Group(),shape=new T.Group();shape.position.copy(center).multiplyScalar(-1);shape.add(model);pivot.add(shape);pivot.scale.setScalar(1.65/Math.max(size.x,size.y,size.z));
 const scene=new T.Scene();scene.background=new T.Color(0x5c625a);scene.add(pivot,new T.HemisphereLight(0xe6ecf4,0x595043,1.6));
 const light=new T.DirectionalLight(0xffedda,1.7);light.position.set(3,5,4);scene.add(light);let meshes=0,verts=0,tris=0;
 model.traverse(o=>{if(o.isMesh){meshes++;verts+=o.geometry.attributes.position.count;tris+=(o.geometry.index?.count??o.geometry.attributes.position.count)/3;}});
 const c=new T.OrthographicCamera(-1.92,1.92,.89,-.89,.02,50),r=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});r.setSize(844,390,false);
 const views=[];for(let angle=0;angle<360;angle+=45){const a=angle*Math.PI/180;c.position.set(3*Math.cos(a),.37,3*Math.sin(a));c.lookAt(0,0,0);r.render(scene,c);r.getContext().finish();if(r.getContext().getError())throw Error('software WebGL render failed');views.push({angle,data:r.domElement.toDataURL('image/jpeg',.92)});}
 r.dispose();return {sourceSha256:sha,meshes,vertices:verts,triangles:tris,bounds:size.toArray(),softwareBrowser:true,staticSourceOnly:true,views};
 }""",ref)
 sheet=Image.new('RGB',(1688,800),'#242424');draw=ImageDraw.Draw(sheet)
 for i,s in enumerate(result['views']):
  name=f"view-{s['angle']:03d}.jpg";(out/name).write_bytes(base64.b64decode(s.pop('data').split(',',1)[1]));s['file']=name
  im=Image.open(out/name);im.thumbnail((422,195));x=i%4*422;y=i//4*400;sheet.paste(im,(x,y+85));draw.text((x+5,y+285),f"{s['angle']} degrees",fill='white')
 sheet.save(out/'actual-source-review.jpg',quality=88);result['pageErrors']=errors;(out/'report.json').write_text(json.dumps(result,indent=2)+'\n');print({k:v for k,v in result.items()if k!='views'});b.close()
