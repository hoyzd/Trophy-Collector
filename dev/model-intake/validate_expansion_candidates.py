"""Verify candidate skeleton/animation structure. No visual approval is implied."""
import json, math, struct, sys
from pathlib import Path
root=Path(sys.argv[1] if len(sys.argv)>1 else 'candidate-output')/'animated-candidates'
profiles=json.loads((Path(__file__).parent/'expansion-rig-landmarks.json').read_text())
reports=[]
for name,cfg in profiles.items():
    result={'species':name,'status':'blocked'}
    try:
        data=(root/(name+'.glb')).read_bytes()
        magic,version,total=struct.unpack_from('<4sII',data)
        assert (magic,version,total)==(b'glTF',2,len(data))
        n=struct.unpack_from('<I',data,12)[0]
        doc=json.loads(data[20:20+n]);binary=data[28+n:]
        def read(i):
            a=doc['accessors'][i];v=doc['bufferViews'][a['bufferView']]
            fmt='<'+str({'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4,'MAT4':16}[a['type']])+{5121:'B',5123:'H',5125:'I',5126:'f'}[a['componentType']]
            start=v.get('byteOffset',0)+a.get('byteOffset',0)
            stride=v.get('byteStride',struct.calcsize(fmt))
            return [struct.unpack_from(fmt,binary,start+k*stride) for k in range(a['count'])]
        skin=doc['skins'][0];joints=skin['joints']
        assert len(joints)==len(set(joints))
        names={doc['nodes'][i]['name'] for i in joints}
        assert {'Spine','Neck','Head','HindL','HindR','ForeL','ForeR','HindLFoot','HindRFoot','ForeLFoot','ForeRFoot'}.issubset(names)
        attrs=doc['meshes'][0]['primitives'][0]['attributes']
        positions,weights,indices=(read(attrs[k]) for k in ('POSITION','WEIGHTS_0','JOINTS_0'))
        assert len(positions)==len(weights)==len(indices)
        used=set()
        for w,j in zip(weights,indices):
            assert all(math.isfinite(x) and 0<=x<=1 for x in w)
            assert abs(sum(w)-1)<1e-5
            assert all(0<=x<len(joints) for x in j)
            used.update(i for i,v in zip(j,w) if v>.05)
        assert len(used)>=12
        assert all(all(math.isfinite(v) for v in row) for row in positions)
        expected={'Idle','Alert'} if cfg['style']=='upright' else {'Idle','Hop','Alert'} if cfg['style']=='hare' else {'Idle','Walk','Run','Alert'}
        assert {a['name'] for a in doc['animations']}==expected
        for clip in doc['animations']:
            targets=set()
            for channel in clip['channels']:
                target=channel['target'];key=(target['node'],target['path'])
                assert target['node'] in joints and target['path']=='rotation' and key not in targets
                targets.add(key)
                sampler=clip['samplers'][channel['sampler']]
                times=read(sampler['input']);rotations=read(sampler['output'])
                assert len(times)==len(rotations)>=2 and times[0][0]==0
                assert all(a[0]<b[0] for a,b in zip(times,times[1:]))
                assert all(abs(sum(x*x for x in q)-1)<1e-5 for q in rotations)
                assert all(abs(a-b)<1e-5 for a,b in zip(rotations[0],rotations[-1]))
        assert doc['asset']['extras']['review']=='PROVISIONAL: NOT FOR LIVE GAME'
        result.update(status='structural-check-passed-not-visual-review',weightedJoints=len(used),vertices=len(positions),clips=sorted(expected))
    except Exception as e:result.update(error=repr(e))
    reports.append(result);print(json.dumps(result),flush=True)
(root/'validation.json').write_text(json.dumps(reports,indent=2))
if any(x['status']=='blocked' for x in reports):sys.exit(1)
