"""Isolated source-only proof: separate the real two antler components above
the measured crown plane; retain ears and original body/UVs, cap, compact.
Original exact source unchanged. No released model."""
import bpy,bmesh,sys,hashlib,json
from pathlib import Path
from collections import deque
from mathutils import Vector
src=Path(sys.argv[-2]);out=Path(sys.argv[-1])
assert hashlib.sha256(src.read_bytes()).hexdigest()=='1911873715fc2817f9a47ea080a54b91da2998c1a93ad78bdda96f536e4d8eb8'
bpy.ops.wm.read_factory_settings(use_empty=True);bpy.ops.import_scene.gltf(filepath=str(src))
obj=next(o for o in bpy.context.scene.objects if o.type=='MESH');bpy.context.view_layer.objects.active=obj
bm=bmesh.new();bm.from_mesh(obj.data)
bmesh.ops.remove_doubles(bm,verts=list(bm.verts),dist=1e-5);bm.verts.ensure_lookup_table();bm.faces.ensure_lookup_table()
orig={'vertices':len(bm.verts),'faces':len(bm.faces),'boundary':sum(e.is_boundary for e in bm.edges)}
print('bbox',[(min(v.co[i] for v in bm.verts),max(v.co[i] for v in bm.verts)) for i in range(3)],orig,flush=True)
# GLB Y-up imports in Blender Z-up. Preserve actual ears: select only
# high connected components that reach the actual distal donor antlers.
high={v for v in bm.verts if v.co.z>=1.20};parts=[]
while high:
 v=high.pop();part=[v];queue=deque([v])
 while queue:
  x=queue.popleft()
  for e in x.link_edges:
   n=e.other_vert(x)
   if n in high:high.remove(n);part.append(n);queue.append(n)
 if max(v.co.z for v in part)>1.5:parts.append(part)
if len(parts)!=2:raise RuntimeError('Independent crown components not resolved '+str([len(p) for p in parts]))
centers=[]
for part in parts:
 q=[v.co for v in part if v.co.z<1.215];centers.append([sum(v[i] for v in q)/len(q) for i in range(3)])
print('actual antler seats',centers,'verts',[len(p) for p in parts],flush=True)
bmesh.ops.delete(bm,geom=[v for p in parts for v in p],context='VERTS')
bound=[e for e in bm.edges if e.is_boundary and max(v.co.z for v in e.verts)>1.17]
# Only cap measured crown cut boundaries; unrelated original source is intact.
uv=bm.loops.layers.uv.active
sockets=[[v.co.copy() for e in bound for v in e.verts if (v.co.x*center[0])>0] for center in centers]
uv_refs=[]
for center in centers:
 near=[(v.co-Vector(center)).length for v in bm.verts if v.co.z<1.21 and v.link_loops]
 best=min((v for v in bm.verts if v.co.z<1.195 and v.link_loops),key=lambda v:(v.co-Vector(center)).length)
 uv_refs.append(next(iter(best.link_loops))[uv].uv.copy())
new=bmesh.ops.holes_fill(bm,edges=bound,sides=0)['faces']
if not new:raise RuntimeError('No closed crown cap')
for face in new:
 c=face.calc_center_median();k=min(range(2),key=lambda i:(c-Vector(centers[i])).length)
 for loop in face.loops:loop[uv].uv=uv_refs[k]
bmesh.ops.recalc_face_normals(bm,faces=list(bm.faces))
before={'vertices':len(bm.verts),'faces':len(bm.faces),'capFaces':len(new),'boundary':sum(e.is_boundary for e in bm.edges)}
bm.to_mesh(obj.data);bm.free();obj.data.update()
print('cap before reduction',before,flush=True)
mod=obj.modifiers.new('mobile decimate','DECIMATE');mod.ratio=min(1,22500/len(obj.data.polygons));bpy.ops.object.modifier_apply(modifier=mod.name)
bpy.ops.export_scene.gltf(filepath=str(out),export_format='GLB',export_texcoords=True,export_normals=True,export_materials='EXPORT')
report={'source':str(src.name),'sha256':hashlib.sha256(out.read_bytes()).hexdigest(),'license':'CC0-1.0','orig':orig,'afterCut':before,'bodySourceVertices':len(obj.data.vertices),'bodyFaces':len(obj.data.polygons),'crownSeatsBlenderCoordinates':centers,'reviewOnly':True}
out.with_suffix('.json').write_text(json.dumps(report,indent=2)+'\n');print(report,flush=True)
