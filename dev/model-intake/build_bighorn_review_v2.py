"""Isolated Bighorn review body: source-bound localized welded skin diffusion.
Reuses the existing reconstructed horn-free donor and its authored crown roots.
Not a production registration or visual approval. Exact source and baseline remain intact.
"""
import argparse, hashlib, io, json, struct
from collections import Counter
from PIL import Image
from pathlib import Path
import numpy as np
from mountain_goat_hornless import read_glb


def digest(p): return hashlib.sha256(p.read_bytes()).hexdigest()


def write_accessor(doc, buf, index, values, target=None):
    a = doc['accessors'][index]
    buf.extend(bytes(-len(buf) % 4))
    offset = len(buf)
    data = np.ascontiguousarray(values).tobytes()
    buf.extend(data)
    a['bufferView'] = len(doc['bufferViews'])
    a.pop('byteOffset', None)
    a['count'] = len(values)
    if 'min' in a: a['min'] = values.min(axis=0).tolist()
    if 'max' in a: a['max'] = values.max(axis=0).tolist()
    view = dict(buffer=0, byteOffset=offset, byteLength=len(data))
    if target: view['target'] = target
    doc['bufferViews'].append(view)


def save(doc, buf, destination):
    # Compact unused donor buffers after replacing skin and head arrays. All
    # GLB accessor, image and animation data keep the exact remaining bytes.
    present=sorted({a['bufferView'] for a in doc['accessors'] if 'bufferView'in a}|{i['bufferView'] for i in doc['images'] if 'bufferView'in i})
    compact=bytearray();views=[];remap={}
    for old in present:
        v=dict(doc['bufferViews'][old]);offset=v.get('byteOffset',0);length=v['byteLength'];compact.extend(bytes(-len(compact)%4));v['byteOffset']=len(compact);compact.extend(buf[offset:offset+length]);remap[old]=len(views);views.append(v)
    for entry in doc['accessors']+doc['images']:
        if 'bufferView'in entry:entry['bufferView']=remap[entry['bufferView']]
    doc['bufferViews']=views;buf=compact
    buf.extend(bytes(-len(buf) % 4))
    doc['buffers'][0]['byteLength'] = len(buf)
    header = json.dumps(doc, separators=(',', ':')).encode()
    header += b' ' * (-len(header) % 4)
    destination.write_bytes(struct.pack('<4sIII4s', b'glTF', 2, 28+len(header)+len(buf), len(header), b'JSON')+header+struct.pack('<I4s',len(buf),b'BIN\0')+buf)


def skin_diffusion(p, f, i, w, nj, rounds=4, strength=.52, region_weight=None):
    # Identical physical vertices on UV seams receive identical weights.
    u, inv = np.unique(np.round(p, 5), axis=0, return_inverse=True)
    dense = np.zeros((len(u), nj), dtype=float)
    for k in range(4): np.add.at(dense, (inv, i[:, k]), w[:, k])
    dense /= np.maximum(1e-9, dense.sum(axis=1, keepdims=True))
    base = dense.copy()
    adj = [set() for _ in u]
    for a,b,c in inv[f]:
        adj[a].update((b,c)); adj[b].update((a,c)); adj[c].update((a,b))
    # Local ankle/knee and lower shoulder weight transition only; hip, head,
    # neck, crown, tail and distal planted hoof remain original.
    x,y,z = u.T
    def smooth(v,a,b):
        t=np.clip((v-a)/(b-a),0,1);return t*t*(3-2*t)
    blend=(1-smooth(x,-.37,-.28))*smooth(y,.08,.19)*(1-smooth(y,.36,.49))*smooth(np.abs(z),.015,.055) if region_weight is None else np.clip(region_weight(u,smooth),0,1)
    region=np.flatnonzero(blend>1e-5)
    for _ in range(rounds):
        nxt=dense.copy()
        for k in region:
            nearby=list(adj[k])
            if nearby:
                factor=strength*blend[k]
                nxt[k]=(1-factor)*dense[k]+factor*dense[nearby].mean(axis=0)
        dense=nxt
    # Never change untouched source vertices, not even their weight order.
    ii=i.copy(); ww=w.copy()
    indices=np.flatnonzero(blend[inv]>1e-5)
    local=dense[inv[indices]]
    order=np.argsort(-local,axis=1,kind='stable')[:,:4]
    vals=np.take_along_axis(local,order,axis=1)
    vals/=vals.sum(axis=1,keepdims=True)
    ii[indices]=order;ww[indices]=vals
    return ii,ww,{'modifiedVertices':int(len(indices)), 'weldedRegionVertices':int(len(region)), 'rounds':rounds,'strength':strength}




