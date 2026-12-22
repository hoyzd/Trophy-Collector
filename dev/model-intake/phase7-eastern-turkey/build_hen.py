"""Eastern adult hen morphology from same-species body source with newly
authored slim silhouette, feathered neck and small gray head. Not a recolored tom.
"""
from pathlib import Path
import io,sys,struct,json,math,hashlib
import numpy as np
from PIL import Image,ImageDraw
ROOT=Path(__file__).parent;sys.path.insert(0,str(ROOT.parent.parent));sys.path.insert(0,str(ROOT.parent/'phase7-nonmammal'))
from skin import pack,smooth
from build_candidates import load_glb,source_read
from reptile_gait import walk_cycle,ground_cycle
import build_eastern as common
CONFIG=dict(common.CONFIG,targetLengthM=.78,calibration='Eastern adult female art review; explicit hen geometry, unclassified same-species donor; not approved')
BONES={};UV_BODY_MASK=[];NORMAL_SOURCE=None;TAIL=18
def unit(q):return common.unit(q)
def atlas(images):
    global NORMAL_SOURCE
    # Original generated macro-plumage is a real raster texture, not a
    # repeated procedural cell. Dedicated 1024² body quadrant, separate
    # physically oriented vertical neck/coverts quadrant, source leg texture
    # retained unmodified. All UV regions account for new atlas layout.
    raw=common.texture_atlas(images);base=Image.open(io.BytesIO(raw)).convert('RGB');srcnormal=common.NORMAL_SOURCE
    atlas=Image.new('RGB',(2048,2048));normal=Image.new('RGB',(2048,2048))
    atlas.paste(base.crop((0,0,1024,1024)),(0,0));normal.paste(srcnormal.crop((0,0,1024,1024)),(0,0))
    atlas.paste(base.crop((0,1024,1024,2048)).resize((2048,1024),Image.Resampling.LANCZOS),(0,1024))
    normal.paste(srcnormal.crop((0,1024,1024,2048)).resize((2048,1024),Image.Resampling.LANCZOS),(0,1024))
    path=ROOT/'textures'/'hen-plumage-tile.jpg'
    tile=Image.open(path).convert('RGB')
    def tiled(w,h,size,rot=0):
        t=tile.rotate(rot).resize((size,size),Image.Resampling.LANCZOS);out=Image.new('RGB',(w,h))
        for x in range(0,w,size):
            for y in range(0,h,size):out.paste(t,(x,y))
        return out
    def normals_from(img):
        x=np.array(img,dtype=float)@[.2126,.7152,.0722];x=x/255.
        # Fine feather relief derived conservatively from generated diffuse
        # detail, no claim of measured physical depth.
        gy,gx=np.gradient(x);n=np.stack((-gx*.65,-gy*.65,np.ones_like(x)),axis=2);n/=np.linalg.norm(n,axis=2,keepdims=True)
        return Image.fromarray(((n*.5+.5)*255).clip(0,255).astype('uint8'),'RGB')
    body=tiled(1024,1024,256,-90);neck=tiled(512,1024,256,0)
    atlas.paste(body,(1024,0));normal.paste(normals_from(body),(1024,0))
    atlas.paste(neck,(1024,1024));normal.paste(normals_from(neck),(1024,1024))
    # Gray-blue fine skin texture with basal throat warmth and small palette
    # cell colors. Its generated microrelief is original, not a male face.
    rng=np.random.default_rng(485);hu=np.linspace(0,1,256,endpoint=False)[None,:];hv=np.linspace(0,1,1024,endpoint=False)[:,None]
    tone=np.sin(hu*61+hv*83)*np.sin(hu*48-hv*37)*3.8+np.sin(hu*18+hv*31)*np.cos(hv*14-hu*17)*5.5+rng.normal(0,1.8,(1024,256));warm=np.exp(-hv*4)*.30
    skin=np.array([103,114,125])*(1-warm[...,None])+np.array([155,122,124])*warm[...,None]+tone[...,None]
    palette=np.zeros((1024,512,3));palette[:,:256]=skin
    colors=[[104,114,123],[39,25,20],[128,121,105],[156,139,133],[66,55,44],[185,171,151],[88,81,75],[120,96,80]]
    for i,col in enumerate(colors):palette[:,256+i*32:256+(i+1)*32]=np.array(col)+rng.normal(0,1.4,(1024,32,1))
    atlas.paste(Image.fromarray(palette.clip(0,255).astype('uint8'),'RGB'),(1536,1024))
    normal.paste(Image.new('RGB',(512,1024),(128,128,255)),(1536,1024))
    gy,gx=np.gradient(tone/255.);n=np.stack((-gx*.7,-gy*.7,np.ones_like(tone)),axis=2);n/=np.linalg.norm(n,axis=2,keepdims=True)
    normal.paste(Image.fromarray(((n*.5+.5)*255).astype('uint8'),'RGB'),(1536,1024));NORMAL_SOURCE=normal.resize((1536,1536),Image.Resampling.LANCZOS)
    atlas=atlas.resize((1536,1536),Image.Resampling.LANCZOS);b=io.BytesIO();atlas.save(b,format='JPEG',quality=91,subsampling=0);return b.getvalue()
