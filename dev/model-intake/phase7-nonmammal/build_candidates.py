"""Independent review-only rigs from pinned CC0 reptile and mallard meshes.
Build source geometry, skin and baked motion; does not modify live registry.
"""
from pathlib import Path
import hashlib,json,math,struct,sys,urllib.request
ROOT=Path(__file__).resolve().parent
sys.path.insert(0,str(ROOT.parent.parent))
from skin import pack,smooth
from reptile_gait import walk_cycle
CONFIG=json.loads((ROOT/'sources.json').read_text())
def load_glb(path):
    data=Path(path).read_bytes(); magic,version,size=struct.unpack_from('<4sII',data)
    if (magic,version,size)!=(b'glTF',2,len(data)): raise ValueError('Invalid GLB')
    n=struct.unpack_from('<I',data,12)[0]
    return json.loads(data[20:20+n]),bytearray(data[28+n:])
def tail_projection(x,z,path):
    """Nearest measured curved-tail axis, preserving continuous source mesh."""
    best=None; arc=0.
    for a,b in zip(path,path[1:]):
        dx,dz=b[0]-a[0],b[1]-a[1]; length=math.hypot(dx,dz); dx/=length;dz/=length
        t=max(0,min(length,(x-a[0])*dx+(z-a[1])*dz))
        cx,cz=a[0]+t*dx,a[1]+t*dz
        distance=math.hypot(x-cx,z-cz);row=(distance,arc+t)
        if best is None or distance<best[0]:best=row
        arc+=length
    return best
def tail_length(path):return sum(math.dist(a,b) for a,b in zip(path,path[1:]))
def tail_stations(path):
    total=0.;stations=[0.]
    for a,b in zip(path,path[1:]):
        total+=math.dist(a,b);stations.append(total)
    return stations
def tail_yaw_corrections(path):
    """Relative yaw that would unroll articulated bind segments toward -X."""
    previous=0.;out=[]
    for a,b in zip(path,path[1:]):
        phi=math.atan2(b[1]-a[1],b[0]-a[0]);target=(phi-math.pi+math.pi)%(2*math.pi)-math.pi
        while target-previous>math.pi:target-=2*math.pi
        while target-previous< -math.pi:target+=2*math.pi
        out.append(target-previous);previous=target
    return out
def source_read(cfg,source,fetch=False):
    if not source.exists() and fetch:
        with urllib.request.urlopen(cfg['download'],timeout=60) as res: data=res.read()
        if hashlib.sha256(data).hexdigest()!=cfg['sha256']:raise ValueError('source hash mismatch')
        source.write_bytes(data)
    if hashlib.sha256(source.read_bytes()).hexdigest()!=cfg['sha256']: raise ValueError('source hash mismatch')
