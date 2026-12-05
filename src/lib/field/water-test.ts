import type { JarTestEntry, NitrateUnits, WaterSourceType, WaterTest } from "./types.ts";
import { NITRATE_UNITS, WATER_SOURCE_TYPES } from "./types.ts";
import { isDateOnly } from "./units.ts";

const SOURCE = new Set<string>(WATER_SOURCE_TYPES);
const UNITS = new Set<string>(NITRATE_UNITS);

const OPTIONAL_NUM = [
  "ph",
  "ecDsM",
  "tdsPpm",
  "bicarbonateMeq",
  "carbonateMeq",
  "boronPpm",
  "chloridePpm",
  "sodiumPpm",
  "sar",
  "nh4nPpm",
  "calcium",
  "magnesium",
  "sulfate",
] as const;

function text(value: unknown, max: number): string {
  if (typeof value !== "string") return "";
  return value.trim().slice(0, max);
}

function num(value: unknown): number | undefined {
  if (typeof value !== "number" || !Number.isFinite(value)) return undefined;
  return value;
}

function concUnit(value: unknown): "meq/L" | "ppm" | undefined {
  return value === "meq/L" || value === "ppm" ? value : undefined;
}

function cleanJars(raw: unknown): JarTestEntry[] | undefined {
  if (!Array.isArray(raw)) return undefined;
  const out: JarTestEntry[] = [];
  for (const row of raw) {
    if (!row || typeof row !== "object") continue;
    const item = row as Partial<JarTestEntry>;
    if (typeof item.date !== "string" || !isDateOnly(item.date)) continue;
    const source = text(item.source, 80);
    const products = text(item.products, 200);
    if (!source || !products) continue;
    if (item.passed !== true && item.passed !== false) continue;
    out.push({ date: item.date, source, products, passed: item.passed });
  }
  return out.length ? out : undefined;
}

/** Required fields only. Optional suitability numbers are copied when they are finite. No bands. */
export function cleanWaterTest(raw: Partial<WaterTest> | null | undefined): WaterTest | null {
  if (!raw || typeof raw.id !== "string" || !raw.id.trim() || raw.id.length > 80) return null;
  if (typeof raw.date !== "string" || !isDateOnly(raw.date)) return null;
  if (typeof raw.sourceType !== "string" || !SOURCE.has(raw.sourceType)) return null;
  const sourceName = text(raw.sourceName, 80);
  if (!sourceName) return null;
  const nitrate = num(raw.nitratePpm);
  if (nitrate == null || nitrate < 0) return null;
  const units: NitrateUnits = raw.nitrateUnits === "NO3" || raw.nitrateUnits === "NO3-N" ? raw.nitrateUnits : "NO3-N";
  const next: WaterTest = {
    id: raw.id.trim(),
    date: raw.date,
    sourceType: raw.sourceType as WaterSourceType,
    sourceName,
    nitratePpm: nitrate,
    nitrateUnits: units,
  };
  const lab = text(raw.labName, 80);
  if (lab) next.labName = lab;
  if (raw.method === "lab" || raw.method === "meter") next.method = raw.method;
  const note = text(raw.note, 200);
  if (note) next.note = note;
  for (const key of OPTIONAL_NUM) {
    const value = num(raw[key]);
    if (value != null) next[key] = value;
  }
  if (raw.picked === true) next.picked = true;
  if (raw.chlorideUnit === "meq/L" || raw.chlorideUnit === "ppm") next.chlorideUnit = raw.chlorideUnit;
  if (raw.sodiumUnit === "meq/L" || raw.sodiumUnit === "ppm") next.sodiumUnit = raw.sodiumUnit;
  const calciumUnit = concUnit(raw.calciumUnit);
  const magnesiumUnit = concUnit(raw.magnesiumUnit);
  const sulfateUnit = concUnit(raw.sulfateUnit);
  if (calciumUnit) next.calciumUnit = calciumUnit;
  if (magnesiumUnit) next.magnesiumUnit = magnesiumUnit;
  if (sulfateUnit) next.sulfateUnit = sulfateUnit;
  const jars = cleanJars(raw.jarTests);
  if (jars) next.jarTests = jars;
  return next;
}

export function waterTestIssues(raw: Partial<WaterTest> | null | undefined): string | null {
  if (!raw?.id || raw.id.length > 80) return "That water test is missing an id.";
  if (typeof raw.date !== "string" || !isDateOnly(raw.date)) return "Pick the sample date.";
  if (typeof raw.sourceType !== "string" || !SOURCE.has(raw.sourceType)) return "Pick a source.";
  if (!text(raw.sourceName, 80)) return "Name the well or district.";
  if (typeof raw.nitratePpm !== "number" || !Number.isFinite(raw.nitratePpm) || raw.nitratePpm < 0) return "Enter nitrate.";
  if (raw.nitrateUnits !== "NO3-N" && raw.nitrateUnits !== "NO3") return "Pick NO3-N or NO3.";
  if (raw.method != null && raw.method !== "lab" && raw.method !== "meter") return "Method is lab or meter.";
  for (const key of OPTIONAL_NUM) {
    const value = raw[key];
    if (value == null || value === ("" as unknown)) continue;
    if (typeof value !== "number" || !Number.isFinite(value)) return "Check the numbers.";
  }
  if (raw.chlorideUnit != null && raw.chlorideUnit !== "meq/L" && raw.chlorideUnit !== "ppm") return "Check the chloride unit.";
  if (raw.sodiumUnit != null && raw.sodiumUnit !== "meq/L" && raw.sodiumUnit !== "ppm") return "Check the sodium unit.";
  if (raw.calciumUnit != null && raw.calciumUnit !== "meq/L" && raw.calciumUnit !== "ppm") return "Check the calcium unit.";
  if (raw.magnesiumUnit != null && raw.magnesiumUnit !== "meq/L" && raw.magnesiumUnit !== "ppm") return "Check the magnesium unit.";
  if (raw.sulfateUnit != null && raw.sulfateUnit !== "meq/L" && raw.sulfateUnit !== "ppm") return "Check the sulfate unit.";
  return null;
}

/** Older books have no tests. Invalid rows are left out; stored optional numbers are not clamped. */
export function normalizeWaterTests(raw: unknown): WaterTest[] {
  if (!Array.isArray(raw)) return [];
  const out: WaterTest[] = [];
  for (const row of raw) {
    const next = cleanWaterTest(row as Partial<WaterTest>);
    if (next) out.push(next);
  }
  out.sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : a.id < b.id ? -1 : 1));
  return out;
}

/** A blank entry is absent. A typed 0 is kept. Anything that is not a number is left for the form to reject. */
export function blankWaterNumber(text: string): number | undefined {
  const trimmed = text.trim();
  if (!trimmed) return undefined;
  const next = Number(trimmed);
  return Number.isFinite(next) ? next : Number.NaN;
}

export const JAR_LOG_EMPTY = "No jar tests yet";
export const JAR_LOG_ADD = "+ Add jar test";

/** Water test opens on the entry form. An empty season is a blank form, not a dash. */
export function waterSheetModel(input: { tests: number; jars: number; writable: boolean }): {
  body: "form";
  save: boolean;
  dash: false;
  jarEmpty: string;
  jarAdd: string;
} {
  return {
    body: "form",
    save: input.writable,
    dash: false,
    jarEmpty: input.jars === 0 ? JAR_LOG_EMPTY : "",
    jarAdd: input.writable ? JAR_LOG_ADD : "",
  };
}
