"""Render actual skinned vertices at sampled gait frames using equal axis scales.

Review artifacts only. The CPU renderer samples the original texture, and
the numerical report flags stretching/ground penetration for visual review.
"""
import io,json,math,struct,sys
from pathlib import Path
import numpy as np
from PIL import Image,ImageDraw
root=Path(sys.argv[1] if len(sys.argv)>1 else 'candidate-output')/'animated-candidates'
out=root.parent/'pose-review';out.mkdir(exist_ok=True)
profiles=json.loads((Path(__file__).parent/'expansion-rig-landmarks.json').read_text())
if '--hornless-goat' in sys.argv[2:]:
    root=root.parent/'trophy-reconstruction';out=root
    profiles={'mountain-goat-hornless':profiles['mountain-goat'],'wild-boar-tuskless':profiles['wild-boar'],'dall-sheep-hornless':profiles['dall-sheep'],'bighorn-sheep-hornless':profiles['bighorn-sheep']}
closeup='--socket-closeup' in sys.argv[2:]
if closeup:
    out=out/'socket-closeups';out.mkdir(exist_ok=True)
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
    samples=[('Bind pose',pose(),0),('Three-quarter',pose(),.52)]
    samples.extend((f"{walk['name']} {i}/24",pose(walk,i),0) for i in [0,6,12,18]) if walk else samples.extend((f'Alert {i}/24',pose(doc['animations'][-1],i),0) for i in [0,6,12,18])
    edges=np.concatenate([faces[:,[0,1]],faces[:,[1,2]],faces[:,[2,0]]])
    rest=np.linalg.norm(p[edges[:,0]]-p[edges[:,1]],axis=1)
    keep=rest>max(1e-5,np.ptp(p[:,0])*.0005)
    worst=0;ground=0
    clip_metrics={}
    # Distinguish deformation of visible limb/body surfaces from densely
    # tessellated horns or tail, which can dilute a whole-mesh percentile.
    midpoint=p[edges].mean(axis=1)
    extent=np.ptp(p,axis=0);lo=p.min(axis=0)
    rel=(midpoint-lo)/np.maximum(extent,1e-8)
    zones={'hindLimb':(rel[:,0]<.46)&(rel[:,1]<.42),'foreLimb':(rel[:,0]>=.46)&(rel[:,1]<.42),
       'head':(rel[:,0]>.72)&(rel[:,1]>.48),'body':(rel[:,0]>=.22)&(rel[:,0]<=.72)&(rel[:,1]>.38)}

    # Evaluate every frame of every motion clip, not only the four rendered
    # samples. A clean walk cannot hide a broken run or alert pose.
    for clip in doc['animations']:
        worst_clip=1.;lowest=0.;by_zone={name:1. for name in zones};worst_zone_edge={}
        for frame in range(25):
            v=pose(clip,frame)
            ratio_all=np.linalg.norm(v[edges[:,0]]-v[edges[:,1]],axis=1)/np.maximum(rest,1e-12)
            ratio=np.maximum(ratio_all,1/np.maximum(ratio_all,1e-9))
            worst_clip=max(worst_clip,float(np.percentile(ratio[keep],99)))
            for zone_name,zone in zones.items():
                sel=keep&zone
                if np.count_nonzero(sel)>10:
                    q=float(np.percentile(ratio[sel],99))
                    if q>by_zone[zone_name]:
                        by_zone[zone_name]=q
                        ids=np.flatnonzero(sel);k=ids[np.argsort(ratio[ids])[int((len(ids)-1)*.99)]]
                        worst_zone_edge[zone_name]={'frame':frame,'midpointM':[round(x,4) for x in midpoint[k]],
                          'restEdgeM':round(float(rest[k]),6),'ratio':round(float(ratio[k]),3)}
            lowest=min(lowest,float(v[:,1].min()))
        clip_metrics[clip['name']]={'edgeStretchP99':round(worst_clip,3),'lowestVertexM':round(lowest,4),
            'requiresRepair':worst_clip>1.6 or lowest<-.025,'zoneStretchP99':{name:round(v,3) for name,v in by_zone.items()},'requiresZoneReview':any(v>1.6 for v in by_zone.values()),'diagnosticEdges':worst_zone_edge}
    width,height=340,220;sheet=Image.new('RGB',(width*3,height*2+35),(25,31,32));d=ImageDraw.Draw(sheet)
    d.text((10,10),name+' — ACTUAL MESH / NOT APPROVED',fill=(230,235,230))
    extent=max(np.ptp(p[:,0]),np.ptp(p[:,1]))*1.28
    scale=(width-30)/extent
    scale=min(scale,(height-45)/(np.ptp(p[:,1])*1.35))
    if closeup:
        roots=np.array(doc['asset']['extras']['reviewRootsMeters']);focus=roots.mean(axis=0)
        focus[1]-=.035;scale=(height-45)/.30
    for i,(label,verts,angle) in enumerate(samples):
        ratio=np.linalg.norm(verts[edges[:,0]]-verts[edges[:,1]],axis=1)[keep]/rest[keep]
        worst=max(worst,float(np.percentile(np.maximum(ratio,1/np.maximum(ratio,1e-9)),99)))
        ground=min(ground,float(verts[:,1].min()))
        x0=(i%3)*width;y0=(i//3)*height+35
        c,s=math.cos(angle),math.sin(angle)
        xx=verts[:,0]*c+verts[:,2]*s;zz=-verts[:,0]*s+verts[:,2]*c
        floor=y0+height-25
        if closeup:
            focus_x=focus[0]*c+focus[2]*s
            coords=np.column_stack((x0+width/2+(xx-focus_x)*scale,y0+height/2-(verts[:,1]-focus[1])*scale))
        else:
            coords=np.column_stack((x0+width/2+xx*scale,floor-verts[:,1]*scale))
            d.line((x0+10,floor,x0+width-10,floor),fill=(92,105,102))
        v=verts[faces];norm=np.cross(v[:,1]-v[:,0],v[:,2]-v[:,0])
        norm/=np.maximum(np.linalg.norm(norm,axis=1)[:,None],1e-12)
        light=.56+.44*np.abs(norm@np.array([.28,.83,.48]))
        shaded=np.clip(colors*light[:,None],0,255).astype(int)
        if closeup:
            tile=Image.new('RGB',(width,height),(25,31,32));td=ImageDraw.Draw(tile)
            for f in np.argsort(zz[faces].mean(axis=1)):
                pts=[tuple(coords[j]-np.array([x0,y0])) for j in faces[f]]
                td.polygon(pts,fill=tuple(shaded[f]))
            sheet.paste(tile,(x0,y0))
        else:
            for f in np.argsort(zz[faces].mean(axis=1)):
                pts=[tuple(coords[j]) for j in faces[f]]
                d.polygon(pts,fill=tuple(shaded[f]))
        d.text((x0+10,y0+5),label,fill=(230,235,230))
    sheet.save(out/(name+'.png'))
    return {'species':name,'status':'pose-review-required','edgeStretchP99':round(worst,3),'lowestVertexM':round(ground,4),'sourceHeightM':round(float(np.ptp(p[:,1])),3),'sourceLengthM':round(float(np.ptp(p[:,0])),3),'locomotionClip':walk['name'] if walk else None,'clipMetrics':clip_metrics,
        'sourceReplacementRequired':bool(profiles[name].get('sourceReplacementRequired')),
        'requiresZoneReview':any(c['requiresZoneReview'] for c in clip_metrics.values()),
        'requiresRepair':any(c['requiresRepair'] for c in clip_metrics.values()) or walk is None or bool(profiles[name].get('sourceReplacementRequired'))}
rows=[]
for name in profiles:
    result=inspect(name);rows.append(result);print(json.dumps(result),flush=True)
(out/'pose-report.json').write_text(json.dumps(rows,indent=2))
