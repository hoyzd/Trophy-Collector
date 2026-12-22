"""Pack original generated Tropical wetland cards; no third-party donor.
The source PNG is preserved outside runtime. Inspect real alpha masks and
remove the pale background matte between leaflets before resizing.
"""
import argparse,hashlib,json
from pathlib import Path
import numpy as np
from PIL import Image
p=argparse.ArgumentParser();p.add_argument('source',type=Path);p.add_argument('--out',type=Path,required=True);a=p.parse_args();a.out.mkdir(parents=True,exist_ok=True)
sha=lambda p:hashlib.sha256(p.read_bytes()).hexdigest()
im=Image.open(a.source).convert('RGBA');assert im.size==(1774,887)
rows=[]
for label,box,size in [('sabal-palm',(0,0,760,887),(220,300)),('red-mangrove',(760,0,1774,887),(255,250))]:
 img=im.crop(box);q=np.array(img).astype(np.float32);rgb=q[:,:,:3];alpha=q[:,:,3]
 # Original renderer had partial-alpha fringe and near-neutral white fill
 # between palm leaflets. Isolate object coverage and color-key pale matte,
 # not the naturally colored dark/neutral bark.
 coverage=np.clip((alpha-180)/48,0,1)
 sat=(rgb.max(2)-rgb.min(2))/np.maximum(1,rgb.max(2))
 pale=np.clip((rgb.mean(2)-146)/57,0,1)*np.clip((.14-sat)/.095,0,1)
 if label=='sabal-palm':
  # Preserve trunk below the crown. Remove pale veil around leaflets.
  y=np.arange(q.shape[0])[:,None];x=np.arange(q.shape[1])[None,:]
  trunk=(y>480)&(x>280)&(x<480)
  pale=np.where(trunk,pale*.2,pale)
 coverage*=1-pale
 q[:,:,3]=np.clip(coverage*255,0,255)
 img=Image.fromarray(q.astype(np.uint8),'RGBA');bbox=img.getbbox();assert bbox
 # Keep bottom trunk center at middle of each card so physical trunk and
 # camera-facing source align. Mangrove roots naturally fan across width.
 root=373 if label=='sabal-palm' else 453
 half=max(root-bbox[0],bbox[2]-root)
 img=img.crop((root-half,bbox[1],root+half,bbox[3]));img.thumbnail(size,Image.Resampling.LANCZOS)
 f=a.out/f'{label}-card.webp';img.save(f,'WEBP',quality=78,method=6,exact=True)
 rows.append({'asset':f.name,'source':'original generated vegetation art; species-specific isolated card','sourceSha256':sha(a.source),'sha256':sha(f),'width':img.width,'height':img.height,'bytes':f.stat().st_size})
 bg=Image.new('RGBA',img.size,(164,188,168,255));bg.alpha_composite(img);bg.convert('RGB').save(a.out/f'{label}-review.jpg',quality=95)
(a.out/'coastal-card-report.json').write_text(json.dumps(rows,indent=2)+'\n');print([(x['asset'],x['bytes']) for x in rows],sum(x['bytes'] for x in rows))
