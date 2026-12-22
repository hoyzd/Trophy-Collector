"""Review-only authored serpent meshes and graded slither joints.

Exact-species source references were deeply coiled; this is a newly authored
continuous loft and original procedural texture, not a re-skinned stand-in.
No source binaries or real game registry are modified.
"""
from pathlib import Path
import argparse,io,json,math,struct,hashlib
import numpy as np
from PIL import Image
CONFIG={
 'burmese-python':{'species':'Python bivittatus','lengthM':3.8,'maxRadiusM':.094,'headWidthM':.067,'headHeightM':.037,'seed':1923,'pattern':'saddles','color':[174,145,101],'reference':'https://mint.gg/free-3d-models/burmese-python'},
 'green-anaconda':{'species':'Eunectes murinus','lengthM':4.6,'maxRadiusM':.138,'headWidthM':.084,'headHeightM':.046,'seed':2841,'pattern':'ocelli','color':[99,113,56],'reference':'https://mint.gg/free-3d-models/anaconda'}
}
def smooth(x,a,b):
    t=np.clip((np.asarray(x)-a)/(b-a),0.,1.)
    return t*t*(3-2*t)
def lerp_profile(t,samples):
    return float(np.interp(t,[s[0] for s in samples],[s[1] for s in samples]))
def radius_profile(t,cfg):
    # Tail taper, thick midbody, narrow neck, flattened species-specific head.
    r=cfg['maxRadiusM']
    body=[(0,.015*r),(.02,.11*r),(.10,.35*r),(.26,.71*r),(.49,1*r),(.68,.96*r),(.82,.66*r),(.90,.36*r),(.94,.27*r),(.948,.30*r)]
    if t<=.948:
        w=lerp_profile(t,body)
        return w,w*.88
    w=cfg['headWidthM'];h=cfg['headHeightM']
    if cfg['pattern']=='saddles':
        shape=[(.948,.30*r),(.958,.75*w),(.967,1*w),(.980,.81*w),(.994,.58*w),(.998,.40*w),(1,.085*w)]
    else:
        shape=[(.948,.30*r),(.957,.73*w),(.969,1*w),(.983,.84*w),(.996,.60*w),(1,.10*w)]
    height=[(.948,.30*r*.88),(.958,.90*h),(.97,h),(.986,.77*h),(.997,.59*h),(1,.16*h)]
    return lerp_profile(t,shape),lerp_profile(t,height)
def center_y(t,cfg):
    # Flattened, sliding edge remains above the terrain in the bind pose.
    return radius_profile(t,cfg)[1]+.007*(1-smooth(t,.96,1))
