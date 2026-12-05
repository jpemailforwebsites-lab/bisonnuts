import assert from "node:assert/strict";
import test from "node:test";
import { acidTarget, bestAvoid, blockWaterChem, bloomPetioleKLevel, boronRowLine, carriedSodium, chlorideCall, chloridePickLine, dripCaution, dripHold, fePlanCopy, fePlanState, feRiskNote, flagChipText, flags, foldLine, hardWaterBlock, highBoronDetail, isCaution, isSoilUpload, jarNeedLine, kHoldLine, kMgFlagLine, newestSulfateSPpm, phColumn, phGroup, pickFromReports, planWaterSources, productPick, readMerged, readSaf, rootstockChlorideLimit, saltNotes, saltyDetail, sIsLow, staleFactorNote, sulfurNeed, tankPlan, unknownPhChoice, type FlagSet } from "./saf.ts";
import { saltyProductBlocked, saltyWarning } from "./soil-class.ts";
import { PK_SOIL_CLASS, planFact } from "./season-plan.ts";
import { blankField } from "./doc.ts";
import { applyOp } from "./ops.ts";
import type { WaterTest } from "./types.ts";

function clear(over: Partial<FlagSet> = {}): FlagSet {
  return { Salty: "No", Sodic: "No", "Hard water": "No", "High B": "No", "High K": "No", ...over };
}

function unknown(): FlagSet {
  return { Salty: "Unknown", Sodic: "Unknown", "Hard water": "Unknown", "High B": "Unknown", "High K": "Unknown" };
}

test("pH groups", () => {
  assert.equal(phGroup(null), "Neutral");
  assert.equal(phGroup(6.4), "Acid");
  assert.equal(phGroup(6.5), "Neutral");
  assert.equal(phGroup(7.5), "Neutral");
  assert.equal(phGroup(7.6), "Alkaline");
});

test("Salty uses the real cutoff and Logan EC 0.15 is not Salty", () => {
  assert.notEqual(flags({ ece: 0.15 }, null).Salty, "Yes");
  assert.notEqual(flags({ ece: 1.5 }, null).Salty, "Yes");
  assert.notEqual(flags({ cl: 5 }, null).Salty, "Yes");
  assert.equal(flags({ ece: 1.51 }, null).Salty, "Yes");
  assert.equal(flags({ cl: 5.1 }, null).Salty, "Yes");
  assert.equal(flags({ ece: 0.15, cl: 5 }, null).Salty, "No");
  assert.equal(flags({ ece: 1.5, cl: 5 }, null).Salty, "No");
});

test("flags override the pH group", () => {
  assert.equal(bestAvoid("P", "Alkaline", clear()).best, "MAP/DAP pre-plant. Phosphoric acid in drip.");
  assert.equal(bestAvoid("P", "Alkaline", clear()).avoid, "Rock phosphate");
  assert.equal(bestAvoid("P", "Alkaline", clear({ "Hard water": "Yes" })).avoid, "APP. Never mix P with Ca.");
  assert.equal(bestAvoid("K", "Alkaline", clear({ "High K": "Yes" })).best, "High K: add no K.");
  assert.match(bestAvoid("K", "Alkaline", clear({ "High K": "Yes" })).avoid, /compost/i);
  assert.equal(bestAvoid("K", "Alkaline", clear({ Salty: "Yes" })).avoid, "KCl");
  assert.equal(flags({ k: 288.5 }, null)["High K"], "Yes");
  assert.equal(flags({ b: 0.9 }, null)["High B"], "No");
  assert.equal(flags({ b: 1 }, null)["High B"], "Yes");
});

test("Logan K 288.5 ppm is HIGH and not Salty at EC 0.15", () => {
  const read = readSaf([
    { nutrient: "pH", value: "7.6", unit: "" },
    { nutrient: "ECe", value: "0.15", unit: "dS/m" },
    { nutrient: "K", value: "577", unit: "lbs/acre", method: "Logan Labs", rangeText: "desired 384" },
  ], "Logan Labs", "K");
  assert.equal(read.pH, 7.6);
  assert.equal(read.reading?.ppm, "288.5");
  assert.equal(read.reading?.flag, "HIGH");
  assert.equal(read.probe.k, 288.5);
  assert.notEqual(flags(read.probe, null).Salty, "Yes");
  assert.equal(flags(read.probe, null)["High K"], "Yes");
  assert.equal(foldLine("K", 0, "lb/ac", "Soil says high · ×0", clear({ "High K": "Yes" })), "0 lb/ac · High K flag");
  assert.equal(foldLine("P", 24.8, "lb/ac", "Soil says optimum · removal × yield", clear()), "24.8 lb/ac · crop removal");
  assert.equal(foldLine("P", 10, "lb/ac", "Soil says · lab method not matched", clear()).includes("not matched"), false);
});

test("missing inputs are Unknown, not clear", () => {
  const empty = flags({}, null);
  assert.equal(empty.Salty, "Unknown");
  assert.equal(empty.Sodic, "Unknown");
  assert.equal(empty["Hard water"], "Unknown");
  assert.equal(empty["High B"], "Unknown");
  assert.equal(empty["High K"], "Unknown");
  assert.notEqual(flags({ cl: 1 }, null).Salty, "No");
  assert.notEqual(flags({ ece: 0.15 }, null).Salty, "No");
  assert.notEqual(flags({ sar: 1 }, null).Sodic, "No");
  assert.notEqual(flags({}, { hco3: 1 })["Hard water"], "No");
  assert.equal(flags({}, { hco3: 1, pH: 7 })["Hard water"], "No");
  assert.equal(flags({}, { hco3: 2, pH: 7.6 })["Hard water"], "Yes");
  assert.equal(isCaution("Unknown"), true);
  assert.equal(isCaution("Yes"), false);
});

test("Unknown is a caution and does not make an Avoid", () => {
  const open = unknown();
  assert.equal(isCaution(open["Hard water"]), true);
  assert.equal(bestAvoid("P", "Alkaline", open).avoid, bestAvoid("P", "Alkaline", clear()).avoid);
  assert.equal(bestAvoid("P", "Alkaline", open).best, bestAvoid("P", "Alkaline", clear()).best);
  assert.notEqual(bestAvoid("P", "Alkaline", clear({ "Hard water": "Yes" })).avoid, bestAvoid("P", "Alkaline", open).avoid);
  assert.equal(bestAvoid("K", "Alkaline", open).best, "Potassium sulfate or KTS.");
  assert.notEqual(bestAvoid("K", "Alkaline", open).best, "Add no K · soil K is already high");
  assert.equal(foldLine("K", 0, "lb/ac", "Soil says high · ×0", open).includes("High K flag"), false);
  assert.equal(flagChipText("Hard water", "Unknown", null), "Hard water: unchecked (no water test).");
});

