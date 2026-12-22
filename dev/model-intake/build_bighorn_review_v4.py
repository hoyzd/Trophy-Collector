"""Review-only physically attached original Bighorn eye shells. Exact native
UV pupil location is mapped back to the donor triangle and its normal; no
free-floating bead. A verified unused atlas tile receives original iris,
pupil, eyelid edge and neutral roughness/normal patches. Old pixels preserved.
"""
import argparse,hashlib,io,json
from pathlib import Path
from collections import Counter
from PIL import Image,ImageDraw
import numpy as np
from mountain_goat_hornless import read_glb
from build_bighorn_review_v2 import write_accessor,save

def unit(v):return v/max(np.linalg.norm(v),1e-12)
def source_eye(p,n,uv,f,side,xy):
 q=np.array(xy)/1024;hits=[]
 for tri in f:
  if (p[tri,2]*side<.04).any() or (p[tri,0]<.35).any() or (p[tri,0]>.48).any():continue
  a,b,c=uv[tri];mat=np.column_stack((b-a,c-a))
  if abs(np.linalg.det(mat))<1e-10:continue
  s,t=np.linalg.solve(mat,q-a);w=np.array([1-s-t,s,t])
  if min(w)>=-.003:hits.append((w@p[tri],unit(w@n[tri]),tri))
 assert len(hits)==1
 return hits[0]
def eye_shell(center,normal,tile):
 horizontal=unit(np.array([1.,0.,0.])-normal*normal[0]);vertical=unit(np.cross(normal,horizontal));
 if vertical[1]<0:vertical=-vertical
 rings=6;segments=24;rx=.012;ry=.0068;point=[center+normal*.0021];uv=[[tile[0]+32,tile[1]+32]];faces=[]
 for j in range(1,rings+1):
  t=j/rings
  for k in range(segments):
   a=2*np.pi*k/segments;x=t*np.cos(a);y=t*np.sin(a)
   outward=.0021*(1-t*t)-.0016*t**4
   point.append(center+horizontal*(rx*x)+vertical*(ry*y)+normal*outward)
   uv.append([tile[0]+32+27*x,tile[1]+32-27*y])
 back=len(point);point.append(center-normal*.004);uv.append([tile[0]+32,tile[1]+32]);
 for k in range(segments):
  kk=(k+1)%segments;faces.append((0,1+k,1+kk))
  for j in range(rings-1):
   a=1+j*segments+k;b=1+j*segments+kk;c=a+segments;d=b+segments
   faces.extend(((a,c,d),(a,d,b)))
  faces.append((back,1+(rings-1)*segments+kk,1+(rings-1)*segments+k))
 p=np.array(point,dtype=np.float32);f=np.array(faces,dtype=int)
 if np.einsum('ij,ij->i',p[f[:,0]],np.cross(p[f[:,1]],p[f[:,2]])).sum()<0:f=f[:,[0,2,1]]
 n=np.zeros_like(p);norm=np.cross(p[f[:,1]]-p[f[:,0]],p[f[:,2]]-p[f[:,0]])
 for k in range(3):np.add.at(n,f[:,k],norm)
 n/=np.maximum(np.linalg.norm(n,axis=1,keepdims=True),1e-12)
 edges=Counter(tuple(sorted((int(a),int(b)))) for tri in f for a,b in zip(tri,np.roll(tri,-1)));assert all(v==2 for v in edges.values())
 return p,n,np.array(uv,dtype=np.float32)/1024,f

def eye_tile():
 # Original warm brown iris with an anatomically horizontal pupil. Natural
 # subtle radial fibres and a restrained corneal highlight (not a cartoon dot).
 y,x=np.mgrid[-1:1:64j,-1:1:64j];r=np.sqrt(x*x+y*y);a=np.arctan2(y,x)
 iris=np.clip(1-np.abs(r-.54)/.55,0,1);fibres=.5+.5*np.sin(37*a+7*r*np.cos(8*a));
 warm=iris*(.73+.27*fibres)
 colors=np.stack([30+91*warm,21+52*warm,15+25*warm],axis=-1)
 pupil=np.clip(1-(np.sqrt((x/.58)**2+(y/.23)**2)-.9)*8,0,1)
 colors=colors*(1-pupil[...,None])+(np.array([12,10,8])*pupil[...,None])
 rim=np.clip((r-.79)/.16,0,1);colors=colors*(1-rim[...,None])+np.array([36,25,19])*rim[...,None]
 highlight=.39*np.exp(-(((x+.28)/.15)**2+((y+.32)/.09)**2))
 colors=colors+(np.array([215,201,175])-colors)*highlight[...,None]
 return Image.fromarray(np.clip(colors,0,255).astype('uint8'),'RGB')

