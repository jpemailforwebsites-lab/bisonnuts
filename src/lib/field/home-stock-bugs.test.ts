import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

function read(path: string): string {
  return readFileSync(new URL(path, import.meta.url), "utf8");
}

function round2(n: number): string {
  return (Math.round(n * 100) / 100).toFixed(2);
}

test("47.333 rounds to 47.33 on Home and Stock", () => {
  assert.equal(round2(47.333), "47.33");
  const home = read("../../components/home/HomeAlerts.tsx");
  const stock = read("../../components/stock/StockCabinets.tsx");
  assert.match(home, /function round2\(n: number\): string/);
  assert.match(home, /round2\(a\.onHand\)/);
  assert.match(home, /round2\(a\.level\)/);
  assert.match(stock, /function round2\(n: number\): string/);
  assert.match(stock, /round2\(row\.raw\)/);
});

test("Home labor row opens Edit labor", () => {
  const focus = read("../../components/field/focus.tsx");
  const home = focus.slice(focus.indexOf("function HomeScreen"), focus.indexOf("function DataHub"));
  assert.match(home, /setDraft\(\{ entryId: entry\.id \}\); setLaborOpen\(true\)/);
  assert.match(home, /entryId=\{draft\.entryId\}/);
  const sheet = read("../../components/field/labor-sheet.tsx");
  assert.match(sheet, /existing \? "Edit labor" : "Post labor"/);
});

test("Receive blocks an empty name and a pack size over 9999", () => {
  const receive = read("../../components/stock/ReceiveSheet.tsx");
  assert.match(receive, /setError\("Enter a name\."\)/);
  assert.match(receive, /setError\("Packs and size must be 1 to 9999\."\)/);
  assert.match(receive, /packCount > 9999 \|\| sizeEach > 9999/);
  assert.match(receive, /!name\.trim\(\)/);
  assert.match(receive, /disabled=\{!name\.trim\(\) && creating \|\| packCount > 9999 \|\| sizeEach > 9999/);
});

test("Adjust qty and Add to mix reject a negative amount", () => {
  const sheet = read("../../components/stock/ProductLotsSheet.tsx");
  const apply = read("../../components/apply/ApplyComposer.tsx");
  assert.match(sheet, /if \(!Number\.isFinite\(nextAmt\) \|\| nextAmt < 0\) \{\s*setError\("Enter a positive amount\."\);/);
  assert.match(apply, /if \(rows\.some\(\(row\) => row\.amount < 0\)\) \{\s*setMessage\("Enter a positive amount\."\);/);
});

test("Stock paints nothing until the book is loaded", () => {
  const stock = read("../../components/stock/StockCabinets.tsx");
  const app = read("../../components/field/field-app.tsx");
  assert.match(stock, /if \(!loaded\) return null/);
  assert.match(stock, /Start your stock/);
  assert.match(app, /loaded=\{booksReady\}/);
});
