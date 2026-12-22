"""Review-only flight-capable source inspection; exact original licensed assets."""
import argparse, hashlib, json, struct, subprocess
from pathlib import Path
import numpy as np
ROOT=Path(__file__).parent
ROWS=json.loads((ROOT/'sources.json').read_text())
def inspect(row,path,lod=False):
    raw=path.read_bytes()
    if not lod:assert len(raw)==row['bytes'] and hashlib.sha256(raw).hexdigest()==row['sha256']
    magic,version,length,jn,jt=struct.unpack_from('<4sIIII',raw)
    assert magic==b'glTF' and version==2 and length==len(raw) and jt==0x4e4f534a
    d=json.loads(raw[20:20+jn]);bn,bt=struct.unpack_from('<II',raw,20+jn)
    data=memoryview(raw)[28+jn:28+jn+bn]
    assert bt==0x004e4942 and all('uri' not in b for b in d['buffers'])
    assert row['title'] in d['asset']['copyright'] and row['license'] in d['asset']['copyright']
    assert d['asset']['extras']['licenseUrl']=='https://creativecommons.org/licenses/by/4.0/'
    if lod:assert d['asset']['extras']['sourceSha256']==row['sha256'] and 'Modified' in d['asset']['copyright']
    skin=d['skins'][0];assert len(skin['joints'])==row['joints']
    names={d['nodes'][i]['name'] for i in skin['joints']}
    assert {'Head','Jaw','Wing_Arm_L','Wing_Arm_R','Wing_Fore_L','Wing_Fore_R','Wing_Hand_L','Wing_Hand_R','Prim1_L','Prim1_R','Toes_L','Toes_R'}<=names
    def array(i):
        a=d['accessors'][i];v=d['bufferViews'][a['bufferView']]
        dt=np.dtype({5126:'<f4',5125:'<u4',5123:'<u2',5121:'u1',5122:'<i2',5120:'i1'}[a['componentType']])
        dims={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4,'MAT4':16}[a['type']]
        stride=v.get('byteStride',dt.itemsize*dims)
        arr=np.ndarray((a['count'],dims),dtype=dt,buffer=data,offset=v.get('byteOffset',0)+a.get('byteOffset',0),strides=(stride,dt.itemsize))
        if a.get('normalized'):
            lim=np.iinfo(dt);arr=arr.astype(float)/lim.max
        return arr
    triangles=0
    for p in d['meshes'][0]['primitives']:
        attrs=p['attributes'];verts=array(attrs['POSITION']);w=array(attrs['WEIGHTS_0']);j=array(attrs['JOINTS_0']);idx=array(p['indices'])
        assert np.isfinite(verts).all() and np.isfinite(w).all() and np.all(w>=0) and np.max(np.abs(w.sum(1)-1))<.015
        assert j.min()>=0 and j.max()<row['joints'] and idx.max()<len(verts)
        triangles+=idx.size//3
    assert (10500<=triangles<=15500 if lod else 42000<=triangles<=60000) and all('bufferView' in i for i in d['images'])
    assert {a['name'] for a in d['animations']}=={'Idle','Walk','Peck','Call','Fly','Glide'}
    clips={}
    for a in d['animations']:
        animated=set()
        for c in a['channels']:
            s=a['samplers'][c['sampler']];time=array(s['input']).ravel();value=array(s['output'])
            assert np.isfinite(value).all() and np.all(np.diff(time)>0)
            if c['target']['path']=='rotation':
                assert np.max(np.abs(np.linalg.norm(value,axis=1)-1))<.015
                if np.max(np.abs(value-value[0]))>.001:animated.add(d['nodes'][c['target']['node']]['name'])
        if a['name']=='Fly':
            assert {'Wing_Arm_L','Wing_Arm_R'}<=animated
        clips[a['name']]=len(animated)
    return dict(id=row['id'],triangles=triangles,joints=row['joints'],clips=clips,lod=lod,sha256=hashlib.sha256(raw).hexdigest(),credit=d['asset']['copyright'],releaseReady=False)
def main():
    p=argparse.ArgumentParser();p.add_argument('directory',type=Path);p.add_argument('--fetch',action='store_true');p.add_argument('--source-map',type=Path);p.add_argument('--lod',action='store_true');a=p.parse_args();a.directory.mkdir(exist_ok=True,parents=True)
    source_map=json.loads(a.source_map.read_text()) if a.source_map else {}
    report=[]
    for row in ROWS:
        dst=a.directory/(row['id']+'.glb')
        if a.fetch:subprocess.run(['curl','-fLs','--retry','2','--max-time','45',row['url'],'-o',str(dst)],check=True)
        if row['id'] in source_map:dst.write_bytes(Path(source_map[row['id']]).read_bytes())
        report.append(inspect(row,dst,a.lod))
    (a.directory/'intake-report.json').write_text(json.dumps(report,indent=2));print(json.dumps(report,indent=2))
if __name__=='__main__':main()
