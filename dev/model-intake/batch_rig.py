"""First-pass independent rigs for four reviewed CC0 source meshes.
Every candidate remains in the draft until its animated visual review passes.
Landmarks are measured in each source's native coordinates before scaling.
"""
import sys
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parents[1]))
from skin import pack,smooth

SOURCES={
 'buffalo':('b25b83b3aba12b10c5c26a86e4a28ae1241b1dedcfd83864997ec9b6a52a9d33','cape-buffalo',1.35,.8407277464866638,.25),
 'leopard':('24230994a10763f5208ee21440c05bb06e25696fed031bb9c8b7c6f0d15e8bf5','leopard',.99,.629218578338623,0),
 'crocodile':('afc3a4479606ea308f99cb89a6f6fcabc4f35e97de5145abe55a953c38dfc5dc','crocodile',.62,.3070228397846222,0),
 'ostrich':('35717a309cf7cb9ae4daf352e7a3c1ab4c76335511c19c27f95faf8ed8f25aec','ostrich',1.22,.9461694955825806,0),
 'bushpig':('7b0a5b2a02b54ff356dad8936289fb12259dd20697e3e1ba8626032f0f5b40a1','wild-boar',1.55,.6446959972381592,.15)
}

def factory(name):
    digest,slug,unit,floor,shift=SOURCES[name]
    def build(src,read,joint):
        points=[]
        for xx,yy,zz in read(0,'fff'):
            x,y,z=zz+shift,yy+floor,-xx
            if name=='buffalo' and x>.53 and y>1.16:
                # Compress broad donor horn tips into the skull envelope.
                # The review must reject any remaining visible double horns.
                factor=smooth(abs(z),.21,.30)*smooth(y,1.13,1.25)
                z*=1-.76*factor
                y-=max(0,y-1.22)*factor*.95
            if name=='bushpig':
                # Adapt the CC0 boar donor, not a verified bushpig source.
                y+=.10*smooth(y,.04,.48)
                z*=1-.13*smooth(y,.30,.85)
                x-=.065*smooth(x,.54,1.05)
                if x>.72 and y<.83:
                    z*=.76
                    y-=max(0,y-.65)*smooth(abs(z),.095,.17)*.88
                    z*=1-.35*smooth(abs(z),.11,.18)*smooth(y,.46,.67)
            if name=='leopard':
                # Neutralize the offset left/right stance without moving coat UVs.
                z-=.13*(1-smooth(y,.50,.82))
                # Raise the naturally dipped skull slightly. Keep the
                # donor's muzzle shape and avoid stretching it in gait.
                y+=.055*smooth(x,.48,.80)
            points.append((x,y,z))
        normals=[(z,y,-x) for x,y,z in read(1,'fff')]
        anchors={}
        def bone(key,xyz,parent='Spine'):
            anchors[key]=xyz
            joint(key,xyz,parent)
        if name=='buffalo':
            bone('Spine',(0,1.02,0),None)
            bone('Neck',(.55,1.07,0));bone('Head',(.92,1.21,0),'Neck')
            bone('Tail',(-.60,1.04,0));bone('Brush',(-.65,.52,0),'Tail')
            for side,s in [('L',1),('R',-1)]:
                bone('Ear'+side,(.91,1.19,s*.20),'Head')
                for label,chain in [('Fore',[(.42,.77),(.39,.37),(.42,.055)]),('Hind',[(-.45,.89),(-.51,.41),(-.45,.055)])]:
                    p='Spine'
                    for (x,y),suffix in zip(chain,['','Knee','Foot']):
                        key=label+side+suffix;bone(key,(x,y,s*.16),p);p=key
        elif name=='bushpig':
            bone('Spine',(0,.92,0),None)
            bone('Neck',(.48,.92,0));bone('Head',(.70,.90,0),'Neck')
            bone('Tail',(-.55,.89,0));bone('Brush',(-.70,.66,0),'Tail')
            for side,s in [('L',1),('R',-1)]:
                bone('Ear'+side,(.56,1.11,s*.16),'Head')
                for label,chain in [('Fore',[(.35,.60),(.34,.29),(.39,.055)]),('Hind',[(-.41,.65),(-.45,.31),(-.39,.055)])]:
                    p='Spine'
                    for (x,y),suffix in zip(chain,['','Knee','Foot']):
                        key=label+side+suffix;bone(key,(x,y,s*.14),p);p=key
        elif name=='leopard':
            bone('Spine',(0,.85,.10),None)
            bone('Neck',(.37,.86,.12));bone('Head',(.60,.87,.14),'Neck')
            bone('Tail',(-.52,.91,.10));bone('Brush',(-.80,.94,-.13),'Tail')
            for side,s in [('L',1),('R',-1)]:
                bone('Ear'+side,(.58,.94,.14+s*.11),'Head')
                fore=[(.26,.68),(.30,.29),(.44,.055)]
                hind=[(-.41,.83),(-.52,.32),(-.44,.055)]
                for label,chain in [('Fore',fore),('Hind',hind)]:
                    p='Spine'
                    for (x,y),suffix in zip(chain,['','Knee','Foot']):
                        key=label+side+suffix;bone(key,(x,y,s*.22+.10*(smooth(y,.45,.8))),p);p=key
        elif name=='crocodile':
            bone('Spine',(0,.36,0),None)
            bone('Neck',(.34,.37,0));bone('Head',(.60,.42,0),'Neck');bone('Jaw',(.54,.32,0),'Head')
            bone('Tail',(-.39,.36,0));bone('TailMid',(-.62,.37,.17),'Tail');bone('Brush',(-.83,.36,.43),'TailMid')
            for side,s in [('L',1),('R',-1)]:
                for label,x in [('Fore',.34),('Hind',-.29)]:
                    bone(label+side,(x,.32,s*.18))
                    bone(label+side+'Knee',(x-.08,.19,s*.37),label+side)
                    bone(label+side+'Foot',(x+.08,.04,s*.55),label+side+'Knee')
        else:
            bone('Spine',(0,1.00,0),None)
            bone('Neck',(.39,1.13,0));bone('NeckMid',(.49,1.48,0),'Neck');bone('Head',(.54,1.73,0),'NeckMid')
            bone('Tail',(-.39,1.02,0))
            for side,s in [('L',1),('R',-1)]:
                bone('Wing'+side,(.02,1.03,s*.23))
                bone('Hind'+side,(-.02,.70,s*.14))
                bone('Hind'+side+'Knee',(-.015,.37,s*.13),'Hind'+side)
                bone('Hind'+side+'Foot',(.02,.055,s*.14),'Hind'+side+'Knee')
        def weights(x,y,z):
            side='L' if z> (0.08 if name=='leopard' and y>.65 else 0) else 'R'
            w={'Spine':1.}
            def blend(key,f):
                if f:
                    for k in w:w[k]*=1-f
                    w[key]=f
            if name=='ostrich':
                if y<.68:
                    leg='Hind'+side
                    blend(leg,1-smooth(y,.58,.68))
                    blend(leg+'Knee',1-smooth(y,.27,.46))
                    blend(leg+'Foot',1-smooth(y,.055,.15))
                elif y>1.26 and x>.30:
                    blend('Neck',smooth(y,1.26,1.4))
                    blend('NeckMid',smooth(y,1.43,1.61))
                    blend('Head',smooth(y,1.63,1.75))
                elif x<-.36:blend('Tail',1-smooth(x,-.55,-.36))
                else:blend('Wing'+side,smooth(abs(z),.19,.32)*smooth(y,.73,.88))
            elif name=='crocodile':
                if x<-.40 and (y>.27 or abs(z)<.30 or x<-.54):
                    # Tail follows the lateral bend of the donor; broad
                    # rear feet remain on the leg chain.
                    blend('Tail',1-smooth(x,-.58,-.40))
                    blend('TailMid',1-smooth(x,-.76,-.55))
                    blend('Brush',1-smooth(x,-.90,-.75))
                elif y<.31 and abs(z)>.20 and x<.56:
                    leg=('Fore' if x>0 else 'Hind')+side
                    blend(leg,smooth(abs(z),.20,.34))
                    blend(leg+'Knee',smooth(abs(z),.32,.47))
                    blend(leg+'Foot',smooth(abs(z),.46,.64))
                elif x>.31:
                    blend('Neck',smooth(x,.31,.52))
                    blend('Head',smooth(x,.52,.71))
                    blend('Jaw',(1-smooth(y,.27,.34))*smooth(x,.53,.69))
            elif name=='leopard':
                # Head and neck are weighted before low extremities so a
                # naturally lowered muzzle cannot be driven by a foreleg.
                if x>.50:
                    blend('Neck',smooth(x,.45,.58))
                    blend('Head',smooth(x,.54,.68))
                    blend('Ear'+side,smooth(abs(z-.14),.11,.22)*smooth(y,.86,1.03))
                elif x<-.58 and y>.55:
                    blend('Tail',1-smooth(x,-.74,-.58))
                    blend('Brush',1-smooth(x,-.89,-.73))
                elif y<.69:
                    leg=('Fore' if x>0 else 'Hind')+side
                    blend(leg,1-smooth(y,.50,.69))
                    blend(leg+'Knee',1-smooth(y,.26,.43))
                    blend(leg+'Foot',1-smooth(y,.055,.15))
                elif x>.27:
                    blend('Neck',smooth(x,.27,.49))
            else:
                h=.60 if name=='bushpig' else .74
                if x<(-.57 if name=='leopard' else -.55) and y>h:
                    blend('Tail',1-smooth(x,-.75,-.55))
                    blend('Brush',1-smooth(x,-.89,-.72))
                elif y<h:
                    leg=('Fore' if x>0 else 'Hind')+side
                    blend(leg,1-smooth(y,h-.19,h))
                    blend(leg+'Knee',1-smooth(y,.25,.43))
                    blend(leg+'Foot',1-smooth(y,.055,.15))
                elif name=='bushpig' and x>.38:
                    blend('Neck',smooth(x,.38,.60))
                    blend('Head',smooth(x,.56,.78))
                    blend('Ear'+side,smooth(abs(z),.105,.20)*smooth(y,1.10,1.30))
                elif x>(.34 if name=='leopard' else .52):
                    blend('Neck',smooth(x,.34,.68) if name=='leopard' else smooth(x,.52,.75))
                    blend('Head',smooth(x,.55,.72) if name=='leopard' else smooth(x,.72,.91))
                    blend('Ear'+side,smooth(abs(z),.13,.25)*smooth(y,.87,1.05) if name=='leopard' else smooth(abs(z),.19,.28)*smooth(y,1.10,1.25))
            return w
        mat=src['materials'][0]
        mat['pbrMetallicRoughness'].update(metallicFactor=0,roughnessFactor=.87)
        mat['normalTexture']['scale']=.64
        src['asset']['extras']={'source':'https://mint.gg/free-3d-models/'+slug,'creator':'Mint','license':'CC0-1.0'}
        return points,normals,read(2,'ff'),read(3,'I'),weights,[1024,512,512],mat
    return build

if __name__=='__main__':
    for name in sys.argv[1:] or SOURCES:
        digest,slug,unit,_,_=SOURCES[name]
        source='boar-donor' if name=='bushpig' else name
        pack('dev/model-intake/candidates/'+source+'.glb',digest,unit,name.title(),'src/assets/'+name+'.glb',factory(name))
