"""Review-only donor crown separation with closed scalp/jaw sockets.
Never assign a body revision or ship until actual reconstructed cap,
individual horn seating and morphology are approved visually.
"""
from collections import Counter, defaultdict
from pathlib import Path
import hashlib,io,json,struct,sys
from PIL import Image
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
def triangulate(loop,p,axes=(0,2),forbidden=()):
    # Ear clipping on the nearly horizontal roots; preserve oriented winding.
    if axes is None:
        xyz=p[loop];_,_,frame=np.linalg.svd(xyz-xyz.mean(axis=0),full_matrices=False)
        xy=p@frame[:2].T
    else:xy=p[:,list(axes)]
    def cross(a,b,c):
        u,v=xy[b]-xy[a],xy[c]-xy[a];return u[0]*v[1]-u[1]*v[0]
    area=sum(xy[a,0]*xy[b,1]-xy[b,0]*xy[a,1] for a,b in zip(loop,loop[1:]+loop[:1]))
    sign=1 if area>0 else -1
    work=loop[:];result=[]
    while len(work)>3:
        for i,b in enumerate(work):
            a,c=work[i-1],work[(i+1)%len(work)]
            if sign*cross(a,b,c)<=1e-12 or tuple(sorted((a,c))) in forbidden:continue
            inside=lambda q:min(sign*cross(a,b,q),sign*cross(b,c,q),sign*cross(c,a,q))>=-1e-12
            if any(inside(q) for q in work if q not in (a,b,c)):continue
            result.append((a,b,c));work.pop(i);break
        else:raise ValueError("Irregular or degenerate scalp ring")
    return result+[tuple(work)]
def dall_horn_mask(doc,buf,read,mesh,p,f):
    # Cream coat and tan horns are distinct in this exact donor; weld the
    # source UV seams, then classify on actual sampled texture colors.
    u,inv=np.unique(np.round(p,5),axis=0,return_inverse=True)
    uv=read(mesh['attributes']['TEXCOORD_0'])
    tex=doc['materials'][mesh.get('material',0)]['pbrMetallicRoughness']['baseColorTexture']['index']
    v=doc['bufferViews'][doc['images'][doc['textures'][tex]['source']]['bufferView']]
    start=v.get('byteOffset',0);img=np.asarray(Image.open(io.BytesIO(buf[start:start+v['byteLength']])).convert('RGB')).astype(float)
    colors=img[np.clip((uv[:,1]*img.shape[0]).astype(int),0,img.shape[0]-1),np.clip((uv[:,0]*img.shape[1]).astype(int),0,img.shape[1]-1)]
    mean=np.zeros((len(u),3));np.add.at(mean,inv,colors);mean/=np.bincount(inv)[:,None]
    R,G,B=mean.T; mask=(R-B>50)&(R>G+5)&(u[:,0]>.12)&(u[:,1]>.68)&(abs(u[:,2])>.012)&(R>90)
    adj=[set() for _ in u]
    for a,b,c in inv[f]:
        adj[a].update((b,c));adj[b].update((a,c));adj[c].update((a,b))
    def components(chosen):
        unseen=set(np.flatnonzero(chosen));groups=[]
        while unseen:
            root=unseen.pop();group=[root];q=[root]
            while q:
                for j in adj[q.pop()]&unseen:unseen.remove(j);q.append(j);group.append(j)
            groups.append(group)
        return sorted(groups,key=len,reverse=True)
    groups=components(mask)
    assert len(groups)>=2 and all(900<len(g)<1100 for g in groups[:2])
    assert np.sign(u[groups[0],2].mean())!=np.sign(u[groups[1],2].mean())
    for g in groups[2:]:
        assert len(g)<10;mask[g]=False
    body=components(~mask)
    assert len(body[0])>7000
    for g in body[1:]:
        assert len(g)<10;mask[g]=True
    return mask[inv]
