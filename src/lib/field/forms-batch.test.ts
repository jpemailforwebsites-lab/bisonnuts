import assert from "node:assert/strict";
import test from "node:test";

function brixOk(n: number): boolean { return n >= 0 && n <= 40; }
function crewOk(raw: string): boolean { return !raw.startsWith("-") && Number.isInteger(Number(raw)) && Number(raw) >= 1; }
function acresNote(mapOnly: number, withLane: number): string {
  return Math.abs(mapOnly - withLane) > 0.005
    ? `Map × spacing gives ${mapOnly.toFixed(2)} ac. The headland lane is included in the ${withLane.toFixed(2)} ac est.`
    : `Map × spacing gives ${mapOnly.toFixed(2)} ac.`;
}

test("forms batch", () => {
  assert.equal(brixOk(-3), false);
  assert.equal(brixOk(99999), false);
  assert.equal(crewOk("-2"), false);
  assert.match(acresNote(0.18, 0.29), /headland lane is included/);
});
