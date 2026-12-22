"""Author original Dendragapus obscurus male and female feathered geometry.
No other species mesh or copyrighted source image is used. Review only.
"""
from pathlib import Path
import io,json,math,struct,hashlib,sys
import numpy as np
from PIL import Image
ROOT=Path(__file__).parent;sys.path.insert(0,str(ROOT.parent.parent));sys.path.insert(0,str(ROOT.parent/'phase7-nonmammal'))
from skin import pack,smooth
from build_candidates import load_glb
from reptile_gait import quat_between,walk_cycle,ground_cycle
TAIL=18;PRIMARY=10;ROWS={'dusky-grouse-male':True,'dusky-grouse-female':False}
def unit(x):
    x=np.asarray(x,float);return x/max(float(np.linalg.norm(x)),1e-12)
def texture(male):
    # Four authored material zones: contour feather, primaries, tail,
    # keratin/eyes/display skin cell palette. No external photo pixels.
    rng=np.random.default_rng(221 if male else 222);w=h=1024
    rgb=np.zeros((h,w,3),float);relief=np.zeros((h,w),float);v=np.linspace(0,1,h,endpoint=False)[:,None]
    for k in range(4):
        u=np.linspace(0,1,w//4,endpoint=False)[None,:];lo=k*w//4;hi=(k+1)*w//4
        if k==0:
            if male:
                base=np.array([79,89,94]);dark=np.array([57,56,50])
                dorsal=(1+np.cos(v*2*math.pi))*.5;base=np.zeros((h,256,3))+base;base=base*(1-.34*dorsal[...,None])+dark*.34*dorsal[...,None]
            else:
                base=np.zeros((h,256,3))+np.array([130,104,77])
            # Irregular offset contour-feather cells and natural mottling,
            # avoiding evenly spaced vertical striping on the body.
            fu=(u+.006*np.sin(v*41)+.003*np.sin(v*103))*26
            fv=(v+.006*np.cos(u*51))*31+(np.floor(fu)%2)*.5
            iu=np.floor(fu).astype(int)%32;iv=np.floor(fv).astype(int)%34
            cell=rng.uniform(-1,1,(34,32))[iv,iu]
            a=(fu%1)-.5;b=(fv%1)-.5
            contour=(a/.57)**2+(b/.53)**2
            mask=np.clip((contour-.77)/.32,0,1)
            chev=np.sin(2*np.pi*(b*.90+.45*abs(a)+.20*cell))
            variation=(.045 if male else .10)*cell
            c=base*(1-mask[...,None]*(.07 if male else .15))*(1+variation[...,None]+chev[...,None]*(.035 if male else .12))
            if male:
                flank=(np.exp(-((v-.25)/.12)**2)+np.exp(-((v-.75)/.12)**2))*(1-np.clip((u-.60)/.25,0,1))
                spots=((cell>.53)&(contour<.46))*flank*.30
                c=c*(1-spots[...,None])+np.array([200,197,184])*spots[...,None]
            hmap=(1-contour.clip(0,1))*.055
        elif k in [1,2]:
            # Tail dark with pale gray terminal band; wing dark gray/brown
            # subtle barred vane matching an actual forest grouse, not turkey.
            base=np.array([70,73,69] if male else [120,99,76]) if k==1 else np.array([62,64,60] if male else [104,82,63]);c=np.zeros((h,256,3))+base
            bars=np.sin(2*math.pi*(v*13+.16*np.abs(u-.5)))
            c*=1+bars[...,None]*(.085 if male else .22)
            if k==2:
                band=np.clip((v-.80)/.13,0,1);c=c*(1-band[...,None])+np.array([157,158,150])*band[...,None]
            shaft=np.exp(-((u-.5)/.014)**2);barbs=np.sin(2*math.pi*(v*114+np.abs(u-.5)*36))
            c+=shaft[...,None]*14;c*=1+barbs[...,None]*.07;hmap=shaft*.20+barbs*.06
        else:
            # Six palette cells with fine natural noise and specular relief.
            colors=[[58,48,41],[18,12,10],[91,80,68],[207,151,28],[147,49,83],[225,221,211],[54,59,62],[123,101,83]]
            c=np.zeros((h,256,3));hmap=np.zeros((h,256))
            for j,col in enumerate(colors):c[:,j*32:(j+1)*32]=col
        c+=rng.normal(0,1.2,(h,256,1));rgb[:,lo:hi]=c;relief[:,lo:hi]=hmap
    gy,gx=np.gradient(relief);n=np.stack((-gx*2,-gy*2,np.ones_like(relief)),axis=-1);n/=np.linalg.norm(n,axis=2,keepdims=True)
    def png(a):
        b=io.BytesIO();Image.fromarray(a.clip(0,255).astype('uint8'),'RGB').save(b,format='PNG',optimize=True);return b.getvalue()
    return png(rgb),png((n*.5+.5)*255)
def fixture(path,male):
    # Valid internal glTF image fixture, solely generated original textures;
    # shared pack() supplies the actual authored indexed geometry and skin.
    images=texture(male);bin=bytearray();views=[]
    for img in images:
        bin.extend(bytes(-len(bin)%4));views.append(dict(buffer=0,byteOffset=len(bin),byteLength=len(img)));bin.extend(img)
    bin.extend(bytes(-len(bin)%4));doc=dict(asset=dict(version='2.0',generator='Trophy Collector original dusky grouse texture fixture',extras=dict(provenance='Original authored mesh, texture and skin. No external source model or photo.',species='Dendragapus obscurus',sex='Male' if male else 'Female',review='PROVISIONAL: NOT FOR LIVE GAME')),buffers=[dict(byteLength=len(bin))],bufferViews=views,images=[dict(bufferView=i,mimeType='image/png') for i in range(2)])
    h=json.dumps(doc,separators=(',',':')).encode();h+=b' '*(-len(h)%4);path.write_bytes(struct.pack('<4sIII4s',b'glTF',2,28+len(h)+len(bin),len(h),b'JSON')+h+struct.pack('<I4s',len(bin),b'BIN\0')+bin)
def make(male):
    size=1. if male else .88
    def build(src,read,joint):
        points=[];normals=[];uvs=[];faces=[];weightmap={};anchors={}
        def b(name,p,parent=None):anchors[name]=np.asarray(p)*size;joint(name,anchors[name],parent)
        b('Spine',(-.015,.19,0));b('Neck',(.145,.24,0),'Spine');b('Head',(.195,.284,0),'Neck');b('TailPivot',(-.155,.180,0),'Spine')
        for i in range(TAIL):
            angle=math.radians(-85+170*i/(TAIL-1));b('Rectrix%02d'%i,(-.16,.18+.008*math.cos(angle),.008*math.sin(angle)),'TailPivot')
        for side,sign in [('L',1),('R',-1)]:
            k='Leg'+side;b(k,(.015,.115,.037*sign),'Spine');b(k+'Hock',(-.008,.057,.04*sign),k);b(k+'Foot',(.02,.018,.040*sign),k+'Hock')
            b('Wing'+side,(.080,.226,.075*sign),'Spine');b('WingHand'+side,(-.035,.222,.093*sign),'Wing'+side)
            for i in range(PRIMARY):b('Primary'+side+'%02d'%i,(-.025+.005*i,.182+.009*i,.095*sign),'WingHand'+side)
            if male:b('AirSac'+side,(.155,.252,.041*sign),'Neck')
        def uv_patch(k,u,v):return((k+.006+.988*u)/4,.006+.988*v)
        def palette(k):return uv_patch(3,(k+.5)/8,.5)
        def vertex(p,n,uv,w):
            q=tuple(np.asarray(p)*size);i=len(points);points.append(q);normals.append(tuple(unit(n)));uvs.append(tuple(uv));weightmap[q]=w;return i
        def face(a,b,c):faces.extend([(a,),(b,),(c,)])
        def mix(w,key,t):
            t=max(0,min(1,t))
            for k in list(w):w[k]*=1-t
            if t:w[key]=w.get(key,0)+t
        # Continuous anatomical body loft, round chest, tapering rump,
        # elevated narrow neck and small grouse head, no turkey-like wattle.
        prof=[(-.171,.177,.004,.005),(-.153,.181,.041,.040),(-.117,.191,.075,.071),(-.060,.202,.100,.099),(.002,.205,.105,.107),(.065,.212,.097,.101),(.119,.223,.073,.078),(.157,.242,.044,.054),(.179,.265,.035,.044),(.204,.280,.038,.038),(.231,.280,.030,.029),(.254,.277,.006,.008)]
        def profile(x):
            # Monotone cubic Hermite profile interpolation preserves actual
            # neck/torso transitions without visible faceted rings.
            xx=np.array([a[0] for a in prof]);j=min(len(xx)-2,max(0,int(np.searchsorted(xx,x)-1)));h=xx[j+1]-xx[j];t=(x-xx[j])/h
            result=[]
            for k in range(1,4):
                yy=np.array([a[k] for a in prof]);d=np.diff(yy)/np.diff(xx)
                def tangent(i):
                    if i==0:return d[0]
                    if i==len(yy)-1:return d[-1]
                    return 0. if d[i-1]*d[i]<=0 else 2*d[i-1]*d[i]/(d[i-1]+d[i])
                result.append(float((2*t**3-3*t**2+1)*yy[j]+(t**3-2*t**2+t)*h*tangent(j)+(-2*t**3+3*t**2)*yy[j+1]+(t**3-t**2)*h*tangent(j+1)))
            return result
        longitudinal=96;segments=64
        for i,x in enumerate(np.linspace(prof[0][0],prof[-1][0],longitudinal)):
            cy,ww,hh=profile(x)
            for j in range(segments+1):
                th=j/segments*math.pi*2;cs=math.cos(th);sn=math.sin(th);p=np.array([x,cy+hh*cs,ww*sn])
                x0=max(prof[0][0],x-.0006);x1=min(prof[-1][0],x+.0006);a,g,h=profile(x0);b0,g1,h1=profile(x1)
                dv=np.array([x1-x0,b0-a+(h1-h)*cs,(g1-g)*sn]);around=np.array([0,-hh*sn,ww*cs]);n=unit(np.cross(around,dv))
                w={'Spine':1.};mix(w,'Neck',smooth(x,.105,.177));mix(w,'Head',smooth(x,.166,.207));vertex(p,n,uv_patch(0,i/(longitudinal-1),j/segments),w)
        for i in range(longitudinal-1):
            for j in range(segments):
                a=i*(segments+1)+j;b0=a+segments+1;face(a,a+1,b0);face(a+1,b0+1,b0)
        for i,xx in [(0,prof[0][0]),(longitudinal-1,prof[-1][0])]:
            cy,_,_=profile(xx);q=vertex([xx,cy,0],[-1 if i==0 else 1,0,0],uv_patch(0,i/(longitudinal-1),.5),{'Spine' if i==0 else 'Head':1.})
            for j in range(segments):a=i*(segments+1)+j;face(q,a,a+1)
        def ellipsoid(center,radii,color,bone):
            a=len(points);r=np.asarray(radii);c=np.asarray(center);nlat,nlon=14,24
            for i in range(nlat+1):
                phi=math.pi*i/nlat
                for j in range(nlon+1):
                    th=2*math.pi*j/nlon;n=np.array([math.cos(phi),math.sin(phi)*math.cos(th),math.sin(phi)*math.sin(th)])
                    vertex(c+r*n,n/r,palette(color),{bone:1.})
            for i in range(nlat):
                for j in range(nlon):
                    m=a+i*(nlon+1)+j;n=m+nlon+1;face(m,n,m+1);face(m+1,n,n+1)
        def taper(start,direction,r0,r1,color,bone):
            a=np.asarray(start);d=np.asarray(direction);axis=unit(d);basis=unit(np.cross(axis,[0.,1,0] if abs(axis[1])<.9 else [1.,0,0]));basis2=unit(np.cross(axis,basis));s=len(points);steps=14;ns=12
            for i in range(steps):
                t=i/(steps-1);r=(r0*(1-t)+r1*t)
                for j in range(ns+1):
                    th=2*math.pi*j/ns;n=math.cos(th)*basis+math.sin(th)*basis2
                    vertex(a+d*t+r*n,n,palette(color),{bone:1.})
            for i in range(steps-1):
                for j in range(ns):x=s+i*(ns+1)+j;y=x+ns+1;face(x,x+1,y);face(x+1,y+1,y)
        # Small dark beak, eyes, and species-specific eye comb.
        taper([.240,.275,0],[.031,-.008,0],.012,.0018,0,'Head')
        for side,sign in [('L',1),('R',-1)]:
            ellipsoid([.224,.294,.030*sign],[.006,.006,.003],1,'Head')
            ellipsoid([.219,.305,.030*sign],[.012 if male else .007,.0035 if male else .0025,.0025],3 if male else 7,'Head')
            k='Leg'+side;ank=anchors[k]/size;hock=anchors[k+'Hock']/size;foot=anchors[k+'Foot']/size
            taper(ank,hock-ank,.013,.009,6 if male else 7,k);taper(hock,foot-hock,.009,.007,6 if male else 7,k+'Hock')
            # Feathering to the base of middle toe, three forward toes and a
            # short hind toe; short, strong grouse feet, not turkey spurs.
            ellipsoid(foot+[0,.009,0],[.011,.010,.009],6 if male else 7,k+'Foot')
            for dx,dz in [(.035,-.016),(.045,0),(.034,.016),(-.022,0)]:
                taper(foot+[0,-.007,0],[dx,-.005,dz],.004,.002,2,k+'Foot')
                taper(foot+[dx,-.012,dz],[.008 if dx>0 else -.006,-.003,0],.002,.0005,0,k+'Foot')
            if male:
                # White cervical feathers and purplish-red display sac on
                # each side; scale-hidden in ordinary non-display poses.
                ellipsoid([.155,.252,.041*sign],[.030,.025,.011],5,'AirSac'+side)
                ellipsoid([.155,.252,.052*sign],[.020,.017,.010],4,'AirSac'+side)
        def feather(anchor,direction,width,zone,bone,normal_hint,steps=22,cols=9):
            a=np.asarray(anchor);d=np.asarray(direction);axis=unit(d);across=unit(np.cross(normal_hint,axis));normal=unit(np.cross(axis,across));s=len(points)
            for i in range(steps):
                t=i/(steps-1);tip=math.sqrt(max(.002,1-(max(0,t-.85)/.15)**2));shape=(.16+.84*smooth(t,0,.27))*tip
                for j in range(cols):
                    k=2*j/(cols-1)-1;p=a+d*t+across*(k*width*shape*.5)+normal*(.005*(1-k*k)*math.sin(math.pi*t)+.004*t*t);vertex(p,normal,uv_patch(zone,(k+1)*.5,t),{bone:1.})
            for i in range(steps-1):
                for j in range(cols-1):m=s+i*cols+j;n=m+cols;face(m,n,m+1);face(m+1,n,n+1)
        rays=[]
        for i in range(TAIL):
            th=math.radians(-85+170*i/(TAIL-1));name='Rectrix%02d'%i
            L=(.148 if male else .133)-.012*abs(math.sin(th));d=np.array([-.037,L*math.cos(th),L*math.sin(th)]);rays.append(d.tolist())
            feather(anchors[name]/size,d,.033,2,name,[-1.,0,0])
        # Conforming overlapping contour feather geometry. Each small
        # raised sheet follows the actual body loft and the same texture UV;
        # avoids floating streaks/strips on the back in flight.
        for sgn in [-1,1]:
            for angle in [.58,1.03,1.52]:
                for x in np.linspace(-.085,.115,6):
                    start=len(points);st,cols=11,7
                    for i in range(st):
                        t=i/(st-1);xx=x-.043*t;cy,ww,hh=profile(xx)
                        sh=(.24+.76*smooth(t,0,.25))*math.sqrt(max(.002,1-(max(0,t-.82)/.18)**2))
                        for j in range(cols):
                            k=2*j/(cols-1)-1;th=sgn*(angle+k*.15*sh);cs,sn=math.cos(th),math.sin(th);raise_m=.0013*(1-k*k)*math.sin(math.pi*t)+.0007
                            q=[xx,cy+(hh+raise_m)*cs,(ww+raise_m)*sn]
                            n=unit([0,cs,sn]);u=(xx-prof[0][0])/(prof[-1][0]-prof[0][0]);v=(th%(2*math.pi))/(2*math.pi)
                            vertex(q,n,uv_patch(0,u,v),{'Spine':1.})
                    for i in range(st-1):
                        for j in range(cols-1):
                            m=start+i*cols+j;n=m+cols
                            if sgn>0:face(m,n,m+1);face(m+1,n,n+1)
                            else:face(m,m+1,n);face(m+1,n+1,n)
        # Independent primary feathers with unequal lengths and divergent
        # tips create anatomically digitated, tapered wing planform rather
        # than moving a rectangular paddle; layered inner secondaries and
        # coverts maintain a continuous leading edge.
        for side,sign in [('L',1),('R',-1)]:
            arm='Wing'+side;hand='WingHand'+side
            for i in range(PRIMARY):
                k='Primary'+side+'%02d'%i;a=anchors[k]/size
                L=(.113+.105*math.sin(math.pi*(i+.4)/11))*(.90 if male else .98)
                d=np.array([-L,-.065+.011*i,.005*sign])
                feather(a,d,.021+.003*math.sin(math.pi*i/9),1,k,[0,0,sign])
            for i in range(9):
                a=np.array([.081-.012*i,.239-.009*i,sign*(.080+.0025*i)])
                feather(a,[-.095-.029*math.sin(math.pi*i/8),-.046,.009*sign],.030,1,arm,[0,0,sign])
            for rid in range(2):
                for i in range(8):
                    a=np.array([.065-.011*i,.238-.029*rid,sign*(.088+.005*rid)])
                    feather(a,[-.062-.012*math.sin(i*.6),-.024,.004*sign],.025,1,arm,[0,0,sign],steps=14,cols=7)
        mat=dict(pbrMetallicRoughness=dict(baseColorTexture=dict(index=0),metallicFactor=0.,roughnessFactor=.88),normalTexture=dict(index=1,scale=.66),doubleSided=True)
        src['asset']['extras']['rectrixDirections']=rays;src['asset']['extras']['originalDesign']=True;src['asset']['extras']['sourceReferences']=['https://cpw.state.co.us/species/dusky-grouse','https://www.allaboutbirds.org/guide/Dusky_Grouse/id']
        return points,normals,uvs,faces,lambda x,y,z:weightmap[(x,y,z)],[1024,1024],mat
    return build
def matrix_quat(R):
    tr=float(np.trace(R))
    if tr>0:
        f=math.sqrt(tr+1)*2;q=[(R[2,1]-R[1,2])/f,(R[0,2]-R[2,0])/f,(R[1,0]-R[0,1])/f,.25*f]
    else:
        k=int(np.argmax(np.diag(R)));j=(k+1)%3;l=(k+2)%3;f=math.sqrt(max(1e-12,1+R[k,k]-R[j,j]-R[l,l]))*2;q=np.zeros(4);q[k]=.25*f;q[j]=(R[j,k]+R[k,j])/f;q[l]=(R[l,k]+R[k,l])/f;q[3]=(R[l,j]-R[j,l])/f
    return unit(q)
def frame_quat(ray,i):
    a=unit(ray);u=unit(np.cross([-1.,0,0],a));n=unit(np.cross(a,u));t=unit([-1.,.065,.35*(i/(TAIL-1)-.5)]);v=unit(np.cross([0,1.,0],t));m=unit(np.cross(t,v))
    return matrix_quat(np.column_stack([t,v,m])@np.column_stack([a,u,n]).T)
def flight_quat(sign,flap):
    # Folded primary plane is vertical, normal lateral. Open wing into
    # genuinely horizontal flight plane instead of yawing a vertical paddle.
    a=unit([-1.,-.16,.04*sign]);u=unit(np.cross([0.,0.,sign],a));n=unit(np.cross(a,u))
    t=unit([-.15,math.sin(flap),sign*math.cos(flap)])
    target_normal=unit(np.array([0.,1.,0.])-t*t[1]);v=unit(np.cross(target_normal,t));m=unit(np.cross(t,v))
    return matrix_quat(np.column_stack([t,v,m])@np.column_stack([a,u,n]).T)
def bake(path,male):
    doc,binary=load_glb(path);names={n['name']:i for i,n in enumerate(doc['nodes'])};rays=doc['asset']['extras']['rectrixDirections']
    def put(values,kind):
        binary.extend(bytes(-len(binary)%4));offset=len(binary);flat=[v for r in values for v in r];binary.extend(struct.pack('<'+'f'*len(flat),*flat));idx=len(doc['bufferViews']);doc['bufferViews'].append(dict(buffer=0,byteOffset=offset,byteLength=len(flat)*4));a=dict(bufferView=idx,componentType=5126,count=len(values),type=kind)
        if kind=='SCALAR':a.update(min=[values[0][0]],max=[values[-1][0]])
        doc['accessors'].append(a);return len(doc['accessors'])-1
    clips=[]
    for clip,seconds in [('Idle',2.8),('Walk',.85),('Alert',2.2),('Fly',.64),('Glide',1.2),('Peck',1.6)]+([('Display',2.2)] if male else []):
        count=49;phase=np.linspace(0,2*math.pi,count);timeline=put([(seconds*i/(count-1),) for i in range(count)],'SCALAR');samplers=[];channels=[]
        def track(k,rows,prop='rotation'):
            rows=list(rows);rows[-1]=rows[0];i=len(samplers);samplers.append(dict(input=timeline,output=put(rows,'VEC4' if prop=='rotation' else 'VEC3'),interpolation='LINEAR'));channels.append(dict(sampler=i,target=dict(node=names[k],path=prop)))
        def angle(k,rows,axis=2):track(k,[tuple(math.sin(t/2) if j==axis else 0. for j in range(3))+(math.cos(t/2),) for t in rows])
        angle('Neck',[.038*math.sin(t) if clip=='Walk' else -.48*max(0,math.sin(t)) if clip=='Peck' else .18+.025*math.sin(t) if clip in ['Display','Alert'] else .03*math.sin(t) for t in phase]);angle('Head',[.022*math.cos(t) for t in phase])
        root=doc['nodes'][names['Spine']]['translation'];raise_y=-.004 if clip=='Walk' else .035 if clip in ['Fly','Glide'] else 0.
        track('Spine',[(root[0],root[1]+raise_y,root[2])]*count,'translation')
        angle('TailPivot',[.02*math.sin(t) for t in phase])
        for side,offset,sgn in [('L',0.,1),('R',.5,-1)]:
            key='Leg'+side
            if clip=='Walk':
                a=doc['nodes'][names[key+'Hock']]['translation'];b=doc['nodes'][names[key+'Foot']]['translation'];poses=[ground_cycle(a,b,j/(count-1)+offset,.040,.017,raise_y) for j in range(count)]
                for j,s in enumerate(['','Hock','Foot']):track(key+s,[p[j] for p in poses])
            else:
                for s,pitch in [('' , -1.10),('Hock',-.55),('Foot',-.40)]:angle(key+s,[pitch if clip in ['Fly','Glide'] else 0.]*count)
            wing='Wing'+side
            # Wing-arm yaw turns folded rearward feather planes outward;
            # shoulder roll flaps, distal hand adjusts phase.
            if clip in ['Fly','Glide']:
                # compose roll about X with yaw about Y, correct left/right.
                rows=[flight_quat(sgn,.10+.73*math.cos(t) if clip=='Fly' else .035) for t in phase]
                track(wing,rows);angle('WingHand'+side,[sgn*.16*math.sin(t-.35) if clip=='Fly' else 0 for t in phase],0)
            else:angle(wing,[.02*math.sin(t) for t in phase]);angle('WingHand'+side,[0.]*count)
            for i in range(PRIMARY):
                k='Primary'+side+'%02d'%i;spread=(i-(PRIMARY-1)/2)/((PRIMARY-1)/2)
                L=(.113+.105*math.sin(math.pi*(i+.4)/11))*(.90 if male else .98);bind_theta=math.atan2(-.065+.011*i,-L);fold_theta=math.atan2(-.016,-.18);delta=(fold_theta-bind_theta+math.pi)%(2*math.pi)-math.pi
                angle(k,[(.12*spread+.035*math.sin(t-.4*i)) if clip=='Fly' else .10*spread if clip=='Glide' else delta for t in phase])
            if male:track('AirSac'+side,[(1.,1.,1.) if clip=='Display' else (.005,.005,.005)]*count,'scale')
        for i,ray in enumerate(rays):
            q=[0,0,0,1] if clip=='Display' else frame_quat(ray,i);track('Rectrix%02d'%i,[q]*count)
        clips.append(dict(name=clip,samplers=samplers,channels=channels))
    doc['asset'].setdefault('extras',{})['walkEvidence']={'stanceDuty':.64,'strideM':.040,'periodS':.85,'reviewRootTravelMps':.040/(.64*.85)};doc['animations']=clips;binary.extend(bytes(-len(binary)%4));doc['buffers'][0]['byteLength']=len(binary);h=json.dumps(doc,separators=(',',':')).encode();h+=b' '*(-len(h)%4);path.write_bytes(struct.pack('<4sIII4s',b'glTF',2,28+len(h)+len(binary),len(h),b'JSON')+h+struct.pack('<I4s',len(binary),b'BIN\0')+binary)
def main():
    import argparse
    p=argparse.ArgumentParser();p.add_argument('output',type=Path);a=p.parse_args();a.output.mkdir(parents=True,exist_ok=True)
    for name,male in ROWS.items():
        src=a.output/(name+'-texture-fixture.glb');fixture(src,male);dest=a.output/(name+'.glb')
        pack(src,hashlib.sha256(src.read_bytes()).hexdigest(),1.,name,dest,make(male));bake(dest,male);print(name,hashlib.sha256(dest.read_bytes()).hexdigest())
if __name__=='__main__':main()
