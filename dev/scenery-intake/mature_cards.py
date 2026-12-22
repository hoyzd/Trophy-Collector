"""Create original mature pine silhouettes using actual CC0 needle clusters.
Input cards are local rasterizations of the licensed pine_sapling_small mesh
and pinned in pine-card-report.json. Not publisher example renders.
This authoring script creates different adult branching topology and trunk,
not a scaled-up sapling. Runtime consumes only the optimized alpha cards.
"""
import argparse, hashlib, json, math, random
from pathlib import Path
from PIL import Image, ImageDraw, ImageEnhance
p=argparse.ArgumentParser();p.add_argument('source',type=Path);p.add_argument('--out',type=Path,required=True);a=p.parse_args();a.out.mkdir(parents=True,exist_ok=True)
sha=lambda p:hashlib.sha256(p.read_bytes()).hexdigest()
report=json.loads(Path(__file__).with_name('pine-card-report.json').read_text())
cards=[]
for row in report:
 f=a.source/row['asset'];assert sha(f)==row['sha256'];cards.append(Image.open(f).convert('RGBA'))
# Needle-only clumps cut from foliage tips of the real rasterized mesh.
# Coordinates chosen after inspection; no trunk or a full young tree is reused.
patches=[]
for idx,box in [(0,(0,194,121,290)),(0,(208,73,285,148)),(0,(178,297,290,394)),(1,(12,401,111,472)),(1,(254,289,349,354)),(2,(181,138,309,226)),(2,(36,387,141,466))]:
 im=cards[idx].crop(box);patches.append(im.crop(im.getbbox()))
W,H=850,1250
for variant in range(2):
 r=random.Random(71391+variant*81)
 im=Image.new('RGBA',(W,H));d=ImageDraw.Draw(im)
 root=(W*.5,H*.985);axis=[(root[0]+(math.sin(i/5+variant)*8+(i/39)*17)*(i/39),root[1]-i/39*(H*.94)) for i in range(40)]
 def stroke(points,width,color):
  d.line(points,fill=color,width=max(1,int(width)),joint='curve')
 for i in range(39):
  t=i/39;w=22*(1-t)**1.1+1
  stroke(axis[i:i+2],w,(67,55,39,255));stroke([(x-w*.16,y) for x,y in axis[i:i+2]],w*.46,(98,85,65,255));stroke([(x+w*.15,y) for x,y in axis[i:i+2]],w*.30,(46,42,34,255))
  if i%2==0:
   for j in range(4):
    dx=r.uniform(-.36,.36)*w
    stroke([(axis[i][0]+dx,axis[i][1]),(axis[i+1][0]+dx+r.uniform(-2,2),axis[i+1][1])],r.uniform(.5,1.8),(110,93,72,255))
 def tuft(x,y,size,side,angle,tone):
  image=r.choice(patches).copy()
  if side<0:image=image.transpose(Image.Transpose.FLIP_LEFT_RIGHT)
  # Irregular needle clusters with individual sun/shade variation.
  rgb=ImageEnhance.Brightness(image.convert('RGB')).enhance(tone);rgb.putalpha(image.getchannel('A'));image=rgb
  image.thumbnail((int(size*r.uniform(.9,1.25)),int(size*r.uniform(.60,1.0))),Image.Resampling.LANCZOS)
  image=image.rotate(angle,Image.Resampling.BICUBIC,expand=True)
  im.alpha_composite(image,(round(x-image.width/2),round(y-image.height/2)))
 # Mature architecture: sparse dead limbs below, long crooked lateral
 # branches carrying needle clusters in irregular terminal sub-branches.
 for i in range(9,39):
  t=i/39;cx,cy=axis[i]
  if i<15 and r.random()<.58:continue
  if i>18 and r.random()<.21:continue
  if i<18:
   side=r.choice([-1,1]);L=r.uniform(32,95);stroke([(cx,cy),(cx+side*L*.62,cy+8),(cx+side*L,cy-22)],max(2,7*(1-t)),(81,72,54,255))
   continue
  for side in [-1,1] if r.random()<.65 else [r.choice([-1,1])]:
   breadth=(1-t)**.70*(W*.48)*(1+.16*variant);L=breadth*r.uniform(.74,1.42)
   lift=r.uniform(-.1,.26)*L;path=[(cx,cy),(cx+side*L*.32,cy+L*.09),(cx+side*L*.66,cy-lift*.35),(cx+side*L,cy-lift)]
   stroke(path,8*(1-t)+1,(78,69,48,255))
   stroke(path,3*(1-t)+1,(111,102,73,255))
   for j in range(r.randint(3,4)):
    q=(j+.8)/5;x=cx+side*L*(q+.1);y=cy-lift*q+r.uniform(-16,13)
    z=r.uniform(.62,1.08)*max(46,L*.40)
    stroke([(x-side*z*.35,y+z*.25),(x,y)],max(1,4*(1-t)),(85,75,53,255))
    for k in range(2):
     tuft(x+side*r.uniform(-.35,.46)*z,y+r.uniform(-.3,.21)*z,z*r.uniform(.72,1.05),side,r.uniform(-37,33),r.uniform(.73,1.38))
   tuft(path[-1][0],path[-1][1],max(45,L*.34),side,r.uniform(-26,26),1.12)
 for i in range(5):
  tuft(axis[-1][0]+r.uniform(-20,20),axis[-1][1]+r.uniform(-9,70),62,r.choice([-1,1]),r.uniform(-55,55),1.08)
 # Keep the bottom root aligned to the horizontal center of the card.
 bbox=im.getbbox();half=max(root[0]-bbox[0],bbox[2]-root[0]);im=im.crop((int(root[0]-half),bbox[1],int(root[0]+half),bbox[3]));im.thumbnail((400,700),Image.Resampling.LANCZOS)
 f=a.out/f'mature-pine-{variant+1}.webp';im.save(f,'WEBP',quality=80,method=6,exact=True)
 print(f.name,im.size,f.stat().st_size,sha(f))