def texture(cfg):
    """Original small-scale reptile pattern atlas; no borrowed source texture."""
    w,h=2048,512;rng=np.random.default_rng(cfg['seed'])
    u=np.linspace(0,1,w,endpoint=False)[None,:];v=np.linspace(0,1,h,endpoint=False)[:,None]
    s=np.clip(u/.94,0,1);a=np.minimum(v,1-v)
    body=np.zeros((h,w,3),float);body[:]=cfg['color']
    body+=np.sin(s*90+v*11)[...,None]*2.2
    # Small differential shading: dark dorsal, pale ventral rows.
    ventral=smooth(a,.32,.49)[...,None]
    body=body*(1-.78*ventral)+np.array([210,195,146])*.78*ventral
    if cfg['pattern']=='saddles':
        saddles=np.full((h,w),8.)
        for i in range(22):
            mid=(i+.35+rng.uniform(-.14,.14))/22
            du=(s-mid)/(rng.uniform(.014,.022));dv=a/(rng.uniform(.19,.25))
            # Angular python diamond/saddle with rugged outline.
            q=np.abs(du)**1.35+np.abs(dv+.13*np.sin(du*3.0))**1.5
            q+=.11*np.sin(s*653+v*53)*np.sin(v*121)
            saddles=np.minimum(saddles,q)
        outer=1-smooth(saddles,1.01,1.11);inner=1-smooth(saddles,.78,.90)
        body=body*(1-outer[...,None])+np.array([52,34,23])*outer[...,None]
        body=body*(1-inner[...,None])+np.array([111,72,39])*inner[...,None]
        sides=np.full((h,w),7.)
        for i in range(23):
            mid=(i+.8+rng.uniform(-.12,.12))/23
            q=((s-mid)/.013)**2+((a-.24)/.055)**2
            sides=np.minimum(sides,q)
        side=1-smooth(sides,.84,1.12);body=body*(1-side[...,None])+np.array([79,52,32])*side[...,None]
    else:
        spots=np.full((h,w),8.)
        for i in range(24):
            mid=(i+.55+rng.uniform(-.25,.25))/24
            # Paired dorsolateral circular dark blotches, offset optional.
            q1=((s-mid)/rng.uniform(.012,.020))**2+((v-rng.uniform(.06,.14))/rng.uniform(.055,.095))**2
            q2=((s-mid+rng.uniform(-.007,.009))/rng.uniform(.012,.021))**2+((v-rng.uniform(.86,.94))/rng.uniform(.055,.092))**2
            spots=np.minimum(spots,np.minimum(q1,q2))
        blotch=1-smooth(spots,.78,1.10);body=body*(1-blotch[...,None])+np.array([23,31,20])*blotch[...,None]
        ocelli=np.full((h,w),9.)
        for i in range(24):
            mid=(i+.15)/24
            ocelli=np.minimum(ocelli,((s-mid)/.010)**2+((a-.27)/.037)**2)
        rim=1-smooth(ocelli,.8,1.2);inner=1-smooth(ocelli,.28,.52)
        body=body*(1-rim[...,None])+[35,42,21]*rim[...,None]
        body=body*(1-inner[...,None])+[161,157,68]*inner[...,None]
    # In the ventral region switch to broad transverse scutes; dorsal scale
    # stagger uses rows of small tapered elliptical scales, with tiny shadows.
    col=s*176;row=v*54
    offset=(np.floor(col)%2)*.5
    sx=(col%1)-.5;sy=((row+offset)%1)-.5
    radial=(sx/.58)**2+(sy/.48)**2
    scale_edge=smooth(radial,.72,1.13);scale_high=(1-radial.clip(0,1))*.08
    scute=np.cos(2*np.pi*s*162);scale_overlay=np.where(a>.35,scute*.065,-scale_edge*.17+scale_high)
    body*=1+scale_overlay[...,None]
    body+=rng.normal(0,1.35,(h,w,1))
    # Species-specific head coloration and jaw line. No random coat score.
    head=smooth(s,.95,.964)[...,None]
    head_col=np.array([133,99,65] if cfg['pattern']=='saddles' else [78,93,44])
    head_skin=head_col[None,None,:]+np.zeros_like(body)
    head_skin=head_skin*(1-.83*ventral)+np.array([205,190,144])*.83*ventral
    stripe=(1-smooth(np.abs(a-.18),.018,.038))*smooth(s,.952,.966)*(1-smooth(s,.992,1))
    head_skin=head_skin*(1-stripe[...,None])+[42,37,24]*stripe[...,None]
    jaw=(1-smooth(np.abs(a-.315),.004,.014))*smooth(s,.956,.966)*(1-smooth(s,.997,1))
    head_skin=head_skin*(1-.82*jaw[...,None])+np.array([52,43,29])*.82*jaw[...,None]
    lip=(1-smooth(np.abs(a-.37),.012,.040))*smooth(s,.956,.969)
    head_skin=head_skin*(1-.20*lip[...,None])+np.array([209,185,137])*.20*lip[...,None]
    head_skin*=1+scale_overlay[...,None]*.55
    body=body*(1-head)+head_skin*head
    # Reserved constant-color texture cells for eyeball, iris, pupil, nostril.
    for lo,hi,colr in [(.95,.962,[34,27,17]),(.963,.974,[169,132,58]),(.975,.986,[9,9,7]),(.987,1.01,[29,23,17])]:
        body[:,int(lo*w):int(hi*w)]=colr
    img=Image.fromarray(body.clip(0,255).astype('uint8'),'RGB');buf=io.BytesIO();img.save(buf,format='JPEG',quality=92,subsampling=0)
    # Original normal texture from a shallow scale relief field, flat eye patches.
    height=np.where(a>.35,(scute+1)*.19,1-scale_edge)*.36
    gy,gx=np.gradient(height);normal=np.stack((-gx*3.8,-gy*3.8,np.ones_like(height)),axis=-1)
    normal/=np.maximum(np.linalg.norm(normal,axis=-1,keepdims=True),1e-8)
    normal[:,int(.95*w):]=[0,0,1]
    normal_img=Image.fromarray(((normal*.5+.5)*255).clip(0,255).astype('uint8'),'RGB')
    normbuf=io.BytesIO();normal_img.save(normbuf,format='PNG',optimize=True)
    return buf.getvalue(),normbuf.getvalue()
