"""Structural verification of genuine flightless bird candidate; no release approval."""
import math,struct,sys
from pathlib import Path
import numpy as np
from build_emu import CONFIG,load_glb
path=Path(sys.argv[1]);doc,binary=load_glb(path)
assert doc['asset']['extras']['sourceSha256']==CONFIG['sha256'] and doc['asset']['extras']['license']=='CC0-1.0'
assert doc['asset']['extras']['review']=='PROVISIONAL: NOT FOR LIVE GAME'
def read(i):
    a=doc['accessors'][i];v=doc['bufferViews'][a['bufferView']];dims={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4,'MAT4':16}[a['type']]
    dt=np.dtype({5126:'<f4',5125:'<u4',5123:'<u2',5121:'u1'}[a['componentType']]);return np.ndarray((a['count'],dims),dtype=dt,buffer=binary,offset=v.get('byteOffset',0)+a.get('byteOffset',0),strides=(v.get('byteStride',dims*dt.itemsize),dt.itemsize)).copy()
joints=doc['skins'][0]['joints'];names={doc['nodes'][i]['name'] for i in joints}
assert names=={'Spine','NeckBase','NeckMid','NeckTop','Head','LegL','LegLHock','LegLFoot','LegR','LegRHock','LegRFoot'}
p=doc['meshes'][0]['primitives'][0];a=p['attributes'];points=read(a['POSITION']);w=read(a['WEIGHTS_0']);j=read(a['JOINTS_0'])
assert np.isfinite(points).all() and np.isfinite(w).all() and np.all(w>=0) and np.max(abs(w.sum(1)-1))<1e-5
assert j.max()<len(joints) and set(j[w>.01])==set(joints)
assert abs(float(np.ptp(points[:,1]))-1.70)<1e-5 and read(p['indices']).max()<len(points)
assert all('bufferView' in im for im in doc['images'])
assert {x['name'] for x in doc['animations']}=={'Idle','Walk','Run','Alert'}
for clip in doc['animations']:
    targets=set()
    for c in clip['channels']:
        node=c['target']['node'];kind=c['target']['path'];assert (node,kind) not in targets;targets.add((node,kind))
        s=clip['samplers'][c['sampler']];t=read(s['input']);v=read(s['output'])
        assert len(t)==49 and len(v)==49 and np.all(np.diff(t[:,0])>0) and np.array_equal(v[0],v[-1]) and np.isfinite(v).all()
        if kind=='rotation':assert np.max(abs(np.linalg.norm(v,axis=1)-1))<1e-5
        else:assert kind=='translation' and doc['nodes'][node]['name']=='Spine'
    assert len(targets)==len(joints)
print('Verified actual flightless mesh, eleven articulated joints, normalized weights, four exact 49-frame loops.')
