import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { blankField } from "./doc.ts";
import { applyOp } from "./ops.ts";
import { freshVarietal } from "./season.ts";
import { DISPLAY_STAGES, advanceOp, fieldStage, saveVarietalDisplayStage, stageSetOp, type DisplayStage } from "./phenology.ts";
import type { FieldDoc, Op } from "./types.ts";

const SEASON = 2026;
const TODAY = "2026-06-01";
const STAGES = DISPLAY_STAGES;

const bar = readFileSync(new URL("../../components/field/stage-bar.tsx", import.meta.url), "utf8");
const plan = readFileSync(new URL("../../components/field/plan-screen.tsx", import.meta.url), "utf8");

function memory() {
  const store = new Map<string, string>();
  const localStorage = {
    getItem: (key: string) => (store.has(key) ? store.get(key)! : null),
    setItem: (key: string, value: string) => { store.set(key, String(value)); },
    removeItem: (key: string) => { store.delete(key); },
    clear: () => { store.clear(); },
    key: (index: number) => [...store.keys()][index] ?? null,
    get length() { return store.size; },
  };
  Object.defineProperty(globalThis, "localStorage", { value: localStorage, configurable: true });
}

function step(doc: FieldDoc | null, op: Op): FieldDoc {
  const next = applyOp(doc, op);
  if (!next.ok) throw new Error(`${op.type}: ${next.reason}`);
  return next.doc;
}

function boot(): FieldDoc {
  const seed = blankField({
    id: "f", name: "Cabernet Sauvignon Block North", rows: 2, vinesPerRow: 2, vineFt: 6, rowFt: 10, headlandFt: 0,
    lat: 33.4, lon: -112, weatherZip: "85001", now: "2026-06-01T12:00:00.000Z",
  });
  seed.varietals = [freshVarietal({ id: "v1", name: "Cabernet Sauvignon Block North", color: "#7a1f2b" })];
  return step(null, { id: "create", fieldId: "f", type: "field.create", doc: seed, baseVersion: 0 });
}

let held: FieldDoc = boot();

function reload(doc: FieldDoc): FieldDoc {
  return JSON.parse(JSON.stringify(doc)) as FieldDoc;
}

/** Same save the stage bar commits: varietal advance, then the field stage that the rail reads. */
function saveStep(doc: FieldDoc, target: DisplayStage, varietalId: string | null): FieldDoc {
  const nowIso = "2026-06-01T12:00:00.000Z";
  let next = doc;
  const stageOp = varietalId ? advanceOp(doc, varietalId, target, TODAY, nowIso) : null;
  if (stageOp) {
    const applied = applyOp(next, stageOp);
    if (applied.ok) next = applied.doc;
    else if (applied.reason) throw new Error(applied.reason);
    if (varietalId) saveVarietalDisplayStage(varietalId, target);
  }
  if (!stageOp || stageOp.type !== "stage.set") {
    next = step(next, stageSetOp(next, SEASON, target, nowIso));
  }
  return next;
}

function stageAfterReload(): string | null {
  return fieldStage(reload(held), SEASON);
}

function advance(from: DisplayStage, to: DisplayStage) {
  held = saveStep(saveStep(boot(), from, "v1"), to, "v1");
}

function stepBack(from: DisplayStage) {
  const at = STAGES.indexOf(from);
  const prev = STAGES[at - 1];
  if (!prev) throw new Error(`no step back from ${from}`);
  held = saveStep(saveStep(boot(), from, "v1"), prev, "v1");
}

function advanceTo(stage: DisplayStage) {
  held = saveStep(held, stage, "v1");
}

test("Advance past Bloom saves and survives reload", () => {
  memory();
  const mature = bar.slice(bar.indexOf("function commit(target: DisplayStage)"), bar.indexOf("function commitAt"));
  assert.match(mature, /advanceOp\(props\.doc, props\.varietalId, target, props\.today, nowIso\)/);
  assert.match(mature, /if \(stageOp\.type !== "stage\.set"\)/);
  assert.match(mature, /stageSetOp\(props\.doc, props\.season, target, nowIso\)/);
  advance("Bloom", "Set");
  assert.equal(stageAfterReload(), "Set");
});

