"""Download and inspect pinned wildlife source GLBs; never install or execute source content."""
import hashlib,json,struct,sys,urllib.request
from pathlib import Path
ROOT=Path(__file__).resolve().parent
rows=json.loads((ROOT/'expansion-batch-01.json').read_text())
out=Path(sys.argv[1] if len(sys.argv)>1 else 'candidate-output')
out.mkdir(parents=True,exist_ok=True)
results=[]
for row in rows:
    result={'species':row['species'],'source':row['source'],'license':row['license'],'status':'unreviewed'}
    try:
        expected='https://cdn.mint.gg/owned-artifacts/'+row['artifact']
        assert row['url']==expected and len(row['artifact'])==64
        cached=out/(row['slug']+'.glb')
        if cached.is_file() and row.get('sha256') and hashlib.sha256(cached.read_bytes()).hexdigest()==row['sha256']:
            data=cached.read_bytes()
        else:
            with urllib.request.urlopen(urllib.request.Request(expected,headers={'User-Agent':'TrophyCollectorAssetIntake/1.0'}),timeout=50) as response:
                data=response.read(16*1024*1024+1)
        assert 20<=len(data)<=16*1024*1024, 'Unexpected asset size'
        magic,version,total=struct.unpack_from('<4sII',data)
        assert magic==b'glTF' and version==2 and total==len(data),'Invalid GLB'
        length,kind=struct.unpack_from('<I4s',data,12)
        assert kind==b'JSON' and length<=len(data)-20
        doc=json.loads(data[20:20+length])
        assert all('uri' not in b for b in doc.get('buffers',[])),'External buffer'
        assert all('uri' not in b for b in doc.get('images',[])),'External texture'
        triangles=0
        bounds=[]
        for mesh in doc.get('meshes',[]):
            for primitive in mesh.get('primitives',[]):
                assert primitive.get('mode',4)==4,'Nontriangle geometry'
                a=doc['accessors'][primitive['attributes']['POSITION']]
                count=doc['accessors'][primitive['indices']]['count'] if 'indices' in primitive else a['count']
                triangles+=count//3
                bounds.append({'min':a.get('min'),'max':a.get('max')})
        assert 0<triangles<=100000,'Unexpected triangle budget'
        digest=hashlib.sha256(data).hexdigest()
        if row.get('sha256'):
            assert digest==row['sha256'],'Pinned source content digest mismatch'
        # The CDN identifier is a lookup ID, not a published checksum.
        # Record the bytes' digest in quarantine; pin it after review.
        (out/(row['slug']+'.glb')).write_bytes(data)
        result.update(status='downloaded-unreviewed',sha256=digest,triangles=triangles,bytes=len(data),bounds=bounds,skins=len(doc.get('skins',[])),animations=len(doc.get('animations',[])))
    except Exception as e:
        result.update(status='blocked',error=str(e))
    results.append(result)
    print(json.dumps(result),flush=True)
(out/'report.json').write_text(json.dumps(results,indent=2))
if any(r['status']=='blocked' for r in results):sys.exit(1)
