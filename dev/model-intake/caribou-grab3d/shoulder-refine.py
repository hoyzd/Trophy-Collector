"""Exact source-local welded skin correction from actual Run8 diagnostic.
Uses existing Phase 7 diffusion implementation; source mesh, UV, joints and
animation remain unchanged. Never overwrite the review baseline.
"""
import sys,json,hashlib
from pathlib import Path
import numpy as np
HERE=Path(__file__).resolve().parent
sys.path.insert(0,str(HERE.parent))
from mountain_goat_hornless import read_glb
from build_bighorn_review_v2 import skin_diffusion,write_accessor,save
src=HERE/'animated'/'reindeer-body-rig.glb'
assert hashlib.sha256(src.read_bytes()).hexdigest()=='d5e1fc59095ee2390095a260730c6f4a0a62c2ceab7a31af55fd003c782671fd'
out=HERE/'animated'/'reindeer-body-rig-v2.glb'
d,b,r=read_glb(src);a=d['meshes'][0]['primitives'][0]['attributes'];p=r(a['POSITION']);i=r(a['JOINTS_0']);w=r(a['WEIGHTS_0']);f=r(d['meshes'][0]['primitives'][0]['indices']).reshape(-1,3).astype(int)
def zone(u,smooth):
 x,y,z=u.T
 return smooth(x,.045,.14)*(1-smooth(x,.26,.39))*smooth(y,.31,.45)*(1-smooth(y,.55,.67))
ii,ww,stats=skin_diffusion(p,f,i,w,len(d['skins'][0]['joints']),rounds=10,strength=.70,region_weight=zone)
write_accessor(d,b,a['JOINTS_0'],ii,34962);write_accessor(d,b,a['WEIGHTS_0'],ww,34962);d['asset']['extras'].update(candidateRevision='grab3d-rangifer-rig-2',skinRefinement=stats);save(d,b,out);print(stats,hashlib.sha256(out.read_bytes()).hexdigest())
