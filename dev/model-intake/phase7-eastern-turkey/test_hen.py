"""Exact Eastern hen review asset: actual original torso/head/feather anatomy, no male substitute."""
import sys,numpy as np
from pathlib import Path
from build_hen import CONFIG,load_glb,TAIL
doc,blob=load_glb(Path(sys.argv[1]));ex=doc['asset']['extras'];assert ex.get('generatedFeatherTextureSha256') and ex['sex']=='Female' and ex['sourceSha256']==CONFIG['sha256'] and ex['license']=='CC0-1.0' and ex['review']=='PROVISIONAL: NOT FOR LIVE GAME'
def read(i):
    a=doc['accessors'][i];v=doc['bufferViews'][a['bufferView']];dims={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4,'MAT4':16}[a['type']]
    d=np.dtype({5121:'u1',5123:'<u2',5125:'<u4',5126:'<f4'}[a['componentType']]);return np.ndarray((a['count'],dims),dtype=d,buffer=blob,offset=v.get('byteOffset',0)+a.get('byteOffset',0),strides=(v.get('byteStride',dims*d.itemsize),d.itemsize)).copy()
joints=doc['skins'][0]['joints'];names={doc['nodes'][i]['name']:i for i in joints}
assert len(joints)==31 and all('Rectrix%02d'%i in names for i in range(TAIL)) and not {'Beard','SpurL','SpurR','BodyVolume'}&set(names)
assert {'NeckBase','NeckMid','Head','LegLFoot','LegRFoot','WingL','WingR'}<=set(names)
p=doc['meshes'][0]['primitives'][0];a=p['attributes'];pts=read(a['POSITION']);w=read(a['WEIGHTS_0']);j=read(a['JOINTS_0']);uv=read(a['TEXCOORD_0'])
assert np.isfinite(pts).all() and np.isfinite(w).all() and np.all(w>=0) and np.max(abs(w.sum(1)-1))<1e-5
assert j.max()<len(joints) and read(p['indices']).max()<len(pts)
assert set(j[w>.01])==set(joints)-{names['TailPivot']}
# The source UV half contains only retained lower leg/foot surfaces; the
# newly authored female body/head/neck must not reuse the donor male skin.
source=(uv[:,1]<=.5)&(uv[:,0]<=.5);assert np.max(pts[source,1])<.19
faces=read(p['indices']).reshape(-1,3);norm=read(a['NORMAL']);v=pts[faces];cross=np.cross(v[:,1]-v[:,0],v[:,2]-v[:,0]);valid=np.linalg.norm(cross,axis=1)>1e-10
ids=[names[k] for k in names if k.startswith(('Rectrix','Wing'))];feather=np.any(np.isin(j,ids)&(w>.99),axis=1)[faces].all(1);align=(cross*norm[faces].mean(1)).sum(1)>0
assert align[valid&feather].mean()>.95
assert all('bufferView' in im for im in doc['images'])
clips={c['name']:c for c in doc['animations']};assert set(clips)=={'Idle','Walk','Run','Alert','Peck'}
for c in clips.values():
    targets=set()
    for q in c['channels']:
        node=q['target']['node'];kind=q['target']['path'];assert (node,kind) not in targets;targets.add((node,kind));s=c['samplers'][q['sampler']];t=read(s['input']);vals=read(s['output'])
        assert len(t)==49 and len(vals)==49 and np.all(np.diff(t[:,0])>0) and np.array_equal(vals[0],vals[-1]) and np.isfinite(vals).all()
        if kind=='rotation':assert np.max(abs(np.linalg.norm(vals,axis=1)-1))<1e-5
        else:assert kind=='translation' and node==names['Spine']
    assert len(targets)==len(joints)
print('Verified distinct adult female body/neck/head geometry, only source lower legs, no male spur/beard or display, 31-joint rig and five loops.')