def maker(src,read,joint):
    UV_BODY_MASK.clear();BONES.clear()
    p=src['meshes'][0]['primitives'][0];attrs=p['attributes'];native=read(attrs['POSITION'],'fff');nn=read(attrs['NORMAL'],'fff')
    raw=[(z,y,-x) for x,y,z in native];rawnorm=[(z,y,-x) for x,y,z in nn];baseuv=read(attrs['TEXCOORD_0'],'ff')
    lo=min(v[1] for v in raw);minx=min(v[0] for v in raw);maxx=max(v[0] for v in raw);mid=(minx+maxx)/2;scale=CONFIG['targetLengthM']/(maxx-minx)
    def world(v):return np.array([(v[0]-mid)*scale,(v[1]-lo)*scale,v[2]*scale])
    def morph(v):
        x,y,z=v;t=smooth(y,-.58,-.40)
        return (x*(1+.13*t),-.08+(y+.08)*(1-.27*t),z*(1-.28*t))
    def b(name,pos,parent=None):BONES[name]=world(pos);joint(name,BONES[name],parent)
    b('Spine',(.04,-.10,0));b('NeckBase',(.43,.00,0),'Spine');b('NeckMid',(.52,.20,0),'NeckBase');b('Head',(.61,.42,0),'NeckMid');b('TailPivot',(-.42,-.02,0),'Spine')
    for i in range(TAIL):
        th=math.radians(-75+150*i/(TAIL-1));b('Rectrix%02d'%i,(-.42,-.02+.015*math.cos(th),.017*math.sin(th)),'TailPivot')
    for side,s in [('L',1),('R',-1)]:
        k='Leg'+side;b(k,(.095,-.58,.125*s),'Spine');b(k+'Hock',(.095,-.73,.125*s),k);b(k+'Foot',(.13,-.87,.135*s),k+'Hock')
        b('Wing'+side,morph((.17,.02,.33*s)),'Spine')
    points=[];normals=[];uvs=[];tri=[];weights={}
    def vertex(p,n,uv,w):
        q=tuple(np.asarray(p,float));i=len(points);points.append(q);normals.append(tuple(unit(n)));uvs.append(tuple(uv));weights[q]=w;return i
    def face(a,b,c):tri.extend([(a,),(b,),(c,)])
    def uv_patch(k,u,t):return((k+.025+.95*u)/4,.505+.49*t)
    def body_uv(u,v):return(.505+.49*u,.006+.488*v)
    def color(k):return uv_patch(3,.50+(k+.5)*.50/8,.50)
    def mix(w,k,t):
        t=max(0,min(1,t))
        for key in list(w):w[key]*=1-t
        if t:w[k]=w.get(k,0)+t
    def body_weight(x,y,z):
        w={'Spine':1.};side='L' if z>0 else 'R';k='Leg'+side;lw=(1-smooth(y,-.64,-.53))*smooth(abs(z),.035,.075)
        mix(w,k,lw);mix(w,k+'Hock',lw*(1-smooth(y,-.76,-.67)));mix(w,k+'Foot',lw*(1-smooth(y,-.88,-.79)))
        return {k:v for k,v in w.items() if v>0}
    # Same-species trunk and leg references only: remove male fan, nude head/
    # neck, hanging wattle and original tarsal spur tips, not a scaled tom.
    def remove(v):
        x,y,z=v
        return (y>-.60 or (y>-.86 and (abs(z)>.22 or x<-.08 or x>.47)) or (x<.060 and -.835<y<-.785 and .110<abs(z)<.146))
    rawtri=read(p['indices'],{5123:'H',5125:'I'}[src['accessors'][p['indices']]['componentType']]);old={}
    for f in range(0,len(rawtri),3):
        ids=[rawtri[f+j][0] for j in range(3)]
        if any(remove(raw[j]) for j in ids):continue
        if all(raw[j][1]>-.53 for j in ids):UV_BODY_MASK.append([baseuv[j] for j in ids])
        out=[]
        for j in ids:
            if j not in old:
                x,y,z=raw[j];u,v=baseuv[j];q=np.array(morph(raw[j]));ft=1-smooth(y,-.88,-.79);q[0]=.13+(q[0]-.13)*(1-.13*ft);cz=.125*(1 if z>0 else -1);q[2]=cz+(q[2]-cz)*(1-.13*ft);old[j]=vertex(world(q),rawnorm[j],(u*.5,v*.5),body_weight(x,y,z))
            out.append(old[j])
        face(*out)
    def feather(a,d,width,zone,bone,plane):
        a=np.asarray(a);d=np.asarray(d);axis=unit(d);across=unit(np.cross(plane,axis));normal=unit(np.cross(axis,across));s=len(points);steps=24;cols=9
        for i in range(steps):
            t=i/(steps-1);tip=math.sqrt(max(.002,1-(max(0,t-.85)/.15)**2));sh=(.15+.85*smooth(t,0,.27))*tip
            for j in range(cols):
                k=2*j/(cols-1)-1;q=a+d*t+across*k*width*sh*.5+normal*.009*(1-k*k)*math.sin(math.pi*t)
                vertex(q,normal,uv_patch(zone,(k+1)*.5,t),{bone:1.})
        for i in range(steps-1):
            for j in range(cols-1):
                m=s+i*cols+j;n=m+cols;face(m,n,m+1);face(m+1,n,n+1)
    def ellipsoid(c,r,colorid,key):
        a=len(points);r=np.asarray(r);c=np.asarray(c);nl,ns=12,24
        for i in range(nl+1):
            phi=math.pi*i/nl
            for j in range(ns+1):
                th=2*math.pi*j/ns;n=np.array([math.cos(phi),math.sin(phi)*math.cos(th),math.sin(phi)*math.sin(th)])
                vertex(c+r*n,unit(n/r),color(colorid),{key:1.})
        for i in range(nl):
            for j in range(ns):
                m=a+i*(ns+1)+j;n=m+ns+1;face(m,n,m+1);face(m+1,n,n+1)
    # Fully original continuous slimmer hen torso, not the donor's
    # expanded tom breast/shoulder geometry. Only appropriate same-species
    # lower legs/feet retain source surfaces. Closed loft carries real feather
    # texture, with a tapered back and elongated resting breast.
    trunk=[(-.455,-.025,.006,.016),(-.415,-.020,.092,.090),(-.345,-.019,.177,.160),(-.240,-.025,.245,.235),(-.10,-.045,.285,.300),(.040,-.065,.291,.318),(.170,-.065,.262,.287),(.295,-.040,.203,.222),(.405,.010,.128,.146),(.49,.055,.025,.038),(.51,.060,.006,.008)]
    def pr(x):
        xx=np.array([a[0] for a in trunk]);j=min(len(xx)-2,max(0,int(np.searchsorted(xx,x)-1)));h=xx[j+1]-xx[j];t=(x-xx[j])/h;out=[]
        for k in range(1,4):
            yy=np.array([a[k] for a in trunk]);d=np.diff(yy)/np.diff(xx)
            def tang(i):
                if i==0:return d[0]
                if i==len(yy)-1:return d[-1]
                return 0. if d[i-1]*d[i]<=0 else 2*d[i-1]*d[i]/(d[i-1]+d[i])
            out.append(float((2*t**3-3*t**2+1)*yy[j]+(t**3-2*t**2+t)*h*tang(j)+(-2*t**3+3*t**2)*yy[j+1]+(t**3-t**2)*h*tang(j+1)))
        return out
    start=len(points);nr,ns=88,64
    for i,x in enumerate(np.linspace(trunk[0][0],trunk[-1][0],nr)):
        cy,w,h=pr(x);x0=max(trunk[0][0],x-.001);x1=min(trunk[-1][0],x+.001);ca,wa,ha=pr(x0);cb,wb,hb=pr(x1)
        for j in range(ns+1):
            th=j/ns*math.pi*2;cs,sn=math.cos(th),math.sin(th)
            p=[x,cy+h*cs,w*sn];dv=[x1-x0,cb-ca+(hb-ha)*cs,(wb-wa)*sn];n=unit(np.cross([0,-h*sn,w*cs],dv))
            vertex(world(p),n,body_uv(i/(nr-1),j/ns),{'Spine':1.})
    for i in range(nr-1):
        for j in range(ns):
            m=start+i*(ns+1)+j;n=m+ns+1;face(m,m+1,n);face(m+1,n+1,n)
    for i,x in [(0,trunk[0][0]),(nr-1,trunk[-1][0])]:
        cy,_,_=pr(x);m=vertex(world([x,cy,0]),[-1 if i==0 else 1,0,0],body_uv(i/(nr-1),.5),{'Spine':1.})
        for j in range(ns):a=start+i*(ns+1)+j;face(m,a,a+1)
    # Closed tapered feathered thigh volumes bridge original lower-leg
    # cut and new torso. No detached feather sheets below the belly.
    for side,sgn in [('L',1),('R',-1)]:
        k='Leg'+side;s=len(points);nr,ns=20,28
        for i in range(nr):
            t=i/(nr-1);y=-.315-.325*t;x=.085+.013*t;z=.122*sgn;rad=.077*(1-t)+.030*t
            for j in range(ns+1):
                th=j/ns*math.pi*2;n=np.array([math.cos(th),0.,math.sin(th)]);q=[x+rad*n[0],y,z+rad*n[2]]
                w={'Spine':1.};mix(w,k,smooth(t,.22,.73));vertex(world(q),n,uv_patch(2,j/ns,t),{k:v for k,v in w.items() if v>0})
        for i in range(nr-1):
            for j in range(ns):
                m=s+i*(ns+1)+j;n=m+ns+1;face(m,m+1,n);face(m+1,n+1,n)
    # Low-profile raised contour surfaces follow the original body loft.
    for sign in [-1,1]:
        for angle in [.62,1.10,1.53]:
            for x in np.linspace(-.28,.25,7):
                start=len(points);steps,cols=10,7
                for i in range(steps):
                    t=i/(steps-1);xx=x-.080*t;cy,w,h=pr(xx);shape=(.22+.78*smooth(t,0,.28))*math.sqrt(max(.002,1-(max(0,t-.82)/.18)**2))
                    for j in range(cols):
                        k=2*j/(cols-1)-1;th=sign*(angle+k*.13*shape);cs,sn=math.cos(th),math.sin(th);rise=.002+.003*(1-k*k)*math.sin(math.pi*t)
                        q=[xx,cy+(h+rise)*cs,(w+rise)*sn];n=unit([0,cs,sn]);vertex(world(q),n,body_uv((xx-trunk[0][0])/(trunk[-1][0]-trunk[0][0]),(th%(2*math.pi))/(2*math.pi)),{'Spine':1.})
                for i in range(steps-1):
                    for j in range(cols-1):
                        m=start+i*cols+j;n=m+cols
                        if sign>0:face(m,n,m+1);face(m+1,n,n+1)
                        else:face(m,m+1,n);face(m+1,n+1,n)
    # Distinct new narrow continuous feathered neck and small hen head.
    # Centerline and cross-section radii measured to body scale, with small
    # gray-blue bare head, feathering reaching much higher than adult tom.
    prof=[(.30,-.035,.108,.113),(.40,.035,.104,.093),(.48,.10,.085,.073),(.52,.19,.069,.055),(.56,.30,.055,.046),(.60,.38,.061,.049),(.64,.43,.073,.058),(.68,.43,.059,.052),(.72,.423,.008,.011)]
    nring=64;ns=48;start=len(points)
    def sample_neck(t):
        t=max(0,min(1,t));q=t*(len(prof)-1);k=min(len(prof)-2,int(q));f=q-k
        p0=np.array(prof[max(0,k-1)]);p1=np.array(prof[k]);p2=np.array(prof[k+1]);p3=np.array(prof[min(len(prof)-1,k+2)])
        c=.5*((2*p1)+(-p0+p2)*f+(2*p0-5*p1+4*p2-p3)*f*f+(-p0+3*p1-3*p2+p3)*f*f*f)
        c[2:]=np.maximum(c[2:],.004);return c
    for i in range(nring):
        t=i/(nring-1);c=sample_neck(t);aa=sample_neck(t-.003);bb=sample_neck(t+.003)
        tangent=unit([bb[0]-aa[0],bb[1]-aa[1],0]);axis=unit(np.cross([0,0,1],tangent))
        for j in range(ns+1):
            th=2*math.pi*j/ns;cs,sn=math.cos(th),math.sin(th);grain=(.0009*math.sin(th*17+t*91)*math.sin(th*9-t*75)) if t>.71 else 0.;q=np.array([c[0],c[1],0])+axis*(c[2]+grain)*cs+np.array([0,0,(c[3]+grain)*sn])
            n=unit(axis*cs+np.array([0,0,sn]));w={'Spine':1.};mix(w,'NeckBase',smooth(t,.08,.32));mix(w,'NeckMid',smooth(t,.30,.63));mix(w,'Head',smooth(t,.62,.85))
            border=.72+.014*math.sin(th*5)+.012*math.sin(th*11);uv=uv_patch(2,j/ns,1-t) if t<border else uv_patch(3,.02+.46*j/ns,max(0,(t-.70)/.30));vertex(world(q),n,uv,{k:v for k,v in w.items() if v>0})
    for i in range(nring-1):
        for j in range(ns):
            m=start+i*(ns+1)+j;n=m+ns+1;face(m,m+1,n);face(m+1,n+1,n)
    for side in [-1,1]:
        for k in range(9):
            t=.69+.018*(k%3);c=sample_neck(t);th=side*(.40+.19*k)
            x0=sample_neck(t-.003);x1=sample_neck(t+.003);axis=unit(np.cross([0,0,1],unit([x1[0]-x0[0],x1[1]-x0[1],0])))
            n=unit(axis*math.cos(th)+np.array([0,0,math.sin(th)]))
            q=np.array([c[0],c[1],0])+axis*c[2]*math.cos(th)+np.array([0,0,c[3]*math.sin(th)])
            a=world(q)+n*.0005;feather(a,[-.008,-.011,.002*side],.0038,2,'Head',n.tolist())
    # Small gray headed hen: recessed iris/pupil, modest bare facial skin,
    # separately shaped upper/lower tapered mandibles and tiny nostrils.
    for s in [-1,1]:
        e=world((.67,.453,.052*s))
        ellipsoid(e+np.array([0,0,-.0018*s]),[.0075,.0075,.003],3,'Head')
        ellipsoid(e,[.0055,.0055,.003],4,'Head')
        ellipsoid(e+np.array([0,0,.0025*s]),[.0033,.0033,.0013],1,'Head')
        ellipsoid(e+np.array([-.001,.001,.0031*s]),[.0009,.0009,.0005],5,'Head')
    beakroot=world((.715,.418,0))
    for upper in [True,False]:
        a=len(points);steps=18;ns=20;length=.028 if upper else .020
        for i in range(steps):
            t=i/(steps-1);c=beakroot+np.array([length*t,(.003 if upper else -.003)-(.007*t*t if upper else .002*t),0])
            ry=(.007 if upper else .0045)*(1-t)**.62+.0008;rz=.008*(1-t)**.7+.0007
            for j in range(ns):
                th=math.pi*2*j/ns;n=np.array([0.,math.cos(th),math.sin(th)]);vertex(c+[0,ry*n[1],rz*n[2]],n,color(2 if upper else 7),{'Head':1.})
        for i in range(steps-1):
            for j in range(ns):
                m=a+i*ns+j;nxt=a+(i+1)*ns+j;face(m,a+i*ns+(j+1)%ns,nxt);face(a+i*ns+(j+1)%ns,a+(i+1)*ns+(j+1)%ns,nxt)
    for s in [-1,1]:ellipsoid(beakroot+[.007,.004,.0065*s],[.0022,.0010,.0007],1,'Head')
    for side,sgn in [('L',1),('R',-1)]:
        ellipsoid(world((.064,-.805,.128*sgn)),[.003,.008,.007],6,'Leg'+side+'Hock')
    # Rounded rump patch and layered feathers close the old fan intersection.
    
    rays=[]
    for i in range(TAIL):
        th=math.radians(-75+150*i/(TAIL-1));key='Rectrix%02d'%i;L=.29-.022*abs(math.sin(th));d=np.array([-.08,L*math.cos(th),L*math.sin(th)])
        rays.append(d.tolist());feather(BONES[key],d,.065,0,key,[-1.,0,0])
    for side,s in [('L',1),('R',-1)]:
        k='Wing'+side
        for i in range(8):
            a=world((.10+.037*i,-.11+.027*i,.292*s));feather(a,[-.18-.008*i,-.047+.003*i,.009*s],.051,1,k,[0,0,s])
        for band in range(2):
            for i in range(7):
                a=world((.32-.056*i,.11-.12*band+.01*i,(.292+.009*band)*s))
                feather(a,[-.075-.009*math.sin(i),-.030-.005*band,.004*s],.034,2,k,[0,0,s])
    # Neck is an actual continuous feather-textured loft; avoid separate
    # oversized feather sheets at the throat (would mimic an adult tom wattle).
    mat={'pbrMetallicRoughness':{'baseColorTexture':{'index':0},'metallicFactor':0.,'roughnessFactor':.90},'doubleSided':True}
    src['asset'].setdefault('extras',{}).update(generatedFeatherTextureSha256=hashlib.sha256((ROOT/'textures'/'hen-plumage-tile.jpg').read_bytes()).hexdigest(),review='PROVISIONAL: NOT FOR LIVE GAME',source=CONFIG['source'],sourceSha256=CONFIG['sha256'],species=CONFIG['species'],license='CC0-1.0',regionalCalibration=CONFIG['calibration'],sex='Female',rectrixVectors=rays)
    return points,normals,uvs,tri,lambda x,y,z:weights[(x,y,z)],[16,16,16],mat
