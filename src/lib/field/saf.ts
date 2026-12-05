/**
 * Soil application factors for the Plan unfold.
 * The stock table is not used here. Best and Avoid come from pH group, then flags.
 */
import type { Nutrient } from "./budget.ts";
import { toPpm } from "./lab-units.ts";
import { classifySoil, ecCompareLine, saltyWarning, SODIC_WARNING, K_SOIL_HIGH_PPM } from "./soil-class.ts";
import type { ChlorosisObs, FreeLime } from "./types.ts";

export type PhGroup = "Acid" | "Neutral" | "Alkaline";
export type Flag = "Salty" | "Sodic" | "Hard water" | "High B" | "High K";
export type FlagStatus = "Yes" | "No" | "Unknown";
export type FlagSet = Record<Flag, FlagStatus>;
export type PhColumn = PhGroup | "Unknown";

export type SafRow = { nutrient: string; value: string; unit: string; method?: string; rangeText?: string; extract?: string };

export const FLAG_ORDER: readonly Flag[] = ["Salty", "Sodic", "Hard water", "High B", "High K"];

const NUTRIENTS = ["N", "P", "K", "Ca", "Mg", "S", "Zn", "B", "Mn", "Fe", "Cu"] as const;

const ALIAS: Record<string, string> = {
  n: "N", nitrogen: "N", nitraten: "N", no3n: "N",
  p: "P", phosphorus: "P",
  k: "K", potassium: "K", k2o: "K",
  ca: "Ca", calcium: "Ca",
  mg: "Mg", magnesium: "Mg",
  s: "S", sulfur: "S", sulphur: "S",
  zn: "Zn", zinc: "Zn",
  b: "B", boron: "B",
  mn: "Mn", manganese: "Mn",
  fe: "Fe", iron: "Fe",
  cu: "Cu", copper: "Cu",
  ph: "pH",
  ece: "EC", ec: "EC", solublesalts: "EC",
  cl: "Cl", chloride: "Cl",
  sar: "SAR",
  esp: "ESP",
};

export function phGroup(pH: number | null): PhGroup {
  if (pH == null || !Number.isFinite(pH)) return "Neutral";
  if (pH < 6.5) return "Acid";
  if (pH > 7.5) return "Alkaline";
  return "Neutral";
}

/** Free lime (fizz positive, or low/medium/high in the top 6 in) is Alkaline. Missing pH with no free-lime record is Unknown, not Neutral. None does not make the column Alkaline. */
export function phColumn(pH: number | null, fizzPositive: boolean | null, freeLime?: FreeLime | null): PhColumn {
  if (freeLime === "low" || freeLime === "medium" || freeLime === "high") return "Alkaline";
  if (freeLime == null && fizzPositive === true) return "Alkaline";
  if (pH == null || !Number.isFinite(pH)) return "Unknown";
  return phGroup(pH);
}

const FREE_LIME_LEVELS: readonly FreeLime[] = ["none", "low", "medium", "high"];

export function newestFreeLime(reports: readonly { date?: string; savedAt?: string; archived?: boolean; kind?: string; freeLime?: unknown }[]): FreeLime | null {
  const hits = reports.filter((row) => !row.archived && (row.kind == null || row.kind === "soil") && FREE_LIME_LEVELS.includes(row.freeLime as FreeLime));
  hits.sort((a, b) => (b.date || b.savedAt || "").localeCompare(a.date || a.savedAt || ""));
  const level = hits[0]?.freeLime;
  return FREE_LIME_LEVELS.includes(level as FreeLime) ? level as FreeLime : null;
}

type WaterIn = WaterChem | null;

export type ConcUnit = "meq/L" | "ppm";
export type EcExtract = "paste" | "1:1" | "1:2" | "2:1";

export type SoilProbe = {
  ece?: number;
  ecExtract?: EcExtract;
  cl?: number;
  clUnit?: ConcUnit;
  sar?: number;
  esp?: number;
  b?: number;
  k?: number;
};

/** Water chemistry for the flags. Hard water uses HCO3, pH, and Ca, Mg, or SO4. */
export type WaterChem = {
  hco3?: number;
  pH?: number;
  ca?: number;
  caUnit?: ConcUnit;
  mg?: number;
  mgUnit?: ConcUnit;
  so4?: number;
  so4Unit?: ConcUnit;
  ecDsM?: number;
  chloridePpm?: number;
  chlorideUnit?: ConcUnit;
  sodiumPpm?: number;
  sodiumUnit?: ConcUnit;
  sar?: number;
  boronPpm?: number;
  sourceName?: string;
  date?: string;
  bSource?: string;
  bDate?: string;
  sarSource?: string;
  sarDate?: string;
};

const CL_PPM_PER_MEQ = 35.45;

function finite(value: number | undefined): number | null {
  return typeof value === "number" && Number.isFinite(value) ? value : null;
}

function numText(value: number): string {
  const rounded = Math.round((value + Number.EPSILON) * 100) / 100;
  return String(rounded);
}

/** Omitted unit is meq/L. ppm is converted before the cutoff. */
export function soilClMeq(value: number | null | undefined, unit?: string): number | null {
  if (typeof value !== "number" || !Number.isFinite(value)) return null;
  const u = (unit ?? "meq/L").trim().toLowerCase().replace(/\s+/g, "");
  if (u === "ppm" || u === "mg/l" || u === "mg/kg") return value / CL_PPM_PER_MEQ;
  if (u === "meq/l" || u === "meq" || u === "") return value;
  return null;
}

function clUnitOf(unit: string | undefined): ConcUnit | undefined {
  const u = (unit ?? "").trim().toLowerCase().replace(/\s+/g, "");
  if (u === "ppm" || u === "mg/l" || u === "mg/kg") return "ppm";
  if (u === "meq/l" || u === "meq") return "meq/L";
  return undefined;
}

function dilutionOf(text: string): "1:1" | "1:2" | "2:1" | null {
  const s = text.toLowerCase();
  if (/1\s*:\s*1\b|1\s*to\s*1\b/.test(s)) return "1:1";
  if (/1\s*:\s*2\b|1\s*to\s*2\b/.test(s)) return "1:2";
  if (/2\s*:\s*1\b|2\s*to\s*1\b/.test(s)) return "2:1";
  return null;
}

/** paste, saturated, or unmarked scores. 1:1, 1:2, and 2:1 do not. */
export function scoreableEce(soil: SoilProbe): number | null {
  const picked = (soil.ecExtract ?? "").toLowerCase();
  if (picked === "1:1" || picked === "1:2" || picked === "2:1") return null;
  return finite(soil.ece);
}

const ION_PPM_PER_MEQ = { ca: 20, mg: 12.15, so4: 48 } as const;

/** Omitted unit is meq/L. ppm is divided before the 2.5 check. */
function ionMeq(value: number | undefined, unit: ConcUnit | undefined, ppmPerMeq: number): { present: boolean; meq: number | null } {
  if (value == null) return { present: false, meq: null };
  if (typeof value !== "number" || !Number.isFinite(value)) return { present: true, meq: null };
  if (unit === "ppm") return { present: true, meq: value / ppmPerMeq };
  return { present: true, meq: value };
}

function hardStatus(water: WaterIn): FlagStatus {
  if (!water) return "Unknown";
  const hco3 = finite(water.hco3);
  const pH = finite(water.pH);
  const ca = ionMeq(water.ca, water.caUnit, ION_PPM_PER_MEQ.ca);
  const mg = ionMeq(water.mg, water.mgUnit, ION_PPM_PER_MEQ.mg);
  const so4 = ionMeq(water.so4, water.so4Unit, ION_PPM_PER_MEQ.so4);
  const pairTrip = hco3 != null && pH != null && hco3 >= 2 && pH > 7.5;
  const ionTrip = [ca, mg, so4].some((ion) => ion.meq != null && ion.meq > 2.5);
  if (pairTrip || ionTrip) return "Yes";
  if (hco3 == null || pH == null) return "Unknown";
  if ((ca.present && ca.meq == null) || (mg.present && mg.meq == null) || (so4.present && so4.meq == null)) return "Unknown";
  return "No";
}

type Side = "Yes" | "No" | "Unknown" | "absent";

function mergeSides(a: Side, b: Side): FlagStatus {
  if (a === "Yes" || b === "Yes") return "Yes";
  if (a === "Unknown" || b === "Unknown") return "Unknown";
  if (a === "No" || b === "No") return "No";
  return "Unknown";
}

