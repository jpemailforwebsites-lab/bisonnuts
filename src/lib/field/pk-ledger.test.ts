import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { classifySoil } from "./soil-class.ts";
import {
  PK_REMOVAL_LB_PER_TON,
  WSU_REMOVAL_LB_PER_US_TON,
  pkAddKind,
  pkAmountFace,
  pkBeside,
  pkBuildElemental,
  pkCreditLb,
  pkLedgerNet,
  pkSeasonNeed,
  pkSoilReading,
  planFact,
} from "./season-plan.ts";

test("the ledger covers the gap once, then later seasons do not add build-up again", () => {
  const gap = pkBuildElemental("P", 4);
  const tons = 5;
  const removal = tons * PK_REMOVAL_LB_PER_TON.P;
  const first = pkSeasonNeed({
    nutrient: "P",
    ppm: 4,
    season: 2025,
    adds: [],
    priorYields: [],
    yieldTons: tons,
    resetOn: "2025-03-01",
  });
  assert.equal(first.checked, true);
  assert.equal(first.level, "Low");
  assert.ok(Math.abs(first.buildLb - gap) < 1e-9);
  assert.ok(Math.abs((first.lbPerAc ?? 0) - (gap + removal)) < 1e-6);

  const later = pkSeasonNeed({
    nutrient: "P",
    ppm: 4,
    season: 2026,
    resetOn: "2025-03-01",
    adds: [{ kind: "fertilizer", lbPerAc: gap + removal, season: 2025, date: "2025-04-01" }],
    priorYields: [{ season: 2025, yieldTons: tons }],
    yieldTons: tons,
  });
  assert.equal(later.buildLb, 0);
  assert.ok(Math.abs((later.lbPerAc ?? 0) - removal) < 1e-6);
  assert.ok((later.lbPerAc ?? 0) < (first.lbPerAc ?? 0));
});

test("the ledger adds fertilizer, fish, compost and manure at 80%, well-water K, and cover at 0", () => {
  assert.equal(pkCreditLb({ kind: "fertilizer", lbPerAc: 10, season: 2025 }), 10);
  assert.equal(pkCreditLb({ kind: "fish", lbPerAc: 4, season: 2025 }), 4);
  assert.equal(pkCreditLb({ kind: "compost", lbPerAc: 10, season: 2024 }), 8);
  assert.equal(pkCreditLb({ kind: "manure", lbPerAc: 5, season: 2026 }), 4);
  assert.equal(pkCreditLb({ kind: "well", lbPerAc: 1, season: 2026 }), 1);
  assert.equal(pkCreditLb({ kind: "cover", lbPerAc: 20, season: 2026 }), 0);
  assert.equal(pkAddKind("Fish hydrolysate"), "fish");
  assert.equal(pkAddKind("Cover crop"), "cover");
  const net = pkLedgerNet({
    nutrient: "K",
    season: 2027,
    resetOn: "2024-01-01",
    adds: [
      { kind: "compost", lbPerAc: 10, season: 2024, date: "2024-05-01" },
      { kind: "fish", lbPerAc: 2, season: 2025, date: "2025-06-01" },
      { kind: "fertilizer", lbPerAc: 4, season: 2025, date: "2025-04-01" },
      { kind: "manure", lbPerAc: 5, season: 2026, date: "2026-03-01" },
      { kind: "well", lbPerAc: 1, season: 2026, date: "2026-07-01" },
      { kind: "cover", lbPerAc: 20, season: 2026, date: "2026-08-01" },
    ],
    priorYields: [{ season: 2025, yieldTons: 2 }, { season: 2026, yieldTons: 1 }],
  });
  assert.equal(net.credit, 19);
  assert.ok(Math.abs(net.removed - PK_REMOVAL_LB_PER_TON.K * 3) < 1e-9);
  const again = pkCreditLb({ kind: "compost", lbPerAc: 10, season: 2026 });
  assert.equal(again, 8);
  assert.notEqual(again, 10);
});

