import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { guardOlderFields, takeSyncedField } from "../sync/local.ts";
import type { FieldDoc } from "./types.ts";
import type { LocalState } from "../sync/local.ts";

function read(path: string): string {
  return readFileSync(new URL(path, import.meta.url), "utf8");
}

function field(id: string, version: number, name: string): FieldDoc {
  return { id, version, name } as FieldDoc;
}

function book(fields: FieldDoc[], rejected: LocalState["rejected"] = []): LocalState {
  return { fields, bases: [], ops: [], rejected, paused: false, settings: {} as LocalState["settings"], activeId: fields[0]?.id ?? "", settingsDirty: false, markUndo: [] };
}

test("Edges handles and Save show on every field", () => {
  const canvas = read("../../components/field/map-canvas.tsx");
  const app = read("../../components/field/field-app.tsx");
  assert.match(canvas, /if \(tool === "edges"\) drawHandles\(ctx, edgeHandles\)/);
  assert.match(app, /const showEdges = tool === "edges"/);
  assert.match(app, /\{showEdges \? <button type="button" aria-label="Save"/);
  assert.match(app, /\{showEdges \? \(/);
  assert.match(app, /onCut=\{\(keys\) => commitCut\(keys\)\}/);
});

test("box drag draws a dashed box with handles and does not snap the outline to rows", () => {
  const canvas = read("../../components/field/map-canvas.tsx");
  assert.match(canvas, /ctx\.setLineDash\(\[8, 4\]\)/);
  assert.match(canvas, /strokeLoop\(ctx, boxPts, "#C9A227", true\)/);
  assert.match(canvas, /drawHandles\(ctx, boxPts\)/);
  assert.match(canvas, /pixelBox\.current = \{ x0: anchor\.ox, y0: anchor\.oy, x1: x, y1: y \}/);
});

test("Group post issue stays a compact sheet so the map stays visible", () => {
  const app = read("../../components/field/field-app.tsx");
  const posts = [...app.matchAll(/<Sheet title="Post issue"[^>]*>/g)].map((hit) => hit[0]);
  assert.equal(posts.length, 2);
  for (const tag of posts) {
    assert.match(tag, /\bhug\b/);
    assert.match(tag, /\bleaveMap\b/);
  }
});

test("tapping outside the plus menu over the weather card only closes the menu", () => {
  const home = read("../../components/field/focus.tsx");
  const card = home.slice(home.indexOf('className="wx-hero"'), home.indexOf('className="wx-hero"') + 420);
  assert.match(card, /if \(plus\)/);
  assert.match(card, /closest\("\.menu"\)/);
  assert.match(card, /setPlus\(false\)/);
  assert.match(card, /return;\s*\}\s*props\.onWeather\(\)/);
  assert.match(home, /className="fx-plus-pop menu"/);
});

test("an old tab cannot sync an older field, and QA-R9-Dec03 stays", () => {
  const versions: number[] = [];
  takeSyncedField({ version: 4 }, { version: 3 }, (incoming) => versions.push(incoming.version));
  assert.equal(versions.length, 0);
  takeSyncedField({ version: 4 }, { version: 5 }, (incoming) => versions.push(incoming.version));
  assert.deepEqual(versions.slice(), [5]);
  const current = book([field("f", 4, "new")], [{ id: "QA-R9-Dec03", summary: "QA-R9-Dec03", reason: "keep", at: "2026-12-03" }]);
  const incoming = book([field("f", 2, "old")], []);
  const next = guardOlderFields(current, incoming);
  assert.equal(next.fields[0]?.name, "new");
  assert.equal(next.fields[0]?.version, 4);
  assert.ok(next.rejected.some((row) => row.id === "QA-R9-Dec03"));
});
