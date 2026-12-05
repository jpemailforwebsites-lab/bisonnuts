import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { basisForProduct, emptyDraft, normalizeBottles, readBottle } from "./stock.ts";
import { tankPlan } from "./saf.ts";

function read(path: string): string {
  return readFileSync(new URL(path, import.meta.url), "utf8");
}

test("Stock log shows name only, not the raw ID", () => {
  const log = read("../../components/stock/MovementLog.tsx");
  assert.match(log, /productNames\[m\.productId\] \|\| "Product"/);
  assert.match(log, /m\.lotId && lotNumbers\[m\.lotId\] \? ` · \$\{lotNumbers\[m\.lotId\]\}`/);
  assert.doesNotMatch(log, /productNames\[m\.productId\] \|\| m\.productId/);
  assert.doesNotMatch(log, /lotNumbers\[m\.lotId\] \|\| m\.lotId/);
});

test("Set P and K buttons hide once the basis is set", () => {
  assert.equal(basisForProduct("elemental"), "elemental");
  assert.equal(basisForProduct("oxide"), "oxide");
  assert.equal(basisForProduct("unknown"), "unknown");
  assert.equal(basisForProduct(undefined), "unknown");
  const lots = read("../../components/stock/ProductLotsSheet.tsx");
  const apply = read("../../components/apply/ApplyComposer.tsx");
  assert.match(lots, /basisForProduct\(bottle\.pkBasis\) === "unknown"/);
  assert.match(lots, /\{needsBasis \? \(/);
  assert.match(lots, />Set P and K</);
  assert.match(apply, /basisForProduct\(bottle\.pkBasis\) === "unknown"/);
  assert.match(apply, /\{needsBasis \? <button type="button" className="ap-fix"/);
  assert.match(apply, />Set P and K basis</);
});

test("Stock header uses singular product", () => {
  const cabinets = read("../../components/stock/StockCabinets.tsx");
  assert.match(cabinets, /props\.items\.length === 1 \? "product" : "products"/);
  assert.doesNotMatch(cabinets, /\$\{props\.items\.length\} products ·/);
});

test("Plan uses one style for planned and applied on the same row", () => {
  const plan = read("../../components/field/plan-screen.tsx");
  assert.match(plan, /\{planned == null \? "—" : plannedText\}/);
  assert.match(plan, /\{planned == null \? "—" : appliedText\}/);
  assert.match(plan, /planned == null \? <span className="sp-num is-unset">—<\/span>/);
});

test("Stock list shows the same products as Apply", () => {
  const app = read("../../components/field/field-app.tsx");
  const apply = read("../../components/apply/ApplyComposer.tsx");
  const fn = app.slice(app.indexOf("function stockItemsFromBottles"), app.indexOf("function formatApplyBlock"));
  assert.match(fn, /return activeBottles\(bottles\)\.map\(\(bottle\) => \{/);
  assert.doesNotMatch(fn, /deletedAt/);
  assert.match(app, /stockItemsFromBottles\(book\.bottles\)/);
  assert.match(app, /<ApplyComposer[\s\S]{0,180}bottles=\{activeBottles\(book\.bottles\)\}/);
  const shown = apply.slice(apply.indexOf("const shown = props.bottles"), apply.indexOf("const shown = props.bottles") + 180);
  assert.match(shown, /bottle\.name\.toLowerCase\(\)\.includes/);
  assert.doesNotMatch(shown, /deletedAt/);
});

test("a bottle can carry chemistry tags, and an untagged product is not clear for a tank pair", () => {
  const draft = emptyDraft();
  draft.name = "Ca nitrate";
  draft.form = "dry";
  draft.unit = "lb";
  draft.size = "50";
  draft.onHand = "1";
  draft.chem = { ca: true, sulfate: false, phosphate: false, fe: false, ammonia: false };
  const read = readBottle(draft, "ca", "2026-01-01T00:00:00.000Z");
  assert.equal(read.ok, true);
  if (!read.ok) return;
  assert.deepEqual(read.bottle.chem, { ca: true });
  const kept = normalizeBottles([read.bottle]);
  assert.deepEqual(kept[0]?.chem, { ca: true });
  const bareDraft = emptyDraft();
  bareDraft.name = "Mystery";
  bareDraft.form = "dry";
  bareDraft.unit = "lb";
  bareDraft.size = "50";
  bareDraft.onHand = "1";
  const bare = readBottle(bareDraft, "u", "2026-01-01T00:00:00.000Z");
  assert.equal(bare.ok, true);
  if (!bare.ok) return;
  assert.equal(bare.bottle.chem, undefined);
  const named = tankPlan([
    { id: "a", name: "Ca nitrate", tags: { ca: true } },
    { id: "b", name: "K sulfate", tags: { sulfate: true } },
  ]);
  assert.equal(named.line, "Ca nitrate and K sulfate can't share a tank.");
  const mixed = tankPlan([
    { id: read.bottle.id, name: read.bottle.name, tags: read.bottle.chem ?? null },
    { id: bare.bottle.id, name: bare.bottle.name, tags: bare.bottle.chem ?? null },
  ]);
  assert.equal(mixed.split, true);
  assert.notEqual(mixed.line, "");
});
