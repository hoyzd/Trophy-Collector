"""Shared original review geometry utilities, generalized from the existing
Bighorn and Mountain goat reconstruction passes. Exact source topology and
welded seams remain authoritative; no release or unrelated donor replacement.
"""
import struct,json
from collections import Counter
import numpy as np

def write_accessor(doc,buf,index,values,target=None):
    a=doc['accessors'][index];buf.extend(bytes(-len(buf)%4));offset=len(buf);data=np.ascontiguousarray(values).tobytes();buf.extend(data)
    a['bufferView']=len(doc['bufferViews']);a.pop('byteOffset',None);a['count']=len(values)
    if 'min' in a:a['min']=values.min(axis=0).tolist()
    if 'max' in a:a['max']=values.max(axis=0).tolist()
    v=dict(buffer=0,byteOffset=offset,byteLength=len(data))
    if target:v['target']=target
    doc['bufferViews'].append(v)

def save(doc,buf,destination):
    present=sorted({a['bufferView'] for a in doc['accessors'] if 'bufferView'in a}|{i['bufferView'] for i in doc['images'] if 'bufferView'in i})
    compact=bytearray();views=[];remap={}
    for old in present:
        v=dict(doc['bufferViews'][old]);offset=v.get('byteOffset',0);length=v['byteLength'];compact.extend(bytes(-len(compact)%4));v['byteOffset']=len(compact);compact.extend(buf[offset:offset+length]);remap[old]=len(views);views.append(v)
    for entry in doc['accessors']+doc['images']:
        if 'bufferView'in entry:entry['bufferView']=remap[entry['bufferView']]
    doc['bufferViews']=views;buf=compact;buf.extend(bytes(-len(buf)%4));doc['buffers'][0]['byteLength']=len(buf)
    header=json.dumps(doc,separators=(',',':')).encode();header+=b' '*(-len(header)%4)
    destination.write_bytes(struct.pack('<4sIII4s',b'glTF',2,28+len(header)+len(buf),len(header),b'JSON')+header+struct.pack('<I4s',len(buf),b'BIN\0')+buf)

def smooth(v,a,b):
    t=np.clip((v-a)/(b-a),0,1);return t*t*(3-2*t)

def unit(v):return v/max(1e-12,np.linalg.norm(v))

def skin_diffusion(p,f,i,w,nj,rounds,strength,region_weight):
    # Same physical point at a UV seam gets the same normalized influences.
    u,inv=np.unique(np.round(p,5),axis=0,return_inverse=True);dense=np.zeros((len(u),nj),float)
    for k in range(4):np.add.at(dense,(inv,i[:,k]),w[:,k])
    dense/=np.maximum(1e-9,dense.sum(axis=1,keepdims=True));adj=[set() for _ in u]
    for a,b,c in inv[f]:adj[a].update((b,c));adj[b].update((a,c));adj[c].update((a,b))
    blend=np.clip(region_weight(u,smooth),0,1);region=np.flatnonzero(blend>1e-5)
    for _ in range(rounds):
        nxt=dense.copy()
        for k in region:
            nearby=list(adj[k])
            if nearby:
                a=strength*blend[k];nxt[k]=(1-a)*dense[k]+a*dense[nearby].mean(axis=0)
        dense=nxt
    ii=i.copy();ww=w.copy();ix=np.flatnonzero(blend[inv]>1e-5);local=dense[inv[ix]]
    order=np.argsort(-local,axis=1,kind='stable')[:,:4];vals=np.take_along_axis(local,order,axis=1);vals/=vals.sum(axis=1,keepdims=True);ii[ix]=order;ww[ix]=vals
    return ii,ww,{'modifiedVertices':int(len(ix)),'weldedRegionVertices':int(len(region)),'rounds':rounds,'strength':strength}

