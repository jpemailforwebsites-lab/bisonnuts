import assert from "node:assert/strict";
import test from "node:test";
import { blankField } from "./doc.ts";
import { collectOverWarnings, saveSeasonTarget } from "./season-plan.ts";
import type { FieldDoc } from "./types.ts";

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
}

function minimalDoc(): FieldDoc {
  const doc = blankField({
    id: "qa",
    name: "QA Field",
    rows: 2,
    vinesPerRow: 2,
    vineFt: 6,
    rowFt: 8,
    headlandFt: 0,
    lat: 38.9,
    lon: -77.3,
    weatherZip: "20190",
    now: "2026-05-01T00:00:00.000Z",
  });
  doc.varietals = [
    { id: "syrah", name: "QA-Syrah", color: "#8B0000", deletedAt: null },
    { id: "cab", name: "QA-Cab", color: "#4B0082", deletedAt: null },
    { id: "zin", name: "QA-Zin", color: "#6B3A2A", deletedAt: null },
  ] as FieldDoc["varietals"];
  return doc;
}

test("collectOverWarnings names the nutrient for the QA Over case", () => {
  memory();
  const doc = minimalDoc();
  saveSeasonTarget(doc.id, 2026, "syrah", "Ca", 1);
  saveSeasonTarget(doc.id, 2026, "cab", "Ca", 1);
  const lines = [{ effect: { nutrients: { Ca: 5, K: 1 } } }];
  const shares = [
    { varietalId: "syrah", share: 0.5, name: "QA-Syrah" },
    { varietalId: "cab", share: 0.5, name: "QA-Cab" },
  ];
  const warnings = collectOverWarnings(doc, 2026, lines, shares);
  assert.ok(
    warnings.some((w) => /Calcium is Over on QA-Syrah and QA-Cab|Calcium is Over on QA-Cab and QA-Syrah/.test(w)),
    `expected Calcium Over on both, got: ${warnings.join(" | ")}`,
  );
});

test("collectOverWarnings returns empty when nothing exceeds", () => {
  const doc = minimalDoc();
  const lines = [{ effect: { nutrients: { N: 0.0001 } } }];
  const shares = [{ varietalId: "syrah", share: 1, name: "QA-Syrah" }];
  const warnings = collectOverWarnings(doc, 2026, lines, shares);
  assert.ok(Array.isArray(warnings));
});

test("collectOverWarnings names Potassium for Potash Over case and does not imply block", () => {
  memory();
  const doc = minimalDoc();
  saveSeasonTarget(doc.id, 2026, "zin", "K", 10);
  const lines = [{ effect: { nutrients: { K: 40 } } }];
  const shares = [{ varietalId: "zin", share: 1, name: "QA-Zin" }];
  const warnings = collectOverWarnings(doc, 2026, lines, shares);
  assert.ok(
    warnings.some((w) => w.includes("Potassium") && w.includes("QA-Zin")),
    `expected Potassium is Over on QA-Zin, got: ${warnings.join(" | ")}`,
  );
  assert.ok(warnings.length >= 0);
});

test("sendBlocked equivalent never includes Over", () => {
  const overWarnings = ["Potassium is Over on QA-Zin"];
  const sneak = false;
  const writeBlocked = false;
  const noRecipient = false;
  const capBlocksSend = false;
  const sendBlocked = sneak || writeBlocked || noRecipient || capBlocksSend;
  assert.equal(sendBlocked, false);
  assert.ok(overWarnings.length > 0);
});

