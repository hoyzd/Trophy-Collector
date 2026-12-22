"""Provisional, species-specific skeletal candidates from inspected textured source meshes.

Landmarks refer to measured 48x24 source projections. Never ship these
assets without animation review, crown removal and actual field verification.
"""
import json, math, sys, struct
from pathlib import Path
ROOT=Path(__file__).resolve().parent
sys.path.insert(0,str(ROOT.parent))
from skin import pack,smooth
from expansion_proportions import combined_warp,torso_normal
from neutral_foreleg import neutral_foreleg
rows=json.loads((ROOT/'expansion-batch-01.json').read_text())
profiles=json.loads((ROOT/'expansion-rig-landmarks.json').read_text())
root=Path(sys.argv[1] if len(sys.argv)>1 else 'candidate-output')
out=root/'rigged-candidates'
out.mkdir(exist_ok=True)
def factory(row,cfg):
    def build(src,read,joint):
        primitive=src['meshes'][0]['primitives'][0]
        assert len(src['meshes'])==1 and len(src['meshes'][0]['primitives'])==1
        attrs=primitive['attributes']
        verts=read(attrs['POSITION'],'fff')
        normals=read(attrs['NORMAL'],'fff')
        uvs=read(attrs['TEXCOORD_0'],'ff')
        idx=src['accessors'][primitive['indices']]['componentType']
        tris=read(primitive['indices'],{5123:'H',5125:'I'}[idx])
        lo=[min(v[i] for v in verts) for i in range(3)]
        hi=[max(v[i] for v in verts) for i in range(3)]
        scale=cfg['height']/(hi[1]-lo[1])
        mid=(hi[2]+lo[2])/2
        half=(hi[0]-lo[0])/2
        lateral=(hi[0]+lo[0])/2
        points=[((z-mid)*scale,(y-lo[1])*scale,-(x-lateral)*scale) for x,y,z in verts]
        normals=[(z,y,-x) for x,y,z in normals]
        extra=cfg.get('torsoLengthExtra',0.)
        neck_extra=cfg.get('neckLengthExtra',0.)
        tail_extra=cfg.get('tailLengthExtra',0.)
        neck_start,neck_end=cfg.get('neckWarpCells',[36,43])
        xmin,xmax=(lo[2]-mid)*scale,(hi[2]-mid)*scale
        if cfg.get("neutralForeleg"):
            points,normals=map(list,zip(*(neutral_foreleg(p,n,xmin,xmax,cfg['height'],half*scale,cfg['neutralForeleg']) for p,n in zip(points,normals))))
        def warp(x):
            return combined_warp(x,xmin,xmax,(cfg['hind'][0][0]+.5)/48,(cfg['fore'][0][0]+.5)/48,extra,
                (neck_start+.5)/48,(neck_end+.5)/48,neck_extra,cfg.get('tailWarpEndCell',8)/48,tail_extra)
        original_x={}
        if extra or neck_extra or tail_extra:
            adjusted=[]
            for (x,y,z),normal in zip(points,normals):
                new_x,derivative=warp(x)
                original_x[new_x]=x
                adjusted.append(((new_x,y,z),torso_normal(normal,derivative)))
            points,normals=map(list,zip(*adjusted))
        if cfg.get('removeDegenerateTriangles'):
            kept=[]
            for a,b,c in zip(tris[::3],tris[1::3],tris[2::3]):
                p,q,r=(points[i[0]] for i in (a,b,c))
                u=[q[i]-p[i] for i in range(3)];v=[r[i]-p[i] for i in range(3)]
                cross=(u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0])
                if sum(x*x for x in cross)>1e-16:kept.extend((a,b,c))
            assert len(kept)>=len(tris)*.99,'Unexpected geometry loss during degenerate removal'
            tris=kept
        anchors={}
        parents={}
        def pos(cell,side=0):
            u,v=cell
            return (warp((lo[2]+(u+.5)/48*(hi[2]-lo[2])-mid)*scale)[0],
                    cfg['height']*(1-(v+.5)/24),side*half*scale*cfg['width'])
        def bone(key,cell,parent=None,side=0):
            a=pos(cell,side)
            anchors[key]=a;parents[key]=parent;joint(key,a,parent)
        bone('Spine',cfg['spine'])
        bone('Neck',cfg['neck'],'Spine')
        bone('Head',cfg['head'],'Neck')
        for side,sgn in [('L',1),('R',-1)]:
            bone('Ear'+side,cfg['ear'],'Head',sgn)
            for label in ['hind','fore']:
                parent='Spine'
                for cell,suffix in zip(cfg[label],['','Knee','Foot']):
                    key=label.title()+side+suffix
                    bone(key,cell,parent,sgn)
                    parent=key
        parent='Spine'
        for i,cell in enumerate(cfg['tail']):
            key=['Tail','TailMid','Brush'][i];bone(key,cell,parent);parent=key
        def weights(x,y,z):
            # Head and ears move as a coherent skull; skin weighting is
            # intentionally limited to neighboring bones on one limb.
            x=original_x.get(x,x)
            u=(x/scale+mid-lo[2])/(hi[2]-lo[2])*48-.5
            v=(1-y/cfg['height'])*24-.5
            side='L' if z>=0 else 'R'
            w={'Spine':1.0}
            def blend(key,f):
                f=max(0,min(1,f))
                if f>0:
                    for k in list(w):w[k]*=1-f
                    w[key]=w.get(key,0)+f
            if cfg['style']=='upright' and u>30 and 9<v<16 and abs(z)>half*scale*.19:
                label='Fore'+side
                blend(label,smooth(u,30,36));blend(label+'Knee',smooth(v,10,13));blend(label+'Foot',smooth(u,38,43))
            elif u<cfg['tail'][0][0]-1 and v>cfg['tail'][0][1]-3 and (not cfg.get('boundedTailWeights') or v<max(t[1] for t in cfg['tail'])+4):
                blend('Tail',1-smooth(u,cfg['tail'][0][0]-5,cfg['tail'][0][0]+1))
                if len(cfg['tail'])>1:blend('TailMid',1-smooth(u,cfg['tail'][1][0]-3,cfg['tail'][1][0]+2))
                if len(cfg['tail'])>2:blend('Brush',1-smooth(u,1,4))
            elif v>=cfg['legStart']-2:
                # Blend each leg's weight near its own longitudinal column.
                # The belly stays on Spine; neighboring legs never fight over
                # a hard midpoint through a continuous patch of body mesh.
                candidates=[]
                for key in ['hind','fore']:
                    chain=cfg[key]
                    label=key.title()+side
                    width=5.5 if cfg['style']=='hare' else 5.
                    column=sum(cell[0] for cell in chain)/3
                    if cfg.get('limbFollowColumns'):
                        # Actual hind hooves lie behind the upper anchor;
                        # following measured longitudinal joint sections
                        # prevents part of the hoof from clinging to Spine.
                        for a,b in zip(chain,chain[1:]):
                            if v<=b[1]:
                                t=max(0.,min(1.,(v-a[1])/max(1.,b[1]-a[1])))
                                column=a[0]+(b[0]-a[0])*t;break
                        else:column=chain[-1][0]
                    influence=1-smooth(abs(u-column),width,width+4)
                    upper=smooth(v,cfg['legStart']-2,cfg['legStart']+3)
                    knee=smooth(v,chain[1][1]-2.5,chain[1][1]+2.5)
                    foot=smooth(v,chain[2][1]-2.5,chain[2][1]+.2)
                    candidates.extend([(label,influence*upper*(1-knee)*(1-foot)),
                        (label+'Knee',influence*upper*knee*(1-foot)),
                        (label+'Foot',influence*upper*foot)])
                total=sum(f for _,f in candidates)
                w={'Spine':max(0.,1-total)}
                for key,f in candidates:w[key]=f/max(1.,total)
            else:
                blend('Neck',smooth(u,cfg['neck'][0]-6,cfg['neck'][0]+3))
                blend('Head',smooth(u,cfg['headStart']-4,cfg['headStart']+1))
                # Sheep horns are attached to the skull rather than ear bones.
                if cfg['style'] not in ('hoofed','upright') and v<cfg['ear'][1]+3:
                    blend('Ear'+side,smooth(abs(z)/(half*scale),.30,.70)*smooth(cfg['ear'][1]+4-v,0,4))
            values=sorted(((k,f) for k,f in w.items() if f>1e-6),key=lambda p:-p[1])[:4]
            total=sum(f for _,f in values)
            return {k:f/total for k,f in values}
        mat=src['materials'][primitive.get('material',0)]
        mat['pbrMetallicRoughness'].update(metallicFactor=0,roughnessFactor=.86)
        if 'normalTexture' in mat:mat['normalTexture']['scale']=.65
        src['asset']['extras']={'source':row['source'],'creator':'Mint','license':'CC0-1.0','sourceSha256':row['sha256'],'review':'PROVISIONAL: NOT FOR LIVE GAME','style':cfg['style'],'torsoLengthExtra':extra,'neckLengthExtra':neck_extra,'tailLengthExtra':tail_extra,'neutralForeleg':bool(cfg.get('neutralForeleg'))}
        return points,normals,uvs,tris,weights,[1024,512,512],mat
    return build
results=[]
for row in rows:
    name=row['slug'];cfg=profiles[name]
    result={'species':row['species'],'status':'blocked','blockers':cfg['blockers']}
    try:
        target=out/(name+'.glb')
        pack(root/(name+'.glb'),row['sha256'],1,row['species'],target,factory(row,cfg))
        data=target.read_bytes()
        n=struct.unpack_from('<I',data,12)[0];doc=json.loads(data[20:20+n])
        assert len(doc['skins'])==1 and len(doc['skins'][0]['joints'])>=18
        result.update(status='rigged-candidate-unreviewed',bytes=len(data),joints=len(doc['skins'][0]['joints']))
    except Exception as e:
        result.update(error=str(e))
    print(json.dumps(result),flush=True);results.append(result)
(out/'rig-report.json').write_text(json.dumps(results,indent=2))
if any(r['status']=='blocked' for r in results):sys.exit(1)
