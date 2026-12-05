import assert from "node:assert/strict";
import test from "node:test";

function crewOk(raw: string): boolean { return !raw.startsWith("-") && Number.isInteger(Number(raw)) && Number(raw) >= 1; }
function edgeDirty(preview: { start: number; end: number }[], saved: { start: number; end: number }[]): boolean {
  return preview.some((e, i) => e.start !== saved[i]?.start || e.end !== saved[i]?.end);
}

test("live flows", () => {
  assert.equal(crewOk("-2"), false);
  assert.equal(edgeDirty([{ start: 1, end: 10 }], [{ start: 1, end: 8 }]), true);
});
