"""Rig the CC0 giraffe, flatten donor ossicones for measured replacements."""
import sys
from skin import pack,smooth

def build(src,read,joint):
    points=[]
    for x,y,z in read(0,'fff'):
        y+=.9568262696266174
        # Donor ossicones occupy the central crown above the ear bases.
        if .34<z<.45 and abs(x)<.078 and y>1.84:
            y=1.84+(y-1.84)*.075
        points.append((z+.25,y,-x))
    normals=[(z,y,-x) for x,y,z in read(1,'fff')]
    joint('Spine',(0,.91,0),None)
    joint('Neck',(.32,.98,0))
    joint('NeckMid',(.42,1.40,0),'Neck')
    joint('Head',(.64,1.73,0),'NeckMid')
    joint('Tail',(-.30,.94,0))
    joint('Brush',(-.37,.40,0),'Tail')
    for side,sign in [('L',1),('R',-1)]:
        joint('Ear'+side,(.64,1.78,sign*.065),'Head')
        for name,chain in [('Fore',[(.29,.77),(.27,.39),(.29,.045)]),
                           ('Hind',[(-.23,.80),(-.25,.41),(-.25,.045)])]:
            parent='Spine'
            for (x,y),suffix in zip(chain,['','Knee','Foot']):
                key=name+side+suffix
                joint(key,(x,y,sign*.10),parent)
                parent=key
    def weights(x,y,z):
        side='L' if z>0 else 'R'
        if y>1.11:
            if y<1.49:
                n=smooth(y,1.11,1.28)
                m=smooth(y,1.30,1.49)
                return {'Spine':1-n,'Neck':n*(1-m),'NeckMid':n*m}
            h=smooth(y,1.55,1.70)
            e=smooth(abs(z),.075,.14)*smooth(y,1.72,1.82)
            return {'NeckMid':(1-h)*(1-e),'Head':h*(1-e),'Ear'+side:e}
        w={'Spine':1.0}
        def blend(key,f):
            if f:
                for k in w:w[k]*=1-f
                w[key]=f
        if x<-.31 and y>.29:
            blend('Tail',1-smooth(x,-.38,-.31))
            blend('Brush',(1-smooth(y,.48,.78))*(1-smooth(x,-.36,-.31)))
        elif y<.86:
            leg=('Fore' if x>0 else 'Hind')+side
            blend(leg,(1-smooth(y,.59,.86))*smooth(abs(x),.09,.20))
            blend(leg+'Knee',1-smooth(y,.31,.47))
            blend(leg+'Foot',1-smooth(y,.045,.12))
        elif x>.24:
            blend('Neck',smooth(x,.24,.39)*smooth(y,.86,1.10))
        return w
    mat=src['materials'][0]
    mat['pbrMetallicRoughness'].update(metallicFactor=0,roughnessFactor=.88)
    mat['normalTexture']['scale']=.65
    src['asset']['extras']={'source':'https://mint.gg/free-3d-models/giraffe','creator':'Mint','license':'CC0-1.0'}
    return points,normals,read(2,'ff'),read(3,'I'),weights,[1024,512,512],mat
if __name__=='__main__':
    pack(sys.argv[1],'36e1d03c693e325ea005ef7dec989a66cb6a3be6ac3860ae5abb25ef052765ab',.83,'Giraffe','src/assets/giraffe.glb',build)
