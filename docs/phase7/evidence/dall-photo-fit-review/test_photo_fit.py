import unittest, numpy as np
from photo_fit import fit_torso, coat_projection
class ReviewTests(unittest.TestCase):
 def test_mid_body_only_and_smooth_finite(self):
  x=np.linspace(-.6,.6,61);p=np.array([[q,y,z] for q in x for y in (.1,.5,.65,.76,.94) for z in (-.18,.0,.18)])
  q=fit_torso(p,lambda x:np.full_like(x,.88),lambda x:np.full_like(x,.94),lambda x:np.full_like(x,.008))
  self.assertEqual(p.shape,q.shape);self.assertTrue(np.isfinite(q).all());self.assertTrue(np.array_equal(p[p[:,1]<.37],q[p[:,1]<.37]));self.assertTrue(np.array_equal(p[p[:,0]>.24],q[p[:,0]>.24]));self.assertTrue(np.array_equal(p[p[:,1]>.9],q[p[:,1]>.9]))
  self.assertTrue(np.array_equal(p[:,0],q[:,0]));self.assertLess(float(np.max(np.linalg.norm(q-p,axis=1))),.04)
  self.assertGreater(float(np.max(np.linalg.norm(q-p,axis=1))),.006)
 def test_projection_avoids_non_body_and_bounds(self):
  pos=np.array([[-.1,.65,.16],[-.1,.65,-.16],[.42,.95,.1],[-.35,.2,.1]])
  uv,w=coat_projection(pos)
  self.assertTrue(np.all((uv>=0)&(uv<=1)));self.assertGreater(w[0],.5);self.assertEqual(w[0],w[1]);self.assertEqual(w[-1],0);self.assertEqual(w[-2],0)
if __name__=='__main__':unittest.main()
