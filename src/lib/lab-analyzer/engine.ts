import { displayRange, rangeBounds } from "./ranges.ts";
import { canonNutrientKey } from "./keys.ts";
import { tissueUnit } from "../field/lab-read.ts";
import { flag } from "../field/lab-units.ts";
import { bloomDiagnostic } from "../field/grape-metrics.ts";
import { K_SOIL_HIGH_PPM } from "../field/soil-class.ts";
import type { BudgetAmount, LabSheet, LabValue, NutrientResult, SheetAnalysis } from "./types.ts";
import { MEDIUM_VIGOR_N_LB_AC, PROVISIONAL_N_LB_PER_AC } from "../field/season-plan.ts";

export type { BudgetAmount, LabSheet, NutrientResult, SheetAnalysis } from "./types";

const PREFERRED = ["N", "K", "P", "Ca", "Mg", "Mn", "Fe", "Cu", "B", "Zn", "S"];

const NAMES: Record<string, string> = {
  N: "Nitrogen",
  P: "Phosphorus",
  K: "Potassium",
  Ca: "Calcium",
  Mg: "Magnesium",
  Mn: "Manganese",
  Fe: "Iron",
  Cu: "Copper",
  B: "Boron",
  Zn: "Zinc",
  S: "Sulfur",
};

export function nutrientName(key: string): string {
  return NAMES[key] || key;
}

export function shortNote(text: string): string {
  const clean = text.replace(/\s+/g, " ").trim();
  if (!clean) return "";
  const sentence = clean.split(/(?<=\.)\s/)[0] ?? clean;
  return sentence.trim();
}

function spanBounds(range: string): { lo: number; hi: number } | null {
  const dash = rangeBounds(range);
  if (dash) return dash;
  const to = range.match(/(\d+(?:\.\d+)?)\s+to\s+(\d+(?:\.\d+)?)/i);
  if (!to) return null;
  const lo = Number(to[1]);
  const hi = Number(to[2]);
  if (!Number.isFinite(lo) || !Number.isFinite(hi)) return null;
  return { lo, hi };
}

