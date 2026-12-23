"""Exact source-derived American alligator rig, using the existing 19-bone
crocodilian naming convention and shared offline packer. Local forward -Z
matches crocodileMotion, but all geometry, skin weights and dimensions are
measured from this alligator's separate neutral donor. Not registered.
"""
from pathlib import Path
import sys,hashlib
HERE=Path(__file__).resolve().parent;ROOT=HERE.parents[2];sys.path.insert(0,str(ROOT/'dev'))
from skin import pack,smooth
SRC=HERE/'alligator-neutral.glb';DIGEST='dff8ba782d39742ab438cba8fe267c7ca8ff58622260cdfaa57dbf6e06fe4e98'
original='576b414d9911f187b9b80e560ef246f6e5c33516432855881273d2a8df2a4591'
S=1.25;SX=.77;SY=.87;FLOOR=.25900286
def trans(x,y,z):return ((x+.065)*S*SX,(y+FLOOR)*S*SY,-z*S)
def inverse(x,y,z):return (x/(S*SX)-.065,y/(S*SY)-FLOOR,-z/S)
def build(src,read,joint):
 m=src['meshes'][0]['primitives'][0];a=m['attributes'];verts=[trans(*p) for p in read(a['POSITION'],'fff')]
 norms=[]
 for x,y,z in read(a['NORMAL'],'fff'):
  n=[x/(S*SX),y/(S*SY),-z/S];l=sum(k*k for k in n)**.5;norms.append(tuple(k/l for k in n))
 uvs=read(a['TEXCOORD_0'],'ff');raw=read(m['indices'],{5123:'H',5125:'I'}[src['accessors'][m['indices']]['componentType']]);assert len(raw)==57018 and max(x[0] for x in raw)<len(verts)
 # The mirror from source +Z to runtime -Z changes winding.
 tris=[x for j in range(0,len(raw),3) for x in [raw[j],raw[j+2],raw[j+1]]];assert all(len(set(tris[j:j+3]))==3 for j in range(0,len(tris),3))
 def bone(name,p,parent):joint(name,trans(*p),parent)
 bone('Spine',(-.055,.025,-.09),None);bone('Neck',(-.045,.035,.29),'Spine')
 bone('Head',(-.055,.045,.55),'Neck');bone('Jaw',(-.05,-.07,.48),'Head')
 bone('Tail',(-.06,.02,-.56),'Spine');bone('TailMid',(-.065,.025,-.94),'Tail');bone('Brush',(-.065,.025,-1.28),'TailMid')
 limb={}
 for side,sgn in [('L',1),('R',-1)]:
  limb['Fore'+side]=[(-.065+sgn*.235,.015,.12),(-.065+sgn*.425,-.11,.045),(-.065+sgn*.535,-.205,.22)]
  limb['Hind'+side]=[(-.065+sgn*.21,.015,-.36),(-.065+sgn*.38,-.105,-.47),(-.065+sgn*.44,-.205,-.42)]
 for label,chain in limb.items():
  parent='Spine'
  for suffix,p in zip(['','Knee','Foot'],chain):bone(label+suffix,p,parent);parent=label+suffix
 def weights(x,y,z):
  x,y,z=inverse(x,y,z);l=x+.065;side='L' if l>=0 else 'R'
  if z<-.42:
   # Actual field source failed at the abrupt hind-foot/tail boundary.
   # Blend the continuous physical tail base and rear leg independently;
   # the low outer foot stays on its own chain, never the tail.
   t=(1-smooth(z,-.73,-.48))*(1-smooth(abs(l),.16,.31)*smooth(z,-.84,-.56))
   mid=1-smooth(z,-1.05,-.78);tip=1-smooth(z,-1.40,-1.14)
   label='Hind'+side;along=1-smooth(abs(z+.40),.20,.35)
   influence=along*smooth(abs(l),.17,.30)*(1-smooth(y,.06,.18))*(1-t)
   knee=smooth(abs(l),.24,.43)*(1-smooth(y,-.02,.09));foot=smooth(abs(l),.37,.53)*(1-smooth(y,-.16,-.045))
   W={'Spine':1-t-influence,'Tail':t*(1-mid),'TailMid':t*mid*(1-tip),'Brush':t*mid*tip,
      label:influence*(1-knee)*(1-foot),label+'Knee':influence*knee*(1-foot),label+'Foot':influence*foot}
  elif z>.24 and (abs(l)<.28 or z>.42):
   neck=smooth(z,.20,.44);head=smooth(z,.36,.60)
   # The source jaw is closed. Weight only the ventral lip/jaw below the
   # eye and mid-skull; real limited opening validated separately.
   jaw=smooth(z,.43,.66)*(1-smooth(y,-.095,-.035))
   W={'Spine':(1-neck)*(1-head)*(1-jaw),'Neck':neck*(1-head)*(1-jaw),'Head':head*(1-jaw),'Jaw':jaw}
  else:
   # Same donor's splayed limbs. Skin the actual feet and knees without
   # allowing opposite-side or fore/hind controls into the central belly.
   label=('Fore' if z>-.18 else 'Hind')+side
   col=(.11 if label.startswith('Fore') else -.40)
   along=1-smooth(abs(z-col),.23,.36)
   influence=along*smooth(abs(l),.17,.30)*(1-smooth(y,.06,.18))
   knee=smooth(abs(l),.24,.43)*(1-smooth(y,-.02,.09))
   foot=smooth(abs(l),.37,.53)*(1-smooth(y,-.16,-.045))
   W={'Spine':1-influence,label:influence*(1-knee)*(1-foot),label+'Knee':influence*knee*(1-foot),label+'Foot':influence*foot}
  W=dict(sorted(((k,v) for k,v in W.items() if v>1e-8),key=lambda p:-p[1])[:4]);total=sum(W.values());return {k:v/total for k,v in W.items()}
 mat=src['materials'][0];mat['doubleSided']=False;mat['pbrMetallicRoughness']['metallicFactor']=0;mat['pbrMetallicRoughness']['roughnessFactor']=.86
 if 'normalTexture' in mat:mat['normalTexture']['scale']=.75
 src['asset']['extras'].update({'candidateRevision':'alligator-rig-3','sourceSha256':original,'neutralSha256':DIGEST,'reviewOnly':True,'runtimeForward':'-Z','species':'Alligator mississippiensis','creator':'Mint','license':'CC0-1.0'})
 return verts,norms,uvs,tris,weights,[1024,512,512],mat
OUT=HERE/'alligator-body-rig-v3.glb'
pack(SRC,DIGEST,1.,'AmericanAlligatorReview',OUT,build);print(hashlib.sha256(OUT.read_bytes()).hexdigest())
