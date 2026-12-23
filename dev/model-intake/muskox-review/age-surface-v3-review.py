"""Actual donor source body age/sex morphs; head roots and hooves unchanged."""
import sys,hashlib,json
from pathlib import Path
import numpy as np
HERE=Path(__file__).resolve().parent;sys.path.insert(0,str(HERE.parents[2]/'dev'/'model-intake'))
from mountain_goat_hornless import read_glb
from build_bighorn_review_v2 import write_accessor,save
src=HERE/'animated/muskox-body-rig.glb';out=HERE/'animated/muskox-body-rig-v3.glb'
assert hashlib.sha256(src.read_bytes()).hexdigest()=='237780e87985e2bc1666e096cc4198a833e4a8e338437a6a98779ce02b199c06'
d,b,r=read_glb(src);mesh=d['meshes'][0];m=mesh['primitives'][0];p=r(m['attributes']['POSITION']);x,y,z=p.T
def smooth(v,a,b):
 t=np.clip((v-a)/(b-a),0,1);return t*t*(3-2*t)
short=smooth(x,-.97,-.75)*(1-smooth(x,.48,.66))*smooth(y,.14,.25)*(1-smooth(y,.38,.83))*smooth(abs(z),.09,.19)
hump=smooth(x,-.15,.05)*(1-smooth(x,.39,.60))*smooth(y,.72,.93)*(1-smooth(y,1.19,1.32))
juvenile=np.zeros_like(p);juvenile[:,1]=.090*short;juvenile[:,2]=-.035*z*short
female=np.zeros_like(p);female[:,1]=-.055*hump;female[:,2]=-.10*z*hump
# Protect every source horn seat and head/hoof geometry, including UV seams.
protected=(y<.14)|((x>.67)&(y>.94))
muzzle=np.zeros_like(p);headMask=smooth(x,.83,.97)*(1-smooth(y,.84,.93))*smooth(y,.46,.68);muzzle[:,0]=-.032*headMask;muzzle[:,2]=-.025*z*headMask
for v in [juvenile,female,muzzle]:
 assert np.max(abs(v[protected]))<1e-8
m['targets']=[];mesh['weights']=[0,0,0];mesh.setdefault('extras',{})['targetNames']=['juvenileShortSkirt','femaleShoulder','juvenileMuzzle']
report={}
for name,v in zip(mesh['extras']['targetNames'],[juvenile,female,muzzle]):
 k=len(d['accessors']);d['accessors'].append({'componentType':5126,'count':len(v),'type':'VEC3','min':v.min(0).tolist(),'max':v.max(0).tolist()});write_accessor(d,b,k,np.asarray(v,dtype='<f4'),34962);m['targets'].append({'POSITION':k})
 report[name]={'vertices':int(np.count_nonzero(np.linalg.norm(v,axis=1)>1e-6)),'maxDisplacementM':float(np.linalg.norm(v,axis=1).max()),'measuredRootsUnchanged':True}
d['asset']['extras'].update(candidateRevision='muskox-rig-3',ageMorphs=report);save(d,b,out);report['sha256']=hashlib.sha256(out.read_bytes()).hexdigest();(HERE/'animated/age-morph-review.json').write_text(json.dumps(report,indent=2)+'\n');print(report)
