"""Check actual authored skin & loop geometry. Do not equate tests with art acceptance."""
import json,struct,sys,unittest,math
from pathlib import Path
import numpy as np
from build_serpents import CONFIG,radius_profile
ROOT=Path(sys.argv[1]) if len(sys.argv)>1 else None
def read_glb(path):
    data=path.read_bytes();n=struct.unpack_from('<I',data,12)[0]
    doc=json.loads(data[20:20+n]);blob=data[28+n:]
    def read(i):
        a=doc['accessors'][i];v=doc['bufferViews'][a['bufferView']];dt=np.dtype({5121:'u1',5123:'<u2',5126:'<f4'}[a['componentType']])
        cols={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4,'MAT4':16}[a['type']]
        return np.ndarray((a['count'],cols),dtype=dt,buffer=blob,offset=v.get('byteOffset',0)+a.get('byteOffset',0),strides=(v.get('byteStride',cols*dt.itemsize),dt.itemsize)).copy()
    return data,doc,read
class SerpentTests(unittest.TestCase):
    def test_anatomical_distinctness(self):
        a,b=CONFIG.values();self.assertNotEqual(a['species'],b['species'])
        self.assertGreater(b['maxRadiusM'],a['maxRadiusM']);self.assertGreater(b['headWidthM'],a['headWidthM'])
        for cfg in CONFIG.values():
            self.assertLess(radius_profile(.01,cfg)[0],radius_profile(.5,cfg)[0]*.15)
            self.assertLess(radius_profile(.94,cfg)[0],radius_profile(.5,cfg)[0]*.40)
            self.assertGreater(radius_profile(.969,cfg)[0],radius_profile(.94,cfg)[0])
    def test_rig_and_continuity(self):
        for name,cfg in CONFIG.items():
            with self.subTest(name=name):
                data,doc,read=read_glb(ROOT/(name+'.glb'))
                self.assertEqual(doc['asset']['extras']['species'],cfg['species']);self.assertEqual(doc['asset']['extras']['review'],'PROVISIONAL: NOT FOR LIVE GAME')
                self.assertIn('original procedural',doc['asset']['extras']['provenance'])
                self.assertEqual(len(doc['images']),2)
                prim=doc['meshes'][0]['primitives'][0];attr=prim['attributes'];p=read(attr['POSITION']);normal=read(attr['NORMAL']);j=read(attr['JOINTS_0']);w=read(attr['WEIGHTS_0']);idx=read(prim['indices']).reshape(-1,3)
                self.assertTrue(np.all(np.isfinite(p)));self.assertLess(abs(np.ptp(p[:,0])-cfg['lengthM']),.005)
                self.assertGreater(len(p),10000);self.assertGreater(np.ptp(p[:,2]),cfg['maxRadiusM']*1.95)
                self.assertTrue(np.allclose(w.sum(1),1,atol=1e-6));self.assertTrue(np.all(w>=0))
                count=len(doc['skins'][0]['joints']);self.assertGreaterEqual(count,30);self.assertLess(j.max(),count)
                self.assertEqual(len(set(j[w>.01].tolist())),count)
                self.assertEqual(doc['nodes'][0]['name'],'AxialRoot');self.assertEqual(doc['nodes'][0]['children'],[1,2]);self.assertEqual(doc['nodes'][1]['name'],'Head')
                self.assertTrue(np.allclose(np.linalg.norm(normal,axis=1),1.,atol=.0001))
                # Main loft faces must use outward winding; a global inward
                # reversal would make a doubleSided:false mesh vanish in game.
                v=p[idx];cross=np.cross(v[:,1]-v[:,0],v[:,2]-v[:,0]);good=np.linalg.norm(cross,axis=1)>1e-10
                expected=normal[idx].mean(1);positive=(cross*expected).sum(1)>0
                self.assertGreater(np.mean(positive[good]),.97)
                self.assertEqual({c['name'] for c in doc['animations']},{'Idle','Slither','Swim','Alert'})
                for clip in doc['animations']:
                    self.assertEqual(len(clip['channels']),count)
                    seen=set()
                    for c in clip['channels']:
                        n=c['target']['node'];self.assertNotIn(n,seen);seen.add(n)
                        sampler=clip['samplers'][c['sampler']];q=read(sampler['output']);t=read(sampler['input']).reshape(-1)
                        self.assertEqual(len(q),49);self.assertTrue(np.array_equal(q[0],q[-1]));self.assertTrue(np.all(np.diff(t)>0))
                        self.assertTrue(np.allclose(np.sum(q*q,axis=1),1,atol=1e-6))
if __name__=='__main__':unittest.main(argv=[sys.argv[0]],verbosity=2)
