"""Colorado Mountain goat review refinement from its own exact CC0 donor.
Reuse shared source rig factory, gait and horn socket reconstruction;
local albedo correction around the donor's removed black horn ring. No live
registration or visual approval. Bighorn is not a substitute for this species.
"""
import argparse,ast,hashlib,io,json,math,struct,sys
from pathlib import Path
import numpy as np
from PIL import Image,ImageDraw
from mountain_goat_hornless import read_glb,build as reconstruct
ROOT=Path(__file__).resolve().parent
sys.path.insert(0,str(ROOT.parent))
from skin import pack,smooth
from expansion_proportions import combined_warp,torso_normal
from neutral_foreleg import neutral_foreleg
from expansion_gait import leg_cycle
from build_bighorn_review_v2 import save


def selected(path,names,env):
    tree=ast.parse(path.read_text(),filename=str(path));nodes=[n for n in tree.body if isinstance(n,ast.FunctionDef) and n.name in names or isinstance(n,ast.Assign) and any(isinstance(t,ast.Name) and t.id in names for t in n.targets)]
    exec(compile(ast.Module(body=nodes,type_ignores=[]),str(path),'exec'),env);return env

def reconstruct_candidate(source,out):
    # Artist-measured fore anchor aligned with the source shoulder and actual
    # limb slice centres; preserves original motion amplitudes and timing.
    row=next(r for r in json.loads((ROOT/'expansion-batch-01.json').read_text()) if r['slug']=='mountain-goat')
    assert hashlib.sha256(source.read_bytes()).hexdigest()==row['sha256']
    prev=json.loads((ROOT/'expansion-rig-landmarks.json').read_text())['mountain-goat']
    cfg={**prev,'limbFollowColumns':True,'boundedTailWeights':True,'fore':[[30.5,13],[29.4,18],[30.5,23]]}
    out.mkdir(exist_ok=True,parents=True);rig=out/'mountain-goat-rig.glb';factory=selected(ROOT/'rig_expansion_candidates.py',{'factory'},dict(globals()))['factory'];pack(source,row['sha256'],1,'Mountain goat',rig,factory(row,cfg))
    folder=out/'animated';folder.mkdir(exist_ok=True);baker=selected(ROOT/'animate_expansion_candidates.py',{'motion','glb','quat','bake'},dict(globals(),out=folder))['bake'];baker(rig,cfg)
    baseline=out/'mountain-goat-hornless.glb';reconstruct(folder/rig.name,baseline,'mountain-goat');return baseline,cfg

def recolor_socket(d,b,p,uv,f):
 v=d['bufferViews'][d['images'][0]['bufferView']];start=v.get('byteOffset',0);im=Image.open(io.BytesIO(b[start:start+v['byteLength']])).convert('RGB');rgb=np.array(im);h,w=rgb.shape[:2]
 coords=uv*[w,h];region=np.zeros(len(p),bool)
 for root in d['asset']['extras']['reviewRootsMeters']:
  dist=np.linalg.norm(p-np.array(root),axis=1);region|=(dist<.073)&(p[:,1]>.94)
 selected=np.any(region[f],axis=1);assert selected.sum()>50
 allowed=Image.new('1',(w,h));protect=Image.new('1',(w,h));ad=ImageDraw.Draw(allowed);pd=ImageDraw.Draw(protect)
 for i,tri in enumerate(f):
  (ad if selected[i] else pd).polygon([tuple(x) for x in coords[tri]],fill=1)
 mask=np.array(allowed)&~np.array(protect);lum=rgb.mean(axis=2);dark=(lum<174)&mask
 # Original adjacent white coat pixels, physically near each socket, not a
 # copy from another species or the donor horn itself.
 near=rgb[dark];assert len(near)>40
 candidates=rgb[mask&(lum>185)];assert len(candidates)>40
 target=np.median(candidates,axis=0)
 yy,xx=np.mgrid[:h,:w];grain=4*np.sin(xx*.77+yy*.54)+2*np.cos(xx*1.6-yy*.84)
 amount=np.clip((180-lum)/65,0,1)*mask
 # The dark remnants become white coat gradually and retain a few local
 # authentic variations. White boundaries and all unrelated UV pixels unchanged.
 new=np.clip(rgb.astype(float)*(1-amount[...,None])+(target+grain[...,None])*amount[...,None],0,255).round().astype(np.uint8)
 assert np.array_equal(new[~mask],rgb[~mask]);output=io.BytesIO();Image.fromarray(new).save(output,format='PNG',optimize=True);data=output.getvalue()
 b.extend(bytes(-len(b)%4));off=len(b);b.extend(data);img=d['images'][0];img['bufferView']=len(d['bufferViews']);img['mimeType']='image/png';d['bufferViews'].append(dict(buffer=0,byteOffset=off,byteLength=len(data)))
 return dict(localSocketFaces=int(selected.sum()),correctedDarkTexels=int(np.count_nonzero(dark)),oldPixelsOutsideSocketMaskUnchanged=True,nearbyDonorWhiteColor=target.tolist())


def build(source,dest):
    baseline,cfg=reconstruct_candidate(source,dest.parent/'baseline')
    d,b,r=read_glb(baseline);extra=d['asset']['extras'];m=d['meshes'][0]['primitives'][0];a=m['attributes'];p=r(a['POSITION']);uv=r(a['TEXCOORD_0']);f=r(m['indices']).reshape(-1,3).astype(int)
    report=dict(candidateRevision='mountain-goat-review-2',sourceSha256=extra['sourceSha256'],previousBaselineSha256='5395f28fcfeab5439277f2fed19e39d6d9692f6390ccd89e30cbf48f531b6e44',baselineSha256=hashlib.sha256(baseline.read_bytes()).hexdigest(),foreJointCells=cfg['fore'],gaitScale=cfg['gaitScale'],**recolor_socket(d,b,p,uv,f),reviewOnly=True,visualAcceptance=False,liveRegistration=False)
    extra.update(report);save(d,b,dest);report['sha256']=hashlib.sha256(dest.read_bytes()).hexdigest();return report
if __name__=='__main__':
    p=argparse.ArgumentParser();p.add_argument('source',type=Path);p.add_argument('destination',type=Path);a=p.parse_args();a.destination.parent.mkdir(exist_ok=True,parents=True);r=build(a.source,a.destination);a.destination.with_suffix('.json').write_text(json.dumps(r,indent=2)+'\n');print(r)