def sculpt_closed_caps(p,n,uv,f,indices,weights,cap_count,cap_face_count,head_index,bulge_max=.008,relaxation=0):
    """Locally refine ear-clipped cap interiors, preserve welded boundary
    positions and use exact same weights/normals across matching UV seams."""
    old_count=len(p);cap_start=old_count-cap_count;mask=np.all(f>=cap_start,axis=1);caps=f[mask];body=f[~mask]
    assert len(caps)==cap_face_count and np.all(caps>=cap_start)
    edges=Counter(tuple(sorted((a,b))) for tri in caps for a,b in zip(tri,np.roll(tri,-1)))
    boundary={k for edge,count in edges.items() if count==1 for k in edge};assert len(boundary)==cap_count
    ep=list(p);en=list(n);eu=list(uv);ei=list(indices);ew=list(weights);new=[];mid={}
    for side in [-1,1]:
        ix=np.arange(cap_start,old_count);ix=ix[np.sign(p[ix,2])==side];center=np.median(uv[ix],axis=0)
        for k in ix:eu[k]=np.clip(center+(uv[k]-center)*2.1,.002,.998)
    def point(ids,b):
        xyz=p[np.array(ids)].mean(axis=0);direction=unit(n[np.array(ids)].mean(axis=0));k=len(ep)
        ep.append(xyz+b*direction);en.append(direction);eu.append(np.array([eu[i] for i in ids]).mean(axis=0))
        ei.append(np.array([head_index,0,0,0],dtype=indices.dtype));ew.append(np.array([1,0,0,0],dtype=weights.dtype));return k
    for tri in caps:
        poly=[]
        for a,b in zip(tri,np.roll(tri,-1)):
            poly.append(int(a));edge=tuple(sorted((int(a),int(b))))
            if edges[edge]==2:
                if edge not in mid:mid[edge]=point(edge,min(bulge_max*.8,.1*np.linalg.norm(p[a]-p[b])))
                poly.append(mid[edge])
        lens=[np.linalg.norm(p[a]-p[b]) for a,b in zip(tri,np.roll(tri,-1))];center=point(tri,min(bulge_max,.12*max(lens)))
        new.extend((a,b,center) for a,b in zip(poly,poly[1:]+poly[:1]))
    ep=np.array(ep,dtype=np.float32);en=np.array(en,dtype=np.float32);eu=np.array(eu,dtype=np.float32);ei=np.array(ei,dtype=indices.dtype);ew=np.array(ew,dtype=weights.dtype);new=np.array(new,dtype=int)
    if relaxation:
        # Laplacian relaxation of interior-only reconstructed scalp points
        # removes the planar ear-clipping fan's radial creases. The source
        # body boundary is frozen, and the convex cap retains its silhouette.
        adj=[set() for _ in ep]
        for a,b,c in new:adj[a].update((b,c));adj[b].update((a,c));adj[c].update((a,b))
        for _ in range(relaxation):
            q=ep.copy()
            for k in range(old_count,len(ep)):
                if adj[k]:q[k]=.48*ep[k]+.52*ep[list(adj[k])].mean(axis=0)
            ep=q
    caps_n=np.zeros_like(ep);fn=np.cross(ep[new[:,1]]-ep[new[:,0]],ep[new[:,2]]-ep[new[:,0]])
    for k in range(3):np.add.at(caps_n,new[:,k],fn)
    caps_n/=np.maximum(np.linalg.norm(caps_n,axis=1,keepdims=True),1e-12)
    matched={}
    for j,q in enumerate(np.round(p[:cap_start],5)):matched.setdefault(tuple(q),[]).append(j)
    for k in range(cap_start,len(ep)):
        if k<old_count:
            neighbors=matched[tuple(np.round(p[k],5))];nn=unit(.66*np.mean(n[neighbors],axis=0)+.34*caps_n[k]);en[k]=nn;en[neighbors]=nn
            ei[k]=indices[neighbors[0]];ew[k]=weights[neighbors[0]]
        else:en[k]=caps_n[k]
    f=np.concatenate((body,new));_,weld=np.unique(np.round(ep,5),axis=0,return_inverse=True)
    actual=Counter(tuple(sorted((int(a),int(b)))) for tri in weld[f] for a,b in zip(tri,np.roll(tri,-1)));assert all(v==2 for v in actual.values())
    return ep,en,eu,f,ei,ew,dict(originalCapTriangles=len(caps),refinedCapTriangles=len(new),newVertices=len(ep)-old_count,closedWeldedScalp=True,originalBoundaryUnchanged=bool(np.array_equal(ep[:old_count],p)))
