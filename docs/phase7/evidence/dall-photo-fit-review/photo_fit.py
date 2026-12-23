"""Review-only same-species body fit and photo coat texture transfer.
Preserves existing skin, rig, horn socket measurements and pose clips.
Single-view inferred shape is bounded, NOT anatomical ground truth.
"""
import argparse, hashlib, io, json, os, sys
from pathlib import Path
import numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter, map_coordinates
ROOT=Path(__file__).resolve().parent
sys.path.insert(0,os.environ.get('PHASE7_MODEL_TOOLS',str(ROOT.parent/'wildlife-terrain'/'dev'/'model-intake')))
from mountain_goat_hornless import read_glb
from review_mesh_tools import write_accessor,save
sha=lambda p:hashlib.sha256(p.read_bytes()).hexdigest()
def smooth(v,a,b):
 t=np.clip((v-a)/(b-a),0,1);return t*t*(3-2*t)
def mask_body(p):
 x,y,z=p.T
 return smooth(x,-.48,-.33)*(1-smooth(x,.12,.23))*smooth(y,.36,.48)*(1-smooth(y,.79,.86))
def fit_torso(p,width,depth,rise):
 x,y,z=p.T;w=mask_body(p);q=p.copy()
 q[:,2]=z*(1+w*(width(x)-1))
 q[:,1]=y+w*((y-.555)*(depth(x)-1)+rise(x))
 return q
def coat_projection(p):
 x,y,z=p.T
 u=np.clip((.22-x)/.68,0,1);v=np.clip((.76-y)/.34,0,1)
 w=smooth(x,-.58,-.46)*(1-smooth(x,.25,.37))*smooth(y,.27,.40)*(1-smooth(y,.82,.90))*(.5+.5*smooth(np.abs(z),.07,.15))
 return np.column_stack((u,v)),w
def sections(p,x):
 q=p[(np.abs(p[:,0]-x)<.04)&(p[:,1]>.34)]
 if len(q)<20: raise ValueError('insufficient source torso section')
 lo,hi=np.quantile(q[:,1],[.15,.95]);l,r=np.quantile(q[:,2],[.05,.95]);return np.array([lo,hi,r-l])
def fit_functions(p,s):
 # Same-species inferred photo barrel only. Align to existing mean back
 # height; use symmetric cross-section widths, never photo head/leg topology.
 old_x=np.linspace(-.36,.12,7);photo_x=np.linspace(-.40,.015,7)
 a=np.array([sections(p,x) for x in old_x]);b=np.array([sections(s,x) for x in photo_x])
 scale=float(np.median(a[:,1])/np.median(b[:,1]));b*=scale
 width=np.clip(b[:,2]/a[:,2],.86,1.08)
 depth=np.clip((b[:,1]-b[:,0])/(a[:,1]-a[:,0]),.87,1.08)
 rise=np.clip(b[:,1]-a[:,1],-.018,.018)
 # Single-view inferred reconstruction can distort unseen width: apply a
 # conservative blend and smooth axial estimates. Keep skeleton exactly.
 width=1+.75*(gaussian_filter(width,.7)-1);depth=1+.75*(gaussian_filter(depth,.7)-1);rise=.75*gaussian_filter(rise,.7)
 f=lambda q,v:np.interp(q,old_x,v,left=v[0],right=v[-1])
 return (lambda q:f(q,width),lambda q:f(q,depth),lambda q:f(q,rise)),{'oldX':old_x.tolist(),'photoX':photo_x.tolist(),'scale':scale,'beforeSections':a.tolist(),'photoSectionsScaled':b.tolist(),'widthScale':width.tolist(),'depthScale':depth.tolist(),'riseM':rise.tolist()}
def image_for(doc,buf,index):
 im=doc['images'][index];v=doc['bufferViews'][im['bufferView']];off=v.get('byteOffset',0)
 return np.array(Image.open(io.BytesIO(buf[off:off+v['byteLength']])).convert('RGB'))
