import type { LabReport } from "@/lib/field/plan-evidence";
import { tissueUnit } from "../field/lab-read.ts";
import { canonNutrientKey } from "./keys.ts";
import { rangeBounds } from "./ranges.ts";
import type { LabSheet } from "./engine.ts";

/** Penn State Mehlich-3 P chart: ≤30 below, 31–50 optimum, then above. */
function pennStateP(report: LabReport, value: number, rangeText: string): string {
  if (rangeBounds(rangeText) || /optimum|adequate|sufficient|normal/i.test(rangeText)) return rangeText;
  const who = `${report.lab || ""} ${report.fileName || ""} ${report.method || ""}`;
  if (!/pennsylvania|penn state|agricultural analytical/i.test(who)) return rangeText;
  if (value <= 30) return "Below Optimum";
  if (value <= 50) return "Optimum";
  return "Above Optimum";
}

export function reportToSheet(report: LabReport): LabSheet {
  const values: LabSheet["values"] = {};
  for (const r of report.results ?? []) {
    const key = canonNutrientKey(r.nutrient);
    if (!key) continue;
    const num = parseFloat(r.value);
    if (Number.isFinite(num)) {
      const rangeText = key === "P" && report.kind !== "tissue" ? pennStateP(report, num, r.rangeText?.trim() || "") : (r.rangeText?.trim() || "");
      values[key] = {
        value: num,
        unit: key === "pH" ? "" : report.kind === "tissue" ? tissueUnit(key, r.unit || "") : (r.unit || "ppm"),
        ...(rangeText ? { rangeText } : {}),
        ...(r.method ? { method: r.method } : {}),
      };
    }
  }
  return {
    id: report.id,
    name: report.lab || "Sample",
    lab: report.lab?.trim() ?? "",
    type: report.kind === "tissue" ? "petiole" : "soil",
    date: report.date,
    stage: report.timing || (report.tissue === "petiole" ? "Petiole" : "Soil"),
    variety: "",
    sampleNum: report.sampleId,
    file: report.fileName,
    values,
    pH: values.pH?.value ?? values.PH?.value ?? null,
  };
}