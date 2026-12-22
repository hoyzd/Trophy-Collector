"""Exact CC0 Australian emu, staged long-neck/ratite skeleton. No live changes."""
from pathlib import Path
import sys,struct,json,hashlib,math
import numpy as np
ROOT=Path(__file__).parent
sys.path.insert(0,str(ROOT.parent.parent))
sys.path.insert(0,str(ROOT.parent/'phase7-nonmammal'))
from skin import pack,smooth
from reptile_gait import walk_cycle
from build_candidates import load_glb,source_read
CONFIG={'source':'https://mint.gg/free-3d-models/australian-emu','download':'https://cdn.mint.gg/owned-artifacts/c8633715b640a86b3af0b042cbc6e7335eabaebcfcf84f09c737b51531236adf','sha256':'d9a0104f8abc3079348b3ba4d62f79fc2f25348a82c9a91eaa8856ec94900ec3','species':'Dromaius novaehollandiae','targetHeightM':1.70}
def maker(src,read,joint):
    p=src['meshes'][0]['primitives'][0];attrs=p['attributes']
    native=read(attrs['POSITION'],'fff');raw=read(attrs['NORMAL'],'fff')
    points=[(z,y,-x) for x,y,z in native];normals=[(z,y,-x) for x,y,z in raw]
    low=min(v[1] for v in points);high=max(v[1] for v in points)
    scale=CONFIG['targetHeightM']/(high-low)
    def world(v):return(v[0]*scale,(v[1]-low)*scale,v[2]*scale)
    anchors={'Spine':(-.15,.02,0),'NeckBase':(.29,.24,0),'NeckMid':(.40,.46,0),'NeckTop':(.42,.66,0),'Head':(.47,.79,0)}
    joint('Spine',world(anchors['Spine']),None)
    for key,parent in [('NeckBase','Spine'),('NeckMid','NeckBase'),('NeckTop','NeckMid'),('Head','NeckTop')]:
        joint(key,world(anchors[key]),parent)
    for side,sgn in [('L',1),('R',-1)]:
        leg='Leg'+side;knee=leg+'Hock';foot=leg+'Foot'
        anchors[leg]=(-.16,-.18,.14*sgn);anchors[knee]=(-.14,-.53,.12*sgn);anchors[foot]=(-.15,-.875,.145*sgn)
        for key,parent in [(leg,'Spine'),(knee,leg),(foot,knee)]:joint(key,world(anchors[key]),parent)
    def mix(w,key,t):
        t=max(0,min(1,t))
        if t:
            for k in list(w):w[k]*=1-t
            w[key]=w.get(key,0)+t
    def weight(px,py,pz):
        x,y,z=px/scale,py/scale+low,pz/scale
        w={'Spine':1.}
        side='L' if z>=0 else 'R';leg='Leg'+side
        # Feathered upper thigh blends into trunk; long naked shins and
        # separate three-toed feet are assigned to their correct lateral leg.
        lw=(1-smooth(y,-.34,-.14))*smooth(abs(z),.035,.09)
        mix(w,leg,lw);mix(w,leg+'Hock',lw*(1-smooth(y,-.59,-.43)))
        mix(w,leg+'Foot',lw*(1-smooth(y,-.86,-.77)))
        neck=smooth(y,.18,.38)*smooth(x,.17,.32)*(1-smooth(abs(z),.10,.23))
        mix(w,'NeckBase',neck);mix(w,'NeckMid',neck*smooth(y,.37,.53));mix(w,'NeckTop',neck*smooth(y,.54,.73))
        mix(w,'Head',smooth(y,.71,.83)*smooth(x,.25,.41))
        keep=sorted(w.items(),key=lambda q:q[1],reverse=True)[:4];total=sum(v for _,v in keep);return{k:v/total for k,v in keep if v>0}
    idx=src['accessors'][p['indices']]['componentType'];tri=read(p['indices'],{5123:'H',5125:'I'}[idx])
    mat=json.loads(json.dumps(src['materials'][p.get('material',0)]));mat['pbrMetallicRoughness']['metallicFactor']=0.;mat['pbrMetallicRoughness']['roughnessFactor']=.92
    src['asset'].setdefault('extras',{}).update(review='PROVISIONAL: NOT FOR LIVE GAME',source=CONFIG['source'],sourceSha256=CONFIG['sha256'],species=CONFIG['species'],license='CC0-1.0')
    return list(map(world,points)),normals,read(attrs['TEXCOORD_0'],'ff'),tri,weight,[1024,512,1024],mat