function waterChloride(water: WaterIn): { present: boolean; trips: boolean; excess: number; text: string } {
  const blank = { present: false, trips: false, excess: 0, text: "" };
  if (!water) return blank;
  const value = finite(water.chloridePpm);
  if (value == null) return blank;
  if ((water.chlorideUnit ?? "ppm") === "meq/L") {
    return { present: true, trips: value > 4, excess: (value - 4) / 4, text: `water Cl ${numText(value)} meq/L` };
  }
  return { present: true, trips: value > 140, excess: (value - 140) / 140, text: `water Cl ${numText(value)} ppm` };
}

export type BloomLevel = "Low" | "Fine" | "High";

/** Bloom petiole K. Adequate is the existing 1.5–2.5 band: Fine inside it, High above it. */
export function bloomPetioleKLevel(percent: number | null | undefined): BloomLevel | null {
  if (typeof percent !== "number" || !Number.isFinite(percent)) return null;
  if (percent < 1.5) return "Low";
  if (percent > 2.5) return "High";
  return "Fine";
}

/** Bloom petiole Mg. Low is below 0.35. Fine is through 0.5. */
export function bloomPetioleMgLevel(percent: number | null | undefined): BloomLevel | null {
  if (typeof percent !== "number" || !Number.isFinite(percent)) return null;
  if (percent < 0.35) return "Low";
  if (percent <= 0.5) return "Fine";
  return "High";
}

export function bloomPetiolePercent(
  reports: readonly { kind?: string; tissue?: string; timing?: string; archived?: boolean; date?: string; savedAt?: string; results?: readonly { nutrient: string; value: string; unit: string }[] }[],
  nutrient: "K" | "Mg",
): number | null {
  const hits = reports.filter((row) => !row.archived && row.kind === "tissue" && row.tissue === "petiole" && row.timing === "bloom");
  hits.sort((a, b) => (b.date || b.savedAt || "").localeCompare(a.date || a.savedAt || ""));
  for (const report of hits) {
    for (const result of report.results ?? []) {
      if (canon(result.nutrient) !== nutrient) continue;
      const unit = result.unit.trim().toLowerCase();
      if (unit !== "%" && unit !== "percent" && unit !== "pct") continue;
      const n = Number(result.value);
      if (Number.isFinite(n)) return n;
    }
  }
  return null;
}

export function petioleKMgRatio(kPct: number | null | undefined, mgPct: number | null | undefined): number | null {
  if (typeof kPct !== "number" || typeof mgPct !== "number") return null;
  if (!Number.isFinite(kPct) || !Number.isFinite(mgPct) || !(mgPct > 0)) return null;
  return kPct / mgPct;
}

function ratioText(ratio: number): string {
  const rounded = Math.round((ratio + Number.EPSILON) * 10) / 10;
  return Number.isInteger(rounded) ? String(rounded) : rounded.toFixed(1);
}

/** Flag on the K row when petiole K:Mg is above 5:1. At 5:1 it is not. */
export function kMgFlagLine(kPct: number | null | undefined, mgPct: number | null | undefined): string {
  const ratio = petioleKMgRatio(kPct, mgPct);
  if (ratio == null || !(ratio > 5)) return "";
  return `K:Mg ${ratioText(ratio)}:1`;
}

/** High K plus a Low petiole Mg. Holds K and names Mg. */
export function kHoldLine(highK: boolean, mgLevel: BloomLevel | null | undefined, kPct: number | null | undefined, mgPct: number | null | undefined): string {
  if (!highK || mgLevel !== "Low") return "";
  const ratio = petioleKMgRatio(kPct, mgPct);
  if (ratio == null) return "Hold K, add Mg.";
  return `K:Mg ${ratioText(ratio)}:1, hold K, add Mg.`;
}

export function flags(soil: SoilProbe, water: WaterIn, bloomK?: BloomLevel | null): FlagSet {
  const ece = scoreableEce(soil);
  const cl = soilClMeq(soil.cl, soil.clUnit);
  const sar = finite(soil.sar);
  const esp = finite(soil.esp);
  const b = finite(soil.b);
  const k = finite(soil.k);
  const soilParts = (ece != null ? 1 : 0) + (cl != null ? 1 : 0);
  const soilTrip = (ece != null && ece > 1.5) || (cl != null && cl > 5);
  const soilSide: Side = soilParts === 0 ? "absent" : soilTrip ? "Yes" : soilParts === 2 ? "No" : "Unknown";
  const wec = water ? finite(water.ecDsM) : null;
  const wcl = waterChloride(water);
  const waterParts = (wec != null ? 1 : 0) + (wcl.present ? 1 : 0);
  const waterTrip = (wec != null && wec > 1) || wcl.trips;
  const waterSide: Side = waterParts === 0 ? "absent" : waterTrip ? "Yes" : waterParts === 2 ? "No" : "Unknown";
  const waterSar = water ? finite(water.sar) : null;
  const sodicTrip = (sar != null && sar > 13) || (esp != null && esp > 15) || (waterSar != null && waterSar > 13);
  const sodic: FlagStatus = sodicTrip ? "Yes" : sar != null && esp != null ? "No" : "Unknown";
  const waterB = water ? finite(water.boronPpm) : null;
  const highB: FlagStatus = (b != null && b >= 1) || (waterB != null && waterB >= 1) ? "Yes" : b == null ? "Unknown" : "No";
  const bloomHigh = bloomK === "Fine" || bloomK === "High";
  const highK: FlagStatus = (k != null && k > K_SOIL_HIGH_PPM) || bloomHigh ? "Yes" : k == null ? "Unknown" : "No";
  return { Salty: mergeSides(soilSide, waterSide), Sodic: sodic, "Hard water": hardStatus(water), "High B": highB, "High K": highK };
}

/** The factor that tripped Salty. Empty when Salty is not Yes. */
export function saltyDetail(soil: SoilProbe, water: WaterIn): string {
  const hits: { excess: number; text: string }[] = [];
  const ece = scoreableEce(soil);
  if (ece != null && ece > 1.5) hits.push({ excess: (ece - 1.5) / 1.5, text: `soil ECe ${numText(ece)}` });
  const cl = soilClMeq(soil.cl, soil.clUnit);
  if (cl != null && cl > 5) hits.push({ excess: (cl - 5) / 5, text: `soil Cl ${numText(cl)} meq/L` });
  const wec = water ? finite(water.ecDsM) : null;
  if (wec != null && wec > 1) hits.push({ excess: (wec - 1) / 1, text: `water EC ${numText(wec)}` });
  const wcl = waterChloride(water);
  if (wcl.trips) hits.push({ excess: wcl.excess, text: wcl.text });
  if (!hits.length) return "";
  hits.sort((a, b) => b.excess - a.excess);
  return hits[0]!.text;
}

export function carriedSodium(water: WaterIn): { value: number; unit: ConcUnit } | null {
  if (!water) return null;
  const value = finite(water.sodiumPpm);
  if (value == null) return null;
  return { value, unit: water.sodiumUnit ?? "ppm" };
}

export function highBoronDetail(soilB: number | null | undefined, water: WaterIn): string {
  const soil = finite(soilB ?? undefined);
  const waterB = water ? finite(water.boronPpm) : null;
  const soilYes = soil != null && soil >= 1;
  const waterYes = waterB != null && waterB >= 1;
  if (!soilYes && !waterYes) return "";
  if (waterYes && (!soilYes || waterB! >= soil!)) {
    const name = (water?.bSource || water?.sourceName || "water").trim() || "water";
    return `${name} ${numText(waterB!)} ppm`;
  }
  return `soil ${numText(soil!)} ppm`;
}

/** High B blocks every boron product. A Low petiole does not lift it. */
export function boronRowLine(highB: FlagStatus, detail: string, _petioleLow: boolean): string {
  if (highB !== "Yes" || !detail) return "";
  return `High B (${detail}): no boron.`;
}

function isYes(marks: FlagSet, flag: Flag): boolean {
  return marks[flag] === "Yes";
}

type Pair = { best: string; avoid: string };

