"""Original goat source morphology: short tail, rounded permanent horn seat,
actual beard age/sex morph with shared per-instance skin. Review only.
"""
import argparse,hashlib,json
from pathlib import Path
import numpy as np
from mountain_goat_hornless import read_glb
from build_bighorn_review_v2 import write_accessor,save

def ease(v):v=np.clip(v,0,1);return v*v*(3-2*v)
def build(source,dest):
 d,b,r=read_glb(source);extra=d['asset']['extras'];assert extra['candidateRevision']=='mountain-goat-review-2';assert hashlib.sha256(source.read_bytes()).hexdigest()=='6d1785c2805845003dcbc4344fc3f2e947309a3f05d7adac0a0f43b0005d9dae'
 m=d['meshes'][0]['primitives'][0];a=m['attributes'];p=r(a['POSITION']);normal=r(a['NORMAL']);i=r(a['JOINTS_0']);w=r(a['WEIGHTS_0']);f=r(m['indices']).reshape(-1,3).astype(int)
 q=p.copy();tail=(w*(i>=17)).sum(axis=1);influence=ease((tail-.15)/.75)*ease((-.55-p[:,0])/.09)
 tail_root=np.array([-.557,.689,0.]);q+=(tail_root-p)*(.32*influence[:,None]);
 # The measured root remains the centre of the horn seating. Compress
 # only the protruding donor collar above that root, preserving the skull.
 for v in extra['reviewRootsMeters']:
    root=np.array(v);dist=np.linalg.norm(p-root,axis=1);fade=1-ease((dist-.016)/.04)
    q[:,1]-=np.maximum(0,p[:,1]-root[1])*.72*fade
 changed=np.linalg.norm(q-p,axis=1)>1e-8
 def smooth_normals(points,changed,base):
    n=np.zeros_like(points);fn=np.cross(points[f[:,1]]-points[f[:,0]],points[f[:,2]]-points[f[:,0]])
    assert np.all(np.linalg.norm(fn,axis=1)>1e-10)
    for k in range(3):np.add.at(n,f[:,k],fn)
    n/=np.maximum(np.linalg.norm(n,axis=1,keepdims=True),1e-9)
    res=base.copy();res[changed]=n[changed];return res
 nn=smooth_normals(q,changed,normal)
 # Physical beard is narrow forward chin surface of the exact donor. The
 # shared morph shifts that surface toward the chin rather than deleting it;
 # full adult male source is preserved; only ewe/young influence varies.
 strength=ease((q[:,0]-.48)/.07)*(1-ease((abs(q[:,2])-.028)/.035))*(1-ease((q[:,1]-.65)/.09))
 delta=np.zeros_like(q);delta[:,1]=np.maximum(0,.72-q[:,1])*.65*strength;delta[:,0]=-.025*strength
 morph_changed=np.linalg.norm(delta,axis=1)>1e-8;normal_morph=smooth_normals(q+delta,morph_changed,nn)-nn
 # Existing TailMid pivot follows the shortened source tail, preserving
 # locomotion clip rotations and exact skin weights.
 skin=d['skins'][0];node=skin['joints'][18];old=np.array(d['nodes'][node]['translation']);d['nodes'][node]['translation']=(old*.68).tolist()
 acc=d['accessors'][skin['inverseBindMatrices']];v=d['bufferViews'][acc['bufferView']];inv=np.ndarray((acc['count'],4,4),dtype='<f4',buffer=b,offset=v.get('byteOffset',0)+acc.get('byteOffset',0)).copy();inv[18,3,:3]+=old*.32
 write_accessor(d,b,skin['inverseBindMatrices'],inv.reshape(-1,16));write_accessor(d,b,a['POSITION'],q.astype(np.float32),34962);write_accessor(d,b,a['NORMAL'],nn.astype(np.float32),34962)
 targets={}
 for name,values in [('POSITION',delta),('NORMAL',normal_morph)]:
    idx=len(d['accessors']);d['accessors'].append(dict(componentType=5126,type='VEC3',count=len(q),min=values.min(0).tolist(),max=values.max(0).tolist()));write_accessor(d,b,idx,values.astype(np.float32),34962);targets[name]=idx
 m['targets']=[targets];d['meshes'][0]['weights']=[0];d['meshes'][0].setdefault('extras',{})['targetNames']=['shortBeard']
 report=dict(candidateRevision='mountain-goat-review-3',baselineSha256=hashlib.sha256(source.read_bytes()).hexdigest(),sourceSha256=extra['sourceSha256'],shortBeardMorphVertices=int(morph_changed.sum()),tailAndCrownVertices=int(changed.sum()),maxTailAndCrownMovementM=float(np.max(np.linalg.norm(q-p,axis=1))),maxBeardShorteningM=float(delta[:,1].max()),rootsUnchanged=True,reviewOnly=True,visualAcceptance=False,liveRegistration=False)
 extra.update(report);save(d,b,dest);report['sha256']=hashlib.sha256(dest.read_bytes()).hexdigest();return report
if __name__=='__main__':
 p=argparse.ArgumentParser();p.add_argument('source',type=Path);p.add_argument('destination',type=Path);a=p.parse_args();r=build(a.source,a.destination);a.destination.with_suffix('.json').write_text(json.dumps(r,indent=2)+'\n');print(r)