def sculpt_caps(doc,buf,attrs,read,p,f,indices,weights):
    """Refine only the 104 duplicated cap boundary vertices of the exact
    baseline. Long planar ear-clipped triangles become curved, locally
    subdivided surfaces; original welded scalp edge is not moved or split.
    """
    n=read(attrs['NORMAL']);uv=read(attrs['TEXCOORD_0']);old_count=len(p)
    cap_start=old_count-104;mask=np.all(f>=cap_start,axis=1);caps=f[mask];body=f[~mask]
    assert len(caps)==100 and np.all(caps>=cap_start)
    edges=Counter(tuple(sorted((a,b))) for tri in caps for a,b in zip(tri,np.roll(tri,-1)))
    boundary={k for edge,count in edges.items() if count==1 for k in edge}
    assert len(boundary)==104
    ep=list(p);en=list(n);eu=list(uv);ei=list(indices);ew=list(weights);new=[];midpoints={}
    # Source texture patch remains sourced from the exact licensed donor.
    # Select a coherent local fur sample and gently enrich physical UV span;
    # source body and other assets are untouched.
    for side in [-1,1]:
        ix=np.arange(cap_start,old_count);ix=ix[np.sign(p[ix,2])==side]
        center=np.median(uv[ix],axis=0)
        for k in ix:eu[k]=np.clip(center+(uv[k]-center)*2.3,.002,.998)
    def unit(x):return x/max(1e-12,np.linalg.norm(x))
    def point(ids,bulge):
        arr=np.array(ids);xyz=p[arr].mean(axis=0);direction=unit(n[arr].mean(axis=0))
        # The crown roots are not moved. A small convex rise away from the
        # skull creates a curved furred scalp between the exact seams.
        k=len(ep);ep.append(xyz+bulge*direction);en.append(direction);eu.append(np.array([eu[i] for i in ids]).mean(axis=0));
        # all interior cap is attached to the original head bone, not horn/ear.
        ei.append(np.array([2,0,0,0],dtype=indices.dtype));ew.append(np.array([1,0,0,0],dtype=weights.dtype));return k
    for tri in caps:
        polygon=[]
        for a,b in zip(tri,np.roll(tri,-1)):
            polygon.append(int(a));edge=tuple(sorted((int(a),int(b))))
            if edges[edge]==2:
                if edge not in midpoints:midpoints[edge]=point(edge,min(.007,.11*np.linalg.norm(p[a]-p[b])))
                polygon.append(midpoints[edge])
        lengths=[np.linalg.norm(p[a]-p[b]) for a,b in zip(tri,np.roll(tri,-1))]
        center=point(tri,min(.009,.12*max(lengths)))
        new.extend((a,b,center) for a,b in zip(polygon,polygon[1:]+polygon[:1]))
    ep=np.array(ep,dtype=np.float32);en=np.array(en,dtype=np.float32);eu=np.array(eu,dtype=np.float32);ei=np.array(ei,dtype=indices.dtype);ew=np.array(ew,dtype=weights.dtype);new=np.array(new,dtype=int)
    # Recalculate only the revised scalp normals and smoothly blend seam
    # boundary normals with directly matching original body normals.
    caps_n=np.zeros_like(ep);fn=np.cross(ep[new[:,1]]-ep[new[:,0]],ep[new[:,2]]-ep[new[:,0]])
    for k in range(3):np.add.at(caps_n,new[:,k],fn)
    caps_n/=np.maximum(np.linalg.norm(caps_n,axis=1,keepdims=True),1e-12)
    matching={tuple(q):i for i,q in enumerate(np.round(p[:cap_start],5))}
    for k in range(cap_start,len(ep)):
        if k<old_count:
            neighbor=matching[tuple(np.round(p[k],5))];en[k]=unit(.65*n[neighbor]+.35*caps_n[k])
            # Retain identical deforming weights on the physical scalp seam.
            ei[k]=indices[neighbor];ew[k]=weights[neighbor]
        else:en[k]=caps_n[k]
    f=np.concatenate((body,new))
    # Verify physical closure after weld, including new unsplit seam edges.
    _,weld=np.unique(np.round(ep,5),axis=0,return_inverse=True)
    actual=Counter(tuple(sorted((int(a),int(b)))) for tri in weld[f] for a,b in zip(tri,np.roll(tri,-1)))
    assert all(v==2 for v in actual.values())
    return ep,en,eu,f,ei,ew,dict(originalCapTriangles=len(caps),refinedCapTriangles=len(new),newVertices=len(ep)-old_count,closedWeldedScalp=True,originalBoundaryUnchanged=True)

