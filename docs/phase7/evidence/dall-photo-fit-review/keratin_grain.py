"""Actual Dall horn midshaft fine texture, high-pass only (not annual rings)."""
from pathlib import Path
import argparse,hashlib,json
import numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter
parser=argparse.ArgumentParser();parser.add_argument('--photo',type=Path,default=Path(__file__).parent/'reference.jpg');parser.add_argument('--output',type=Path,default=Path(__file__).parent/'runtime/src/v4DallKeratinPhotoGrain.js');args=parser.parse_args();p=args.photo
assert hashlib.sha256(p.read_bytes()).hexdigest()=='e73da7215da6e4b48e1e0d259d139c895d899706809e2782031d53a2e5343a21'
# Midshaft left horn grain. A narrow entirely horn-only crop; exclude background,
# horns' large measured growth rings and global highlights from this microtile.
patch=np.asarray(Image.open(p).convert('L').crop((226,159,240,192)).resize((16,32)),float)
signal=patch-gaussian_filter(patch,2.0);signal/=max(np.std(signal)*2.5,1);signal=np.clip(signal,-1,1)
# Symmetric wrap along circumference avoids a hard visible UV seam.
signal=np.column_stack([signal,signal[:,::-1]])
signal[-1]=signal[0]
q=np.round(signal*63).astype(int).flatten().tolist()
dst=args.output
dst.write_text('// Fine midshaft luminance grain from public-domain Dall sheep photo, M&MAinAK.\n// Crop [226,159,240,192], high-pass only; measured annual bands come from actual genes.\nexport const dallKeratinPhotoGrain=Object.freeze('+json.dumps(q,separators=(',',':'))+');\n')
print('grain',len(q),'range',min(q),max(q))
