import assert from "node:assert/strict";
import test from "node:test";
import { readFileSync } from "node:fs";
import { commitCut, vinesLeft } from "./box-gesture.ts";
import { applyBoxGesture } from "./box-gesture.ts";
import { blankField, proposeEdge, stateAt } from "./doc.ts";
import { applyOp } from "./ops.ts";
import type { FieldDoc, Valve } from "./types.ts";
import { MAP_COLORS } from "./types.ts";
import { vinesOnValve } from "./water.ts";

function liveField(rows: number, vines: number): FieldDoc {
  const doc = blankField({
    id: "map",
    name: "Map",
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

function valve(id: string, name: string): Valve {
  return { id, name, color: MAP_COLORS[0]!, notes: "", deletedAt: null, noRate: true, settings: [] };
}

test("cut trims a row end, counts drop, and the edge can then move", () => {
  const doc = liveField(4, 8);
  const before = vinesLeft(doc);
  const boxed = ["1:7", "1:8"];
  const selection = ["1:1", "1:2", "1:3", "1:4", "1:5", "1:6", "1:7", "1:8"];
  const keepers = applyBoxGesture("cut", selection, boxed);
  assert.deepEqual(keepers, ["1:1", "1:2", "1:3", "1:4", "1:5", "1:6"]);
  const cut = commitCut(doc, boxed);
  assert.equal(vinesLeft(cut), before - 2);
  assert.equal(stateAt(cut, 1, 6), "live");
  assert.equal(stateAt(cut, 1, 7), "vacant");
  assert.equal(stateAt(cut, 1, 8), "vacant");
  const moved = proposeEdge(cut, 1, { end: 6 });
  assert.equal(moved.ok, true);
  if (!moved.ok) return;
  assert.equal(moved.edge.end, 6);
  const saved = applyOp(cut, {
    id: "edge",
    fieldId: cut.id,
    type: "edges",
    baseVersion: cut.version,
    rows: [{ row: 1, before: cut.edges[0]!, after: moved.edge }],
  });
  assert.equal(saved.ok, true);
  if (!saved.ok) return;
  assert.equal(saved.doc.edges[0]!.end, 6);
  assert.equal(vinesLeft(saved.doc), before - 2);
});

test("cut trims one vine in a row, not only a whole row", () => {
  const doc = liveField(3, 6);
  const before = vinesLeft(doc);
  const next = commitCut(doc, ["2:4"]);
  assert.equal(vinesLeft(next), before - 1);
  assert.equal(stateAt(next, 2, 3), "live");
  assert.equal(stateAt(next, 2, 4), "vacant");
  assert.equal(stateAt(next, 2, 5), "live");
});

test("a new valve on rows 5-8 drops valve 7 from 96 to 48 and no vine is in two valves", () => {
  const doc = liveField(8, 12);
  doc.valves = [valve("v7", "Valve 7")];
  doc.valveIds = doc.valveIds.map(() => "v7");
  assert.equal(vinesOnValve(doc, "v7").planted, 96);
  const cells = [];
  for (let r = 5; r <= 8; r += 1) {
    for (let v = 1; v <= 12; v += 1) cells.push({ r, v, before: "v7" });
  }
  const created = applyOp(doc, {
    id: "new",
    fieldId: doc.id,
    type: "valve.create",
    baseVersion: doc.version,
    valve: valve("v8", "Valve 8"),
    cells,
  });
  assert.equal(created.ok, true);
  if (!created.ok) return;
  assert.equal(vinesOnValve(created.doc, "v7").planted, 48);
  assert.equal(vinesOnValve(created.doc, "v8").planted, 48);
  assert.equal(vinesOnValve(created.doc, "v7").planted + vinesOnValve(created.doc, "v8").planted, 96);
  for (let i = 0; i < created.doc.valveIds.length; i += 1) {
    const id = created.doc.valveIds[i];
    assert.ok(id === "v7" || id === "v8");
  }
  const overlap = created.doc.valveIds.filter((id, index) => id === "v8" && doc.valveIds[index] === "v7").length;
  assert.equal(overlap, 48);
  const still = created.doc.valveIds.filter((id) => id === "v7").length;
  const taken = created.doc.valveIds.filter((id) => id === "v8").length;
  assert.equal(still, 48);
  assert.equal(taken, 48);
});

test("plan water counts 96 vines across 2 valves, not 192", () => {
  const doc = liveField(8, 12);
  doc.valves = [valve("v7", "Valve 7"), valve("v8", "Valve 8")];
  const vines = doc.valves.reduce((sum, item) => sum + vinesOnValve(doc, item.id).planted, 0);
  assert.equal(vines, 96);
  assert.equal(vinesOnValve(doc, "v7").planted, 96);
  assert.equal(vinesOnValve(doc, "v8").planted, 0);
  const cells = [];
  for (let r = 5; r <= 8; r += 1) {
    for (let v = 1; v <= 12; v += 1) cells.push({ r, v, before: "" });
  }
  const created = applyOp(doc, {
    id: "new",
    fieldId: doc.id,
    type: "valve.create",
    baseVersion: doc.version,
    valve: valve("v9", "Rows 5-8"),
    cells,
  });
  assert.equal(created.ok, true);
  if (!created.ok) return;
  assert.equal(vinesOnValve(created.doc, "v7").planted, 48);
  assert.equal(vinesOnValve(created.doc, "v9").planted, 48);
  assert.equal(vinesOnValve(created.doc, "v8").planted, 0);
  const sum = ["v7", "v8", "v9"].reduce((n, id) => n + vinesOnValve(created.doc, id).planted, 0);
  assert.equal(sum, 96);
});

test("map wiring: cut paints boxed vines, clear drops the report overlay, post issue stays compact", () => {
  const canvas = readFileSync(new URL("../../components/field/map-canvas.tsx", import.meta.url), "utf8");
  const app = readFileSync(new URL("../../components/field/field-app.tsx", import.meta.url), "utf8");
  assert.match(canvas, /const slop = Math\.max\(36, size \* 1\.1\)/);
  assert.match(canvas, /gesture = \{ kind: "edge"/);
  assert.match(canvas, /onEdgeDrag\(next\)/);
  assert.match(canvas, /const chosen = started\.keys\.filter\(\(key\) => boxed\.has\(key\)\)/);
  assert.match(canvas, /onCut\?\.\(chosen\)/);
  assert.match(app, /onCut=\{\(keys\) => commitCut\(keys\)\}/);
  assert.match(app, /function assignValve|const assignValve = /);
  assert.match(app, /kind: "valve"/);
  assert.match(app, /const closeReport = \(\) => \{[\s\S]*setReportOpen\(false\)[\s\S]*hideReportMarks\(\)/);
  assert.match(app, /closeReport\(\)/);
  assert.match(app, /popover === "viewreports" \? \{ bottom: 72 \}/);
  const posts = [...app.matchAll(/<Sheet title="Post issue"[^>]*>/g)].map((hit) => hit[0]);
  assert.equal(posts.length, 2);
  for (const tag of posts) {
    assert.match(tag, /\bhug\b/);
    assert.match(tag, /\bleaveMap\b/);
  }
});
