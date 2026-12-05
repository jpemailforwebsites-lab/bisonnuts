import assert from "node:assert/strict";
import test from "node:test";
import { printedLabName, printedReportDate } from "./lab-read.ts";

test("lab name from domain when no labs word", () => {
  const text = "www.wardlab.com\nDate Reported: 11/11/2026\nDate Received: 11/9/2026\n";
  assert.equal(printedLabName(text), "Wardlab");
  assert.equal(printedReportDate(text), "11/11/2026");
});

test("two-digit report date", () => {
  const text = "A & L WESTERN AGRICULTURAL LABORATORIES\nDATE OF REPORT:\n04/30/04\n";
  assert.match(printedLabName(text), /A & L WESTERN/);
  assert.equal(printedReportDate(text), "04/30/04");
});