function pdfFlag(raw: string): "LOW" | "HIGH" | null {
  const t = raw.trim().toLowerCase().replace(/^\[+/, "");
  if (/^(?:below optimum|low|deficient)\b/.test(t)) return "LOW";
  if (/^(?:above optimum|high|excessive)\b/.test(t)) return "HIGH";
  return null;
}

export function getStatus(n: NutrientResult): "LOW" | "OK" | "HIGH" | "BORDERLINE" {
  const read = (n.plainRead || "").toLowerCase();
  const printed = n.rangeText || "";
  const text = `${read} ${printed}`.toLowerCase();
  const bounds = spanBounds(printed) ?? spanBounds(read);
  if (/below optimum/.test(text)) return "LOW";
  if (/above optimum/.test(text)) return "HIGH";
  if (/borderline|questionable|marginal/.test(read)) return "BORDERLINE";
  if (/borderline|questionable|marginal/.test(printed.toLowerCase())) return "BORDERLINE";
  const percentUnitEarly = (n.unit || "").toLowerCase().replace(/\s+/g, "");
  if (n.key === "P" && (percentUnitEarly === "%" || percentUnitEarly === "percent" || percentUnitEarly === "pct") && n.value >= 0.1 && n.value < 0.15) {
    const earlyBounds = rangeBounds(n.rangeText || "");
    const insidePrinted = earlyBounds != null && n.value >= earlyBounds.lo && n.value <= earlyBounds.hi;
    if (!insidePrinted) return "BORDERLINE";
  }
  const levelWord = (raw: string) => {
    const t = raw.trim().toLowerCase();
    if (/^(?:vl|very low|moderately low|low|l)$/.test(t)) return "LOW" as const;
    if (/^(?:vh|very high|moderately high|high|h|excessive)$/.test(t)) return "HIGH" as const;
    return null;
  };
  const marked = levelWord(printed) || levelWord(read);
  if (marked) return marked;
  {
    const bounds = rangeBounds(n.rangeText || "");
    if (bounds && n.value >= bounds.lo && n.value <= bounds.hi) return "OK";
  }
  const fromText = text.match(/desired[^\d]{0,40}(\d+(?:\.\d+)?)/);
  const desired = n.desired ?? (fromText ? Number(fromText[1]) : null);
  const bandText = (text: string) => text.replace(/[\[\]\s]/g, "").replace(/-/g, "–");
  const fallbackBand = bounds != null && [
    displayRange(n.key, "soil", "Soil"),
    displayRange(n.key, "petiole", "bloom"),
    displayRange(n.key, "petiole", "Petiole"),
    displayRange(n.key, "petiole", "veraison"),
  ].some((band) => !!band && bandText(printed) === bandText(band));
  // A base-saturation band (2–5, 60–70) is not a mass range for K or Ca.
  const satOnMass = (n.key === "K" || n.key === "Ca" || n.key === "Mg") && bounds != null && bounds.hi <= 100 && bounds.hi - bounds.lo <= 40 && n.value > bounds.hi * 4;
  const percentUnit = (n.unit || "").toLowerCase().replace(/\s+/g, "");
  const percentN = n.key === "N" && (percentUnit === "%" || percentUnit === "percent" || percentUnit === "pct");
  const shownRange = n.rangeText || (percentN ? "0.9-1.3" : "");
  const band = rangeBounds(shownRange) ?? bounds;
  {
    const bounds = rangeBounds(n.rangeText || "");
    const saturation = /sat/i.test(n.key) || percentUnit === "%" || percentUnit === "percent" || percentUnit === "pct";
    if (saturation && bounds) {
      if (n.value > bounds.hi) return "HIGH";
      if (n.value < bounds.lo) return "LOW";
    }
  }
  if (band && !satOnMass) {
    if (n.value > band.hi) return "HIGH";
    if (n.value < band.lo) return "LOW";
    return "OK";
  }
  // A desired number wins over the word "desired" and over a display-only band.
  if (desired != null && Number.isFinite(desired) && (!bounds || fallbackBand || satOnMass)) {
    return flag(n.value, desired, desired);
  }
  const unit = (n.unit || "").toLowerCase().replace(/\s+/g, "");
  if (percentN && (!bounds || fallbackBand)) {
    const nBand = rangeBounds(n.rangeText || "0.9-1.3");
    if (nBand) {
      if (n.value > nBand.hi) return "HIGH";
      if (n.value < nBand.lo) return "LOW";
      return "OK";
    }
  }
  if (n.key === "Mn" && (unit === "ppm" || unit === "mg/kg" || unit === "") && n.value >= 300 && (!bounds || fallbackBand)) return "HIGH";
  const flagged = pdfFlag(printed) || pdfFlag(read);
  if (flagged) return flagged;
  if (/optimum|adequate|sufficient|normal/.test(read) && !/below|above/.test(read)) return "OK";
  if (!bounds && /optimum|adequate|sufficient|normal/.test(printed.toLowerCase()) && !/below optimum|above optimum/.test(printed.toLowerCase())) return "OK";
  if (/\b(?:high|excessive)\b/.test(read) && !/above optimum/.test(read)) return "HIGH";
  if (/\b(?:low|deficient)\b/.test(read) && !/below optimum/.test(read)) return "LOW";
  if (bounds && !satOnMass) return flag(n.value, bounds.lo, bounds.hi);
  return "OK";
}

/** Printed petiole words. Questionable stays off Deficient. */
export function petioleStatus(label: string): "LOW" | "OK" | "HIGH" | "BORDERLINE" {
  const text = label.toLowerCase();
  if (/questionable|borderline|marginal/.test(text)) return "BORDERLINE";
  if (/deficient|low/.test(text)) return "LOW";
  if (/excessive|high/.test(text)) return "HIGH";
  return "OK";
}

export function noteFor(n: NutrientResult): string {
  const status = getStatus(n);
  if (n.key === "Cu" && status === "HIGH" && n.value > 15) return "Likely left over from copper sprays, not the vine. No copper needed.";
  if (n.key === "Zn" && status === "HIGH" && n.value > 50) return "Likely from fungicide sprays. No zinc needed.";
  if (n.key === "N" && status === "LOW") {
    return `Vines need it for leaves and growth. ${n.rate || "Add 10–25 lb N per acre, bud break to bloom."} Too much delays ripening.`;
  }
  if (status === "HIGH") return "above range";
  if (status === "LOW") return "below range";
  if (status === "OK") return "within range";
  let note = shortNote(n.plainRead);
  if (n.rate) note += ` ${n.rate}`;
  if (n.stageAdvice) note += ` ${n.stageAdvice}`;
  if (n.caution) note += ` ${n.caution.split(".")[0]}.`;
  return note.replace(/\s+/g, " ").trim();
}

export function nextStep(key: string, n: NutrientResult | undefined, budgetVal: BudgetAmount): string {
  if (!n) return "";
  if (n.stageAdvice) return n.stageAdvice.replace(/\.$/, "");
  if (typeof budgetVal === "string" && /10-25|10–25/.test(budgetVal)) return "Apply at bloom or post-harvest";
  if (key === "K") return "Apply after harvest";
  if (key === "N") return "Apply early or post-harvest";
  return "See season notes";
}

function readOf(key: string, value: number, lo: number, hi: number): { plainRead: string; needsAction: boolean; rate: string; stageAdvice: string; caution: string } {
  if (value > hi) {
    if (key === "Cu" && value > 15) {
      return { plainRead: "appears high from copper sprays", needsAction: false, rate: "", stageAdvice: "", caution: "" };
    }
    if (key === "Zn" && value > 50) {
      return { plainRead: "appears high from fungicide sprays", needsAction: false, rate: "", stageAdvice: "", caution: "" };
    }
    return { plainRead: "appears high", needsAction: false, rate: "", stageAdvice: "", caution: "" };
  }
  if (value < lo) {
    if (key === "N") {
      return {
        plainRead: "low",
        needsAction: true,
        rate: "Add 10–25 lb N per acre, bud break to bloom.",
        stageAdvice: "Apply early or post-harvest",
        caution: "Too much delays ripening.",
      };
    }
    if (key === "K") {
      return { plainRead: "low", needsAction: true, rate: "", stageAdvice: "Apply after harvest", caution: "" };
    }
    return { plainRead: "low", needsAction: true, rate: "", stageAdvice: "", caution: "" };
  }
  return { plainRead: "within range", needsAction: false, rate: "", stageAdvice: "", caution: "" };
}

export type LabBudgetContext = { vigor?: string | null; irrigation?: string | null };

/** The number Plan's season table uses for nitrogen. Medium vigor is 17.5, not a second rate. */
export function planNeededN(input: LabBudgetContext = {}): number {
  if (input.vigor === "vigorous") return 0;
  if (input.vigor === "medium") return MEDIUM_VIGOR_N_LB_AC;
  return PROVISIONAL_N_LB_PER_AC;
}

export function labNeededN(input: LabBudgetContext = {}, level?: "LOW" | "OK" | "HIGH" | "BORDERLINE"): number {
  if (level === "HIGH") return 0;
  if (level === "LOW") return 20;
  return planNeededN(input);
}

function budgetOf(n: NutrientResult, ctx: LabBudgetContext): BudgetAmount | null {
  if (n.key === "N") return labNeededN(ctx, getStatus(n));
  if (n.rate.trim()) return n.rate.trim();
  return null;
}

function sameRange(a: string, b: string): boolean {
  const norm = (text: string) => text.replace(/[\[\]\s]/g, "").replace(/-/g, "–");
  const left = norm(a);
  return left.length > 0 && left === norm(b);
}

/** A printed petiole band on a soil row is not a soil range. Nitrate 20–50 is the petiole band. */
function petioleRange(key: string, printed: string): boolean {
  if (key === "N" && sameRange(printed, "20–50")) return true;
  return sameRange(printed, displayRange(key, "petiole", "bloom"))
    || sameRange(printed, displayRange(key, "petiole", "veraison"));
}

function bracketRange(printed: string | undefined, fallback: string): string {
  const raw = printed?.trim() ?? "";
  if (!raw || !rangeBounds(raw)) return fallback;
  return raw.startsWith("[") ? raw : `[${raw}]`;
}

function valueOf(values: LabSheet["values"], key: string): LabValue | undefined {
  if (values[key] && Number.isFinite(values[key].value)) return values[key];
  for (const rawKey of Object.keys(values)) {
    if (canonNutrientKey(rawKey) !== key) continue;
    const raw = values[rawKey];
    if (raw && Number.isFinite(raw.value)) return raw;
  }
  return undefined;
}

export function analyzeSample(sample: LabSheet, ctx: LabBudgetContext = {}): SheetAnalysis {
  const type = sample.type === "soil" ? "soil" : "petiole";
  const stage = sample.stage || (type === "soil" ? "Soil" : "Petiole");
  const keys = [...new Set(Object.keys(sample.values).map((key) => canonNutrientKey(key)))].filter((key) => key);
  keys.sort((a, b) => {
    const ia = PREFERRED.indexOf(a);
    const ib = PREFERRED.indexOf(b);
    if (ia === -1 && ib === -1) return a.localeCompare(b);
    if (ia === -1) return 1;
    if (ib === -1) return -1;
    return ia - ib;
  });
  const allNutrients: NutrientResult[] = [];
  for (const key of keys) {
    const raw = valueOf(sample.values, key);
    if (!raw) continue;
    const unit = (raw.unit || "").toLowerCase().replace(/\s+/g, "");
    const ppmFamily = unit === "ppm" || unit === "mg/kg" || unit === "";
    const percent = unit === "%" || unit === "percent" || unit === "pct";
    const alien = !ppmFamily && !percent;
    const word = (raw.rangeText || "").trim();
    const numeric = rangeBounds(word);
    const satBand = type === "soil" && (key === "K" || key === "Ca" || key === "Mg") && numeric != null && numeric.hi <= 100 && numeric.hi - numeric.lo <= 40 && raw.value > numeric.hi * 4;
    const rating = !satBand && !numeric && /optimum|adequate|sufficient|normal|deficient|questionable|excessive|borderline|marginal|desired|(?:very\s+)?(?:low|high)|^[lmh]$|^v[lh]$/i.test(word);
    const methodRange = !alien && !rating && type === "soil" && !raw.rangeText
      ? (key === "P" && /olsen|^o\s*-?\s*p$/i.test(raw.method ?? "") ? "[6–8]"
        : key === "K" && /ammonium acetate|nh4\s*-?\s*oac/i.test(raw.method ?? "") ? `[100–${K_SOIL_HIGH_PPM}]`
        : "")
      : "";
    const printed = satBand ? "" : (type === "soil" && raw.rangeText && petioleRange(key, raw.rangeText) ? "" : raw.rangeText);
    const fallback = satBand || alien || rating ? "" : (methodRange || displayRange(key, type, type === "soil" ? "Soil" : stage));
    const rangeText = alien || rating ? (printed?.trim() || word) : bracketRange(printed, fallback);
    const own = !rating ? rangeBounds(printed || "") : null;
    const bounds = alien || rating
      ? own
      : (rangeBounds(rangeText) ?? rangeBounds(fallback) ?? { lo: 0, hi: Number.POSITIVE_INFINITY });
    let read = bounds
      ? readOf(key, raw.value, bounds.lo, bounds.hi)
      : { plainRead: word || printed?.trim() || "", needsAction: false, rate: "", stageAdvice: "", caution: "" };
    const levelWord = `${word} ${printed || ""}`.toLowerCase();
    if (/questionable|borderline|marginal/.test(levelWord)) read = { ...read, plainRead: levelWord };
    else if (type === "petiole" && key === "P" && !/deficient|excessive|low|high|optimum|adequate|desired/.test(levelWord)) {
      const when = stage.toLowerCase().includes("veraison") ? "veraison" : stage.toLowerCase().includes("bloom") || stage.toLowerCase() === "petiole" ? "bloom" : "other";
      const diag = bloomDiagnostic({ analyte: "P", value: raw.value, window: when, unit: percent ? "percent" : unit });
      if (diag.band === "Questionable") read = { ...read, plainRead: "questionable" };
    }
    const desiredHit = `${word} ${raw.method ?? ""} ${printed || ""}`.match(/desired[^\d]{0,40}(\d+(?:\.\d+)?)/i);
    const desired = desiredHit ? Number(desiredHit[1]) : null;
    const printedDash = rangeBounds(word);
    const shownRange = desired != null && Number.isFinite(desired) && !printedDash
      ? (/desired/i.test(rangeText) ? rangeText : `desired ${desired}`)
      : rangeText;
    allNutrients.push({
      key,
      value: raw.value,
      unit: key === "pH" ? "" : type === "soil" ? (raw.unit || "ppm") : tissueUnit(key, raw.unit || ""),
      rangeText: shownRange,
      ...read,
      ...(desired != null && Number.isFinite(desired) && !printedDash ? { desired } : {}),
    });
  }
  const soil: Record<string, BudgetAmount> = {};
  for (const n of allNutrients) {
    if (!n.needsAction) continue;
    const amt = budgetOf(n, ctx);
    if (amt == null) continue;
    soil[n.key] = amt;
  }
  return { allNutrients, budget: { soil } };
}
