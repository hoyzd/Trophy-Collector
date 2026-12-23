"""Exact same-species Mint source anatomical tail neutralization.
Use source top-cloud measured centerline and invertible tubular coordinates.
Preserve every source triangle/UV/texture, no unrelated substitute.
"""
import sys,hashlib,json
from pathlib import Path
import numpy as np
from scipy.interpolate import CubicSpline
from scipy.spatial import cKDTree
HERE=Path(__file__).resolve().parent;sys.path.insert(0,str(HERE.parent))
from mountain_goat_hornless import read_glb
from build_bighorn_review_v2 import write_accessor,save
src=HERE/'mint-alligator.glb';out=HERE/'alligator-neutral.glb'
assert hashlib.sha256(src.read_bytes()).hexdigest()=='576b414d9911f187b9b80e560ef246f6e5c33516432855881273d2a8df2a4591'
d,b,r=read_glb(src);m=d['meshes'][0]['primitives'][0];a=m['attributes'];P=r(a['POSITION']).astype(float);N=r(a['NORMAL']).astype(float);F=r(m['indices']).reshape(-1,3)
# Horizontal source coordinates (z forward,x lateral), measured from
# actual original vertex projection, not inferred from another reptile.
control=np.array([[-.50,-.065],[-.61,-.034],[-.72,.015],[-.80,.125],[-.86,.25],[-.89,.38],[-.88,.52],[-.862,.665],[-.858,.755]])
u=np.r_[0,np.cumsum(np.linalg.norm(np.diff(control,axis=0),axis=1))];sp=CubicSpline(u,control,axis=0,bc_type=((1,np.array([-1.,0.])),(1,np.array([0.,1.]))))
tgrid=np.linspace(u[0],u[-1],1601);curve=sp(tgrid);arcs=np.r_[0,np.cumsum(np.linalg.norm(np.diff(curve,axis=0),axis=1))];tree=cKDTree(curve)
def smooth(x,a,b):
 t=np.clip((x-a)/(b-a),0,1);return t*t*(3-2*t)
def mapping(v):
 Q=v[:,[2,0]];_,idx=tree.query(Q);t=tgrid[idx].copy()
 for _ in range(6):
  c=sp(t);v1=sp(t,1);v2=sp(t,2);delta=c-Q
  t=np.clip(t-np.sum(delta*v1,axis=1)/np.maximum(.15,np.sum(v1*v1+delta*v2,axis=1)),u[0],u[-1])
 c=sp(t);v1=sp(t,1);v1/=np.linalg.norm(v1,axis=1,keepdims=True)
 normal=np.column_stack((v1[:,1],-v1[:,0]))
 # At the base tangent [-1,0], normal=[0,1]. The straightened
 # source retains the exact physical side of every skin cross-section.
 displacement=Q-c;off=np.sum(displacement*normal,axis=1);long=np.interp(t,tgrid,arcs)
 # Extend line beyond the endpoints for cap vertices, avoiding clamping folds.
 long+=np.sum(displacement*v1,axis=1)
 straight=np.column_stack((control[0,0]-long,control[0,1]+off))
 # Hind foot contacts and torso are excluded. Near the transition, source
 # displacement is already small; gradual weight avoids an abrupt seam.
 blend=(1-smooth(Q[:,0],-.66,-.52))*smooth(t,.025,.15)
 result=v.copy();result[:,2]=Q[:,0]+blend*(straight[:,0]-Q[:,0]);result[:,0]=Q[:,1]+blend*(straight[:,1]-Q[:,1])
 return result
Q=mapping(P);eps=1e-4
J=np.empty((len(P),3,3))
for k in range(3):
 delta=np.zeros_like(P);delta[:,k]=eps;J[:,:,k]=(mapping(P+delta)-mapping(P-delta))/(2*eps)
det=np.linalg.det(J);affected=np.linalg.norm(Q-P,axis=1)>1e-5
print('affected',affected.sum(),'minimumJacobian',det.min(),'negative',sum(det<=0))
if det.min()<=.10:raise RuntimeError('source tube warp folded, reject')
normal=np.einsum('nij,nj->ni',np.linalg.inv(J).transpose(0,2,1),N);normal/=np.maximum(1e-12,np.linalg.norm(normal,axis=1,keepdims=True))
tri=P[F];tri2=Q[F];area=np.linalg.norm(np.cross(tri[:,1]-tri[:,0],tri[:,2]-tri[:,0]),axis=1);newarea=np.linalg.norm(np.cross(tri2[:,1]-tri2[:,0],tri2[:,2]-tri2[:,0]),axis=1);ratio=newarea/np.maximum(area,1e-12)
valid=area>1e-7
print('area ratio',np.quantile(ratio[valid],[0,.01,.5,.99,1]))
write_accessor(d,b,a['POSITION'],Q.astype('<f4'),34962);write_accessor(d,b,a['NORMAL'],normal.astype('<f4'),34962)
sourceMeta={'reviewOnly':True,'sourceSha256':hashlib.sha256(src.read_bytes()).hexdigest(),'source':'https://mint.gg/free-3d-models/american-alligator','license':'CC0-1.0','candidateRevision':'alligator-neutral-1','tailCenterline':control.tolist(),'changedVertices':int(affected.sum()),'minJacobian':float(det.min()),'areaRatioPercentiles':np.quantile(ratio[valid],[0,.01,.5,.99,1]).tolist(),'originalFaces':len(F)}
d['asset']['extras']=sourceMeta;save(d,b,out);sourceMeta['sha256']=hashlib.sha256(out.read_bytes()).hexdigest();out.with_suffix('.json').write_text(json.dumps(sourceMeta,indent=2)+'\n');print(sourceMeta)