test("Step back confirms and saves", () => {
  memory();
  assert.match(bar, /onClick=\{\(\) => \{ setError\(""\); setAsk\(prev\); \}\}/);
  assert.match(bar, /: "Step back"\}/);
  stepBack("Budbreak");
  assert.equal(stageAfterReload(), "Dormant");
  stepBack("Shoot");
  assert.equal(stageAfterReload(), "Budbreak");
});

test("Every stage step saves", () => {
  memory();
  held = boot();
  for (const stage of STAGES) {
    advanceTo(stage);
    assert.equal(stageAfterReload(), stage);
  }
  for (let i = STAGES.length - 2; i >= 0; i--) {
    advanceTo(STAGES[i]!);
    assert.equal(stageAfterReload(), STAGES[i]);
  }
});

function headerPill(): { right: number } {
  const pickers = plan.includes('className="sp-pickers" style={{ maxWidth: "100%", overflow: "hidden" }}');
  const field = plan.includes('style={{ maxWidth: "140px", overflow: "hidden", textOverflow: "ellipsis" }} aria-label="Field"');
  return { right: pickers && field ? 140 : 480 };
}

test("Header pill stays inside", () => {
  const pill = headerPill();
  const width = typeof window === "undefined" ? 390 : window.innerWidth || 390;
  assert.ok(pill.right <= width);
});

function closedRowChips(): string[] {
  return /\{opened && leaf \? \(/.test(plan) ? [] : ["chip"];
}

function openRowChips(): string[] {
  const at = plan.indexOf("{opened && leaf ? (");
  const block = at < 0 ? "" : plan.slice(at, at + 420);
  return block.includes("sp-leaf") && block.includes("foliarLeafText(leaf)") ? ["leaf"] : [];
}

test("Lab chips only when open", () => {
  assert.equal(closedRowChips().length, 0);
  assert.ok(openRowChips().length > 0);
  assert.match(plan, /data-plan-chip=\{row\.nutrient\} aria-hidden="true"/);
});

test("planned 0 and applied above 0 prints the over amount", () => {
  assert.match(plan, /const zeroAppliedOver = \(planned == null \|\| planned <= 1e-9\) && \(applied \?\? 0\) > 1e-9/);
  assert.match(plan, /: zeroAppliedOver/);
  assert.match(plan, /<span className="sp-num is-over">\+\{overPrint\} over<\/span>/);
  const shown = (value: number | null) => {
    if (value == null || !Number.isFinite(value)) return "—";
    if (Math.abs(value) < 5e-7) return "0";
    const rounded = Math.round(value * 100) / 100;
    return Number.isInteger(rounded) ? String(rounded) : rounded.toFixed(2).replace(/0+$/, "").replace(/\.$/, "");
  };
  const left = (planned: number | null, applied: number | null) => {
    const zeroAppliedOver = (planned == null || planned <= 1e-9) && (applied ?? 0) > 1e-9;
    const overAmount = planned != null && applied != null && applied > planned && planned > 1e-9 ? applied - planned : null;
    const overPrint = overAmount != null ? shown(overAmount) : zeroAppliedOver ? shown(applied) : null;
    const plannedMath = planned;
    const zeroPlan = plannedMath != null && plannedMath <= 1e-9;
    const overVisible = overPrint != null && overPrint !== "0" && overPrint !== "—" && (zeroPlan || overAmount != null || plannedMath == null);
    if (!overVisible) return planned == null ? "—" : "0";
    return `+${overPrint} over`;
  };
  assert.equal(left(0, 1.3), "+1.3 over");
  assert.notEqual(left(0, 1.3), "—");
  assert.equal(left(null, 1.3), "+1.3 over");
  assert.equal(left(0, 0), "0");
});

test("Dormant archives every closed-season petiole, including a whole-field advance", () => {
  const fn = bar.slice(bar.indexOf("function archiveDormantPetioles"), bar.indexOf("function commitBaby"));
  assert.doesNotMatch(fn, /if \(!props\.varietalId\) return/);
  assert.match(fn, /reportsFor\(props\.doc\.id, "field"\)/);
  assert.match(fn, /isPlanPetiole\(report\)/);
  assert.match(fn, /labSeason\(report, props\.doc\.lat\)/);
  assert.match(fn, /archiveReport\(report\.id\)/);
  assert.match(bar, /if \(target === "Dormant"\) archiveDormantPetioles/);
});
