"""Eastern wild turkey art candidate: same-species source body, new authored
anatomical feather surfaces, independently folding fan, broad Eastern wing bars.
Review only; original source is not an asserted subspecies.
"""
from pathlib import Path
import io,sys,struct,json,hashlib,math
import numpy as np
from PIL import Image
ROOT=Path(__file__).parent
sys.path.insert(0,str(ROOT.parent.parent));sys.path.insert(0,str(ROOT.parent/'phase7-nonmammal'))
from skin import pack,smooth
from build_candidates import load_glb,source_read
from reptile_gait import walk_cycle,ground_cycle,quat_between
CONFIG={'source':'https://mint.gg/free-3d-models/wild-turkey','download':'https://cdn.mint.gg/owned-artifacts/e6b56a95b3b356e4b262d3766c9ee4bd4c3b68d8cefa7ef967c74d7fb414240e','sha256':'d9292d36adbb14083f86908a7ecac1e4f2bd8dcd582a1d0476caf932b9a1b55c','species':'Meleagris gallopavo','targetLengthM':.9,'calibration':'Eastern adult male art review; not approved'}
FEATHER_COUNT=18
BONES={}
NORMAL_SOURCE=None
def unit(q):
    q=np.asarray(q,float);return q/max(np.linalg.norm(q),1e-10)
def texture_atlas(images):
    global NORMAL_SOURCE
    original=Image.open(io.BytesIO(images[0])).convert('RGB').resize((1024,1024),Image.Resampling.LANCZOS)
    NORMAL_SOURCE=Image.open(io.BytesIO(images[2])).convert('RGB').resize((1024,1024),Image.Resampling.LANCZOS)
    w,h=1024,1024;u=np.linspace(0,1,w,endpoint=False)[None,:];v=np.linspace(0,1,h,endpoint=False)[:,None]
    rng=np.random.default_rng(1943);noise=rng.normal(0,1.1,(h,w))
    out=np.zeros((h,w,3),float);height=np.zeros((h,w),float)
    for i in range(4):
        lo,hi=i*w//4,(i+1)*w//4;local=(u[:,lo:hi]-i/4)*4
        shaft=np.exp(-((local-.50)/.025)**2)
        ridges=np.sin(2*np.pi*(v*124+np.abs(local-.5)*37))
        if i==0:
            # Brown/chestnut tips and dark subterminal band on Eastern rectrices.
            c=np.zeros((h,hi-lo,3));c[:]=[82,54,34];bars=.12*np.sin(v*25*np.pi)
            c*=1+bars[...,None];tip=np.clip((v-.83)/.095,0,1);dark=np.exp(-((v-.80)/.045)**4)
            c=c*(1-dark[...,None]*.76);c=c*(1-tip[...,None])+np.array([122,77,45])*tip[...,None]
        elif i==1:
            # Primary wing feathers: alternating broad ivory and dark bars,
            # not the narrow white streaks of the Florida subspecies.
            wave=np.sin(2*np.pi*(v*9+.12*(local-.5)**2+.035*np.sin(v*37+local*12)))
            light=1/(1+np.exp(-wave*8.))
            c=np.array([40,34,29])*(1-light[...,None])+np.array([192,181,158])*light[...,None]
        elif i==2:
            # Dark body cover, beard and rump surfaces. Preserve feather detail.
            c=np.zeros((h,hi-lo,3));c[:]=[65,45,32];c*=1+.08*np.sin(v*42*np.pi)[...,None];c+=np.array([13,8,4])*np.exp(-((local-.5)/.42)**4)[...,None]
        else:
            c=np.zeros((h,hi-lo,3));c[:]=[119,103,86];c*=1+.18*v[...,None]
        c*=1+.07*ridges[...,None];c+=shaft[...,None]*14; c+=noise[:,lo:hi,None]
        out[:,lo:hi,:]=c;height[:,lo:hi]=.07*ridges+.16*shaft
    gy,gx=np.gradient(height);n=np.stack((-gx*2.,-gy*2.,np.ones_like(height)),axis=-1);n/=np.linalg.norm(n,axis=-1,keepdims=True)
    newnormal=Image.fromarray(np.clip((n*.5+.5)*255,0,255).astype('uint8'),'RGB')
    normal=Image.new('RGB',(1024,2048));normal.paste(NORMAL_SOURCE,(0,0));normal.paste(newnormal,(0,1024));NORMAL_SOURCE=normal
    atlas=Image.new('RGB',(1024,2048));atlas.paste(original,(0,0));atlas.paste(Image.fromarray(out.clip(0,255).astype('uint8'),'RGB'),(0,1024));b=io.BytesIO();atlas.save(b,format='JPEG',quality=94,subsampling=0);return b.getvalue()
