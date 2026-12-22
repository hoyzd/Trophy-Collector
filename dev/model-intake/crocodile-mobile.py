"""Build a separate mobile-budget crocodile candidate, retaining geometry and skin bytes."""
import hashlib, io, json, struct
from pathlib import Path
from PIL import Image

ROOT=Path(__file__).resolve().parent
SRC=ROOT/"candidates/crocodile-archive-rig-v2.glb"
OUT=ROOT/"candidates/crocodile-archive-rig-v2-mobile.glb"
REPORT=Path("candidate-review/crocodile-mobile-report.json")

def unpack(raw):
    magic,version,total,n,kind=struct.unpack_from("<4sIIII",raw)
    assert (magic,version,total,kind)==(b"glTF",2,len(raw),0x4e4f534a)
    doc=json.loads(raw[20:20+n]);end=20+n
    size,kind=struct.unpack_from("<II",raw,end)
    assert kind==0x004e4942 and end+8+size==len(raw)
    return doc,raw[end+8:]

def digest(raw):return hashlib.sha256(raw).hexdigest()

def main():
    raw=SRC.read_bytes();doc,binary=unpack(raw)
    assert len(doc["buffers"])==1 and not doc["buffers"][0].get("uri")
    assert len(doc["skins"])==1 and len(doc["skins"][0]["joints"])==19
    views=doc["bufferViews"];chunks=[]
    for v in views:
        start=v.get("byteOffset",0);end=start+v["byteLength"]
        assert v["buffer"]==0 and 0<=start<end<=len(binary)
        chunks.append(binary[start:end])
    original=[digest(c) for c in chunks]
    image_views={im["bufferView"] for im in doc["images"]}
    assert len(image_views)==len(doc["images"])==9
    assert not any(a.get("bufferView") in image_views for a in doc["accessors"])
    assert not any("sparse" in a for a in doc["accessors"])
    report=[]
    # Downsample only the largest packed body occlusion/roughness and
    # tangent-space normal maps. Do not alter the visible base-color texture.
    for i in (4,5):
        im=doc["images"][i];vi=im["bufferView"]
        with Image.open(io.BytesIO(chunks[vi])) as source:
            assert im["mimeType"]=="image/png"
            before=source.size
            assert min(before)>=512
            target=source.copy()
            target.thumbnail((768,768),Image.Resampling.LANCZOS)
            # Renormalize filtered RGB tangent normals, preserving any alpha.
            if i==5:
                target=target.convert("RGBA")
                pixels=[]
                for r,g,b,a in target.getdata():
                    x,y,z=(r/127.5-1,g/127.5-1,b/127.5-1)
                    norm=(x*x+y*y+z*z)**.5
                    if norm<1e-6:x,y,z,norm=0,0,1,1
                    pixels.append(tuple(max(0,min(255,round((v/norm+1)*127.5))) for v in (x,y,z))+(a,))
                target.putdata(pixels)
                if target.getextrema()[3]==(255,255):target=target.convert("RGB")
            encoded=io.BytesIO();target.save(encoded,format="PNG",optimize=True)
            replacement=encoded.getvalue()
            if len(replacement)<len(chunks[vi]):chunks[vi]=replacement
            report.append(dict(image=i,before=list(before),after=list(target.size) if chunks[vi]==replacement else list(before),bytes=len(chunks[vi])))
    new=bytearray()
    for i,(v,chunk) in enumerate(zip(views,chunks)):
        new.extend(b"\0"*(-len(new)%4));v["byteOffset"]=len(new);v["byteLength"]=len(chunk);new.extend(chunk)
        if i not in image_views:assert digest(chunk)==original[i],"Geometry or skin changed"
    new.extend(b"\0"*(-len(new)%4));doc["buffers"][0]["byteLength"]=len(new)
    doc["asset"].setdefault("extras",{})["mobileTextureAdaptation"]="Body packed and normal textures reduced; original albedo, mesh, skin and material assignments retained."
    head=json.dumps(doc,separators=(",",":"),ensure_ascii=True).encode();head+=b" "*(-len(head)%4)
    payload=struct.pack("<4sIII4s",b"glTF",2,28+len(head)+len(new),len(head),b"JSON")+head+struct.pack("<I4s",len(new),b"BIN\0")+new
    assert len(payload)<3_000_000,"Candidate remains above mobile budget"
    check,blob=unpack(payload)
    for i,v in enumerate(check["bufferViews"]):
        if i not in image_views:assert digest(blob[v["byteOffset"]:v["byteOffset"]+v["byteLength"]])==original[i]
    OUT.write_bytes(payload)
    REPORT.parent.mkdir(exist_ok=True)
    REPORT.write_text(json.dumps(dict(before=len(raw),after=len(payload),sourceSha256=digest(raw),mobileSha256=digest(payload),images=report,unchangedNonImageViews=len(views)-len(image_views)),indent=2))
    print(REPORT.read_text())
if __name__=="__main__":main()