def add_ears(doc, buf, mesh, read, attrs, p,n,uv, faces, indices, weights):
    """Reconstruct the pinnae lost along the original donor horn-cut boundary.
    Gray donor remnants determine attachment points, not arbitrary head scale.
    Each closed thin organic leaf is attached to an actual ear joint with a
    relocated pivot at the root; original body UV/geometry remains untouched.
    """
    nodes=doc['nodes']; joints=doc['skins'][0]['joints'];
    a=doc['accessors'][doc['skins'][0]['inverseBindMatrices']];v=doc['bufferViews'][a['bufferView']]
    inv=np.ndarray((a['count'],4,4),dtype='<f4',buffer=buf,offset=v.get('byteOffset',0)+a.get('byteOffset',0)).copy()
    # In glTF matrices are column-major. The existing hoofed body has zero
    # weight on these ear joints; their bind translation can be moved safely.
    assert all(np.sum(weights[indices==ear])<1e-6 for ear in (3,10))
    color=np.full((len(p),3),255,dtype=np.uint8)
    # The donor ear remnant reads as a silver ring in side view. Correct
    # that exact color locally under newly modeled ear roots without touching
    # the iris, nose, pale rump, or any unrelated parts of the skin.
    view=doc['bufferViews'][doc['images'][0]['bufferView']];offset=view.get('byteOffset',0)
    im=np.array(Image.open(io.BytesIO(buf[offset:offset+view['byteLength']])).convert('RGB'))
    rgb=im[np.clip((uv[:,1]*im.shape[0]).astype(int),0,im.shape[0]-1),np.clip((uv[:,0]*im.shape[1]).astype(int),0,im.shape[1]-1)].astype(float)
    r,g,b=rgb.T
    for side,center in [(-1,[.3226,.8526,-.1075]),(1,[.3209,.8539,.1106])]:
        dist=np.linalg.norm(p-np.array(center),axis=1)
        tint=np.clip((.052-dist)/.025,0,1)*np.clip((25-np.abs(r-b))/15,0,1)*(r>80)
        color[:,1]=np.minimum(color[:,1],np.round(255*(1-.24*tint)).astype(np.uint8))
        color[:,2]=np.minimum(color[:,2],np.round(255*(1-.38*tint)).astype(np.uint8))
    old_count=len(p);reports=[]
    for side,ear,root,tile in [(-1,10,[.3226,.8526,-.1075],[.46346,.45560]),(1,3,[.3209,.8539,.1106],[.41782,.91489])]:
        root=np.array(root,float); joint_node=joints[ear];head=np.array([.3969,.7862,0.])
        # Compute exact head world translation from original inverse bind.
        head=-inv[2,3,:3].astype(float)
        nodes[joint_node]['translation']=(root-head).tolist()
        inv[ear,3,:3]=-root
        d=np.array([-.73,.19,.66*side]);d/=np.linalg.norm(d)
        up=np.array([0.,1.,0.]);up-=d*np.dot(d,up);up/=np.linalg.norm(up)
        lateral=np.cross(d,up);lateral/=np.linalg.norm(lateral)
        # Narrow leaf, gently swept back, with a concave inner surface.
        length=.102;segments=12;rings=10
        ep=[root-.009*d]; eu=[tile]; ec=[[232,224,213]]; ef=[]
        for ring in range(1,rings+1):
            t=ring/(rings+1);profile=np.sin(np.pi*t)**.67
            center=root+d*(length*t)+up*(.013*np.sin(np.pi*t))
            wide=.027*profile*(1-.32*t); thickness=.009*profile
            for k in range(segments):
                a=2*np.pi*k/segments; y=np.cos(a);z=np.sin(a)
                concave=.003*max(0.,z)*(1-y*y)*profile
                ep.append(center+up*(wide*y)+lateral*(thickness*z-concave))
                eu.append([tile[0]+.012*(t-.5),tile[1]+.012*y])
                # Warm dark ear interior relative to actual donor fur.
                dark=max(0,z)*(.30+.45*(1-y*y))*profile
                ec.append([round(255*(1-.28*dark)),round(255*(1-.50*dark)),round(255*(1-.55*dark))])
        tip=len(ep);ep.append(root+d*length);eu.append([tile[0]+.006,tile[1]]);ec.append([235,228,221])
        for k in range(segments):
            j=(k+1)%segments;ef.append((0,1+j,1+k));
            for r in range(rings-1):
                a=1+r*segments+k;b=1+r*segments+j;c=a+segments;dd=b+segments
                ef.extend([(a,b,dd),(a,dd,c)])
            ef.append((tip,1+(rings-1)*segments+k,1+(rings-1)*segments+j))
        ep=np.array(ep,dtype=np.float32);ef=np.array(ef,dtype=int)
        # Ensure the closed surface has positive volume / outward winding.
        vol=np.sum(np.einsum('ij,ij->i',ep[ef[:,0]],np.cross(ep[ef[:,1]],ep[ef[:,2]])))/6
        if vol<0:ef=ef[:,[0,2,1]]
        norm=np.zeros_like(ep);fn=np.cross(ep[ef[:,1]]-ep[ef[:,0]],ep[ef[:,2]]-ep[ef[:,0]])
        for k in range(3):np.add.at(norm,ef[:,k],fn)
        norm/=np.maximum(np.linalg.norm(norm,axis=1,keepdims=True),1e-12)
        base=len(p);p=np.concatenate((p,ep));n=np.concatenate((n,norm));uv=np.concatenate((uv,np.array(eu,dtype=np.float32)));color=np.concatenate((color,np.array(ec,dtype=np.uint8)))
        faces=np.concatenate((faces,ef+base));ei=np.zeros((len(ep),4),dtype=indices.dtype);ei[:,0]=ear
        ew=np.zeros((len(ep),4),dtype=weights.dtype);ew[:,0]=1
        indices=np.concatenate((indices,ei));weights=np.concatenate((weights,ew))
        reports.append(dict(joint=nodes[joint_node]['name'],attachmentM=root.tolist(),lengthM=length,vertices=len(ep),triangles=len(ef),closed=True))
    return dict(POSITION=p,NORMAL=n,TEXCOORD_0=uv,JOINTS_0=indices,WEIGHTS_0=weights),faces,color,inv.reshape(-1,16),reports,old_count

