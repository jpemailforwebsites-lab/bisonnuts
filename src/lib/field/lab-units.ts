/**
 * The only mass conversion and the only numeric flag.
 * The read page, the flag check, and Plan all call these.
 * A stock table is used only when the lab prints no range.
 */

function oxideFactor(unit: string, basis: string, field: string): number {
  const text = `${unit} ${basis} ${field}`.replace(/₂/g, "2").replace(/₅/g, "5");
  if (/p2o5/i.test(text) && (field === "P" || /p2o5|^p$/i.test(field.replace(/₂/g, "2").replace(/₅/g, "5")))) return 0.436;
  if (/k2o/i.test(text) && (field === "K" || /k2o|^k$/i.test(field.replace(/₂/g, "2").replace(/₅/g, "5")))) return 0.83;
  return 1;
}

export function toPpm(value: number, unit: string, basis: string, field: string): number {
  if (!Number.isFinite(value)) return value;
  const factor = oxideFactor(unit, basis, field);
  const u = unit.toLowerCase().replace(/\s+/g, "");
  const thousand = /1000/.test(u);
  const acres = /acre/.test(u) || u === "lb/ac" || u === "lbs/ac" || u === "lb/a" || u === "lbs/a" || u === "lbperacre" || u === "lbsperacre";
  if (thousand) return value * factor * 21.78;
  if (acres) return value * factor / 2;
  return value;
}

/** Common ppm for the soil read. Null when the unit cannot be converted. pH, OM, and soluble salts stay themselves. */
export function isPpm(unit: string): boolean {
  const u = unit.toLowerCase().replace(/[^a-z]/g, "");
  return u === "ppm" || u === "mgkg";
}

export function toCommonPpm(value: number, unit: string, basis: string, field: string): number | null {
  if (!Number.isFinite(value)) return null;
  if (field === "pH" || field === "OM" || field === "Soluble salts") return null;
  if (isPpm(unit)) return value;
  const factor = oxideFactor(unit, basis, field);
  const u = unit.toLowerCase().replace(/\s+/g, "");
  if (/1000/.test(u)) return value * factor * 21.78;
  if (/acre/.test(u) || u === "lb/ac" || u === "lbs/ac" || u === "lb/a" || u === "lbs/a" || u === "lbperacre" || u === "lbsperacre") return value * factor / 2;
  if (u === "meq/100g") {
    const meq = field === "K" ? 390 : field === "Ca" ? 200 : field === "Mg" ? 121 : null;
    return meq == null ? null : value * meq;
  }
  return null;
}

/** Once the value is common ppm, check-method and check-unit are cleared. */
export function clearFlags(field: { value: number; unit: string; method: string; field?: string; flagged?: string }): { flagged: string; method: string; unit: string } {
  const name = field.field || "";
  if (name === "pH" || name === "OM" || name === "Soluble salts") return { flagged: "", method: field.method, unit: field.unit };
  const ppm = toCommonPpm(field.value, field.unit, field.method, name);
  if (ppm != null) return { flagged: "", method: field.method, unit: "ppm" };
  return { flagged: field.flagged || "check unit", method: field.method, unit: field.unit };
}

/** True only for an unconfirmed nitrate / NO3 / N row whose flag is exactly "check unit". */
export function nitrateCheckUnitOnly(flag: string, ...names: string[]): boolean {
  if (flag !== "check unit") return false;
  return names.some((name) => {
    const key = name.trim().toLowerCase().replace(/[^a-z0-9]/g, "");
    return key === "n" || key === "no3" || key === "no3n" || key === "nitrate" || key === "nitraten";
  });
}

export function flag(value: number, rangeLo: number | null, rangeHi: number | null): "LOW" | "OK" | "HIGH" {
  if (rangeLo == null && rangeHi == null) return "OK";
  if (rangeHi != null && value > rangeHi) return "HIGH";
  if (rangeLo != null && value < rangeLo) return "LOW";
  return "OK";
}

/** The lab's own range or desired value, converted with the same factor. Null when the lab printed neither. */
export function flagPrinted(ppm: number, unit: string, basis: string, field: string, rangeText: string): "LOW" | "OK" | "HIGH" | null {
  const text = rangeText.trim();
  if (!text) return null;
  if (/^(?:below optimum|low|deficient)\b/i.test(text)) return "LOW";
  if (/^(?:above optimum|high|excessive)\b/i.test(text)) return "HIGH";
  const desired = text.match(/desired[^\d]{0,16}(\d+(?:\.\d+)?)/i);
  if (desired) {
    const target = toPpm(Number(desired[1]), unit, basis, field);
    return flag(ppm, target, target);
  }
  const bounds = text.match(/(\d+(?:\.\d+)?)\s*[–-]\s*(\d+(?:\.\d+)?)/);
  if (!bounds) return null;
  const already = /ppm|mg\/kg|%|percent|meq/i.test(text);
  const lo = already ? Number(bounds[1]) : toPpm(Number(bounds[1]), unit, basis, field);
  const hi = already ? Number(bounds[2]) : toPpm(Number(bounds[2]), unit, basis, field);
  return flag(ppm, lo, hi);
}