const TABLE: Record<string, Record<PhGroup, Pair>> = {
  N: {
    Acid: { best: "Calcium nitrate or urea. Ammonium forms acidify further.", avoid: "Ammonium sulfate" },
    Neutral: { best: "Urea, CAN, or calcium nitrate.", avoid: "" },
    Alkaline: { best: "Ammonium sulfate or urea.", avoid: "" },
  },
  P: {
    Acid: { best: "Rock phosphate OK here only. MAP/DAP, phosphoric acid also fine.", avoid: "" },
    Neutral: { best: "MAP/DAP pre-plant. Phosphoric acid or APP in drip.", avoid: "" },
    Alkaline: { best: "MAP/DAP pre-plant. Phosphoric acid in drip.", avoid: "Rock phosphate" },
  },
  K: {
    Acid: { best: "Potassium sulfate, KCl, or potassium carbonate.", avoid: "" },
    Neutral: { best: "Potassium sulfate (KCl only if low salt).", avoid: "" },
    Alkaline: { best: "Potassium sulfate or KTS.", avoid: "Potassium carbonate" },
  },
  Ca: {
    Acid: { best: "Lime if calcium is low.", avoid: "" },
    Neutral: { best: "", avoid: "Lime" },
    Alkaline: { best: "", avoid: "Lime" },
  },
  Mg: {
    Acid: { best: "Dolomite if both Mg and pH are low. Magnesium sulfate in drip.", avoid: "" },
    Neutral: { best: "Magnesium sulfate in drip.", avoid: "" },
    Alkaline: { best: "Magnesium sulfate.", avoid: "Dolomite" },
  },
  S: {
    Acid: { best: "", avoid: "Elemental sulfur" },
    Neutral: { best: "", avoid: "" },
    Alkaline: { best: "", avoid: "" },
  },
  Zn: {
    Acid: { best: "Zinc sulfate in the soil can work.", avoid: "" },
    Neutral: { best: "Zinc sulfate foliar, or a chelate in drip.", avoid: "" },
    Alkaline: { best: "Chelated zinc.", avoid: "Zinc sulfate in the soil" },
  },
  B: {
    Acid: { best: "Solubor or boric acid, a small rate.", avoid: "" },
    Neutral: { best: "Solubor, a small rate.", avoid: "" },
    Alkaline: { best: "Solubor foliar. Soil boron ties up.", avoid: "A heavy soil boron rate" },
  },
  Mn: {
    Acid: { best: "Manganese sulfate in the soil can work.", avoid: "" },
    Neutral: { best: "Manganese sulfate foliar.", avoid: "" },
    Alkaline: { best: "Manganese sulfate foliar.", avoid: "Soil manganese sulfate" },
  },
  Fe: {
    Acid: { best: "Ferrous sulfate.", avoid: "" },
    Neutral: { best: "Chelated iron.", avoid: "" },
    Alkaline: { best: "EDDHA iron chelate.", avoid: "Ferrous sulfate" },
  },
  Cu: {
    Acid: { best: "Copper sulfate, a small rate.", avoid: "" },
    Neutral: { best: "Copper sulfate, a small rate.", avoid: "" },
    Alkaline: { best: "Chelated copper, a small rate.", avoid: "A heavy copper sulfate soil rate" },
  },
};

function withAvoid(base: string, extra: string): string {
  if (!extra) return base;
  if (!base) return extra;
  if (base.toLowerCase().includes(extra.toLowerCase())) return base;
  return `${base}${base.endsWith(".") ? " " : ". "}${extra}`;
}

export type AvoidOpts = {
  chlorosis?: boolean;
  freeLime?: FreeLime | null;
  petioleMg?: BloomLevel | null;
  /** Soil pH. Dolomite is offered only when this is below 5.5. */
  pH?: number | null;
  /** Calcium classified Low. It opens a product only in the Acid column. */
  caLow?: boolean;
  /** Soil sulfate-S ppm. Total S is not this number. */
  sulfateSPpm?: number | null;
  /** True only for a saved infiltration home test. */
  infiltration?: boolean;
  /** Pre-plant arid soil. Established vines are the default. */
  preplant?: boolean;
  /** True when Olsen P is above 10. Stops the P pick. */
  pkHigh?: boolean;
  /** Saved varietal rootstock. Blank uses the 7 meq/L chloride limit. */
  rootstock?: string | null;
  /** Chloride against that rootstock. Unchecked does not stop a product. */
  chloride?: ChlorideCall;
};

/** Sulfate-S below 4 ppm. At 4 it is not Low. A total-S number is not this. */
export function sIsLow(sulfateSPpm: number | null | undefined): boolean {
  return typeof sulfateSPpm === "number" && Number.isFinite(sulfateSPpm) && sulfateSPpm < 4;
}

/** Pre-plant prints 40 lb S/ac. Established vines print a 4–8 lb reference and no rate. */
export function sulfurNeed(input: { sulfateSPpm: number | null | undefined; preplant?: boolean }): { low: boolean; lbPerAc: number | null; line: string } {
  if (!sIsLow(input.sulfateSPpm)) return { low: false, lbPerAc: null, line: "" };
  const ppm = numText(input.sulfateSPpm as number);
  if (input.preplant) return { low: true, lbPerAc: 40, line: `S low (${ppm} ppm): 40 lb S/ac pre-plant, sulfate form.` };
  return { low: true, lbPerAc: null, line: `S low (${ppm} ppm): about 4–8 lb S/ac. No corrective rate.` };
}

const SULFATE_S_NAME = /^(?:so4s|sulfates|sulphates|sulfate|sulphate)$/;

/** Soil sulfate-S only. Plain S and total S stay on total S. */
export function isSulfateSField(name: string): boolean {
  const compact = name.trim().toLowerCase().replace(/[^a-z0-9]/g, "");
  if (!compact || compact === "s" || compact.includes("total") || compact.includes("sulfur") || compact.includes("sulphur")) return false;
  return SULFATE_S_NAME.test(compact) || compact.includes("so4");
}

/** Newest soil sulfate-S ppm. A total-S row is ignored. */
export function newestSulfateSPpm(reports: readonly { kind?: string; archived?: boolean; date?: string; savedAt?: string; results?: readonly { nutrient?: string; value?: string | number; unit?: string }[] }[]): number | null {
  const ordered = reports
    .filter((report) => !report.archived && (report.kind == null || report.kind === "soil"))
    .slice()
    .sort((a, b) => (b.date || b.savedAt || "").localeCompare(a.date || a.savedAt || ""));
  for (const report of ordered) {
    for (const row of report.results ?? []) {
      if (!row.nutrient || !isSulfateSField(row.nutrient)) continue;
      const n = typeof row.value === "number" ? row.value : Number(row.value);
      if (!Number.isFinite(n)) continue;
      const unit = (row.unit ?? "").trim().toLowerCase().replace(/\s+/g, "");
      if (unit && unit !== "ppm" && unit !== "mg/kg") continue;
      return n;
    }
  }
  return null;
}

function freeLimeOn(level: FreeLime | null | undefined): boolean {
  return level === "low" || level === "medium" || level === "high";
}

function calciumChoice(group: PhGroup, marks: FlagSet, opts?: AvoidOpts): Pair {
  if (isYes(marks, "Sodic")) return { best: "Gypsum for soil structure, not for Ca or pH.", avoid: group === "Acid" ? "" : "Lime" };
  if (group === "Alkaline" && opts?.infiltration) return { best: "Gypsum for water infiltration, not a pH fix.", avoid: "Lime" };
  if (group === "Acid" && opts?.caLow) {
    const ph = opts.pH;
    const dolomite = typeof ph === "number" && Number.isFinite(ph) && ph < 5.5;
    return { best: dolomite ? "Lime. Dolomite only if pH is below 5.5." : "Lime.", avoid: "" };
  }
  if (group === "Alkaline" && opts?.caLow) return { best: "Low Ca on limey soil: not a trigger.", avoid: "Lime" };
  if (group === "Neutral" || group === "Alkaline") return { best: "", avoid: "Lime" };
  return { best: "", avoid: "" };
}

function sulfurChoice(group: PhGroup, marks: FlagSet, opts?: AvoidOpts): Pair {
  const ppm = opts?.sulfateSPpm;
  const need = sulfurNeed({ sulfateSPpm: ppm, preplant: opts?.preplant });
  const hold = typeof ppm === "number" && Number.isFinite(ppm) && ppm > 25;
  const noSulfate = hold || isYes(marks, "Salty");
  const parts: string[] = [];
  if (need.low && !noSulfate && need.line) parts.push(need.line);
  if (noSulfate) parts.push("Do not add a sulfate salt just for S.");
  if (group === "Alkaline") {
    parts.push(freeLimeOn(opts?.freeLime) ? "To lower pH, elemental sulfur: not economical." : "To lower pH only: elemental sulfur or sulfuric acid.");
  }
  return { best: parts.join(" "), avoid: group === "Acid" ? "Elemental sulfur" : "" };
}

