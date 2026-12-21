"""Build a textured articulated elk from the antlerless CC0 source.
The skull is free of donor antlers; trophy geometry is generated in-game.
"""
import sys
from skin import pack,smooth

def build(src,read,joint):
    points=[(z+.24,y+.9567826986312866,-x) for x,y,z in read(0,'fff')]
    normals=[(z,y,-x) for x,y,z in read(1,'fff')]
    joint('Spine',(0,1.10,0),None)
    joint('Neck',(.48,1.16,0))
    joint('Head',(.83,1.64,0),'Neck')
    joint('Tail',(-.58,1.22,0))
    joint('Brush',(-.68,.88,0),'Tail')
    for side,sign in [('L',1),('R',-1)]:
        joint('Ear'+side,(.80,1.72,sign*.11),'Head')
        for name,chain in [('Fore',[(.42,.92),(.42,.45),(.49,.065)]),
                           ('Hind',[(-.40,1.03),(-.50,.47),(-.43,.065)])]:
            parent='Spine'
            for (x,y),suffix in zip(chain,['','Knee','Foot']):
                key=name+side+suffix
                joint(key,(x,y,sign*.145),parent)
                parent=key
    def weights(x,y,z):
        side='L' if z>0 else 'R'
        w={'Spine':1.0}
        def blend(key,f):
            if f:
                for k in w:w[k]*=1-f
                w[key]=f
        if x<-.58 and y>.78:
            blend('Tail',1-smooth(x,-.68,-.58))
            blend('Brush',(1-smooth(y,.90,1.09))*(1-smooth(x,-.66,-.58)))
        elif y<1.0:
            leg=('Fore' if x>0 else 'Hind')+side
            blend(leg,(1-smooth(y,.63,1.0))*smooth(abs(x),.11,.29))
            blend(leg+'Knee',1-smooth(y,.34,.55))
            blend(leg+'Foot',1-smooth(y,.065,.16))
        elif x>.35:
            blend('Neck',smooth(x,.35,.66))
            blend('Head',smooth(x,.73,.99)*smooth(y,1.39,1.58))
            blend('Ear'+side,smooth(abs(z),.12,.22)*smooth(y,1.69,1.83))
        return w
    mat=src['materials'][0]
    mat['pbrMetallicRoughness'].update(metallicFactor=0,roughnessFactor=.88)
    mat['normalTexture']['scale']=.65
    src['asset']['extras']={'source':'https://mint.gg/free-3d-models/cow-elk','creator':'Mint','license':'CC0-1.0'}
    return points,normals,read(2,'ff'),read(3,'I'),weights,[1024,512,512],mat
if __name__=='__main__':
    pack(sys.argv[1],'c1118ab11b28760b64535530ecb11fe06afec94a697cbe1e23fcaf16a0cd25c8',1.25,'Elk','src/assets/elk.glb',build)
