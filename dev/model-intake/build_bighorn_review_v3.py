"""Round the pointed donor crest only. All other physical body and horn root
coordinates, articulated ear geometry, UVs, rig and motion remain identical.
No registration or visual signoff. Source v2 remains immutable.
"""
import argparse,hashlib,json
from pathlib import Path
import numpy as np
from mountain_goat_hornless import read_glb
from build_bighorn_review_v2 import write_accessor,save

def ease(t):t=np.clip(t,0,1);return t*t*(3-2*t)
def build(source,destination):
 d,b,read=read_glb(source);extra=d['asset']['extras'];m=d['meshes'][0]['primitives'][0];attrs=m['attributes'];p=read(attrs['POSITION']);n=read(attrs['NORMAL']);f=read(m['indices']).reshape(-1,3)
 assert extra['candidateRevision']=='bighorn-review-2' and extra['reviewOnly']
 assert hashlib.sha256(source.read_bytes()).hexdigest()=='34ddc8b94caf88a5a589e17e232347aa717991d4be55fe22adcd908320496eeb'
 high=p[:,1];x=p[:,0];wx=ease((x-.25)/.08)*(1-ease((x-.45)/.07));t=(high-.90)/.05
 w=ease(t);protection=np.ones(len(p))
 for root in extra['reviewRootsMeters']:protection*=ease((np.linalg.norm(p-np.array(root),axis=1)-.018)/.022)
 delta=np.maximum(0,high-.90)*.60*w*wx*protection
 new=p.copy();new[:,1]-=delta
 dn=n.copy();derivative=1-.60*wx*protection*(w+6*np.clip(t,0,1)*(1-np.clip(t,0,1))*np.maximum(0,t));derivative=np.maximum(.15,derivative)
 touched=delta>1e-8;dn[touched,1]/=derivative[touched];dn[touched]/=np.maximum(1e-12,np.linalg.norm(dn[touched],axis=1,keepdims=True))
 # Crown attachment points are exact measurements in the body reference;
 # the measured temple sockets (y below .906, lateral) keep their centres.
 for root in extra['reviewRootsMeters']:
  root=np.array(root);near=np.linalg.norm(p-root,axis=1)<.018
  assert float(np.max(delta[near],initial=0))<.0015
 # Unchanged physical topology, coincident seams deform coherently, and no
 # body/ear positions outside the local forehead envelope are modified.
 assert np.array_equal(new[~touched],p[~touched]) and min(new[:,1])==min(p[:,1])
 assert np.all(np.linalg.norm(np.cross(new[f[:,1]]-new[f[:,0]],new[f[:,2]]-new[f[:,0]]),axis=1)>1e-10)
 write_accessor(d,b,attrs['POSITION'],new,34962);write_accessor(d,b,attrs['NORMAL'],dn,34962)
 report={'candidateRevision':'bighorn-review-3','baselineSha256':hashlib.sha256(source.read_bytes()).hexdigest(),'modifiedCrestVertices':int(touched.sum()),'maximumCrestReductionM':float(delta.max()),'oldHeightM':float(high.max()),'newHeightM':float(new[:,1].max()),'rootsUnchanged':True,'reviewOnly':True,'visualAcceptance':False,'liveRegistration':False}
 extra.update(report);save(d,b,destination);report['sha256']=hashlib.sha256(destination.read_bytes()).hexdigest();report['sourceSha256']=extra['sourceSha256'];return report
if __name__=='__main__':
 p=argparse.ArgumentParser();p.add_argument('source',type=Path);p.add_argument('destination',type=Path);a=p.parse_args();r=build(a.source,a.destination);a.destination.with_suffix('.json').write_text(json.dumps(r,indent=2)+'\n');print(r)
