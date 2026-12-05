import assert from "node:assert/strict";
import test from "node:test";
import { readFileSync } from "node:fs";

const app = readFileSync(new URL("../../components/field/field-app.tsx", import.meta.url), "utf8");
const panels = readFileSync(new URL("../../components/field/panels.tsx", import.meta.url), "utf8");

/** Bottom sheet. Scrim stops above the tab bar, then the sheet gives back 160px. */
function sheetMax(innerHeight: number, tab = 56): number {
  return innerHeight - tab - 160;
}

/** Same rule as field-app issueDock. A 160px band only exists at one end. */
function issueDock(rows: number, targets: number[]): "end" | "start" {
  if (!rows || targets.length === 0) return "end";
  const mid = targets.reduce((sum, row) => sum + row, 0) / targets.length;
  return mid > (rows + 1) / 2 ? "start" : "end";
}

test("post issue sheet leaves the map visible", () => {
  const posts = [...app.matchAll(/<Sheet title="Post issue"[^>]*>/g)].map((hit) => hit[0]);
  assert.equal(posts.length, 2);
  for (const tag of posts) {
    assert.match(tag, /\bhug\b/);
    assert.match(tag, /\bleaveMap\b/);
    assert.match(tag, /\breadOnly\b/);
    assert.match(tag, /\bdock=\{issueDock\(/);
  }
  assert.match(app, /<NewIssueSheet[\s\S]*?\bplain\b/);
  assert.match(app, /className="map-frame vine-map"/);
  assert.match(app, /function issueDock\(rows: number, targets: number\[\]\): "end" \| "start"/);
  assert.match(app, /return mid > \(rows \+ 1\) \/ 2 \? "start" : "end"/);
  assert.match(panels, /maxHeight: leaveMap \? "calc\(100% - 160px\)"/);
  assert.match(panels, /background: "transparent"/);
  assert.match(panels, /alignItems: dock === "start" \? "flex-start" : "flex-end"/);
  assert.match(panels, /transform: shift \? `translateY\(\$\{shift\}px\)`/);

  for (const width of [390]) {
    for (const innerHeight of [700, 844]) {
      assert.equal(width, 390);
      const sheetHeight = sheetMax(innerHeight);
      const full = innerHeight - 56;
      const gap = full - sheetHeight;
      assert.ok(sheetHeight < innerHeight - 160, `${innerHeight}: sheet ${sheetHeight}`);
      assert.equal(gap, 160);
      const rowY = (row: number, rows: number) => ((row - 0.5) / rows) * full;
      const inTop = (y: number) => y > 0 && y < gap;
      const inBottom = (y: number) => y > full - gap && y < full;
      for (const rows of [20, 40]) {
        assert.equal(issueDock(rows, [1, 2]), "end");
        assert.ok(inTop(rowY(1, rows)) && inTop(rowY(2, rows)), `${innerHeight} top box`);
        assert.equal(issueDock(rows, [rows - 1, rows]), "start");
        assert.ok(inBottom(rowY(rows - 1, rows)) && inBottom(rowY(rows, rows)), `${innerHeight} bottom box`);
        assert.equal(issueDock(rows, [1]), "end");
        assert.ok(inTop(rowY(1, rows)), `${innerHeight} single top vine`);
        assert.equal(issueDock(rows, [rows]), "start");
        assert.ok(inBottom(rowY(rows, rows)), `${innerHeight} single bottom vine`);
        const midRow = Math.round((rows + 1) / 2);
        const midY = rowY(midRow, rows);
        assert.ok(!inTop(midY) && !inBottom(midY), `${innerHeight} mid vine stays covered`);
      }
    }
  }
});
