"""Pack Bromzii's CC BY lioness and retain the original eye and tooth geometry."""
from pathlib import Path
from tempfile import TemporaryDirectory
import math, subprocess, sys
from lion import simplify
from skin import pack, smooth

def atlas(images):
    with TemporaryDirectory() as tmp:
        files=[Path(tmp)/f'{i}.png' for i in range(2)]
        for path,image in zip(files,images):path.write_bytes(image)
        return subprocess.check_output(['convert',str(files[0]),'-resize','1024x1024!',
                '(',str(files[1]),'-resize','256x256!',')','-background','#efe6ca',
                '-gravity','north','+append','-sampling-factor','4:4:4','-quality','90','jpeg:-'])

def build(src,read,joint):
    faces=simplify(sys.argv[1])
    points,normals,uv,tri=[],[],[],[]
    for m in range(4):
        if m:faces=[i for i, in read(4*m+3,'I')]
        order=list(dict.fromkeys(faces))
        table={v:i+len(points) for i,v in enumerate(order)}
        tri.extend((table[i],) for i in faces)
        mat=src['nodes'][3+m*2]['matrix']
        def transform(v,translate):
            a,b,c=[sum(v[i]*mat[4*i+j] for i in range(3))+mat[12+j]*translate for j in range(3)]
            if translate:return (.9*(.17-c),b+.042329,a)
            n=math.hypot(c/.9,b,a)
            return (-c/.9/n,b/n,a/n)
        raw=read(m*4,'fff')
        nor=read(m*4+1,'fff')
        tex=read(m*4+2,'ff')
        for i in order:
            points.append(transform(raw[i],1))
            normals.append(transform(nor[i],0))
            u,v=tex[i]
            uv.append((u*.8,v) if not m else (.89,.7) if m==3 else (.8+.2*u,.25*v))
    print(len(tri)//3,'triangles',len(points),'vertices')
    joint('Spine',(0,1.47,0),None)
    joint('Neck',(.91,1.71,0))
    joint('Head',(1.7,2.22,0),'Neck')
    joint('Tail',(-1.47,1.9,0))
    joint('Brush',(-2.36,1.55,0),'Tail')
    for side,sign in [('L',1),('R',-1)]:
        joint('Ear'+side,(1.85,2.56,.22*sign),'Head')
        for name,path in [('Fore',[(1.1,1.47),(1.16,.73),(1.28,.18)]),('Hind',[(-1.04,1.56),(-1.54,.62),(-1.49,.18)])]:
            parent='Spine'
            for (x,y),suffix in zip(path,['','Knee','Foot']):
                key=name+side+suffix
                joint(key,(x,y,sign*.25),parent)
                parent=key
    def skin(x,y,z):
        w={'Spine':1}
        side='L' if z>0 else 'R'
        def blend(j,f):
            if f:
                for key in w:w[key]*=1-f
                w[j]=f
        if x<-1.42 and y>1.02 and abs(z)<.115:
            blend('Tail',smooth(-x,1.46,1.77))
            blend('Brush',smooth(-x,2.12,2.58))
        elif y<1.67 and abs(x)>.37:
            leg=('Fore' if x>0 else 'Hind')+side
            blend(leg,(1-smooth(y,.88,1.67))*smooth(abs(x),.37,.86))
            blend(leg+'Knee',1-smooth(y,.54,.87))
            blend(leg+'Foot',1-smooth(y,.13,.37))
        elif x>.63:
            blend('Neck',smooth(x+.46*(y-1.83),.75,1.58))
            blend('Head',smooth(x,1.55,1.95))
            blend('Ear'+side,smooth(y,2.49,2.66)*smooth(abs(z),.09,.17))
        return w
    mat=dict(name="Sand",doubleSided=True,pbrMetallicRoughness=dict(baseColorTexture=dict(index=0),
             metallicFactor=0,roughnessFactor=.88))
    return points,normals,uv,tri,skin,[],mat

if __name__=='__main__':
    pack(sys.argv[1],'a8869137e2aba8bf6db1c043ebe1f0d5d5c97893ddbb9c782e328d90cf7a1152',
         2.14,'Lioness','src/assets/lioness.glb',build,atlas)
