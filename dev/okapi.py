"""Rig the reviewed neutral CC0 Mint okapi. Source digest is pinned."""
import sys
from skin import pack,smooth

def build(src,read,joint):
    # Source +Z faces forward and Y is up. Center between the hooves.
    points=[(z+.32,y+.939258,-x) for x,y,z in read(0,'fff')]
    normals=[(z,y,-x) for x,y,z in read(1,'fff')]
    joint('Spine',(0,1.08,0),None)
    joint('Neck',(.43,1.13,0))
    joint('Head',(.94,1.61,0),'Neck')
    joint('Tail',(-.49,1.10,0))
    joint('Brush',(-.60,.72,0),'Tail')
    for side,sign in [('L',1),('R',-1)]:
        joint('Ear'+side,(.91,1.68,sign*.095),'Head')
        for name,chain in [('Fore',[(.40,.89),(.42,.45),(.45,.065)]),
                           ('Hind',[(-.38,1.00),(-.44,.46),(-.40,.065)])]:
            parent='Spine'
            for (x,y),suffix in zip(chain,['','Knee','Foot']):
                key=name+side+suffix
                joint(key,(x,y,sign*.125),parent)
                parent=key
    def weights(x,y,z):
        side='L' if z>0 else 'R'
        w={'Spine':1.0}
        def blend(key,f):
            if f:
                for k in w:w[k]*=1-f
                w[key]=f
        if x<-.49 and y>.60:
            blend('Tail',1-smooth(x,-.59,-.49))
            blend('Brush',(1-smooth(y,.76,.96))*(1-smooth(x,-.57,-.49)))
        elif y<1.0:
            leg=('Fore' if x>0 else 'Hind')+side
            blend(leg,(1-smooth(y,.64,1.0))*smooth(abs(x),.10,.28))
            blend(leg+'Knee',1-smooth(y,.35,.55))
            blend(leg+'Foot',1-smooth(y,.065,.16))
        elif x>.34:
            blend('Neck',smooth(x,.34,.57))
            blend('Head',smooth(x,.69,.92)*smooth(y,1.36,1.52))
            blend('Ear'+side,smooth(abs(z),.105,.19)*smooth(y,1.60,1.75))
        return w
    mat=src['materials'][0]
    mat['pbrMetallicRoughness'].update(metallicFactor=0,roughnessFactor=.86)
    mat['normalTexture']['scale']=.65
    src['asset']['extras']={'source':'https://mint.gg/free-3d-models/okapi','creator':'Mint','license':'CC0-1.0'}
    return points,normals,read(2,'ff'),read(3,'I'),weights,[1024,512,512],mat

if __name__=='__main__':
    pack(sys.argv[1],'b1aee3ce9cb47106ab1f8a7cbfc9ae05eb637ff00ec9ae1ed3e44f3e65fb458b',1.2,'Okapi','src/assets/okapi.glb',build)

# Candidate must pass the explicit mobile transfer, skin-weight and visual gates.
