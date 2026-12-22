"""Test closed socket reconstruction and the actual generated compact scalp."""
import os,unittest,tempfile,json
from pathlib import Path
import numpy as np
from mountain_goat_hornless import read_glb,build,triangulate,edge_counts
class Reconstruction(unittest.TestCase):
    def test_nonconvex_oriented_cap(self):
        p=np.array([[0,0,0],[2,0,0],[2,0,2],[1,0,1],[0,0,2]],float)
        for ring in ([0,1,2,3,4],[4,3,2,1,0]):
            f=triangulate(ring,p)
            self.assertEqual(len(f),3)
            self.assertEqual(sum(n==1 for n in edge_counts(f).values()),5)
    def test_generated_mesh_actual_source(self):
        root=Path(os.environ.get('PHASE7_CANDIDATE_ROOT','candidate-output'))
        source=root/'animated-candidates'/'mountain-goat.glb'
        with tempfile.TemporaryDirectory() as t:
            path=Path(t)/'mesh.glb';report=build(source,path)
            self.assertFalse(report['visualAcceptance']);self.assertTrue(report['closedWeldedEdges'])
            d,_,r=read_glb(path);m=d['meshes'][0]['primitives'][0]
            p=r(m['attributes']['POSITION']);f=r(m['indices']).reshape(-1,3)
            self.assertEqual(len(np.unique(f)),len(p))
            self.assertFalse(np.any((p[:,1]>1.005)&(abs(p[:,2])<.1)))
            self.assertEqual(len(report['reviewRootsHeadCm']),2)
            self.assertLess(report['reviewRootsHeadCm'][0][2],0);self.assertGreater(report['reviewRootsHeadCm'][1][2],0)
    def test_boar_jaw_reconstruction(self):
        root=Path(os.environ.get('PHASE7_CANDIDATE_ROOT','candidate-output'))
        source=root/'animated-candidates'/'wild-boar.glb'
        with tempfile.TemporaryDirectory() as t:
            path=Path(t)/'mesh.glb';report=build(source,path,'wild-boar')
            self.assertTrue(report['closedWeldedEdges']);self.assertEqual(report['removedDonorFaces'],573)
            d,_,r=read_glb(path);m=d['meshes'][0]['primitives'][0]
            p=r(m['attributes']['POSITION']);f=r(m['indices']).reshape(-1,3)
            self.assertEqual(len(np.unique(f)),len(p))
            self.assertFalse(np.any((p[:,0]>.595)&(p[:,0]<.70)&(p[:,1]>.43)&(p[:,1]<.60)&(abs(p[:,2])>.08)))
            roots=report['reviewRootsHeadCm'];self.assertLess(roots[0][2],-6);self.assertGreater(roots[1][2],6)
    def test_dall_curled_horn_reconstruction(self):
        root=Path(os.environ.get('PHASE7_CANDIDATE_ROOT','candidate-output'))
        source=root/'animated-candidates'/'dall-sheep.glb'
        with tempfile.TemporaryDirectory() as t:
            path=Path(t)/'mesh.glb';report=build(source,path,'dall-sheep')
            self.assertTrue(report['closedWeldedEdges']);self.assertEqual(report['removedDonorFaces'],4097)
            d,_,r=read_glb(path);m=d['meshes'][0]['primitives'][0]
            p=r(m['attributes']['POSITION']);f=r(m['indices']).reshape(-1,3)
            self.assertEqual(len(np.unique(f)),len(p))
            roots=report['reviewRootsHeadCm'];self.assertLess(roots[0][2],-6);self.assertGreater(roots[1][2],6)
    def test_bighorn_curled_horn_reconstruction(self):
        root=Path(os.environ.get('PHASE7_CANDIDATE_ROOT','candidate-output'))
        source=root/'animated-candidates'/'bighorn-sheep.glb'
        with tempfile.TemporaryDirectory() as t:
            path=Path(t)/'mesh.glb';report=build(source,path,'bighorn-sheep')
            self.assertTrue(report['closedWeldedEdges']);self.assertEqual(report['removedDonorFaces'],5412)
            d,_,r=read_glb(path);m=d['meshes'][0]['primitives'][0]
            p=r(m['attributes']['POSITION']);f=r(m['indices']).reshape(-1,3)
            self.assertEqual(len(np.unique(f)),len(p))
            roots=report['reviewRootsHeadCm'];self.assertLess(roots[0][2],-6);self.assertGreater(roots[1][2],6)
if __name__=='__main__':unittest.main()
