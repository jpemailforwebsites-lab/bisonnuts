import { t as applyOp } from "./ops-BbqoI7Nb.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/stage-keys-DKn9iZyZ.js
/** Scope of a stage move: "field" for the mature rail (stage.set is field-wide), the varietal id for a baby block. */
function stageScope(babyVarietalId) {
	return babyVarietalId || "field";
}
function stageRecordId(fieldId, season, scope, toStage) {
	return `stg:${fieldId}:${season}:${scope}:${toStage}`;
}
function snapshotId(fieldId, season, scope, kind, stage) {
	return `snp:${fieldId}:${season}:${scope}:${kind}:${stage}`;
}
/**
* Milliseconds for a device ISO stamp or a Postgres `timestamptz::text` stamp
* ("2026-11-17 17:05:00.123456+00", "…:00.5+00"). Unreadable → 0. Never compare stamps as strings.
*/
function stampMs(value) {
	if (typeof value !== "string" || !value.trim()) return 0;
	let text = value.trim().replace(" ", "T");
	text = text.replace(/\.(\d+)/, (_match, digits) => `.${`${digits}00`.slice(0, 3)}`);
	text = text.replace(/([+-]\d{2})$/, "$1:00");
	const ms = Date.parse(text);
	return Number.isFinite(ms) ? ms : 0;
}
/** The same instant as ISO (`…Z`), or `fallback` when unreadable. */
function isoStamp(value, fallback) {
	const ms = stampMs(value);
	return ms > 0 ? new Date(ms).toISOString() : fallback;
}
/** Pure. Forward → one record + one snapshot (deterministic ids). Step back → tombstones only, no new record. */
function planStageMove(input) {
	const { fieldId, season, scope, fromStage, toStage, forward, rail, kind, snapshotSeason, payload, nowIso } = input;
	const varietalId = scope === "field" ? null : scope;
	if (forward) return {
		upsert: [{
			id: stageRecordId(fieldId, season, scope, toStage),
			fieldId,
			varietalId,
			season,
			fromStage,
			toStage,
			advancedAt: nowIso,
			authorUserId: null,
			updatedAt: nowIso,
			deletedAt: null
		}],
		tombstoneIds: [],
		snapshots: [{
			id: snapshotId(fieldId, snapshotSeason, scope, kind, toStage),
			fieldId,
			varietalId,
			season: snapshotSeason,
			kind,
			stage: toStage,
			takenAt: nowIso,
			authorUserId: null,
			payload,
			updatedAt: nowIso,
			deletedAt: null
		}]
	};
	const tombstoneIds = [];
	const snapshots = [];
	const fromIdx = fromStage ? rail.indexOf(fromStage) : -1;
	const toIdx = rail.indexOf(toStage);
	if (fromIdx >= 0 && toIdx >= 0 && fromIdx > toIdx) for (let index = toIdx + 1; index <= fromIdx; index += 1) {
		const stage = rail[index];
		tombstoneIds.push(stageRecordId(fieldId, season, scope, stage));
		snapshots.push({
			id: snapshotId(fieldId, snapshotSeason, scope, "stage", stage),
			fieldId,
			varietalId,
			season: snapshotSeason,
			kind: "stage",
			stage,
			takenAt: nowIso,
			authorUserId: null,
			payload: null,
			updatedAt: nowIso,
			deletedAt: nowIso
		});
	}
	return {
		upsert: [],
		tombstoneIds,
		snapshots
	};
}
/**
* FX-12. Full tombstone rows for a step back, one per `planStageMove(input).tombstoneIds` id, in the same order,
* so a row this device never pulled is still undone on the server. Forward → [].
*/
function stageTombstoneRows(input) {
	if (input.forward) return [];
	const ids = planStageMove(input).tombstoneIds;
	if (ids.length === 0) return [];
	const { fieldId, season, scope, rail, toStage, nowIso } = input;
	const varietalId = scope === "field" ? null : scope;
	const first = rail.indexOf(toStage) + 1;
	return ids.map((id, offset) => ({
		id,
		fieldId,
		varietalId,
		season,
		fromStage: rail[first + offset - 1] ?? null,
		toStage: rail[first + offset],
		advancedAt: nowIso,
		authorUserId: null,
		updatedAt: nowIso,
		deletedAt: nowIso
	}));
}
/** The doc after the ops a move committed, through the same reducer. A fold that fails keeps the doc it had. */
function foldOps(doc, ops) {
	let after = doc;
	for (const op of ops) {
		const next = applyOp(after, {
			...op,
			baseVersion: after.version
		});
		if (next.ok) after = next.doc;
	}
	return after;
}
/** Read-time collapse for legacy random-id rows. Writes nothing. */
function liveStageRecords(rows) {
	const groups = /* @__PURE__ */ new Map();
	for (const row of rows) {
		if (!row || row.deletedAt) continue;
		const key = `${row.fieldId}|${row.season}|${row.varietalId ?? "field"}|${row.toStage}`;
		const have = groups.get(key);
		if (!have || stampMs(row.advancedAt) > stampMs(have.advancedAt)) groups.set(key, row);
	}
	return [...groups.values()];
}
/** Moved here from stage-sync.ts unchanged, except: id cap 160 (a baby id is ~93 chars). */
function asStage(value) {
	if (!value || typeof value !== "object") return null;
	const row = value;
	if (typeof row.id !== "string" || !row.id) return null;
	if (typeof row.fieldId !== "string" || !row.fieldId) return null;
	if (typeof row.toStage !== "string" || !row.toStage) return null;
	if (typeof row.season !== "number") return null;
	return {
		id: row.id.slice(0, 160),
		fieldId: row.fieldId.slice(0, 80),
		varietalId: typeof row.varietalId === "string" ? row.varietalId.slice(0, 80) : null,
		season: row.season,
		fromStage: typeof row.fromStage === "string" ? row.fromStage : null,
		toStage: row.toStage.slice(0, 40),
		advancedAt: typeof row.advancedAt === "string" && row.advancedAt ? row.advancedAt : (/* @__PURE__ */ new Date()).toISOString(),
		authorUserId: null,
		updatedAt: typeof row.updatedAt === "string" && row.updatedAt ? row.updatedAt : (/* @__PURE__ */ new Date()).toISOString(),
		deletedAt: typeof row.deletedAt === "string" ? row.deletedAt : null
	};
}
/** Moved here from stage-sync.ts unchanged, except: id cap 160 and deletedAt is read. */
function asSnapshot(value) {
	if (!value || typeof value !== "object") return null;
	const row = value;
	if (typeof row.id !== "string" || !row.id) return null;
	if (typeof row.fieldId !== "string" || !row.fieldId) return null;
	if (row.kind !== "stage" && row.kind !== "season_close") return null;
	if (typeof row.season !== "number") return null;
	return {
		id: row.id.slice(0, 160),
		fieldId: row.fieldId.slice(0, 80),
		varietalId: typeof row.varietalId === "string" ? row.varietalId.slice(0, 80) : null,
		season: row.season,
		kind: row.kind,
		stage: typeof row.stage === "string" ? row.stage.slice(0, 40) : null,
		takenAt: typeof row.takenAt === "string" && row.takenAt ? row.takenAt : (/* @__PURE__ */ new Date()).toISOString(),
		authorUserId: null,
		payload: row.payload ?? {},
		updatedAt: typeof row.updatedAt === "string" && row.updatedAt ? row.updatedAt : (/* @__PURE__ */ new Date()).toISOString(),
		deletedAt: typeof row.deletedAt === "string" ? row.deletedAt : null
	};
}
//#endregion
export { liveStageRecords as a, stageTombstoneRows as c, isoStamp as i, stampMs as l, asStage as n, planStageMove as o, foldOps as r, stageScope as s, asSnapshot as t };