test("a newer partial soil report keeps pH and K from the older full report", () => {
  const read = readMerged([
    {
      kind: "soil",
      date: "2025-08-01",
      lab: "New Lab",
      method: "Logan Labs",
      results: [{ nutrient: "ECe", value: "0.4", unit: "dS/m" }],
    },
    {
      kind: "soil",
      date: "2023-05-01",
      lab: "Logan Labs",
      method: "Logan Labs",
      results: [
        { nutrient: "pH", value: "7.8", unit: "" },
        { nutrient: "K", value: "577", unit: "lbs/acre", method: "Logan Labs", rangeText: "desired 384" },
        { nutrient: "ECe", value: "0.15", unit: "dS/m" },
      ],
    },
    {
      kind: "soil",
      date: "2026-01-01",
      lab: "Archived Lab",
      archived: true,
      results: [{ nutrient: "pH", value: "5.1", unit: "" }],
    },
  ], "K");
  assert.equal(read.factors.pH?.value, 7.8);
  assert.equal(read.factors.pH?.lab, "Logan Labs");
  assert.equal(read.factors.pH?.date, "2023-05-01");
  assert.equal(read.factors.pH?.latest, false);
  assert.equal(staleFactorNote("pH", false), "pH not on latest test.");
  assert.equal(read.factors.K?.value, 288.5);
  assert.equal(read.factors.K?.latest, false);
  assert.equal(staleFactorNote("K", false), "K not on latest test.");
  assert.equal(read.factors.EC?.value, 0.4);
  assert.equal(read.factors.EC?.latest, true);
  assert.equal(read.probe.k, 288.5);
  assert.equal(read.probe.ece, 0.4);
  assert.equal(read.pH, 7.8);
});

test("water older than 5 years does not clear Hard water, and the worse source wins", () => {
  const today = "2026-12-04";
  const expired = hardWaterBlock({
    today,
    sources: ["Well 1"],
    tests: [{ sourceName: "Well 1", date: "2020-01-01", ph: 7, bicarbonateMeq: 1 }],
  });
  assert.equal(expired.status, "Unknown");
  assert.equal(flagChipText("Hard water", expired.status, null), "Hard water: unchecked (no water test).");
  const fresh = hardWaterBlock({
    today,
    sources: ["Well 1"],
    tests: [{ sourceName: "Well 1", date: "2024-03-12", ph: 7.2, bicarbonateMeq: 1 }],
  });
  assert.equal(fresh.status, "No");
  assert.equal(flagChipText("Hard water", fresh.status, { name: fresh.sourceName, date: fresh.date }), "Hard water: Well 1, 2024-03-12");
  const worse = hardWaterBlock({
    today,
    sources: ["Well 1", "Canal"],
    tests: [
      { sourceName: "Well 1", date: "2024-03-12", ph: 7.2, bicarbonateMeq: 1 },
      { sourceName: "Canal", date: "2024-06-01", ph: 8.2, bicarbonateMeq: 3 },
    ],
  });
  assert.equal(worse.status, "Yes");
  assert.equal(worse.sourceName, "Canal");
  assert.equal(flagChipText("Hard water", worse.status, { name: worse.sourceName, date: worse.date }), "Hard water: Canal, 2024-06-01");
  const none = hardWaterBlock({
    today,
    sources: [],
    tests: [{ sourceName: "Well 1", date: "2024-03-12", ph: 7.2, bicarbonateMeq: 1 }],
  });
  assert.equal(none.status, "Unknown");
  const unmatched = hardWaterBlock({
    today,
    sources: ["Pond"],
    tests: [{ sourceName: "Well 1", date: "2024-03-12", ph: 7.2, bicarbonateMeq: 1 }],
  });
  assert.equal(unmatched.status, "Unknown");
  const unknownBeatsNo = hardWaterBlock({
    today,
    sources: ["Well 1", "Pond"],
    tests: [{ sourceName: "Well 1", date: "2024-03-12", ph: 7.2, bicarbonateMeq: 1 }],
  });
  assert.equal(unknownBeatsNo.status, "Unknown");
  const higher = hardWaterBlock({
    today,
    sources: ["Well 1", "Well 2"],
    tests: [
      { sourceName: "Well 1", date: "2024-01-01", ph: 7.2, bicarbonateMeq: 1.2 },
      { sourceName: "Well 2", date: "2024-02-01", ph: 7.1, bicarbonateMeq: 1.8 },
    ],
  });
  assert.equal(higher.status, "No");
  assert.equal(higher.sourceName, "Well 2");
  assert.equal(higher.hco3, 1.8);
});

test("Salty is soil ECe or Cl, or water EC or chloride, and a dilution extract does not score", () => {
  assert.notEqual(flags({ ece: 1.5 }, null).Salty, "Yes");
  assert.equal(flags({ ece: 1.51 }, null).Salty, "Yes");
  assert.notEqual(flags({ cl: 5 }, null).Salty, "Yes");
  assert.equal(flags({ cl: 5.1 }, null).Salty, "Yes");
  assert.notEqual(flags({ cl: 5, clUnit: "meq/L" }, null).Salty, "Yes");
  assert.equal(flags({ cl: 5.1, clUnit: "meq/L" }, null).Salty, "Yes");
  assert.notEqual(flags({ cl: 140, clUnit: "ppm" }, null).Salty, "Yes");
  assert.equal(flags({ cl: 200, clUnit: "ppm" }, null).Salty, "Yes");
  assert.notEqual(flags({}, { ecDsM: 1 }).Salty, "Yes");
  assert.equal(flags({}, { ecDsM: 1.01 }).Salty, "Yes");
  assert.notEqual(flags({}, { chloridePpm: 140 }).Salty, "Yes");
  assert.equal(flags({}, { chloridePpm: 141 }).Salty, "Yes");
  assert.notEqual(flags({}, { chloridePpm: 4, chlorideUnit: "meq/L" }).Salty, "Yes");
  assert.equal(flags({}, { chloridePpm: 4.1, chlorideUnit: "meq/L" }).Salty, "Yes");
  assert.notEqual(flags({}, { chloridePpm: 6 }).Salty, "Yes");
  assert.equal(flags({ ece: 0.15, cl: 5 }, { ecDsM: 1.4 }).Salty, "Yes");
  assert.equal(flags({ ece: 1.8 }, { ecDsM: 0.4, chloridePpm: 10 }).Salty, "Yes");
  assert.equal(flags({ ece: 0.15 }, { ecDsM: 0.4, chloridePpm: 10 }).Salty, "Unknown");
  assert.equal(flags({ ece: 3, ecExtract: "1:1" }, null).Salty, "Unknown");
  assert.notEqual(flags({ ece: 3, ecExtract: "1:1" }, null).Salty, "Yes");
  assert.equal(flags({ ece: 1.6, ecExtract: "paste" }, null).Salty, "Yes");
  assert.equal(saltyDetail({ ece: 1.8 }, null), "soil ECe 1.8");
  assert.equal(saltNotes([{ nutrient: "ECe", value: "1.8", unit: "dS/m" }], null)[0], saltyWarning("soil ECe 1.8"));
});

