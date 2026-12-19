"""Prepare hendrikReyneke's CC BY Cheetah. See src/assets/README.md."""
import sys
from skin import smooth,pack

def groups_below(points,faces,cut):
    # Rejoin UV seam duplicates for classification only. Two feet touch
    # in side projection, so use connectivity instead of an x threshold.
    parent={}
    def root(k):
        parent.setdefault(k,k)
        while parent[k]!=k:
            parent[k]=parent[parent[k]]
            k=parent[k]
        return k
    for i in range(0,len(faces),3):
        low=[points[j] for j, in faces[i:i+3] if points[j][1]<cut]
        for p in low:parent[root(p)]=root(low[0])
    groups={}
    for p in parent:groups.setdefault(root(p),[]).append(p)
    return groups.values()

def neutral(points,faces):
    groups=groups_below(points,faces,53)
    out={}
    legs=[]
    for cluster in sorted(groups,key=len,reverse=True):
        paw=[p for p in cluster if p[1]<8]
        if min(p[1] for p in cluster)>28:continue
        if len(cluster)>150:
            x=sum(p[0] for p in paw)/len(paw)
            leg=min([-66,-5,8,64],key=lambda k:abs(k-x))
            legs.extend((p,leg) for p in cluster)
        else:
            leg=min(legs,key=lambda q:sum((a-b)**2 for a,b in zip(q[0],cluster[0])))[1]
        for p in cluster:out[p]=leg
    return out

def build(src,read,joint):
    faces=read(5,'I')
    raw=[(y,1.095621-z,-x) for x,y,z in read(0,'fff')]
    feet=neutral(raw,faces)
    sole={leg:min(p[1] for p in feet if feet[p]==leg) for leg in set(feet.values())}
    tail=next(set(g) for g in groups_below(raw,faces,90) if min(p[0] for p in g)<-90)
    tuft=set()
    points=[]
    for x,y,z in raw:
        if (x,y,z) in tail:
            point=(x-13*(1-smooth(y,38,87)),y,z)
            points.append(point)
            tuft.add(point)
            continue
        leg=feet.get((x,y,z))
        # Blend into the unposed shoulder above the connected leg islands.
        if leg is None and 53<=y<72 and abs(x)>8 and x>-65:
            leg=(64 if z>0 else 8) if x>0 else (-66 if z>0 else -5)
        if leg is not None:
            root,knee,spread={
                64:(-23,-10,-1),8:(34,23,0),
                -66:(21,17,4),-5:(-40,-26,-2)
            }[leg]
            x+=(root+(knee-root)*smooth(y,7,30))*(1-smooth(y,19,72))*(1-smooth(y,47,68)*(1-smooth(abs(z),2,10)))
            z+=spread*(1-smooth(y,14,53))
            y-=sole[leg]*(1-smooth(y,6,22))
        points.append((x,y,z))
    # Smooth the correction along edge loops, not across facing paws.
    neighbors={}
    for i in range(0,len(faces),3):
        group=[raw[j] for j, in faces[i:i+3]]
        for v in group:neighbors.setdefault(v,set()).update(group)
    shift={p:q[0]-p[0] for p,q in zip(raw,points)}
    for _ in range(4):
        shift={p:sum(shift[v] for v in neighbors[p])/len(neighbors[p])
               if 10<p[1]<72 and p not in tail else dx for p,dx in shift.items()}
    points=[(p[0]+shift[p],q[1],q[2]) for p,q in zip(raw,points)]
    joint('Spine',(0,76,0),None)
    joint('Neck',(43,81,0))
    joint('Head',(77,89,0),'Neck')
    joint('Tail',(-69,88,0))
    joint('Brush',(-80,62,0),'Tail')
    for side,sign in [('L',1),('R',-1)]:
        joint('Ear'+side,(83,97,sign*10),'Head')
        for name,path in [('Fore',[(36,68),(37,32),(37,8)]),('Hind',[(-40,77),(-55,33),(-51,8)])]:
            parent='Spine'
            for (x,y),suffix in zip(path,['','Knee','Foot']):
                key=name+side+suffix
                joint(key,(x,y,sign*10),parent)
                parent=key
    def skin(x,y,z):
        side='L' if z>0 else 'R'
        w={'Spine':1}
        def blend(j,f):
            if f:
                for key in w:w[key]*=1-f
                w[j]=f
        if (x,y,z) in tuft:
            blend('Tail',1-smooth(y,83,90))
            blend('Brush',1-smooth(y,55,68))
        elif y<76 and abs(x)>14 and x<61:
            leg=('Fore' if x>0 else 'Hind')+side
            blend(leg,(1-smooth(y,44,76))*smooth(abs(x),14,30))
            blend(leg+'Knee',1-smooth(y,24,42))
            blend(leg+'Foot',1-smooth(y,6,15))
        elif x>37:
            blend('Neck',smooth(x,38,68))
            blend('Head',smooth(x,69,82))
            blend('Ear'+side,smooth(y,96,102)*smooth(abs(z),6,10))
        return w
    mat=src['materials'][0]
    mat['doubleSided']=False
    mat['pbrMetallicRoughness'].update(metallicFactor=0,roughnessFactor=.83)
    mat['normalTexture']['scale']=.57
    return points,[(y,-z,-x) for x,y,z in read(1,'fff')],read(3,'ff'),faces,skin,[1024,512],mat

if __name__=='__main__':
    pack(sys.argv[1],'97c5782a1341f68abc12df1b294486f51f6a44bbc89e0d99efa5085cd9778d99',
         101,'Cheetah','src/assets/cheetah.glb',build)