def build(name,cfg,out):
    L=cfg['lengthM'];poses=[];points=[];normals=[];uvs=[];indices=[];joints=[];weights=[]
    # Chain order head first, then 33 articulated segments along body to tail.
    stations=[.948,.97]+[.91-i*.91/31 for i in range(32)]
    anchors=[np.array([(t-.5)*L,center_y(t,cfg),0.]) for t in stations]
    def joint_weights(t):
        if t>=stations[0]:
            blend=float(smooth(t,stations[0],stations[1]))
            return (1,0,0,0),(blend,1-blend,0.,0.)
        body=[0]+list(range(2,len(stations)))
        for a,b in zip(body,body[1:]):
            if t>=stations[b]:
                blend=float(smooth(t,stations[b],stations[a]));return (a,b,0,0),(blend,1-blend,0.,0.)
        return (len(stations)-1,0,0,0),(1.,0.,0.,0.)
    def append_vertex(p,n,uv,t):
        jid,w=joint_weights(t);points.append(tuple(p));normals.append(tuple(n));uvs.append(tuple(uv));joints.append(jid);weights.append(w)
    # Extra sampling on the narrow head, 224 profile rings + 26 at head.
    ts=list(np.linspace(0,.948,225))+list(np.linspace(.948,1,27)[1:]);segments=48
    for j,t in enumerate(ts):
        w,h=radius_profile(t,cfg);y0=center_y(t,cfg)
        for k in range(segments+1):
            theta=2*math.pi*k/segments;dy,zz=math.cos(theta),math.sin(theta)
            p=np.array([(t-.5)*L,y0+h*dy,w*zz]);step=.0008;t0=max(0,t-step);t1=min(1,t+step)
            a,b=radius_profile(t0,cfg);c,d=radius_profile(t1,cfg)
            dv=np.array([L*(t1-t0),center_y(t1,cfg)-center_y(t0,cfg)+(d-b)*dy,(c-a)*zz]);around=np.array([0,-h*zz,w*dy])
            n=np.cross(around,dv);n/=max(np.linalg.norm(n),1e-10)
            append_vertex(p,n,(t*.94,k/segments),t)
    for j in range(len(ts)-1):
        for k in range(segments):
            a=j*(segments+1)+k;b=a+segments+1
            indices.extend([a,a+1,b,a+1,b+1,b])
    # Close tiny end rings to avoid open dark caps.
    for j,t in [(0,ts[0]),(len(ts)-1,ts[-1])]:
        i=len(points);append_vertex(((t-.5)*L,center_y(t,cfg),0),((-1 if j==0 else 1),0,0),(t*.94,.2),t)
        base=j*(segments+1)
        for k in range(segments):
            indices.extend([i,base+k+1,base+k] if j==0 else [i,base+k,base+k+1])
    def sph(center,radius,uv_u,t):
        base=len(points)
        for i in range(9):
            p=math.pi*i/8
            for j in range(17):
                a=2*math.pi*j/16;n=np.array([math.cos(p),math.sin(p)*math.cos(a),math.sin(p)*math.sin(a)])
                q=np.array(center)+np.asarray(radius)*n
                append_vertex(q,n,(uv_u,.50),t)
        for i in range(8):
            for j in range(16):
                a=base+i*17+j;b=a+17;indices.extend([a,b,a+1,a+1,b,b+1])
    # Anatomical external eyes, iris and vertical pupil as deliberately
    # separate little surfaces tied to the same head, no procedural antlers.
    t=.972 if name=='burmese-python' else .975;w,h=radius_profile(t,cfg)
    for side in (-1,1):
        eye=np.array([(t-.5)*L,center_y(t,cfg)+h*.40,side*w*.83]);r=cfg['headWidthM']*.15
        sph(eye,(r*.87,r,r*.73),.956,t)
        eye[2]+=side*r*.58;sph(eye,(r*.64,r*.80,r*.23),.968,t)
        eye[2]+=side*r*.23;sph(eye,(r*.23,r*.67,r*.07),.98,t)
        tnost=.990;wn,hn=radius_profile(tnost,cfg)
        nost=np.array([(tnost-.5)*L,center_y(tnost,cfg)+hn*.32,side*wn*.88]);sph(nost,(r*.28,r*.17,r*.17),.994,tnost)
    # Embedded GLB packing, all joints named and inverse-bind matrices exact.
    data=bytearray();views=[];accessors=[]
    def view(raw):
        data.extend(bytes(-len(data)%4));off=len(data);data.extend(raw);views.append(dict(buffer=0,byteOffset=off,byteLength=len(raw)));return len(views)-1
    def put(rows,dtype,kind,bounds=False):
        a=np.asarray(rows,dtype=np.dtype(dtype));raw=a.tobytes();v=view(raw);dim={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4,'MAT4':16}[kind]
        acc=dict(bufferView=v,componentType={'<f4':5126,'<u2':5123,'u1':5121}[dtype],count=len(a),type=kind)
        if bounds:acc.update(min=a.reshape(-1,dim).min(0).tolist(),max=a.reshape(-1,dim).max(0).tolist())
        accessors.append(acc);return len(accessors)-1
    attrs={'POSITION':put(points,'<f4','VEC3',True),'NORMAL':put(normals,'<f4','VEC3'),'TEXCOORD_0':put(uvs,'<f4','VEC2'),'JOINTS_0':put(joints,'u1','VEC4'),'WEIGHTS_0':put(weights,'<f4','VEC4')}
    face_indices=put(indices,'<u2','SCALAR');nodes=[];inv=[]
    for k,p in enumerate(anchors):
        origin=anchors[0] if k in (1,2) else anchors[k-1] if k else np.zeros(3);node=dict(name='AxialRoot' if k==0 else 'Head' if k==1 else 'Vertebra%02d'%k,translation=(p-origin).tolist())
        if k==0:node['children']=[1,2]
        elif k>=2 and k+1<len(anchors):node['children']=[k+1]
        nodes.append(node);inv.append((1,0,0,0,0,1,0,0,0,0,1,0,-p[0],-p[1],-p[2],1))
    inverse=put(inv,'<f4','MAT4');nodes.append(dict(name='Skin',mesh=0,skin=0))
    base_tex,normal_tex=texture(cfg);tex=view(base_tex);normal_map=view(normal_tex);animations=[]
    # Relative yaw wave along chain; root position unchanged and exact loop
    # endpoints. This is a locomotion candidate, not physical terrain contact.
    for clip,seconds,amp in [('Idle',3.2,.012),('Slither',1.75,.11),('Swim',1.35,.16),('Alert',2.3,.023)]:
        times=[(seconds*j/48,) for j in range(49)];timeline=put(times,'<f4','SCALAR',True);samplers=[];channels=[]
        for k in range(len(anchors)):
            q=[]
            for j in range(49):
                phi=2*math.pi*j/48
                wave=amp*math.sin(phi-k*.52)*(0.40+0.6*k/(len(anchors)-1))
                if k==0:wave=amp*.15*math.sin(phi)
                if k==1:
                    yaw=.018*math.sin(phi);pitch=.32 if clip=='Alert' else .04+.012*math.sin(phi+.6)
                    # Pitch about world Z (separate Head child); yaw about Y.
                    cy,sy=math.cos(yaw/2),math.sin(yaw/2);cz,sz=math.cos(pitch/2),math.sin(pitch/2)
                    q.append((sy*sz,sy*cz,cy*sz,cy*cz))
                else:q.append((0,math.sin(wave/2),0,math.cos(wave/2)))
            q[-1]=q[0];oi=put(q,'<f4','VEC4');samplers.append(dict(input=timeline,output=oi,interpolation='LINEAR'));channels.append(dict(sampler=k,target=dict(node=k,path='rotation')))
        animations.append(dict(name=clip,samplers=samplers,channels=channels))
    data.extend(bytes(-len(data)%4))
    doc=dict(asset=dict(version='2.0',generator='Trophy Collector staged authored serpents',extras=dict(species=cfg['species'],provenance='original procedural loft, skin and texture; source references not incorporated',reference=cfg['reference'],review='PROVISIONAL: NOT FOR LIVE GAME')),
             scene=0,scenes=[dict(nodes=[0,len(anchors)])],nodes=nodes,skins=[dict(joints=list(range(len(anchors))),inverseBindMatrices=inverse,skeleton=0)],
             meshes=[dict(name=name,primitives=[dict(attributes=attrs,indices=face_indices,material=0)])],materials=[dict(pbrMetallicRoughness=dict(baseColorTexture=dict(index=0),metallicFactor=0.0,roughnessFactor=.83),normalTexture=dict(index=1,scale=.48),doubleSided=False)],textures=[dict(source=0),dict(source=1)],images=[dict(bufferView=tex,mimeType='image/jpeg'),dict(bufferView=normal_map,mimeType='image/png')],animations=animations,accessors=accessors,bufferViews=views,buffers=[dict(byteLength=len(data))])
    header=json.dumps(doc,separators=(',',':')).encode();header+=b' '*(-len(header)%4)
    output=struct.pack('<4sIII4s',b'glTF',2,28+len(header)+len(data),len(header),b'JSON')+header+struct.pack('<I4s',len(data),b'BIN\0')+data
    out.write_bytes(output)
    print(name,len(points),'vertices',len(indices)//3,'triangles',len(anchors),'joints',len(output),'bytes',hashlib.sha256(output).hexdigest(),flush=True)
def main():
    p=argparse.ArgumentParser();p.add_argument('output',type=Path);args=p.parse_args();args.output.mkdir(parents=True,exist_ok=True)
    for name,cfg in CONFIG.items():build(name,cfg,args.output/(name+'.glb'))
if __name__=='__main__':main()