test("Salty sends K to sulfate and blocks chloride products", () => {
  const salty = clear({ Salty: "Yes" });
  assert.equal(bestAvoid("K", "Neutral", salty).best, "K2SO4 or KTS");
  assert.equal(bestAvoid("K", "Alkaline", salty).best, "K2SO4 or KTS");
  assert.equal(bestAvoid("K", "Neutral", salty).avoid, "KCl");
  assert.equal(bestAvoid("K", "Neutral", salty).best.includes("KCl"), false);
  assert.match(bestAvoid("Ca", "Acid", salty).avoid, /calcium chloride/i);
  assert.equal(saltyProductBlocked("KCl 0-0-60"), true);
  assert.equal(saltyProductBlocked("Calcium chloride"), true);
  assert.equal(saltyProductBlocked("Compost", 4), true);
  assert.equal(saltyProductBlocked("Steer manure", 4.2), true);
  assert.equal(saltyProductBlocked("Compost", 3.9), false);
  assert.equal(saltyProductBlocked("Kelp extract", 6), false);
});

test("High B from soil or water blocks every boron product, even when the petiole is Low", () => {
  assert.equal(flags({ b: 1 }, null)["High B"], "Yes");
  assert.equal(flags({}, { boronPpm: 1 })["High B"], "Yes");
  assert.equal(flags({}, { boronPpm: 0.4 })["High B"], "Unknown");
  assert.equal(flags({ b: 0.2 }, { boronPpm: 1.2 })["High B"], "Yes");
  assert.equal(flags({ b: 0.9 }, { boronPpm: 0.4 })["High B"], "No");
  const blocked = bestAvoid("B", "Neutral", clear({ "High B": "Yes" }));
  assert.equal(blocked.best, "");
  assert.equal(blocked.best.toLowerCase().includes("solubor"), false);
  assert.equal(blocked.avoid.toLowerCase().includes("solubor"), true);
  assert.equal(blocked.avoid.toLowerCase().includes("boric acid"), true);
  assert.equal(highBoronDetail(null, { boronPpm: 1.2, bSource: "well" }), "well 1.2 ppm");
  assert.equal(boronRowLine("Yes", "well 1.2 ppm", true), "High B (well 1.2 ppm): no boron.");
  assert.equal(boronRowLine("No", "well 1.2 ppm", true), "");
});

test("Sodic from soil or water SAR sets Ca to gypsum with no rate", () => {
  assert.notEqual(flags({ sar: 13, esp: 15 }, null).Sodic, "Yes");
  assert.equal(flags({ sar: 13, esp: 15 }, null).Sodic, "No");
  assert.equal(flags({ sar: 13.1 }, null).Sodic, "Yes");
  assert.equal(flags({ esp: 15.1 }, null).Sodic, "Yes");
  assert.equal(flags({ sar: 1, esp: 1 }, { sar: 14 }).Sodic, "Yes");
  assert.notEqual(flags({}, { sar: 2 }).Sodic, "No");
  assert.equal(flags({}, { sar: 13.1 }).Sodic, "Yes");
  const line = bestAvoid("Ca", "Alkaline", clear({ Sodic: "Yes" })).best;
  assert.equal(line, "Gypsum for soil structure, not for Ca or pH.");
  assert.equal(/\d/.test(line), false);
  assert.equal(bestAvoid("Ca", "Neutral", clear({ Sodic: "Yes", Salty: "Yes" })).best, line);
  assert.match(bestAvoid("Ca", "Neutral", clear({ Sodic: "Yes", Salty: "Yes" })).avoid, /calcium chloride/i);
});

test("water EC, Cl, SAR, and B move the flags, and Na has no cutoff", () => {
  assert.equal(flags({}, { ecDsM: 1.4 }).Salty, "Yes");
  assert.equal(flags({}, { chloridePpm: 180 }).Salty, "Yes");
  assert.equal(flags({}, { chloridePpm: 5, chlorideUnit: "meq/L" }).Salty, "Yes");
  assert.notEqual(flags({}, { chloridePpm: 5, chlorideUnit: "ppm" }).Salty, "Yes");
  assert.equal(flags({}, { sar: 14 }).Sodic, "Yes");
  assert.equal(flags({}, { boronPpm: 1.2 })["High B"], "Yes");
  const base = flags({}, { hco3: 1, pH: 7, ecDsM: 0.4, chloridePpm: 20, sar: 1, boronPpm: 0.2 });
  const withNa = flags({}, { hco3: 1, pH: 7, ecDsM: 0.4, chloridePpm: 20, sar: 1, boronPpm: 0.2, sodiumPpm: 900, sodiumUnit: "ppm" });
  assert.deepEqual(withNa, base);
  assert.deepEqual(carriedSodium({ sodiumPpm: 80, sodiumUnit: "meq/L" }), { value: 80, unit: "meq/L" });
  assert.equal(flags({ k: 240 }, null)["High K"], "No");
  assert.equal(flags({ k: 240.1 }, null)["High K"], "Yes");
  assert.equal(flags({}, { hco3: 1, pH: 7, sodiumPpm: 900 })["Hard water"], "No");
});