function ureaForLime(best: string, freeLime: FreeLime | null | undefined): string {
  if (freeLime !== "low" && freeLime !== "medium" && freeLime !== "high") return best;
  return best.replace(/urea/gi, "Urea: inject or water in (free lime)");
}

export function bestAvoid(nutrient: string, group: PhGroup, marks: FlagSet, opts?: AvoidOpts): { best: string; avoid: string } {
  const base = TABLE[nutrient]?.[group] ?? { best: "", avoid: "" };
  if (nutrient === "Fe" && group === "Alkaline" && opts?.chlorosis) {
    return {
      best: "If leaves yellow: Fe-EDDHA in the drip.",
      avoid: "Fe-EDDHA only, soil or drip. Foliar FeSO4 is short-term relief, not the plan product.",
    };
  }
  if (isYes(marks, "High K") && nutrient === "K") {
    const mg = opts?.petioleMg === "Low";
    return { best: mg ? "High K: add no K. Pick Mg." : "High K: add no K.", avoid: "Potassium carbonate. Compost that contains K" };
  }
  if (isYes(marks, "Hard water") && nutrient === "P") return { best: "Phosphoric acid only, with enough acid (water pH under 6.6).", avoid: "APP. Never mix P with Ca." };
  if (isYes(marks, "High B") && nutrient === "B") return { best: "", avoid: "Solubor. Boric acid. Any B soil or foliar rate." };
  if (nutrient === "K" && opts?.chloride === "over") return { best: "K2SO4 or KTS", avoid: "KCl. CaCl2" };
  if (isYes(marks, "Salty") && nutrient === "K" && opts?.chloride !== "under") return { best: "K2SO4 or KTS", avoid: "KCl" };
  if (nutrient === "Ca") {
    const choice = calciumChoice(group, marks, opts);
    if (opts?.chloride === "over") choice.avoid = withAvoid(choice.avoid, "CaCl2");
    else if (opts?.chloride !== "under" && isYes(marks, "Salty")) choice.avoid = withAvoid(choice.avoid, "Calcium chloride");
    return choice;
  }
  if (nutrient === "Mg" && isYes(marks, "High K") && opts?.petioleMg === "Low") {
    return { best: "MgSO4", avoid: base.avoid };
  }
  if (nutrient === "N") return { best: ureaForLime(base.best, opts?.freeLime), avoid: base.avoid };
  if (nutrient === "S") return sulfurChoice(group, marks, opts);
  return base;
}

const UNCHECKED_REASON = "No soil or water test yet, so this pick is unchecked.";

/** A lab file is an upload. A typed result with no file is a manual soil field. */
export function isSoilUpload(report: { fileName?: string; fileData?: string; fileId?: string; hasFile?: boolean } | null | undefined): boolean {
  if (!report) return false;
  if (report.hasFile === true) return true;
  if (typeof report.fileId === "string" && report.fileId.trim()) return true;
  if (typeof report.fileName === "string" && report.fileName.trim()) return true;
  if (typeof report.fileData === "string" && report.fileData.trim()) return true;
  return false;
}

export type ProductPick = {
  /** Named product, or the unchecked title. */
  best: string;
  /** One reason line. Empty when the title already carries it. */
  reason: string;
  unchecked: boolean;
  /** Product and reason as one sentence, for the checked pick. */
  sentence: string;
  avoid: string;
};

function uncheckedTitle(nutrient: string): string {
  if (nutrient === "K") return "Potassium sulfate · unchecked";
  if (nutrient === "B") return "Solubor · unchecked";
  return nutrient === "Cu" ? "unchecked (no soil or water test)" : "unchecked";
}

/** Published chloride tolerance, meq/L. Grattan and Oster, via Delve. No rootstock uses 7. */
export const ROOTSTOCK_CHLORIDE_MEQ: readonly { name: string; meq: number }[] = [
  { name: "Salt Creek", meq: 26 },
  { name: "Thompson Seedless", meq: 13 },
  { name: "Cardinal", meq: 7 },
];

const CL_LIMIT_NONE = 7;

export function rootstockChlorideLimit(name: string | null | undefined): { name: string; meq: number } {
  const trimmed = (name ?? "").trim();
  const hit = ROOTSTOCK_CHLORIDE_MEQ.find((row) => row.name.toLowerCase() === trimmed.toLowerCase());
  if (hit) return { name: hit.name, meq: hit.meq };
  return { name: trimmed, meq: CL_LIMIT_NONE };
}

export type ChlorideCall = "unchecked" | "over" | "under";

function waterChlorideMeq(water: WaterChem | null): number | null {
  if (!water) return null;
  const value = finite(water.chloridePpm);
  if (value == null) return null;
  if ((water.chlorideUnit ?? "ppm") === "meq/L") return value;
  return value / CL_PPM_PER_MEQ;
}

/**
 * Soil or water chloride against the rootstock limit.
 * A missing side is not zero. Both missing is unchecked, never clear.
 * ppm is converted (ppm / 35.45) before the meq/L compare.
 */
export function chlorideCall(soil: SoilProbe, water: WaterChem | null, rootstock?: string | null): {
  status: ChlorideCall;
  meq: number | null;
  limit: number;
  name: string;
} {
  const limit = rootstockChlorideLimit(rootstock);
  const soilMeq = soilClMeq(soil.cl, soil.clUnit);
  const waterMeq = waterChlorideMeq(water);
  const values = [soilMeq, waterMeq].filter((item): item is number => item != null);
  if (values.length === 0) return { status: "unchecked", meq: null, limit: limit.meq, name: limit.name };
  const meq = Math.max(...values);
  return { status: meq > limit.meq ? "over" : "under", meq, limit: limit.meq, name: limit.name };
}

export function chloridePickLine(call: { status: ChlorideCall; limit: number; name: string }): string {
  if (call.status !== "over") return "";
  const who = call.name ? `${call.name} limit` : "limit";
  return `Potassium sulfate, not KCl, because chloride is over the ${who} (${call.limit} meq/L).`;
}

/** Soil chloride above 5 meq/L, or water chloride above 4 meq/L or 140 ppm. */
export function chlorideHigh(soil: SoilProbe, water: WaterChem | null): boolean {
  const cl = soilClMeq(soil.cl, soil.clUnit);
  if (cl != null && cl > 5) return true;
  return waterChloride(water).trips;
}

/**
 * Product plus one reason. No soil upload and no saved water test is unchecked.
 * A missing factor is not treated as zero, and a manual soil field is not a source.
 */
export function productPick(input: {
  nutrient: string;
  group: PhColumn;
  marks: FlagSet;
  soilUpload: boolean;
  water: WaterChem | null;
  soil?: SoilProbe;
  opts?: AvoidOpts;
}): ProductPick {
  if (!input.soilUpload && input.water == null) {
    const best = uncheckedTitle(input.nutrient);
    return { best, reason: UNCHECKED_REASON, unchecked: true, sentence: UNCHECKED_REASON, avoid: "" };
  }
  if (input.nutrient === "B" && isYes(input.marks, "High B")) {
    return { best: "No boron product", reason: "High B: no boron.", unchecked: false, sentence: "No boron product. High B: no boron.", avoid: "" };
  }
  if (input.nutrient === "P" && input.opts?.pkHigh) {
    return { best: "High P: add no P.", reason: "", unchecked: false, sentence: "High P: add no P.", avoid: "" };
  }
  const call = chlorideCall(input.soil ?? {}, input.water, input.opts?.rootstock);
  const opts = { ...input.opts, chloride: call.status };
  if (input.nutrient === "K" && call.status === "over" && !isYes(input.marks, "High K")) {
    const sentence = chloridePickLine(call);
    return { best: "K2SO4 or KTS", reason: sentence, unchecked: false, sentence, avoid: "KCl. CaCl2" };
  }
  const choice = input.group === "Unknown"
    ? unknownPhChoice(input.nutrient, input.marks, opts)
    : bestAvoid(input.nutrient, input.group, input.marks, opts);
  return { best: choice.best, reason: "", unchecked: false, sentence: choice.best, avoid: choice.avoid };
}

type PickReport = SafReport & { fileName?: string; fileData?: string; fileId?: string; hasFile?: boolean };

