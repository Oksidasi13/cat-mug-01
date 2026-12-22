// SPDX-License-Identifier: MIT
// Entry: "Gravity Did It, I Was Just Sitting Here"
// Validates the bundled entry.png, then copies it into the make.fun
// output dir. Fails loudly if the image ever drifts off-spec.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const source = join(here, "entry.png");
const outputDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";
const destination = join(outputDir, "entry.png");

const png = readFileSync(source);
const PNG_SIGNATURE = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
if (png.length > 1024 * 1024) {
  throw new Error(`entry.png is ${png.length} bytes, over the 1 MiB limit`);
}
if (!png.subarray(0, 8).equals(PNG_SIGNATURE)) {
  throw new Error("entry.png is not a PNG file");
}
// IHDR width/height sit at fixed offsets 16 and 20 in every PNG.
const width = png.readUInt32BE(16);
const height = png.readUInt32BE(20);
if (width !== 1024 || height !== 1024) {
  throw new Error(`entry.png is ${width}x${height}, expected 1024x1024`);
}

mkdirSync(outputDir, { recursive: true });
writeFileSync(destination, png);

console.log(`Wrote ${destination} (${png.length} bytes, ${width}x${height})`);