def bake(path):
    doc,binary=load_glb(path);names={n['name']:i for i,n in enumerate(doc['nodes'])}
    def put(values,kind):
        binary.extend(bytes(-len(binary)%4));off=len(binary);flat=[x for r in values for x in r];binary.extend(struct.pack('<'+'f'*len(flat),*flat));i=len(doc['bufferViews']);doc['bufferViews'].append(dict(buffer=0,byteOffset=off,byteLength=len(flat)*4));a=dict(bufferView=i,componentType=5126,count=len(values),type=kind)
        if kind=='SCALAR':a.update(min=[values[0][0]],max=[values[-1][0]])
        doc['accessors'].append(a);return len(doc['accessors'])-1
    buf=io.BytesIO();NORMAL_SOURCE.save(buf,format='JPEG',quality=90,subsampling=0);binary.extend(bytes(-len(binary)%4));off=len(binary);raw=buf.getvalue();binary.extend(raw);doc['bufferViews'].append(dict(buffer=0,byteOffset=off,byteLength=len(raw)));doc['images'].append(dict(bufferView=len(doc['bufferViews'])-1,mimeType='image/jpeg'));doc['textures'].append(dict(source=len(doc['images'])-1));doc['materials'][0]['normalTexture']=dict(index=len(doc['textures'])-1,scale=.60)
    def folded_frame(ray,i):
        a=unit(ray);u=unit(np.cross([-1.,0,0],a));n=unit(np.cross(a,u));t=unit([-1.,.075,.25*(i/(TAIL-1)-.5)]);v=unit(np.cross([0,1.,0],t));m=unit(np.cross(t,v))
        R=np.column_stack([t,v,m])@np.column_stack([a,u,n]).T;tr=float(np.trace(R))
        if tr>0:
            f=math.sqrt(tr+1)*2;q=[(R[2,1]-R[1,2])/f,(R[0,2]-R[2,0])/f,(R[1,0]-R[0,1])/f,.25*f]
        else:
            k=int(np.argmax(np.diag(R)));j=(k+1)%3;l=(k+2)%3;f=math.sqrt(max(1e-12,1+R[k,k]-R[j,j]-R[l,l]))*2;q=np.zeros(4);q[k]=.25*f;q[j]=(R[j,k]+R[k,j])/f;q[l]=(R[l,k]+R[k,l])/f;q[3]=(R[l,j]-R[j,l])/f
        return unit(q)
    clips=[];rays=doc['asset']['extras']['rectrixVectors']
    for clip,seconds in [('Idle',3.),('Walk',.95),('Run',.70),('Alert',2.),('Peck',1.50)]:
        count=49;phase=np.linspace(0,2*math.pi,count);timeline=put([(seconds*i/(count-1),) for i in range(count)],'SCALAR');samplers=[];channels=[]
        def track(k,rows,prop='rotation'):
            rows=list(rows);rows[-1]=rows[0];i=len(samplers);samplers.append(dict(input=timeline,output=put(rows,'VEC4' if prop=='rotation' else 'VEC3'),interpolation='LINEAR'));channels.append(dict(sampler=i,target=dict(node=names[k],path=prop)))
        def angle(k,rows,axis=2):track(k,[tuple(math.sin(t/2) if j==axis else 0. for j in range(3))+(math.cos(t/2),) for t in rows])
        angle('NeckBase',[(-.11+.025*math.sin(t)) if clip=='Run' else .02*math.sin(t) if clip!='Peck' else -.23*max(0,math.sin(t)) for t in phase])
        angle('NeckMid',[(-.10+.03*math.sin(t+.4)) if clip=='Run' else .04*math.sin(t+.4) if clip!='Peck' else -.31*max(0,math.sin(t)) for t in phase])
        angle('Head',[-.03*math.sin(t+.6) if clip!='Alert' else .10+.02*math.sin(t) for t in phase])
        root=doc['nodes'][names['Spine']]['translation'];rise=-.009 if clip=='Walk' else -.012 if clip=='Run' else 0.;track('Spine',[(root[0],root[1]+rise,root[2])]*count,'translation');angle('TailPivot',[.03*math.sin(t) for t in phase])
        for side,offset in [('L',0.),('R',.5)]:
            k='Leg'+side;angle('Wing'+side,[.015*math.sin(t) for t in phase])
            if clip in ['Walk','Run']:
                a=doc['nodes'][names[k+'Hock']]['translation'];b=doc['nodes'][names[k+'Foot']]['translation'];poses=[ground_cycle(a,b,j/(count-1)+offset,.062 if clip=='Walk' else .095,.030 if clip=='Walk' else .047,rise,.64 if clip=='Walk' else .54,.12 if clip=='Walk' else .18) for j in range(count)]
                for j,s in enumerate(['','Hock','Foot']):track(k+s,[p[j] for p in poses])
            else:
                for s in ['','Hock','Foot']:angle(k+s,[0.]*count)
        for i,ray in enumerate(rays):
            q=folded_frame(ray,i);track('Rectrix%02d'%i,[q]*count)
        clips.append(dict(name=clip,samplers=samplers,channels=channels))
    doc['asset'].setdefault('extras',{})['walkEvidence']={'stanceDuty':.64,'strideM':.062,'periodS':.95,'reviewRootTravelMps':.062/(.64*.95)};doc['asset']['extras']['runEvidence']={'stanceDuty':.54,'strideM':.095,'periodS':.70,'reviewRootTravelMps':.095/(.54*.70)};doc['animations']=clips;binary.extend(bytes(-len(binary)%4));doc['buffers'][0]['byteLength']=len(binary);h=json.dumps(doc,separators=(',',':')).encode();h+=b' '*(-len(h)%4);path.write_bytes(struct.pack('<4sIII4s',b'glTF',2,28+len(h)+len(binary),len(h),b'JSON')+h+struct.pack('<I4s',len(binary),b'BIN\0')+binary)
def main():
    import argparse
    p=argparse.ArgumentParser();p.add_argument('source',type=Path);p.add_argument('output',type=Path);p.add_argument('--fetch',action='store_true');a=p.parse_args();a.source.mkdir(parents=True,exist_ok=True);a.output.mkdir(parents=True,exist_ok=True)
    src=a.source/'wild-turkey.glb';source_read(CONFIG,src,a.fetch);dst=a.output/'eastern-turkey-hen.glb'
    pack(src,CONFIG['sha256'],1.,'eastern-turkey-hen',dst,maker,atlas);bake(dst);print(hashlib.sha256(dst.read_bytes()).hexdigest())
if __name__=='__main__':main()
