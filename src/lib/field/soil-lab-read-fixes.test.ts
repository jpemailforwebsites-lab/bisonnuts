import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { getStatus } from "../lab-analyzer/engine.ts";
import { budgetBlocks, reportQuery } from "./data-reports.ts";
import { blankField } from "./doc.ts";
import { extractLabLayout } from "./soil-pdf.ts";
import { combineLabReads, parsePositionedLab, printedReportDate, provenLocalRead } from "./lab-read.ts";
import { planFact, formatPlanShown } from "./season-plan.ts";

async function layoutOf(file: URL) {
  const worker = await import("pdfjs-dist/legacy/build/pdf.worker.min.mjs") as { WorkerMessageHandler?: unknown };
  const host = globalThis as { pdfjsWorker?: { WorkerMessageHandler?: unknown } };
  if (worker.WorkerMessageHandler) host.pdfjsWorker = { WorkerMessageHandler: worker.WorkerMessageHandler };
  return extractLabLayout(readFileSync(file).buffer);
}

function status(value: number, range: string, key = "Base sat") {
  return getStatus({
    key,
    value,
    unit: "%",
    rangeText: range,
    plainRead: "",
    needsAction: false,
    rate: "",
    stageAdvice: "",
    caution: "",
  });
}

test("Done without Add to plan warns Not added to plan", () => {
  const results = readFileSync(new URL("../../components/field/lab-results.tsx", import.meta.url), "utf8");
  assert.match(results, /Not added to plan/);
  assert.match(results, /if \(props\.onAddToPlan && !added\.current\)/);
  assert.match(results, /onClick=\{requestDone\}>Done/);
  assert.match(results, /onClick=\{\(\) => props\.onDone\(\)\}>Close/);
  assert.match(results, /onClick=\{\(\) => setLeaveAsk\(false\)\}>Cancel/);
  const add = results.slice(results.indexOf("className=\"lab-add\""), results.indexOf("Add to plan</button>") + 20);
  assert.match(add, /added\.current = true/);
});

test("aa25 is Sample 1 of 36", () => {
  const samples = [];
  for (let page = 1; page <= 2; page++) {
    for (let n = 1; n <= 18; n++) {
      samples.push({ page, label: String(n), depth: n % 2 ? "0-1" : "1-2", nutrients: [{ field: "pH", value: "7.5", unit: "", method: "" }] });
    }
  }
  const read = combineLabReads([{ samples }], "soil");
  assert.equal(read.samples.length, 36);
  const screen = readFileSync(new URL("../../components/field/soil-lab-import.tsx", import.meta.url), "utf8");
  assert.match(screen, /Sample \{sampleIndex \+ 1\} of \{samples\.length\}/);
});

test("2014 page keeps 12 site samples", () => {
  const samples = [];
  for (let site = 1; site <= 9; site++) {
    for (const depth of ["0-1'", "1-2'"]) {
      samples.push({
        page: 2,
        label: `Site ${site}`,
        depth,
        nutrients: [{ field: "pH", value: "7.9", unit: "", method: "" }, { field: "K", value: "393", unit: "mg/kg", method: "" }, { field: "Ca", value: "14.3", unit: "meq/l", method: "" }],
      });
    }
  }
  const read = combineLabReads([
    { samples: [{ label: "Field - 1", depth: "0-1'", nutrients: [{ field: "pH", value: "7.9", unit: "", method: "" }] }] },
    { samples },
  ], "soil");
  const sites = read.samples.filter((sample) => /Site [1-6]/.test(sample.label));
  assert.equal(sites.length, 12);
});

test("Report date fills", async () => {
  const aa25 = (await layoutOf(new URL("./fixtures/labs/dellavalle-aquamarine-soil.pdf", import.meta.url))).text;
  const r4657 = (await layoutOf(new URL("./fixtures/labs/lab2.pdf", import.meta.url))).text;
  assert.equal(printedReportDate(aa25), "10/15/2018");
  assert.equal(printedReportDate(r4657), "11/11/2026");
  assert.equal(printedReportDate("Date Reported: 11/11/2026\nDate Received: 11/9/2026\n"), "11/11/2026");
  assert.equal(printedReportDate("DATE OF REPORT:\n04/30/04\n"), "04/30/04");
});

