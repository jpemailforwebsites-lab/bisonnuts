import assert from "node:assert/strict";
import test from "node:test";
import { planFact } from "./season-plan.ts";

const YIELD = { yieldTons: 5, yieldKnown: true as const, yieldLabel: "5 t/ac" };

test("high soil K is 0 even when a yield is known", () => {
  const fact = planFact({
    nutrient: "K",
    crop: "wine",
    own: null,
    level: "Fine",
    from: "tissue",
    soilPpm: 241,
    ...YIELD,
  });
  assert.equal(fact.lbPerAc, 0);
  assert.equal(fact.source, "test");
  assert.match(fact.basis, /×0/);
  assert.doesNotMatch(fact.sentence, /fine reading/i);
});

test("a low petiole does not override high soil K", () => {
  const fact = planFact({
    nutrient: "K",
    crop: "wine",
    own: null,
    level: "Low",
    from: "tissue",
    soilPpm: 241,
    ...YIELD,
  });
  assert.equal(fact.lbPerAc, 0);
  assert.match(fact.basis, /×0/);
  assert.equal(fact.from, "soil");
});
