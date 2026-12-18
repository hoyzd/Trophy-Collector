"""Build with Blender 4.3.2. Input, attribution and license in README.md."""
import hashlib
import json
import math
from pathlib import Path
import struct
import sys
import tempfile

import bpy
import bmesh
from mathutils import Vector, Matrix

source = Path(sys.argv[-1]).read_bytes()
# The islands and axes below are specific to this revision.
assert hashlib.sha256(source).hexdigest() == '96e73367980d7331a8af4ae089b53dba5d262d4ec35683b7c114022f8615c3e6'


def metadata(data):
    return json.loads(data[20:20 + struct.unpack_from('<I', data, 12)[0]])


def replace(data, info):
    doc = json.dumps(info, separators=(',', ':')).encode()
    doc += b' ' * (-len(doc) % 4)
    binary = data[20 + struct.unpack_from('<I', data, 12)[0]:]
    return data[:8] + struct.pack('<II', 20 + len(doc) + len(binary), len(doc)) + b'JSON' + doc + binary


# Retain painted diffuse and tangent maps. Convert the obsolete spec/gloss extension.
info = metadata(source)
for mat in info['materials']:
    pbr = mat.pop('extensions')['KHR_materials_pbrSpecularGlossiness']
    mat['pbrMetallicRoughness'] = dict(baseColorTexture=pbr['diffuseTexture'],
                                       metallicFactor=0, roughnessFactor=.9 if 'Fur' in mat['name'] else .2)
info.pop('extensionsRequired', None)
info.pop('extensionsUsed', None)
bpy.ops.wm.read_factory_settings(use_empty=True)
with tempfile.TemporaryDirectory() as tmp:
    glb = Path(tmp) / 'source.glb'
    glb.write_bytes(replace(source, info))
    bpy.ops.import_scene.gltf(filepath=str(glb))

scene = bpy.context.scene
meshes = [o for o in scene.objects if o.type == 'MESH']
bpy.context.view_layer.update()
angle = math.atan2(.54013, .82346)
c, s = math.cos(angle), math.sin(angle)


def fade(a, b, x):
    k = max(0, min(1, (x - a) / (b - a)))
    return k*k*(3 - 2*k)


def bell(x, width):
    return math.exp(-(x / width)**2)


for obj in meshes:
    obj.data.transform(obj.matrix_world)
    obj.parent = None
    obj.matrix_world = Matrix.Identity(4)
    mesh = obj.data
    bm = bmesh.new()
    bm.from_mesh(mesh)
    if obj.name.startswith('Deer'):
        bm.verts.ensure_lookup_table()
        old = set()
        stack = [bm.verts[1308], bm.verts[3035]]
        while stack:
            v = stack.pop()
            if v in old:
                continue
            old.add(v)
            stack.extend(e.other_vert(v) for e in v.link_edges)
        assert len(old) == 930
        bmesh.ops.delete(bm, geom=list(old), context='VERTS')
    bmesh.ops.remove_doubles(bm, verts=list(bm.verts), dist=.00008)
    for v in bm.verts:
        a, b, z = v.co
        x, y, z = (-c*a-s*b+3.32)*.224, (s*a-c*b-2.46283)*.224, z*.224
        # Deeper brisket, a stronger nape, longer back and a heavier loin for a mature buck.
        rib = bell(z-.77, .24)*bell(x-.17, .36)
        neck = bell(z-1.04, .18)*bell(x-.46, .17)
        ham = bell(z-.75, .25)*bell(x+.33, .19)
        y *= 1 + .13*rib + .32*neck + .11*ham
        z -= .043*rib*bell(z-.6, .12)
        x += .036*math.tanh(x/.25) + .024*neck
        # Extend and narrow the muzzle and keep the nostril region full.
        x += .052 * fade(.68, .84, x) * fade(1.34, 1.20, z)
        v.co = x, y, z
    bm.to_mesh(mesh)
    bm.free()
    if mesh.has_custom_normals:
        bpy.context.view_layer.objects.active = obj
        bpy.ops.mesh.customdata_custom_splitnormals_clear()
    for poly in mesh.polygons:
        poly.use_smooth = True
    bpy.context.view_layer.objects.active = obj
    mod = obj.modifiers.new('Contour', 'SUBSURF')
    mod.levels = 1
    # The converted materials all share UV0.
    while len(mesh.uv_layers) > 1:
        mesh.uv_layers.remove(mesh.uv_layers[-1])
    bpy.ops.object.modifier_apply(modifier=mod.name)