test("hard water is HCO3 at 2 with pH above 7.5, or Ca, Mg, or SO4 above 2.5 meq/L after ppm conversion", () => {
  assert.notEqual(flags({}, { hco3: 2, pH: 7.5 })["Hard water"], "Yes");
  assert.equal(flags({}, { hco3: 2, pH: 7.51 })["Hard water"], "Yes");
  assert.equal(flags({}, { hco3: 2, pH: 7.6 })["Hard water"], "Yes");
  assert.notEqual(flags({}, { ca: 2.5 })["Hard water"], "Yes");
  assert.equal(flags({}, { ca: 2.51 })["Hard water"], "Yes");
  assert.equal(flags({}, { mg: 2.51 })["Hard water"], "Yes");
  assert.equal(flags({}, { so4: 2.51 })["Hard water"], "Yes");
  assert.equal(flags({}, { ca: 3 })["Hard water"], "Yes");
  assert.notEqual(flags({}, { ca: 3, caUnit: "ppm" })["Hard water"], "Yes");
  assert.notEqual(flags({}, { ca: 50, caUnit: "ppm" })["Hard water"], "Yes");
  assert.equal(flags({}, { ca: 50.1, caUnit: "ppm" })["Hard water"], "Yes");
  assert.notEqual(flags({}, { mg: 30.375, mgUnit: "ppm" })["Hard water"], "Yes");
  assert.equal(flags({}, { mg: 30.4, mgUnit: "ppm" })["Hard water"], "Yes");
  assert.notEqual(flags({}, { so4: 120, so4Unit: "ppm" })["Hard water"], "Yes");
  assert.equal(flags({}, { so4: 121, so4Unit: "ppm" })["Hard water"], "Yes");
  assert.equal(flags({}, { hco3: 1, pH: 7, ca: 50, caUnit: "ppm" })["Hard water"], "No");
  assert.equal(flags({}, { hco3: 1, pH: 7 })["Hard water"], "No");
});

test("on drip, hard water blocks Ca nitrate, ammonia, and APP unless acidified, and holds sulfates without a jar test", () => {
  const line = "Hard water: Ca nitrate not in the drip unless acidified.";
  assert.equal(dripCaution(clear({ "Hard water": "Yes" })), line);
  assert.equal(dripCaution(clear()), "");
  const blocked = { route: "fertigation" as const, hardWater: "Yes" as const, acidified: false, jarPassed: false };
  assert.equal(dripHold({ ...blocked, tags: { ca: true } }).state, "blocked");
  assert.equal(dripHold({ ...blocked, tags: { ca: true } }).line, line);
  assert.equal(dripHold({ ...blocked, tags: { ammonia: true } }).state, "blocked");
  assert.equal(dripHold({ ...blocked, tags: { phosphate: true } }).state, "blocked");
  assert.equal(dripHold({ ...blocked, tags: { ca: true }, acidified: true }).state, "clear");
  assert.equal(dripHold({ ...blocked, tags: { ammonia: true }, acidified: true }).state, "clear");
  assert.equal(dripHold({ ...blocked, tags: { phosphate: true }, acidified: true }).state, "clear");
  assert.equal(dripHold({ ...blocked, tags: { sulfate: true } }).state, "held");
  assert.equal(dripHold({ ...blocked, tags: { sulfate: true }, jarPassed: true }).state, "clear");
  assert.equal(dripHold({ ...blocked, route: "broadcast", tags: { ca: true } }).state, "clear");
  assert.equal(dripHold({ ...blocked, route: "foliar", tags: { ammonia: true } }).state, "clear");
  assert.equal(dripHold({ ...blocked, hardWater: "No", tags: { ca: true } }).state, "clear");
  assert.equal(dripHold({ ...blocked, tags: null }).state, "clear");
});

test("Ca with sulfate, Ca with phosphate, and Fe with phosphate are split", () => {
  const ca = { id: "a", name: "Ca nitrate", tags: { ca: true } };
  const sulfate = tankPlan([ca, { id: "b", name: "K sulfate", tags: { sulfate: true } }]);
  assert.equal(sulfate.split, true);
  assert.equal(sulfate.line, "Ca nitrate and K sulfate can't share a tank.");
  assert.equal(sulfate.groups.length, 2);
  assert.equal(tankPlan([ca, { id: "c", name: "APP", tags: { phosphate: true } }]).split, true);
  assert.equal(tankPlan([{ id: "d", name: "Iron", tags: { fe: true } }, { id: "c", name: "APP", tags: { phosphate: true } }]).split, true);
  assert.equal(tankPlan([{ id: "b", name: "K sulfate", tags: { sulfate: true } }, { id: "e", name: "Urea", tags: { ammonia: true } }]).split, false);
});

test("both acid targets are shown, and 5 wins when Ca or Mg is above 2.5, with no dose", () => {
  const both = acidTarget({ hardWater: "Yes", caMeq: 2.51, mgMeq: null });
  assert.equal(both.targets.length, 2);
  assert.match(both.targets[0]!, /6\.6/);
  assert.match(both.targets[1]!, /5 or below/);
  assert.equal(both.shown, 5);
  assert.equal(both.dose, null);
  assert.equal(JSON.stringify(both).includes("flush"), false);
  const fromMg = acidTarget({ hardWater: "Yes", caMeq: 2.5, mgMeq: 2.51 });
  assert.equal(fromMg.shown, 5);
  assert.equal(fromMg.dose, null);
  const pOnly = acidTarget({ hardWater: "Yes", caMeq: 2.5, mgMeq: null });
  assert.deepEqual(pOnly.targets, ["Water pH 6.6 or below for P."]);
  assert.equal(pOnly.shown, 6.6);
  assert.equal(pOnly.dose, null);
  const off = acidTarget({ hardWater: "No", caMeq: 9, mgMeq: 9 });
  assert.deepEqual(off.targets, []);
  assert.equal(off.shown, null);
  assert.equal(off.dose, null);
});

test("a jar test is needed until that product and source have passed", () => {
  assert.equal(jarNeedLine("K sulfate", "Well 1", []), "Jar test needed: K sulfate with Well 1.");
  assert.equal(jarNeedLine("K sulfate", "Well 1", [{ source: "well 1", products: "K sulfate", passed: true }]), "");
  assert.equal(jarNeedLine("APP", "Well 1", [{ source: "Well 1", products: "K sulfate", passed: false }]), "Jar test needed: APP with Well 1.");
});

test("Alkaline from pH above 7.5 or any free lime in the top 6 in", () => {
  assert.equal(phColumn(7.6, null), "Alkaline");
  assert.equal(phColumn(7.5, null, "low"), "Alkaline");
  assert.equal(phColumn(7, null, "medium"), "Alkaline");
  assert.equal(phColumn(6.4, null, "high"), "Alkaline");
  assert.equal(phColumn(7.5, null, "none"), "Neutral");
  assert.equal(phColumn(7, true, "none"), "Neutral");
  assert.equal(phColumn(null, null, "none"), "Unknown");
  assert.equal(phColumn(null, null), "Unknown");
});

