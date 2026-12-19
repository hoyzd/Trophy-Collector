"""Adapt hendrikReyneke's posed CC BY wildebeest. ImageMagick only."""
import sys
from skin import pack,smooth

def build(src,read,joint):
    joint('Spine',(0,125,0),None)
    joint('Neck',(44,131,0))
    joint('Head',(132,129,0),'Neck')
    joint('Tail',(-103,150,0))
    joint('Brush',(-111,120,24),'Tail')
    for side,sign in [('L',1),('R',-1)]:
        joint('Ear'+side,(142,136,sign*17),'Head')
        for name,points in [('Fore',[(53,109),(57,51),(60,12)]),('Hind',[(-75,114),(-102,52),(-97,12)])]:
            parent='Spine'
            for (x,y),suffix in zip(points,['','Knee','Foot']):
                bone=name+side+suffix
                joint(bone,(x,y,sign*23),parent)
                parent=bone

    faces=read(5,'I')
    faces=[tuple(v[0] for v in faces[j:j+3]) for j in range(0,len(faces),3)]
    pts=read(0,'fff')
    adjacent=[set() for _ in pts]
    for face in faces:
        for j in face:adjacent[j].update(face)
    def island(*roots):
        found=set(roots)
        stack=list(roots)
        while stack:
            for i in adjacent[stack.pop()]-found:
                found.add(i)
                stack.append(i)
        return found

    tail={pts[i] for i in island(27,28,333,449)}
    head={pts[i] for i in island(72,325,326,658,5287,5317)}
    horns=island(0,1,73,102)
    assert len(horns)==910
    seam={pts[i]:i for i in range(len(pts)) if i not in horns}
    keep=[f for f in faces if f[0] not in horns]
    # Cap against the original head texture, preserving the root outline.
    for root in [0,73]:
        rim={i for i in island(root,1 if root==0 else 102) if pts[i] in seam}
        edges=[]
        for face in faces:
            if len(rim.intersection(face))==2:
                for k,a in enumerate(face):
                    b=face[(k+1)%3]
                    if a in rim and b in rim:edges.append((seam[pts[a]],seam[pts[b]]))
        center=edges[0][0]
        keep.extend((a,b,center) for a,b in edges if center not in (a,b))

    used=sorted(set(i for t in keep for i in t))
    index={old:new for new,old in enumerate(used)}
    uv=read(3,'ff')
    norms=read(1,'fff')
    points=[]
    normals=[]
    brush=set()
    # Undo the source's lateral head turn around the poll, blending
    # through the withers. Bring the hind hooves back beneath the hips.
    for i in used:
        u,x,v=pts[i]
        y,z=1.2361331-v,-u
        back=1-smooth(x,-90,40)
        stance=1-smooth(y,10,100)
        hind=smooth(-x,34,65)*stance
        base=x+hind*(13 if z>0 else -12),y-1.9*hind,z+(18-17*back)*(1-stance)
        f=1 if pts[i] in head or x>98 else smooth(x-.5*(z+22),56,103)*smooth(y,76,99)
        def turn(a,b,c):
            t=.906*a+.423*c
            return (.423*a-.906*c,.985*b+.172*t,.985*t-.172*b)
        def blend(a,b,f):
            return tuple(k+f*(l-k) for k,l in zip(a,b))
        local=turn(x-132,y-147,z+65)
        p=blend(base,(153+local[0],147+local[1],local[2]),f)
        if pts[i] in tail:brush.add(p)
        points.append(p)
        a,b,c=norms[i]
        normals.append(blend((b,-c,-a),turn(b,-c,-a),f))

    # Smooth the bend left by the artist's original pose at the withers.
    # Weld neighbours across UV seams only for this offline pass.
    links={}
    for face in keep:
        corners=[points[index[i]] for i in face]
        for key in corners:links.setdefault(key,set()).update(corners)
    def blend_zone(p):
        x,y,z=p
        return smooth(x,30,66)*(1-smooth(x,108,138))*smooth(y,82,105)
    vertices={key:key for key in links}
    for step in range(7):
        def relax(p):
            w=.76*blend_zone(p)
            if not w:return p
            coords=zip(*(vertices[n] for n in links[p]))
            return tuple(v+w*(sum(c)/len(c)-v) for v,c in zip(vertices[p],coords))
        vertices={p:relax(p) for p in links}
    accum={}
    for face in keep:
        a,b,c=[vertices[points[index[i]]] for i in face]
        u=[v-k for v,k in zip(b,a)]
        v=[v-k for v,k in zip(c,a)]
        normal=[u[j]*v[j-2]-u[j-2]*v[j] for j in [1,2,0]]
        for pt in [a,b,c]:
            old=accum.setdefault(pt,[0.,0.,0.])
            for j in range(3):old[j]+=normal[j]
    for i,p in enumerate(points):
        points[i]=vertices[p]
        n=accum[points[i]]
        scale=sum(k*k for k in n)**.5
        if not scale:continue
        f=blend_zone(p)
        normals[i]=blend(normals[i],[k/scale for k in n],f)

    def skin(x,y,z):
        w={'Spine':1}
        side='L' if z>0 else 'R'
        def blend(j,f):
            if f:
                for key in w:w[key]*=1-f
                w[j]=f
        if (x,y,z) in brush:
            blend('Tail',smooth(153-y+z*.55,6,30))
            blend('Brush',smooth(147-y,22,45))
        elif x>88 or (x>28 and y>81):
            blend('Neck',smooth(x+.26*(y-130),42,122)*max(smooth(y,81,114),smooth(x,83,110)))
            blend('Head',smooth(x,114,136))
            blend('Ear'+side,smooth(abs(z),17,25)*smooth(y,125,132)*smooth(x,132,142))
        elif abs(x)>14 and y<104:
            leg=('Fore' if x>0 else 'Hind')+side
            blend(leg,(1-smooth(y,66,103))*smooth(abs(x),18,41)*smooth(abs(z),2,15))
            blend(leg+'Knee',1-smooth(y,42,67))
            blend(leg+'Foot',1-smooth(y,7,22))
        return w
    mat=src['materials'][0]
    mat['doubleSided']=False
    mat['pbrMetallicRoughness'].update(metallicFactor=0,roughnessFactor=.9)
    mat['normalTexture']['scale']=.61
    return points,normals,[uv[i] for i in used],[(index[i],) for t in keep for i in t],skin,[1024,512],mat

if __name__=='__main__':
    pack(sys.argv[1],'f858b23b137265aff2507ffce319ffefdcf66005e59ac0d99f17fb04544a75a8',
         174,'Wildebeest','src/assets/wildebeest.glb',build)
