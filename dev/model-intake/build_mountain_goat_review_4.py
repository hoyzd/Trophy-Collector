"""Fore ankle continuity repair on exact review-3 Mountain goat. Keeps
actual gait, physical morph, tail, crown and texture, and corrects only
source lower forelimb skin around measured ankle/hoof. No threshold change.
"""
import argparse,hashlib,json
from pathlib import Path
import numpy as np
from mountain_goat_hornless import read_glb
from build_bighorn_review_v2 import write_accessor,save

def ease(v):v=np.clip(v,0,1);return v*v*(3-2*v)
def build(src,dest):
 d,b,r=read_glb(src);extra=d['asset']['extras'];assert extra['candidateRevision']=='mountain-goat-review-3';assert hashlib.sha256(src.read_bytes()).hexdigest()=='1c672aae9fc59b5ac8954bbeec392f88d5925ce95b628b75f402cb09e4cb25f6'
 m=d['meshes'][0]['primitives'][0];a=m['attributes'];p=r(a['POSITION']);i=r(a['JOINTS_0']);w=r(a['WEIGHTS_0']);u,inv=np.unique(np.round(p,5),axis=0,return_inverse=True);dense=np.zeros((len(u),len(d['skins'][0]['joints'])))
 for k in range(4):np.add.at(dense,(inv,i[:,k]),w[:,k])
 dense/=np.maximum(dense.sum(1,keepdims=True),1e-12)
 x,y,z=u.T;blend=ease((x-.045)/.045)*(1-ease((x-.25)/.07))*(1-ease((y-.115)/.075))*ease((abs(z)-.022)/.034)
 for side,knee,foot in [(-1,15,16),(1,8,9)]:
    ids=np.flatnonzero((z*side>0)&(blend>1e-8));t=ease((y[ids]-.052)/.075);target=np.zeros((len(ids),dense.shape[1]));target[:,knee]=t;target[:,foot]=1-t
    dense[ids]=dense[ids]*(1-blend[ids,None])+target*blend[ids,None]
 ids=np.flatnonzero(blend[inv]>1e-8);local=dense[inv[ids]];order=np.argsort(-local,axis=1,kind='stable')[:,:4];vals=np.take_along_axis(local,order,axis=1);vals/=vals.sum(1,keepdims=True);ii=i.copy();ww=w.copy();ii[ids]=order;ww[ids]=vals
 write_accessor(d,b,a['JOINTS_0'],ii,34962);write_accessor(d,b,a['WEIGHTS_0'],ww,34962)
 report=dict(candidateRevision='mountain-goat-review-4',baselineSha256=hashlib.sha256(src.read_bytes()).hexdigest(),sourceSha256=extra['sourceSha256'],localizedForeAnkleVertices=int(len(ids)),scope='actual fore cuff and ankle transitioning knee to rigid hoof',reviewOnly=True,visualAcceptance=False,liveRegistration=False)
 extra.update(report);save(d,b,dest);report['sha256']=hashlib.sha256(dest.read_bytes()).hexdigest();return report
if __name__=='__main__':
 p=argparse.ArgumentParser();p.add_argument('source',type=Path);p.add_argument('destination',type=Path);a=p.parse_args();r=build(a.source,a.destination);a.destination.with_suffix('.json').write_text(json.dumps(r,indent=2)+'\n');print(r)
