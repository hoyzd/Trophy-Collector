"""Structural + actual data regression checks. No visual approval implied."""
import json,math,sys,unittest,hashlib,struct
from pathlib import Path
from build_candidates import CONFIG,load_glb,tail_projection,tail_yaw_corrections,tail_length
from reptile_gait import solve,walk_cycle,ground_cycle,rotate,product
import numpy as np
ROOT=Path(sys.argv[1]) if len(sys.argv)>1 else None
class RigTests(unittest.TestCase):
    def test_tail_axis_and_relative_yaw(self):
        for key,cfg in CONFIG.items():
            if 'tail' not in cfg:continue
            path=cfg['tail'];total=tail_length(path);self.assertGreater(total,.5)
            distance,arc=tail_projection(*path[-1],path)
            self.assertAlmostEqual(distance,0);self.assertAlmostEqual(arc,total)
            prev=0
            for delta,a,b in zip(tail_yaw_corrections(path),path,path[1:]):
                prev+=delta
                dx,dz=b[0]-a[0],b[1]-a[1]
                self.assertAlmostEqual(-math.sin(prev)*dx+math.cos(prev)*dz,0)
                self.assertLess(math.cos(prev)*dx+math.sin(prev)*dz,0)
    def test_sprawled_leg_ik_preserves_lengths_and_reaches_stance(self):
        upper=np.array([-.04,-.14,.12]);lower=np.array([.12,-.11,.14]);home=upper+lower
        for i in range(25):
            phase=i/24;stance=phase%1<.64;qh,qk,qf,target=walk_cycle(upper,lower,phase,.06,.035,.025)
            new_upper=rotate(qh,upper);new_lower=rotate(product(qh,qk),lower)
            self.assertAlmostEqual(np.linalg.norm(new_upper),np.linalg.norm(upper),places=6)
            self.assertAlmostEqual(np.linalg.norm(new_lower),np.linalg.norm(lower),places=6)
            self.assertTrue(np.allclose(new_upper+new_lower,target,atol=1e-6))
            self.assertTrue(np.allclose(product(product(qh,qk),qf),[0,0,0,1],atol=1e-6))
            if stance:self.assertAlmostEqual(target[1],home[1]-.025,places=5)
    def test_ground_contact_cycle_matches_root_travel_in_stance(self):
        upper=np.array([.06,-.12,.00]);lower=np.array([-.05,-.11,.00]);stride=.06;duty=.64;positions=[]
        for i in range(49):
            phase=i/49;qh,qk,qf,target=ground_cycle(upper,lower,phase,stride,.025,.009,duty)
            self.assertAlmostEqual(np.linalg.norm(rotate(qh,upper)),np.linalg.norm(upper),places=6)
            if phase<duty:
                positions.append(float(target[0]+phase*stride/duty))
                self.assertTrue(np.allclose(product(product(qh,qk),qf),[0,0,0,1],atol=1e-6))
        self.assertLess(max(positions)-min(positions),1e-5)
    def test_verified_review_only_glb(self):
        self.assertIsNotNone(ROOT,'Provide generated candidates path')
        for name,cfg in CONFIG.items():
            with self.subTest(name=name):
                data=(ROOT/(name+'.glb')).read_bytes();doc,binary=load_glb(ROOT/(name+'.glb'))
                self.assertEqual(doc['asset']['extras']['review'],'PROVISIONAL: NOT FOR LIVE GAME')
                self.assertEqual(doc['asset']['extras']['sourceSha256'],cfg['sha256'])
                self.assertEqual(doc['asset']['extras']['license'],'CC0-1.0')
                def read(i):
                    a=doc['accessors'][i];v=doc['bufferViews'][a['bufferView']]
                    fmt='<'+str({'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4,'MAT4':16}[a['type']])+{5121:'B',5123:'H',5125:'I',5126:'f'}[a['componentType']]
                    return [struct.unpack_from(fmt,binary,v.get('byteOffset',0)+a.get('byteOffset',0)+j*v.get('byteStride',struct.calcsize(fmt))) for j in range(a['count'])]
                joints=doc['skins'][0]['joints'];self.assertEqual(len(joints),len(set(joints)))
                wanted={'Spine','Neck','Head'}
                if 'fan' in cfg:wanted.add('Fan')
                prefixes=['Fore','Hind'] if 'tail' in cfg else ['Leg']
                for prefix in prefixes:
                    for side in ('L','R'):
                        wanted|={prefix+side+s for s in ('','Knee','Foot')}
                if 'tail' in cfg:wanted|={'Tail'+str(i) for i in range(1,len(cfg['tail']))}
                self.assertEqual(wanted,{doc['nodes'][i]['name'] for i in joints})
                mesh=doc['meshes'][0]['primitives'][0];attrs=mesh['attributes']
                ps=read(attrs['POSITION']);ws=read(attrs['WEIGHTS_0']);js=read(attrs['JOINTS_0']);self.assertEqual(len(ps),len(ws));self.assertEqual(len(ws),len(js))
                self.assertTrue(all(math.isfinite(x) for p in ps for x in p))
                weighted=set()
                for row,ids in zip(ws,js):
                    self.assertTrue(all(math.isfinite(w) and 0<=w<=1 for w in row));self.assertAlmostEqual(sum(row),1.,places=5)
                    self.assertTrue(all(0<=i<len(joints) for i in ids))
                    weighted.update(i for i,w in zip(ids,row) if w>.01)
                self.assertGreaterEqual(len(weighted),len(joints)-2)
                self.assertEqual({c['name'] for c in doc['animations']},{'Idle','Walk','Display' if 'fan' in cfg else 'Swim','Alert'})
                for c in doc['animations']:
                    targets=set()
                    for channel in c['channels']:
                        pair=(channel['target']['node'],channel['target']['path']);self.assertNotIn(pair,targets);targets.add(pair)
                        self.assertIn(pair[0],joints)
                        if pair[1]=='translation':
                            self.assertEqual(c['name'],'Walk');self.assertIn('tail',cfg);self.assertEqual(doc['nodes'][pair[0]]['name'],'Spine')
                        else:self.assertEqual(pair[1],'rotation')
                        sampler=c['samplers'][channel['sampler']];t=read(sampler['input']);q=read(sampler['output'])
                        self.assertEqual(len(t),25);self.assertEqual(len(q),25);self.assertEqual(q[0],q[-1])
                        self.assertTrue(all(a[0]<b[0] for a,b in zip(t,t[1:])))
                        if pair[1]=='rotation':self.assertTrue(all(abs(sum(v*v for v in r)-1)<1e-5 for r in q))
                self.assertNotIn('Fly',{c['name'] for c in doc['animations']})
if __name__=='__main__':unittest.main(argv=[sys.argv[0]],verbosity=2)