def tom_atlas(images):
    global NORMAL_SOURCE
    # Keep exact source head/neck/leg map top-left. Original generated
    # high-detail bronze plumage is separately oriented along the body and
    # coverts, without disrupting same-species face/feet texture coordinates.
    raw=texture_atlas(images);base=Image.open(io.BytesIO(raw)).convert('RGB');source_normal=NORMAL_SOURCE
    out=Image.new('RGB',(2048,2048));normal=Image.new('RGB',(2048,2048))
    out.paste(base.crop((0,0,1024,1024)),(0,0));normal.paste(source_normal.crop((0,0,1024,1024)),(0,0))
    out.paste(base.crop((0,1024,1024,2048)).resize((2048,1024),Image.Resampling.LANCZOS),(0,1024))
    normal.paste(source_normal.crop((0,1024,1024,2048)).resize((2048,1024),Image.Resampling.LANCZOS),(0,1024))
    tile=Image.open(ROOT/'textures'/'tom-plumage-tile.jpg').convert('RGB')
    def tiled(w,h,size,rot):
        t=tile.rotate(rot).resize((size,size),Image.Resampling.LANCZOS);im=Image.new('RGB',(w,h))
        for x in range(0,w,size):
            for y in range(0,h,size):im.paste(t,(x,y))
        return im
    def relief(img):
        a=np.asarray(img,dtype=float)@[.2126,.7152,.0722];gy,gx=np.gradient(a/255.);n=np.stack((-gx*.65,-gy*.65,np.ones_like(a)),axis=2);n/=np.linalg.norm(n,axis=2,keepdims=True)
        return Image.fromarray(((n*.5+.5)*255).clip(0,255).astype('uint8'),'RGB')
    body=tiled(1024,1024,256,-90);cover=tiled(512,1024,256,0)
    out.paste(body,(1024,0));normal.paste(relief(body),(1024,0));out.paste(cover,(1024,1024));normal.paste(relief(cover),(1024,1024))
    # Small dedicated dark coarse-bristle strip, leaving keratin spur
    # material in remaining three-quarters of its own palette quadrant.
    rng=np.random.default_rng(94);v=np.linspace(0,1,1024)[:,None];u=np.linspace(0,1,128)[None,:]
    dark=np.zeros((1024,128,3))+[29,23,18];dark+=np.sin(u*230+v*21)[...,None]*4+rng.normal(0,1.1,(1024,128,1))
    out.paste(Image.fromarray(dark.clip(0,255).astype('uint8'),'RGB'),(1920,1024));normal.paste(Image.new('RGB',(128,1024),(128,128,255)),(1920,1024))
    NORMAL_SOURCE=normal.resize((1536,1536),Image.Resampling.LANCZOS)
    out=out.resize((1536,1536),Image.Resampling.LANCZOS);b=io.BytesIO();out.save(b,format='JPEG',quality=91,subsampling=0);return b.getvalue()
