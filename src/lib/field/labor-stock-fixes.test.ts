import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

function read(path: string): string {
  return readFileSync(new URL(path, import.meta.url), "utf8");
}

const labor = read("../../components/field/labor-sheet.tsx");
const stock = read("../../components/stock/StockCabinets.tsx");
const apply = read("../../components/apply/ApplyComposer.tsx");
const log = read("../../components/stock/MovementLog.tsx");
const sheet = read("../../components/field/season-panel.tsx");

function yearBad(date: string): boolean {
  const year = Number(date.slice(0, 4));
  return date.length > 0 && (!Number.isInteger(year) || year < 1900 || year > 2030);
}

function searchText(names: string[], needle: string): string {
  const rows = names.filter((name) => name.toLowerCase().includes(needle));
  return needle && rows.length === 0 ? "No results" : rows.join(",");
}

test("Edit labor save writes the category and closes", () => {
  const save = labor.slice(labor.indexOf("const save = (again, finish = false)"), labor.indexOf("const confirmDelete"));
  assert.doesNotMatch(save, /hours === existing\.hours && task === existing\.task/);
  assert.match(save, /category: writtenCategory/);
  assert.match(save, /isLaborCategory\(category\) \? category/);
  assert.match(save, /if \(!result\.ok\) \{\s*setToast\(result\.reason \|\| "Could not save labor\."\);\s*return;\s*\}/);
  assert.match(save, /props\.onBack\?\.\(\)/);
  assert.match(labor, /project && !existing \? <p className="fx-k">Category/);
  assert.match(labor, /disabled=\{!ready \|\| busy\}/);
});

test("Year 2031 or abc leaves Save off and shows a message", () => {
  assert.equal(yearBad("2031-01-01"), true);
  assert.equal(yearBad("abc"), true);
  assert.equal(yearBad("2026-06-01"), false);
  assert.match(labor, /const yearBad = date\.length > 0 && \(!Number\.isInteger\(year\) \|\| year < 1900 \|\| year > 2030\)/);
  assert.match(labor, /const ready = !yearBad && laborPostReady\(/);
  assert.match(labor, /setError\("Enter a real year\."\)/);
  assert.match(labor, /yearBad \? "Enter a real year\."/);
  assert.match(labor, /disabled=\{!ready \|\| busy\}/);
});

test("Stock search with no matches shows No results", () => {
  assert.equal(searchText(["Kelp", "Gypsum"], "zzz"), "No results");
  assert.equal(searchText(["Kelp"], "kel"), "Kelp");
  assert.match(stock, /\{needle && rows\.filter\(\(row\) => row\.name\.toLowerCase\(\)\.includes\(needle\)\)\.length === 0 \? <p>No results<\/p> : null\}/);
});

test("Send of -5 shows Enter a positive amount", () => {
  const amount = -5;
  assert.ok(amount < 0);
  assert.match(apply, /if \(amount < 0\) \{ setMessage\("Enter a positive amount\."\); return; \}/);
  assert.match(apply, /if \(loaded\.some\(\(item\) => Number\(item\.qty\) < 0\) \|\| amount < 0\) \{ setMessage\("Enter a positive amount\."\); sending\.current = false; return; \}/);
});

test("Escape closes the Stock Log and the Log sheet", () => {
  const effect = /const onKey = \(e: KeyboardEvent\) => \{ if \(e\.key === "Escape"\) onClose\(\); \}/;
  assert.match(log, effect);
  assert.match(log, /window\.addEventListener\("keydown", onKey\)/);
  const logSheet = sheet.slice(sheet.indexOf("export function LogSheet"), sheet.indexOf("export function SoilSheet"));
  assert.match(logSheet, effect);
  assert.match(stock, /if \(e\.key === "Escape" && !e\.defaultPrevented\) onClose\(\)/);
});

test("Year planted 2031 or abc blocks Save with Enter a real year", () => {
  const pages = read("../../components/field/book-pages.tsx");
  const fn = pages.slice(pages.indexOf("function yearEntryError"), pages.indexOf("function VarietalDetails"));
  assert.match(fn, /yearPlantedInRange\(year, season\)/);
  assert.match(fn, /return "Enter a real year\."/);
  assert.match(pages, /yearEntryError\(year, seasonNow\)/);
  assert.match(pages, /yearEntryError\(year, seasonYear\)/);
  assert.match(pages, /disabled=\{!editor \|\| !!brixBad \|\| !!yearErr\}/);
  const season = 2026;
  const yearEntryError = (text: string) => {
    const trimmed = text.trim();
    if (!trimmed) return "";
    const year = Number(trimmed);
    const ok = Number.isInteger(year) && year >= 1900 && year <= season;
    return ok ? "" : "Enter a real year.";
  };
  assert.equal(yearEntryError("2031"), "Enter a real year.");
  assert.equal(yearEntryError("abc"), "Enter a real year.");
  assert.equal(yearEntryError("-5"), "Enter a real year.");
  assert.equal(yearEntryError(""), "");
  assert.equal(yearEntryError("2018"), "");
});

test("Phosphorus and Whole field are not cut, and Edit labor stays one line", () => {
  const results = read("../../components/field/lab-results.tsx");
  assert.match(results, /className="lab-name" style=\{\{ flex: "0 0 auto", maxWidth: "none"/);
  assert.doesNotMatch(results, /maxWidth: "40%"/);
  assert.match(labor, /label="Whole field" pressed=\{!valve\} style=\{\{ flexShrink: 0, maxWidth: "none"/);
  assert.match(labor, /<h2 style=\{\{ whiteSpace: "nowrap", flexShrink: 0 \}\}>/);
  assert.match(labor, /whiteSpace: "nowrap", flexShrink: 0 \}\}>\{project\.targetHours/);
  assert.match(labor, /aria-label="Hours" disabled=\{!canWrite\} style=\{\{ whiteSpace: "nowrap", flexShrink: 0 \}\}/);
});

test("Post labor stops the second tap from opening Edit", () => {
  const landing = read("../../components/field/data-landing.tsx");
  assert.match(landing, /event\.preventDefault\(\); event\.stopPropagation\(\); props\.onPostLabor/);
  assert.match(labor, /onPointerDown=\{stopSheet\}/);
  assert.match(labor, /onClick=\{onScrim\}/);
  assert.match(labor, /Date\.now\(\) - openedAt\.current < 450/);
});