def chamois_horn_mask(doc,buf,read,mesh,p,f):
    # Exact Mint Chamois: dark keratin is isolated from dark ears/eyes
    # by source welded connectivity and the measured two scalp components.
    u,inv=np.unique(np.round(p,5),axis=0,return_inverse=True)
    uv=read(mesh['attributes']['TEXCOORD_0'])
    tex=doc['materials'][mesh.get('material',0)]['pbrMetallicRoughness']['baseColorTexture']['index']
    v=doc['bufferViews'][doc['images'][doc['textures'][tex]['source']]['bufferView']]
    start=v.get('byteOffset',0);img=np.asarray(Image.open(io.BytesIO(buf[start:start+v['byteLength']])).convert('RGB')).astype(float)
    colors=img[np.clip((uv[:,1]*img.shape[0]).astype(int),0,img.shape[0]-1),np.clip((uv[:,0]*img.shape[1]).astype(int),0,img.shape[1]-1)]
    mean=np.zeros((len(u),3));np.add.at(mean,inv,colors);mean/=np.bincount(inv)[:,None]
    R,G,B=mean.T;mask=(u[:,1]>.88)&(u[:,0]>.15)&(R<110)&(G<110)&(B<110)
    adj=[set() for _ in u]
    for a,b,c in inv[f]:adj[a].update((b,c));adj[b].update((a,c));adj[c].update((a,b))
    unseen=set(np.flatnonzero(mask));groups=[]
    while unseen:
        i=unseen.pop();group=[i];q=[i]
        while q:
            for j in adj[q.pop()]&unseen:unseen.remove(j);q.append(j);group.append(j)
        groups.append(group)
    groups.sort(key=len,reverse=True)
    assert list(map(len,groups[:2]))==[211,191]
    assert np.sign(u[groups[0],2].mean())!=np.sign(u[groups[1],2].mean())
    selected=np.zeros(len(u),bool)
    for group in groups[:2]:selected[group]=True
    return selected[inv]
def socket_surface_attributes(doc,buf,read,mesh,p,body,cap,cap_faces,roots,species):
    # Each cap receives its own UV seam and smooth cap normal. Reuse only
    # source fur from the immediate surrounding skull/jaw, never the horn UV.
    a=mesh['attributes'];uv=read(a['TEXCOORD_0'])
    tex=doc['materials'][mesh.get('material',0)]['pbrMetallicRoughness']['baseColorTexture']['index']
    v=doc['bufferViews'][doc['images'][doc['textures'][tex]['source']]['bufferView']]
    start=v.get('byteOffset',0);img=np.asarray(Image.open(io.BytesIO(buf[start:start+v['byteLength']])).convert('RGB')).astype(float)
    color=img[np.clip((uv[:,1]*img.shape[0]).astype(int),0,img.shape[0]-1),np.clip((uv[:,0]*img.shape[1]).astype(int),0,img.shape[1]-1)]
    R,G,B=color.T
    if species=="mountain-goat":fur=(G>140)&(B>120)&(R-B<60);radius=.048
    elif species=="dall-sheep":fur=(G>145)&(B>135)&(R-B<30);radius=.092
    elif species=="markhor":fur=(R>100)&(R>G+8)&(G>60);radius=.105
    elif species=="argali":fur=(R>105)&(R<190)&(R>G+8)&(G>65);radius=.105
    elif species=="chamois":fur=(R>125)&(R>G+9)&(G>75);radius=.065
    elif species=="wild-boar":fur=(G<125)&(R<160);radius=.073
    else:fur=(G<128)&(R<173)&(R>55);radius=.10
    surfaces={k:np.concatenate((read(i)[body],read(i)[cap]),axis=0) for k,i in a.items()}
    coords=surfaces['POSITION'];new_uv=surfaces['TEXCOORD_0']
    changed=0
    for root in roots:
        root=np.array(root);distance=np.linalg.norm(p-root,axis=1)
        # Use original retained skin of this same cheek or temple. Require
        # several good nearby donors, excluding any disconnected cap seam.
        eligible=body[fur[body]&(distance[body]<radius*1.85)&(np.sign(p[body,2])==np.sign(root[2]))]
        assert len(eligible)>=12,("No nearby authentic source fur",species,len(eligible))
        cap_patch=np.flatnonzero(np.sign(p[cap,2])==np.sign(root[2]))+len(body)
        # Choose a coherent source-fur atlas patch for the whole cap.
        # Independent nearest UVs could span unrelated atlas islands and
        # create striped wedges. A uniform local patch with tiny world-
        # derived UV variation avoids crossing those invisible seams.
        def quality(i):
            x=int(np.clip(uv[i,0]*img.shape[1],4,img.shape[1]-5))
            y=int(np.clip(uv[i,1]*img.shape[0],4,img.shape[0]-5))
            q=img[y-4:y+5,x-4:x+5];contrast=float(q.std(axis=(0,1)).mean())
            return contrast+float(np.linalg.norm(p[i]-root))*90
        donor=min(eligible,key=quality)
        basis=coords[cap_patch]-root
        _,_,axes=np.linalg.svd(basis,full_matrices=False)
        projected=basis@axes[:2].T
        projected/=max(np.max(abs(projected)),1e-6)
        uv_radius=np.array([2.5/img.shape[1],2.5/img.shape[0]])
        new_uv[cap_patch]=np.clip(uv[donor]+projected*uv_radius,.001,.999)
        changed+=len(cap_patch)
    # Smooth normal at the cap only; body source normals remain untouched.
    cap_norm=np.zeros((len(cap),3))
    a0,b0,c0=coords[cap_faces[:,0]],coords[cap_faces[:,1]],coords[cap_faces[:,2]]
    normals=np.cross(b0-a0,c0-a0)
    for j in range(3):np.add.at(cap_norm,cap_faces[:,j]-len(body),normals)
    norm=np.linalg.norm(cap_norm,axis=1)
    assert np.all(norm>1e-12)
    surfaces['NORMAL'][len(body):]=cap_norm/norm[:,None]
    return surfaces,changed
