import * as T from "../vendor/three.module.min.js";

// Clone bones together with their skins. Textures and inverse bind matrices
// remain shared. Material, pose and vertex edits belong to the new instance.
export function rigInstance(template,bounds) {
  const root = template.clone(),
    clones = new Map();
  function link(a, b) {
    clones.set(a, b);
    a.children.forEach((child, i) => link(child, b.children[i]));
  }
  link(template, root);
  for (const [original, copy] of clones) {
    if (!copy.isSkinnedMesh) continue;
    copy.geometry = original.geometry.clone();
    copy.material = original.material.clone();
    const rig = original.skeleton;
    copy.bind(
      new T.Skeleton(
        rig.bones.map((b) => clones.get(b)),
        rig.boneInverses,
      ),
      original.bindMatrix,
    );
    copy.boundingSphere = bounds.clone();
    copy.userData.zone = "Skin";
  }
  return root;
}
