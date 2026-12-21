"""Package exact visually approved mammals after motion and browser checks.

This package is for development integration, not an approved release. The
real GLBs remain immutable by checksum; no candidate can be substituted.
"""
import json,hashlib,shutil
from pathlib import Path
root=Path('candidate-output')
manifest=json.loads(Path('dev/model-intake/expansion-batch-01.json').read_text())
pose={x['species']:x for x in json.loads((root/'pose-review/pose-report.json').read_text())}
runtime={x['species']:x for x in json.loads((root/'runtime-review.json').read_text())}
wanted={'Mountain lion','Black bear','Coyote','Red fox'}
out=root/'integration-package';out.mkdir(exist_ok=True)
rows=[]
for row in manifest:
    name,slug=row['species'],row['slug']
    if name not in wanted:continue
    assert not pose[slug]['requiresRepair'],name
    assert runtime[name]['contacts']>0 and runtime[name]['steps']>0 and not runtime[name]['restOnly'],name
    src=root/'animated-candidates'/(slug+'.glb')
    shutil.copyfile(src,out/src.name)
    rows.append({'species':name,'file':src.name,'sha256':hashlib.sha256(src.read_bytes()).hexdigest(),
      'source':row['source'],'sourceSha256':row['sha256'],'license':row['license'],
      'visualBodyApproved':True,'motionAndContactChecksPassed':True,'coatReviewPending':True,'released':False})
assert len(rows)==4
(out/'manifest.json').write_text(json.dumps(rows,indent=2)+'\n')