/** Soil numbers come from uploads only. A typed field is ignored. */
export function pickFromReports(input: {
  nutrient: string;
  reports: readonly PickReport[];
  water: WaterChem | null;
  opts?: AvoidOpts;
}): ProductPick {
  const uploads = input.reports.filter((row) => !row.archived && (row.kind == null || row.kind === "soil") && isSoilUpload(row));
  const read = readMerged(uploads, input.nutrient);
  const marks = flags(read.probe, input.water);
  const group = uploads.length ? phColumn(read.pH, null, null) : "Unknown";
  return productPick({
    nutrient: input.nutrient,
    group,
    marks,
    soilUpload: uploads.length > 0,
    water: input.water,
    soil: read.probe,
    opts: input.opts,
  });
}

/** A soil Fe number never opens iron. Chlorosis does. Without it, Fe stays skipped. */
export function fePlanState(input: { soilFe: number | null; chlorosis: boolean }): "open" | "skip" {
  if (input.chlorosis) return "open";
  return "skip";
}

export function fePlanCopy(state: "open" | "skip"): { basis: string; sentence: string; lbPerAc: 0 } {
  if (state === "open") {
    return { basis: "No sourced rate", sentence: "Young leaves yellow with green veins. No sourced iron rate.", lbPerAc: 0 };
  }
  return { basis: "Skip", sentence: "Crop says: no iron rate.", lbPerAc: 0 };
}

/** Names only the parts that are present. Rank 10 is 101-14 or 3309C. A higher rank, or no stored rank, does not. */
export function feRiskNote(input: {
  column: PhColumn;
  freeLime: FreeLime | null;
  hco3Meq: number | null;
  rootstock: string;
  rank: number | null;
}): string {
  if (input.column !== "Alkaline") return "";
  const lime = input.freeLime === "low" || input.freeLime === "medium" || input.freeLime === "high";
  const hco3 = typeof input.hco3Meq === "number" && Number.isFinite(input.hco3Meq) && input.hco3Meq >= 2;
  if (!lime && !hco3) return "";
  if (input.rank !== 10) return "";
  const name = input.rootstock.trim();
  if (!name) return "";
  const parts: string[] = [];
  if (lime) parts.push("free lime");
  if (hco3) parts.push(`HCO3 ${numText(input.hco3Meq!)} meq/L`);
  parts.push(`${name} rootstock`);
  return `Fe risk high: ${parts.join(", ")}.`;
}

export function cleanChlorosis(raw: unknown): ChlorosisObs | null {
  if (!raw || typeof raw !== "object") return null;
  const row = raw as { date?: unknown; yellowVeins?: unknown };
  if (row.yellowVeins !== true) return null;
  const date = typeof row.date === "string" ? row.date.trim().slice(0, 10) : "";
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return null;
  return { date, yellowVeins: true };
}

export function chlorosisOf(doc: { chlorosis?: unknown; varietals?: readonly { id: string; deletedAt?: string | null; chlorosis?: unknown }[] }, scopeId: string): ChlorosisObs | null {
  if (scopeId && scopeId !== "field") {
    const one = (doc.varietals ?? []).find((item) => item.id === scopeId && !item.deletedAt);
    return cleanChlorosis(one?.chlorosis);
  }
  return cleanChlorosis(doc.chlorosis);
}

/** Drip-only line. Broadcast and foliar are not this block. */
export function dripCaution(marks: FlagSet): string {
  if (!isYes(marks, "Hard water")) return "";
  return "Hard water: Ca nitrate not in the drip unless acidified.";
}

export type ChemTags = {
  ca?: boolean;
  sulfate?: boolean;
  phosphate?: boolean;
  fe?: boolean;
  ammonia?: boolean;
};

export function tagsSet(tags: ChemTags | null | undefined): boolean {
  if (!tags) return false;
  return !!(tags.ca || tags.sulfate || tags.phosphate || tags.fe || tags.ammonia);
}

/** Fertigation only. Untagged products are not inferred. Broadcast and foliar stay clear. */
export function dripHold(input: {
  route: "fertigation" | "broadcast" | "foliar";
  hardWater: FlagStatus;
  tags: ChemTags | null;
  acidified: boolean;
  jarPassed: boolean;
}): { state: "clear" | "blocked" | "held"; line: string } {
  if (input.route !== "fertigation" || input.hardWater !== "Yes" || !tagsSet(input.tags)) return { state: "clear", line: "" };
  const tags = input.tags!;
  if ((tags.ca || tags.ammonia || tags.phosphate) && !input.acidified) {
    return { state: "blocked", line: "Hard water: Ca nitrate not in the drip unless acidified." };
  }
  if (tags.sulfate && !input.jarPassed) return { state: "held", line: "" };
  return { state: "clear", line: "" };
}

export type TankPart = { id: string; name: string; tags: ChemTags | null };

function pairHits(a: ChemTags, b: ChemTags): boolean {
  if ((a.ca && b.sulfate) || (b.ca && a.sulfate)) return true;
  if ((a.ca && b.phosphate) || (b.ca && a.phosphate)) return true;
  if ((a.fe && b.phosphate) || (b.fe && a.phosphate)) return true;
  return false;
}

/** Split a loaded mix into injections. An untagged product is not clear to share a tank. */
export function tankPlan(parts: readonly TankPart[]): { split: boolean; line: string; groups: string[][] } {
  if (parts.length < 2) return { split: false, line: "", groups: [parts.map((part) => part.id)] };
  const groups: TankPart[][] = [];
  for (const part of parts) {
    const tagged = tagsSet(part.tags);
    let placed = false;
    if (tagged) {
      for (const group of groups) {
        if (group.every((other) => tagsSet(other.tags) && !pairHits(part.tags!, other.tags!))) {
          group.push(part);
          placed = true;
          break;
        }
      }
    }
    if (!placed) groups.push([part]);
  }
  const ids = groups.map((group) => group.map((part) => part.id));
  if (groups.length < 2) return { split: false, line: "", groups: ids };
  const named = parts.find((part) => {
    if (!tagsSet(part.tags)) return false;
    return parts.some((other) => other !== part && tagsSet(other.tags) && pairHits(part.tags!, other.tags!));
  });
  const other = named ? parts.find((part) => part !== named && tagsSet(part.tags) && pairHits(named.tags!, part.tags!)) : undefined;
  const line = named && other
    ? `${named.name} and ${other.name} can't share a tank.`
    : "Tag each product before they share a tank.";
  return { split: true, line, groups: ids };
}

export type JarEntry = { date?: string; source: string; products: string; passed: boolean };

export function jarNeedLine(product: string, source: string, entries: readonly JarEntry[]): string {
  const want = product.trim().toLowerCase();
  const src = source.trim().toLowerCase();
  const passed = entries.some((entry) => entry.passed && entry.source.trim().toLowerCase() === src && entry.products.toLowerCase().includes(want));
  if (!want || !src || passed) return "";
  return `Jar test needed: ${product} with ${source}.`;
}

/** ppm per meq/L. Omitted unit on a flag call is already meq/L. */
export function hardIonMeq(kind: "ca" | "mg" | "so4", value: number | null | undefined, unit?: ConcUnit): number | null {
  if (value == null) return null;
  return ionMeq(value, unit, ION_PPM_PER_MEQ[kind]).meq;
}

/** Both targets. The stricter one is shown. No dose and no flush. */
export function acidTarget(input: { hardWater: FlagStatus; caMeq: number | null; mgMeq: number | null }): { targets: string[]; shown: number | null; dose: null } {
  if (input.hardWater !== "Yes") return { targets: [], shown: null, dose: null };
  const high = (input.caMeq != null && input.caMeq > 2.5) || (input.mgMeq != null && input.mgMeq > 2.5);
  const targets = ["Water pH 6.6 or below for P."];
  if (high) targets.push("Water pH 5 or below when Ca or Mg is above 2.5 meq/L.");
  return { targets, shown: high ? 5 : 6.6, dose: null };
}

function canon(name: string): string {
  const compact = name.trim().toLowerCase().replace(/[^a-z0-9]/g, "");
  return ALIAS[compact] ?? name.trim();
}

function num(value: string): number | null {
  const n = Number(value);
  return Number.isFinite(n) ? n : null;
}

function ppmOf(row: SafRow, method: string): number | null {
  const n = num(row.value);
  if (n == null) return null;
  const field = canon(row.nutrient);
  const basis = `${row.nutrient} ${row.method ?? ""} ${method} ${row.rangeText ?? ""}`;
  return toPpm(n, row.unit || "", basis, field);
}

