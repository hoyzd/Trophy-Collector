"""Pin actual measured donor crown surface triangles to the real skull.
These are physical skin points from ray/triangle intersections, NOT
invented root offsets. Do not change saved trophy formation or registration.
"""
import sys,json,hashlib
from pathlib import Path
import numpy as np
HERE=Path(__file__).resolve().parent
sys.path.insert(0,str(HERE.parent))
from mountain_goat_hornless import read_glb
from build_bighorn_review_v2 import write_accessor,save
base=HERE/'animated'/'reindeer-body-rig-v2.glb';out=HERE/'animated'/'reindeer-body-rig-v3.glb'
assert hashlib.sha256(base.read_bytes()).hexdigest()=='d55741d9175e18c575f70d7fb689120eb97003b43b4481408d085dd6b28b6ded'
d,b,r=read_glb(base);m=d['meshes'][0]['primitives'][0];a=m['attributes'];p=r(a['POSITION']);i=r(a['JOINTS_0']);w=r(a['WEIGHTS_0']);f=r(m['indices']).reshape(-1,3).astype(int)
head=next(j for j,n in enumerate(d['nodes']) if n.get('name')=='Head')
assert head in d['skins'][0]['joints'];head=d['skins'][0]['joints'].index(head)
# Original removed distal crowns, projected down to actual post-cut surface.
raw=[(.565653,.033588),(.49446,.165434)]
tri=p[f];q=tri[:,:,[0,2]];a0=q[:,0];u=q[:,1]-a0;v=q[:,2]-a0;den=u[:,0]*v[:,1]-u[:,1]*v[:,0];g=np.flatnonzero(abs(den)>1e-9)
seats=[];influence=np.zeros(len(p))
for x,z in raw:
 t=np.array([x,z])-a0
 uu=(t[g,0]*v[g,1]-t[g,1]*v[g,0])/den[g];vv=(u[g,0]*t[g,1]-u[g,1]*t[g,0])/den[g];sel=(uu>=0)&(vv>=0)&(uu+vv<=1)
 hits=[]
 for fi,u1,v1 in zip(g[sel],uu[sel],vv[sel]):
  bc=np.array([1-u1-v1,u1,v1]);loc=bc@tri[fi];hits.append((float(loc[1]),int(fi),bc,loc))
 y,fi,bc,loc=max(hits,key=lambda x:x[0]);assert y>1.17
 dist=np.linalg.norm(p-loc,axis=1);inner=max(.022,float(dist[f[fi]].max())+.001);outer=inner+.032
 t=np.clip((dist-inner)/(outer-inner),0,1);mask=1-t*t*(3-2*t);mask[p[:,1]<1.09]=0
 influence=np.maximum(influence,mask);seats.append({'face':fi,'weights':bc.tolist(),'worldBindMeters':loc.astype(float).tolist(),'innerRadiusM':inner,'outerRadiusM':outer})
# Every coincident UV vertex shares the same physically pinned weight envelope.
u,inv=np.unique(np.round(p,5),axis=0,return_inverse=True)
dense=np.zeros((len(u),len(d['skins'][0]['joints'])))
for j in range(4):np.add.at(dense,(inv,i[:,j]),w[:,j])
dense/=np.maximum(1e-12,dense.sum(axis=1,keepdims=True))
blend=np.zeros(len(u));np.maximum.at(blend,inv,influence)
rows=np.flatnonzero(blend[inv]>1e-7);new=dense[inv[rows]]*(1-blend[inv[rows],None]);new[:,head]+=blend[inv[rows]]
order=np.argsort(-new,axis=1,kind='stable')[:,:4];vals=np.take_along_axis(new,order,axis=1);vals/=vals.sum(axis=1,keepdims=True)
ii=i.copy();ww=w.copy();ii[rows]=order;ww[rows]=vals
for seat in seats:
 inds=f[seat['face']];score=np.sum(ww[inds]*(ii[inds]==head),axis=1);assert np.all(score>.999999),score
 seat['headInfluenceAtCorners']=score.tolist()
write_accessor(d,b,m['attributes']['JOINTS_0'],ii,34962);write_accessor(d,b,m['attributes']['WEIGHTS_0'],ww,34962)
proof={'sourceRevision':'grab3d-rangifer-rig-2','candidateRevision':'grab3d-rangifer-rig-3','seats':seats,'modifiedVertices':len(rows),'headJoint':head,'visualAcceptance':False,'registration':False}
d['asset']['extras'].update(candidateRevision='grab3d-rangifer-rig-3',measuredCrownSeats=proof);save(d,b,out)
proof['sha256']=hashlib.sha256(out.read_bytes()).hexdigest();(HERE/'animated'/'crown-seat-v3.json').write_text(json.dumps(proof,indent=2)+'\n');print(proof)