def build(source,dest,rounds=4,strength=.52):
    d,b,read=read_glb(source);extra=d['asset']['extras']
    assert extra['sourceSha256']=='64136bbc43fcfb3ca09e1e97546e1de9ab7413721a8c95a6f1a9e5b77d98928d'
    assert extra['reviewOnly'] and len(extra['reviewRootsMeters'])==2
    m=d['meshes'][0]['primitives'][0];attr=m['attributes'];p=read(attr['POSITION']); f=read(m['indices']).reshape(-1,3).astype(int)
    i=read(attr['JOINTS_0']);w=read(attr['WEIGHTS_0'])
    ii,ww,report=skin_diffusion(p,f,i,w,len(d['skins'][0]['joints']),rounds,strength)
    p,n,uv,f,ii,ww,scalp=sculpt_caps(d,b,attr,read,p,f,ii,ww)
    arrays,faces,color,inv,ears,base_count=add_ears(d,b,m,read,attr,p,n,uv,f,ii,ww)
    for key,values in arrays.items():write_accessor(d,b,attr[key],values,34962)
    dtype=read(m['indices']).dtype
    write_accessor(d,b,m['indices'],faces.astype(dtype).reshape(-1,1),34963)
    write_accessor(d,b,d['skins'][0]['inverseBindMatrices'],inv, None)
    idx=len(d['accessors']);d['accessors'].append(dict(componentType=5121,count=len(color),type='VEC3',normalized=True))
    write_accessor(d,b,idx,color,34962);attr['COLOR_0']=idx
    report.update(ears=ears,scalp=scalp,bodyVertexCount=base_count)
    extra.update(candidateRevision='bighorn-review-2',sourceBaselineSha256=digest(source),localizedHindSkin=report,visualAcceptance=False,liveRegistration=False)
    save(d,b,dest)
    return dict(sourceSha256=extra['sourceSha256'],baselineSha256=digest(source),sha256=digest(dest),reviewOnly=True,visualAcceptance=False,liveRegistration=False,**report)

if __name__=='__main__':
    p=argparse.ArgumentParser();p.add_argument('source',type=Path);p.add_argument('destination',type=Path);p.add_argument('--rounds',type=int,default=4);p.add_argument('--strength',type=float,default=.52);a=p.parse_args()
    r=build(a.source,a.destination,a.rounds,a.strength);a.destination.with_suffix('.json').write_text(json.dumps(r,indent=2)+'\n');print(json.dumps(r))
