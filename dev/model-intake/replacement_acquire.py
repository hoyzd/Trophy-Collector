"""Acquire only the explicitly reviewed public model URLs. No game changes.

Source GLBs stay under dev/model-intake/candidates until rigged, measured,
visually reviewed and accepted. No execution of remote scripts.
"""
import concurrent.futures
import hashlib
import json
import pathlib
import struct
import urllib.request
import urllib.parse

ROOT = pathlib.Path(__file__).resolve().parent
OUT = ROOT / "candidates"
OUT.mkdir(exist_ok=True)
LIMIT = 25 * 1024 * 1024
HOSTS = {"www.innerscene.com", "innerscene.com", "cdn.3dassets.dev"}

def read_model(item):
    url = item["download"]
    if urllib.parse.urlsplit(url).scheme != "https" or urllib.parse.urlsplit(url).hostname not in HOSTS:
        raise ValueError("Unexpected source host")
    req = urllib.request.Request(url, headers={"User-Agent":"TrophyCollector-AssetAudit/1.0"})
    with urllib.request.urlopen(req, timeout=60) as response:
        if urllib.parse.urlsplit(response.url).hostname not in HOSTS:
            raise ValueError("Unexpected redirected host")
        raw = response.read(LIMIT + 1)
    if len(raw) > LIMIT or len(raw) < 20:
        raise ValueError("Asset outside intake size limit")
    magic, ver, size, n, typ = struct.unpack_from("<4sIIII", raw, 0)
    if magic != b"glTF" or ver != 2 or size != len(raw) or typ != 0x4e4f534a or n > len(raw)-20:
        raise ValueError("Invalid GLB envelope")
    g = json.loads(raw[20:20+n])
    if g.get("asset",{}).get("version") != "2.0":
        raise ValueError("Invalid glTF version")
    for obj in g.get("buffers", []) + g.get("images", []):
        if "uri" in obj and not obj["uri"].startswith("data:"):
            raise ValueError("External model dependency")
    # Some services return a valid GLB containing an access notice rather
    # than the requested asset. Treat this as denied access, not art.
    if any(marker in json.dumps(g).lower() for marker in ("bulk downloads are not allowed","download not allowed","access denied","login required")):
        raise ValueError("Source returned a download-restriction placeholder")
    if not g.get("meshes") or not g.get("scenes"):
        raise ValueError("No renderable scene")
    tris = 0
    for mesh in g["meshes"]:
        for p in mesh.get("primitives", []):
            if p.get("mode",4) != 4:
                raise ValueError("Non-triangle geometry needs explicit conversion")
            access = p.get("indices",p["attributes"]["POSITION"])
            tris += g["accessors"][access]["count"] // 3
    if not 0 < tris < 1500000:
        raise ValueError("Unexpected triangle count")
    name = item["species"].lower() + ".glb"
    record = {**item,"file":name,"sha256":hashlib.sha256(raw).hexdigest(),
              "bytes":len(raw),"triangles":tris,"meshes":len(g["meshes"]),
              "skins":len(g.get("skins",[])),
              "joints":max([len(s["joints"]) for s in g.get("skins",[])] or [0]),
              "animations":[a.get("name","unnamed") for a in g.get("animations",[])],
              "extensions":g.get("extensionsRequired",[]),
              "nodeNames":[a.get("name","") for a in g.get("nodes",[])][:150],
              "status":"downloaded-not-approved"}
    (OUT / name).write_bytes(raw)
    return record

def capture(item):
    try:
        return read_model(item)
    except Exception as exc:
        return {**item, "status":"download-failed","error":str(exc)}

items=json.loads((ROOT/"replacement_sources.json").read_text())
with concurrent.futures.ThreadPoolExecutor(max_workers=4) as pool:
    results=list(pool.map(capture,items))
(OUT/"replacement_manifest.json").write_text(json.dumps(results,indent=2)+"\n")
for row in results:
    print(json.dumps({k:v for k,v in row.items() if k!="nodeNames"}),flush=True)
if not any(r["status"]=="downloaded-not-approved" for r in results):
    raise SystemExit("No source models acquired; keep existing live assets.")