def append_image(doc,buf,index,arr):
 out=io.BytesIO();Image.fromarray(arr).save(out,format='PNG',optimize=True);raw=out.getvalue();buf.extend(bytes(-len(buf)%4));off=len(buf);buf.extend(raw);doc['images'][index].update(bufferView=len(doc['bufferViews']),mimeType='image/png');doc['bufferViews'].append(dict(buffer=0,byteOffset=off,byteLength=len(raw)))
def texture_fields(p,uv,f,photo,size):
 # Rasterize native UV islands with actual triangle barycentric position.
 # Protect any texels shared with nonselected body areas and preserve seams.
 h=w=size;acc=np.zeros((h,w),np.float32);weights=np.zeros_like(acc);protect=np.zeros((h,w),bool)
 patch=np.asarray(Image.open(photo).convert('RGB').crop((420,255,630,350)),float)
 lum=patch@np.array([.2126,.7152,.0722]);detail=(lum-gaussian_filter(lum,3.2)).astype(np.float32)
 detail=np.clip(detail,-24,24)
 coords=uv*np.array([w-1,h-1])
 for tri in f:
  t=coords[tri];lo=np.maximum(0,np.floor(t.min(0)).astype(int));hi=np.minimum([w-1,h-1],np.ceil(t.max(0)).astype(int))
  if np.any(hi<lo):continue
  yy,xx=np.mgrid[lo[1]:hi[1]+1,lo[0]:hi[0]+1]
  a,b,c=t;v0=b-a;v1=c-a;det=v0[0]*v1[1]-v0[1]*v1[0]
  if abs(det)<1e-9:continue
  dx=xx-a[0];dy=yy-a[1];u=(dx*v1[1]-dy*v1[0])/det;v=(v0[0]*dy-v0[1]*dx)/det
  inside=(u>=-1e-5)&(v>=-1e-5)&(u+v<=1+1e-5)
  if not inside.any():continue
  yy=yy[inside];xx=xx[inside];u=u[inside];v=v[inside];xyz=p[tri[0]]+u[:,None]*(p[tri[1]]-p[tri[0]])+v[:,None]*(p[tri[2]]-p[tri[0]])
  st,wt=coat_projection(xyz);signal=map_coordinates(detail,[st[:,1]*(detail.shape[0]-1),st[:,0]*(detail.shape[1]-1)],order=1,mode='nearest')
  np.add.at(acc,(yy,xx),signal*wt);np.add.at(weights,(yy,xx),wt)
  protect[yy[wt<1e-4],xx[wt<1e-4]]=True
 mask=(weights>1e-4)&~protect
 field=np.zeros_like(acc);field[mask]=acc[mask]/weights[mask]*np.minimum(1,weights[mask])
 return field,mask,{'texels':int(mask.sum()),'photoPatch':[420,255,630,350],'highPassRms':float(np.sqrt(np.mean(detail**2)))}
