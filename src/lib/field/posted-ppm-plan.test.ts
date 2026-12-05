import assert from "node:assert/strict";
import test from "node:test";
import { blankField } from "./doc.ts";
import { saveReport, type LabReport } from "./plan-evidence.ts";
import { seasonTable } from "./season-plan.ts";

function memory() {
  const store = new Map<string, string>();
  const localStorage = {
    getItem: (key: string) => (store.has(key) ? store.get(key)! : null),
    setItem: (key: string, value: string) => { store.set(key, String(value)); },
    removeItem: (key: string) => { store.delete(key); },
    clear: () => { store.clear(); },
    key: (index: number) => [...store.keys()][index] ?? null,
    get length() { return store.size; },
  };
  Object.defineProperty(globalThis, "localStorage", { value: localStorage, configurable: true });
  Object.defineProperty(globalThis, "window", { value: { localStorage, dispatchEvent: () => true }, configurable: true });
}

function planFromPosted(input: { nutrient: string; value: number; unit: string; method?: string } | { nutrient: string; value: number; unit: string; method?: string }[]) {
  memory();
  const doc = blankField({
    id: "f", name: "Block", rows: 1, vinesPerRow: 1, vineFt: 6, rowFt: 10, headlandFt: 0,
    lat: 33.4, lon: -112, weatherZip: "85001", now: "2026-11-08T12:00:00.000Z",
  });
  doc.acresOverride = 1;
  const list = Array.isArray(input) ? input : [input];
  const method = list.find((row) => row.method)?.method ?? "";
  const report: LabReport = {
    id: "posted",
    fieldId: "f",
    scopeId: "field",
    kind: "soil",
    tissue: "",
    date: "2026-03-01",
    lab: "Logan",
    method,
    depth: "",
    fileName: "",
    fileData: "",
    results: list.map((row) => ({ nutrient: row.nutrient, value: String(row.value), unit: row.unit, method: row.method ?? method })),
    savedAt: "2026-03-01T00:00:00.000Z",
  };
  saveReport(report);
  const table = seasonTable(doc, "field", 2026);
  const posted = (nutrient: string) => list.find((row) => row.nutrient === nutrient)?.value;
  const basis = (nutrient: string) => table.find((row) => row.nutrient === nutrient)?.plan.basis ?? "";
  return {
    ppm: list[0]?.value,
    basis: basis(list[0]?.nutrient ?? ""),
    P: { ppm: posted("P"), basis: basis("P") },
    K: { ppm: posted("K"), basis: basis("K") },
  };
}

test("Plan uses posted common ppm and never shows lab method not matched", () => {
  const plan = planFromPosted({ nutrient: "K", value: 288.5, unit: "ppm", method: "Mehlich-3" });
  assert.equal(plan.ppm, 288.5);
  assert.ok(!plan.basis.includes("method not matched"));
  assert.equal(plan.basis, "Soil says high · ×0");
});

test("Logan P and K use posted ppm", () => {
  const plan = planFromPosted([
    { nutrient: "P", value: 253.5, unit: "ppm", method: "Mehlich-3" },
    { nutrient: "K", value: 288.5, unit: "ppm", method: "Mehlich-3" },
    { nutrient: "Ca", value: 1800, unit: "ppm", method: "Mehlich-3" },
    { nutrient: "Mg", value: 363.5, unit: "ppm", method: "Mehlich-3" },
    { nutrient: "S", value: 12, unit: "ppm", method: "Mehlich-3" },
  ]);
  assert.equal(plan.P.ppm, 253.5);
  assert.equal(plan.K.ppm, 288.5);
  for (const basis of [plan.P.basis, plan.K.basis, plan.basis]) {
    assert.ok(!basis.includes("method not matched"));
  }
  const full = planFromPosted([
    { nutrient: "Ca", value: 1800, unit: "ppm" },
    { nutrient: "Mg", value: 363.5, unit: "ppm" },
    { nutrient: "S", value: 12, unit: "ppm" },
  ]);
  assert.ok(!full.basis.includes("not matched"));
});