test("a soil Fe number does not open an Fe plan; chlorosis does", () => {
  assert.equal(fePlanState({ soilFe: 8, chlorosis: false }), "skip");
  assert.equal(fePlanState({ soilFe: null, chlorosis: false }), "skip");
  assert.equal(fePlanState({ soilFe: 8, chlorosis: true }), "open");
  const closed = fePlanCopy("skip");
  const open = fePlanCopy("open");
  assert.equal(closed.basis, "Skip");
  assert.notEqual(open.basis, "Skip");
  assert.equal(open.lbPerAc, 0);
  assert.equal(open.sentence.includes("lb/ac"), false);
});

test("Alkaline plus chlorosis offers Fe-EDDHA only, soil or drip, and names foliar FeSO4 as short relief", () => {
  const line = bestAvoid("Fe", "Alkaline", clear(), { chlorosis: true });
  const text = `${line.best} ${line.avoid}`;
  assert.equal(line.best, "If leaves yellow: Fe-EDDHA in the drip.");
  assert.match(text, /soil or drip/);
  assert.match(text, /Foliar FeSO4 is short-term relief/);
  assert.equal(text.includes("lb/ac"), false);
  assert.equal(bestAvoid("Fe", "Alkaline", clear()).best, "EDDHA iron chelate.");
  assert.equal(bestAvoid("Fe", "Neutral", clear(), { chlorosis: true }).best, "Chelated iron.");
});

test("Fe risk names free lime, HCO3, and a rank-10 rootstock, and a rank of 30 does not", () => {
  assert.equal(
    feRiskNote({ column: "Alkaline", freeLime: "high", hco3Meq: 3, rootstock: "3309C", rank: 10 }),
    "Fe risk high: free lime, HCO3 3 meq/L, 3309C rootstock.",
  );
  assert.equal(
    feRiskNote({ column: "Alkaline", freeLime: "none", hco3Meq: 2, rootstock: "3309C", rank: 10 }),
    "Fe risk high: HCO3 2 meq/L, 3309C rootstock.",
  );
  assert.equal(feRiskNote({ column: "Alkaline", freeLime: "low", hco3Meq: 3, rootstock: "110R", rank: 30 }), "");
  assert.equal(feRiskNote({ column: "Alkaline", freeLime: "low", hco3Meq: 3, rootstock: "Fercal", rank: 120 }), "");
  assert.equal(feRiskNote({ column: "Alkaline", freeLime: "high", hco3Meq: 3, rootstock: "3309C", rank: null }), "");
  assert.equal(feRiskNote({ column: "Neutral", freeLime: "high", hco3Meq: 3, rootstock: "3309C", rank: 10 }), "");
});

test("High K is soil K above 240 or an adequate bloom petiole, and the plan class uses 240", () => {
  assert.equal(flags({ k: 240 }, null)["High K"], "No");
  assert.equal(flags({ k: 240.1 }, null)["High K"], "Yes");
  assert.equal(bloomPetioleKLevel(1.5), "Fine");
  assert.equal(bloomPetioleKLevel(2.5), "Fine");
  assert.equal(bloomPetioleKLevel(2.6), "High");
  assert.equal(flags({ k: 100 }, null, "Fine")["High K"], "Yes");
  assert.equal(flags({}, null, "High")["High K"], "Yes");
  assert.equal(flags({ k: 300 }, null, "Low")["High K"], "Yes");
  assert.equal(PK_SOIL_CLASS.K.high, 240);
  assert.notEqual(PK_SOIL_CLASS.K.high, 220);
  const held = planFact({ nutrient: "K", crop: "wine", own: null, level: "High", from: "soil", yieldTons: 4, soilPpm: 240.1, yieldKnown: true, yieldLabel: "2025" });
  assert.equal(held.lbPerAc, 0);
  const under = planFact({ nutrient: "K", crop: "wine", own: null, level: "Fine", from: "soil", yieldTons: 4, soilPpm: 240, yieldKnown: true, yieldLabel: "2025" });
  assert.notEqual(under.lbPerAc, 0);
});

test("K:Mg above 5 holds K when Mg is low, and sulfate-S below 4 is low", () => {
  assert.equal(kMgFlagLine(2, 0.4), "");
  assert.equal(kHoldLine(true, "Fine", 2, 0.4), "");
  assert.equal(kHoldLine(true, "Low", 2, 0.3), "K:Mg 6.7:1, hold K, add Mg.");
  assert.equal(kMgFlagLine(2, 0.3), "K:Mg 6.7:1");
  assert.equal(sIsLow(4), false);
  assert.equal(sIsLow(3.9), true);
  assert.equal(sulfurNeed({ sulfateSPpm: 3 }).line, "S low (3 ppm): about 4–8 lb S/ac. No corrective rate.");
  assert.equal(sulfurNeed({ sulfateSPpm: 3, preplant: true }).lbPerAc, 40);
  assert.equal(newestSulfateSPpm([{ kind: "soil", date: "2026-01-01", results: [{ nutrient: "Total S", value: "2", unit: "ppm" }, { nutrient: "SO4-S", value: "3", unit: "ppm" }] }]), 3);
  const choice = unknownPhChoice("Ca", clear());
  assert.deepEqual(choice.groups, ["Neutral", "Alkaline"]);
  assert.equal(choice.avoid, "Lime");
});

test("a missing water value is unchecked, and a saved value scores the flag", () => {
  const missing = flags({}, { sourceName: "" });
  assert.equal(missing.Salty, "Unknown");
  assert.equal(missing.Sodic, "Unknown");
  assert.equal(missing["High B"], "Unknown");
  assert.equal(missing["Hard water"], "Unknown");
  assert.notEqual(missing.Salty, "No");
  assert.notEqual(flags({}, { chloridePpm: 10 }).Salty, "No");
  assert.notEqual(flags({}, { ecDsM: 0.4 }).Salty, "No");
  assert.notEqual(missing.Sodic, "No");
  assert.notEqual(missing["High B"], "No");
  assert.notEqual(missing["Hard water"], "No");
  assert.equal(flagChipText("Hard water", "Unknown", null), "Hard water: unchecked (no water test).");
  assert.equal(flags({}, { ecDsM: 1.01 }).Salty, "Yes");
  assert.equal(flags({}, { boronPpm: 1 })["High B"], "Yes");
  assert.equal(flags({}, { sar: 13.1 }).Sodic, "Yes");
  assert.equal(flags({}, { ca: 2.51 })["Hard water"], "Yes");
  assert.equal(bestAvoid("K", "Neutral", missing).avoid, "");
  assert.equal(bestAvoid("P", "Alkaline", missing).avoid, "Rock phosphate");
  assert.equal(bestAvoid("K", "Neutral", flags({}, { ecDsM: 1.2 })).avoid, "KCl");
});

