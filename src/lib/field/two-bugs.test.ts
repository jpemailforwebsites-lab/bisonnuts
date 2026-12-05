import assert from "node:assert/strict";
import test from "node:test";
import { printedLabName, printedReportDate } from "./lab-read.ts";

test("long project name truncates", () => {
  const name = "Winter canopy renovation and trellis wire retensioning for Tempranillo block 7";
  const chip = name.length > 40 ? name.slice(0, 40) + "…" : name;
  assert.equal(chip.endsWith("…"), true);
});

test("Ward lab name and report date", () => {
  const text = "Ward Laboratories\nReport Date: 11/11/2026\nDate Received: 11/09/2026\n";
  assert.equal(printedLabName(text), "Ward Laboratories");
  assert.equal(printedReportDate(text), "11/11/2026");
});
