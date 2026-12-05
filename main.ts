import { copyFileSync, mkdirSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

// News Image 20261205: copy the committed front page into the output directory,
// then prove the copy is a valid PNG of the right size and identical to the asset.
const here = dirname(fileURLToPath(import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? join(here, "out");
const source = join(here, "entry.png");
const target = join(outDir, "entry.png");

const asset = readFileSync(source);
const pngMagic = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
if (!asset.subarray(0, 8).equals(pngMagic)) {
  console.error("entry.png is not a PNG file");
  process.exit(1);
}
if (asset.length > 1048576) {
  console.error(`entry.png is ${asset.length} bytes, over the 1 MiB limit`);
  process.exit(1);
}
const width = asset.readUInt32BE(16);
const height = asset.readUInt32BE(20);
if (width > 1024 || height > 1024) {
  console.error(`entry.png is ${width}x${height}, over the 1024x1024 limit`);
  process.exit(1);
}

mkdirSync(outDir, { recursive: true });
copyFileSync(source, target);

const written = readFileSync(target);
if (!written.equals(asset)) {
  console.error("output bytes differ from the committed entry.png");
  process.exit(1);
}
console.log(`wrote entry.png (${width}x${height}, ${asset.length} bytes)`);