test("after waterTest.upsert, plan flags and product picks use the saved values", () => {
  const doc = blankField({
    id: "f", name: "Block", rows: 1, vinesPerRow: 1, vineFt: 6, rowFt: 8, headlandFt: 0,
    lat: null, lon: null, weatherZip: null, now: "2026-12-05T18:00:00.000Z",
  });
  const sample: WaterTest = {
    id: "t",
    date: "2026-06-01",
    sourceType: "well",
    sourceName: "Well",
    nitratePpm: 1,
    nitrateUnits: "NO3-N",
    ecDsM: 1.2,
    chloridePpm: 10,
    chlorideUnit: "ppm",
    sodiumPpm: 40,
    sodiumUnit: "ppm",
    sar: 14,
    boronPpm: 1,
    ph: 7,
    bicarbonateMeq: 1,
    calcium: 3,
    calciumUnit: "meq/L",
    magnesium: 1,
    magnesiumUnit: "meq/L",
    sulfate: 1,
    sulfateUnit: "meq/L",
  };
  const saved = applyOp(doc, { id: "w", fieldId: doc.id, type: "waterTest.upsert", baseVersion: doc.version, test: sample });
  assert.equal(saved.ok, true);
  if (!saved.ok) return;
  const rows = saved.doc.waterTests ?? [];
  const sources = planWaterSources([], rows);
  const chem = blockWaterChem(sources, rows);
  const hard = hardWaterBlock({ sources, tests: rows, today: "2026-12-05" });
  const mark = { ...flags({}, chem), "Hard water": hard.status };
  assert.equal(mark.Salty, "Yes");
  assert.equal(mark.Sodic, "Yes");
  assert.equal(mark["High B"], "Yes");
  assert.equal(mark["Hard water"], "Yes");
  assert.equal(chem?.ecDsM, 1.2);
  assert.equal(chem?.chloridePpm, 10);
  assert.equal(chem?.chlorideUnit, "ppm");
  assert.equal(chem?.sodiumPpm, 40);
  assert.equal(chem?.sodiumUnit, "ppm");
  assert.equal(chem?.sar, 14);
  assert.equal(chem?.boronPpm, 1);
  assert.equal(chem?.hco3, 1);
  assert.equal(chem?.pH, 7);
  assert.equal(chem?.ca, 3);
  assert.equal(chem?.mg, 1);
  assert.equal(chem?.so4, 1);
  assert.equal(bestAvoid("K", "Neutral", mark).avoid, "KCl");
  assert.equal(bestAvoid("B", "Neutral", mark).best, "");
  assert.equal(bestAvoid("Ca", "Alkaline", mark).best, "Gypsum for soil structure, not for Ca or pH.");
  assert.equal(bestAvoid("P", "Alkaline", mark).avoid, "APP. Never mix P with Ca.");
  const empty = applyOp(doc, {
    id: "e", fieldId: doc.id, type: "waterTest.upsert", baseVersion: doc.version,
    test: { id: "e", date: "2026-06-01", sourceType: "well", sourceName: "Well", nitratePpm: 1, nitrateUnits: "NO3-N" },
  });
  assert.equal(empty.ok, true);
  if (!empty.ok) return;
  const bareRows = empty.doc.waterTests ?? [];
  const bareSources = planWaterSources([], bareRows);
  const bare = {
    ...flags({}, blockWaterChem(bareSources, bareRows)),
    "Hard water": hardWaterBlock({ sources: bareSources, tests: bareRows, today: "2026-12-05" }).status,
  };
  assert.equal(bare.Salty, "Unknown");
  assert.equal(bare.Sodic, "Unknown");
  assert.equal(bare["High B"], "Unknown");
  assert.equal(bare["Hard water"], "Unknown");
  assert.equal(flagChipText("Hard water", bare["Hard water"], null), "Hard water: unchecked (no water test).");
  assert.equal(bestAvoid("K", "Neutral", bare).avoid, "");
  assert.equal(bareRows[0]?.ecDsM, undefined);
  assert.notEqual(bareRows[0]?.ecDsM, 0);
});

const UNCHECKED = "No soil or water test yet, so this pick is unchecked.";

test("no soil and no water test is unchecked and is not a clear product", () => {
  const k = pickFromReports({ nutrient: "K", reports: [], water: null });
  assert.equal(k.unchecked, true);
  assert.equal(k.best, "Potassium sulfate · unchecked");
  assert.equal(k.reason, UNCHECKED);
  assert.equal(k.sentence, UNCHECKED);
  assert.equal(k.best.includes("KCl, or potassium carbonate"), false);
  assert.equal(k.sentence.includes("Potassium sulfate, KCl, or potassium carbonate"), false);
  assert.equal(productPick({ nutrient: "K", group: "Neutral", marks: unknown(), soilUpload: false, water: null }).sentence, UNCHECKED);

  const b = pickFromReports({ nutrient: "B", reports: [], water: null });
  assert.equal(b.best, "Solubor · unchecked");
  assert.equal(b.reason, UNCHECKED);
  assert.equal(b.sentence.includes("Solubor, a small rate"), false);

  const cu = pickFromReports({ nutrient: "Cu", reports: [], water: null });
  assert.equal(cu.best, "unchecked (no soil or water test)");
  assert.equal(cu.reason, UNCHECKED);
  assert.equal(cu.unchecked, true);
});

test("chloride under the default 7 meq/L limit does not stop KCl", () => {
  const ppm = pickFromReports({ nutrient: "K", reports: [], water: { chloridePpm: 141 } });
  assert.equal(ppm.sentence.includes("chloride is over"), false);
  assert.equal(ppm.avoid.includes("KCl"), false);
  const meq = pickFromReports({ nutrient: "K", reports: [], water: { chloridePpm: 4.1, chlorideUnit: "meq/L" } });
  assert.equal(meq.sentence.includes("chloride is over"), false);
  assert.equal(meq.avoid.includes("KCl"), false);
  const edge = pickFromReports({ nutrient: "K", reports: [], water: { chloridePpm: 140 } });
  assert.equal(edge.sentence.includes("chloride is over"), false);
  const soil = pickFromReports({
    nutrient: "K",
    reports: [{ kind: "soil", fileName: "lab.pdf", hasFile: true, date: "2026-02-01", results: [{ nutrient: "Cl", value: "6", unit: "meq/L" }] }],
    water: null,
  });
  assert.equal(soil.sentence.includes("chloride is over"), false);
  assert.equal(soil.best.includes("K2SO4 or KTS"), false);
  assert.equal(soil.avoid.includes("KCl"), false);
});

