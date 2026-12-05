import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { blankField } from "./doc.ts";
import type { FieldDoc, LaborEntry } from "./types.ts";

function read(path: string): string {
  return readFileSync(new URL(path, import.meta.url), "utf8");
}

function hubBranch(): string {
  const focus = read("../../components/field/focus.tsx");
  const body = focus.slice(focus.indexOf("function DataBody"), focus.indexOf("function hooks"));
  const start = body.indexOf('if (route.name === "hub")');
  const end = body.indexOf('if (route.name === "health"');
  assert.ok(start >= 0 && end > start);
  return body.slice(start, end);
}

/** Runs the hub return in a scope that has no `feedHome` binding. */
function openHub(doc: FieldDoc): { feedHome?: unknown } {
  const jsx = (_type: unknown, props: { feedHome?: unknown }) => props;
  const props = { footer: null, doc };
  const source = hubBranch().replace("jsx(DataHub,", "jsx('DataHub',");
  const run = new Function("jsx", "props", "doc", `"use strict";
    const route = { name: "hub" };
    ${source}
  `);
  return run(jsx, props, doc);
}

function field(id: string, labor: LaborEntry[] = []): FieldDoc {
  const doc = blankField({
    id,
    name: id,
    rows: 1,
    vinesPerRow: 2,
    vineFt: 6,
    rowFt: 8,
    headlandFt: 0,
    lat: 34,
    lon: -112,
    weatherZip: null,
    now: "2026-12-05T16:00:00.000Z",
  });
  doc.labor = labor;
  return doc;
}

const laborLog: LaborEntry = {
  id: "l1",
  date: "2026-06-01",
  task: "Prune",
  crew: 1,
  workers: "",
  hours: 2,
  category: "field",
  varietalId: "",
  valveId: "",
};

test("the Data hub passes feedHome as true and does not look up a name", () => {
  const hub = hubBranch();
  assert.match(hub, /feedHome:\s*true/);
  assert.doesNotMatch(hub, /feedHome\s*,/);
  assert.doesNotMatch(hub, /feedHome\s*\n/);
  const opened = openHub(field("empty"));
  assert.equal(opened.feedHome, true);
  assert.notEqual(opened.feedHome, undefined);
});

test("a field with no logs, a labor log, and a new field each open the Data feed", () => {
  const empty = field("empty");
  const logged = field("logged", [laborLog]);
  const created = field("new");
  for (const doc of [empty, logged, created]) {
    let thrown: unknown = null;
    let opened: { feedHome?: unknown } | null = null;
    try {
      opened = openHub(doc);
    } catch (error) {
      thrown = error;
    }
    assert.equal(thrown, null);
    assert.equal(opened?.feedHome, true);
    assert.equal(doc.labor.length, doc.id === "logged" ? 1 : 0);
  }

  const landing = read("../../components/field/data-landing.tsx");
  assert.match(landing, /if \(!props\.feedHome\) return/);
  assert.match(landing, /setDesk\("feed"\)/);
  assert.match(landing, /className="tl-totals"/);
  assert.match(landing, /aria-label="Record type"/);
  const laborAt = landing.indexOf('filter === "labor"');
  const laborFilter = landing.slice(laborAt, landing.indexOf('filter === "test"', laborAt));
  assert.match(laborFilter, /Labor book/);
  assert.match(laborFilter, /onOpenLabor/);
  assert.match(landing, /\{ id: "labor", label: "Labor" \}/);
});
