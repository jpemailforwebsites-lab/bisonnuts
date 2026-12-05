import assert from "node:assert/strict";
import test from "node:test";
import { getStatus } from "../lab-analyzer/engine.ts";
import { normalizeLabRead } from "./lab-read.ts";
import { classesFromReports } from "./season-plan.ts";
import { flagPrinted, toPpm } from "./lab-units.ts";
import { classifySoil, readSoilMethod } from "./soil-class.ts";

function readLogan(input: { value: number; unit: string; desired: number; nutrient: "K" | "Mg" | "P" }) {
  const name = input.nutrient === "K" ? "Potassium" : input.nutrient === "Mg" ? "Magnesium" : "Phosphorus";
  const read = normalizeLabRead({
    samples: [{
      nutrients: [
        { field: `${name} Value Found`, value: String(input.value), unit: input.unit, method: "Logan Labs" },
        { field: `${name} Desired Value`, value: String(input.desired), unit: "", method: "Logan Labs" },
      ],
    }],
  }, "soil");
  const row = read.samples[0]?.fields.find((field) => field.nutrient === input.nutrient);
  const desired = Number((row?.rangeText || "").replace(/[^0-9.]/g, ""));
  const value = Number(row?.value);
  const status = getStatus({
    key: input.nutrient,
    value,
    unit: row?.unit || "",
    rangeText: row?.rangeText || "",
    plainRead: "",
    needsAction: false,
    rate: "",
    stageAdvice: "",
    caution: "",
  });
  return { unit: row?.unit || "", value, desired, status };
}

test("Logan desired range converts with the value", () => {
  const result = readLogan({ value: 577, unit: "lbs/acre", desired: 384, nutrient: "K" });
  assert.equal(result.unit, "ppm");
  assert.ok(result.value > result.desired);
  assert.equal(result.status, "HIGH");
  const mg = readLogan({ value: 727, unit: "lbs/acre", desired: 355, nutrient: "Mg" });
  assert.equal(mg.unit, "ppm");
  assert.ok(mg.value > mg.desired);
  assert.equal(mg.status, "HIGH");
});

test("Logan K is 288.5 ppm HIGH on read, flags, and Plan", () => {
  const read = normalizeLabRead({
    samples: [{
      nutrients: [{ field: "K", value: "577", unit: "lbs/acre", method: "Logan Labs", rangeText: "desired 384" }],
    }],
  }, "soil");
  const row = read.samples[0]?.fields.find((field) => field.nutrient === "K");
  assert.equal(Number(row?.value), 288.5);
  assert.equal(flagPrinted(288.5, "lbs/acre", "K", "K", "desired 384"), "HIGH");
  const mgPpm = toPpm(727, "lbs/acre", "Mg", "Mg");
  assert.equal(mgPpm, 363.5);
  assert.equal(flagPrinted(mgPpm, "lbs/acre", "Mg", "Mg", "desired 355"), "HIGH");
  const plan = classesFromReports([{
    id: "logan",
    fieldId: "f",
    scopeId: "field",
    kind: "soil",
    tissue: "",
    date: "2026-03-01",
    lab: "Logan Labs",
    method: "Logan Labs",
    depth: "",
    fileName: "",
    fileData: "",
    savedAt: "2026-03-01T00:00:00.000Z",
    results: [
      { nutrient: "K", value: "577", unit: "lbs/acre", method: "Logan Labs", rangeText: "desired 384" },
      { nutrient: "Mg", value: "727", unit: "lbs/acre", method: "Logan Labs", rangeText: "desired 355" },
    ],
  }], 2026, null);
  assert.equal(plan.find((row) => row.nutrient === "K")?.level, "High");
  assert.equal(plan.find((row) => row.nutrient === "Mg")?.level, "High");
});

test("Logan method matches", () => {
  assert.equal(readSoilMethod("Logan Labs"), "Mehlich-3");
  assert.equal(classifySoil({ nutrient: "K", value: 577, unit: "lbs/acre", method: "Logan Labs" }).level, null);
});
