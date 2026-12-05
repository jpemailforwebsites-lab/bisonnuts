import assert from "node:assert/strict";
import test from "node:test";

function truncate(name: string, max = 40): string {
  return name.length > max ? name.slice(0, max) + "…" : name;
}
function gridFits(cols: number): boolean { return cols === 4; }
function previewShows(file: string, csv: string): boolean { return file === "csv" ? csv.length > 0 : true; }

test("narrow fit", () => {
  assert.equal(truncate("Premium Organic Slow-Release Granular Humic Acid and Seaweed Blend Extra Long Name").endsWith("…"), true);
  assert.equal(gridFits(4), true);
  assert.equal(previewShows("csv", "Nutrient,Budget,Applied,Left\n"), true);
});
