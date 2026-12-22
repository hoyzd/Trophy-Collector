"""Blender 4.3.2 offline review LOD; authored source/animation unchanged."""
import bpy,sys,json,hashlib,struct
from pathlib import Path
def write_meta(path,row):
    raw=path.read_bytes();magic,v,length,n,tag=struct.unpack_from('<4sIIII',raw)
    assert magic==b'glTF' and v==2 and length==len(raw)
    doc=json.loads(raw[20:20+n]);tail=raw[20+n:]
    doc['asset']['extras']={'title':row['title'],'author':'vinish.dev','license':'CC BY 4.0','licenseUrl':'https://creativecommons.org/licenses/by/4.0/','source':row['url'],'sourceSha256':row['sha256'],'modification':'offline 28% triangle decimation, original materials and animations retained; staged review only'}
    h=json.dumps(doc,separators=(',',':')).encode();h+=b' '*(-len(h)%4)
    path.write_bytes(struct.pack('<4sIIII',b'glTF',2,20+len(h)+len(tail),len(h),tag)+h+tail)
def build(row,source,dest):
    src=source/(row['id']+'.glb');assert hashlib.sha256(src.read_bytes()).hexdigest()==row['sha256']
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.gltf(filepath=str(src))
    meshes=[o for o in bpy.context.scene.objects if o.type=='MESH' and len(o.vertex_groups)>0]
    assert len(meshes)==1
    mesh=meshes[0];armatures=[m.object for m in mesh.modifiers if m.type=='ARMATURE'];assert len(armatures)==1
    bpy.ops.object.select_all(action='DESELECT')
    mesh.select_set(True);armatures[0].select_set(True);bpy.context.view_layer.objects.active=mesh
    before=len(mesh.data.polygons)
    mod=mesh.modifiers.new('ReviewLod','DECIMATE');mod.ratio=.28;mod.use_collapse_triangulate=True
    # Simplify bind geometry before the unchanged armature, avoiding posed collapse.
    bpy.ops.object.modifier_move_up(modifier=mod.name)
    bpy.ops.object.modifier_apply(modifier=mod.name)
    assert len(mesh.data.polygons)<before*.32 and len(mesh.vertex_groups)>=row['joints']
    path=dest/(row['id']+'.glb')
    credit='"'+row['title']+'" by vinish.dev (https://vinish.dev/free-3d-models/), CC BY 4.0. Modified: triangle decimation.'
    bpy.ops.export_scene.gltf(filepath=str(path),export_format='GLB',export_animations=True,export_animation_mode='ACTIONS',export_copyright=credit,use_selection=True,export_all_vertex_colors=True)
    write_meta(path,row)
    print(row['id'],before,len(mesh.data.polygons),'retained animation actions',len(bpy.data.actions),flush=True)
if __name__=='__main__':
    args=sys.argv[sys.argv.index('--')+1:];source,dest=map(lambda p:Path(p).resolve(),args[:2]);dest.mkdir(parents=True,exist_ok=True)
    for row in json.loads((Path(__file__).parent/'sources.json').read_text()):
        if len(args)>2 and row['id']!=args[2]:continue
        build(row,source,dest)
