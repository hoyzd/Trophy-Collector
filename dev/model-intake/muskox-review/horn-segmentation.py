import sys,io,numpy as np
from pathlib import Path
from PIL import Image
HERE=Path(__file__).resolve().parent;sys.path.insert(0,str(HERE.parents[2]/'dev'/'model-intake'))
from mountain_goat_hornless import read_glb,loops,edge_counts
d,blob,r=read_glb(HERE/'muskox-source.glb');m=d['meshes'][0]['primitives'][0]
p=r(m['attributes']['POSITION']);uv=r(m['attributes']['TEXCOORD_0']);f=r(m['indices']).reshape(-1,3).astype(int)
v=d['bufferViews'][d['images'][0]['bufferView']];im=np.asarray(Image.open(io.BytesIO(blob[v.get('byteOffset',0):v.get('byteOffset',0)+v['byteLength']])).convert('RGB'))
c=im[np.clip((uv[:,1]*im.shape[0]).astype(int),0,im.shape[0]-1),np.clip((uv[:,0]*im.shape[1]).astype(int),0,im.shape[1]-1)]
P=np.column_stack((p[:,2],p[:,1]+.5920678,-p[:,0]));u,inv=np.unique(np.round(P,5),axis=0,return_inverse=True);C=np.zeros((len(u),3));np.add.at(C,inv,c);C/=np.bincount(inv)[:,None];adj=[set() for _ in u]
for a,b,c in inv[f]:adj[a].update((b,c));adj[b].update((a,c));adj[c].update((a,b))
def groups(mask):
 unseen=set(np.flatnonzero(mask));out=[]
 while unseen:
  root=unseen.pop();grp=[root];q=[root]
  while q:
   for j in adj[q.pop()]&unseen:unseen.remove(j);q.append(j);grp.append(j)
  out.append(grp)
 return sorted(out,key=len,reverse=True)
def mask_for(th,upper=.985):
 spatial=(u[:,0]>.61)&(abs(u[:,2])>.09)&(u[:,1]>.595)&(u[:,1]<upper)
 mask=spatial&(C[:,0]>th)&(C[:,1]>th*.68)&(C[:,2]>th*.49)
 gg=groups(mask);out=np.zeros(len(u),bool)
 for side in [-1,1]:
  q=next(x for x in gg if np.sign(u[x,2].mean())==side);out[q]=1
 # Fill enclosed one-vertex hue holes but do not grow across the source coat.
 for i in np.flatnonzero(~out&spatial):
  if len(adj[i]&set(np.flatnonzero(out)))>=len(adj[i])*.75:out[i]=1
 return out
if __name__=='__main__':
 print('input closure',set(edge_counts(inv[f]).values()),len(f))
 for th in [65,70,75,78,80,82,85]:
  mask=mask_for(th);keep=f[~np.any(mask[inv[f]],axis=1)]
  try:
   rings=loops(inv[keep]);print(th,mask.sum(),len(f)-len(keep),[(len(q),u[q].mean(0).round(3).tolist(),np.ptp(u[q],axis=0).round(3).tolist()) for q in rings],flush=True)
  except Exception as e:print(th,'bad',str(e),flush=True)
