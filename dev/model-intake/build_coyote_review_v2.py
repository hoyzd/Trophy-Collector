"""Isolated Coyote review body revision. Reuses shared source packing/rig
factory and animation bake, preserving immutable coyote-1 and other species.
Original donor is physically short longitudinally: lengthen only the
measured shoulder-to-hip trunk and actual tail chain; no uniform stretch.
"""
import argparse, ast, hashlib, json, math, struct, sys
from pathlib import Path
ROOT=Path(__file__).resolve().parent
sys.path.insert(0,str(ROOT.parent));sys.path.insert(0,str(ROOT))
from skin import pack,smooth
from expansion_proportions import combined_warp,torso_normal
from neutral_foreleg import neutral_foreleg
from expansion_gait import leg_cycle

def selected(path,names,env):
    tree=ast.parse(path.read_text(),filename=str(path));nodes=[]
    for node in tree.body:
        if isinstance(node,ast.FunctionDef) and node.name in names:nodes.append(node)
        if isinstance(node,ast.Assign) and any(isinstance(t,ast.Name) and t.id in names for t in node.targets):nodes.append(node)
    exec(compile(ast.Module(body=nodes,type_ignores=[]),str(path),'exec'),env)
    return env

def sub(a,b):return tuple(x-y for x,y in zip(a,b))
def add(a,b):return tuple(x+y for x,y in zip(a,b))
def mul(a,k):return tuple(x*k for x in a)
def dot(a,b):return sum(x*y for x,y in zip(a,b))
def norm(a):return math.sqrt(dot(a,a))
def unit(a):return mul(a,1/max(1e-9,norm(a)))
def clamp(x):return max(0.,min(1.,x))
def ease(v,a,b):
    t=clamp((v-a)/(b-a));return t*t*(3-2*t)
def sha(p):return hashlib.sha256(p.read_bytes()).hexdigest()
def glb_write(doc,binary,out):
    binary.extend(bytes(-len(binary)%4));doc['buffers'][0]['byteLength']=len(binary)
    h=json.dumps(doc,separators=(',',':')).encode();h+=b' '*(-len(h)%4)
    out.write_bytes(struct.pack('<4sIII4s',b'glTF',2,28+len(h)+len(binary),len(h),b'JSON')+h+struct.pack('<I4s',len(binary),b'BIN\0')+binary)

p=argparse.ArgumentParser();p.add_argument('source',type=Path);p.add_argument('out',type=Path);a=p.parse_args();a.out.mkdir(parents=True,exist_ok=True)
rows=json.loads((ROOT/'expansion-batch-01.json').read_text());row=next(r for r in rows if r['slug']=='wild-coyote')
assert sha(a.source)==row['sha256']
profiles=json.loads((ROOT/'expansion-rig-landmarks.json').read_text());cfg={**profiles['wild-coyote'],'torsoLengthExtra':.24,'tailLengthExtra':.17,'tailWarpEndCell':8,'boundedTailWeights':True}
env=selected(ROOT/'rig_expansion_candidates.py',{'factory'},dict(globals()))
base=env['factory'](row,cfg)
captured={};meta={};weights_saved={};progress_saved=[]

def revised(src,read,joint):
    def record(name,xyz,parent=None):
        captured[name]=tuple(xyz);return joint(name,xyz,parent)
    points,normals,uv,tri,weights,widths,mat=base(src,read,record)
    oldweights=[weights(*p) for p in points]
    chain=[captured[k] for k in ('Tail','TailMid','Brush')]
    d=unit(sub(chain[-1],chain[-2]))
    tip=max((p for p,w in zip(points,oldweights) if w.get('Brush',0)>.5),key=lambda p:dot(sub(p,chain[-1]),d))
    extension=max(.003,dot(sub(tip,chain[-1]),d));chain.append(add(chain[-1],mul(d,extension)))
    lengths=[norm(sub(b,a)) for a,b in zip(chain,chain[1:])];total=sum(lengths)
    meta.update(tailChainM=total,noseToTailRootXM=max(p[0] for p in points)-chain[0][0],shoulderHeightM=cfg['height'],sourceTailTip=tip,sourceTailRoot=chain[0])
    output=[];output_norm=[]
    for point,normal,w in zip(points,normals,oldweights):
        tail=sum(w.get(k,0) for k in ('Tail','TailMid','Brush'))
        nearest=None
        for i,(a,b) in enumerate(zip(chain,chain[1:])):
            v=sub(b,a);t=clamp(dot(sub(point,a),v)/max(1e-12,dot(v,v)));center=add(a,mul(v,t));dist=norm(sub(point,center))
            if nearest is None or dist<nearest[0]:nearest=(dist,center,unit(v),(sum(lengths[:i])+lengths[i]*t)/total)
        dist,center,axis,progress=nearest
        gain=.45*ease(tail,.28,.85)*ease(progress,.04,.28)*(1-.42*ease(progress,.87,1.0))
        radial=sub(point,center);radial=sub(radial,mul(axis,dot(radial,axis)))
        q=add(point,mul(radial,gain))
        axial=mul(axis,dot(normal,axis));n=unit(add(axial,mul(sub(normal,axial),1/(1+gain))))
        output.append(q);output_norm.append(n);weights_saved[q]=w
        progress_saved.append((tail,progress,gain))
    src['asset']['extras'].update({'candidateRevision':'coyote-review-2','tailVolume':'localized radial tail centerline warp','liveRegistration':False})
    meta['adjustedTailVertices']=sum(gain>.02 for _,_,gain in progress_saved)
    return output,output_norm,uv,tri,lambda *p:weights_saved[p],widths,mat
rig=a.out/'coyote-review-2-rig.glb';pack(a.source,row['sha256'],1,'Coyote review 2',rig,revised)
data=rig.read_bytes();n=struct.unpack_from('<I',data,12)[0];doc=json.loads(data[20:20+n]);binary=bytearray(data[28+n:]);binary.extend(bytes(-len(binary)%4))
# Distal naturally dark tail tip pigment in the real vertex material,
# preserving the CC0 donor texture and independent skin/UV identity.
colors=[]
for tail,progress,_ in progress_saved:
    tint=1-.77*ease(tail,.28,.88)*ease(progress,.69,.98)
    colors.extend((round(255*tint),round(255*tint),round(255*tint)))
offset=len(binary);binary.extend(bytes(colors));view=len(doc['bufferViews']);doc['bufferViews'].append(dict(buffer=0,byteOffset=offset,byteLength=len(colors)))
idx=len(doc['accessors']);doc['accessors'].append(dict(bufferView=view,componentType=5121,normalized=True,type='VEC3',count=len(progress_saved)));doc['meshes'][0]['primitives'][0]['attributes']['COLOR_0']=idx
glb_write(doc,binary,rig)
anim=a.out/'animated';anim.mkdir(exist_ok=True)
baker=selected(ROOT/'animate_expansion_candidates.py',{'motion','glb','quat','bake'},dict(globals(),out=anim))
result=baker['bake'](rig,cfg);final=a.out/'coyote-review-2.glb';final.write_bytes((anim/rig.name).read_bytes())
result.update(meta);result.update({'species':'Coyote','revision':'coyote-review-2','source':row['source'],'sourceSha256':row['sha256'],'license':row['license'],'sha256':sha(final),'reviewOnly':True,'liveRegistration':False,'visualAcceptance':False,'trunkExtra':cfg['torsoLengthExtra'],'tailExtra':cfg['tailLengthExtra']})
(a.out/'coyote-review-2.json').write_text(json.dumps(result,indent=2)+'\n');print(result)
