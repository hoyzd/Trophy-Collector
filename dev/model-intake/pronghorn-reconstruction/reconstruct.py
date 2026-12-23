"""Isolated CPU image-to-3D experiment; no production registration."""
import os, sys, json, hashlib, math, types, traceback
from pathlib import Path
import numpy as np
import torch
import trimesh
from PIL import Image
from skimage.measure import marching_cubes as sk_marching_cubes
import rembg

source, input_path, output = map(Path, sys.argv[1:])
output.mkdir(parents=True, exist_ok=True)
# TripoSR's torchmcubes interface expects z,y,x; its caller reverses axes.
def cpu_marching_cubes(volume, level):
    v, f, _, _ = sk_marching_cubes(volume.detach().cpu().numpy(), level=level, allow_degenerate=False)
    return torch.from_numpy(v[:, ::-1].copy()).float(), torch.from_numpy(f.copy()).long()
compat = types.ModuleType("torchmcubes")
compat.marching_cubes = cpu_marching_cubes
sys.modules["torchmcubes"] = compat
sys.path.insert(0, str(source))
from tsr.system import TSR
from tsr.utils import resize_foreground

torch.set_num_threads(min(4, os.cpu_count() or 1))
torch.manual_seed(0)
image = Image.open(input_path).convert("RGB")
seg = rembg.remove(image, session=rembg.new_session("u2netp"))
seg = resize_foreground(seg, 0.86)
rgba = np.asarray(seg).astype(np.float32) / 255
rgb = rgba[:, :, :3] * rgba[:, :, 3:4] + 0.5 * (1 - rgba[:, :, 3:4])
image = Image.fromarray(np.uint8(np.clip(rgb, 0, 1) * 255))
image.save(output / "reconstruction-input.png")
print("Loading MIT-licensed TripoSR weights", flush=True)
model = TSR.from_pretrained("stabilityai/TripoSR", config_name="config.yaml", weight_name="model.ckpt").eval().to("cpu")
model.renderer.set_chunk_size(8192)
with torch.inference_mode():
    codes = model([image], device="cpu")
    print("Extracting learned density surface at 160 cubed", flush=True)
    mesh = model.extract_mesh(codes, True, resolution=160)[0]
if not len(mesh.faces) or not np.isfinite(mesh.vertices).all():
    raise RuntimeError("Invalid mesh")
mesh.remove_unreferenced_vertices()
trimesh.repair.fix_normals(mesh, multibody=True)
# Keep components for review; horns and legs must not be silently discarded.
stats = {"vertices":len(mesh.vertices),"triangles":len(mesh.faces),"components":len(mesh.split(only_watertight=False)),"watertight":bool(mesh.is_watertight),"bounds":mesh.bounds.tolist(),"input_sha256":hashlib.sha256(input_path.read_bytes()).hexdigest(),"stage":"unrigged reconstruction; visual approval pending","source":"TripoSR 107cefdc244c39106fa830359024f6a2f1c78871"}
# Native reconstruction uses Z up. Export GLB Y up, with ground contact and nominal 1.45m overall height.
mesh.apply_translation(-mesh.bounds.mean(axis=0))
mesh.apply_scale(1.45 / mesh.extents[2])
mesh.apply_translation([0,0,-mesh.bounds[0,2]])
game = mesh.copy()
game.apply_transform(trimesh.transformations.rotation_matrix(-math.pi/2,[1,0,0]))
game.export(output / "pronghorn-candidate.glb")
stats["glb_sha256"]=hashlib.sha256((output/"pronghorn-candidate.glb").read_bytes()).hexdigest()
(output/"mesh-report.json").write_text(json.dumps(stats,indent=2))
print(stats,flush=True)
# Render the exported geometry, not the source image. Four actual mesh views.
try:
    import pyrender
    scene = pyrender.Scene(bg_color=[.13,.15,.18,1],ambient_light=[.42,.42,.42])
    scene.add(pyrender.Mesh.from_trimesh(mesh,smooth=True))
    center=np.array([0,0,.725])
    def pose(eye,target):
        z=(eye-target);z=z/np.linalg.norm(z)
        x=np.cross([0,0,1],z);x=x/np.linalg.norm(x)
        y=np.cross(z,x)
        p=np.eye(4);p[:3,:3]=np.stack([x,y,z],axis=1);p[:3,3]=eye
        return p
    for pos,power in [([2,-3,4],3),([-3,2,3],1.5),([1,3,2],1)]:
        scene.add(pyrender.DirectionalLight(color=np.ones(3),intensity=power),pose=pose(np.array(pos),center))
    cam=pyrender.OrthographicCamera(xmag=1.04,ymag=.91)
    node=scene.add(cam,pose=pose(np.array([3,0,1.05]),center))
    renderer=pyrender.OffscreenRenderer(760,665)
    panels=[]
    for angle in [0,45,90,135,180,225,270,315]:
        a=math.radians(angle)
        scene.set_pose(node,pose(np.array([3*math.cos(a),3*math.sin(a),.95]),center))
        color,_=renderer.render(scene,flags=pyrender.RenderFlags.RGBA)
        im=Image.fromarray(color).convert("RGB")
        im.save(output/f"mesh-view-{angle:03}.jpg",quality=91)
        panels.append(im.resize((380,332)))
    renderer.delete()
    sheet=Image.new("RGB",(1520,664))
    for i,im in enumerate(panels):sheet.paste(im,((i%4)*380,(i//4)*332))
    sheet.save(output/"mesh-review.jpg",quality=94)
except Exception:
    (output/"render-error.txt").write_text(traceback.format_exc())
    raise