export function readSaf(rows: readonly SafRow[], method: string, nutrient: string): {
  pH: number | null;
  probe: SoilProbe;
  reading: { ppm: string; flag: "LOW" | "OK" | "HIGH" | "" } | null;
} {
  let pH: number | null = null;
  const probe: SoilProbe = {};
  let reading: { ppm: string; flag: "LOW" | "OK" | "HIGH" | "" } | null = null;
  for (const row of rows) {
    const key = canon(row.nutrient);
    const n = num(row.value);
    if (n == null) continue;
    if (key === "pH") pH = n;
    else if (key === "EC") {
      const picked = (row.extract ?? "").trim().toLowerCase();
      const ratio = picked === "paste" || picked === "saturated" || picked === "ece" ? null : dilutionOf(`${row.extract ?? ""} ${row.method ?? ""} ${method}`);
      if (!ratio) probe.ece = n;
    } else if (key === "Cl") {
      probe.cl = n;
      const unit = clUnitOf(row.unit);
      if (unit) probe.clUnit = unit;
    } else if (key === "SAR") probe.sar = n;
    else if (key === "ESP") probe.esp = n;
    else if (key === "B") probe.b = ppmOf(row, method) ?? n;
    else if (key === "K") probe.k = ppmOf(row, method) ?? n;
    if (key !== nutrient) continue;
    const ppm = ppmOf(row, method);
    if (ppm == null) continue;
    const nutrientKey = (NUTRIENTS as readonly string[]).includes(key) ? key as Nutrient : null;
    const judged = nutrientKey ? classifySoil({
      nutrient: nutrientKey,
      value: n,
      unit: row.unit || "",
      method: row.method?.trim() || method,
      rangeText: row.rangeText,
    }) : { level: null as null };
    const flag = judged.level === "High" ? "HIGH" : judged.level === "Low" ? "LOW" : judged.level === "Fine" ? "OK" : "";
    const rounded = Math.round(ppm * 100) / 100;
    reading = { ppm: String(rounded), flag };
  }
  return { pH, probe, reading };
}

/** Amount line for the unfold. No source names. Unknown does not add a stop. */
export function foldLine(nutrient: string, lbPerAc: number | null, unit: string, basis: string, marks: FlagSet): string {
  const u = unit || "lb/ac";
  const rounded = lbPerAc == null ? 0 : Math.round(lbPerAc * 100) / 100;
  const amount = `${String(rounded)} ${u}`;
  if (nutrient === "K" && isYes(marks, "High K")) return `${amount} · High K flag`;
  if (/removal/i.test(basis)) return `${amount} · crop removal`;
  if (/your target/i.test(basis)) return `${amount} · your target`;
  if (/build-up/i.test(basis)) return `${amount} · build-up`;
  if (/upkeep|enough/i.test(basis)) return `${amount} · upkeep`;
  if (/×0|\bhigh\b/i.test(basis) && !/not matched/i.test(basis)) return `${amount} · high soil`;
  return amount;
}

const PRODUCTS = [
  "Calcium nitrate",
  "Ammonium sulfate",
  "Rock phosphate",
  "Phosphoric acid",
  "Potassium sulfate",
  "Potassium carbonate",
  "Magnesium sulfate",
  "Elemental sulfur",
  "Zinc sulfate",
  "Chelated zinc",
  "Manganese sulfate",
  "Ferrous sulfate",
  "EDDHA iron chelate",
  "Chelated iron",
  "Chelated copper",
  "Copper sulfate",
  "MAP/DAP",
  "Solubor",
  "Gypsum",
  "Dolomite",
  "Lime",
  "Urea",
  "CAN",
  "APP",
  "KCl",
  "KTS",
  "boric acid",
];

function mentions(text: string): string[] {
  const lower = text.toLowerCase();
  return PRODUCTS.filter((product) => lower.includes(product.toLowerCase()));
}

function sharedProducts(bestA: string, bestB: string, avoidA: string, avoidB: string, want: "best" | "avoid"): string {
  const bestLeft = new Set(mentions(bestA).map((item) => item.toLowerCase()));
  const bestRight = new Set(mentions(bestB).map((item) => item.toLowerCase()));
  const avoidLeft = new Set(mentions(avoidA).map((item) => item.toLowerCase()));
  const avoidRight = new Set(mentions(avoidB).map((item) => item.toLowerCase()));
  const kept = PRODUCTS.filter((product) => {
    const key = product.toLowerCase();
    const onBestA = bestLeft.has(key);
    const onBestB = bestRight.has(key);
    const onAvoidA = avoidLeft.has(key);
    const onAvoidB = avoidRight.has(key);
    if ((onBestA && onAvoidB) || (onBestB && onAvoidA)) return false;
    if (onBestA !== onBestB || onAvoidA !== onAvoidB) return false;
    if (want === "best") return onBestA && onBestB;
    return onAvoidA && onAvoidB && !onBestA && !onBestB;
  });
  return kept.join(". ");
}

/** Unknown pH offers Neutral and Alkaline, and only products that agree on both sides of 7.5. */
export function unknownPhChoice(nutrient: string, marks: FlagSet, opts?: AvoidOpts): { groups: ["Neutral", "Alkaline"]; best: string; avoid: string } {
  const neutral = bestAvoid(nutrient, "Neutral", marks, opts);
  const alkaline = bestAvoid(nutrient, "Alkaline", marks, opts);
  if (neutral.best === alkaline.best && neutral.avoid === alkaline.avoid) {
    return { groups: ["Neutral", "Alkaline"], best: neutral.best, avoid: neutral.avoid };
  }
  const sharedLead = nutrient === "S" && neutral.best && alkaline.best.startsWith(neutral.best) ? neutral.best : "";
  const products = sharedProducts(neutral.best, alkaline.best, neutral.avoid, alkaline.avoid, "best");
  return {
    groups: ["Neutral", "Alkaline"],
    best: [sharedLead, products].filter(Boolean).join(" "),
    avoid: sharedProducts(neutral.best, alkaline.best, neutral.avoid, alkaline.avoid, "avoid"),
  };
}

export function flagChipText(flag: Flag, status: FlagStatus, source: { name: string; date: string } | null): string {
  if ((status === "Yes" || status === "No") && source?.name && source.date) return `${flag}: ${source.name}, ${source.date}`;
  const hole = flag === "Hard water" ? "no water test" : "no soil test";
  return `${flag}: unchecked (${hole}).`;
}

export function isCaution(status: FlagStatus): boolean {
  return status === "Unknown";
}

export type FactorName = "pH" | "EC" | "Cl" | "SAR" | "ESP" | "B" | "K";

export type FactorHit = { value: number; date: string; lab: string; latest: boolean; unit?: string };

export type SafReport = {
  date?: string;
  savedAt?: string;
  lab?: string;
  method?: string;
  archived?: boolean;
  kind?: string;
  results?: readonly SafRow[];
};

function whenOf(report: SafReport): string {
  return (report.date || report.savedAt || "").slice(0, 10);
}

function orderSoil(reports: readonly SafReport[]): SafReport[] {
  return reports
    .filter((report) => !report.archived && (report.kind == null || report.kind === "soil"))
    .slice()
    .sort((a, b) => whenOf(b).localeCompare(whenOf(a)) || (b.savedAt || "").localeCompare(a.savedAt || ""));
}

export function readMerged(reports: readonly SafReport[], nutrient: string): {
  pH: number | null;
  probe: SoilProbe;
  reading: { ppm: string; flag: "LOW" | "OK" | "HIGH" | "" } | null;
  factors: Record<FactorName, FactorHit | null>;
} {
  const ordered = orderSoil(reports);
  const newest = ordered[0] ?? null;
  const factors: Record<FactorName, FactorHit | null> = {
    pH: null, EC: null, Cl: null, SAR: null, ESP: null, B: null, K: null,
  };
  let reading: { ppm: string; flag: "LOW" | "OK" | "HIGH" | "" } | null = null;
  for (const report of ordered) {
    const one = readSaf(report.results ?? [], report.method ?? "", nutrient);
    const date = whenOf(report);
    const lab = (report.lab || "").trim() || "Lab";
    const latest = report === newest;
    const take = (name: FactorName, value: number | null | undefined, unit?: string) => {
      if (factors[name] || value == null || !Number.isFinite(value)) return;
      factors[name] = { value, date, lab, latest, ...(unit ? { unit } : {}) };
    };
    take("pH", one.pH);
    take("EC", one.probe.ece);
    take("Cl", one.probe.cl, one.probe.clUnit);
    take("SAR", one.probe.sar);
    take("ESP", one.probe.esp);
    take("B", one.probe.b);
    take("K", one.probe.k);
    if (!reading && one.reading) reading = one.reading;
  }
  const probe: SoilProbe = {};
  if (factors.EC) probe.ece = factors.EC.value;
  if (factors.Cl) {
    probe.cl = factors.Cl.value;
    if (factors.Cl.unit === "ppm" || factors.Cl.unit === "meq/L") probe.clUnit = factors.Cl.unit;
  }
  if (factors.SAR) probe.sar = factors.SAR.value;
  if (factors.ESP) probe.esp = factors.ESP.value;
  if (factors.B) probe.b = factors.B.value;
  if (factors.K) probe.k = factors.K.value;
  return { pH: factors.pH ? factors.pH.value : null, probe, reading, factors };
}

