// Shrinks the photos in public/images so pages load fast. Keeps the same file names, so nothing else changes.
// Run:  npm run optimize:images
import sharp from "sharp";
import { readdir, rename, stat, unlink } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const DIR = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "public", "images");
const MAX_WIDTH = 1400; // enough for the largest slot on a retina screen
const SKIP_BELOW_BYTES = 150 * 1024;

let saved = 0;
for (const name of await readdir(DIR)) {
  if (!/\.(jpe?g)$/i.test(name)) continue;
  const file = path.join(DIR, name);
  const before = (await stat(file)).size;
  const meta = await sharp(file).metadata();
  if (before <= SKIP_BELOW_BYTES && (meta.width ?? 0) <= MAX_WIDTH) { console.log(`skip   ${name} (${Math.round(before / 1024)} KB)`); continue; }

  const tmp = `${file}.tmp`;
  await sharp(file).rotate().resize({ width: MAX_WIDTH, withoutEnlargement: true }).jpeg({ quality: 78, mozjpeg: true, progressive: true }).toFile(tmp);
  const after = (await stat(tmp)).size;
  if (after < before) { await unlink(file); await rename(tmp, file); saved += before - after; console.log(`shrunk ${name}: ${Math.round(before / 1024)} KB -> ${Math.round(after / 1024)} KB`); }
  else { await unlink(tmp); console.log(`kept   ${name} (already small)`); }
}
console.log(`Saved ${(saved / 1024 / 1024).toFixed(1)} MB`);