test("Check shows N lb/a and both CEC", async () => {
  const laid = await layoutOf(new URL("./fixtures/labs/lab2.pdf", import.meta.url));
  const read = provenLocalRead(laid.items, "soil");
  assert.ok(read);
  const values = (names: string[]) => {
    const hits = (read?.samples ?? []).flatMap((sample) => sample.fields).filter((row) => names.includes(row.field) && row.value.trim());
    const out: string[] = [];
    for (const hit of hits) if (!out.includes(hit.value.trim())) out.push(hit.value.trim());
    return out.join(" / ");
  };
  const screen = `N lb/a ${values(["N lb/a"])}\nCEC ${values(["CEC"])}`;
  assert.match(screen, /N lb\/a 1/);
  assert.match(screen, /CEC 13\.0 \/ 11\.6/);
  const source = readFileSync(new URL("../../components/field/soil-lab-import.tsx", import.meta.url), "utf8");
  assert.match(source, /\{nRow \? <p>N lb\/a \{nRow\.value\} \{nRow\.unit\}<\/p> : null\}/);
  assert.match(source, /\{cRow \? <p>CEC \{cRow\.value\} \{cRow\.unit\}<\/p> : null\}/);
});

test("Base saturation flags outside the range", async () => {
  assert.equal(status(24.55, "10-20", "Mg"), "HIGH");
  assert.equal(status(6, "2-5", "K"), "HIGH");
  const laid = await layoutOf(new URL("./fixtures/labs/logan-labs-kearns-2023.pdf", import.meta.url));
  const read = parsePositionedLab(laid.items, "soil");
  const row = (field: string) => read?.samples[0]?.fields.find((item) => item.field === field);
  const mg = row("Base sat Mg");
  const k = row("Base sat K");
  assert.equal(mg?.value, "24.55");
  assert.equal(k?.value, "6.00");
  assert.equal(status(Number(mg?.value), mg?.rangeText || "", "Base sat Mg"), "HIGH");
  assert.equal(status(Number(k?.value), k?.rangeText || "", "Base sat K"), "HIGH");
});

test("Reports match Plan and stay inside", () => {
  const plan = (nutrient: "Mg" | "Fe", from: "tissue" | "soil") => {
    const fact = planFact({
      nutrient, crop: "wine", own: null, level: "Low", from,
      yieldTons: 3, yieldLabel: "3 t/ac", yieldKnown: true,
    });
    return fact.basis === "No sourced rate" ? "0" : formatPlanShown(fact.lbPerAc, nutrient);
  };
  const reports = readFileSync(new URL("./data-reports.ts", import.meta.url), "utf8");
  const planScreen = readFileSync(new URL("../../components/field/plan-screen.tsx", import.meta.url), "utf8");
  assert.match(reports, /budget: print\(figures\.planned\)/);
  assert.match(reports, /applied: print\(figures\.applied\)/);
  assert.doesNotMatch(reports, /row\.plan\.basis === "No sourced rate" \? "0"/);
  assert.match(planScreen, /fact\.basis === "No sourced rate"\s*\?\s*"0"/);
  assert.equal(plan("Mg", "tissue"), "0");
  assert.equal(plan("Fe", "soil"), "0");
  const doc = blankField({
    id: "f", name: "Block", rows: 2, vinesPerRow: 2, vineFt: 6, rowFt: 10, headlandFt: 0,
    lat: 33.4, lon: -112, weatherZip: "85001", now: "2026-06-01T12:00:00.000Z",
  });
  const blocks = budgetBlocks(reportQuery({ doc, scopeId: "field", season: 2026, today: "2026-06-01" }));
  assert.equal(blocks[0]?.rows.find((row) => row.nutrient === "N")?.budget, "10");
  const ui = readFileSync(new URL("../../components/field/data-reports.tsx", import.meta.url), "utf8");
  const span = ui.match(/<span style=\{\{[^}]*paddingRight:\s*16[^}]*\}\}>\{name\}<\/span>/);
  assert.ok(span, "left column keeps 16px inside the row");
  assert.match(ui, /paddingRight: 16 \}\}>Left<\/span>/);
  assert.match(ui, /paddingRight: 16 \}\}>\{row\.left\}/);
});