export function staleFactorNote(factor: string, fromLatest: boolean): string {
  return fromLatest ? "" : `${factor} not on latest test.`;
}

export function staleNotes(factors: Record<FactorName, FactorHit | null>): string[] {
  const names: FactorName[] = ["pH", "EC", "Cl", "SAR", "ESP", "B", "K"];
  const out: string[] = [];
  for (const name of names) {
    const hit = factors[name];
    if (hit && !hit.latest) out.push(`${name} not on latest test.`);
  }
  return out;
}

export type WaterSample = {
  sourceName?: string;
  date?: string;
  ph?: number;
  bicarbonateMeq?: number;
  ca?: number;
  caUnit?: ConcUnit;
  mg?: number;
  mgUnit?: ConcUnit;
  so4?: number;
  so4Unit?: ConcUnit;
  calcium?: number;
  calciumUnit?: ConcUnit;
  magnesium?: number;
  magnesiumUnit?: ConcUnit;
  sulfate?: number;
  sulfateUnit?: ConcUnit;
  labName?: string;
};

export type WaterReading = {
  status: FlagStatus;
  sourceName: string;
  date: string;
  hco3: number | null;
  pH: number | null;
  ca?: number | null;
  caUnit?: ConcUnit;
  mg?: number | null;
  mgUnit?: ConcUnit;
  so4?: number | null;
  so4Unit?: ConcUnit;
  caMeq?: number | null;
  mgMeq?: number | null;
};

function nameKey(name: string): string {
  return name.trim().toLowerCase();
}

function calendarYearsBefore(today: string, years: number): string {
  const [y, m, d] = today.slice(0, 10).split("-").map(Number);
  const at = new Date(Date.UTC(y - years, (m || 1) - 1, d || 1));
  return at.toISOString().slice(0, 10);
}

export function waterExpired(date: string, today: string): boolean {
  const day = (date || "").slice(0, 10);
  const now = (today || "").slice(0, 10);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(day) || !/^\d{4}-\d{2}-\d{2}$/.test(now)) return true;
  return day < calendarYearsBefore(now, 5);
}

function sampleStatus(test: WaterSample): {
  status: FlagStatus;
  hco3: number | null;
  pH: number | null;
  ca: number | null;
  caUnit?: ConcUnit;
  mg: number | null;
  mgUnit?: ConcUnit;
  so4: number | null;
  so4Unit?: ConcUnit;
  caMeq: number | null;
  mgMeq: number | null;
} {
  const hco3 = finite(test.bicarbonateMeq);
  const pH = finite(test.ph);
  const ca = finite(test.calcium ?? test.ca);
  const mg = finite(test.magnesium ?? test.mg);
  const so4 = finite(test.sulfate ?? test.so4);
  const caUnit = test.calciumUnit ?? test.caUnit;
  const mgUnit = test.magnesiumUnit ?? test.mgUnit;
  const so4Unit = test.sulfateUnit ?? test.so4Unit;
  const water: WaterChem = {};
  if (hco3 != null) water.hco3 = hco3;
  if (pH != null) water.pH = pH;
  if (ca != null) {
    water.ca = ca;
    if (caUnit) water.caUnit = caUnit;
  }
  if (mg != null) {
    water.mg = mg;
    if (mgUnit) water.mgUnit = mgUnit;
  }
  if (so4 != null) {
    water.so4 = so4;
    if (so4Unit) water.so4Unit = so4Unit;
  }
  return {
    status: hardStatus(water),
    hco3,
    pH,
    ca,
    caUnit,
    mg,
    mgUnit,
    so4,
    so4Unit,
    caMeq: ionMeq(ca ?? undefined, caUnit, ION_PPM_PER_MEQ.ca).meq,
    mgMeq: ionMeq(mg ?? undefined, mgUnit, ION_PPM_PER_MEQ.mg).meq,
  };
}

const STATUS_RANK: Record<FlagStatus, number> = { Yes: 2, Unknown: 1, No: 0 };

function worseReading(a: WaterReading, b: WaterReading): WaterReading {
  if (STATUS_RANK[a.status] !== STATUS_RANK[b.status]) return STATUS_RANK[a.status] > STATUS_RANK[b.status] ? a : b;
  const ah = a.hco3 == null ? Number.NEGATIVE_INFINITY : a.hco3;
  const bh = b.hco3 == null ? Number.NEGATIVE_INFINITY : b.hco3;
  if (ah !== bh) return ah > bh ? a : b;
  const ap = a.pH == null ? Number.NEGATIVE_INFINITY : a.pH;
  const bp = b.pH == null ? Number.NEGATIVE_INFINITY : b.pH;
  if (ap !== bp) return ap > bp ? a : b;
  return a.date >= b.date ? a : b;
}

/** Hard water for one block. Expired tests do not clear. No source, or no fresh test, is Unknown. */
export function hardWaterBlock(input: { sources: readonly string[]; tests: readonly WaterSample[]; today: string }): WaterReading {
  const blank: WaterReading = { status: "Unknown", sourceName: "", date: "", hco3: null, pH: null };
  const sources = input.sources.map((item) => item.trim()).filter(Boolean);
  if (!sources.length) return blank;
  let picked: WaterReading | null = null;
  for (const source of sources) {
    const key = nameKey(source);
    const fresh = input.tests.filter((test) => nameKey(test.sourceName || "") === key && test.date && !waterExpired(test.date, input.today));
    if (!fresh.length) {
      const missing: WaterReading = { status: "Unknown", sourceName: source, date: "", hco3: null, pH: null };
      picked = picked ? worseReading(picked, missing) : missing;
      continue;
    }
    for (const test of fresh) {
      const judged = sampleStatus(test);
      const row: WaterReading = {
        status: judged.status,
        sourceName: (test.sourceName || source).trim(),
        date: (test.date || "").slice(0, 10),
        hco3: judged.hco3,
        pH: judged.pH,
        ca: judged.ca,
        caUnit: judged.caUnit,
        mg: judged.mg,
        mgUnit: judged.mgUnit,
        so4: judged.so4,
        so4Unit: judged.so4Unit,
        caMeq: judged.caMeq,
        mgMeq: judged.mgMeq,
      };
      picked = picked ? worseReading(picked, row) : row;
    }
  }
  return picked ?? blank;
}

export type ChemTest = {
  sourceName?: string;
  date?: string;
  ecDsM?: number;
  chloridePpm?: number;
  chlorideUnit?: ConcUnit;
  sodiumPpm?: number;
  sodiumUnit?: ConcUnit;
  sar?: number;
  boronPpm?: number;
  ph?: number;
  bicarbonateMeq?: number;
  ca?: number;
  caUnit?: ConcUnit;
  mg?: number;
  mgUnit?: ConcUnit;
  so4?: number;
  so4Unit?: ConcUnit;
  calcium?: number;
  calciumUnit?: ConcUnit;
  magnesium?: number;
  magnesiumUnit?: ConcUnit;
  sulfate?: number;
  sulfateUnit?: ConcUnit;
};

/** Run sources when the block has been irrigated. Otherwise the sources named on the saved tests. */
export function planWaterSources(runSources: readonly string[], tests: readonly { sourceName?: string }[]): string[] {
  const runs: string[] = [];
  for (const item of runSources) {
    const name = item.trim();
    if (name && !runs.some((row) => row.toLowerCase() === name.toLowerCase())) runs.push(name);
  }
  if (runs.length) return runs;
  const named: string[] = [];
  for (const test of tests) {
    const name = (test.sourceName || "").trim();
    if (name && !named.some((row) => row.toLowerCase() === name.toLowerCase())) named.push(name);
  }
  return named;
}

