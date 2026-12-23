from pathlib import Path
import unittest,numpy as np,hashlib,json
from photo_fit import mask_body,read_glb
class SourceIntegrity(unittest.TestCase):
 def test_exact_rig_indices_uv_skin_and_clips_preserved(self):
  root=Path(__file__).parent
  p=root/'dall-sheep-review-9.glb';q=root/'dall-photo-fit-review-11.glb'
  a,_,read_a=read_glb(p);b,_,read_b=read_glb(q)
  A=a['meshes'][0]['primitives'][0];B=b['meshes'][0]['primitives'][0]
  self.assertEqual(a['nodes'],b['nodes']);self.assertEqual(a['skins'],b['skins']);self.assertEqual(a['animations'],b['animations'])
  self.assertTrue(np.array_equal(read_a(A['indices']),read_b(B['indices'])))
  for k in ['TEXCOORD_0','JOINTS_0','WEIGHTS_0','COLOR_0']:
   self.assertTrue(np.array_equal(read_a(A['attributes'][k]),read_b(B['attributes'][k])))
  for clip in a['animations']:
   for s in clip['samplers']:
    for key in ['input','output']:self.assertTrue(np.array_equal(read_a(s[key]),read_b(s[key])))
  v,w=read_a(A['attributes']['POSITION']),read_b(B['attributes']['POSITION'])
  self.assertTrue(np.array_equal(v[mask_body(v)==0],w[mask_body(v)==0]))
  self.assertTrue(np.isfinite(w).all());self.assertLess(float(np.max(np.linalg.norm(v-w,axis=1))),.04)
  self.assertTrue(np.array_equal(v[:,0],w[:,0]));self.assertTrue(np.isfinite(read_b(B['attributes']['NORMAL'])).all())
  for k in ['reviewRootsMeters','reviewRootsHeadCm','ears']:self.assertEqual(a['asset']['extras'][k],b['asset']['extras'][k])
  meta=json.loads(q.with_suffix('.json').read_text());self.assertEqual(meta['sha256'],hashlib.sha256(q.read_bytes()).hexdigest());self.assertFalse(meta['liveRegistration']);self.assertFalse(meta['visualAcceptance'])
if __name__=='__main__':unittest.main()
