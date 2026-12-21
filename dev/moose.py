"""Build a textured articulated moose from the antlerless CC0 source.
The skull is free of donor antlers; trophy geometry is generated in-game.
"""
import sys
from skin import pack,smooth

def build(src,read,joint):
    points=[(z+.31,y+.9148385524749756,-x) for x,y,z in read(0,'fff')]
    normals=[(z,y,-x) for x,y,z in read(1,'fff')]
    joint('Spine',(0,1.10,0),None)
    joint('Neck',(.43,1.24,0))
    joint('Head',(.85,1.54,0),'Neck')
    joint('Tail',(-.47,1.19,0))
    joint('Brush',(-.59,1.02,0),'Tail')
    for side,sign in [('L',1),('R',-1)]:
        joint('Ear'+side,(.85,1.66,sign*.10),'Head')
        for name,chain in [('Fore',[(.40,.99),(.39,.48),(.43,.065)]),
                           ('Hind',[(-.42,1.10),(-.47,.51),(-.43,.065)])]:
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
        if x<-.51 and y>1.0:
            blend('Tail',1-smooth(x,-.60,-.51))
            blend('Brush',(1-smooth(y,.99,1.17))*(1-smooth(x,-.60,-.51)))
        elif y<1.07:
            leg=('Fore' if x>0 else 'Hind')+side
            blend(leg,(1-smooth(y,.76,1.07))*smooth(abs(x),.11,.29))
            blend(leg+'Knee',1-smooth(y,.38,.58))
            blend(leg+'Foot',1-smooth(y,.065,.16))
        elif x>.35:
            blend('Neck',smooth(x,.35,.66))
            blend('Head',smooth(x,.66,.88)*smooth(y,1.26,1.48))
            blend('Ear'+side,smooth(abs(z),.12,.22)*smooth(y,1.59,1.76))
        return w
    mat=src['materials'][0]
    mat['pbrMetallicRoughness'].update(metallicFactor=0,roughnessFactor=.88)
    mat['normalTexture']['scale']=.65
    src['asset']['extras']={'source':'https://mint.gg/free-3d-models/cow-moose','creator':'Mint','license':'CC0-1.0'}
    return points,normals,read(2,'ff'),read(3,'I'),weights,[1024,512,512],mat
if __name__=='__main__':
    pack(sys.argv[1],'3d674a471903ae8bffe0d319b0646677211632e3f82ff0fd62f293438c62c278',1.16,'Moose','src/assets/moose.glb',build)
