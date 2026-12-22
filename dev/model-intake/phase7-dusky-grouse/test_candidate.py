"""Exact original grouse mesh/sex, skin, plume, flight pose and male display tests."""
import sys,math
from pathlib import Path
import numpy as np
from build_grouse import ROWS,TAIL,PRIMARY,load_glb
root=Path(sys.argv[1])
for name,male in ROWS.items():
    doc,blob=load_glb(root/(name+'.glb'));extra=doc['asset']['extras']
    assert extra['originalDesign'] and extra['species']=='Dendragapus obscurus' and extra['sex']==('Male' if male else 'Female')
    assert extra['review']=='PROVISIONAL: NOT FOR LIVE GAME'
    def read(i):
        a=doc['accessors'][i];v=doc['bufferViews'][a['bufferView']];dims={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4,'MAT4':16}[a['type']]
        d=np.dtype({5121:'u1',5123:'<u2',5125:'<u4',5126:'<f4'}[a['componentType']]);return np.ndarray((a['count'],dims),dtype=d,buffer=blob,offset=v.get('byteOffset',0)+a.get('byteOffset',0),strides=(v.get('byteStride',dims*d.itemsize),d.itemsize)).copy()
    joints=doc['skins'][0]['joints'];names={doc['nodes'][i]['name']:i for i in joints}
    assert len(joints)==(54 if male else 52) and all('Rectrix%02d'%i in names for i in range(TAIL))
    assert all('Primary'+s+'%02d'%i in names for s in ['L','R'] for i in range(PRIMARY))
    assert {'WingL','WingR','WingHandL','WingHandR','LegLFoot','LegRFoot'}<=set(names)
    assert ('AirSacL' in names)==male and ('AirSacR' in names)==male
    p=doc['meshes'][0]['primitives'][0];a=p['attributes'];points=read(a['POSITION']);w=read(a['WEIGHTS_0']);j=read(a['JOINTS_0'])
    assert np.isfinite(points).all() and np.isfinite(w).all() and np.all(w>=0) and np.max(abs(w.sum(1)-1))<1e-5
    assert j.max()<len(joints) and read(p['indices']).max()<len(points)
    assert set(j[w>.01])==set(joints)-{names['TailPivot'],names['WingHandL'],names['WingHandR']}
    faces=read(p['indices']).reshape(-1,3);norm=read(a['NORMAL']);v=points[faces];cross=np.cross(v[:,1]-v[:,0],v[:,2]-v[:,0]);valid=np.linalg.norm(cross,axis=1)>1e-10
    ids=[names[k] for k in names if k.startswith(('Rectrix','Primary','Wing'))]
    feather=np.any(np.isin(j,ids)&(w>.99),axis=1)[faces].all(1);aligned=(cross*norm[faces].mean(1)).sum(1)>0
    assert aligned[valid&feather].mean()>.95
    assert all('bufferView' in im for im in doc['images'])
    clips={c['name']:c for c in doc['animations']};expected={'Idle','Walk','Fly','Glide','Peck','Alert'}|({'Display'} if male else set());assert set(clips)==expected
    for c in clips.values():
        targets=set()
        for q in c['channels']:
            node=q['target']['node'];path=q['target']['path'];assert (node,path) not in targets;targets.add((node,path));s=c['samplers'][q['sampler']];t=read(s['input']);v=read(s['output'])
            assert len(t)==49 and len(v)==49 and np.all(np.diff(t[:,0])>0) and np.array_equal(v[0],v[-1]) and np.isfinite(v).all()
            if path=='rotation':assert np.max(abs(np.linalg.norm(v,axis=1)-1))<1e-5
            elif path=='scale':assert male and doc['nodes'][node]['name'].startswith('AirSac') and np.all(v==(1 if c['name']=='Display' else np.float32(.005)))
            else:assert path=='translation' and node==names['Spine']
        assert len(targets)==len(joints)
    for side in ['L','R']:
        lengths=[]
        for i in range(PRIMARY):
            k='Primary'+side+'%02d'%i;idx=names[k];verts=points[np.any((j==idx)&(w>.99),axis=1)];assert len(verts)>100
            lengths.append(float(np.ptp(verts[:,0])))
            c=clips['Fly'];s=next(q['sampler'] for q in c['channels'] if q['target']['node']==idx);v=read(c['samplers'][s]['output']);assert np.max(abs(v-v[0]))>.01
        assert np.ptp(lengths)>.04, 'primary feather lengths must produce tapered wing'
    for k in ['WingL','WingR']:
        c=clips['Fly'];s=next(q['sampler'] for q in c['channels'] if q['target']['node']==names[k]);v=read(c['samplers'][s]['output']);assert np.max(abs(v-v[0]))>.2
    print(name,'original verified, 18 independently weighted rectrices, bilateral articulated flight with twenty separately weighted and nonuniform primary feathers, true sex-specific display anatomy.')
