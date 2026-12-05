import { r as compactPaintOp } from "./ops-BbqoI7Nb.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/order-8-De19BrOj.js
/** Wire paints stay at the tick's existing per-batch cell budget. */
var PAINT_CHUNK = 1200;
function paintNeedsChunk(op) {
	return op.type === "paint" && op.cells.length > 1200;
}
function paintChunkId(opId, index, total) {
	return `${opId}:${index}/${total}`;
}
function paintChunkIds(op) {
	const total = Math.ceil(op.cells.length / PAINT_CHUNK);
	const ids = [];
	for (let index = 0; index < total; index += 1) ids.push(paintChunkId(op.id, index, total));
	return ids;
}
function orderedCells(op) {
	return op.cells.map((cell, index) => ({
		cell,
		index
	})).sort((a, b) => a.cell.r - b.cell.r || a.cell.v - b.cell.v || a.index - b.index).map((item) => item.cell);
}
function shareUniformBefore(op) {
	const counts = /* @__PURE__ */ new Map();
	for (const cell of op.cells) {
		const key = cell.before ?? "";
		if (!key) continue;
		counts.set(key, (counts.get(key) ?? 0) + 1);
	}
	let before = "";
	let best = 0;
	for (const [key, n] of counts) if (n > best) {
		before = key;
		best = n;
	}
	if (!before || best < 2) return op;
	return {
		...op,
		before,
		cells: op.cells.map((cell) => {
			const next = {
				r: cell.r,
				v: cell.v
			};
			if (cell.before && cell.before !== before) next.before = cell.before;
			if (cell.state) next.state = cell.state;
			if (cell.plantedOn) next.plantedOn = cell.plantedOn;
			if (cell.keepPlanted) next.keepPlanted = true;
			return next;
		})
	};
}
/** Remaining row-major wire chunks. Already-acked chunk ids are left out. */
function paintWireChunks(op) {
	const cells = orderedCells(op);
	const total = Math.ceil(cells.length / PAINT_CHUNK);
	if (total < 2) return [];
	const acked = new Set(op.ackedChunks ?? []);
	const parentClient = op.clientId || op.id;
	const chunks = [];
	for (let index = 0; index < total; index += 1) {
		const id = paintChunkId(op.id, index, total);
		if (acked.has(id)) continue;
		const chunk = {
			...op,
			id,
			clientId: `${parentClient}:${index}/${total}`,
			cells: cells.slice(index * PAINT_CHUNK, (index + 1) * PAINT_CHUNK)
		};
		delete chunk.ackedChunks;
		chunks.push(shareUniformBefore(compactPaintOp(chunk)));
	}
	return chunks;
}
function nextPaintChunk(op) {
	return paintWireChunks(op)[0] ?? null;
}
/** A paint whose every chunk is already acked is finished. The cells stay as they were. */
function sweepFinishedChunks(ops) {
	let changed = false;
	const next = ops.filter((op) => {
		if (op.type !== "paint" || !paintNeedsChunk(op)) return true;
		const acked = new Set(op.ackedChunks ?? []);
		const done = paintChunkIds(op).every((id) => acked.has(id));
		if (done) changed = true;
		return !done;
	});
	return changed ? next : ops;
}
/**
* Remember chunk ids the server applied or rejected.
* The queued paint leaves only when every chunk is done.
*/
function foldChunkAcks(ops, appliedIds, rejectedIds) {
	const done = /* @__PURE__ */ new Set();
	for (const id of appliedIds) if (id) done.add(id);
	for (const id of rejectedIds) if (id) done.add(id);
	if (done.size === 0) return ops.slice();
	const next = [];
	for (const op of ops) {
		if (op.type !== "paint" || !paintNeedsChunk(op)) {
			next.push(op);
			continue;
		}
		const ids = paintChunkIds(op);
		const acked = new Set(op.ackedChunks ?? []);
		let changed = false;
		for (const id of ids) {
			if (!done.has(id) || acked.has(id)) continue;
			acked.add(id);
			changed = true;
		}
		if (ids.every((id) => acked.has(id))) continue;
		next.push(changed ? {
			...op,
			ackedChunks: ids.filter((id) => acked.has(id))
		} : op);
	}
	return next;
}
/** True when this id or its clientId is already an applied row. A duplicate paint chunk is not written again. */
function appliedOpRepeat(existing, opId, clientId, labor) {
	const exact = existing.find((row) => row.op_id === opId);
	return (exact ?? existing[0])?.status === "applied" && (!!exact || !labor);
}
/** FX-12: an applied_ops row only counts for its own field. A same-id op for another field is a new op. */
function opRowsForField(rows, fieldId) {
	return rows.filter((row) => row.field_id === fieldId);
}
function chunkRef(opId) {
	const match = /^(.*):(\d+)\/(\d+)$/.exec(opId);
	if (!match?.[1]) return null;
	const index = Number(match[2]);
	const total = Number(match[3]);
	if (!Number.isInteger(index) || !Number.isInteger(total) || total < 2 || index < 0 || index >= total) return null;
	return { prefix: match[1] };
}
function paintedCount(summary) {
	const match = /^Painted ([\d,]+) (?:vine|vines)$/.exec(summary.trim());
	if (!match) return null;
	const n = Number(match[1].replace(/,/g, ""));
	return Number.isFinite(n) ? n : null;
}
function vineLine(n) {
	return `Painted ${Math.max(0, Math.floor(n)).toLocaleString("en-US")} ${n === 1 ? "vine" : "vines"}`;
}
/** One line per chunked paint. Other rows stay in order for the 60s grouping. */
function collapsePaintChunks(rows) {
	const sums = /* @__PURE__ */ new Map();
	for (const row of rows) {
		const part = chunkRef(row.op_id);
		if (!part) continue;
		sums.set(part.prefix, (sums.get(part.prefix) ?? 0) + (paintedCount(row.summary) ?? 0));
	}
	const seen = /* @__PURE__ */ new Set();
	const out = [];
	for (const row of rows) {
		const part = chunkRef(row.op_id);
		if (!part) {
			out.push(row);
			continue;
		}
		if (seen.has(part.prefix)) continue;
		seen.add(part.prefix);
		out.push({
			...row,
			op_id: part.prefix,
			summary: vineLine(sums.get(part.prefix) ?? 0)
		});
	}
	return out;
}
function isSampleField(field) {
	return field.id === "sample-block" || field.property === "Sample data" || field.name === "Sample block";
}
/** One replace per local field the server list does not have and the queue does not already create. */
function phoneOnlyUploadOps(fields, serverIds, ops, rejected = []) {
	const covered = new Set(ops.filter((op) => op.type === "field.create" || op.type === "field.replace").map((op) => op.fieldId));
	const refused = /* @__PURE__ */ new Set();
	for (const item of rejected) if (typeof item?.id === "string" && item.id.startsWith("upload-")) refused.add(item.id.slice(7));
	for (const op of ops) if (op.held && op.id.startsWith("upload-")) refused.add(op.fieldId);
	const upload = [];
	for (const field of fields) {
		if (!field?.id || field.deletedAt || field.purgedAt || isSampleField(field)) continue;
		if (serverIds.has(field.id) || covered.has(field.id) || refused.has(field.id)) continue;
		covered.add(field.id);
		upload.push({
			id: `upload-${field.id}`,
			fieldId: field.id,
			type: "field.replace",
			baseVersion: 0,
			doc: field
		});
	}
	return upload;
}
function viewerPhoneLine(count) {
	if (count < 1) return null;
	if (count === 1) return "This account can only view. 1 field on this phone isn't saved.";
	return `This account can only view. ${count} fields on this phone aren't saved.`;
}
function signedInStatus(label, pending, held = 0) {
	const who = label.trim() || "this account";
	const base = pending > 0 ? `Signed in as ${who} · ${pending} waiting` : `Signed in as ${who} · All saved`;
	if (held < 1) return base;
	return `${base} · ${held === 1 ? "1 needs a look" : `${held} need a look`}`;
}
/** An applied field write with no row has to be inserted again. A live row is left alone. */
function replayAppliedWithoutRow(op, hasRow) {
	if (hasRow) return false;
	return op.type === "field.create" || op.type === "field.replace" || op.id.startsWith("upload-");
}
//#endregion
export { nextPaintChunk as a, phoneOnlyUploadOps as c, sweepFinishedChunks as d, viewerPhoneLine as f, isSampleField as i, replayAppliedWithoutRow as l, collapsePaintChunks as n, opRowsForField as o, foldChunkAcks as r, paintNeedsChunk as s, appliedOpRepeat as t, signedInStatus as u };
