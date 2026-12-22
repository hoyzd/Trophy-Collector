"""Render actual skinned vertices at sampled gait frames using equal axis scales.

Review artifacts only. The CPU renderer samples the original texture, and
the numerical report flags stretching/ground penetration for visual review.
"""
import io,json,math,struct,sys
from pathlib import Path
import numpy as np
from PIL import Image,ImageDraw
root=Path(sys.argv[1])
out=root/'pose-review';out.mkdir(exist_ok=True)
profiles=json.loads((Path(__file__).parent/'sources.json').read_text())
def load(path):
    data=path.read_bytes();n=struct.unpack_from('<I',data,12)[0]
    return json.loads(data[20:20+n]),data[28+n:]
def rotation(q):
    x,y,z,w=q
    return np.array([[1-2*(y*y+z*z),2*(x*y-w*z),2*(x*z+w*y)],
                     [2*(x*y+w*z),1-2*(x*x+z*z),2*(y*z-w*x)],
                     [2*(x*z-w*y),2*(y*z+w*x),1-2*(x*x+y*y)]])
def inspect(name):
    doc,blob=load(root/(name+'.glb'))
    def raw(index):
        v=doc['bufferViews'][index];start=v.get('byteOffset',0)
        return blob[start:start+v['byteLength']]
    def read(i):
        a=doc['accessors'][i];v=doc['bufferViews'][a['bufferView']]
        n={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4,'MAT4':16}[a['type']]
        d=np.dtype({5121:'u1',5123:'<u2',5125:'<u4',5126:'<f4'}[a['componentType']])
        return np.ndarray((a['count'],n),dtype=d,buffer=raw(a['bufferView']),offset=a.get('byteOffset',0),strides=(v.get('byteStride',n*d.itemsize),d.itemsize)).copy()
    mesh=doc['meshes'][0]['primitives'][0];attrs=mesh['attributes']
    p=read(attrs['POSITION']).astype(float);uv=read(attrs['TEXCOORD_0'])
    faces=read(mesh['indices']).reshape(-1,3).astype(int)
    indices=read(attrs['JOINTS_0']).astype(int);weights=read(attrs['WEIGHTS_0'])
    joints=doc['skins'][0]['joints'];inv=read(doc['skins'][0]['inverseBindMatrices']).reshape(-1,4,4).transpose(0,2,1)
    nodes=doc['nodes'];parents={child:i for i,node in enumerate(nodes) for child in node.get('children',[])}
    hp=np.column_stack((p,np.ones(len(p))))
    mat=doc['materials'][mesh.get('material',0)]['pbrMetallicRoughness']
    tex=doc['textures'][mat['baseColorTexture']['index']]['source']
    texture=np.asarray(Image.open(io.BytesIO(raw(doc['images'][tex]['bufferView']))).convert('RGB'))
    centers=uv[faces].mean(axis=1)
    colors=texture[np.clip((centers[:,1]*texture.shape[0]).astype(int),0,texture.shape[0]-1),np.clip((centers[:,0]*texture.shape[1]).astype(int),0,texture.shape[1]-1)].astype(float)
    def pose(clip=None,frame=0):
        rotations={}
        if clip:
            for c in clip['channels']:
                target=c['target'];sampler=clip['samplers'][c['sampler']]
                if target['path']=='rotation':rotations[target['node']]=read(sampler['output'])[frame]
        global_m={}
        def world(i):
            if i not in global_m:
                m=np.eye(4);m[:3,3]=nodes[i].get('translation',[0,0,0])
                m[:3,:3]=rotation(rotations.get(i,nodes[i].get('rotation',[0,0,0,1])))
                global_m[i]=world(parents[i])@m if i in parents else m
            return global_m[i]
        matrices=np.stack([world(i) for i in joints])@inv
        result=np.zeros((len(p),3))
        for k in range(4):
            result+=np.einsum('nij,nj->ni',matrices[indices[:,k]],hp)[:,:3]*weights[:,k,None]
        return result
    walk=next((c for c in doc['animations'] if c['name'] in ('Walk','Hop')),None)
    extra='Display' if 'fan' in profiles[name] else 'Swim'; swim=next(c for c in doc['animations'] if c['name']==extra)
    samples=[('Neutral side',pose(),0,0),('Neutral overhead',pose(),0,-math.pi/2),
             ('Neutral oblique',pose(),.50,-.35),('Walk 0/24',pose(walk,0),0,-.20),
             ('Walk 6/24',pose(walk,6),0,-.20),('Walk 12/24 overhead',pose(walk,12),0,-math.pi/2),
             (extra+' 0/24 overhead',pose(swim,0),0,-math.pi/2),(extra+' 6/24',pose(swim,6),.30,-.35),
             (extra+' 12/24 overhead',pose(swim,12),0,-math.pi/2)]
    edges=np.concatenate([faces[:,[0,1]],faces[:,[1,2]],faces[:,[2,0]]])
    rest=np.linalg.norm(p[edges[:,0]]-p[edges[:,1]],axis=1)
    keep=rest>max(1e-5,np.ptp(p[:,0])*.0005)
    worst=0;ground=0
    clip_metrics={}
    # Evaluate every frame of every motion clip, not only the four rendered
    # samples. A clean walk cannot hide a broken run or alert pose.
    for clip in doc['animations']:
        worst_clip=1.;lowest=0.
        for frame in range(25):
            v=pose(clip,frame)
            ratio=np.linalg.norm(v[edges[:,0]]-v[edges[:,1]],axis=1)[keep]/rest[keep]
            worst_clip=max(worst_clip,float(np.percentile(np.maximum(ratio,1/np.maximum(ratio,1e-9)),99)))
            lowest=min(lowest,float(v[:,1].min()))
        clip_metrics[clip['name']]={'edgeStretchP99':round(worst_clip,3),'lowestVertexM':round(lowest,4),
            'requiresRepair':worst_clip>1.6 or lowest<-.025}
    width,height=340,220;sheet=Image.new('RGB',(width*3,height*3+35),(25,31,32));d=ImageDraw.Draw(sheet)
    d.text((10,10),name+' — ACTUAL MESH / NOT APPROVED',fill=(230,235,230))
    transformed=[]
    for label,verts,yaw,pitch in samples:
        c,s=math.cos(yaw),math.sin(yaw);cp,sp=math.cos(pitch),math.sin(pitch)
        xx=verts[:,0]*c+verts[:,2]*s;zz0=-verts[:,0]*s+verts[:,2]*c
        yy=verts[:,1]*cp+zz0*sp;zz=-verts[:,1]*sp+zz0*cp
        transformed.append((label,verts,xx,yy,zz))
    scale=min((width-30)/max(np.ptp(t[2]) for t in transformed),(height-45)/max(np.ptp(t[3]) for t in transformed))
    for i,(label,verts,xx,yy,zz) in enumerate(transformed):
        ratio=np.linalg.norm(verts[edges[:,0]]-verts[edges[:,1]],axis=1)[keep]/rest[keep]
        worst=max(worst,float(np.percentile(np.maximum(ratio,1/np.maximum(ratio,1e-9)),99)))
        ground=min(ground,float(verts[:,1].min()))
        x0=(i%3)*width;y0=(i//3)*height+35
        cx=(xx.min()+xx.max())/2;cy=(yy.min()+yy.max())/2
        coords=np.column_stack((x0+width/2+(xx-cx)*scale,y0+height/2+10-(yy-cy)*scale))
        v=verts[faces];norm=np.cross(v[:,1]-v[:,0],v[:,2]-v[:,0])
        norm/=np.maximum(np.linalg.norm(norm,axis=1)[:,None],1e-12)
        light=.56+.44*np.abs(norm@np.array([.28,.83,.48]))
        shaded=np.clip(colors*light[:,None],0,255).astype(int)
        for f in np.argsort(zz[faces].mean(axis=1)):
            pts=[tuple(coords[j]) for j in faces[f]]
            d.polygon(pts,fill=tuple(shaded[f]))
        d.text((x0+10,y0+5),label,fill=(230,235,230))
    sheet.save(out/(name+'.png'))
    return {'species':name,'status':'pose-review-required','edgeStretchP99':round(worst,3),'lowestVertexM':round(ground,4),'bindHeightM':round(float(np.ptp(p[:,1])),3),'bindProjectedLengthM':round(float(np.ptp(p[:,0])),3),'locomotionClip':walk['name'] if walk else None,'clipMetrics':clip_metrics,
        'sourceReplacementRequired':bool(profiles[name].get('sourceReplacementRequired')),
        'releaseReady':False,'numericRepairFlag':any(c['requiresRepair'] for c in clip_metrics.values()) or walk is None or bool(profiles[name].get('sourceReplacementRequired'))}
rows=[]
for name in profiles:
    result=inspect(name);rows.append(result);print(json.dumps(result),flush=True)
(out/'pose-report.json').write_text(json.dumps(rows,indent=2))