def bake(path):
    doc,binary=load_glb(path);names={n['name']:i for i,n in enumerate(doc['nodes'])}
    def put(values,kind):
        binary.extend(bytes(-len(binary)%4));offset=len(binary)
        flat=[v for row in values for v in row];binary.extend(struct.pack('<'+'f'*len(flat),*flat))
        view=len(doc['bufferViews']);doc['bufferViews'].append(dict(buffer=0,byteOffset=offset,byteLength=len(flat)*4))
        a=dict(bufferView=view,componentType=5126,count=len(values),type=kind)
        if kind=='SCALAR':a.update(min=[values[0][0]],max=[values[-1][0]])
        doc['accessors'].append(a);return len(doc['accessors'])-1
    clips=[]
    for clip,seconds,stride,lift,rise in [('Idle',3.0,0,0,0),('Walk',1.4,.15,.075,.026),('Run',.78,.28,.14,.044),('Alert',2.0,0,0,0)]:
        steps=49;phase=np.linspace(0,2*math.pi,steps);timeline=put([(seconds*i/(steps-1),) for i in range(steps)],'SCALAR')
        samplers=[];channels=[]
        def track(key,values,p='rotation'):
            values=list(values);values[-1]=values[0]
            i=len(samplers);samplers.append(dict(input=timeline,output=put(values,'VEC4' if p=='rotation' else 'VEC3'),interpolation='LINEAR'));channels.append(dict(sampler=i,target=dict(node=names[key],path=p)))
        def angles(key,rows):track(key,[(0,0,math.sin(t/2),math.cos(t/2)) for t in rows])
        for i,k in enumerate(['NeckBase','NeckMid','NeckTop','Head']):
            amp=.018 if clip=='Idle' else .032 if clip=='Walk' else .045 if clip=='Run' else .012
            lift_head=(.045*(1 if i<2 else -1)) if clip=='Alert' else 0
            angles(k,[amp*math.sin(t-i*.45)*(1 if i%2==0 else -.8)+lift_head for t in phase])
        root=doc['nodes'][names['Spine']]['translation']
        raises=[rise*(.92+.08*math.cos(2*t)) for t in phase]
        track('Spine',[(root[0],root[1]+h,root[2]) for h in raises],'translation')
        for side,offset in [('L',0.),('R',.5)]:
            key='Leg'+side
            upper=doc['nodes'][names[key+'Hock']]['translation'];lower=doc['nodes'][names[key+'Foot']]['translation']
            if stride:
                poses=[walk_cycle(upper,lower,i/(steps-1)+offset,stride,lift,raises[i],.62 if clip=='Walk' else .51) for i in range(steps)]
                for j,suffix in enumerate(['','Hock','Foot']):track(key+suffix,[p[j] for p in poses])
            else:
                for suffix in ['','Hock','Foot']:track(key+suffix,[(0,0,0,1)]*steps)
        clips.append(dict(name=clip,samplers=samplers,channels=channels))
    doc['animations']=clips;binary.extend(bytes(-len(binary)%4));doc['buffers'][0]['byteLength']=len(binary)
    header=json.dumps(doc,separators=(',',':')).encode();header+=b' '*(-len(header)%4)
    path.write_bytes(struct.pack('<4sIII4s',b'glTF',2,28+len(header)+len(binary),len(header),b'JSON')+header+struct.pack('<I4s',len(binary),b'BIN\0')+binary)
def main():
    import argparse
    p=argparse.ArgumentParser();p.add_argument('source',type=Path);p.add_argument('output',type=Path);p.add_argument('--fetch',action='store_true');a=p.parse_args()
    a.source.mkdir(parents=True,exist_ok=True);a.output.mkdir(parents=True,exist_ok=True)
    src=a.source/'australian-emu.glb';source_read(CONFIG,src,a.fetch);dst=a.output/'australian-emu.glb'
    pack(src,CONFIG['sha256'],1.,'australian-emu',dst,maker);bake(dst);print(hashlib.sha256(dst.read_bytes()).hexdigest())
if __name__=='__main__':main()
