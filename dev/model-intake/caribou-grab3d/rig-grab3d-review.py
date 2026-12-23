"""Review-only rig of the exact CC0 Grab3D Rangifer body; shared GLB packer.
Source measured coordinates: +Z nose, +Y up, source legs differ slightly.
Source material and UV retained. No production registration.
"""
import sys,hashlib,math,json
from pathlib import Path
HERE=Path(__file__).resolve().parent
ROOT=HERE.parents[2]
sys.path.insert(0,str(ROOT/'dev'))
from skin import pack,smooth
SRC=HERE/'reindeer-body-decimated.glb'
DIGEST='4e541feca1f2337741d8c84c52e10594704a8bc3cba9fd858fc4f6e6ae88892e'
ORIG='1911873715fc2817f9a47ea080a54b91da2998c1a93ad78bdda96f536e4d8eb8'
scale=1.0
def transform(x,y,z):
 return ((z+.0108)*scale,(y+.0005)*scale,-(x-.028)*scale)
def inverse(x,y,z):
 return (.028-z/scale,y/scale-.0005,x/scale-.0108)
def build(src,read,joint):
 prim=src['meshes'][0]['primitives'][0];a=prim['attributes']
 pts=[transform(*p) for p in read(a['POSITION'],'fff')]
 normals=[(z,y,-x) for x,y,z in read(a['NORMAL'],'fff')]
 uv=read(a['TEXCOORD_0'],'ff')
 raw=read(prim['indices'],'H')
 def bone(n,p,parent):joint(n,transform(*p),parent)
 # Actual source spine, skull and each independent asymmetric leg.
 bone('Spine',(.025,.807,-.17),None)
 bone('Neck',(.023,.936,.292),'Spine')
 bone('Head',(-.092,1.07,.524),'Neck')
 bone('EarL',(-.148,1.17,.47),'Head')
 bone('EarR',(.106,1.15,.475),'Head')
 chains={
  'HindL':[(-.07,.73,-.48),(-.084,.36,-.605),(-.10,.062,-.621)],
  'HindR':[(.18,.73,-.44),(.168,.36,-.592),(.192,.062,-.57)],
  'ForeL':[(-.075,.75,.12),(-.076,.36,.096),(-.088,.062,.11)],
  'ForeR':[(.185,.75,.125),(.168,.36,.096),(.193,.062,.13)]}
 for name,c in chains.items():
  parent='Spine'
  for s,p in zip(['','Knee','Foot'],c):
   bone(name+s,p,parent);parent=name+s
 bone('Tail',(.032,.885,-.672),'Spine')
 bone('TailMid',(.041,.81,-.777),'Tail')
 bone('Brush',(.035,.746,-.805),'TailMid')
 def weight(x,y,z):
  x,y,z=inverse(x,y,z)
  side='L' if x<.028 else 'R'
  if z<-.665 and y>.65:
   f=(1-smooth(z,-.8,-.66))*smooth(y,.60,.70)
   t=1-smooth(y,.76,.855)
   b=1-smooth(y,.72,.78)
   W={'Spine':1-f,'Tail':f*(1-t),'TailMid':f*t*(1-b),'Brush':f*t*b}
  elif z>.29 and y>.52:
   f=smooth(z,.25,.44)*smooth(y,.51,.76)
   h=smooth(z,.46,.60)*smooth(y,.78,.98)
   # Ears are isolated at the crown lateral extrema, not the facial skin.
   e=smooth(y,1.10,1.176)*smooth(abs(x-.028),.09,.19)*(1-smooth(z,.52,.61))
   W={'Spine':(1-f)*(1-h)*(1-e),'Neck':f*(1-h)*(1-e),'Head':h*(1-e),'Ear'+side:e}
  else:
   label=('Hind' if z<-.25 else 'Fore')+side
   c=chains[label]
   if y<=c[1][1]:
    t=max(0,min(1,(y-c[2][1])/(c[1][1]-c[2][1])))
    col=c[2][2]+(c[1][2]-c[2][2])*t
   else:
    t=max(0,min(1,(y-c[1][1])/(c[0][1]-c[1][1])))
    col=c[1][2]+(c[0][2]-c[1][2])*t
   # Fully localized calf, progressively blended outer shoulder/haunch.
   along=1-smooth(abs(z-col),.12,.23)
   calf=1-smooth(y,.42,.54)
   upper=(1-smooth(y,.55,.77))*smooth(abs(x-.028),.035,.115)
   f=along*max(calf,upper)
   k=1-smooth(y,.30,.45)
   q=1-smooth(y,.078,.15)
   W={'Spine':1-f,label:f*(1-k),label+'Knee':f*k*(1-q),label+'Foot':f*k*q}
  W={k:v for k,v in W.items() if v>1e-7};tot=sum(W.values())
  return {k:v/tot for k,v in W.items()}
 mat=src['materials'][0];mat['pbrMetallicRoughness']['metallicFactor']=0.;mat['pbrMetallicRoughness']['roughnessFactor']=.91
 src['asset']['extras']={'reviewOnly':True,'sourceSha256':ORIG,'derivedBodySha256':DIGEST,'source':'https://grab3d.com/models/animals/reindeer/','license':'CC0-1.0','creator':'Grab3D','species':'Rangifer tarandus','candidateRevision':'grab3d-rangifer-rig-1'}
 return pts,normals,uv,raw,weight,[1024,512],mat
OUT=HERE/'reindeer-body-rig.glb'
pack(SRC,DIGEST,1.,'RangiferGrab3DReview',OUT,build)
print('rigsha',hashlib.sha256(OUT.read_bytes()).hexdigest())