def main(source,shape,photo,dest):
 assert sha(source)=='1dcfa3ce6dc6de3c0645460821a5c512b0c4a9094a6057db1c4c50a0438854f9'
 assert sha(shape)=='cb14f7b21a39ac922a482e3b7a313116793948cae0453bac755d52465da6a4e2'
 assert sha(photo)=='e73da7215da6e4b48e1e0d259d139c895d899706809e2782031d53a2e5343a21'
 doc,buf,read=read_glb(source);m=doc['meshes'][0]['primitives'][0];a=m['attributes'];p=read(a['POSITION']);n=read(a['NORMAL']);uv=read(a['TEXCOORD_0']);f=read(m['indices']).reshape(-1,3).astype(int)
 d2,b2,r2=read_glb(shape);q=r2(d2['meshes'][0]['primitives'][0]['attributes']['POSITION'])[:,[2,1,0]]
 funcs,measure=fit_functions(p,q);v=fit_torso(p,*funcs)
 # Transform existing source normals by actual local deformation Jacobian.
 eps=.0001;J=np.stack([(fit_torso(p+np.eye(3)[i]*eps,*funcs)-fit_torso(p-np.eye(3)[i]*eps,*funcs))/(2*eps) for i in range(3)],axis=2)
 newn=np.einsum('nij,nj->ni',np.linalg.inv(J).transpose(0,2,1),n);newn/=np.maximum(np.linalg.norm(newn,axis=1,keepdims=True),1e-12)
 protected=mask_body(p)==0;newn[protected]=n[protected]
 assert np.array_equal(v[protected],p[protected]);assert np.array_equal(v[:,0],p[:,0])
 assert np.isfinite(v).all() and np.isfinite(newn).all() and np.min(np.linalg.det(J))>.4
 # Preserve ears, actual genetic crown roots, skin, UV and animation.
 colour=image_for(doc,buf,0);field,mask,texrep=texture_fields(p,uv,f,photo,len(colour))
 out=colour.copy();out[mask]=np.clip(colour[mask].astype(float)+field[mask,None]*1.40,0,255).round().astype(np.uint8)
 assert np.array_equal(out[~mask],colour[~mask]);append_image(doc,buf,0,out)
 normal=image_for(doc,buf,2);nf,maskn,_=texture_fields(p,uv,f,photo,len(normal))
 gy,gx=np.gradient(gaussian_filter(nf,.5));norm=normal.astype(float)/127.5-1
 strength=.016;norm[...,0]-=gx*strength;norm[...,1]-=gy*strength;norm/=np.maximum(np.linalg.norm(norm,axis=2,keepdims=True),1e-8)
 outn=normal.copy();outn[maskn]=np.clip((norm[maskn]+1)*127.5,0,255).round().astype(np.uint8)
 append_image(doc,buf,2,outn)
 write_accessor(doc,buf,a['POSITION'],v.astype('<f4'),34962);write_accessor(doc,buf,a['NORMAL'],newn.astype('<f4'),34962)
 base=json.loads(source.with_suffix('.json').read_text());base.pop('sha256',None);base.pop('bytes',None)
 report={'revision':'dall-photo-fit-review-11','baselineSha256':sha(source),'referencePhotoSha256':sha(photo),'inferredShapeSha256':sha(shape),'photoLicense':'Public domain worldwide; M&MAinAK; https://commons.wikimedia.org/wiki/File:Ovis_dalli_in_Alaska.jpg','photoFitSections':measure,'modifiedPositionVertices':int(np.count_nonzero(np.linalg.norm(v-p,axis=1)>1e-6)),'maxDisplacementM':float(np.max(np.linalg.norm(v-p,axis=1))),'minimumJacobian':float(np.min(np.linalg.det(J))),'texture':texrep,'changedDiffuseTexels':int(np.count_nonzero(np.any(out!=colour,axis=2))),'changedNormalTexels':int(np.count_nonzero(np.any(outn!=normal,axis=2))),'reviewOnly':True,'visualAcceptance':False,'liveRegistration':False}
 base.update({'originalTextureSkinAndClipsUnchanged':False,'originalGeometryAndMotionUnchanged':False,'sourceClipAndAllNonEarGeometryUnchanged':False,'skinWeightsAndAnimationUnchanged':True,'existingHornRootsFrozen':True});base.update(report);doc['asset']['extras'].update(base);doc['asset']['extras']['candidateRevision']=base['revision'];save(doc,buf,dest);base.update(sha256=sha(dest),bytes=dest.stat().st_size);dest.with_suffix('.json').write_text(json.dumps(base,indent=2)+'\n');print(json.dumps(report,indent=2))
if __name__=='__main__':
 parser=argparse.ArgumentParser();parser.add_argument('source',type=Path);parser.add_argument('shape',type=Path);parser.add_argument('photo',type=Path);parser.add_argument('dest',type=Path);a=parser.parse_args();main(a.source,a.shape,a.photo,a.dest)
