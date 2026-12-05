import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

test("varietal setup shows rootstock once, with an empty select, a lime tag, and the gold Save", () => {
  const pages = readFileSync(new URL("../../components/field/book-pages.tsx", import.meta.url), "utf8");
  const details = pages.slice(pages.indexOf("function VarietalDetails"), pages.indexOf("function CropBlock"));
  const rows = details.match(/<span>Rootstock<\/span>/g) ?? [];
  assert.equal(rows.length, 1);
  assert.match(details, /<select aria-label="Rootstock"/);
  assert.match(details, /<option value="">— Select —<\/option>/);
  assert.match(details, /Lime —/);
  assert.match(details, /className="btn btn-primary"/);
  assert.match(details, />Save<\/button>/);
  assert.equal(details.includes('title="Rootstock"'), false);
  assert.equal(details.includes("rootOpen"), false);
  assert.match(details, /ROOTSTOCK_CHLORIDE_MEQ/);
  assert.match(details, /LIME_ROOTSTOCKS/);
});