/** Worst EC, Cl, SAR, B, and carried Na across the block's sources. No source is no water. */
export function blockWaterChem(sources: readonly string[], tests: readonly ChemTest[]): WaterChem | null {
  const keys = new Set(sources.map((item) => item.trim().toLowerCase()).filter(Boolean));
  if (!keys.size) return null;
  const rows = tests.filter((test) => keys.has((test.sourceName || "").trim().toLowerCase()));
  if (!rows.length) return null;
  const out: WaterChem = {};
  let bestEc = Number.NEGATIVE_INFINITY;
  let bestCl = Number.NEGATIVE_INFINITY;
  let bestSar = Number.NEGATIVE_INFINITY;
  let bestB = Number.NEGATIVE_INFINITY;
  let saltyExcess = Number.NEGATIVE_INFINITY;
  let naDate = "";
  for (const test of rows) {
    const name = (test.sourceName || "").trim();
    const date = (test.date || "").slice(0, 10);
    if (typeof test.ecDsM === "number" && Number.isFinite(test.ecDsM) && test.ecDsM >= bestEc) {
      bestEc = test.ecDsM;
      out.ecDsM = test.ecDsM;
      if (test.ecDsM > 1) {
        const excess = (test.ecDsM - 1) / 1;
        if (excess >= saltyExcess) {
          saltyExcess = excess;
          out.sourceName = name;
          out.date = date;
        }
      }
    }
    if (typeof test.chloridePpm === "number" && Number.isFinite(test.chloridePpm)) {
      const unit = test.chlorideUnit ?? "ppm";
      const score = unit === "meq/L" ? test.chloridePpm / 4 : test.chloridePpm / 140;
      if (score >= bestCl) {
        bestCl = score;
        out.chloridePpm = test.chloridePpm;
        out.chlorideUnit = unit;
        const trips = unit === "meq/L" ? test.chloridePpm > 4 : test.chloridePpm > 140;
        if (trips && score - 1 >= saltyExcess) {
          saltyExcess = score - 1;
          out.sourceName = name;
          out.date = date;
        }
      }
    }
    if (typeof test.sar === "number" && Number.isFinite(test.sar) && test.sar >= bestSar) {
      bestSar = test.sar;
      out.sar = test.sar;
      out.sarSource = name;
      out.sarDate = date;
    }
    if (typeof test.boronPpm === "number" && Number.isFinite(test.boronPpm) && test.boronPpm >= bestB) {
      bestB = test.boronPpm;
      out.boronPpm = test.boronPpm;
      out.bSource = name;
      out.bDate = date;
    }
    if (typeof test.sodiumPpm === "number" && Number.isFinite(test.sodiumPpm) && date >= naDate) {
      naDate = date;
      out.sodiumPpm = test.sodiumPpm;
      out.sodiumUnit = test.sodiumUnit ?? "ppm";
    }
    if (typeof test.ph === "number" && Number.isFinite(test.ph) && (out.pH == null || test.ph >= out.pH)) out.pH = test.ph;
    if (typeof test.bicarbonateMeq === "number" && Number.isFinite(test.bicarbonateMeq) && (out.hco3 == null || test.bicarbonateMeq >= out.hco3)) {
      out.hco3 = test.bicarbonateMeq;
    }
    const caValue = test.calcium ?? test.ca;
    const mgValue = test.magnesium ?? test.mg;
    const so4Value = test.sulfate ?? test.so4;
    const caPick = ionMeq(caValue, test.calciumUnit ?? test.caUnit, ION_PPM_PER_MEQ.ca);
    const mgPick = ionMeq(mgValue, test.magnesiumUnit ?? test.mgUnit, ION_PPM_PER_MEQ.mg);
    const so4Pick = ionMeq(so4Value, test.sulfateUnit ?? test.so4Unit, ION_PPM_PER_MEQ.so4);
    if (caPick.meq != null && (out.ca == null || caPick.meq >= ionMeq(out.ca, out.caUnit, ION_PPM_PER_MEQ.ca).meq!)) {
      out.ca = caValue;
      out.caUnit = test.calciumUnit ?? test.caUnit;
    }
    if (mgPick.meq != null && (out.mg == null || mgPick.meq >= ionMeq(out.mg, out.mgUnit, ION_PPM_PER_MEQ.mg).meq!)) {
      out.mg = mgValue;
      out.mgUnit = test.magnesiumUnit ?? test.mgUnit;
    }
    if (so4Pick.meq != null && (out.so4 == null || so4Pick.meq >= ionMeq(out.so4, out.so4Unit, ION_PPM_PER_MEQ.so4).meq!)) {
      out.so4 = so4Value;
      out.so4Unit = test.sulfateUnit ?? test.so4Unit;
    }
  }
  if (!out.sourceName) {
    const named = rows.find((test) => (test.sourceName || "").trim());
    if (named) {
      out.sourceName = named.sourceName!.trim();
      out.date = (named.date || "").slice(0, 10);
    }
  }
  return out;
}

type SaltRow = { nutrient: string; value: string | number; unit?: string; method?: string; extract?: string };

function isEcRow(name: string): boolean {
  const n = name.trim().toLowerCase();
  return /^ec\b/.test(n) || n === "ece" || n.includes("conductivity") || n.includes("soluble salt");
}

function labClMeq(value: number, unit: string): number | null {
  const u = unit.trim().toLowerCase().replace(/\s+/g, "");
  if (!u) return null;
  if (u === "ppm" || u === "mg/l" || u === "mg/kg") return value / CL_PPM_PER_MEQ;
  if (u === "meq/l" || u === "meq") return value;
  return null;
}

function ecUnitOk(unit: string): boolean {
  const u = unit.trim().toLowerCase().replace(/\s+/g, "");
  return u === "ds/m" || u === "mmho/cm" || u === "mmhos/cm" || u === "ms/cm";
}

function rowDilution(extract: string | undefined, method: string): "1:1" | "1:2" | "2:1" | null {
  const picked = (extract ?? "").trim().toLowerCase();
  if (picked === "paste" || picked === "saturated" || picked === "ece") return null;
  if (picked === "1:1" || picked === "1:2" || picked === "2:1") return picked;
  return dilutionOf(method);
}

/** One Salty rule for stored soil rows plus the block's water. 1:1 and 1:2 are noted, not scored. */
export function saltNotes(rows: readonly SaltRow[], water: WaterChem | null): string[] {
  let ece: number | null = null;
  let clMeq: number | null = null;
  let sar: number | null = null;
  let esp: number | null = null;
  const ecNotes: string[] = [];
  for (const row of rows) {
    const name = row.nutrient.trim().toLowerCase();
    const value = typeof row.value === "number" ? row.value : Number(row.value);
    if (!Number.isFinite(value)) continue;
    if (/^(cl|chloride)$/.test(name)) {
      const meq = labClMeq(value, row.unit ?? "");
      if (meq != null) clMeq = clMeq == null ? meq : Math.max(clMeq, meq);
    }
    if (name === "sar") sar = sar == null ? value : Math.max(sar, value);
    if (name === "esp") esp = esp == null ? value : Math.max(esp, value);
    if (!isEcRow(name)) continue;
    if (!ecUnitOk(row.unit ?? "")) continue;
    const ratio = rowDilution(row.extract, `${row.method ?? ""} ${row.nutrient}`);
    if (ratio) {
      const note = ecCompareLine(ratio);
      if (!ecNotes.includes(note)) ecNotes.push(note);
      continue;
    }
    ece = ece == null ? value : Math.max(ece, value);
  }
  const probe: SoilProbe = {};
  if (ece != null) probe.ece = ece;
  if (clMeq != null) {
    probe.cl = clMeq;
    probe.clUnit = "meq/L";
  }
  if (sar != null) probe.sar = sar;
  if (esp != null) probe.esp = esp;
  const mark = flags(probe, water);
  const warnings: string[] = [];
  if (mark.Salty === "Yes") {
    const detail = saltyDetail(probe, water);
    if (detail) warnings.push(saltyWarning(detail));
  }
  if (mark.Sodic === "Yes") warnings.push(SODIC_WARNING);
  for (const note of ecNotes) if (!warnings.includes(note)) warnings.push(note);
  return warnings;
}

