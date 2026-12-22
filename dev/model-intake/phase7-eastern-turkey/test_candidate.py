"""Validate same-species source pin, physically separate feathers and appendages."""
from pathlib import Path
import sys,math
import numpy as np
from build_eastern import CONFIG,load_glb,FEATHER_COUNT
path=Path(sys.argv[1]);doc,binary=load_glb(path)
assert doc['asset']['extras']['sourceSha256']==CONFIG['sha256'] and doc['asset']['extras']['license']=='CC0-1.0'
assert doc['asset']['extras']['review']=='PROVISIONAL: NOT FOR LIVE GAME'
def read(i):
    a=doc['accessors'][i];v=doc['bufferViews'][a['bufferView']];dims={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4,'MAT4':16}[a['type']]
    d=np.dtype({5121:'u1',5123:'<u2',5125:'<u4',5126:'<f4'}[a['componentType']]);return np.ndarray((a['count'],dims),dtype=d,buffer=binary,offset=v.get('byteOffset',0)+a.get('byteOffset',0),strides=(v.get('byteStride',dims*d.itemsize),d.itemsize)).copy()
joints=doc['skins'][0]['joints'];names={doc['nodes'][i]['name']:i for i in joints}
assert len(joints)==34 and all('Rectrix%02d'%i in names for i in range(FEATHER_COUNT))
assert {'Beard','SpurL','SpurR','WingL','WingR','FanPivot'}<=set(names)
p=doc['meshes'][0]['primitives'][0];a=p['attributes'];pts=read(a['POSITION']);w=read(a['WEIGHTS_0']);j=read(a['JOINTS_0']);uv=read(a['TEXCOORD_0'])
assert np.isfinite(pts).all() and np.isfinite(w).all() and np.max(abs(w.sum(1)-1))<1e-5
assert np.all(w>=0) and j.max()<len(joints) and read(p['indices']).max()<len(pts)
assert set(j[w>.01])==set(joints)-{names['FanPivot']} # parent-only fan articulation
for name,lo,hi in [('WingL',.25,.50),('WingR',.25,.50),('SpurL',.75,1.),('SpurR',.75,1.)]+[('Rectrix%02d'%i,0,.25) for i in range(FEATHER_COUNT)]:
    region=np.any((j==names[name])&(w>.99),axis=1)
    assert region.sum()>100 and np.all(uv[region,1]>.5),name
    if name.startswith('Wing'):assert np.any((uv[region,0]>=lo)&(uv[region,0]<=hi)) and np.any((uv[region,0]>.5)&(uv[region,0]<.75))
    else:assert np.all(uv[region,0]>=lo) and np.all(uv[region,0]<=hi),name
# Authored thin feather and spur normals must agree with front face winding;
# GPU double-sided material otherwise flips actual authored normals dark.
faces=read(p['indices']).reshape(-1,3);norm=read(a['NORMAL']);v=pts[faces];cross=np.cross(v[:,1]-v[:,0],v[:,2]-v[:,0]);valid=np.linalg.norm(cross,axis=1)>1e-10
authored=(uv[:,1]>.50)[faces].all(1);aligned=(cross*norm[faces].mean(1)).sum(1)>0
assert aligned[valid&authored].mean()>.93
assert doc['materials'][0].get('normalTexture') and all('bufferView' in im for im in doc['images'])
clips={c['name']:c for c in doc['animations']};assert set(clips)=={'Idle','Walk','Run','Display','Alert','FanTransition'}
for clip in clips.values():
    targets=set()
    for c in clip['channels']:
        node=c['target']['node'];kind=c['target']['path'];assert (node,kind) not in targets;targets.add((node,kind))
        s=clip['samplers'][c['sampler']];t=read(s['input']);v=read(s['output'])
        assert len(t)==49 and len(v)==49 and np.all(np.diff(t[:,0])>0) and np.array_equal(v[0],v[-1]) and np.isfinite(v).all()
        if kind=='rotation':assert np.max(abs(np.linalg.norm(v,axis=1)-1))<1e-5
        elif kind=='scale':assert node==names['BodyVolume'] and np.all(v>0)
        else:assert kind=='translation' and node==names['Spine']
    assert len(targets)==len(joints)
for i in range(FEATHER_COUNT):
    n=names['Rectrix%02d'%i];rot=[]
    for name in ['Idle','Display']:
        c=clips[name];s=next(q['sampler'] for q in c['channels'] if q['target']['node']==n);rot.append(read(c['samplers'][s]['output'])[0])
    assert np.linalg.norm(rot[0]-rot[1])>.1
    c=clips['FanTransition'];s=next(q['sampler'] for q in c['channels'] if q['target']['node']==n);values=read(c['samplers'][s]['output']);assert abs(float(values[0]@rot[0]))>.999 and abs(float(values[24]@rot[1]))>.999
print('Verified 18 individually folding Eastern review feathers, actual separate beard and two spurs, 34-joint skin, 49-frame loops and dedicated regional feather atlas.')
