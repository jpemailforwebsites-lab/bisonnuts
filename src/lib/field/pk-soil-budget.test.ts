import assert from "node:assert/strict";
import test from "node:test";
import { pkBuildElemental, planFact, PK_REMOVAL_LB_PER_TON } from "./season-plan.ts";

const YIELD = { yieldLabel: "5 t/ac", yieldKnown: true as const };

test("5 t/ac with K 320 gives K 0 (high soil ×0)", () => {
  const fact = planFact({ nutrient: "K", crop: "wine", own: null, level: "High", from: "soil", yieldTons: 5, soilPpm: 320, ...YIELD });
  assert.equal(fact.lbPerAc, 0);
  assert.match(fact.basis, /×0/);
});

test("optimum soil gives removal × yield", () => {
  const p = planFact({ nutrient: "P", crop: "wine", own: null, level: "Fine", from: "soil", yieldTons: 5, soilPpm: 7, ...YIELD });
  assert.ok(p.lbPerAc != null && Math.abs(p.lbPerAc - 5 * PK_REMOVAL_LB_PER_TON.P) < 1e-9);
  assert.match(p.basis, /optimum/);
  const k = planFact({ nutrient: "K", crop: "wine", own: null, level: "Fine", from: "soil", yieldTons: 5, soilPpm: 150, ...YIELD });
  assert.ok(k.lbPerAc != null && Math.abs(k.lbPerAc - 5 * PK_REMOVAL_LB_PER_TON.K) < 1e-9);
  assert.match(k.basis, /optimum/);
});

test("low soil adds build-up to the removal", () => {
  const p = planFact({ nutrient: "P", crop: "wine", own: null, level: "Low", from: "soil", yieldTons: 5, soilPpm: 4, ...YIELD });
  const pBuild = pkBuildElemental("P", 4);
  assert.ok(p.lbPerAc != null && Math.abs(p.lbPerAc - (5 * PK_REMOVAL_LB_PER_TON.P + pBuild)) < 1e-9);
  const k = planFact({ nutrient: "K", crop: "wine", own: null, level: "Low", from: "soil", yieldTons: 5, soilPpm: 80, ...YIELD });
  const kBuild = pkBuildElemental("K", 80);
  assert.ok(k.lbPerAc != null && Math.abs(k.lbPerAc - (5 * PK_REMOVAL_LB_PER_TON.K + kBuild)) < 1e-9);
});

test("a Low K petiole does not override high soil K", () => {
  const p = planFact({ nutrient: "P", crop: "wine", own: null, level: "Low", from: "tissue", yieldTons: 5, soilPpm: 7, ...YIELD });
  assert.equal(p.lbPerAc, 15);
  const k = planFact({ nutrient: "K", crop: "wine", own: null, level: "Low", from: "tissue", yieldTons: 5, soilPpm: 320, ...YIELD });
  assert.equal(k.lbPerAc, 0);
  assert.match(k.basis, /×0/);
  assert.equal(k.from, "soil");
});
