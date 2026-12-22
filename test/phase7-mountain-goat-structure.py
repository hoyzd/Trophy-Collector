"""Exact distinct source and localized Mountain goat geometry invariants."""
import io,sys,json,hashlib
from pathlib import Path
from PIL import Image,ImageDraw
import numpy as np
sys.path.insert(0,str(Path(__file__).resolve().parents[1]/'dev/model-intake'))
from mountain_goat_hornless import read_glb
old,p2,p3=map(Path,sys.argv[1:4]);d0,b0,r0=read_glb(old);d,b,r=read_glb(p2);m=d['meshes'][0]['primitives'][0];a=m['attributes'];ma=d0['meshes'][0]['primitives'][0];a0=ma['attributes'];p=r(a['POSITION']);f=r(m['indices']).reshape(-1,3);uv=r(a['TEXCOORD_0']);
assert np.array_equal(p,r0(a0['POSITION'])) and np.array_equal(f,r0(ma['indices']).reshape(-1,3))
assert d['asset']['extras']['reviewRootsHeadCm']==d0['asset']['extras']['reviewRootsHeadCm']
assert np.max(abs(r(a['WEIGHTS_0']).sum(axis=1)-1))<1e-6
assert d['asset']['extras']['gaitScale']==.88
assert all(np.array_equal(r(s['input']),r0(s0['input'])) for c,c0 in zip(d['animations'],d0['animations']) for s,s0 in zip(c['samplers'],c0['samplers']))
def image(D,B,index):
 v=D['bufferViews'][D['images'][index]['bufferView']];o=v.get('byteOffset',0);return np.array(Image.open(io.BytesIO(B[o:o+v['byteLength']])).convert('RGB'))
rgb=image(d0,b0,0);new=image(d,b,0);h,w=rgb.shape[:2];region=np.zeros(len(p),bool)
for root in d['asset']['extras']['reviewRootsMeters']:region|=(np.linalg.norm(p-np.array(root),axis=1)<.073)&(p[:,1]>.94)
selected=np.any(region[f],axis=1);allow=Image.new('1',(w,h));protect=Image.new('1',(w,h));ad=ImageDraw.Draw(allow);pd=ImageDraw.Draw(protect);coords=uv*[w,h]
for k,tri in enumerate(f):(ad if selected[k] else pd).polygon([tuple(x) for x in coords[tri]],fill=1)
mask=np.array(allow)&~np.array(protect);assert np.array_equal(rgb[~mask],new[~mask]) and np.any(rgb[mask]!=new[mask]);
assert all(np.array_equal(image(d0,b0,j),image(d,b,j)) for j in [1,2])
nd,nb,nr=read_glb(p3);nm=nd['meshes'][0]['primitives'][0];na=nm['attributes'];q=nr(na['POSITION']);changed=np.linalg.norm(q-p,axis=1)>1e-8
assert changed.sum()==320 and np.all((p[changed,0]<-.55)|(p[changed,1]>.97));assert np.array_equal(f,nr(nm['indices']).reshape(-1,3))
for k in ['TEXCOORD_0','JOINTS_0','WEIGHTS_0']:assert np.array_equal(r(a[k]),nr(na[k]))
assert nd['asset']['extras']['reviewRootsHeadCm']==d['asset']['extras']['reviewRootsHeadCm']
assert nd['meshes'][0]['extras']['targetNames']==['shortBeard'] and nd['meshes'][0]['weights']==[0]
delta=nr(nm['targets'][0]['POSITION']);affected=np.linalg.norm(delta,axis=1)>1e-8;assert affected.sum()==1506 and np.all(q[affected,0]>.48) and np.all(q[affected,1]<.74) and np.all(abs(q[affected,2])<.063)
assert np.max(delta[:,1])>.15 and np.all(delta[:,1]>=0)
assert all(np.array_equal(image(d,b,j),image(nd,nb,j)) for j in [0,1,2]);assert nd['animations']==d['animations']
for path in [p2,p3]:assert hashlib.sha256(path.read_bytes()).hexdigest()==json.loads(path.with_suffix('.json').read_text())['sha256']
print('PASS exact goat source body and measured sockets, localized fore rig and white socket texture, real short tail/age beard geometry, unchanged other pixels, skin, topology, clip timing')
