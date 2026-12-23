"""Check the anatomical warp and the actual regenerated GLB dimensions."""
import json,math,os,struct,sys,unittest
from pathlib import Path
from expansion_proportions import torso_warp,torso_normal,combined_warp
class Proportions(unittest.TestCase):
    def test_preserve_extremities_and_expand_trunk(self):
        warp=lambda x:torso_warp(x,-1,1,.2,.6,.2)
        self.assertAlmostEqual(warp(1)[0]-warp(-1)[0],2.4)
        self.assertAlmostEqual(warp(.95)[0]-warp(.8)[0],.15)
        self.assertAlmostEqual(warp(-.8)[0]-warp(-.95)[0],.15)
        self.assertAlmostEqual(warp(-.6)[1],1)
        self.assertAlmostEqual(warp(.2)[1],1)
        self.assertGreater(warp(-.2)[1],1)
        self.assertAlmostEqual(sum(x*x for x in torso_normal((.6,.8,0),2)),1)
    def test_independent_neck_and_body_warps_preserve_skull(self):
        warp=lambda x:combined_warp(x,-1,1,.18,.62,.25,.69,.83,.055)
        self.assertAlmostEqual(warp(1)[0]-warp(-1)[0],2*(1+.25+.055))
        self.assertAlmostEqual(warp(.96)[0]-warp(.85)[0],.11)
        self.assertAlmostEqual(warp(.85)[1],1.)
        self.assertGreater(warp(.52)[1],1.)
        self.assertAlmostEqual(warp(-.9)[1],1.)
    def test_short_tail_warp_preserves_feet_and_skull(self):
        warp=lambda x:combined_warp(x,-1,1,.26,.62,.16,.69,.83,0.,.16,.12)
        self.assertAlmostEqual(warp(1)[0]-warp(-1)[0],2*(1+.16+.12))
        self.assertAlmostEqual(warp(-.6)[1],1.)
        self.assertAlmostEqual(warp(.9)[1],1.)
        self.assertGreater(warp(-.84)[1],1.)
    def test_actual_glb_proportions(self):
        root=Path(os.environ.get('PHASE7_CANDIDATE_ROOT','candidate-output'))
        profiles=json.loads((Path(__file__).parent/'expansion-rig-landmarks.json').read_text())
        def bounds(path):
            data=path.read_bytes();doc=json.loads(data[20:20+struct.unpack_from('<I',data,12)[0]])
            a=doc['accessors'][doc['meshes'][0]['primitives'][0]['attributes']['POSITION']]
            return [b-a for a,b in zip(a['min'],a['max'])]
        for name,p in profiles.items():
            with self.subTest(name=name):
                x,y,z=bounds(root/(name+'.glb'))
                X,Y,Z=bounds(root/'animated-candidates'/(name+'.glb'))
                scale=p['height']/y
                self.assertAlmostEqual(X,z*scale*(1+p.get('torsoLengthExtra',0)+p.get('neckLengthExtra',0)+p.get('tailLengthExtra',0)),places=5)
                self.assertAlmostEqual(Y,p['height'],places=5)
                self.assertAlmostEqual(Z,x*scale,places=5)
if __name__=='__main__':unittest.main()
