"""Pack hendrikReyneke's CC BY warthog. Requires ImageMagick."""
from math import sin,cos
import sys
from skin import smooth,pack

def build(src,read,joint):
    joint('Spine',(0,52,0),None)
    joint('Neck',(32,57,0))
    joint('Head',(56,61,0),'Neck')
    joint('Tail',(-47,63,0))
    joint('Brush',(-55,38,-4),'Tail')
    for side,sign in [('L',1),('R',-1)]:
        joint('Ear'+side,(62,73,sign*12),'Head')
        for name,points in [('Fore',[(31,48),(33,22),(34,6)]),('Hind',[(-33,52),(-46,24),(-47,6)])]:
            parent='Spine'
            for (x,y),suffix in zip(points,['','Knee','Foot']):
                bone=name+side+suffix
                joint(bone,(x,y,sign*(11 if name=='Fore' else 13)),parent)
                parent=bone

    def skin(x,y,z):
        side='L' if z>0 else 'R'
        w={'Spine':1}
        def blend(j,f):
            if f:
                for key in w: w[key]*=1-f
                w[j]=f
        if x < -54 or (x < -51 and y>32 and abs(z)<9):
            blend('Tail',smooth(-x,51,53))
            blend('Brush',smooth(-x,54,62))
        elif x>43 or (x>27 and y>42):
            blend('Neck',smooth(x,32,53)*smooth(y+x*.7,60,72))
            blend('Head',smooth(x,49,62))
            blend('Ear'+side,smooth(y,73,79)*smooth(abs(z),9,14)*(1-smooth(x,66,72)))
        elif y<49 and abs(x)>12:
            leg=('Fore' if x>0 else 'Hind')+side
            blend(leg,(1-smooth(y,25,46))*smooth(abs(x),12,25)*smooth(abs(z),3,9))
            blend(leg+'Knee',1-smooth(y,16,29))
            blend(leg+'Foot',1-smooth(y,4,11))
        return w

    # The two fixed upper tusks have independent UV islands. Seal the
    # outer socket with the original seam ring. Keep the small lower teeth.
    tri=read(5,'I')
    faces=[tuple(v[0] for v in tri[j:j+3]) for j in range(0,len(tri),3)]
    upper={157,2203}
    size=0
    while size!=len(upper):
        size=len(upper)
        for face in faces:
            if upper.intersection(face):upper.update(face)
    assert len(upper)==342
    pts=read(0,'fff')
    rings={pts[i] for i in range(len(pts)) if i not in upper}
    sockets={i for i in upper if pts[i] in rings}
    assert len(sockets)==26
    keep=[t for t in faces if t[0] not in upper or len(sockets.intersection(t))==2]
    used=sorted(set(i for t in keep for i in t))
    index={old:new for new,old in enumerate(used)}
    uv=read(3,'ff')
    norms=read(1,'fff')
    points=[]
    normals=[]
    for i in used:
        u,x,v=pts[i]
        y,z=.154421-v,-u
        if i in upper and i not in sockets:
            x,y,z=(83,40,5) if z>0 else (80,40,-11)
        angle=.16*smooth(x,42,72)
        c,s=cos(angle),sin(angle)
        points.append((62+(x-62)*c-z*s,y,z*c+(x-62)*s))
        u,x,v=norms[i]
        normals.append((x*c+u*s,-v,x*s-u*c))
    mat=src['materials'][0]
    mat['doubleSided']=False
    mat['pbrMetallicRoughness'].update(metallicFactor=0,roughnessFactor=.88)
    mat['normalTexture']['scale']=.68
    return points,normals,[uv[i] for i in used],[(index[i],) for t in keep for i in t],skin,[1024,512],mat

if __name__=='__main__':
    pack(sys.argv[1],'177f4c0d98a12a907df18c8895ee4723a647a59ab973ab2c35379ec73f2c1026',
         80,'Common warthog','src/assets/warthog.glb',build)
