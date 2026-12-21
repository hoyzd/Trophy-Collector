"""Inspect actual source silhouettes and geometry before selecting skeleton landmarks."""
import json,struct,sys
from pathlib import Path
root=Path(sys.argv[1] if len(sys.argv)>1 else 'candidate-output')
for file in sorted(root.glob('*.glb')):
    data=file.read_bytes()
    n=struct.unpack_from('<I',data,12)[0]
    doc=json.loads(data[20:20+n])
    binary=data[28+n:]
    a=doc['accessors'][doc['meshes'][0]['primitives'][0]['attributes']['POSITION']]
    v=doc['bufferViews'][a['bufferView']]
    assert a['componentType']==5126 and a['type']=='VEC3'
    start=v.get('byteOffset',0)+a.get('byteOffset',0)
    points=[struct.unpack_from('<fff',binary,start+i*v.get('byteStride',12)) for i in range(a['count'])]
    print(file.stem, 'positions',len(points),'node transforms',[(x.get('translation'),x.get('rotation'),x.get('scale'),x.get('matrix')) for x in doc.get('nodes',[]) if 'mesh' in x],flush=True)
    for title,axes in [('side Z/Y',(2,1)),('front X/Y',(0,1)),('top Z/X',(2,0))]:
        ix,iy=axes
        low=[min(p[i] for p in points) for i in axes]
        high=[max(p[i] for p in points) for i in axes]
        grid=[[0]*48 for _ in range(24)]
        for p in points:
            x=min(47,int((p[ix]-low[0])/(high[0]-low[0])*48))
            y=min(23,int((p[iy]-low[1])/(high[1]-low[1])*24))
            grid[23-y][x]+=1
        print(title,low,high,flush=True)
        for row in grid: print(''.join(' ' if n==0 else '.' if n<3 else '+' if n<8 else '#' for n in row),flush=True)