bpy.ops.object.select_all(action='DESELECT')
bpy.ops.object.armature_add(enter_editmode=True)
rig = bpy.context.object
rig.name = 'Buck'
bones = rig.data.edit_bones
bones.remove(bones[0])


def joint(name, pivot, parent=None):
    bone = bones.new(name)
    bone.head = pivot
    # Parallel local frames for the procedural animation adapter.
    bone.tail = Vector(pivot) + Vector((0, 0, .065))
    if parent:
        bone.parent = bones[parent]


joint('Spine', (0, 0, .74))
joint('Neck', (.346, 0, .858), 'Spine')
joint('Skull', (.597, 0, 1.232), 'Neck')
joint('Pedicles', (.630, 0, 1.351), 'Skull')
joint('Tail', (-.49, 0, .972), 'Spine')
for side, sign in [('Left', 1), ('Right', -1)]:
    joint('Ear'+side, (.612, .067*sign, 1.316), 'Skull')
    for leg, chain in [('Front', [(.365,.781),(.301,.537),(.303,.33),(.32,.086)]),
                       ('Rear', [(-.354,.791),(-.319,.558),(-.462,.4),(-.389,.09)])]:
        parent = 'Spine'
        for piece, (x, z) in zip(['Upper', 'Elbow' if leg == 'Front' else 'Stifle', 'Lower', 'Foot'], chain):
            name = leg+piece+side
            joint(name, (x, .09*sign, z), parent)
            parent = name
bpy.ops.object.mode_set(mode='OBJECT')


def weights(v, eye):
    x, y, z = v.co
    side = 'Left' if y > 0 else 'Right'
    if eye:
        return {'Skull': 1}
    if x < -.483 and z > .878:
        t = fade(-.483, -.566, x)
        return {'Spine': 1-t, 'Tail': t}
    if z > .8:
        neck = fade(.25, .516, x) * fade(.81, 1.063, z)
        head = max(fade(1.111, 1.259, z), fade(.557, .69, x) * fade(1, 1.12, z))
        ear = fade(.079, .119, abs(y)) * fade(1.27, 1.325, z) * fade(.661, .587, x)
        return {'Spine': (1-neck)*(1-head), 'Neck': neck*(1-head),
                'Skull': head*(1-ear), 'Ear'+side: head*ear}
    front = x > 0
    leg = 'Front' if front else 'Rear'
    # The low belly must not follow the limbs during swing.
    limb = fade(.168, .251, abs(x)) * fade(.021, .077, abs(y))
    free = max(fade(.548, .477, z), fade(.79, .534, z) * limb)
    middle = fade(.61, .475, z) if front else fade(.638, .478, z)
    lower = fade(.39, .265, z) if front else fade(.474, .325, z)
    foot = fade(.128, .061, z)
    hinge = 'Elbow' if front else 'Stifle'
    return {'Spine': 1-free, leg+'Upper'+side: free*(1-middle),
            leg+hinge+side: free*middle*(1-lower),
            leg+'Lower'+side: free*lower*(1-foot), leg+'Foot'+side: free*lower*foot}


for obj in meshes:
    obj.parent = rig
    obj.modifiers.new('Skin', 'ARMATURE').object = rig
    groups = {b.name: obj.vertex_groups.new(name=b.name) for b in rig.data.bones}
    for v in obj.data.vertices:
        for key, w in weights(v, obj.name.startswith('Eyes')).items():
            if w:
                groups[key].add([v.index], w, 'REPLACE')
    obj.select_set(True)
rig.select_set(True)
out = Path(__file__).resolve().parents[2] / 'src/buck/buck.glb'
bpy.ops.export_scene.gltf(filepath=str(out), use_selection=True, export_animations=False,
                          export_format='GLB', export_yup=True, export_cameras=False)
data = out.read_bytes()
doc = metadata(data)
doc['asset']['extras'] = dict(info['asset']['extras'], modifications='Trophy Collector adaptation, reshaped, antlers removed, skinned, new rig and socket, PBR conversion')
out.write_bytes(replace(data, doc))
