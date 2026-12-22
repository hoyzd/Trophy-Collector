import math,unittest
from neutral_foreleg import neutral_foreleg
class NeutralForelegTests(unittest.TestCase):
    def test_only_target_leg_is_corrected(self):
        cfg={"side":1,"cells":[[12,0],[14.5,-.8],[16,-2.8],[18,-4.1],[20,-3.8],[23,-2.7]]}
        lo,hi,h,half=-1,1,.8,.25
        p=(.58,.16,.2);n=(1,0,0)
        out,normal=neutral_foreleg(p,n,lo,hi,h,half,cfg)
        self.assertLess(out[0],p[0]);self.assertEqual(out[1:],p[1:])
        self.assertAlmostEqual(math.hypot(*normal),1.,places=5)
        for fixed in [(.58,.16,-.2),(.58,.16,0),(.58,.75,.2),(-.5,.16,.2)]:
            self.assertEqual(neutral_foreleg(fixed,n,lo,hi,h,half,cfg)[0],fixed)
    def test_continuous_nonfolding_grid(self):
        cfg={"side":1,"cells":[[12,0],[14.5,-.8],[16,-2.8],[18,-4.1],[20,-3.8],[23,-2.7]]}
        for iy in range(1,21):
            y=iy*.035;z=.2
            xs=[neutral_foreleg((i*.015-.8,y,z),(1,0,0),-1,1,.8,.25,cfg)[0][0] for i in range(100)]
            self.assertTrue(all(a<b for a,b in zip(xs,xs[1:])))
if __name__=="__main__":unittest.main()