def maker(cfg):
    def build(src,read,joint):
        if len(src['meshes'])!=1 or len(src['meshes'][0]['primitives'])!=1: raise ValueError('unexpected source topology')
        prim=src['meshes'][0]['primitives'][0];attrs=prim['attributes']
        verts=read(attrs['POSITION'],'fff'); raw_normals=read(attrs['NORMAL'],'fff')
        points=[(z,y,-x) for x,y,z in verts];normals=[(z,y,-x) for x,y,z in raw_normals]
        # Keep exact unwarped source mesh at bind. Unroll the tail using its
        # articulated curved rest skeleton during motion, not vertex teleports.
        low=min(p[1] for p in points);maxx=max(p[0] for p in points);minx=min(p[0] for p in points)
        length=maxx-minx if 'tail' not in cfg else maxx-cfg['tail'][0][0]+tail_length(cfg['tail'])
        scale=cfg['targetLengthM']/length;mid=(maxx+minx)/2
        def world(p):return ((p[0]-mid)*scale,(p[1]-low)*scale,p[2]*scale)
        anchors={};parents={}
        def bone(name,p,parent=None):
            anchors[name]=p;parents[name]=parent;joint(name,world(p),parent)
        bone('Spine',cfg['spine']);bone('Neck',cfg['neck'],'Spine');bone('Head',cfg['head'],'Neck')
        if 'fan' in cfg:bone('Fan',cfg['fan'],'Spine')
        legs=['Fore','Hind'] if 'fore' in cfg else ['Leg']
        for side,sign in [('L',1),('R',-1)]:
            for label in legs:
                parent='Spine';landmarks=cfg[label.lower()] if label!='Leg' else cfg['feet']
                for suffix,point in zip(('','Knee','Foot'),landmarks):
                    key=label+side+suffix;bone(key,(point[0],point[1],point[2]*sign),parent);parent=key
        if 'tail' in cfg:
            parent='Spine'
            for i,(x,z) in enumerate(cfg['tail'][:-1]):
                key='Tail'+str(i+1)
                bone(key,(x,-.06-.10*i/max(1,len(cfg['tail'])-2),z),parent);parent=key
        def blend(w,key,t):
            t=max(0,min(1,t))
            if t:
                for k in list(w):w[k]*=1-t
                w[key]=w.get(key,0)+t
        def weights(px,py,pz):
            x=px/scale+mid;y=py/scale+low;z=pz/scale
            w={'Spine':1.};sgn='L' if z>=0 else 'R'
            tail=False
            if 'tail' in cfg:
                dist,arc=tail_projection(x,z,cfg['tail'])
                # Guard against neighboring hind feet, which are anatomically
                # separate and must never inherit tail bone motion.
                eligible=(x<cfg['tailStartCutoff'] or (abs(z)<.25 and x<cfg['tail'][0][0]+.06) or (arc>tail_length(cfg['tail'])*.70 and x<cfg['tailStartCutoff']+.18 and dist<cfg['tailMaxDistance']*.75))
                if eligible and dist<cfg['tailMaxDistance']*1.4 and arc>.02:
                    stations=tail_stations(cfg['tail'])
                    strength=smooth(arc,.02,.17)*(1-smooth(dist,cfg['tailMaxDistance']*.90,cfg['tailMaxDistance']*1.4))
                    if strength>0:
                        tail=True
                        w={'Spine':1-strength}
                        j=min(len(stations)-2,max(0,next((i for i in range(len(stations)-1) if arc<=stations[i+1]),len(stations)-2)))
                        k=min(j+1,len(stations)-2)
                        u=smooth(arc,stations[j],stations[j+1])
                        w['Tail'+str(j+1)]=strength*(1-u)
                        w['Tail'+str(k+1)]=w.get('Tail'+str(k+1),0)+strength*u
            if not tail:
                if 'fan' in cfg:
                    blend(w,'Fan',(1-smooth(x,-.43,-.30))*smooth(y,-.08,.10))
                for label in legs:
                    key=label+sgn;hip=anchors[key];foot=anchors[key+'Foot'];knee=anchors[key+'Knee']
                    center=(hip[0]+knee[0]+foot[0])/3
                    reach=max(.21,abs(foot[0]-hip[0])+.14)
                    if abs(x-center)>reach or y>hip[1]+.04:continue
                    lateral=smooth(abs(z),abs(hip[2])*.60,abs(hip[2])+.10)
                    vertical=1-smooth(y,hip[1]-.11,hip[1]+.025)
                    zone=1-smooth(abs(x-center),reach*.66,reach)
                    blend(w,key,lateral*vertical*zone)
                    # short sprawled limbs: knee and foot follow lateral span and descent.
                    knee_t=max(smooth(abs(z),abs(hip[2]),abs(knee[2])+.02),1-smooth(y,knee[1]-.06,knee[1]+.08))
                    foot_t=1-smooth(y,foot[1]+.01,foot[1]+.10)
                    blend(w,key+'Knee',lateral*zone*knee_t)
                    blend(w,key+'Foot',lateral*zone*foot_t)
                if x>cfg['neck'][0]-.20:
                    t=smooth(x,cfg['neck'][0]-.18,cfg['neck'][0]+.06)
                    if 'tail' not in cfg:t*=smooth(y,.05,.35)
                    else:t*=smooth(y,-.23,-.02)
                    blend(w,'Neck',t)
                    h=smooth(x,cfg['head'][0]-.12,cfg['head'][0]+.10)
                    if 'tail' not in cfg:h*=smooth(y,.24,.48)
                    else:h*=smooth(y,-.18,.04)
                    blend(w,'Head',h)
            keep=sorted(w.items(),key=lambda t:t[1],reverse=True)[:4];total=sum(v for _,v in keep)
            return {k:v/total for k,v in keep if v>0}
        idx=src['accessors'][prim['indices']]['componentType'];tris=read(prim['indices'],{5123:'H',5125:'I'}[idx])
        verts= [world(p) for p in points]
        # Pack original texture maps (base color, metallic roughness, normal) as compact JPEG.
        mat=json.loads(json.dumps(src['materials'][prim.get('material',0)]))
        mat['pbrMetallicRoughness']['metallicFactor']=0.0
        mat['pbrMetallicRoughness']['roughnessFactor']=.90
        src['asset'].setdefault('extras',{}).update(review='PROVISIONAL: NOT FOR LIVE GAME',source=cfg['source'],sourceSha256=cfg['sha256'],species=cfg['species'],license='CC0-1.0')
        return verts,normals,read(attrs['TEXCOORD_0'],'ff'),tris,weights,[1024,512,1024],mat
    return build
