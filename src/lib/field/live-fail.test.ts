import assert from "node:assert/strict";
import test from "node:test";

function applyShows(plan: { lbPerAc: number | null; unit: string; basis: string }): string {
  if (plan.basis === "No sourced rate") return "No sourced rate";
  if (plan.lbPerAc == null) return "—";
  const rounded = Math.round(plan.lbPerAc * 100) / 100;
  const clean = Number.isInteger(rounded) ? String(rounded) : rounded.toFixed(2).replace(/0+$/, "").replace(/\.$/, "");
  return `${clean} ${plan.unit}`;
}
function localDay(iso: string): string {
  const d = new Date(iso);
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

test("live fails", () => {
  assert.equal(applyShows({ lbPerAc: 2.5, unit: "lb/100 gal", basis: "" }), "2.5 lb/100 gal");
  assert.equal(applyShows({ lbPerAc: 0, unit: "lb/ac", basis: "No sourced rate" }), "No sourced rate");
  assert.match(localDay("2026-12-01T07:00:00"), /Dec/);
});
