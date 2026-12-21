"""Rig the reviewed static crocodile source, keeping its original texture/material geometry.
Candidate only: no live asset registry or save edits. Verify provenance before release.
"""
import hashlib, json, math, struct
from pathlib import Path

ROOT=Path(__file__).resolve().parent
SOURCE=ROOT/"candidates/crocodile-archive-a1477140.glb"
OUT=ROOT/"candidates/crocodile-archive-rig-v2.glb"
SHA="eb223f5b596f738c0cfd085782ee6a25e06c80d0dd0cd5aedebf4e9c8a0d30a2"

def smooth(x,a,b):
    t=max(0,min(1,(x-a)/(b-a)))
    return t*t*(3-2*t)

def build():
    raw=SOURCE.read_bytes()
    assert hashlib.sha256(raw).hexdigest()==SHA,"source revision mismatch"
    magic,version,total,length,kind=struct.unpack_from("<4sIIII",raw)
    assert (magic,version,total,kind)==(b"glTF",2,len(raw),0x4e4f534a)
    end=20+length
    doc=json.loads(raw[20:end])
    n,kind=struct.unpack_from("<II",raw,end)
    assert kind==0x004e4942 and end+8+n==len(raw)
    binary=bytearray(raw[end+8:])
    assert not doc.get("skins") and len(doc["meshes"])==3
    assert [m["name"] for m in doc["materials"]]==["teeth","body","eyes"]
    assert len(doc["buffers"])==1 and not doc["buffers"][0].get("uri")
    assert all("bufferView" in im for im in doc["images"])
    def rows(i):
        a=doc["accessors"][i];v=doc["bufferViews"][a["bufferView"]]
        assert a["componentType"]==5126 and a["type"]=="VEC3" and "sparse" not in a
        start=v.get("byteOffset",0)+a.get("byteOffset",0);stride=v.get("byteStride",12)
        return [struct.unpack_from("<3f",binary,start+j*stride) for j in range(a["count"])]
    def put(data,fmt,kind,typ):
        binary.extend(bytes(-len(binary)%4))
        start=len(binary)
        binary.extend(b"".join(struct.pack("<"+fmt,*row) for row in data))
        doc["bufferViews"].append(dict(buffer=0,byteOffset=start,byteLength=len(binary)-start))
        doc["accessors"].append(dict(bufferView=len(doc["bufferViews"])-1,componentType=kind,count=len(data),type=typ))
        return len(doc["accessors"])-1
    # Donor mesh is Y-up and head faces -Z. Coordinates are in source space.
    # Preserve original positions and UVs; apply shared orientation at root.
    bones=[];anchors={};nodes=[dict(name="CrocodileCandidate",translation=[0,.151047006,0],rotation=[0,-math.sqrt(.5),0,math.sqrt(.5)],children=[])]
    def bone(name,point,parent=None):
        i=len(nodes);base=anchors[parent][1] if parent else (0,0,0)
        anchors[name]=(i,point);bones.append(name)
        nodes.append(dict(name=name,translation=[a-b for a,b in zip(point,base)],children=[]))
        nodes[anchors[parent][0] if parent else 0]["children"].append(i)
    bone("Spine",(0,.015,-.10))
    bone("Neck",(0,.035,-.38),"Spine")
    bone("Head",(0,.055,-.62),"Neck")
    bone("Jaw",(0,-.012,-.60),"Head")
    bone("Tail",(0,.025,.26),"Spine")
    bone("TailMid",(0,.014,.52),"Tail")
    bone("Brush",(0,.005,.77),"TailMid")
    for side,sign in (("L",1),("R",-1)):
        for label,z in (("Fore",-.37),("Hind",.17)):
            limb=label+side
            bone(limb,(sign*.105,-.015,z),"Spine")
            bone(limb+"Knee",(sign*.18,-.075,z+.035),limb)
            bone(limb+"Foot",(sign*.25,-.12,z-.02),limb+"Knee")
    def influence(point,material):
        x,y,z=point;side="L" if x>=0 else "R";w={"Spine":1.0}
        def blend(k,t):
            if t<=0:return
            for key in w:w[key]*=1-t
            w[k]=w.get(k,0)+t
        if material==2: # Eyes must follow the skull, never deform with a limb.
            w={"Head":1.0}
        elif z<-.38:
            blend("Neck",1-smooth(z,-.58,-.38))
            blend("Head",1-smooth(z,-.72,-.55))
            # Lower jaw hinge: provisional geometric weights, visual test mandatory.
            blend("Jaw",(1-smooth(y,-.015,.028))*(1-smooth(z,-.73,-.60)))
        elif z>.27 and abs(x)<.15:
            blend("Tail",smooth(z,.27,.40))
            blend("TailMid",smooth(z,.43,.66))
            blend("Brush",smooth(z,.67,.88))
        elif y<.035 and abs(x)>.09:
            leg=("Fore" if z<-.1 else "Hind")+side
            blend(leg,smooth(abs(x),.09,.17)*(1-smooth(y,-.035,.035)))
            blend(leg+"Knee",smooth(abs(x),.15,.23)*(1-smooth(y,-.04,.015)))
            blend(leg+"Foot",smooth(abs(x),.21,.29)*(1-smooth(y,-.075,-.025)))
        pairs=sorted(((bones.index(k),v) for k,v in w.items() if v>1e-8),key=lambda kv:-kv[1])[:4]
        total=sum(v for _,v in pairs)
        pairs=[(i,v/total) for i,v in pairs]+[(0,0)]*(4-len(pairs))
        assert abs(sum(v for _,v in pairs)-1)<1e-6
        return tuple(i for i,_ in pairs),tuple(v for _,v in pairs)
    inverse=put([(1,0,0,0,0,1,0,0,0,0,1,0,-x,-y,-z,1) for _,(x,y,z) in anchors.values()],"16f",5126,"MAT4")
    doc["skins"]=[dict(name="Crocodile independent rig v2",joints=[anchors[b][0] for b in bones],inverseBindMatrices=inverse,skeleton=anchors["Spine"][0])]
    vertex_count=0
    for i,mesh in enumerate(doc["meshes"]):
        assert len(mesh["primitives"])==1
        p=mesh["primitives"][0]
        points=rows(p["attributes"]["POSITION"]);vertex_count+=len(points)
        influences=[influence(pt,p["material"]) for pt in points]
        p["attributes"]["JOINTS_0"]=put([a for a,_ in influences],"4B",5121,"VEC4")
        p["attributes"]["WEIGHTS_0"]=put([b for _,b in influences],"4f",5126,"VEC4")
        nodes[0]["children"].append(len(nodes))
        nodes.append(dict(name=doc["materials"][p["material"]]["name"].title(),mesh=i,skin=0))
    # Empty children arrays are unnecessary and not permitted by some validators.
    for node in nodes:
        if node.get("children")==[]:node.pop("children")
    doc["nodes"]=nodes;doc["scenes"]=[dict(nodes=[0])];doc["scene"]=0
    doc["asset"].setdefault("extras",{}).update(source="https://sketchfab.com/3d-models/a1477140d1b94982bf37de25c76b9ede",creator="renceed",license="CC-BY-4.0 (archive metadata; verify original grant before release)",changes="Independent shared skin, normalized orientation and ground plane; original geometry, UVs, textures and materials retained.")
    binary.extend(bytes(-len(binary)%4));doc["buffers"][0]["byteLength"]=len(binary)
    header=json.dumps(doc,separators=(",",":")).encode();header+=b" "*(-len(header)%4)
    OUT.write_bytes(struct.pack("<4sIII4s",b"glTF",2,28+len(header)+len(binary),len(header),b"JSON")+header+struct.pack("<I4s",len(binary),b"BIN\0")+binary)
    assert len(bones)==19 and vertex_count==5720
    print(json.dumps(dict(file=OUT.name,sha256=hashlib.sha256(OUT.read_bytes()).hexdigest(),joints=len(bones),vertices=vertex_count,materials=len(doc["materials"]),status="candidate-not-approved")))
if __name__=="__main__":
    build()