test("P and K removal is 0.56 and 4.9 only", () => {
  assert.equal(PK_REMOVAL_LB_PER_TON.P, 0.56);
  assert.equal(PK_REMOVAL_LB_PER_TON.K, 4.9);
  assert.equal("P" in WSU_REMOVAL_LB_PER_US_TON, false);
  assert.equal("K" in WSU_REMOVAL_LB_PER_US_TON, false);
  const p = planFact({ nutrient: "P", crop: "wine", own: null, level: null, from: null, yieldTons: 6, yieldKnown: true, yieldLabel: "typed" });
  const k = planFact({ nutrient: "K", crop: "wine", own: null, level: null, from: null, yieldTons: 6, yieldKnown: true, yieldLabel: "typed" });
  assert.equal(p.removalPerTon, 0.56);
  assert.equal(k.removalPerTon, 4.9);
  assert.equal(p.lbPerAc, 6 * 0.56);
  assert.equal(k.lbPerAc, 6 * 4.9);
  assert.notEqual(p.removalPerTon, 0.6);
  assert.notEqual(k.removalPerTon, 6);
  const src = readFileSync(new URL("./season-plan.ts", import.meta.url), "utf8");
  const removal = src.slice(src.indexOf("function removalOf"), src.indexOf("function perTonText"));
  assert.match(removal, /PK_REMOVAL_LB_PER_TON\[nutrient\]/);
  assert.match(removal, /nutrient === "N" \|\| nutrient === "Mg"/);
});

test("a shown P or K amount is elemental lb with the oxide beside it", () => {
  const elemental = pkBuildElemental("P", 5.4);
  const face = pkAmountFace("P", elemental);
  assert.equal(face.startsWith("5.9"), true);
  assert.match(face, /P₂O₅/);
  assert.equal(face.includes("13.5"), true);
  assert.notEqual(elemental, 13.5);
  const k = pkAmountFace("K", 4.9);
  assert.equal(k.startsWith("4.9"), true);
  assert.match(k, /K₂O/);
  const line = pkBeside("K", 4.9, "4.9 lb/ac · crop removal");
  assert.match(line, /^4\.9 lb\/ac · .+ K₂O · crop removal$/);
  assert.equal(pkAmountFace("P", 0), "0");
});

test("a new Olsen test resets the P ledger, and Mehlich-3 does not class or reset it", () => {
  const rows = [
    { nutrient: "P" as const, ppm: 4, date: "2024-03-01", method: "Olsen" },
    { nutrient: "P" as const, ppm: 2, date: "2026-04-01", method: "Mehlich-3" },
  ];
  const reading = pkSoilReading(rows, "P");
  assert.equal(reading?.ppm, 4);
  assert.equal(reading?.date, "2024-03-01");
  assert.equal(reading?.method, "Olsen");
  assert.equal(pkSoilReading([{ nutrient: "P", ppm: 2, date: "2026-04-01", method: "Mehlich-3" }], "P"), null);
  assert.equal(classifySoil({ nutrient: "P", value: 2, unit: "ppm", method: "Mehlich-3" }).level, null);
  assert.equal(classifySoil({ nutrient: "K", value: 300, unit: "ppm", method: "Mehlich-3" }).level, null);

  const gap = pkBuildElemental("P", 4);
  const held = pkSeasonNeed({
    nutrient: "P",
    ppm: reading!.ppm,
    season: 2026,
    resetOn: reading!.date,
    adds: [{ kind: "fertilizer", lbPerAc: gap, season: 2025, date: "2025-05-01" }],
    priorYields: [],
    yieldTons: null,
  });
  assert.equal(held.buildLb, 0);

  const reset = pkSeasonNeed({
    nutrient: "P",
    ppm: 4,
    season: 2027,
    resetOn: "2026-06-01",
    adds: [{ kind: "fertilizer", lbPerAc: 100, season: 2025, date: "2025-05-01" }],
    priorYields: [],
    yieldTons: null,
  });
  assert.equal(reset.buildLb, gap);
});

test("a missing soil test does not start a P or K build-up", () => {
  const missing = pkSeasonNeed({
    nutrient: "K",
    ppm: null,
    season: 2026,
    adds: [{ kind: "fertilizer", lbPerAc: 50, season: 2025, date: "2025-04-01" }],
    priorYields: [{ season: 2025, yieldTons: 4 }],
    yieldTons: 4,
  });
  assert.equal(missing.checked, false);
  assert.equal(missing.buildLb, 0);
  assert.equal(missing.lbPerAc, null);
  assert.equal(missing.level, null);
  const src = readFileSync(new URL("./season-plan.ts", import.meta.url), "utf8");
  const body = src.slice(src.indexOf("export function pkSeasonNeed"), src.indexOf("export function pkAmountFace"));
  assert.doesNotMatch(body, /\?\? 0/);
  const credit = src.slice(src.indexOf("export function pkCreditLb"), src.indexOf("export function pkLedgerNet"));
  assert.doesNotMatch(credit, /\?\? 0/);
});
