import assert from "node:assert/strict";
import test from "node:test";

function applyShows(plan: { lbPerAc: number | null; unit: string; basis: string }): string {
  if (plan.basis === "No sourced rate") return "No sourced rate";
  if (plan.lbPerAc == null) return "—";
  const rounded = Math.round(plan.lbPerAc * 100) / 100;
  const text = Number.isInteger(rounded) ? String(rounded) : rounded.toFixed(2).replace(/0+$/, "").replace(/\.$/, "");
  return `${text} ${plan.unit}`;
}

test("Apply prints the Plan fact unit", () => {
  assert.equal(applyShows({ lbPerAc: 2.5, unit: "lb/100 gal", basis: "" }), "2.5 lb/100 gal");
  assert.equal(applyShows({ lbPerAc: 4.5, unit: "lb/ac", basis: "" }), "4.5 lb/ac");
  assert.equal(applyShows({ lbPerAc: 0, unit: "lb/ac", basis: "No sourced rate" }), "No sourced rate");
});
