import assert from "node:assert/strict";
import {readFileSync, readdirSync} from "node:fs";
import test from "node:test";

test("Optional artwork is credited, self-contained and within the mobile transfer budget", () => {
  const dir = new URL("../src/assets/", import.meta.url);
  const manifest = readFileSync(new URL("README.md", dir), "utf8");
  const worker = readFileSync(new URL("../../sw.js", dir), "utf8");
  let total = 0;
  for (const file of readdirSync(dir).filter(name => /\.(glb|jpg|webp)$/.test(name))) {
    assert.ok(manifest.includes(file) && worker.includes(file), file);
    const bytes = readFileSync(new URL(file, dir));
    total += bytes.length;
    if (!file.endsWith(".glb")) continue;
    assert.equal(bytes.toString("ascii",0,4), "glTF");
    assert.equal(bytes.readUInt32LE(4), 2);
    assert.equal(bytes.readUInt32LE(8), bytes.length);
    const doc = JSON.parse(bytes.toString("utf8",20,20+bytes.readUInt32LE(12)));
    assert.ok(!doc.extensionsRequired?.length);
    assert.ok(doc.buffers.every(buffer => !buffer.uri));
    assert.ok(doc.images.length && doc.images.every(image => Number.isInteger(image.bufferView)));
    const triangles = doc.meshes.flatMap(mesh => mesh.primitives)
      .reduce((count,p) => count + doc.accessors[p.indices].count / 3, 0);
    const limit = file === "rifle.glb" ? 12000 : file === "grass.glb" ? 24 : 1000;
    assert.ok(triangles > 0 && triangles <= limit, file);
  }
  assert.ok(total > 0 && total <= 1.5 * 1024 * 1024);
});