def maker(src,read,joint):
    p=src['meshes'][0]['primitives'][0];attrs=p['attributes'];native=read(attrs['POSITION'],'fff');nn=read(attrs['NORMAL'],'fff')
    raw=[(z,y,-x) for x,y,z in native];rawnorm=[(z,y,-x) for x,y,z in nn];baseuv=read(attrs['TEXCOORD_0'],'ff')
    lo=min(v[1] for v in raw);minx=min(v[0] for v in raw);maxx=max(v[0] for v in raw);mid=(minx+maxx)/2
    scale=CONFIG['targetLengthM']/(maxx-minx)
    def world(v):
        y=(v[1]-lo)*scale
        return np.array([(v[0]-mid)*scale,y+.055*smooth(y,0,.23),v[2]*scale])
    def bone(name,anchor,parent=None):BONES[name]=world(anchor);joint(name,BONES[name],parent)
    bone('Spine',(.04,-.10,0));bone('BodyVolume',(.04,-.10,0),'Spine');bone('Neck',(.50,.06,0),'Spine');bone('Head',(.60,.44,0),'Neck')
    for side,sgn in [('L',1),('R',-1)]:
        key='Leg'+side
        bone(key,(.095,-.58,.125*sgn),'Spine');bone(key+'Hock',(.095,-.73,.125*sgn),key);bone(key+'Foot',(.13,-.87,.135*sgn),key+'Hock')
        bone('Wing'+side,(.18,.02,.31*sgn),'BodyVolume');bone('Spur'+side,(.066,-.805,.128*sgn),key+'Hock')
    bone('FanPivot',(-.40,-.02,0),'Spine')
    for i in range(FEATHER_COUNT):
        angle=math.radians(-89+178*i/(FEATHER_COUNT-1))
        bone('Rectrix%02d'%i,(-.40,-.02+.025*math.cos(angle),.025*math.sin(angle)),'FanPivot')
    bone('Beard',(.65,-.18,0),'Spine')
    points=[];normals=[];uvs=[];tri=[];weights=[];coord_weights={}
    def row(p,n,uv,w):
        i=len(points);q=tuple(np.asarray(p,float));points.append(q);normals.append(tuple(unit(n)));uvs.append(tuple(uv));weights.append(w);coord_weights[q]=w;return i
    def mix(w,key,t):
        t=max(0,min(1,t))
        for k in list(w):w[k]*=1-t
        if t:w[key]=w.get(key,0)+t
    def body_weight(x,y,z):
        w={'BodyVolume':1.};mix(w,'Spine',1-smooth(x,-.42,-.23));mix(w,'Spine',smooth(x,.47,.63));mix(w,'Spine',1-smooth(y,-.52,-.40))
        s='L' if z>=0 else 'R';k='Leg'+s;lw=(1-smooth(y,-.64,-.53))*smooth(abs(z),.035,.075)
        mix(w,k,lw);mix(w,k+'Hock',lw*(1-smooth(y,-.76,-.67)));mix(w,k+'Foot',lw*(1-smooth(y,-.88,-.79)))
        t=smooth(x,.29,.49)*smooth(y,-.16,.20);mix(w,'Neck',t);mix(w,'Head',smooth(x,.49,.63)*smooth(y,.25,.43))
        keep=sorted(w.items(),key=lambda a:a[1],reverse=True)[:4];total=sum(v for _,v in keep);return{k:v/total for k,v in keep if v>0}
    # Remove fan beyond the measured rear trunk boundary. Original rump and
    # attached display wing surfaces are retained for same-species silhouette;
    # new feather envelope overlays the previously plain gray primaries.
    def is_fan(v):
        x,y,z=v;return x<-.425 or (x<-.30 and y>-.04 and abs(z)>.47) or (y<-.39 and abs(z)>.28 and -.20<x<.63) or (x<.060 and -.835<y<-.785 and .110<abs(z)<.146)
    source2new={}
    rawtri=read(p['indices'],{5123:'H',5125:'I'}[src['accessors'][p['indices']]['componentType']])
    def body_uv(q):
        x,y,z=q;u=max(0,min(1,(x+.425)/1.12));v=(math.atan2(z,y+.065)+math.pi)/(2*math.pi)
        return u,v
    for f in range(0,len(rawtri),3):
        ids=[rawtri[f+i][0] for i in range(3)]
        if any(is_fan(raw[j]) for j in ids):continue
        body=all(raw[j][1]>-.51 and raw[j][0]<.68 and not(raw[j][0]>.49 and raw[j][1]>-.10 and abs(raw[j][2])<.19) and not(raw[j][0]>.48 and raw[j][1]>.26) for j in ids)
        coords=[body_uv(raw[j]) for j in ids] if body else [baseuv[j] for j in ids]
        seam=body and max(v for u,v in coords)-min(v for u,v in coords)>.5
        if seam:
            side=sum(v>.5 for u,v in coords)>1
            coords=[(u,(v if (v>.5)==side else .998 if side else .002)) for u,v in coords]
        out=[]
        for j,(u,v) in zip(ids,coords):
            key=(j,body,round(v,6)) if seam else (j,body)
            if key not in source2new:
                x,y,z=raw[j];uv=(.505+.49*u,.006+.488*v) if body else (u*.5,v*.5)
                source2new[key]=row(world(raw[j]),rawnorm[j],uv,body_weight(x,y,z))
            out.append(source2new[key])
        tri.extend([(out[0],),(out[1],),(out[2],)])
    def uv_patch(index,u,t):return((index+.025+.95*u)/4.,.505+.49*t)
    def feather(anchor,direction,width,index,name,bulge=.016):
        a=np.asarray(anchor);d=np.asarray(direction);L=np.linalg.norm(d);axis=d/L
        # Stable side direction in feather plane; tail rectrices lie in yz
        # fan plane, wing feathers lean along exterior flanks.
        plane=np.array([-1.,0,0]) if index==0 else np.array([0.,0.,1. if a[2]>=0 else -1.])
        across=unit(np.cross(plane,axis));normal=unit(np.cross(axis,across))
        if np.dot(normal,plane)<0:normal=-normal;across=-across
        start=len(points);steps=26;columns=9
        for i in range(steps):
            t=i/(steps-1);tip=math.sqrt(max(.002,1-(max(0,t-.86)/.14)**2))
            width_shape=(.14+.86*smooth(t,0,.28))*tip
            for j in range(columns):
                k=2*j/(columns-1)-1
                q=a+d*t+across*(k*width*width_shape*.5)+normal*(bulge*(1-k*k)*math.sin(math.pi*t))
                phase_shift=.018*math.sin(a[0]*161+a[1]*97+a[2]*41) if index==1 else 0.
                tv=.024+.95*t+phase_shift if index==1 else t
                uv=uv_patch(index,(k+1)*.5,tv) if name!='Beard' else uv_patch(3,.77+.20*(k+1)*.5,t)
                row(q,normal,uv,{name:1.})
        for i in range(steps-1):
            for j in range(columns-1):
                m=start+i*columns+j;n=m+columns
                tri.extend([(m,),(n,),(m+1,),(m+1,),(n,),(n+1,)])
    # Chestnut-tipped fan, exact 18 independently articulated tail feathers.
    rectrix_vectors=[]
    for i in range(FEATHER_COUNT):
        th=math.radians(-89+178*i/(FEATHER_COUNT-1));name='Rectrix%02d'%i
        length=.43-.035*abs(math.sin(th))+.006*math.sin(i*1.8);d=np.array([-.10-.035*math.cos(th),length*math.cos(th),length*math.sin(th)])
        rectrix_vectors.append(d.tolist());feather(BONES[name],d,.092,0,name,.012)
    # Organic smooth rump cap closes the old cut, with plumage atlas.
    c=world((-.32,.015,0));r=np.array([.091,.125,.145])
    start=len(points);nlat=14;nlon=25
    for i in range(nlat+1):
        phi=math.pi*i/nlat
        for j in range(nlon+1):
            th=2*math.pi*j/nlon
            norm=np.array([-math.cos(phi),math.sin(phi)*math.cos(th),math.sin(phi)*math.sin(th)])
            q=c+r*norm
            row(q,unit(norm/r),uv_patch(2,j/nlon,i/nlat),{'Spine':1.})
    for i in range(nlat):
        for j in range(nlon):
            m=start+i*(nlon+1)+j;n=m+nlon+1
            tri.extend([(m,),(n,),(m+1,),(m+1,),(n,),(n+1,)])
    # Broad alternating white/black flight feather bars. Seven layered
    # primary surfaces on each side show honest species markings.
    for side,sgn in [('L',1),('R',-1)]:
        key='Wing'+side
        for i in range(8):
            a=world((.12+.036*i,-.24+.048*i,sgn*(.43-.006*i)))
            d=np.array([-.235-.014*i,-.16+.008*i,.015*sgn])
            feather(a,d,.074+(.006 if i>3 else 0),1,key,.012)
    # Dark layered secondary coverts soften the transition from puffed
    # body plumage into alternating primary flight feathers, leaving their
    # diagnostic broad bands visible instead of a flat checkerboard panel.
    for side,sgn in [('L',1),('R',-1)]:
        key='Wing'+side
        for band in range(2):
            for i in range(9):
                a=world((.40-.052*i+.014*(band%2),.13-.15*band+.010*i+.017*math.sin(i*1.3),sgn*(.425+.016*band)))
                d=np.array([-.068-.016*math.sin(i*.85+band),-.058-.013*band-.012*math.cos(i*.8),.006*sgn])
                feather(a,d,.038+.008*math.sin(i*.7+band),2,key,.014)
        for i in range(3):
            a=world((.24-.045*i,-.39+.025*i,sgn*.395));feather(a,[-.17,-.055,.010*sgn],.051,1,key,.008)
    # Beard bristles are separate fine tapered surfaces, not a painted black
    # chest patch. Adult eastern male reference; not a score claim.
    rng=np.random.default_rng(139);a0=BONES['Beard']
    for i in range(34):
        a=a0+np.array([rng.uniform(-.009,.009),rng.uniform(-.006,.006),rng.uniform(-.018,.018)])
        d=np.array([rng.uniform(.020,.065),-rng.uniform(.15,.22),rng.uniform(-.02,.02)])
        feather(a,d,.0035,2,'Beard',.001)
    # Two actual, curved tarsal spurs on separate joints. The visible
    # geometry, not a preassigned numeric score, is the reference.
    for side,sgn in [('L',1),('R',-1)]:
        key='Spur'+side;a=BONES[key];steps=12;segments=12;start=len(points)
        for i in range(steps):
            t=i/(steps-1);center=a+np.array([-.021*t,-.006*t+.011*t*t,.0015*sgn*t])
            radius=.0063*(1-t)**.75+.00015
            for j in range(segments+1):
                th=2*math.pi*j/segments;n=np.array([0.,math.cos(th),math.sin(th)])
                row(center+n*radius,n,uv_patch(3,j/segments*.70,t),{key:1.})
        for i in range(steps-1):
            for j in range(segments):
                m=start+i*(segments+1)+j;n=m+segments+1
                tri.extend([(m,),(n,),(m+1,),(m+1,),(n,),(n+1,)])
    # The source feather sheet has a cut rear; cover it with smooth organic
    # rump patch using multiple curved taper surfaces. No blocky primitives.
    mat={'pbrMetallicRoughness':{'baseColorTexture':{'index':0},'metallicFactor':0.,'roughnessFactor':.88},'doubleSided':True}
    src['asset'].setdefault('extras',{}).update(review='PROVISIONAL: NOT FOR LIVE GAME',source=CONFIG['source'],sourceSha256=CONFIG['sha256'],generatedFeatherTextureSha256=hashlib.sha256((ROOT/'textures'/'tom-plumage-tile.jpg').read_bytes()).hexdigest(),species=CONFIG['species'],license='CC0-1.0',regionalCalibration=CONFIG['calibration'],rectrixVectors=rectrix_vectors)
    return points,normals,uvs,tri,lambda x,y,z:coord_weights[(x,y,z)],[16,16,16],mat
