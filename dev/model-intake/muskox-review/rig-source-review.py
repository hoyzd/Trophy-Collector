"""Exact CC0 Mint Ovibos donor. Remove actual paired donor horn surfaces,
cap with local authentic skull UV and use the common quadruped GLB packer.
Source-quality and inherited horn-housing review only.
"""
import sys,hashlib,json,importlib
from pathlib import Path
import numpy as np
HERE=Path(__file__).resolve().parent;ROOT=HERE.parents[2]
sys.path.insert(0,str(ROOT/'dev'));sys.path.insert(0,str(ROOT/'dev'/'model-intake'))
from skin import pack,smooth
from mountain_goat_hornless import triangulate,edge_counts,socket_surface_attributes
seg=importlib.import_module('horn-segmentation')
SOURCE=HERE/'muskox-source.glb'
HASH='7594d959bf3198fde5a62007febee754357d91bc3e57f6b01f127fa1991178ba'
S=1.10
def build(src,read,joint):
 mesh=src['meshes'][0]['primitives'][0];attrs=mesh['attributes'];f=seg.f
 points=seg.P*S
 normals=np.array([(z,y,-x) for x,y,z in read(attrs['NORMAL'],'fff')],dtype=np.float32)
 mask=seg.mask_for(78)
 keep=f[~np.any(mask[seg.inv[f]],axis=1)];rings=seg.loops(seg.inv[keep]);assert len(rings)==2 and len(f)-len(keep)==831
 pos=seg.u*S;forbidden={e for e,n in edge_counts(seg.inv[keep]).items() if n>1}
 caps=[t for ring in rings for t in triangulate(ring,pos,None,forbidden)]
 representative={}
 for i in keep.flatten():representative.setdefault(seg.inv[i],i)
 new=np.array([tuple(representative[i] for i in t) for t in caps])
 full=np.concatenate((keep,new),axis=0);assert all(n==2 for n in edge_counts(seg.inv[full]).values())
 body,body_index=np.unique(keep,return_inverse=True);cap,cap_index=np.unique(new,return_inverse=True)
 cap_faces=cap_index.reshape(-1,3)+len(body);faces=np.concatenate((body_index.reshape(-1,3),cap_faces),axis=0)
 roots=sorted([np.mean(pos[r],axis=0).tolist() for r in rings],key=lambda r:r[2])
 # Reuse the generic same-donor fur UV cap, using normalized X-forward axes.
 def normread(i):
  if i==attrs['POSITION']:return points
  if i==attrs['NORMAL']:return normals
  return seg.r(i)
 surfaces,uv_changes=socket_surface_attributes(seg.d,seg.blob,normread,mesh,points,body,cap,cap_faces,roots,'muskox')
 P=surfaces['POSITION'];N=surfaces['NORMAL'];U=surfaces['TEXCOORD_0']
 def bone(n,p,parent):joint(n,tuple(x*S for x in p),parent)
 bone('Spine',(-.15,.83,0),None);bone('Neck',(.32,.83,0),'Spine');bone('Head',(.69,.80,0),'Neck')
 bone('EarL',(.61,.93,.165),'Head');bone('EarR',(.61,.93,-.165),'Head')
 for side,sgn in [('L',1),('R',-1)]:
  for label,chain in [('Hind',[(-.65,.66,.17),(-.76,.27,.13),(-.76,.07,.12)]),('Fore',[(.25,.69,.18),(.17,.28,.14),(.17,.07,.13)])]:
   parent='Spine'
   for suffix,(x,y,z) in zip(['','Knee','Foot'],chain):
    key=label+side+suffix;bone(key,(x,y,z*sgn),parent);parent=key
 bone('Tail',(-.86,.71,0),'Spine');bone('TailMid',(-.90,.61,0),'Tail');bone('Brush',(-.92,.53,0),'TailMid')
 def weight(x,y,z):
  x,y,z=x/S,y/S,z/S;side='L' if z>=0 else 'R'
  if x>.43 and y>.30:
   # Same-source physical face/cap stays fully on skull beyond .62; the
   # long shoulder coat blends softly into the neck and ears remain small.
   a=smooth(x,.42,.63);h=smooth(x,.53,.68);ear=smooth(y,.86,.95)*(1-smooth(x,.63,.71))*smooth(abs(z),.13,.20)
   W={'Spine':(1-a)*(1-h)*(1-ear),'Neck':a*(1-h)*(1-ear),'Head':h*(1-ear),'Ear'+side:ear}
  else:
   name=('Hind' if x<-.29 else 'Fore')+side
   col=-.76 if name.startswith('Hind') else .17
   localized=1-smooth(abs(x-col),.11,.23)
   # Coat skirt hangs almost to the ground. Only actual distal hooves and
   # small adjoining leg patches should rotate, not the continuous skirt.
   low=1-smooth(y,.12,.24);upper=(1-smooth(y,.23,.49))*smooth(abs(z),.13,.24)*.33
   a=localized*max(low,upper)
   k=1-smooth(y,.18,.29);foot=1-smooth(y,.055,.13)
   W={'Spine':1-a,name:a*(1-k),name+'Knee':a*k*(1-foot),name+'Foot':a*k*foot}
  W={k:v for k,v in W.items() if v>1e-8};total=sum(W.values());return {k:v/total for k,v in W.items()}
 # Measure real reconstructed source cut ring centroids and high forehead edge.
 # Actual hereditary horn seat will be measured from the new cap surface.
 src['asset']['extras']={'reviewOnly':True,'sourceSha256':HASH,'source':'https://mint.gg/free-3d-models/musk-ox','creator':'Mint','license':'CC0-1.0','species':'Ovibos moschatus','candidateRevision':'muskox-rig-1','sourceCut':{'removedFaces':831,'capFaces':len(new),'closedWeldedEdges':True,'furUVRemaps':uv_changes,'cutRingCentres':roots}}
 mat=src['materials'][0];mat['pbrMetallicRoughness']['metallicFactor']=0;mat['pbrMetallicRoughness']['roughnessFactor']=.92
 if 'normalTexture' in mat:mat['normalTexture']['scale']=.62
 return [tuple(map(float,x)) for x in P],[tuple(map(float,x)) for x in N],[tuple(map(float,x)) for x in U],[(int(x),)for x in faces.flatten()],weight,[1024,512,512],mat
dest=HERE/'muskox-body-rig.glb'
pack(SOURCE,HASH,1.,'OvibosReview',dest,build)
print(hashlib.sha256(dest.read_bytes()).hexdigest())
