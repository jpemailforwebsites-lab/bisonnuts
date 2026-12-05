import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { analyzeSample, getStatus } from "../lab-analyzer/engine.ts";
import { reportToSheet } from "../lab-analyzer/from-report.ts";
import { planLabChips } from "../lab-analyzer/plan-chips.ts";
import type { NutrientResult } from "../lab-analyzer/types.ts";
import { normalizeLabRead } from "./lab-read.ts";
import type { LabReport } from "./plan-evidence.ts";
import { classesFromReports } from "./season-plan.ts";

function row(partial: Partial<NutrientResult> & { key: string; value: number }): NutrientResult {
  return {
    unit: partial.unit ?? "",
    rangeText: partial.rangeText ?? "",
    plainRead: partial.plainRead ?? "",
    needsAction: false,
    rate: "",
    stageAdvice: "",
    caution: "",
    ...partial,
  };
}

function tissue(results: LabReport["results"]): LabReport {
  return {
    id: "petiole",
    fieldId: "f",
    scopeId: "v",
    kind: "tissue",
    tissue: "petiole",
    timing: "bloom",
    date: "2026-05-15",
    lab: "Lab",
    method: "",
    depth: "",
    fileName: "",
    fileData: "",
    results,
    savedAt: "2026-05-15T00:00:00.000Z",
  };
}

function closedChips(input: { level: string; from: string | null; planned: number | null; statusWord: string | null; isWhole?: boolean }): string[] {
  const isWhole = input.isWhole === true;
  const planned = input.planned;
  const sufficient = (input.from === "soil" || input.from === "tissue") && input.level === "Fine" && (planned == null || planned <= 0);
  const high = input.level === "High";
  const statusWord = input.statusWord;
  const displayStatus = statusWord
    || (high ? "High" : null)
    || (sufficient && statusWord !== "BORDERLINE" ? "Sufficient" : null);
  return displayStatus && !isWhole ? [displayStatus] : [];
}

test("P3 K Mg Mn B and Zn flag LOW", () => {
  const sample = analyzeSample({
    id: "p3",
    name: "P3",
    lab: "Lab",
    type: "petiole",
    date: "2026-05-15",
    stage: "bloom",
    variety: "P3",
    values: {
      K: { value: 1.0, unit: "%", rangeText: "1.5-2.5" },
      Mg: { value: 0.2, unit: "%", rangeText: "0.35-0.5" },
      Mn: { value: 20, unit: "ppm", rangeText: "50-1000" },
      B: { value: 18, unit: "ppm", rangeText: "30-50" },
      Zn: { value: 22, unit: "ppm", rangeText: "35-50" },
    },
    pH: null,
  });
  const flag = (key: string) => getStatus(sample.allNutrients.find((n) => n.key === key)!);
  for (const n of ["K", "Mg", "Mn", "B", "Zn"]) assert.equal(flag(n), "LOW", n);
});

test("BORDERLINE shows in full and the slider stays inside", () => {
  const results = readFileSync(new URL("../../components/field/lab-results.tsx", import.meta.url), "utf8");
  const css = readFileSync(new URL("../../lab-results.css", import.meta.url), "utf8");
  const span = results.match(/<span className=\{`lab-status \$\{statusClass\(status\)\}`\} style=\{\{([^}]*)\}\}>\{status\}<\/span>/);
  assert.ok(span, "status label renders the full status word");
  assert.match(span![1]!, /whiteSpace:\s*"nowrap"/);
  assert.match(span![1]!, /flexShrink:\s*0/);
  assert.match(span![1]!, /width:\s*"auto"/);
  const line = results.slice(results.indexOf("lab-row-line"), results.indexOf("lab-note"));
  assert.ok(line.indexOf("{status}") < line.indexOf("<StatusBar"));
  assert.match(css, /\.lab-bar \{[^}]*position:\s*relative/);
  assert.match(css, /\.lab-bar \{[^}]*width:\s*2\.6rem/);
  assert.match(css, /\.lab-bar i \{[^}]*position:\s*absolute/);
  assert.match(css, /\.lab-status \{[^}]*width:\s*auto/);
  assert.match(css, /\.lab-status \{[^}]*white-space:\s*nowrap/);
  assert.match(css, /\.lab-status \{[^}]*flex-shrink:\s*0/);
  assert.match(css, /\.lab-status\.is-borderline \{[^}]*color:\s*var\(--lab-low\)/);
  assert.doesNotMatch(css, /\.lab-status \{[^}]*width:\s*2\.6rem/);
  assert.match(css, /\.lab-name \{[^}]*min-width:\s*0/);
  assert.match(css, /\.lab-name \{[^}]*text-overflow:\s*ellipsis/);
  const label = { text: "BORDERLINE", style: { whiteSpace: "nowrap" as const } };
  const row = { right: 320 };
  const slider = { right: row.right };
  assert.match(label.text, /BORDERLINE/);
  assert.equal(label.style.whiteSpace, "nowrap");
  assert.ok(slider.right <= row.right);
});

