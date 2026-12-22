"""Create three alpha cards from actual CC0 Poly Haven pine source geometry.
Inputs pinned to publisher paths and MD5. No downloads or tools at runtime.
Run: python dev/scenery-intake/pine_cards.py /tmp/phase7-pine --out /tmp/pine-cards
"""
import argparse,hashlib,json,math,struct,subprocess,tempfile
from pathlib import Path
import numpy as np
from PIL import Image
p=argparse.ArgumentParser();p.add_argument('source',type=Path);p.add_argument('--out',type=Path,required=True);a=p.parse_args()
paths={
 'pine.gltf':'237a7672645631550ae571743aa9f55b',
 'pine_sapling_small.bin':'76dd1802d8de128c812f2e124a258b35',
 'textures/pine_sapling_small_bark_diff_1k.jpg':'7d3a558ed614c7e75594c7be3bf80311',
 'textures/pine_sapling_small_twig_diff_1k.jpg':'dacc918bb421968e9ccc1956d78a2dbe',
 'textures/twig_alpha.png':'9890eccee0444fd263dad2133338583f'}
for name,md5 in paths.items():
 assert hashlib.md5((a.source/name).read_bytes()).hexdigest()==md5,name
doc=json.loads((a.source/'pine.gltf').read_text());binary=(a.source/'pine_sapling_small.bin').read_bytes()
def read(i):
 x=doc['accessors'][i];v=doc['bufferViews'][x['bufferView']]
 n={'SCALAR':1,'VEC2':2,'VEC3':3}[x['type']];dt=np.dtype({5123:'<u2',5125:'<u4',5126:'<f4'}[x['componentType']])
 return np.ndarray((x['count'],n),dtype=dt,buffer=binary,offset=v.get('byteOffset',0)+x.get('byteOffset',0),strides=(v.get('byteStride',n*dt.itemsize),dt.itemsize)).copy()
bark=Image.open(a.source/'textures/pine_sapling_small_bark_diff_1k.jpg').convert('RGBA')
twig=Image.open(a.source/'textures/pine_sapling_small_twig_diff_1k.jpg').convert('RGBA')
tw,th=twig.size;assert (tw,th)==bark.size
twig.putalpha(Image.open(a.source/'textures/twig_alpha.png').convert('L'))
textures=bark.tobytes()+twig.tobytes()
a.out.mkdir(parents=True,exist_ok=True);report=[]
with tempfile.TemporaryDirectory() as t:
 exe=Path(t)/'raster';subprocess.run(['g++','-O3','-std=c++17',str(Path(__file__).with_name('raster_card.cpp')),'-o',str(exe)],check=True)
 for idx,m in enumerate(doc['meshes']):
  bits=[];allpos=[]
  ang=idx*.72;c,s=math.cos(ang),math.sin(ang)
  rot=np.array([[c,0,s],[0,1,0],[-s,0,c]],float)
  for prim in m['primitives']:
   x=prim['attributes'];pos=read(x['POSITION'])@rot.T;uv=read(x['TEXCOORD_0']);norm=read(x['NORMAL'])@rot.T;faces=read(prim['indices']).reshape(-1,3)
   allpos.append(pos);bits.append((pos,uv,norm,faces,prim['material']))
  allpos=np.concatenate(allpos);lo,hi=allpos.min(0),allpos.max(0)
  W=H=768;scale=(H-32)/max(hi[1]-lo[1],hi[0]-lo[0]);pack=[]
  for pos,uv,norm,faces,mat in bits:
   projected=np.column_stack((W/2+(pos[:,0]-(lo[0]+hi[0])/2)*scale,H-16-(pos[:,1]-lo[1])*scale,pos[:,2],uv))
   shade=np.clip(.78+.30*np.abs(norm[faces].mean(1)@np.array([.4,.8,.45])),.70,1.08)
   rows=np.column_stack((projected[faces].reshape(-1,15),shade,np.full(len(faces),mat)))
   pack.append(rows.astype('<f4'))
  triangles=np.concatenate(pack);data=struct.pack('<IIIII',W,H,len(triangles),tw,th)+textures+triangles.tobytes()
  run=subprocess.run([str(exe)],input=data,stdout=subprocess.PIPE,check=True)
  assert len(run.stdout)==W*H*4
  im=Image.frombytes('RGBA',(W,H),run.stdout)
  bbox=im.getbbox();assert bbox and bbox[2]-bbox[0]>50
  im=im.crop(bbox);im.thumbnail((384,576),Image.Resampling.LANCZOS)
  # Preserve exact card silhouette; source model aspect ratio is recorded
  # rather than stretching all three distinct source tree shapes.
  name=f'pine-card-{idx+1}.webp';im.save(a.out/name,'WEBP',quality=88,method=6,exact=True)
  report.append({'asset':name,'sourceMesh':m['name'],'sourceTriangles':len(triangles),'heightToWidth':round(im.height/im.width,5),'width':im.width,'height':im.height,'sha256':hashlib.sha256((a.out/name).read_bytes()).hexdigest()})
(a.out/'pine-card-report.json').write_text(json.dumps(report,indent=2));print(report)
