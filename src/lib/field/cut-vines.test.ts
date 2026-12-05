import assert from "node:assert/strict";
import test from "node:test";
import { commitCut, cutVinesOp, redoCut, vinesLeft } from "./box-gesture.ts";
import { blankField, stateAt } from "./doc.ts";
import type { FieldDoc } from "./types.ts";

function liveField(rows: number, vines: number): FieldDoc {
  const doc = blankField({
    id: "cut",
    name: "Cut",
    rows,
    vinesPerRow: vines,
    vineFt: 6,
    rowFt: 10,
    headlandFt: 0,
    lat: 33.4,
    lon: -112,
    weatherZip: "85001",
    now: "2026-12-03T12:00:00.000Z",
  });
  doc.states = doc.states.map(() => "live");
  return doc;
}

test("cut removes boxed vines and counts drop", () => {
  const doc = liveField(3, 4);
  const before = vinesLeft(doc);
  const boxed = ["1:1", "1:2"];
  const next = commitCut(doc, boxed);
  assert.ok(vinesLeft(next) < before);
  assert.equal(vinesLeft(next), before - 2);
  assert.equal(stateAt(next, 1, 1), "vacant");
  assert.equal(stateAt(next, 1, 3), "live");
});

test("cut holds on the last row and on a single vine", () => {
  const doc = liveField(3, 4);
  const before = vinesLeft(doc);
  const last = commitCut(doc, ["3:4"]);
  assert.equal(vinesLeft(last), before - 1);
  assert.equal(stateAt(last, 3, 4), "vacant");
  assert.equal(stateAt(last, 3, 3), "live");
  assert.equal(stateAt(last, 1, 1), "live");
});

test("undo restores a cut and redo removes the vines again", () => {
  const doc = liveField(2, 3);
  const before = vinesLeft(doc);
  const round = redoCut(doc, ["2:1"]);
  assert.ok(round);
  assert.equal(vinesLeft(round.cut), before - 1);
  assert.equal(vinesLeft(round.restored), before);
  assert.equal(stateAt(round.restored, 2, 1), "live");
  assert.equal(vinesLeft(round.again), before - 1);
  assert.equal(stateAt(round.again, 2, 1), "vacant");
  const op = cutVinesOp(doc, ["1:1", "2:3"], 2026);
  if (!op || op.type !== "paint") throw new Error("expected a paint");
  assert.equal(op.cells.length, 2);
});