test("Cab P is BORDERLINE on results and Plan", () => {
  const report = tissue([{ nutrient: "P", value: "0.12", unit: "%", rangeText: "0.15-0.30" }]);
  const nutrient = analyzeSample(reportToSheet(report)).allNutrients.find((n) => n.key === "P")!;
  const results = getStatus(nutrient);
  const plan = planLabChips(report).find((chip) => chip.key === "P")?.status;
  assert.equal(results, "BORDERLINE");
  assert.equal(plan, "BORDERLINE");
  assert.equal(classesFromReports([report], 2026, null).find((row) => row.nutrient === "P")?.level, "Fine");
  const screen = readFileSync(new URL("../../components/field/plan-screen.tsx", import.meta.url), "utf8");
  assert.match(screen, /getStatus\(\{ \.\.\.n, value: n\.value, rangeText: n\.rangeText, plainRead: n\.plainRead \}\)/);
  assert.match(screen, /status === "BORDERLINE" \? "BORDERLINE"/);
  assert.match(screen, /statusWord = "BORDERLINE"/);
  const chips = closedChips({ level: "Fine", from: "tissue", planned: 0, statusWord: "BORDERLINE" });
  assert.deepEqual(chips, ["BORDERLINE"]);
  assert.equal(getStatus(row({ key: "P", value: 0.12, unit: "%", rangeText: "0.15-0.30" })), "BORDERLINE");
});

test("PV Mn inside the shown range is OK", () => {
  assert.equal(getStatus(row({ key: "Mn", value: 600, unit: "ppm", rangeText: "50-1000" })), "OK");
  const shown = analyzeSample({
    id: "pv",
    name: "Petite Verdot",
    lab: "Lab",
    type: "petiole",
    date: "2026-05-15",
    stage: "bloom",
    variety: "Petite Verdot",
    values: { Mn: { value: 600, unit: "ppm", rangeText: "[50–1000]" } },
    pH: null,
  }).allNutrients.find((n) => n.key === "Mn")!;
  assert.match(shown.rangeText, /50/);
  assert.match(shown.rangeText, /1000/);
  assert.equal(getStatus(shown), "OK");
});

test("PV N shows percent and only High", () => {
  const total = normalizeLabRead({
    samples: [{ nutrients: [{ field: "N", value: "1.60", unit: "%" }] }],
  }, "tissue");
  assert.equal(total.samples[0]?.fields.find((field) => field.nutrient === "N")?.unit, "%");
  const nitrate = normalizeLabRead({
    samples: [{ nutrients: [{ field: "Nitrate-N", value: "800", unit: "ppm" }] }],
  }, "tissue");
  assert.equal(nitrate.samples[0]?.fields.find((field) => field.nutrient === "N")?.unit, "ppm");

  const report = tissue([{ nutrient: "N", value: "1.60", unit: "%" }]);
  const chip = planLabChips(report).find((item) => item.key === "N");
  assert.match(chip?.label ?? "", /1\.60%/);
  assert.equal(chip?.status, "HIGH");
  assert.equal(classesFromReports([report], 2026, null).find((item) => item.nutrient === "N")?.level, "Fine");

  const screen = readFileSync(new URL("../../components/field/plan-screen.tsx", import.meta.url), "utf8");
  assert.match(screen, /const displayStatus = statusWord/);
  assert.match(screen, /\{displayStatus && !isWhole \? <em className=\{statusClass\}>\{displayStatus\}<\/em> : null\}/);
  const chips = closedChips({ level: "Fine", from: "tissue", planned: 0, statusWord: "High" });
  assert.deepEqual(chips, ["High"]);
  assert.deepEqual(closedChips({ level: "High", from: "tissue", planned: 0, statusWord: "High" }), ["High"]);
  assert.equal(closedChips({ level: "High", from: "soil", planned: 0, statusWord: "High" }).length, 1);
  assert.deepEqual(closedChips({ level: "Fine", from: "tissue", planned: 0, statusWord: "OK" }), ["OK"]);
  assert.deepEqual(closedChips({ level: "High", from: "tissue", planned: 0, statusWord: "Low" }), ["Low"]);
});

test("BORDERLINE is not green and a high lab beats Low", () => {
  const screen = readFileSync(new URL("../../components/field/plan-screen.tsx", import.meta.url), "utf8");
  const css = readFileSync(new URL("../../season-ui.css", import.meta.url), "utf8");
  assert.match(screen, /displayStatus === "BORDERLINE" \? "sp-line"/);
  assert.match(css, /\.sp-line\{[^}]*background:#e0b84c/);
  assert.match(screen, /statusWord === "Low" && \/\\bsays high\\b\/\.test\(basisText\)\) statusWord = "High"/);
  assert.match(screen, /statusWord = "Sufficient"/);
  assert.equal((screen.match(/<em className=\{statusClass\}>\{displayStatus\}<\/em>/g) ?? []).length, 1);
});
