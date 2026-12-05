import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { getStatus } from "../lab-analyzer/engine.ts";
import { normalizeLabRead } from "./lab-read.ts";
import { toPpm } from "./lab-units.ts";

function readFgl(input: { value: number; unit: string; nutrient: "N" | "S"; flag: string; desired?: number }) {
  const field = input.nutrient === "S" ? "Sulfur" : "Nitrogen";
  const read = normalizeLabRead({
    samples: [{
      nutrients: [{
        field,
        value: String(input.value),
        unit: input.unit,
        rangeText: input.flag,
        ...(input.desired != null ? { desired: String(input.desired) } : {}),
      }],
    }],
  }, "soil");
  const row = read.samples[0]?.fields.find((item) => item.nutrient === input.nutrient);
  const desired = Number((row?.rangeText || "").match(/(\d+(?:\.\d+)?)/)?.[1] ?? "");
  const value = Number(row?.value);
  const status = getStatus({
    key: input.nutrient,
    value,
    unit: row?.unit || "",
    rangeText: row?.rangeText || "",
    plainRead: row?.rangeText || "",
    needsAction: false,
    rate: "",
    stageAdvice: "",
    caution: "",
  });
  return { unit: row?.unit || "", value, desired, status, rangeText: row?.rangeText || "" };
}

test("FGL nitrate N is about 12.2 ppm LOW", () => {
  const result = readFgl({ value: 0.56, unit: "lbs/1000 ft", nutrient: "N", flag: "low" });
  assert.equal(result.unit, "ppm");
  assert.ok(Math.abs(result.value - 12.2) < 1);
  assert.equal(result.status, "LOW");
  assert.ok(Math.abs(toPpm(0.56, "lbs/1000 ft", "N", "N") - 12.2) < 1);
  const sulfur = readFgl({ value: 6.44, unit: "lbs/1000 ft", nutrient: "S", flag: "low" });
  assert.equal(sulfur.status, "LOW");
});