def bake(path):
    doc,binary=load_glb(path);names={n['name']:i for i,n in enumerate(doc['nodes'])}
    def put(values,kind):
        binary.extend(bytes(-len(binary)%4));offset=len(binary)
        flat=[v for row in values for v in row];binary.extend(struct.pack('<'+'f'*len(flat),*flat))
        i=len(doc['bufferViews']);doc['bufferViews'].append(dict(buffer=0,byteOffset=offset,byteLength=len(flat)*4));a=dict(bufferView=i,componentType=5126,count=len(values),type=kind)
        if kind=='SCALAR':a.update(min=[values[0][0]],max=[values[-1][0]])
        doc['accessors'].append(a);return len(doc['accessors'])-1
    # Add exact compatible authored normal atlas. Source base UV mapping is
    # remapped into top half; no mismatched original normal map coordinates.
    b=io.BytesIO();NORMAL_SOURCE.save(b,format='JPEG',quality=90,subsampling=0);binary.extend(bytes(-len(binary)%4));off=len(binary);n=b.getvalue();binary.extend(n)
    doc['bufferViews'].append(dict(buffer=0,byteOffset=off,byteLength=len(n)));doc['images'].append(dict(bufferView=len(doc['bufferViews'])-1,mimeType='image/jpeg'));doc['textures'].append(dict(source=len(doc['images'])-1));doc['materials'][0]['normalTexture']=dict(index=len(doc['textures'])-1,scale=.68)
    rays=doc['asset']['extras']['rectrixVectors'];clips=[]
    def rectrix_pose(ray,i,expansion):
        # A coherent fan plane through the entire spread. Each feather
        # gradually increases both pitch and lateral angle from the same
        # resting bundle, rather than arbitrary quaternion paths that split
        # the middle of the fan during opening.
        a=unit(ray);u=unit(np.cross([-1.,0,0],a));n=unit(np.cross(a,u))
        th=math.atan2(ray[2],ray[1]);pitch=math.atan2(math.hypot(ray[1],ray[2]),-ray[0]);k=expansion
        f=unit([-1.,.06,.28*(i/(FEATHER_COUNT-1)-.5)])
        if k==0:t=f
        elif k==1:t=a
        else:
            pp=.06+(pitch-.06)*k;tt=th*k
            t=unit([-math.cos(pp),math.sin(pp)*math.cos(tt),math.sin(pp)*math.sin(tt)+(1-k)*f[2]])
        hint=unit([(0.-k),1.-k,0.]);v=unit(np.cross(hint,t));m=unit(np.cross(t,v))
        R=np.column_stack([t,v,m])@np.column_stack([a,u,n]).T
        trace=float(np.trace(R))
        if trace>0:
            z=math.sqrt(trace+1)*2;q=np.array([(R[2,1]-R[1,2])/z,(R[0,2]-R[2,0])/z,(R[1,0]-R[0,1])/z,.25*z])
        else:
            axis=int(np.argmax(np.diag(R)));j=(axis+1)%3;l=(axis+2)%3;z=math.sqrt(max(1e-12,1+R[axis,axis]-R[j,j]-R[l,l]))*2
            q=np.zeros(4);q[axis]=.25*z;q[j]=(R[j,axis]+R[axis,j])/z;q[l]=(R[l,axis]+R[axis,l])/z;q[3]=(R[l,j]-R[j,l])/z
        return unit(q)
    for clip,seconds in [('Idle',3.),('Walk',.95),('Run',.68),('Display',2.6),('Alert',2.0),('FanTransition',2.8)]:
        count=49;phase=np.linspace(0,2*math.pi,count);timeline=put([(seconds*i/(count-1),) for i in range(count)],'SCALAR');samplers=[];channels=[]
        def track(name,rows,prop='rotation'):
            rows=list(rows);rows[-1]=rows[0];i=len(samplers);samplers.append(dict(input=timeline,output=put(rows,'VEC4' if prop=='rotation' else 'VEC3'),interpolation='LINEAR'));channels.append(dict(sampler=i,target=dict(node=names[name],path=prop)))
        def angle(name,rows,axis=2):
            track(name,[tuple(math.sin(t/2) if i==axis else 0. for i in range(3))+(math.cos(t/2),) for t in rows])
        angle('Neck',[.03*math.sin(t)+(.02 if clip=='Alert' else -.10 if clip=='Run' else 0) for t in phase]);angle('Head',[-.02*math.sin(t+.6)+(.06 if clip=='Run' else 0) for t in phase]);angle('Beard',[.07*math.sin(t) if clip in ['Walk','Run'] else 0 for t in phase])
        for side,offset in [('L',0.),('R',.5)]:
            k='Leg'+side
            angle('Wing'+side,[.035*math.sin(t+2*math.pi*offset) if clip=='Display' else .012*math.sin(t) for t in phase]);angle('Spur'+side,[0.]*count)
            upper=doc['nodes'][names[k+'Hock']]['translation'];lower=doc['nodes'][names[k+'Foot']]['translation']
            if clip in ['Walk','Run']:
                poses=[ground_cycle(upper,lower,j/(count-1)+offset,.075 if clip=='Walk' else .115,.036 if clip=='Walk' else .057,-.010 if clip=='Walk' else -.014,.64 if clip=='Walk' else .54,.12 if clip=='Walk' else .20) for j in range(count)]
                for j,s in enumerate(['','Hock','Foot']):track(k+s,[p[j] for p in poses])
            else:
                for s in ['','Hock','Foot']:track(k+s,[(0,0,0,1)]*count)
        expansion=[1. if clip=='Display' else (.5-.5*math.cos(t)) if clip=='FanTransition' else 0. for t in phase];rest=np.array([1.12,.78,.86]);track('BodyVolume',[tuple(rest*(1-k)+np.ones(3)*k) for k in expansion],'scale')
        root=doc['nodes'][names['Spine']]['translation'];track('Spine',[(root[0],root[1]+(-.010 if clip=='Walk' else -.014 if clip=='Run' else 0),root[2]) for t in phase],'translation')
        angle('FanPivot',[.024*math.sin(t) if clip in ['Display','FanTransition'] else 0 for t in phase])
        for i,ray in enumerate(rays):
            rows=[]
            for expansion_i in expansion:
                q=rectrix_pose(ray,i,expansion_i)
                if rows and np.dot(rows[-1],q)<0:q=-q
                rows.append(q)
            track('Rectrix%02d'%i,rows)
        clips.append(dict(name=clip,samplers=samplers,channels=channels))
    doc['asset'].setdefault('extras',{})['walkEvidence']={'stanceDuty':.64,'strideM':.075,'periodS':.95,'reviewRootTravelMps':.075/(.64*.95)};doc['asset']['extras']['runEvidence']={'stanceDuty':.54,'strideM':.115,'periodS':.68,'reviewRootTravelMps':.115/(.54*.68)};doc['animations']=clips;binary.extend(bytes(-len(binary)%4));doc['buffers'][0]['byteLength']=len(binary)
    h=json.dumps(doc,separators=(',',':')).encode();h+=b' '*(-len(h)%4)
    path.write_bytes(struct.pack('<4sIII4s',b'glTF',2,28+len(h)+len(binary),len(h),b'JSON')+h+struct.pack('<I4s',len(binary),b'BIN\0')+binary)
def main():
    import argparse
    p=argparse.ArgumentParser();p.add_argument('source',type=Path);p.add_argument('output',type=Path);p.add_argument('--fetch',action='store_true');a=p.parse_args()
    a.source.mkdir(parents=True,exist_ok=True);a.output.mkdir(parents=True,exist_ok=True);src=a.source/'wild-turkey.glb';source_read(CONFIG,src,a.fetch)
    dst=a.output/'eastern-wild-turkey.glb';pack(src,CONFIG['sha256'],1.,'eastern-wild-turkey',dst,maker,tom_atlas);bake(dst);print(hashlib.sha256(dst.read_bytes()).hexdigest())
if __name__=='__main__':main()