def patch_image(d,b,index,box,tile):
 img=d['images'][index];view=d['bufferViews'][img['bufferView']];start=view.get('byteOffset',0);original=Image.open(io.BytesIO(b[start:start+view['byteLength']])).convert('RGB');im=original.copy();im.paste(tile,box)
 a=np.array(original);z=np.array(im);x,y=box;mask=np.ones(a.shape[:2],dtype=bool);mask[y:y+tile.height,x:x+tile.width]=False;assert np.array_equal(a[mask],z[mask])
 stream=io.BytesIO();im.save(stream,format='PNG',optimize=True);data=stream.getvalue();b.extend(bytes(-len(b)%4));off=len(b);b.extend(data);img['bufferView']=len(d['bufferViews']);img['mimeType']='image/png';d['bufferViews'].append(dict(buffer=0,byteOffset=off,byteLength=len(data)))

def build(source,destination):
 d,b,read=read_glb(source);extra=d['asset']['extras'];assert extra['candidateRevision']=='bighorn-review-3'
 assert hashlib.sha256(source.read_bytes()).hexdigest()=='0875e836ccc8fed45647d6746ce019178a52c0061270e1c06dbe5c117449994b'
 m=d['meshes'][0]['primitives'][0];a=m['attributes'];p=read(a['POSITION']);n=read(a['NORMAL']);uv=read(a['TEXCOORD_0']);f=read(m['indices']).reshape(-1,3).astype(int);i=read(a['JOINTS_0']);w=read(a['WEIGHTS_0']);c=read(a['COLOR_0']);tile=(540,20)
 occupied=Image.new('1',(1024,1024));drawing=ImageDraw.Draw(occupied)
 for tri in f:drawing.polygon([tuple(v) for v in uv[tri]*1024],fill=1)
 x,y=tile;assert not np.array(occupied)[y-4:y+68,x-4:x+68].any(), 'atlas island unexpectedly occupied'
 eyes=[source_eye(p,n,uv,f,-1,(115,632)),source_eye(p,n,uv,f,1,(355,455))];reports=[]
 for center,normal,tri in eyes:
  ep,en,eu,ef=eye_shell(center,normal,tile);count=len(ep);f=np.concatenate((f,ef+len(p)));p=np.concatenate((p,ep));n=np.concatenate((n,en));uv=np.concatenate((uv,eu));
  ii=np.zeros((count,4),dtype=i.dtype);ii[:,0]=2;ww=np.zeros((count,4),dtype=w.dtype);ww[:,0]=1;i=np.concatenate((i,ii));w=np.concatenate((w,ww));c=np.concatenate((c,np.full((count,3),255,dtype=c.dtype)))
  reports.append(dict(centerM=center.tolist(),outwardNormal=normal.tolist(),sourceTriangle=tri.tolist(),vertices=count,triangles=len(ef),radiusM=[.012,.0068],maximumCornealRiseM=.0021))
 patch_image(d,b,0,tile,eye_tile());patch_image(d,b,1,(x//2,y//2),Image.new('RGB',(32,32),(255,64,0)));patch_image(d,b,2,(x//2,y//2),Image.new('RGB',(32,32),(128,128,255)))
 for key,values in [('POSITION',p),('NORMAL',n),('TEXCOORD_0',uv),('JOINTS_0',i),('WEIGHTS_0',w),('COLOR_0',c)]:write_accessor(d,b,a[key],values,34962)
 write_accessor(d,b,m['indices'],f.astype(read(m['indices']).dtype).reshape(-1,1),34963)
 report=dict(candidateRevision='bighorn-review-4',baselineSha256=hashlib.sha256(source.read_bytes()).hexdigest(),sourceSha256=extra['sourceSha256'],eyes=reports,unusedAtlasTilePx=[x,y,64,64],oldPixelsUnchanged=True,reviewOnly=True,visualAcceptance=False,liveRegistration=False)
 extra.update(report);save(d,b,destination);report['sha256']=hashlib.sha256(destination.read_bytes()).hexdigest();return report
if __name__=='__main__':
 p=argparse.ArgumentParser();p.add_argument('source',type=Path);p.add_argument('destination',type=Path);a=p.parse_args();r=build(a.source,a.destination);a.destination.with_suffix('.json').write_text(json.dumps(r,indent=2)+'\n');print(r)
