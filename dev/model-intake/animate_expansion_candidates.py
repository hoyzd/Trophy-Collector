"""Bake review-only motion clips into each distinct skeletal candidate.

These are initial locomotion tests, not a substitute for reviewing foot
placement, deformation, silhouette or live-game anatomy.
"""
import json,math,struct,sys
from pathlib import Path
from expansion_gait import leg_cycle
root=Path(sys.argv[1] if len(sys.argv)>1 else 'candidate-output')/'rigged-candidates'
profiles=json.loads((Path(__file__).parent/'expansion-rig-landmarks.json').read_text())
out=root.parent/'animated-candidates'
out.mkdir(exist_ok=True)
# duration, walk amplitude, run amplitude, knee bend, stride phase
motion={
 'hoofed':(1.15,.30,.62,.46,[0,.50,.75,.25]),
 'feline':(1.34,.37,.75,.55,[0,.50,.65,.15]),
 'bear':(1.58,.24,.49,.38,[0,.50,.18,.68]),
 'canid':(1.03,.33,.68,.48,[0,.50,.70,.20]),
 'suine':(1.10,.27,.55,.39,[0,.50,.75,.25]),
 'hare':(.82,.28,.62,.55,[0,0,.52,.52]),
 'upright':(1.8,0,0,0,[0,0,0,0])
}
def glb(file):
    data=file.read_bytes()
    magic,version,total=struct.unpack_from('<4sII',data)
    assert magic==b'glTF' and version==2 and total==len(data)
    n=struct.unpack_from('<I',data,12)[0]
    doc=json.loads(data[20:20+n])
    binary=bytearray(data[28+n:])
    return doc,binary
def quat(angle,axis):
    s=math.sin(angle/2);c=math.cos(angle/2)
    return tuple(s if i==axis else 0. for i in range(3))+(c,)
def bake(file,cfg):
    doc,binary=glb(file)
    nodes={n['name']:i for i,n in enumerate(doc['nodes']) if 'name' in n}
    def put(values,kind):
        binary.extend(bytes(-len(binary)%4))
        offset=len(binary)
        flat=[v for row in values for v in row]
        binary.extend(struct.pack('<'+'f'*len(flat),*flat))
        view=len(doc['bufferViews']);doc['bufferViews'].append({'buffer':0,'byteOffset':offset,'byteLength':len(flat)*4})
        a={'bufferView':view,'componentType':5126,'count':len(values),'type':kind}
        if kind=='SCALAR':a.update(min=[values[0][0]],max=[values[-1][0]])
        index=len(doc['accessors']);doc['accessors'].append(a)
        return index
    duration,walk,run,bend,phases=motion[cfg['style']]
    names=['Idle','Alert'] if cfg['style']=='upright' else ['Idle','Walk','Run','Alert']
    if cfg['style']=='hare':names=['Idle','Hop','Alert']
    clips=[]
    for name in names:
        moving=name in ('Walk','Run','Hop')
        speed=run if name in ('Run','Hop') else walk
        seconds=duration if name=='Walk' else duration*.58 if name in ('Run','Hop') else 2.4
        times=[(seconds*i/24,) for i in range(25)]
        input=put(times,'SCALAR')
        samplers=[];channels=[]
        def track(bone,angles,axis=2):
            if bone not in nodes:return
            output=put([quat(angle,axis) for angle in angles],'VEC4')
            i=len(samplers);samplers.append({'input':input,'output':output,'interpolation':'LINEAR'})
            channels.append({'sampler':i,'target':{'node':nodes[bone],'path':'rotation'}})
        t=[2*math.pi*i/24 for i in range(25)]
        head_gain=cfg.get('headGain',1.)
        track('Neck',[head_gain*((.06 if moving else .025)*math.sin(x)+(0.12 if name=='Alert' else 0)) for x in t])
        track('Head',[head_gain*(.035*math.cos(x)-(.08 if name=='Alert' else 0)) for x in t])
        for side,sgn in [('L',1),('R',-1)]:
            track('Ear'+side,[cfg.get('earGain',1.)*sgn*(.08*math.sin(x+sgn)+(.11 if name=='Alert' else 0)) for x in t],1)
        for i,limb in enumerate(['HindL','HindR','ForeL','ForeR']):
            if not moving:continue
            wave=[x+phases[i]*2*math.pi for x in t]
            direction=-1 if limb.startswith('Hind') else 1
            gain=cfg.get('gaitScale',1.)*(cfg.get('runGain',1.) if name=='Run' else 1.)
            if cfg['style']=='hare':
                # A conservative preliminary hop, not a released gait.
                track(limb,[gain*speed*math.sin(x) for x in wave])
                track(limb+'Knee',[gain*direction*bend*1.35*max(0,math.cos(x)) for x in wave])
                track(limb+'Foot',[-gain*direction*bend*.35*max(0,math.cos(x)) for x in wave])
                continue
            upper=doc['nodes'][nodes[limb+'Knee']]['translation'][:2]
            lower=doc['nodes'][nodes[limb+'Foot']]['translation'][:2]
            leg_length=math.hypot(*upper)+math.hypot(*lower)
            # Shorter plantigrade and suine strides avoid exaggerated high stepping.
            stride=leg_length*({'bear':.28,'suine':.30}.get(cfg['style'],.38) if name=='Walk' else {'bear':.46,'suine':.48}.get(cfg['style'],.60))
            stride*=gain
            lift=leg_length*(.09 if name=='Walk' else .19)*gain
            duty=.70 if cfg['style']=='bear' and name=='Walk' else .64 if name=='Walk' else .45
            # Prefer the source limb's anatomical bend direction when it
            # has a clear bend; avoid flipping a resting joint through itself.
            cross=upper[0]*lower[1]-upper[1]*lower[0]
            if abs(cross)>1e-5:direction=1 if cross>0 else -1
            poses=[leg_cycle(upper,lower,j/24+phases[i],stride,lift,duty,direction) for j in range(25)]
            # Ensure exactly identical loop endpoints, even with fractional phases.
            poses[-1]=poses[0]
            track(limb,[p[0] for p in poses])
            track(limb+'Knee',[p[1] for p in poses])
            track(limb+'Foot',[p[2] for p in poses])
        for i,bone in enumerate(['Tail','TailMid','Brush']):
            track(bone,[(.13 if moving else .06)*math.sin(x-i*.7) for x in t],1)
        clips.append({'name':name,'samplers':samplers,'channels':channels})
    doc['animations']=clips
    doc['buffers'][0]['byteLength']=len(binary)
    binary.extend(bytes(-len(binary)%4))
    header=json.dumps(doc,separators=(',',':')).encode()
    header+=b' '*(-len(header)%4)
    data=struct.pack('<4sIII4s',b'glTF',2,28+len(header)+len(binary),len(header),b'JSON')+header+struct.pack('<I4s',len(binary),b'BIN\0')+binary
    (out/file.name).write_bytes(data)
    return {'species':file.stem,'status':'animated-candidate-unreviewed','clips':names,'bones':len(doc['skins'][0]['joints']),'bytes':len(data),'blockers':cfg['blockers']}
results=[]
for name,cfg in profiles.items():
    try:result=bake(root/(name+'.glb'),cfg)
    except Exception as e:result={'species':name,'status':'blocked','error':str(e)}
    print(json.dumps(result),flush=True);results.append(result)
(out/'motion-report.json').write_text(json.dumps(results,indent=2))
if any(x['status']=='blocked' for x in results):sys.exit(1)
