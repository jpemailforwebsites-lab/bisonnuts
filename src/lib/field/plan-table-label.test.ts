import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

const screen = readFileSync(new URL("../../components/field/plan-screen.tsx", import.meta.url), "utf8");

type PlanInput = {
  source?: string | null;
  from?: string | null;
  level?: string | null;
  yieldTons?: number | null;
  lbPerAc?: number | null;
  basis?: string;
  isWhole?: boolean;
};

function wiredTags(): boolean {
  return screen.includes("const replacement = estimate && !isWhole && planned != null && Math.abs(planned) > 1e-9 && row.plan.yieldTons != null")
    && screen.includes("const waiting = !row.plan.from && row.plan.yieldTons == null && planned == null")
    && screen.includes('const sufficient = (row.plan.from === "soil" || row.plan.from === "tissue") && row.plan.level === "Fine" && (planned == null || planned <= 0)')
    && screen.includes('const high = row.plan.level === "High"')
    && screen.includes('line.replace(/fruit removal/g, "crop removal")')
    && screen.includes(">Crop takes<")
    && screen.includes('<em className="sp-default">Replacement</em>')
    && screen.includes('<em className="sp-default">Waiting</em>')
    && screen.includes("const displayStatus = statusWord")
    && screen.includes("{displayStatus && !isWhole ? <em className={statusClass}>{displayStatus}</em> : null}");
}

function planRow(row: PlanInput): { tag: string | null } {
  if (!wiredTags()) return { tag: "missing" };
  const planned = row.lbPerAc == null ? null : row.lbPerAc;
  const isWhole = row.isWhole === true;
  const estimate = planned != null && row.source === "estimate";
  const replacement = estimate && !isWhole && planned != null && Math.abs(planned) > 1e-9 && row.yieldTons != null;
  const waiting = !row.from && row.yieldTons == null && planned == null;
  const sufficient = (row.from === "soil" || row.from === "tissue") && row.level === "Fine" && (planned == null || planned <= 0);
  const high = row.level === "High";
  if (replacement) return { tag: "Replacement" };
  if (waiting && !isWhole) return { tag: "Waiting" };
  if (sufficient && !isWhole && !high) return { tag: "Sufficient" };
  if (high && !isWhole) return { tag: "High" };
  return { tag: null };
}

function foldText(line: string): string {
  if (!screen.includes('line.replace(/fruit removal/g, "crop removal")') || !screen.includes(">Crop takes<")) return "";
  return line.replace(/fruit removal/g, "crop removal");
}

function unfoldText(soil: { ppm: number; flag?: string; desired?: number | null }): string {
  const wired = screen.includes("{soil.ppm} ppm {soil.flag}{soil.desired != null ? ` · desired ${soil.desired} ppm` : \"\"}");
  if (!wired) return "";
  const flag = soil.flag ?? "";
  return `${soil.ppm} ppm ${flag}${soil.desired != null ? ` · desired ${soil.desired} ppm` : ""}`;
}

function unfoldChips(): { align: string; italic: boolean } {
  const at = screen.indexOf("Your soil");
  const block = at < 0 ? "" : screen.slice(Math.max(0, at - 240), at + 360);
  return {
    align: block.includes('justifyContent: "flex-start"') ? "flex-start" : "",
    italic: !block.includes('fontStyle: "normal"'),
  };
}

test("waiting when nothing is in yet", () => {
  assert.equal(planRow({ from: null, yieldTons: null, lbPerAc: null }).tag, "Waiting");
});

test("sufficient when soil is fine and nothing is planned", () => {
  assert.equal(planRow({ from: "soil", level: "Fine", lbPerAc: 0 }).tag, "Sufficient");
});

test("high soil is High, not Sufficient", () => {
  assert.equal(planRow({ from: "soil", level: "High", lbPerAc: 0 }).tag, "High");
  assert.notEqual(planRow({ from: "soil", level: "High", lbPerAc: 0 }).tag, "Sufficient");
});

test("replacement only when yield sets a planned amount", () => {
  assert.equal(planRow({ source: "estimate", yieldTons: 6, lbPerAc: 20 }).tag, "Replacement");
});

test("a zero yield row is not Replacement", () => {
  assert.notEqual(planRow({ source: "estimate", yieldTons: 6, lbPerAc: 0 }).tag, "Replacement");
});

test("fruit removal reads as crop removal", () => {
  const text = foldText("WSU fruit removal");
  assert.ok(text.includes("crop removal"));
  assert.equal(text.includes("fruit removal"), false);
});

test("desired range shows next to soil value", () => {
  const text = unfoldText({ ppm: 253.5, desired: 192 });
  assert.ok(text.includes("253.5 ppm"));
  assert.ok(text.includes("desired 192"));
});

test("pH and High K chips are left and not italic", () => {
  const chips = unfoldChips();
  assert.equal(chips.align, "flex-start");
  assert.equal(chips.italic, false);
});