test("a soil upload is the only soil source, and a manual field does not change the pick", () => {
  assert.equal(isSoilUpload({ fileName: "" }), false);
  assert.equal(isSoilUpload({ fileName: "  " }), false);
  assert.equal(isSoilUpload({ hasFile: true }), true);
  assert.equal(isSoilUpload({ fileName: "lab.pdf" }), true);
  const manual = { kind: "soil" as const, fileName: "", date: "2026-06-01", results: [{ nutrient: "Cl", value: "9", unit: "meq/L" }, { nutrient: "B", value: "2", unit: "ppm" }] };
  const upload = { kind: "soil" as const, fileName: "lab.pdf", hasFile: true, date: "2026-06-02", results: [{ nutrient: "Cl", value: "1", unit: "meq/L" }] };
  const both = pickFromReports({ nutrient: "K", reports: [manual, upload], water: null });
  const onlyUpload = pickFromReports({ nutrient: "K", reports: [upload], water: null });
  assert.deepEqual(both, onlyUpload);
  assert.equal(both.sentence.includes("chloride is high"), false);
  const onlyManual = pickFromReports({ nutrient: "K", reports: [manual], water: null });
  assert.equal(onlyManual.unchecked, true);
  assert.equal(onlyManual.best, "Potassium sulfate · unchecked");
  assert.equal(onlyManual.sentence, UNCHECKED);
  const typedWithWater = pickFromReports({ nutrient: "K", reports: [manual], water: { chloridePpm: 10 } });
  assert.equal(typedWithWater.sentence.includes("chloride is high"), false);

  const highB = pickFromReports({
    nutrient: "B",
    reports: [{ kind: "soil", fileName: "lab.pdf", hasFile: true, date: "2026-06-02", results: [{ nutrient: "B", value: "2", unit: "ppm" }] }],
    water: null,
  });
  assert.equal(highB.best.includes("Solubor"), false);
  assert.equal(highB.sentence.includes("Solubor"), false);
  assert.equal(highB.best, "No boron product");
  const waterB = pickFromReports({ nutrient: "B", reports: [], water: { boronPpm: 1 } });
  assert.equal(waterB.sentence.includes("Solubor"), false);
  assert.equal(waterB.best, "No boron product");
});

test("Olsen P above 10 and ammonium-acetate K above 240 stop the pick", () => {
  assert.equal(PK_SOIL_CLASS.P.high, 10);
  assert.equal(PK_SOIL_CLASS.K.high, 240);
  const pAt = planFact({ nutrient: "P", crop: "wine", own: null, level: "Fine", from: "soil", yieldTons: 5, soilPpm: 10, yieldKnown: true, yieldLabel: "5 t/ac" });
  assert.notEqual(pAt.lbPerAc, 0);
  const pOver = planFact({ nutrient: "P", crop: "wine", own: null, level: "High", from: "soil", yieldTons: 5, soilPpm: 10.01, yieldKnown: true, yieldLabel: "5 t/ac" });
  assert.equal(pOver.lbPerAc, 0);
  const stopped = productPick({
    nutrient: "P",
    group: "Neutral",
    marks: clear(),
    soilUpload: true,
    water: null,
    opts: { pkHigh: true },
  });
  assert.equal(stopped.best, "High P: add no P.");
  assert.equal(stopped.sentence, "High P: add no P.");
  const k = bestAvoid("K", "Neutral", clear({ "High K": "Yes" }));
  assert.equal(k.best, "High K: add no K.");
  assert.match(k.avoid, /compost/i);
  assert.equal(k.best.toLowerCase().includes("compost"), false);
  const withMg = bestAvoid("K", "Neutral", clear({ "High K": "Yes" }), { petioleMg: "Low" });
  assert.equal(withMg.best, "High K: add no K. Pick Mg.");
  assert.equal(bestAvoid("Mg", "Neutral", clear({ "High K": "Yes" }), { petioleMg: "Low" }).best, "MgSO4");
  const open = flags({}, null);
  assert.equal(open["High K"], "Unknown");
  assert.notEqual(open["High K"], "No");
  const missing = productPick({ nutrient: "K", group: "Neutral", marks: unknown(), soilUpload: false, water: null });
  assert.equal(missing.unchecked, true);
  assert.equal(missing.best.includes("add no K"), false);
  const under = productPick({ nutrient: "P", group: "Neutral", marks: clear(), soilUpload: true, water: null });
  assert.equal(under.best.includes("add no P"), false);
});

test("rootstock chloride limits are Salt Creek 26, Thompson Seedless 13, Cardinal 7, else 7", () => {
  assert.equal(rootstockChlorideLimit("Salt Creek").meq, 26);
  assert.equal(rootstockChlorideLimit("salt creek").name, "Salt Creek");
  assert.equal(rootstockChlorideLimit("Thompson Seedless").meq, 13);
  assert.equal(rootstockChlorideLimit("Cardinal").meq, 7);
  assert.equal(rootstockChlorideLimit("").meq, 7);
  assert.equal(rootstockChlorideLimit(null).meq, 7);
  assert.equal(rootstockChlorideLimit("110R").meq, 7);
  assert.equal(chlorideCall({ cl: 26, clUnit: "meq/L" }, null, "Salt Creek").status, "under");
  assert.equal(chlorideCall({ cl: 26.1, clUnit: "meq/L" }, null, "Salt Creek").status, "over");
  assert.equal(chlorideCall({ cl: 13, clUnit: "meq/L" }, null, "Thompson Seedless").status, "under");
  assert.equal(chlorideCall({ cl: 14, clUnit: "meq/L" }, null, "Thompson Seedless").status, "over");
  assert.equal(chlorideCall({ cl: 7, clUnit: "meq/L" }, null, "Cardinal").status, "under");
  assert.equal(chlorideCall({ cl: 7, clUnit: "meq/L" }, null, "").status, "under");
  assert.equal(chlorideCall({ cl: 7.1, clUnit: "meq/L" }, null, null).status, "over");
});

