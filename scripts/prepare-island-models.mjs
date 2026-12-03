import { createRequire } from "node:module";
import path from "node:path";
import { mkdir, readFile, stat } from "node:fs/promises";
import sharp from "sharp";

// Source folders contain Poly Haven's unpacked 1K glTF, with its published
// alpha map named alpha.png for the two cutout models. Build tools stay offline.
const source = path.resolve(process.argv[2] ?? "tmp/island-source");
const tool = createRequire(path.join(source, "package.json"));
const { NodeIO } = tool("@gltf-transform/core");
const { ALL_EXTENSIONS } = tool("@gltf-transform/extensions");
const { weld, simplify, prune, dedup, textureCompress, meshopt, compactPrimitive } = tool("@gltf-transform/functions");
const { MeshoptEncoder, MeshoptDecoder, MeshoptSimplifier } = tool("meshoptimizer");
await Promise.all([MeshoptEncoder.ready, MeshoptDecoder.ready, MeshoptSimplifier.ready]);
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({
  "meshopt.encoder": MeshoptEncoder,
  "meshopt.decoder": MeshoptDecoder,
});
const output = "public/models/interactive-world";
await mkdir(output, { recursive: true });

const models = [
  ["searsia_lucida", "searsia", .55, 384, true],
  ["boulder_01", "coastal-boulder", .8, 512, false],
  ["mid_century_lounge_chair", "lounge-chair", .3, 384, false],
  ["outdoor_table_chair_set_01", "cafe-furniture", .28, 384, false],
  ["potted_plant_02", "potted-plant", .12, 384, true],
  ["Camera_01", "rangefinder", .16, 256, false],
  ["sofa_02", "residence-sofa", .48, 512, false],
];
const requested = process.argv.slice(3);
if (requested.some(name => !models.some(([, filename]) => filename === name))) {
  throw new Error("Unknown island model in the requested output names.");
}
const selected = requested.length ? models.filter(([, filename]) => requested.includes(filename)) : models;
for (const [name, filename, ratio, textureSize, alpha] of selected) {
  const folder = path.join(source, name);
  const doc = await io.read(path.join(folder, name + ".gltf"));
  const root = doc.getRoot();
  if (name === "searsia_lucida") {
    for (const node of root.listNodes()) {
      if (node.getName().endsWith("_f_LOD0") || node.getName().endsWith("_g_LOD0")) node.setTranslation([0, 0, 0]);
      else node.dispose();
    }
  }
  if (name === "Camera_01") {
    for (const node of root.listNodes()) if (node.getName().endsWith("_strap")) node.dispose();
  }
  if (alpha) {
    const mask = await readFile(path.join(folder, "alpha.png"));
    for (const material of root.listMaterials()) {
      const base = material.getBaseColorTexture();
      if (!base || material.getAlphaMode() === "OPAQUE") continue;
      const channel = await sharp(mask).greyscale().removeAlpha().toBuffer();
      const cutout = await sharp(Buffer.from(base.getImage())).removeAlpha().joinChannel(channel).png().toBuffer();
      const texture = doc.createTexture(base.getName() + "-cutout").setImage(cutout).setMimeType("image/png");
      material.setBaseColorTexture(texture).setAlphaMode("MASK").setAlphaCutoff(.44).setDoubleSided(true);
    }
  }
  // The scanned boulder and pot soil contain many split normals, so run a
  // position-only reduction before the attribute-aware pass.
  for (const mesh of root.listMeshes()) {
    const target = name === "boulder_01" ? 2050 : name === "potted_plant_02" && mesh.getName().includes("dirt") ? 440 : 0;
    if (!target) continue;
    for (const primitive of mesh.listPrimitives()) {
      const index = primitive.getIndices();
      const position = primitive.getAttribute("POSITION");
      const [reduced] = MeshoptSimplifier.simplifySloppy(new Uint32Array(index.getArray()), position.getArray(), 3, null, target * 3, .042);
      index.setArray(reduced);
      compactPrimitive(primitive);
    }
  }
  await doc.transform(
    prune(), weld(), simplify({ simplifier: MeshoptSimplifier, ratio, error: name === "searsia_lucida" ? .019 : .035 }),
    dedup(), prune(), textureCompress({ encoder: sharp, targetFormat: "webp", resize: [textureSize,textureSize], quality: 81 }),
    meshopt({ encoder: MeshoptEncoder, level: "medium" }),
  );
  const target = path.join(output, filename + ".glb");
  await io.write(target, doc);
  const triangles = root.listMeshes().reduce((sum, mesh) => sum + mesh.listPrimitives().reduce((count, primitive) => count + (primitive.getIndices()?.getCount() ?? primitive.getAttribute("POSITION").getCount()) / 3, 0), 0);
  console.log(filename, (await stat(target)).size, "bytes", triangles, "triangles");
}
