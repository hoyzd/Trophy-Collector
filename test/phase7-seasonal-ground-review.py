"""Actual staged landscape render through real regional season weather."""
import base64,json,os
from pathlib import Path
from playwright.sync_api import sync_playwright
out=Path(os.getenv('SEASONAL_REVIEW_DIR','candidate-output/seasonal-ground'));out.mkdir(parents=True,exist_ok=True)
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.environ['CHROMIUM_BIN'],args=['--enable-unsafe-swiftshader','--no-sandbox'])
 p=b.new_page(viewport={'width':844,'height':390},has_touch=True,is_mobile=True,device_scale_factor=1,service_workers='block');errors=[];p.on('pageerror',lambda m:errors.append(str(m)));p.on('console',lambda m:errors.append(m.text) if m.type=='error' and ('Shader' in m.text or 'WebGL' in m.text) else None)
 p.goto(os.getenv('GAME_URL','http://127.0.0.1:3215/'))
 rows=p.evaluate("""async({only,width})=>{
 const T=await import('/vendor/three.module.min.js'),{world}=await import('/src/world.js'),{regionSlot}=await import('/src/v4RegionSlots.js'),{visitorWeather}=await import('/src/v4Habitat.js'),{loadExpansionScenery}=await import('/src/assets.js');
 const scenery=await loadExpansionScenery(),renderer=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true}),result=[],height=width===844?390:320;
 renderer.setSize(width,height,false);
 const fixtures=[['alaska',2,6,0],['canada',3,6,0],['new-zealand',3,0,6],['siberia',2,6,0],['florida',4,6,0]].filter(v=>!only||v[0]===only);
 for(const [id,site,summerMonth,winterMonth] of fixtures){
  const scene=new T.Scene(),region=regionSlot(id),terrain=world(scene,region,0,false,scenery,true,{id,site});
  const camera=new T.PerspectiveCamera(43,width/height,.025,180);camera.position.set(0,terrain.height(0,0)+1.46,0);camera.lookAt(0,terrain.height(0,-24)+.6,-24);
  const samples=()=>Array.from({length:21},(_,i)=>[terrain.height(i-10,-10-i),terrain.water(i-10,-10-i)]);
  const physical=JSON.stringify({samples:samples(),obstacles:terrain.obstacles});
  let clock=0;
  const snap=(weather,label)=>{
   terrain.setWeather(weather);for(let i=0;i<28;i++)terrain(clock+=.2);renderer.render(scene,camera);renderer.getContext().finish();
   if(renderer.getContext().isContextLost())throw Error('Renderer lost');
   const rgba=new Uint8Array(width*height*4),gl=renderer.getContext();gl.readPixels(0,0,width,height,gl.RGBA,gl.UNSIGNED_BYTE,rgba);
   let bright=0,neutral=0,lum=0,n=0;
   for(let y=10;y<height*.43;y+=2)for(let x=width*.10|0;x<width*.9;x+=2){const i=(y*width+x)*4,a=rgba[i],b=rgba[i+1],c=rgba[i+2];lum+=(a+b+c)/3;n++;if(Math.min(a,b,c)>140)bright++;if(Math.max(a,b,c)-Math.min(a,b,c)<29&&Math.min(a,b,c)>115)neutral++;}
   return {label,season:weather.season,weather:weather.weather,groundCover:terrain.seasonalSnowCover(),brightFraction:bright/n,neutralFraction:neutral/n,meanGroundLum:lum/n,image:renderer.domElement.toDataURL('image/jpeg',.95)};
  };
  const summer=visitorWeather(region,id+'/'+site,330,summerMonth),winter=visitorWeather(region,id+'/'+site,330,winterMonth);
  const a=snap(summer,'summer'),b=snap(winter,'winter'),c=snap(summer,'return summer');
  if(JSON.stringify({samples:samples(),obstacles:terrain.obstacles})!==physical)throw Error('Season altered physical terrain');
  if(id==='florida'){if(b.groundCover!==0)throw Error('Tropical snow');}else if(!(b.groundCover>a.groundCover+.12&&b.meanGroundLum>a.meanGroundLum+8&&Math.abs(c.groundCover-a.groundCover)<.002))throw Error('Season actual visual or reversible contrast failed '+id+' '+JSON.stringify([a,b,c].map(({image,...v})=>v)));
  result.push({id,site,width,height,physicalUnchanged:true,stages:[a,b,c]});
 }
 renderer.dispose();return result;
 }""",{"only":os.getenv('SEASONAL_ONLY'),"width":int(os.getenv('SEASONAL_WIDTH','844'))})
 b.close()
 assert not errors,errors
 for r in rows:
  for i,k in enumerate(r['stages']):
   f=out/(r['id']+'-'+str(r['width'])+'-'+str(i)+'.jpg');f.write_bytes(base64.b64decode(k.pop('image').split(',',1)[1]));k['file']=f.name
 (out/'report.json').write_text(json.dumps(rows,indent=2)+'\n')
 print(json.dumps(rows,indent=2))
