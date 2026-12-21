"""Offline GLB packing for single-mesh quadrupeds. No runtime dependency."""
from pathlib import Path
import hashlib, json, struct, subprocess

def smooth(x,a,b):
    u=max(0,min(1,(x-a)/(b-a)))
    return u*u*(3-2*u)


def pack(source, digest, unit, name, path, build, atlas=None):
    data=Path(source).read_bytes()
    if hashlib.sha256(data).hexdigest()!=digest:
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
        anchors[name] = [v/unit for v in xyz]
        nodes.append(dict(name=name,translation=[v-p for v,p in zip(anchors[name],origin)]))
        joints.append(name)

    points,normals,uv,tri,skin,widths,mat=build(src,read,joint)
    def influences_for(w):
        influences=[(joints.index(k),v) for k,v in w.items() if v>0]
        assert len(influences)<=4
        return zip(*(influences+[(0,0)]*(4-len(influences))))

    indices,weights=zip(*(influences_for(skin(*p)) for p in points))
    attrs=dict(POSITION=put([[v/unit for v in p] for p in points],bounds=True),
               NORMAL=put(normals),
               TEXCOORD_0=put(uv),JOINTS_0=put(indices,'B'),WEIGHTS_0=put(weights))
    mesh=dict(name=name,primitives=[dict(attributes=attrs,indices=put(tri,'H'),material=0)])
    inv=put([(1,0,0,0,0,1,0,0,0,0,1,0,-x,-y,-z,1) for x,y,z in anchors.values()])
    skin_data=dict(inverseBindMatrices=inv,joints=list(range(len(joints))),skeleton=0)
    nodes.append(dict(name='Coat',mesh=0,skin=0))
    images=[]
    if atlas:
        raw=atlas([view(im['bufferView']) for im in src['images']])
        images.append(dict(bufferView=store(raw),mimeType='image/jpeg'))
    for im,width in zip(src['images'],widths):
        raw=subprocess.check_output(['convert','-','-resize',str(width),'-sampling-factor','4:4:4','-quality','90','jpeg:-'],input=view(im['bufferView']))
        images.append(dict(bufferView=store(raw),mimeType='image/jpeg'))
    src['asset'].setdefault('extras',{})['changes']='Trophy Collector: normalized axes and size, rigged and weighted, simplified UVs and indices, compressed maps and adjusted material'
    binary.extend(bytes(-len(binary)%4))
    doc=dict(asset=src['asset'],scene=0,scenes=[dict(nodes=[0,len(joints)])],nodes=nodes,skins=[skin_data],meshes=[mesh],
             images=images,textures=[dict(source=i) for i in range(len(images))],materials=[mat],
             accessors=accessors,bufferViews=views,buffers=[dict(byteLength=len(binary))])
    header=json.dumps(doc,separators=(',',':')).encode()
    header+=b' '*(-len(header)%4)
    output=struct.pack('<4sIII4s',b'glTF',2,28+len(header)+len(binary),len(header),b'JSON')+header+struct.pack('<I4s',len(binary),b'BIN\0')+binary
    Path(path).write_bytes(output)
    print(len(output),'bytes',len(joints),'joints')
