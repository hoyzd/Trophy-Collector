"""Analyze welded donor head meshes before proposing horn or tusk separation.

These four textured donor models have a continuous surface. Never remove
triangles or claim an independently customizable trophy from this audit.
The report identifies head-local geometry, the actual connected-component
count and the anatomical reconstruction prerequisite for each donor.
"""
import hashlib,json,struct,sys
from pathlib import Path
import numpy as np
root=Path(sys.argv[1] if len(sys.argv)>1 else 'candidate-output')/'rigged-candidates'
out=root.parent/'trophy-reconstruction';out.mkdir(exist_ok=True)
names={'bighorn-sheep':'paired curled horns','dall-sheep':'paired curled horns','mountain-goat':'paired horns','wild-boar':'paired canine tusks'}
def read_glb(path):
    data=path.read_bytes();n=struct.unpack_from('<I',data,12)[0]
    doc=json.loads(data[20:20+n]);binary=data[28+n:]
    def read(i):
        a=doc['accessors'][i];v=doc['bufferViews'][a['bufferView']]
        dims={'VEC3':3,'SCALAR':1}[a['type']]
        dtype=np.dtype({5123:'<u2',5125:'<u4',5126:'<f4'}[a['componentType']])
        return np.ndarray((a['count'],dims),dtype=dtype,buffer=binary,offset=v.get('byteOffset',0)+a.get('byteOffset',0),
            strides=(v.get('byteStride',dims*dtype.itemsize),dtype.itemsize)).copy()
    mesh=doc['meshes'][0]['primitives'][0]
    p=read(mesh['attributes']['POSITION'])
    f=read(mesh['indices']).reshape(-1,3)
    return data,doc,p,f
def weld_components(p,f):
    unique,inv=np.unique(np.round(p,5),axis=0,return_inverse=True)
    parent=list(range(len(unique)))
    def find(i):
        while parent[i]!=i:
            parent[i]=parent[parent[i]];i=parent[i]
        return i
    def join(i,j):
        a,b=find(i),find(j)
        if a!=b:parent[b]=a
    for a,b,c in inv[f]:
        join(a,b);join(b,c)
    labels=[find(i) for i in range(len(unique))]
    return len(set(labels)),len(unique)
def head_origin(doc):
    nodes=doc['nodes'];parents={child:i for i,node in enumerate(nodes) for child in node.get('children',[])}
    i=next(i for i,n in enumerate(nodes) if n.get('name')=='Head')
    xyz=np.zeros(3)
    while True:
        xyz+=nodes[i].get('translation',[0,0,0])
        if i not in parents:return xyz
        i=parents[i]
rows=[]
for name,feature in names.items():
    data,doc,p,f=read_glb(root/(name+'.glb'))
    count,verts=weld_components(p,f);origin=head_origin(doc)
    report={'species':name,'feature':feature,'rigSha256':hashlib.sha256(data).hexdigest(),
        'weldedComponents':count,'weldedVertices':verts,'headOriginM':origin.tolist(),
        'independentTrophyReady':False,'attachmentRootsReviewed':False,
        'requiresReconstruction':count==1,'status':'blocked-pending-sculpted-scalp-or-jaw-and-reviewed-roots'}
    rows.append(report);print(json.dumps(report),flush=True)
(out/'audit.json').write_text(json.dumps(rows,indent=2))
