"""Pack and isolate original generated bald cypress and Amazon kapok card art.
The preserved raw source is outside the game manifest; crop and mask are
reproducible without any runtime dependency or external asset fetch.
"""
import argparse,hashlib,json
from pathlib import Path
from PIL import Image
import numpy as np
from scipy.ndimage import label as nd_label, binary_dilation
p=argparse.ArgumentParser();p.add_argument('source',type=Path);p.add_argument('--out',type=Path,required=True);a=p.parse_args();a.out.mkdir(parents=True,exist_ok=True)
sha=lambda p:hashlib.sha256(p.read_bytes()).hexdigest()
im=Image.open(a.source).convert('RGBA');assert im.size==(1536,1024)
rows=[]
for label,box,root,size in [('bald-cypress',(0,0,585,1024),307,(215,360)),('amazon-kapok',(575,0,1536,1024),472,(290,320))]:
 q=np.array(im.crop(box)).astype(np.float32);q[:,:,3]=np.clip((q[:,:,3]-135)/70,0,1)*255
 # Remove distant stray islands from the neighboring tree's crop while
 # preserving detached fine leaflet tips within the body silhouette.
 labels,count=nd_label(q[:,:,3]>32);freq=np.bincount(labels.ravel());freq[0]=0
 main=labels==freq.argmax();keep=binary_dilation(main,iterations=9)
 q[:,:,3]=np.where(keep,q[:,:,3],0)
 img=Image.fromarray(q.astype(np.uint8),'RGBA');box=img.getbbox();half=max(root-box[0],box[2]-root);img=img.crop((root-half,box[1],root+half,box[3]));img.thumbnail(size,Image.Resampling.LANCZOS)
 f=a.out/f'{label}-card.webp';img.save(f,'WEBP',quality=80,method=6,exact=True)
 rows.append({'asset':f.name,'source':'original generated forest vegetation art','sourceSha256':sha(a.source),'sha256':sha(f),'width':img.width,'height':img.height,'bytes':f.stat().st_size})
 bg=Image.new('RGBA',img.size,(155,175,155,255));bg.alpha_composite(img);bg.convert('RGB').save(a.out/f'{label}-review.jpg',quality=95)
# Actual original bark from each tree's own visible trunk. Keep small,
# opaque texture tiles independent of full silhouette alpha dimensions.
for label,box in [('cypress-bark',(300,740,329,885)),('kapok-bark',(1016,610,1064,785))]:
 tile=im.crop(box).convert('RGB').resize((48,128),Image.Resampling.LANCZOS)
 f=a.out/f'{label}.webp';tile.save(f,'WEBP',quality=77,method=6)
 rows.append({'asset':f.name,'source':'original generated tree trunk bark crop','sourceSha256':sha(a.source),'sha256':sha(f),'width':tile.width,'height':tile.height,'bytes':f.stat().st_size,'alpha':False})
(a.out/'forest-card-report.json').write_text(json.dumps(rows,indent=2)+'\n');print([(x['asset'],x['bytes']) for x in rows],sum(x['bytes'] for x in rows))
