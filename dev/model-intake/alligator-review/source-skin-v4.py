"""Source-local actual V3 Walk23/Trot23 hind/Alert jaw diagnostic refinement.
Existing shared welded skin diffusion. Geometry, source UV/texture and actual
topology/winding unchanged; no overall motion amplitude/threshold changes.
"""
import sys,hashlib,json
from pathlib import Path
import numpy as np
HERE=Path(__file__).resolve().parent;sys.path.insert(0,str(HERE.parent))
from mountain_goat_hornless import read_glb
from build_bighorn_review_v2 import skin_diffusion,write_accessor,save
src=HERE/'alligator-body-rig-v3.glb';dest=HERE/'alligator-body-rig-v4.glb'
assert hashlib.sha256(src.read_bytes()).hexdigest()=='578c6340b3222870548930f06e984be2a54819fb7fab05afbe7459baf523ef4b'
d,b,r=read_glb(src);m=d['meshes'][0]['primitives'][0];a=m['attributes'];p=r(a['POSITION']);i=r(a['JOINTS_0']);w=r(a['WEIGHTS_0']);f=r(m['indices']).reshape(-1,3).astype(int)
def zone(u,smooth):
 x,y,z=u.T
 rear=smooth(abs(x),.09,.18)*(1-smooth(abs(x),.37,.48))*smooth(z,.52,.68)*(1-smooth(z,.86,1.02))*smooth(y,.015,.055)*(1-smooth(y,.25,.34))
 jaw=smooth(-z,.82,.99)*(1-smooth(-z,1.15,1.27))*smooth(y,.115,.18)*(1-smooth(y,.245,.31))
 return np.maximum(rear,jaw)
ii,ww,stats=skin_diffusion(p,f,i,w,len(d['skins'][0]['joints']),rounds=10,strength=.70,region_weight=zone)
assert np.array_equal(ii[p[:,1]<.015],i[p[:,1]<.015]) and np.array_equal(ww[p[:,1]<.015],w[p[:,1]<.015])
write_accessor(d,b,a['JOINTS_0'],ii,34962);write_accessor(d,b,a['WEIGHTS_0'],ww,34962);d['asset']['extras'].update(candidateRevision='alligator-rig-4',motionSkinRefinement=stats);save(d,b,dest)
stats['sha256']=hashlib.sha256(dest.read_bytes()).hexdigest();(HERE/'source-skin-v4.json').write_text(json.dumps(stats,indent=2)+'\n');print(stats)
