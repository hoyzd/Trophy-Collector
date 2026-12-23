"""Original source microtexture material tiles from generated documentary
hair swatches; grayscale luminance only, species coat comes from inherited
mesh phenotype and canonical rarity shader. Reproducible seam blending.
"""
import argparse, hashlib, json
from pathlib import Path
import numpy as np
from PIL import Image
p=argparse.ArgumentParser();p.add_argument('source',type=Path);p.add_argument('--out',type=Path,required=True);a=p.parse_args();a.out.mkdir(parents=True,exist_ok=True)
sha=lambda p:hashlib.sha256(p.read_bytes()).hexdigest()
src=Image.open(a.source).convert('L');assert src.size==(1774,887)
rows=[]
for species,box in [('Pronghorn',(28,28,859,859)),('Marmot',(915,28,1746,859))]:
 v=np.array(src.crop(box).resize((384,384),Image.Resampling.LANCZOS)).astype(np.float32)
 v=np.clip(128+(v-v.mean())*30/max(1,v.std()),35,221)
 # Make opposite borders continuous without flipping the hair flow across
 # the entire tile. Only a small edge strip is cosine-blended.
 n=32
 for i in range(n):
  t=.5*(1+np.cos(np.pi*i/n))*.5
  a0=v[:,i].copy();b0=v[:,-1-i].copy()
  v[:,i]=a0*(1-t)+b0*t;v[:,-1-i]=b0*(1-t)+a0*t
 for i in range(n):
  t=.5*(1+np.cos(np.pi*i/n))*.5
  a0=v[i,:].copy();b0=v[-1-i,:].copy()
  v[i,:]=a0*(1-t)+b0*t;v[-1-i,:]=b0*(1-t)+a0*t
 f=a.out/(species.lower()+"-fur.webp");Image.fromarray(v.astype(np.uint8),'L').save(f,'WEBP',quality=88,method=6)
 rows.append({'species':species,'asset':f.name,'sourceSha256':sha(a.source),'sha256':sha(f),'width':384,'height':384,'bytes':f.stat().st_size,'reviewOnly':True,'liveRegistration':False,'provenance':'original generated monochrome species hair microtexture, no external donor'})
(a.out/'fur-detail-report.json').write_text(json.dumps(rows,indent=2)+'\n')
print(rows)
