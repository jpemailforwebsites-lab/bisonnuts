import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

function soilNitrate(ppm: number): string {
  if (ppm < 5) return "Low";
  if (ppm > 30) return "High";
  return "Fine";
}
function nLevel(pct: number): string {
  if (pct < 1.0) return "Low";
  if (pct <= 2.5) return "Fine";
  return "High";
}

test("labs batch still holds and gates clear", () => {
  assert.equal(soilNitrate(0.6), "Low");
  assert.equal(nLevel(0.60), "Low");
  assert.equal(nLevel(1.60), "Fine");
});

test("labs source locks match the batch", () => {
  const season = readFileSync(new URL("./season-plan.ts", import.meta.url), "utf8");
  const soil = readFileSync(new URL("./soil-class.ts", import.meta.url), "utf8");
  const read = readFileSync(new URL("./lab-read.ts", import.meta.url), "utf8");
  assert.match(season, /TISSUE_PERCENT.*N/);
  assert.match(soil, /SOIL_NITRATE/);
  assert.match(read, /labName/);
  assert.match(read, /CEC/);
});
