import assert from "node:assert/strict";
import test from "node:test";
import { POST_DEFAULTS } from "./posts.ts";

function pattern(every: number, primary: boolean): string {
  const plants = "•".repeat(every);
  if (primary) return `End T ${plants} T ${plants} T End`;
  return `End ${plants} T ${plants} T End`;
}

test("T-post layout defaults and pattern", () => {
  assert.equal(POST_DEFAULTS.show, true);
  assert.equal(POST_DEFAULTS.every, 4);
  assert.equal(POST_DEFAULTS.primary, true);
  assert.equal(pattern(4, false), "End •••• T •••• T End");
  assert.equal(pattern(4, true), "End T •••• T •••• T End");
});
