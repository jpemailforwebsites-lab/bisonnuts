import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { clearFlags, isPpm, nitrateCheckUnitOnly, toCommonPpm } from "./lab-units.ts";
import { canPost, normalizeLabRead } from "./lab-read.ts";

function readPage(rows: { value: number; unit: string; field: string; method?: string }[]) {
  const read = normalizeLabRead({
    samples: [{
      nutrients: rows.map((row) => ({ field: row.field, value: String(row.value), unit: row.unit, method: row.method || "" })),
    }],
  }, "soil");
  const fields = read.samples[0]?.fields ?? [];
  return {
    read,
    fields,
    flagged: fields.filter((field) => field.flagged).map((field) => field.nutrient),
  };
}

test("lbs/acre and lbs/1000 ft convert to ppm", () => {
  assert.ok(Math.abs(toCommonPpm(577, "lbs/acre", "K", "K")! - 288.5) < 1);
  assert.ok(Math.abs(toCommonPpm(0.56, "lbs/1000 ft", "N", "N")! - 12.2) < 1);
  const read = readPage([
    { value: 577, unit: "lbs/acre", field: "K", method: "Logan Labs" },
    { value: 7.6, unit: "", field: "pH" },
    { value: 2.1, unit: "%", field: "OM" },
    { value: 0.15, unit: "mmhos/cm", field: "Soluble salts" },
  ]);
  assert.equal(read.fields.find((field) => field.nutrient === "K")?.unit, "ppm");
  assert.equal(read.fields.find((field) => field.nutrient === "K")?.flagged, undefined);
  assert.equal(read.fields.find((field) => field.field === "pH")?.unit, "");
  assert.equal(read.fields.find((field) => field.field === "OM")?.unit, "%");
  assert.equal(read.fields.find((field) => field.field === "Soluble salts")?.unit, "mmhos/cm");
});

test("p.p.m. is treated as ppm", () => {
  assert.equal(isPpm("p.p.m."), true);
  assert.equal(toCommonPpm(28.4, "p.p.m.", "N", "N"), 28.4);
  const read = readPage([{ value: 28.4, unit: "p.p.m.", field: "N" }]);
  assert.equal(read.flagged.includes("N"), false);
  assert.equal(read.fields.find((field) => field.nutrient === "N")?.unit, "ppm");
});

test("check method and check unit clear once value is in common ppm", () => {
  const result = clearFlags({ value: 253.5, unit: "ppm", method: "unmatched", field: "P" });
  assert.equal(result.flagged, "");
  assert.equal(result.unit, "ppm");
  const logan = readPage([
    { value: 253.5, unit: "ppm", field: "P", method: "unmatched" },
    { value: 288.5, unit: "ppm", field: "K", method: "unmatched" },
  ]);
  assert.deepEqual(logan.flagged, []);
});

test("post stays off until every flag is cleared", () => {
  const samples = [{ fields: [{ flagged: "check unit", confirmed: false }] }];
  assert.equal(canPost(samples), false);
  samples[0].fields[0].confirmed = true;
  assert.equal(canPost(samples), true);
});

test("unconvertible value is flagged and blocks post", () => {
  const result = readPage([{ value: 10, unit: "unknown", field: "K" }]);
  assert.ok(result.flagged.includes("K"));
  assert.equal(canPost(result.read), false);
});

test("Analyze is not blocked only by an unconfirmed nitrate check unit", () => {
  assert.equal(nitrateCheckUnitOnly("check unit", "Nitrate-N", "N"), true);
  assert.equal(nitrateCheckUnitOnly("check unit", "NO3"), true);
  assert.equal(nitrateCheckUnitOnly("check unit", "NO3-N"), true);
  assert.equal(nitrateCheckUnitOnly("check unit", "N"), true);
  assert.equal(nitrateCheckUnitOnly("check unit", "K"), false);
  assert.equal(nitrateCheckUnitOnly("check unit", "N lb/a"), false);
  assert.equal(nitrateCheckUnitOnly("check method", "Nitrate-N", "N"), false);
  assert.equal(nitrateCheckUnitOnly("HIGH", "N"), false);
  const importer = readFileSync(new URL("../../components/field/soil-lab-import.tsx", import.meta.url), "utf8");
  assert.match(importer, /return !nitrateCheckUnitOnly\(flag, row\.field, row\.nutrient\)/);
  const start = importer.slice(importer.indexOf("function startAnalyze"), importer.indexOf("function openNext"));
  assert.doesNotMatch(start, /props\.onSave\(/);
  const finish = importer.slice(importer.indexOf("function finishAnalyze"), importer.indexOf("if (picking)"));
  assert.doesNotMatch(finish, /onSave\(/);
  assert.match(finish, /props\.onBack\(\)/);
  const add = importer.slice(importer.indexOf("onAddToPlan={props.onAddToPlan"), importer.indexOf("budget={props.budget}"));
  assert.match(add, /props\.onSave\(report, \{ more: true \}\)/);
});
