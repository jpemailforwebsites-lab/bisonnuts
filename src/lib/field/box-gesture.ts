import { stateAt } from "./doc.ts";
import { countCells, parseCellKey } from "./math.ts";
import { applyOp, invertOp } from "./ops.ts";
import type { CellState, FieldDoc, Op } from "./types.ts";

export type BoxGestureMode = "cut" | "add" | "draw";

/** Pure set maths for a box gesture. Keys are cell keys like "r:v".
 * cut = existing minus box (empty result is allowed; caller clears selection)
 * add = union (no duplicates)
 * draw = box only
 */
export function applyBoxGesture(
  mode: BoxGestureMode,
  existingKeys: readonly string[],
  boxKeys: readonly string[],
): string[] {
  if (mode === "draw") return [...boxKeys];
  const base = new Set(existingKeys);
  if (mode === "cut") {
    for (const key of boxKeys) base.delete(key);
  } else {
    // add
    for (const key of boxKeys) base.add(key);
  }
  return [...base];
}

/** Paint that takes the boxed vines off the field. Empty is not a vine, so the count drops.
 *  `before` is the vine that was there, so undo paints it back. Any row, including the last, and a single vine.
 */
export function cutVinesOp(doc: FieldDoc, keys: readonly string[], season: number): Op | null {
  const seen = new Set<string>();
  const cells: { r: number; v: number; state: "vacant"; before: CellState }[] = [];
  for (const key of keys) {
    const cell = parseCellKey(key);
    if (!cell || cell.r < 1 || cell.v < 1 || cell.r > doc.rows || cell.v > doc.vinesPerRow) continue;
    const id = `${cell.r}:${cell.v}`;
    if (seen.has(id)) continue;
    seen.add(id);
    const before = stateAt(doc, cell.r, cell.v);
    if (before === "vacant") continue;
    cells.push({ r: cell.r, v: cell.v, state: "vacant", before });
  }
  if (cells.length === 0) return null;
  return {
    id: crypto.randomUUID(),
    fieldId: doc.id,
    type: "paint",
    baseVersion: doc.version,
    season,
    cells,
  };
}

/** Apply a cut. Returns the same doc when there is nothing to remove. */
export function commitCut(doc: FieldDoc, keys: readonly string[], season = 2026): FieldDoc {
  const op = cutVinesOp(doc, keys, season);
  if (!op) return doc;
  const result = applyOp(doc, op);
  return result.ok ? result.doc : doc;
}

/** Undo paints the saved vines back. Redo applies the same cut again. */
export function redoCut(doc: FieldDoc, keys: readonly string[], season = 2026): { cut: FieldDoc; restored: FieldDoc; again: FieldDoc } | null {
  const op = cutVinesOp(doc, keys, season);
  if (!op) return null;
  const cut = applyOp(doc, op);
  if (!cut.ok) return null;
  const back = invertOp(op);
  if (!back) return null;
  const restored = applyOp(cut.doc, back);
  if (!restored.ok) return null;
  const again = applyOp(restored.doc, op);
  if (!again.ok) return null;
  return { cut: cut.doc, restored: restored.doc, again: again.doc };
}

export function vinesLeft(doc: FieldDoc): number {
  return countCells(doc).vines;
}
