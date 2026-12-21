"""Select genuinely redistributable candidates from the public Objaverse 1.0 archive.
Never request non-public Sketchfab files, evade source restrictions, or
register a downloaded candidate as a game model. Limit to six per species.
"""
import concurrent.futures as cf
import gzip, hashlib, json, pathlib, re, struct, urllib.request
ROOT=pathlib.Path(__file__).resolve().parent
OUT=ROOT/"candidates"
OUT.mkdir(exist_ok=True)
BASE="https://huggingface.co/datasets/allenai/objaverse/resolve/main/"
def read(path,limit=64*1024*1024):
    with urllib.request.urlopen(BASE+path,timeout=75) as response:
        data=response.read(limit+1)
    if len(data)>limit: raise ValueError("download exceeds audit limit")
    return data
def jgz(path):
    return json.loads(gzip.decompress(read(path)))
paths=jgz("object-paths.json.gz")
labels=jgz("lvis-annotations.json.gz")
targets={
 "Ostrich":(["ab949cc33dfc4c06a7b79bbf8709ebe6"],("ostrich",)),
 "Leopard":(["5a36868106f843d4a24d87334f1550fe","5ce7036dacb34b3c813f4e7ff7b46bc0"],("leopard",)),
 "Crocodile":(["0dc0283f0a7047f6b49044cce2fd648b","28905f29a8b44fa8a285eac47dd42932","4a8ff44ab97742049d6e236fa1019247","a1477140d1b94982bf37de25c76b9ede"],("crocodile",)),
 "Buffalo":([],("buffalo","water_buffalo")),
 "Bushpig":([],("wild_boar","boar","pig"))
}
groups={}
for species,(explicit,keys) in targets.items():
    ids=list(dict.fromkeys(explicit+[i for k,vs in labels.items() if k.lower().split("_(")[0] in keys for i in vs]))
    groups[species]=[i for i in ids if i in paths][:75]
    print("INDEX",species,len(groups[species]),flush=True)
chunks={paths[i].split("/")[1] for ids in groups.values() for i in ids}
def metadata(chunk):
    return jgz("metadata/"+chunk+".json.gz")
with cf.ThreadPoolExecutor(max_workers=5) as pool:
    data={}
    for value in pool.map(metadata,sorted(chunks)):data.update(value)
# Objaverse 1.0 uses Sketchfab short slugs, including "by" for CC BY.
# https://objaverse.allenai.org/docs/objaverse-1.0/
# Preserve exact source license; a candidate still needs original provenance review.
allowed={"by","cc-by","cc-by-4.0","cc0","cc0-1.0","https://creativecommons.org/licenses/by/4.0/","https://creativecommons.org/publicdomain/zero/1.0/"}
def allowed_license(value):
    if isinstance(value,dict):
        value=value.get("slug") or value.get("url") or ""
    normalized=str(value).strip().lower().rstrip("/")
    return normalized in {v.rstrip("/") for v in allowed}
# Explicitly reject noncommercial, no-derivatives and unknown licenses.
assert all(allowed_license(x) for x in ("by", "cc0", {"slug":"by"}, "https://creativecommons.org/licenses/by/4.0"))
assert not any(allowed_license(x) for x in ("by-nc", "by-nd", "by-nc-sa", "by-sa", "", None))
reject=re.compile(r"cartoon|voxel|minecraft|low.poly|statue|sculpture|toy|logo|skeleton|skull|weapon|mask|stylized|chibi|fortnite|pokemon",re.I)
name_match={"Ostrich":r"ostrich","Leopard":r"leopard","Crocodile":r"crocodile|crocodylus","Buffalo":r"cape buffalo|african buffalo|syncerus","Bushpig":r"bush.?pig|potamochoerus larvatus"}
candidates=[]
for species,ids in groups.items():
    matched=[]
    for uid in ids:
        m=data.get(uid,{})
        lic=m.get("license","")
        if isinstance(lic,dict):lic=lic.get("slug","") or lic.get("url","")
        if not allowed_license(lic):continue
        title=m.get("name","")
        if reject.search(title) or not re.search(name_match[species],title,re.I):continue
        faces=int(m.get("faceCount") or 0)
        if faces and not 1200<=faces<=250000:continue
        if m.get("isDownloadable") is False:continue
        explicit=uid in targets[species][0]
        score=(100 if explicit else 0)+(35 if m.get("animationCount",0) else 0)+(15 if re.search("realistic|rigged|animated",title,re.I) else 0)
        matched.append((score,uid,m,lic))
    print("LICENSED_MATCHES",species,len(matched),flush=True)
    for _,uid,m,lic in sorted(matched,key=lambda x:(-x[0],x[1]))[:6]:
        candidates.append((species,uid,m,lic))
def fetch(item):
    species,uid,m,lic=item
    result={"species":species+"-archive-"+uid[:8],"uid":uid,"source":"https://sketchfab.com/3d-models/"+uid,"download":BASE+paths[uid],"license":lic,"creator":m.get("user",{}).get("username",""),"title":m.get("name",""),"status":"download-failed"}
    try:
        raw=read(paths[uid],25*1024*1024)
        magic,ver,size,n,typ=struct.unpack_from("<4sIIII",raw,0)
        if magic!=b"glTF" or ver!=2 or size!=len(raw) or typ!=0x4e4f534a or n>len(raw)-20:raise ValueError("invalid GLB")
        g=json.loads(raw[20:20+n])
        if any(k in json.dumps(g).lower() for k in ("bulk downloads are not allowed","access denied","login required")):raise ValueError("download restriction placeholder")
        if not g.get("meshes"):raise ValueError("missing mesh")
        for obj in g.get("buffers",[])+g.get("images",[]):
            if "uri" in obj and not obj["uri"].startswith("data:"):raise ValueError("external dependency")
        filename=result["species"].lower()+".glb"
        (OUT/filename).write_bytes(raw)
        result.update(file=filename,sha256=hashlib.sha256(raw).hexdigest(),bytes=len(raw),skins=len(g.get("skins",[])),animations=[a.get("name","unnamed") for a in g.get("animations",[])],extensions=g.get("extensionsRequired",[]),status="downloaded-not-approved")
    except Exception as e:result["error"]=str(e)
    return result
with cf.ThreadPoolExecutor(max_workers=4) as pool:results=list(pool.map(fetch,candidates))
(OUT/"archive_manifest.json").write_text(json.dumps(results,indent=2)+"\n")
for r in results:print(json.dumps(r),flush=True)
# Zero candidates is a useful negative result; never mislabel a placeholder as success.
