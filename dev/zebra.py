"""Pack hendrikReyneke's CC BY zebra. Run from repo root with the source GLB.
Uses Python's standard library and ImageMagick. See src/assets/README.md."""
import sys
from skin import smooth, pack

def build(src,read,joint):
    joint('Spine',(0,100,0),None)
    joint('Neck',(40,96,0))
    joint('Head',(99,139,0),'Neck')
    joint('Tail',(-75,122,0))
    joint('Brush',(-98,95,0),'Tail')
    for side,sign in [('L',1),('R',-1)]:
        joint('Ear'+side,(94,151,sign*6),'Head')
        for name,points in [('Fore',[(52,87),(55,42),(59,10)]),('Hind',[(-43,94),(-61,45),(-58,11)])]:
            parent='Spine'
            for (x,y),suffix in zip(points,['','Knee','Foot']):
                bone=name+side+suffix
                joint(bone,(x,y,sign*16),parent)
                parent=bone

    def skin(x,y,z):
        # Work in source centimetres. Keep a narrow overlapping influence band
        # at each joint. The brush passes behind the hocks in side projection.
        side='L' if z>0 else 'R'
        w={'Spine':1}
        def blend(j,f):
            if f:
                for key in w: w[key]*=1-f
                w[j]=f
        if x < -71 and y>65:
            blend('Tail',smooth(-x,74,86))
            blend('Brush',smooth(-x,91,105))
        elif y<99 and abs(x)>17:
            leg=('Fore' if x>0 else 'Hind')+side
            blend(leg,(1-smooth(y,59,96))*smooth(abs(x),20,40)*smooth(abs(z),2,9))
            blend(leg+'Knee',1-smooth(y,34,55))
            blend(leg+'Foot',1-smooth(y,6,17))
        elif x>32:
            blend('Neck',smooth(x+.45*(y-115),44,86))
            blend('Head',smooth(x+.32*(140-y),88,102))
            blend('Ear'+side,smooth(y,151,159)*(1-smooth(x,97,105)))
        return w

    points=[(y,1.262-z,-x) for x,y,z in read(0,'fff')]
    mat=src['materials'][0]
    mat['pbrMetallicRoughness'].update(metallicFactor=0,roughnessFactor=.89)
    mat['normalTexture']['scale']=.64
    return points,[(y,-z,-x) for x,y,z in read(1,'fff')],read(3,'ff'),read(5,'I'),skin,[1024,512],mat

if __name__=='__main__':
    pack(sys.argv[1],'db24c881e5f1f81d0cf4354c1bfbe6d0f2b04620e4f4e76d3efe28fcfb34a138',
         135,'Plains zebra','src/assets/zebra.glb',build)
