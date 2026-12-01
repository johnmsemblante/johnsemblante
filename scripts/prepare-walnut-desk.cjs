// Optimize the selected generated source; no runtime generation dependency.
const sharp = require('sharp');
const source = 'docs/assets/digital-hq/walnut-desk-source.png';
const root = 'public/images/digital-hq/materials/';
(async () => {
  const results = await Promise.all([
    sharp(source).resize(1536, 768).webp({ quality: 82, effort: 6 }).toFile(root + 'walnut-desk-color.webp'),
    // Small, low-contrast relief/roughness proxy; scene lights supply all shading.
    sharp(source).resize(768, 384).greyscale().linear(.2, 171).webp({ quality: 80, effort: 6 }).toFile(root + 'walnut-desk-relief.webp'),
  ]);
  console.log(JSON.stringify(results.map(r => ({ width: r.width, height: r.height, bytes: r.size }))));
})().catch(e => { console.error(e); process.exitCode = 1; });