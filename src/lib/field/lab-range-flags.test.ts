import assert from "node:assert/strict";
import test from "node:test";
import { getStatus } from "../lab-analyzer/engine.ts";
import { classesFromReports } from "./season-plan.ts";
import { classifySoil } from "./soil-class.ts";
import { combineLabReads, normalizeLabRead, printedLabName } from "./lab-read.ts";

function readRow(field: string, value: string, unit: string, rangeText: string, method = "") {
  const read = normalizeLabRead({
    samples: [{ nutrients: [{ field, value, unit, method, rangeText }] }],
  }, "soil");
  const row = read.samples[0]?.fields[0];
  const status = getStatus({
    key: row?.nutrient || field,
    value: Number(row?.value),
    unit: row?.unit || "",
    rangeText: row?.rangeText || "",
    plainRead: "",
    needsAction: false,
    rate: "",
    stageAdvice: "",
    caution: "",
  });
  return { ppm: Number(row?.value), flag: status, unit: row?.unit || "" };
}

function planLevel(nutrient: "N" | "S" | "K" | "Mg" | "P", value: string, unit: string, rangeText: string, method: string) {
  const rows = classesFromReports([{
    id: "lab",
    fieldId: "f",
    scopeId: "field",
    kind: "soil",
    tissue: "",
    date: "2026-03-01",
    lab: "Lab",
    method,
    depth: "",
    fileName: "",
    fileData: "",
    savedAt: "2026-03-01T00:00:00.000Z",
    results: [{ nutrient, value, unit, method, rangeText }],
  }], 2026, null);
  return rows.find((row) => row.nutrient === nutrient)?.level ?? "";
}

test("FGL nitrate N 12.2 ppm against 1.8-3.6 is LOW on read and Plan", () => {
  const read = readRow("Nitrogen", "0.56", "lbs/1000 ft", "1.8-3.6");
  assert.ok(Math.abs(read.ppm - 12.2) < 0.5);
  assert.equal(read.flag, "LOW");
  assert.equal(classifySoil({ nutrient: "N", value: 0.56, unit: "lbs/1000 ft", method: "", rangeText: "1.8-3.6" }).level, "Low");
  assert.equal(planLevel("N", "0.56", "lbs/1000 ft", "1.8-3.6", ""), "Low");
});

test("FGL sulfate is LOW", () => {
  const read = readRow("Sulfur", "6.44", "lbs/1000 ft", "20-40");
  assert.equal(read.flag, "LOW");
  assert.equal(planLevel("S", "6.44", "lbs/1000 ft", "20-40", ""), "Low");
});

test("Logan K 288.5 ppm against desired 384 lbs/acre is HIGH on both", () => {
  const read = readRow("K", "577", "lbs/acre", "desired 384", "Logan Labs");
  assert.ok(Math.abs(read.ppm - 288.5) < 1);
  assert.equal(read.flag, "HIGH");
  assert.equal(classifySoil({ nutrient: "K", value: 577, unit: "lbs/acre", method: "Logan Labs", rangeText: "desired 384" }).level, "High");
  assert.equal(planLevel("K", "577", "lbs/acre", "desired 384", "Logan Labs"), "High");
});

test("Logan Mg is HIGH on both", () => {
  const read = readRow("Mg", "727", "lbs/acre", "desired 355", "Logan Labs");
  assert.ok(Math.abs(read.ppm - 363.5) < 1);
  assert.equal(read.flag, "HIGH");
  assert.equal(planLevel("Mg", "727", "lbs/acre", "desired 355", "Logan Labs"), "High");
});

test("Logan P flag matches on both", () => {
  const read = readRow("P", "40", "lbs/acre", "desired 100", "Logan Labs");
  const plan = planLevel("P", "40", "lbs/acre", "desired 100", "Logan Labs");
  const soil = classifySoil({ nutrient: "P", value: 40, unit: "lbs/acre", method: "Logan Labs", rangeText: "desired 100" }).level;
  assert.equal(read.flag === "LOW" ? "Low" : read.flag === "HIGH" ? "High" : "Fine", soil);
  assert.equal(soil, plan);
});

test("Dellavalle is Sample 1 of 36", () => {
  const samples = [];
  for (let n = 1; n <= 18; n++) samples.push({ label: String(n), nutrients: [{ field: "pH", value: "7.1", unit: "", method: "" }] });
  for (let n = 1; n <= 18; n++) samples.push({ label: String(n), nutrients: [{ field: "pH", value: "7.4", unit: "", method: "" }] });
  const read = combineLabReads([{ labName: "Provost & Pritchard Consulting Group", samples }], "soil");
  assert.equal(read.samples.length, 36);
  assert.equal(printedLabName("Provost & Pritchard\nLaboratory Report"), "Provost & Pritchard");
  assert.equal(printedLabName("Fruit Growers Laboratory\nFGL\nwww.fglinc.com"), "FGL");
});
