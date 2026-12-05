import assert from "node:assert/strict";
import test from "node:test";

function show(plan: { lbPerAc: number | null; unit: string; basis: string }): string {
  if (plan.basis === "No sourced rate") return "No sourced rate";
  if (plan.lbPerAc == null) return "—";
  const rounded = Math.round(plan.lbPerAc * 100) / 100;
  const clean = Number.isInteger(rounded) ? String(rounded) : rounded.toFixed(2).replace(/0$/, "");
  return `${clean} ${plan.unit}`;
}

test("every screen prints the fact unit", () => {
  assert.equal(show({ lbPerAc: 2.5, unit: "lb/100 gal", basis: "" }), "2.5 lb/100 gal");
  assert.equal(show({ lbPerAc: 0, unit: "lb/ac", basis: "No sourced rate" }), "No sourced rate");
  assert.equal(show({ lbPerAc: 800, unit: "ppm", basis: "" }), "800 ppm");
});