def bake(path,cfg):
    doc,binary=load_glb(path);names={n['name']:i for i,n in enumerate(doc['nodes'])}
    def put(values,kind):
        binary.extend(bytes(-len(binary)%4));offset=len(binary)
        flat=[v for row in values for v in row];binary.extend(struct.pack('<'+'f'*len(flat),*flat))
        view=len(doc['bufferViews']);doc['bufferViews'].append(dict(buffer=0,byteOffset=offset,byteLength=len(flat)*4))
        a=dict(bufferView=view,componentType=5126,count=len(values),type=kind)
        if kind=='SCALAR':a.update(min=[values[0][0]],max=[values[-1][0]])
        doc['accessors'].append(a);return len(doc['accessors'])-1
    def quat(angle,axis):
        return tuple(math.sin(angle/2) if i==axis else 0 for i in range(3))+(math.cos(angle/2),)
    clips=[]
    reptile='tail' in cfg
    extra='Display' if 'fan' in cfg else 'Swim'
    for clip,seconds in [('Idle',2.7),('Walk',1.65 if reptile else .94),(extra,1.85 if reptile else 1.35),('Alert',2.3)]:
        times=[(seconds*i/24,) for i in range(25)];timeline=put(times,'SCALAR');samplers=[];channels=[]
        phase=[2*math.pi*i/24 for i in range(25)]
        def track_values(key,values,path='rotation'):
            values=list(values);values[-1]=values[0]
            sampler=len(samplers);samplers.append(dict(input=timeline,output=put(values,'VEC4' if path=='rotation' else 'VEC3'),interpolation='LINEAR'))
            channels.append(dict(sampler=sampler,target=dict(node=names[key],path=path)))
        def track(key,angles,axis):
            track_values(key,[quat(a,axis) for a in angles])
        walk=clip=='Walk';swim=clip=='Swim'
        track('Neck',[(.035 if walk else .014)*math.sin(t)+(.04 if clip=='Alert' else 0) for t in phase],2)
        track('Head',[.018*math.cos(t)-(.045 if clip=='Alert' else 0) for t in phase],2)
        if reptile:
            # Start from a curved, source-correct bind; each articulated
            # segment gently unrolls during motion with a traveling yaw wave.
            straighten=.42 if swim else .26 if walk else 0.
            for i,correction in enumerate(tail_yaw_corrections(cfg['tail']),1):
                amp=(.11 if swim else .035 if walk else .012)*(0.60+i*.09)
                track('Tail'+str(i),[straighten*correction+amp*math.sin(t-i*.70) for t in phase],1)
            if walk:
                # Same body rise shared by all four legs. Individual target
                # positions use the actual model's measured limb bind vectors.
                ref=doc['nodes'][names['Spine']]['translation']
                gain=cfg.get('walkGain',1.);raise_height=min(.040,cfg['targetLengthM']*.015)*gain
                raises=[raise_height*(.93+.07*math.cos(2*t)) for t in phase]
                track_values('Spine',[(ref[0],ref[1]+h,ref[2]) for h in raises],'translation')
                for i,label in enumerate(['ForeL','HindR','ForeR','HindL']):
                    upper=doc['nodes'][names[label+'Knee']]['translation']
                    lower=doc['nodes'][names[label+'Foot']]['translation']
                    reach=math.sqrt(sum(v*v for v in upper))+math.sqrt(sum(v*v for v in lower))
                    phase_offset=[0.,.08,.50,.58][i]
                    poses=[walk_cycle(upper,lower,j/24+phase_offset,reach*.13*gain,reach*.085*gain,raises[j]) for j in range(25)]
                    for k,suffix in enumerate(['','Knee','Foot']):
                        track_values(label+suffix,[p[k] for p in poses])
            else:
                for i,label in enumerate(['ForeL','HindR','ForeR','HindL']):
                    p=i*.50*math.pi
                    track(label,[((.045 if swim else 0)*math.sin(t+p)) for t in phase],1)
                    track(label+'Knee',[((.04 if swim else 0)*math.sin(t+p+1.0)) for t in phase],2)
                    track(label+'Foot',[0. for t in phase],2)
        else:
            if 'fan' in cfg:track('Fan',[(.065 if clip=='Display' else .012)*math.sin(t) for t in phase],2)
            for i,label in enumerate(['LegL','LegR']):
                p=i*math.pi
                track(label,[(.16 if walk else .22 if swim else 0)*math.sin(t+p) for t in phase],2)
                track(label+'Knee',[(.12 if walk else .13 if swim else 0)*max(0,math.sin(t+p)) for t in phase],2)
                track(label+'Foot',[-(.12 if walk else .10 if swim else 0)*max(0,math.sin(t+p)) for t in phase],2)
        clips.append(dict(name=clip,samplers=samplers,channels=channels))
    doc['animations']=clips;binary.extend(bytes(-len(binary)%4));doc['buffers'][0]['byteLength']=len(binary)
    header=json.dumps(doc,separators=(',',':')).encode();header+=b' '*(-len(header)%4)
    path.write_bytes(struct.pack('<4sIII4s',b'glTF',2,28+len(header)+len(binary),len(header),b'JSON')+header+struct.pack('<I4s',len(binary),b'BIN\0')+binary)
def main():
    import argparse
    p=argparse.ArgumentParser();p.add_argument('source',type=Path);p.add_argument('output',type=Path);p.add_argument('--fetch',action='store_true');args=p.parse_args()
    args.source.mkdir(parents=True,exist_ok=True);args.output.mkdir(parents=True,exist_ok=True)
    for name,cfg in CONFIG.items():
        source=args.source/(name+'.glb');source_read(cfg,source,args.fetch)
        output=args.output/(name+'.glb')
        pack(source,cfg['sha256'],1.,name,output,maker(cfg))
        bake(output,cfg)
        print(name,hashlib.sha256(output.read_bytes()).hexdigest(),len(output.read_bytes()))
if __name__=='__main__':main()