test("chloride over the rootstock limit stops KCl and CaCl2 and names the limit", () => {
  const cardinal = pickFromReports({
    nutrient: "K",
    reports: [{ kind: "soil", fileName: "lab.pdf", hasFile: true, date: "2026-02-01", results: [{ nutrient: "Cl", value: "8", unit: "meq/L" }] }],
    water: null,
    opts: { rootstock: "Cardinal" },
  });
  assert.equal(cardinal.best, "K2SO4 or KTS");
  assert.match(cardinal.avoid, /KCl/);
  assert.match(cardinal.avoid, /CaCl2/);
  assert.equal(cardinal.reason, "Potassium sulfate, not KCl, because chloride is over the Cardinal limit (7 meq/L).");
  assert.equal(cardinal.sentence, cardinal.reason);
  assert.equal(chloridePickLine(chlorideCall({ cl: 8 }, null, "Cardinal")), cardinal.reason);

  const creek = pickFromReports({
    nutrient: "K",
    reports: [{ kind: "soil", fileName: "lab.pdf", hasFile: true, date: "2026-02-01", results: [{ nutrient: "Cl", value: "27", unit: "meq/L" }] }],
    water: null,
    opts: { rootstock: "Salt Creek" },
  });
  assert.equal(creek.sentence, "Potassium sulfate, not KCl, because chloride is over the Salt Creek limit (26 meq/L).");
  const thompson = pickFromReports({
    nutrient: "K",
    reports: [],
    water: { chloridePpm: 14, chlorideUnit: "meq/L" },
    opts: { rootstock: "Thompson Seedless" },
  });
  assert.equal(thompson.best, "K2SO4 or KTS");
  assert.equal(thompson.sentence, "Potassium sulfate, not KCl, because chloride is over the Thompson Seedless limit (13 meq/L).");
  const bare = pickFromReports({
    nutrient: "K",
    reports: [{ kind: "soil", fileName: "lab.pdf", hasFile: true, date: "2026-02-01", results: [{ nutrient: "Cl", value: "8", unit: "meq/L" }] }],
    water: null,
  });
  assert.equal(bare.sentence, "Potassium sulfate, not KCl, because chloride is over the limit (7 meq/L).");

  const stopped = bestAvoid("K", "Neutral", clear(), { chloride: "over" });
  assert.equal(stopped.best, "K2SO4 or KTS");
  assert.match(stopped.avoid, /KCl/);
  assert.match(stopped.avoid, /CaCl2/);
  const ca = productPick({
    nutrient: "Ca",
    group: "Neutral",
    marks: clear(),
    soilUpload: true,
    water: null,
    soil: { cl: 8, clUnit: "meq/L" },
    opts: { rootstock: "Cardinal" },
  });
  assert.match(ca.avoid, /CaCl2/);

  const underSalty = pickFromReports({
    nutrient: "K",
    reports: [{ kind: "soil", fileName: "lab.pdf", hasFile: true, date: "2026-02-01", results: [{ nutrient: "Cl", value: "6", unit: "meq/L" }, { nutrient: "pH", value: "7", unit: "" }] }],
    water: null,
    opts: { rootstock: "Cardinal" },
  });
  assert.equal(underSalty.best.includes("K2SO4 or KTS"), false);
  assert.equal(underSalty.avoid.includes("KCl"), false);
  assert.equal(bestAvoid("K", "Neutral", clear({ Salty: "Yes" }), { chloride: "under" }).avoid, "");
  assert.equal(bestAvoid("K", "Neutral", clear({ Salty: "Yes" }), { chloride: "under" }).best.includes("KCl"), true);
  const caUnder = bestAvoid("Ca", "Neutral", clear({ Salty: "Yes" }), { chloride: "under" });
  assert.equal(/calcium chloride|CaCl2/i.test(caUnder.avoid), false);
});

test("a ppm chloride is converted before the meq/L compare", () => {
  const under = chlorideCall({ cl: 200, clUnit: "ppm" }, null, "Cardinal");
  assert.equal(under.status, "under");
  assert.ok(under.meq != null && Math.abs(under.meq - 200 / 35.45) < 1e-9);
  const rawWouldTrip = 200 > 7;
  assert.equal(rawWouldTrip, true);
  assert.notEqual(under.status, "over");
  const over = pickFromReports({
    nutrient: "K",
    reports: [{ kind: "soil", fileName: "lab.pdf", hasFile: true, date: "2026-02-01", results: [{ nutrient: "Cl", value: "300", unit: "ppm" }] }],
    water: null,
    opts: { rootstock: "Cardinal" },
  });
  assert.equal(over.best, "K2SO4 or KTS");
  assert.match(over.avoid, /KCl/);
  const waterUnder = chlorideCall({}, { chloridePpm: 200 }, "");
  assert.equal(waterUnder.status, "under");
  const waterOver = chlorideCall({}, { chloridePpm: 250 }, "Cardinal");
  assert.equal(waterOver.status, "over");
  assert.ok(waterOver.meq != null && waterOver.meq > 7 && waterOver.meq < 8);
});

test("missing water and soil chloride is unchecked, not clear, and does not change the K pick", () => {
  const missing = chlorideCall({}, null, "Cardinal");
  assert.equal(missing.status, "unchecked");
  assert.equal(missing.meq, null);
  assert.notEqual(missing.status, "under");
  assert.notEqual(missing.status, "over");
  assert.equal(chlorideCall({}, { ecDsM: 1.4 }, "Salt Creek").status, "unchecked");
  assert.equal(chlorideCall({ ece: 2 }, { sourceName: "Canal" }, null).status, "unchecked");
  const open = productPick({
    nutrient: "K",
    group: "Neutral",
    marks: clear(),
    soilUpload: true,
    water: null,
    soil: { k: 100 },
  });
  const named = productPick({
    nutrient: "K",
    group: "Neutral",
    marks: clear(),
    soilUpload: true,
    water: null,
    soil: { k: 100 },
    opts: { rootstock: "Cardinal" },
  });
  assert.equal(named.best, open.best);
  assert.equal(named.avoid, open.avoid);
  assert.equal(named.sentence, open.sentence);
  assert.equal(named.avoid.includes("KCl"), false);
  assert.equal(named.best.includes("K2SO4 or KTS"), false);
  const salty = clear({ Salty: "Yes" });
  const fromEc = productPick({
    nutrient: "K",
    group: "Neutral",
    marks: salty,
    soilUpload: true,
    water: { ecDsM: 1.4 },
    soil: {},
    opts: { rootstock: "Cardinal" },
  });
  assert.equal(fromEc.best, bestAvoid("K", "Neutral", salty).best);
  assert.equal(fromEc.avoid, bestAvoid("K", "Neutral", salty).avoid);
  assert.equal(fromEc.avoid.includes("CaCl2"), false);
});

