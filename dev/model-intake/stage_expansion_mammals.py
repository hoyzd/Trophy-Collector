"""Stage four exact validated binary assets only; never unlock any region."""
import hashlib,json,shutil
from pathlib import Path
root=Path("downloaded-candidates/integration-package")
dest=Path("src/assets/expansion");dest.mkdir(parents=True,exist_ok=True)
expected={
 "Mountain lion":("mountain-lion.glb","mountain-lion-1.glb","81d57ac21409c1f0de462889aaf6daa5c282484651e38719a96816cdfed87d38"),
 "Black bear":("black-bear.glb","black-bear-1.glb","46adb0c0bb71f6f176c5e1f1ece3db9d34166ed55895c4009478d56b6906d049"),
 "Coyote":("wild-coyote.glb","coyote-1.glb","33f55267b84b019343496f5e024f7b23c197501db76df0a86eebb2ed66fd57b1"),
 "Red fox":("red-fox.glb","red-fox-1.glb","d6a137cec77d801eec262d858cf3724aae163916577550992e91765f39a50c13")}
rows=json.loads((root/"manifest.json").read_text())
assert len(rows)==4 and {r["species"] for r in rows}==set(expected)
for r in rows:
    source,target,sha=expected[r["species"]]
    assert r["file"]==source and r["sha256"]==sha and r["license"]=="CC0-1.0"
    assert r["visualBodyApproved"] and r["motionAndContactChecksPassed"] and not r["released"]
    data=(root/source).read_bytes()
    assert hashlib.sha256(data).hexdigest()==sha and data[:4]==b"glTF"
    (dest/target).write_bytes(data)
    r["file"]=target
    r["sourceWorkflowRun"]=50921636126
    r["released"]=False
(dest/"manifest.json").write_text(json.dumps(rows,indent=2)+"\n")
