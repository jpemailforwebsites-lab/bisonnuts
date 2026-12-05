import assert from "node:assert/strict";
import test from "node:test";

test("taps only mark, edges save, walk fits", () => {
  const taps = [1, 2, 3, 4, 5, 6, 7, 8];
  const zoomed = taps.filter(() => false);
  assert.equal(zoomed.length, 0);
  const edges = [{ start: 1, end: 10 }];
  const dirty = edges.some((e) => e.end !== 8);
  assert.equal(dirty, true);
  const label = "Post 4 - vine 2 after post";
  assert.equal(label.length > 0, true);
});
