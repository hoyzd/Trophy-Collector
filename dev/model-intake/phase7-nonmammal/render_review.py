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
if '--serpents' in sys.argv:
    sys.path.insert(0,str(Path(__file__).parent.parent/'phase7-serpents'))
    from build_serpents import CONFIG as profiles
elif '--dusky-grouse' in sys.argv:
    profiles={'dusky-grouse-male':{},'dusky-grouse-female':{}}
elif '--eastern-hen' in sys.argv:
    profiles={'eastern-turkey-hen':{}}
elif '--eastern-turkey' in sys.argv:
    profiles={'eastern-wild-turkey':{'fan':True}}
elif '--flightless' in sys.argv:
    profiles={'australian-emu':{}}
else:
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
        rotations={};translations={};scales={}
        if clip:
            for c in clip['channels']:
                target=c['target'];sampler=clip['samplers'][c['sampler']]
                if target['path']=='rotation':rotations[target['node']]=read(sampler['output'])[frame]
                elif target['path']=='translation':translations[target['node']]=read(sampler['output'])[frame]
                elif target['path']=='scale':scales[target['node']]=read(sampler['output'])[frame]
        global_m={}
        def world(i):
            if i not in global_m:
                m=np.eye(4);m[:3,3]=translations.get(i,nodes[i].get('translation',[0,0,0]))
                m[:3,:3]=rotation(rotations.get(i,nodes[i].get('rotation',[0,0,0,1])))@np.diag(scales.get(i,nodes[i].get('scale',[1,1,1])))
                global_m[i]=world(parents[i])@m if i in parents else m
            return global_m[i]
        matrices=np.stack([world(i) for i in joints])@inv
        result=np.zeros((len(p),3))
        for k in range(4):
            result+=np.einsum('nij,nj->ni',matrices[indices[:,k]],hp)[:,:3]*weights[:,k,None]
        return result
    walk=next((c for c in doc['animations'] if c['name'] in ('Walk','Hop','Slither')),None)
    extra='Peck' if '--eastern-hen' in sys.argv else 'Fly' if '--dusky-grouse' in sys.argv else 'Run' if '--flightless' in sys.argv else 'Display' if 'fan' in profiles[name] else 'Swim'; swim=next(c for c in doc['animations'] if c['name']==extra)
    frames=len(read(walk['samplers'][0]['input']));quarter=(frames-1)//4;half=(frames-1)//2
    move=walk['name']
    samples=[('Neutral side',pose(),0,0),('Neutral overhead',pose(),0,-math.pi/2),
             ('Neutral oblique',pose(),.50,-.35),(move+' start',pose(walk,0),0,-.20),
             (move+' quarter',pose(walk,quarter),0,-.20),(move+' half overhead',pose(walk,half),0,-math.pi/2),
             (extra+' start overhead',pose(swim,0),0,-math.pi/2),(extra+' quarter',pose(swim,quarter),.30,-.35),
             (extra+' half overhead',pose(swim,half),0,-math.pi/2)]
    if '--eastern-hen' in sys.argv:
        idle=next(c for c in doc['animations'] if c['name']=='Idle');alert=next(c for c in doc['animations'] if c['name']=='Alert')
        samples=[('Hen folded side',pose(idle,0),0,0),('Hen rear',pose(idle,0),-1.0,-.15),('Hen head and body',pose(idle,0),.8,-.1),('Walk side',pose(walk,0),0,0),('Walk opposite',pose(walk,quarter),.4,-.12),('Alert head',pose(alert,quarter),0,0),('Peck quarter',pose(swim,quarter),.2,-.15),('Peck alternate',pose(swim,half),.5,-.15),('Hen front',pose(idle,0),1.2,-.15)]
    if '--eastern-turkey' in sys.argv:
        idle=next(c for c in doc['animations'] if c['name']=='Idle')
        samples=[('Folded idle side',pose(idle,0),0,0),('Folded overhead',pose(idle,0),0,-math.pi/2),
                 ('Folded oblique',pose(idle,0),.68,-.22),('Walk start',pose(walk,0),0,-.15),
                 ('Walk quarter',pose(walk,quarter),.50,-.17),('Walk opposite',pose(walk,half),-.64,-.20),
                 ('Display front oblique',pose(swim,quarter),1.1,-.05),('Display rear oblique',pose(swim,quarter),-1.1,-.15),('Display side',pose(swim,quarter),0,0)]
    if '--dusky-grouse' in sys.argv:
        idle=next(c for c in doc['animations'] if c['name']=='Idle');display=next(c for c in doc['animations'] if c['name']==('Display' if name.endswith('male') and not name.endswith('female') else 'Alert'))
        samples=[('Folded side',pose(idle,0),0,0),('Folded oblique',pose(idle,0),.6,-.25),('Walk',pose(walk,quarter),.5,-.12),(display['name'],pose(display,0),0,-.1),(display['name']+' front',pose(display,quarter),1.1,-.1),(display['name']+' rear',pose(display,half),-1.1,-.2),('Fly high front',pose(swim,0),1.4,-.1),('Fly overhead glide',pose(swim,quarter),0,-math.pi/2),('Fly low front',pose(swim,half),1.4,-.10)]
    edges=np.concatenate([faces[:,[0,1]],faces[:,[1,2]],faces[:,[2,0]]])
    rest=np.linalg.norm(p[edges[:,0]]-p[edges[:,1]],axis=1)
    keep=rest>max(1e-5,np.ptp(p[:,0])*.0005)
    if '--dusky-grouse' in sys.argv:
        # Intentional display-sac scale reveal is not a skin stretch defect.
        sacs=[i for i,j in enumerate(joints) if nodes[j]['name'].startswith('AirSac')]
        if sacs:
            sac=np.any(np.isin(indices,sacs)&(weights>.95),axis=1);keep=keep&~sac[edges].any(axis=1)
    worst=0;ground=0
    clip_metrics={}
    # Evaluate every frame of every motion clip, not only the four rendered
    # samples. A clean walk cannot hide a broken run or alert pose.
    for clip in doc['animations']:
        worst_clip=1.;lowest=0.
        for frame in range(len(read(clip['samplers'][0]['input']))):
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
    if '--serpents' in sys.argv:
        # Detailed species head/eyes and dorsal pattern in actual pose.
        # Keep the full mesh in the painter and clip projection naturally.
        detail=Image.new('RGB',(1020,660),(25,31,32));dd=ImageDraw.Draw(detail)
        alert=next(c for c in doc['animations'] if c['name']=='Alert')
        for i,(label,verts,theta,pitch) in enumerate([
                ('Head side',pose(),0,0),('Head dorsal',pose(),0,-math.pi/2),
                ('Alert oblique',pose(alert,12),.22,-.62),
                ('Midbody scales side',pose(),0,0),('Midbody dorsal',pose(),0,-math.pi/2),
                ('Midbody oblique',pose(),.3,-.6)]):
            left=i%3*340;top=i//3*330
            c,s=math.cos(theta),math.sin(theta);cp,sp=math.cos(pitch),math.sin(pitch)
            x=verts[:,0]*c+verts[:,2]*s;z0=-verts[:,0]*s+verts[:,2]*c
            y=verts[:,1]*cp+z0*sp;z=-verts[:,1]*sp+z0*cp
            bind_region=p[:,0]>p[:,0].max()-.28 if i<3 else np.abs(p[:,0])<.22
            selected=faces[bind_region[faces].all(1)]
            fmask=bind_region[faces].all(1)
            inds=np.flatnonzero(bind_region)
            scale=min(300/max(np.ptp(x[inds]),1e-8),265/max(np.ptp(y[inds]),1e-8))
            cx=(x[inds].min()+x[inds].max())/2;cy=(y[inds].min()+y[inds].max())/2
            coords=np.column_stack((left+170+(x-cx)*scale,top+175-(y-cy)*scale))
            v3=verts[selected];norm=np.cross(v3[:,1]-v3[:,0],v3[:,2]-v3[:,0])
            norm/=np.maximum(np.linalg.norm(norm,axis=1)[:,None],1e-12)
            shade=.56+.44*np.abs(norm@np.array([.28,.83,.48]));marked=np.clip(colors[fmask]*shade[:,None],0,255).astype(int)
            for f in np.argsort(z[selected].mean(axis=1)):
                dd.polygon([tuple(coords[j]) for j in selected[f]],fill=tuple(marked[f]))
            dd.text((left+8,top+8),label+' — actual mesh',fill=(230,235,230))
        detail.save(out/(name+'-detail.png'))
    return {'species':name,'status':'pose-review-required','edgeStretchP99':round(worst,3),'lowestVertexM':round(ground,4),'bindHeightM':round(float(np.ptp(p[:,1])),3),'bindProjectedLengthM':round(float(np.ptp(p[:,0])),3),'locomotionClip':walk['name'] if walk else None,'clipMetrics':clip_metrics,
        'sourceReplacementRequired':bool(profiles[name].get('sourceReplacementRequired')),
        'releaseReady':False,'numericRepairFlag':any(c['requiresRepair'] for c in clip_metrics.values()) or walk is None or bool(profiles[name].get('sourceReplacementRequired'))}
rows=[]
for name in profiles:
    result=inspect(name);rows.append(result);print(json.dumps(result),flush=True)
(out/'pose-report.json').write_text(json.dumps(rows,indent=2))
