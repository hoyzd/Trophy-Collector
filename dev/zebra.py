"""Pack hendrikReyneke's CC BY zebra. Run from repo root with the source GLB.
Uses Python's standard library and ImageMagick. See src/assets/README.md."""
from pathlib import Path
import hashlib, json, struct, subprocess, sys

data = Path(sys.argv[1]).read_bytes()
if hashlib.sha256(data).hexdigest() != 'db24c881e5f1f81d0cf4354c1bfbe6d0f2b04620e4f4e76d3efe28fcfb34a138':
    raise ValueError('Unexpected GLB revision')
end = 20 + struct.unpack_from('<I', data, 12)[0]
src = json.loads(data[20:end])
binary = bytearray()
views, accessors, nodes, joints, anchors = [], [], [], [], {}

def view(index):
    v = src['bufferViews'][index]
    start = end + 8 + v.get('byteOffset', 0)
    return data[start:start+v['byteLength']]

def read(index, fmt):
    a = src['accessors'][index]
    return list(struct.iter_unpack('<'+fmt,view(a['bufferView'])[a.get('byteOffset',0):][:a['count']*struct.calcsize('<'+fmt)]))

def store(raw):
    binary.extend(bytes(-len(binary)%4))
    views.append(dict(buffer=0, byteOffset=len(binary), byteLength=len(raw)))
    binary.extend(raw)
    return len(views)-1

def put(rows, kind='f', bounds=False):
    size = len(rows[0])
    buf = store(b''.join(struct.pack('<'+str(size)+kind,*r) for r in rows))
    a = dict(bufferView=buf,componentType={'B':5121,'H':5123,'f':5126}[kind],
             type={1:'SCALAR',2:'VEC2',3:'VEC3',4:'VEC4',16:'MAT4'}[size],count=len(rows))
    if bounds:
        a.update(min=list(map(min,zip(*rows))),max=list(map(max,zip(*rows))))
    accessors.append(a)
    return len(accessors)-1

def joint(name, xyz, parent='Spine'):
    if parent:
        nodes[joints.index(parent)].setdefault('children',[]).append(len(nodes))
    origin = anchors[parent] if parent else (0,0,0)
    anchors[name] = [v/135 for v in xyz]
    nodes.append(dict(name=name,translation=[v-p for v,p in zip(anchors[name],origin)]))
    joints.append(name)

joint('Spine',(0,100,0),None)
joint('Neck',(40,96,0))
joint('Head',(99,139,0),'Neck')
joint('Tail',(-75,122,0))
joint('Brush',(-98,95,0),'Tail')
for side,sign in [('L',1),('R',-1)]:
    joint('Ear'+side,(94,151,sign*6),'Head')
    for name,points in [('Fore',[(52,87),(55,42),(59,10)]),('Hind',[(-43,94),(-61,45),(-58,11)])]:
        parent='Spine'
        for (x,y),suffix in zip(points,['','Knee','Foot']):
            bone=name+side+suffix
            joint(bone,(x,y,sign*16),parent)
            parent=bone

def smooth(x,a,b):
    u=max(0,min(1,(x-a)/(b-a)))
    return u*u*(3-2*u)

def skin(x,y,z):
    # Work in source centimetres. Keep a narrow overlapping influence band
    # at each joint. The brush passes behind the hocks in side projection.
    side='L' if z>0 else 'R'
    w={'Spine':1}
    def blend(j,f):
        if f:
            for key in w: w[key]*=1-f
            w[j]=f
    if x < -71 and y>65:
        blend('Tail',smooth(-x,74,86))
        blend('Brush',smooth(-x,91,105))
    elif y<99 and abs(x)>17:
        leg=('Fore' if x>0 else 'Hind')+side
        blend(leg,(1-smooth(y,59,96))*smooth(abs(x),20,40)*smooth(abs(z),2,9))
        blend(leg+'Knee',1-smooth(y,34,55))
        blend(leg+'Foot',1-smooth(y,6,17))
    elif x>32:
        blend('Neck',smooth(x+.45*(y-115),44,86))
        blend('Head',smooth(x+.32*(140-y),88,102))
        blend('Ear'+side,smooth(y,151,159)*(1-smooth(x,97,105)))
    influences=[(joints.index(k),v) for k,v in w.items() if v>0]
    assert len(influences)<=4
    return zip(*(influences+[(0,0)]*(4-len(influences))))

points=[(y,1.262-z,-x) for x,y,z in read(0,'fff')]
indices,weights=zip(*(skin(*p) for p in points))
attrs=dict(POSITION=put([[v/135 for v in p] for p in points],bounds=True),
           NORMAL=put([(y,-z,-x) for x,y,z in read(1,'fff')]),
           TEXCOORD_0=put(read(3,'ff')),JOINTS_0=put(indices,'B'),WEIGHTS_0=put(weights))
mesh=dict(name='Plains zebra',primitives=[dict(attributes=attrs,indices=put(read(5,'I'),'H'),material=0)])
inv=put([(1,0,0,0,0,1,0,0,0,0,1,0,-x,-y,-z,1) for x,y,z in anchors.values()])
skin_data=dict(inverseBindMatrices=inv,joints=list(range(len(joints))),skeleton=0)
nodes.append(dict(name='Coat',mesh=0,skin=0))
images=[]
for im,width in zip(src['images'],[1024,512]):
    raw=subprocess.check_output(['convert','png:-','-resize',str(width),'-sampling-factor','4:4:4','-quality','90','jpeg:-'],input=view(im['bufferView']))
    images.append(dict(bufferView=store(raw),mimeType='image/jpeg'))
mat=src['materials'][0]
mat['pbrMetallicRoughness'].update(metallicFactor=0,roughnessFactor=.89)
mat['normalTexture']['scale']=.64
src['asset']['extras']['changes']='Trophy Collector: normalized axes and size, rigged and weighted, simplified UVs and indices, compressed maps and adjusted material'
binary.extend(bytes(-len(binary)%4))
doc=dict(asset=src['asset'],scene=0,scenes=[dict(nodes=[0,len(joints)])],nodes=nodes,skins=[skin_data],meshes=[mesh],
         images=images,textures=[dict(source=i) for i in range(2)],materials=[mat],
         accessors=accessors,bufferViews=views,buffers=[dict(byteLength=len(binary))])
header=json.dumps(doc,separators=(',',':')).encode()
header+=b' '*(-len(header)%4)
output=struct.pack('<4sIII4s',b'glTF',2,28+len(header)+len(binary),len(header),b'JSON')+header+struct.pack('<I4s',len(binary),b'BIN\0')+binary
Path('src/assets/zebra.glb').write_bytes(output)
print(len(output),'bytes',len(joints),'joints')
