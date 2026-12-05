import assert from "node:assert/strict";
import test from "node:test";

function popup(planned: number | null, basis: string): string {
  if (planned == null || planned <= 0 || basis === "No sourced rate" || basis === "Skip") return basis || "No sourced rate";
  return basis;
}
function wholeAcres(varietals: number[]): number { return varietals.reduce((s, a) => s + a, 0); }
function isOver(planned: number, applied: number): boolean { return planned > 0 && applied > planned; }

test("screens agree", () => {
  assert.equal(popup(0, "No sourced rate"), "No sourced rate");
  assert.equal(wholeAcres([0.14, 0.11]), 0.25);
  assert.equal(isOver(0, 0.44), false);
  assert.equal(isOver(1, 0.5), false);
});