def build(source,dest,species="mountain-goat"):
    doc,buf,read=read_glb(source)
    extra=doc['asset']['extras']
    expected={
       'mountain-goat':'6975ac68105d95f26ae4307aa9b90a532104c875450bb15018d6bb95156e7462',
       'bighorn-sheep':'64136bbc43fcfb3ca09e1e97546e1de9ab7413721a8c95a6f1a9e5b77d98928d',
       'dall-sheep':'8ae1807833c31be98d27fdd9229dbc36a36065dbee28d68000f888517bea031f',
       'markhor':'05762b307b9de7d801a61477492b588d8aac2b2ab278aa1887703bdd36f6d5aa',
       'argali':'278c1aed1391d906fb187658ec749ea642df79bda421ee39b182410b964efa53',
       'chamois':'8b9e8563a8c8337b6c8f85329f11fecbb37843fb40620dcbb7719a07cae9b893',
       'wild-boar':'7b0a5b2a02b54ff356dad8936289fb12259dd20697e3e1ba8626032f0f5b40a1'}
    assert extra['sourceSha256']==expected[species]
    mesh=doc['meshes'][0]['primitives'][0];p=read(mesh['attributes']['POSITION']);f=read(mesh['indices']).reshape(-1,3).astype(int)
    # Exact donor p is metres after shared rig normalization.
    if species=="mountain-goat":
        # Top skull plane isolates its two upright horns.
        mask=(p[:,1]>1.005)&(abs(p[:,2])<.1)
        axes=(0,2);expected_faces=557
    elif species=="bighorn-sheep":
        # Similar fur and horn colors make texture thresholding unreliable.
        # Use actual side/top mesh inspection and two curved outer boundaries.
        mask=((abs(p[:,2])>.15)&(p[:,0]>.15)&(p[:,1]>.69))|((p[:,1]>.89)&(p[:,0]>.15)&(abs(p[:,2])>.025))
        axes=None;expected_faces=5412
    elif species=="dall-sheep":
        mask=dall_horn_mask(doc,buf,read,mesh,p,f)
        axes=None;expected_faces=4097
    elif species=="markhor":
        # The source has two malformed descending external arches.
        # Remove them at the actual upper forehead, retaining the head,
        # beard and ear surfaces below the physical cap boundary.
        mask=((abs(p[:,2])>.22)&(p[:,0]>.18)&(p[:,1]>.90))|((p[:,1]>1.20)&(p[:,0]>.25)&(abs(p[:,2])>.015))
        axes=None;expected_faces=4814
    elif species=="argali":
        t=np.clip((p[:,1]-1.08)/.12,0,1);t=t*t*(3-2*t)
        mask=(abs(p[:,2])>.18-.10*t)&(p[:,0]>.15)&(p[:,1]>.81)
        axes=None;expected_faces=3771
    elif species=="chamois":
        mask=chamois_horn_mask(doc,buf,read,mesh,p,f)
        axes=None;expected_faces=838
    else:
        # Actual rendered boar muzzle inspection: isolate paired pale
        # canines beyond the lateral jaw, retaining nose and cheeks.
        mask=(p[:,0]>.595)&(p[:,0]<.70)&(p[:,1]>.43)&(p[:,1]<.60)&(abs(p[:,2])>.08)
        axes=(0,1);expected_faces=573
    keep=f[~np.any(mask[f],axis=1)]
    pos,inv=np.unique(np.round(p,5),axis=0,return_inverse=True)
    rings=loops(inv[keep])
    assert len(rings)==2
    if species=="mountain-goat":
        assert all(15<=len(r)<=20 and abs(pos[r,2].mean())>.02 and np.ptp(pos[r,1])<.03 for r in rings)
    elif species=="bighorn-sheep":
        assert all(48<=len(r)<=57 and abs(pos[r,2].mean())>.04 and np.ptp(pos[r,1])<.13 for r in rings)
    elif species=="dall-sheep":
        assert all(35<=len(r)<=46 and abs(pos[r,2].mean())>.04 and np.ptp(pos[r,1])<.1 for r in rings)
    elif species=="markhor":
        assert all(32<=len(r)<=34 and abs(pos[r,2].mean())>.04 and np.ptp(pos[r,1])<.05 for r in rings)
    elif species=="argali":
        assert all(51<=len(r)<=52 and abs(pos[r,2].mean())>.08 and np.ptp(pos[r,1])<.20 for r in rings)
    elif species=="chamois":
        assert all(17<=len(r)<=19 and abs(pos[r,2].mean())>.03 and np.ptp(pos[r,1])<.03 for r in rings)
    else:
        assert all(20<=len(r)<=25 and abs(pos[r,2].mean())>.06 and np.ptp(pos[r,2])<.025 for r in rings)
    representative={}
    for i in keep.flatten():representative.setdefault(inv[i],i)
    forbidden={edge for edge,n in edge_counts(inv[keep]).items() if n>1}
    caps=[t for ring in rings for t in triangulate(ring,pos,axes,forbidden)]
    new=np.array([tuple(representative[i] for i in t) for t in caps])
    full=np.concatenate((keep,new),axis=0)
    assert all(n==2 for n in edge_counts(inv[full]).values()),'Scalp seam is not closed'
    assert len(f)-len(keep)==expected_faces and len(full)>len(f)*(.71 if species=="bighorn-sheep" else .77 if species=="dall-sheep" else .75 if species=="markhor" else .78 if species=="argali" else .95 if species=="chamois" else .96)
    # Compact away unused donor-horn vertices. Duplicate the actual cap
    # boundary vertices to give the reconstructed scalp its own UV seam
    # and smooth anatomical normals. The welded physical seam stays closed.
    body,body_index=np.unique(keep,return_inverse=True)
    cap,cap_index=np.unique(new,return_inverse=True)
    cap_faces=cap_index.reshape(-1,3)+len(body)
    full=np.concatenate((body_index.reshape(-1,3),cap_faces),axis=0)
    actual=np.concatenate((p[body],p[cap]))
    _,weld=np.unique(np.round(actual,5),axis=0,return_inverse=True)
    assert all(n==2 for n in edge_counts(weld[full]).values())
    roots=sorted([np.mean(pos[r],axis=0).tolist() for r in rings],key=lambda r:r[2])
    surfaces,uv_changes=socket_surface_attributes(doc,buf,read,mesh,p,body,cap,cap_faces,roots,species)
    def replace(index,values,target):
        a=doc['accessors'][index];buf.extend(bytes(-len(buf)%4));off=len(buf)
        values=np.ascontiguousarray(values);data=values.tobytes();buf.extend(data)
        a['bufferView']=len(doc['bufferViews']);a.pop('byteOffset',None);a['count']=len(values)
        if 'min'in a:a['min']=values.min(axis=0).tolist()
        if 'max'in a:a['max']=values.max(axis=0).tolist()
        doc['bufferViews'].append({'buffer':0,'byteOffset':off,'byteLength':len(data),'target':target})
    for key,index in mesh['attributes'].items():replace(index,surfaces[key],34962)
    index=mesh['indices'];dtype=np.dtype({5123:'<u2',5125:'<u4'}[doc['accessors'][index]['componentType']])
    replace(index,full.reshape(-1,1).astype(dtype),34963)
    doc['buffers'][0]['byteLength']=len(buf);buf.extend(bytes(-len(buf)%4))
    extra['review']=species.upper()+' RECONSTRUCTED TROPHY SOCKET / NOT FOR LIVE GAME';extra['reviewOnly']=True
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
      'closedWeldedEdges':True,'socketUvVerticesRemapped':uv_changes,'duplicatedCapBoundaryVertices':len(cap),'reviewRootsMeters':roots,'reviewRootsHeadCm':head_cm,'visualAcceptance':False}
if __name__=='__main__':
    root=Path(sys.argv[1] if len(sys.argv)>1 else 'candidate-output')
    folder=root/'trophy-reconstruction';folder.mkdir(exist_ok=True)
    for species,target in [('mountain-goat','mountain-goat-hornless'),('wild-boar','wild-boar-tuskless'),('dall-sheep','dall-sheep-hornless'),('bighorn-sheep','bighorn-sheep-hornless')]:
        report=build(root/'animated-candidates'/(species+'.glb'),folder/(target+'.glb'),species)
        (folder/(target+'.json')).write_text(json.dumps(report,indent=2));print(report)
