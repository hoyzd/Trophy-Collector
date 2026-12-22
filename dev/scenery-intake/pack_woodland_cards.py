"""Pack source and original mature pine alpha cards under a shared regional
budget. Run pine_cards.py first, mature_cards.py second, then pack here.
The source raster proof stays immutable; runtime derivatives are separate.
"""
import argparse,hashlib,json
from pathlib import Path
from PIL import Image
p=argparse.ArgumentParser();p.add_argument('saplings',type=Path);p.add_argument('mature',type=Path);p.add_argument('--out',type=Path,required=True);a=p.parse_args();a.out.mkdir(parents=True,exist_ok=True)
sha=lambda p:hashlib.sha256(p.read_bytes()).hexdigest()
source=json.loads(Path(__file__).with_name('pine-card-report.json').read_text())
rows=[]
for idx in range(5):
 name=f'pine-card-{idx+1}.webp' if idx<3 else f'mature-pine-{idx-2}.webp'
 src=(a.saplings if idx<3 else a.mature)/name
 if idx<3:assert sha(src)==source[idx]['sha256']
 im=Image.open(src).convert('RGBA');im.thumbnail((185,300) if idx<3 else (290,445),Image.Resampling.LANCZOS)
 f=a.out/name;im.save(f,'WEBP',quality=80 if idx<3 else 80,method=6,exact=True)
 rows.append({'asset':name,'sourceKind':'original mature branch structure with source needle fragments' if idx>=3 else 'source mesh raster','sourceSha256':sha(src),'sha256':sha(f),'width':im.width,'height':im.height,'bytes':f.stat().st_size})
assert sum(x['bytes'] for x in rows)<=320*1024
(a.out/'woodland-card-report.json').write_text(json.dumps(rows,indent=2)+'\n')
print([(x['asset'],x['bytes']) for x in rows],sum(x['bytes'] for x in rows))
