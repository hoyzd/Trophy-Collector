"""Review-only donor horn separation with two closed scalp sockets.
Never assign a body revision or ship until actual reconstructed cap,
individual horn seating and morphology are approved visually.
"""
from collections import Counter, defaultdict
from pathlib import Path
import hashlib,json,struct,sys
import numpy as np

def read_glb(path):
    data=path.read_bytes(); n=struct.unpack_from('<I',data,12)[0]
    doc=json.loads(data[20:20+n]);binary=bytearray(data[28+n:])
    def read(i):
        a=doc['accessors'][i];v=doc['bufferViews'][a['bufferView']]
        dim={'VEC2':2,'VEC3':3,'VEC4':4,'SCALAR':1}[a['type']]
        dt=np.dtype({5121:'u1',5123:'<u2',5125:'<u4',5126:'<f4'}[a['componentType']])
        return np.ndarray((a['count'],dim),dtype=dt,buffer=binary,offset=v.get('byteOffset',0)+a.get('byteOffset',0),
            strides=(v.get('byteStride',dim*dt.itemsize),dt.itemsize)).copy()
    return doc,binary,read
def edge_counts(faces):
    return Counter(tuple(sorted((a,b))) for a,b,c in faces for a,b in ((a,b),(b,c),(c,a)))
def loops(faces):
    counts=edge_counts(faces); directed={}
    for a,b,c in faces:
        for i,j in ((a,b),(b,c),(c,a)):
            if counts[tuple(sorted((i,j)))]==1:
                assert j not in directed
                directed[j]=i  # reverse body winding for the new scalp surface
    output=[]
    while directed:
        start=next(iter(directed));loop=[start];v=directed.pop(start)
        while v!=start:
            loop.append(v);v=directed.pop(v)
        output.append(loop)
    return output
def triangulate(loop,p):
    # Ear clipping on the nearly horizontal roots; preserve oriented winding.
    xy=p[:,[0,2]]
    def cross(a,b,c):
        u,v=xy[b]-xy[a],xy[c]-xy[a];return u[0]*v[1]-u[1]*v[0]
    area=sum(xy[a,0]*xy[b,1]-xy[b,0]*xy[a,1] for a,b in zip(loop,loop[1:]+loop[:1]))
    sign=1 if area>0 else -1
    work=loop[:];result=[]
    while len(work)>3:
        for i,b in enumerate(work):
            a,c=work[i-1],work[(i+1)%len(work)]
            if sign*cross(a,b,c)<=1e-12:continue
            inside=lambda q:min(sign*cross(a,b,q),sign*cross(b,c,q),sign*cross(c,a,q))>=-1e-12
            if any(inside(q) for q in work if q not in (a,b,c)):continue
            result.append((a,b,c));work.pop(i);break
        else:raise ValueError("Irregular or degenerate scalp ring")
    return result+[tuple(work)]
def build(source,dest):
    doc,buf,read=read_glb(source)
    extra=doc['asset']['extras']
    assert extra['sourceSha256']=='6975ac68105d95f26ae4307aa9b90a532104c875450bb15018d6bb95156e7462'
    mesh=doc['meshes'][0]['primitives'][0];p=read(mesh['attributes']['POSITION']);f=read(mesh['indices']).reshape(-1,3).astype(int)
    # Exact donor p is metres after shared rig normalization. Skull below
    # the 1.005m plane remains intact; horns are within the narrow lateral band.
    mask=(p[:,1]>1.005)&(abs(p[:,2])<.1)
    keep=f[~np.any(mask[f],axis=1)]
    pos,inv=np.unique(np.round(p,5),axis=0,return_inverse=True)
    rings=loops(inv[keep])
    assert len(rings)==2 and all(15<=len(r)<=20 for r in rings)
    assert all(abs(pos[r,2].mean())>.02 and np.ptp(pos[r,1])<.03 for r in rings)
    representative={}
    for i in keep.flatten():representative.setdefault(inv[i],i)
    caps=[t for ring in rings for t in triangulate(ring,pos)]
    new=np.array([tuple(representative[i] for i in t) for t in caps])
    full=np.concatenate((keep,new),axis=0)
    assert all(n==2 for n in edge_counts(inv[full]).values()),'Scalp seam is not closed'
    assert len(f)-len(keep)==557 and len(full)>len(f)*.96
    # Compact away unused donor-horn vertices as well as their faces.
    # Preserve the source UV, normals and weights of every retained vertex.
    used,remap=np.unique(full,return_inverse=True);full=remap.reshape(-1,3)
    def replace(index,values,target):
        a=doc['accessors'][index];buf.extend(bytes(-len(buf)%4));off=len(buf)
        values=np.ascontiguousarray(values);data=values.tobytes();buf.extend(data)
        a['bufferView']=len(doc['bufferViews']);a.pop('byteOffset',None);a['count']=len(values)
        if 'min'in a:a['min']=values.min(axis=0).tolist()
        if 'max'in a:a['max']=values.max(axis=0).tolist()
        doc['bufferViews'].append({'buffer':0,'byteOffset':off,'byteLength':len(data),'target':target})
    for index in mesh['attributes'].values():replace(index,read(index)[used],34962)
    index=mesh['indices'];dtype=np.dtype({5123:'<u2',5125:'<u4'}[doc['accessors'][index]['componentType']])
    replace(index,full.reshape(-1,1).astype(dtype),34963)
    doc['buffers'][0]['byteLength']=len(buf);buf.extend(bytes(-len(buf)%4))
    extra['review']='HORNLESS SCALP CAP / NOT FOR LIVE GAME';extra['reviewOnly']=True
    roots=sorted([np.mean(pos[r],axis=0).tolist() for r in rings],key=lambda r:r[2])
    extra['reviewRootsMeters']=roots
    nodes=doc['nodes'];parents={child:i for i,n in enumerate(nodes) for child in n.get('children',[])}
    i=next(i for i,n in enumerate(nodes) if n.get('name')=='Head');head=np.zeros(3)
    while True:
        head+=nodes[i].get('translation',[0,0,0])
        if i not in parents:break
        i=parents[i]
    head_cm=[((np.array(r)-head)*100).tolist() for r in roots]
    extra['reviewRootsHeadCm']=head_cm
    h=json.dumps(doc,separators=(',',':')).encode();h+=b' '*(-len(h)%4)
    result=struct.pack('<4sIII4s',b'glTF',2,28+len(h)+len(buf),len(h),b'JSON')+h+struct.pack('<I4s',len(buf),b'BIN\0')+buf
    dest.write_bytes(result)
    return {'source':str(source.name),'sha256':hashlib.sha256(result).hexdigest(),'removedDonorFaces':len(f)-len(keep),'socketTriangles':len(new),
      'closedWeldedEdges':True,'reviewRootsMeters':roots,'reviewRootsHeadCm':head_cm,'visualAcceptance':False}
if __name__=='__main__':
    root=Path(sys.argv[1] if len(sys.argv)>1 else 'candidate-output')
    folder=root/'trophy-reconstruction';folder.mkdir(exist_ok=True)
    report=build(root/'animated-candidates'/'mountain-goat.glb',folder/'mountain-goat-hornless.glb')
    (folder/'mountain-goat-hornless.json').write_text(json.dumps(report,indent=2));print(report)
