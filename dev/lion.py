"""Convert daniel.jibi's CC BY Lion. See src/assets/README.md for build details."""
import math, struct, subprocess, sys
from skin import smooth, pack

def simplify(source):
    # Keep the face, eyes and whisker roots. Preserve UV seams in the coat.
    program="""
    const {MeshoptSimplifier:m}=require('meshoptimizer');
    const b=require('fs').readFileSync(process.argv[1]),n=b.readUInt32LE(12);
    const g=JSON.parse(b.subarray(20,20+n));
    function read(i,C,s){
      const a=g.accessors[i],v=g.bufferViews[a.bufferView];
      return new C(b.buffer,b.byteOffset+28+n+(v.byteOffset||0)+(a.byteOffset||0),a.count*s);
    }
    const pos=read(0,Float32Array,3),uv=read(2,Float32Array,2),tri=read(g.meshes[0].primitives[0].indices,Uint32Array,1);
    const lock=Uint8Array.from({length:pos.length/3},(_,i)=>+(g.meshes.length>1?pos[3*i+2]<-2.22:pos[3*i+2]>14 && pos[3*i+1]>14));
    m.ready.then(()=>{
      const [out]=m.simplifyWithAttributes(tri,pos,3,uv,2,[.18,.18],lock,3*13500,.013);
      process.stdout.write(Buffer.from(out.buffer,out.byteOffset,out.byteLength));
    });
    """
    return [i for i, in struct.iter_unpack('<I',subprocess.check_output(['node','-e',program,source]))]

def build(src,read,joint):
    faces=simplify(sys.argv[1])
    order=list(dict.fromkeys(faces))
    table={v:i for i,v in enumerate(order)}
    print(len(faces)//3,'triangles',len(order),'vertices')
    raw=read(0,'fff')
    normals=read(1,'fff')
    uv=read(2,'ff')
    points=[]
    normal=[]
    for i in order:
        a,y,x=raw[i]
        z=1.50-a
        u,v,w=normals[i]
        # Untwist the posed neck around the shoulder and bring each limb
        # back under its hip without shearing the pads or separating claws.
        turn=.375*smooth(x,4,13)*smooth(y,8,15)
        c,s=math.cos(turn),math.sin(turn)
        x,z=5+(x-5)*c+z*s,z*c-(x-5)*s
        if x>-12.5 or abs(z)>1:
            if x>0:
                x+=(-4.12 if z>0 else 2.46)*(1-smooth(y,1.4,10.6))*smooth(x,1,5)
            else:
                x+=(-.74 if z>0 else -3.89)*(1-smooth(y,1.6,10.8))*smooth(-x,2,6)
        floor=(.017 if z>0 else .029) if x>0 else (-.022 if z>0 else .032)
        points.append((x,y-floor*(1-smooth(y,1,4)),z))
        normal.append((w*c-u*s,v,-u*c-w*s))
    joint('Spine',(0,13,0),None)
    joint('Neck',(5,14,0))
    joint('Head',(12,18,0),'Neck')
    joint('Tail',(-11.7,14.1,0))
    joint('Brush',(-13.3,7,0),'Tail')
    for side,sign in [('L',1),('R',-1)]:
        joint('Ear'+side,(13.7,21,sign*2.6),'Head')
        for name,path in [('Fore',[(7.9,12.5),(8,6.8),(8.65,1.55)]),('Hind',[(-8.4,13.1),(-11.6,5.65),(-10.3,1.57)])]:
            parent='Spine'
            for (x,y),suffix in zip(path,['','Knee','Foot']):
                key=name+side+suffix
                joint(key,(x,y,sign*2.1),parent)
                parent=key

    def skin(x,y,z):
        side='L' if z>0 else 'R'
        w={'Spine':1}
        def blend(j,f):
            if f:
                for key in w:w[key]*=1-f
                w[j]=f
        if x<-11.5 and abs(z)<1 and (x<-12.48 or y>10):
            blend('Tail',smooth(-x,11.6,13))
            blend('Brush',1-smooth(y,5.4,8.6))
        elif y<13 and abs(x)>3 and (x<0 or x<11.9):
            leg=('Fore' if x>0 else 'Hind')+side
            blend(leg,(1-smooth(y,7.6,13))*smooth(abs(x),3,6))
            blend(leg+'Knee',1-smooth(y,4.7,8))
            blend(leg+'Foot',1-smooth(y,1.35,2.75))
        elif x>3:
            blend('Neck',smooth(x+.4*(y-16),3,10))
            blend('Head',smooth(x,10.2,14))
            blend('Ear'+side,smooth(y,20.85,22.5)*smooth(abs(z),1.45,2.5))
        return w
    mat=dict(name="Tawny",pbrMetallicRoughness=dict(baseColorTexture=dict(index=0),
             metallicFactor=0,roughnessFactor=.91))
    return points,normal,[uv[i] for i in order],[(table[i],) for i in faces],skin,[1024],mat

if __name__=='__main__':
    pack(sys.argv[1],'83e51b0066c510f0b0fa6da194c291662be9d9599ff927678280508bf02257d4',
         17.6,'Lion','src/assets/lion.glb',build)
