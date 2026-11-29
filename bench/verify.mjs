// Bench verifier: scores a solver's outputs with the kit's own checker.
// Usage: node bench/verify.mjs <output-dir> <reference-dir>
// Prints per-instance moves/points and the total score (1000 x mean points,
// rounded half up) — the same formula as the kit scorer (program/scorer).
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { points } from "../program/scorer/checker/check.mjs";

const [outDir, refDir] = process.argv.slice(2);
if (!outDir || !refDir) {
  console.error("usage: node bench/verify.mjs <output-dir> <reference-dir>");
  process.exit(2);
}
const manifest = JSON.parse(readFileSync(join(refDir, "manifest.json"), "utf8"));
const half = (x) => Math.floor(x + 0.5);
let total = 0;
let answered = 0;
for (const inst of manifest.instances) {
  const files = { "cube.txt": readFileSync(join(refDir, inst.id, "cube.txt"), "utf8") };
  let outputs;
  try {
    outputs = { "solution.txt": readFileSync(join(outDir, inst.id, "solution.txt"), "utf8") };
  } catch {
    console.log(`${inst.id} moves=- points=0 valid=false MISSING solution.txt`);
    continue;
  }
  const moves = outputs["solution.txt"].trim().split(/\s+/).filter(Boolean).length;
  let r;
  try {
    r = points(files, inst.key, outputs);
  } catch (e) {
    console.log(`${inst.id} moves=${moves} points=0 valid=false CHECKER ERROR: ${e.message}`);
    continue;
  }
  if (r.valid) answered++;
  total += r.points;
  console.log(`${inst.id} moves=${moves} points=${half(r.points * 1000)} valid=${r.valid} ${r.detail ?? ""}`);
}
const score = half((total * 1000) / manifest.instances.length);
console.log(`answered=${answered}/${manifest.instances.length} SCORE=${score}`);
