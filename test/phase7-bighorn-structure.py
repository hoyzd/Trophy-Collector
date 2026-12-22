"""Exact geometry invariant checks for original reconstruction and refinement.
Requires regenerated licensed donor baseline and review asset; no release gate.
"""
import hashlib,json,sys
from collections import Counter
from pathlib import Path
import numpy as np
sys.path.insert(0,str(Path(__file__).resolve().parents[1]/'dev/model-intake'))
from mountain_goat_hornless import read_glb

base,candidate=map(Path,sys.argv[1:3]);bd,bb,br=read_glb(base);d,b,r=read_glb(candidate)
meta=json.loads(candidate.with_suffix('.json').read_text());m=d['meshes'][0]['primitives'][0];bm=bd['meshes'][0]['primitives'][0]
a=m['attributes'];ba=bm['attributes'];p=r(a['POSITION']);f=r(m['indices']).reshape(-1,3).astype(int);i=r(a['JOINTS_0']);w=r(a['WEIGHTS_0']);orig=br(ba['POSITION']);n=r(a['NORMAL']);uv=r(a['TEXCOORD_0']);
assert meta['sha256']==hashlib.sha256(candidate.read_bytes()).hexdigest()
assert meta['baselineSha256']==hashlib.sha256(base.read_bytes()).hexdigest()
assert meta['reviewOnly'] and not meta['visualAcceptance'] and not meta['liveRegistration']
assert np.array_equal(p[:len(orig)],orig), 'source body and socket seam positions must not be moved'
assert np.array_equal(uv[:len(orig)-104],br(ba['TEXCOORD_0'])[:-104]), 'old body UV unchanged'
assert np.max(abs(w.sum(axis=1)-1))<1e-6 and np.all(w>=0) and i.max()<len(d['skins'][0]['joints'])
assert np.all(np.isfinite(n)) and np.min(np.linalg.norm(n,axis=1))>.8
assert d['asset']['extras']['reviewRootsHeadCm']==bd['asset']['extras']['reviewRootsHeadCm']
assert len(p)==len(orig)+198+244
assert len(f)==len(br(bm['indices']).reshape(-1,3))-100+496+480
body_count=meta['bodyVertexCount']
# Each reconstructed scalp and ear component is closed. No cross-component
# edges, no degenerate triangles; exact ears weighted one-to-one to real joints.
for lo,hi in [(0,body_count),(body_count,body_count+122),(body_count+122,len(p))]:
    ff=f[np.all((f>=lo)&(f<hi),axis=1)]
    assert (np.any((f>=lo)&(f<hi),axis=1)==np.all((f>=lo)&(f<hi),axis=1)).all()
    unique,weld=np.unique(np.round(p[lo:hi],5),axis=0,return_inverse=True)
    edges=Counter(tuple(sorted((int(a),int(b)))) for tri in weld[ff-lo] for a,b in zip(tri,np.roll(tri,-1)))
    assert all(v==2 for v in edges.values())
    assert np.min(np.linalg.norm(np.cross(p[ff[:,1]]-p[ff[:,0]],p[ff[:,2]]-p[ff[:,0]]),axis=1))>1e-10
    if lo:assert np.all(w[lo:hi,0]==1) and len(set(i[lo:hi,0]))==1
assert {int(i[body_count,0]),int(i[body_count+122,0])}=={3,10}
for old,new in zip(bd['animations'],d['animations']):
    assert old==new
    for sam in new['samplers']:
        for field in ('input','output'):assert np.array_equal(br(sam[field]),r(sam[field]))
assert candidate.stat().st_size<base.stat().st_size # no stale donor buffers in packed review payload
print('PASS exact source body/UV/socket preservation, local skin normalization, 3 closed physical components, unchanged locomotion clips, compact glTF payload')

if len(sys.argv)>3:
    revised=Path(sys.argv[3]);nd,nb,nr=read_glb(revised);na=nd['meshes'][0]['primitives'][0]['attributes'];np3=nr(na['POSITION']);change=np.linalg.norm(np3-p,axis=1)>1e-8
    assert change.sum()==330 and np.all(p[change,1]>.90)
    assert np.array_equal(np3[~change],p[~change])
    assert np.all(np3[change,1]<=p[change,1])
    assert nd['asset']['extras']['reviewRootsHeadCm']==d['asset']['extras']['reviewRootsHeadCm']
    assert np.array_equal(nr(nd['meshes'][0]['primitives'][0]['indices']),r(m['indices']))
    for k in ['TEXCOORD_0','JOINTS_0','WEIGHTS_0','COLOR_0']:assert np.array_equal(nr(na[k]),r(a[k]))
    assert nd['nodes']==d['nodes'] and nd['animations']==d['animations']
    print('PASS localized 330-vertex crest refinement, same measured roots, ears, topology, rig, UV, skin and clips')
if len(sys.argv)>4:
    import io
    from PIL import Image
    eyepath=Path(sys.argv[4]);ed,eb,er=read_glb(eyepath);em=ed['meshes'][0]['primitives'][0];ea=em['attributes'];ep=er(ea['POSITION']);ef=er(em['indices']).reshape(-1,3).astype(int);ei=er(ea['JOINTS_0']);ew=er(ea['WEIGHTS_0'])
    before=nr(na['POSITION']);assert len(ep)==len(before)+292 and np.array_equal(ep[:len(before)],before)
    assert np.array_equal(ef[:len(nr(nd['meshes'][0]['primitives'][0]['indices']).reshape(-1,3))],nr(nd['meshes'][0]['primitives'][0]['indices']).reshape(-1,3))
    assert np.all(ei[len(before):,0]==2) and np.all(ew[len(before):,0]==1)
    for lo in [len(before),len(before)+146]:
        hi=lo+146;faces=ef[np.all((ef>=lo)&(ef<hi),axis=1)];assert len(faces)==288
        edge=Counter(tuple(sorted((int(a),int(b)))) for tri in faces for a,b in zip(tri,np.roll(tri,-1)));assert all(x==2 for x in edge.values())
    def image(doc,buf,index):
        view=doc['bufferViews'][doc['images'][index]['bufferView']];o=view.get('byteOffset',0);return np.array(Image.open(io.BytesIO(buf[o:o+view['byteLength']])).convert('RGB'))
    for index in range(3):
        a=image(nd,nb,index);b=image(ed,eb,index);scale=1 if index==0 else 2;x,y=540//scale,20//scale;size=64//scale;mask=np.ones(a.shape[:2],bool);mask[y:y+size,x:x+size]=False;assert np.array_equal(a[mask],b[mask]);assert np.any(a[~mask]!=b[~mask])
    assert ed['asset']['extras']['reviewRootsHeadCm']==nd['asset']['extras']['reviewRootsHeadCm']
    print('PASS two closed source-surface eye shells, actual head-joint attachment, unchanged old body geometry and all texture pixels outside verified original tile')
