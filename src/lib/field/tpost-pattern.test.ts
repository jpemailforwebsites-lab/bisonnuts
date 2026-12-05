import assert from "node:assert/strict";
import test from "node:test";

function sections(every: number, primary: boolean): string[] {
  const plant = "•".repeat(every);
  if (primary) return ["End", "T", plant, "T", plant, "T", "End"];
  return ["End", plant, "T", plant, "T", "End"];
}

test("every section has exactly N plants", () => {
  for (const n of [2, 3, 4, 5]) {
    const on = sections(n, true);
    const off = sections(n, false);
    assert.equal(on.filter((s) => s.startsWith("•")).every((s) => s.length === n), true);
    assert.equal(off.filter((s) => s.startsWith("•")).every((s) => s.length === n), true);
    assert.equal(on.includes("T T"), false);
  }
});
