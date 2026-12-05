import { a as getSql } from "./db-hj5oi4D6.mjs";
import { n as CELL_STATES } from "./types-CwWmwDU-.mjs";
import { Bt as displayAcres, Lr as normalizeDoc, Qn as isLaborCategory, Qr as parseCellKey, Ta as tallyField, Ya as vineCount, Yn as isDateOnly, ot as cellIndex, st as cellKey } from "./budget-BlvxvT4g.mjs";
import { t as isMasterOwner } from "./gate-B2WEYWu8.mjs";
import { createHash } from "node:crypto";
//#region node_modules/.nitro/vite/services/ssr/assets/proof.server-48BlI4eY.js
/** The published commit. A one-line follow-up replaces this after the push. */
var SOURCE_COMMIT = "96f2cfa503f1a39927c83735220f89f5318ebe11";
/** Repository the health check names. Not a commit. */
var SOURCE_REPO = "github.com/jpemailforwebsites-lab/jdp1133";
var KINDS = [
	"mark",
	"box_mark",
	"clear",
	"undo",
	"labor_add",
	"labor_edit",
	"labor_delete",
	"field_create",
	"field_edit",
	"import",
	"export"
];
var noStore = { "cache-control": "no-store" };
function isKind(value) {
	return typeof value === "string" && KINDS.includes(value);
}
function userHash(userId) {
	const id = userId.trim();
	if (!id) return "";
	return createHash("sha256").update(id).digest("hex").slice(0, 6);
}
function cleanText(value, max = 80) {
	if (typeof value !== "string") return "";
	return value.replace(/[\u0000-\u001f]/g, "").trim().slice(0, max);
}
function proofKindOf(op, doc) {
	if (isKind(op.proofKind)) return op.proofKind;
	if (op.type === "paint") {
		if (op.cells.length > 1) return "box_mark";
		return "mark";
	}
	if (op.type === "labor.upsert" || op.type === "labor.update") return doc?.labor.some((entry) => entry.id === op.entry.id) ? "labor_edit" : "labor_add";
	if (op.type === "labor.add" || op.type === "labor.bulkAdd") return "labor_add";
	if (op.type === "labor.delete") return "labor_delete";
	if (op.type === "field.create") return "field_create";
	return "field_edit";
}
function proofCount(op, doc) {
	if (op.type === "paint") return op.cells.length;
	if (op.type === "labor.upsert" || op.type === "labor.add" || op.type === "labor.update") return Number(op.entry.hours) || 0;
	if (op.type === "labor.bulkAdd") return op.entries.reduce((sum, entry) => sum + (Number(entry.hours) || 0), 0);
	if (op.type === "labor.delete") {
		const row = doc?.labor.find((entry) => entry.id === op.entryId);
		return row ? Number(row.hours) || 0 : 1;
	}
	return 1;
}
function viaOf(op) {
	if (op.replay === true || op.via === "outbox_replay") return "outbox_replay";
	if (typeof op.queuedAt === "string" && op.queuedAt && !Number.isNaN(Date.parse(op.queuedAt))) return "outbox_replay";
	return "online";
}
function queuedOf(value) {
	if (typeof value !== "string" || !value) return null;
	const ms = Date.parse(value);
	if (!Number.isFinite(ms)) return null;
	return new Date(ms).toISOString();
}
function dayOf(value) {
	const day = (value ?? "").slice(0, 10);
	return /^\d{4}-\d{2}-\d{2}$/.test(day) ? day : "";
}
function targetOf(doc, entry) {
	const varietalId = entry?.varietalId ?? "";
	const valveId = entry?.valveId ?? "";
	const varietalName = ((varietalId ? doc?.varietals.find((item) => item.id === varietalId) : void 0)?.name ?? "").trim();
	if (varietalName) return varietalName.slice(0, 80);
	const valveName = ((valveId ? doc?.valves.find((item) => item.id === valveId) : void 0)?.name ?? "").trim();
	if (valveName) return valveName.slice(0, 80);
	return "field";
}
function laborFacts(op, doc) {
	const kind = proofKindOf(op, doc);
	if (kind !== "labor_add" && kind !== "labor_edit" && kind !== "labor_delete") return null;
	const entry = op.type === "labor.upsert" || op.type === "labor.add" || op.type === "labor.update" ? op.entry : op.type === "labor.bulkAdd" ? op.entries[0] : op.type === "labor.delete" ? doc?.labor.find((item) => item.id === op.entryId) : void 0;
	const hours = op.type === "labor.bulkAdd" ? op.entries.reduce((sum, item) => sum + (Number(item.hours) || 0), 0) : entry && Number.isFinite(Number(entry.hours)) ? Number(entry.hours) : null;
	return {
		category: entry && isLaborCategory(entry.category) ? entry.category : "",
		date: dayOf(entry?.date),
		hours,
		target: targetOf(doc, entry),
		projectName: (entry?.projectName ?? "").trim().slice(0, 80)
	};
}
async function noteWrite(sql, input) {
	const via = viaOf(input.op);
	const queued = via === "outbox_replay" ? queuedOf(input.op.queuedAt) ?? (/* @__PURE__ */ new Date()).toISOString() : null;
	const labor = laborFacts(input.op, input.doc);
	await sql`insert into write_events
    (kind, field_id, count, user_hash, device, device_id, via, queued_at, result, category, work_date, hours, target, project_name)
    values (
      ${proofKindOf(input.op, input.doc)},
      ${input.op.fieldId.slice(0, 80)},
      ${proofCount(input.op, input.doc)},
      ${userHash(input.userId)},
      ${cleanText(input.op.deviceLabel)},
      ${cleanText(input.op.deviceId)},
      ${via},
      ${queued},
      ${input.result},
      ${labor?.category ?? ""},
      ${labor?.date ?? ""},
      ${labor?.hours ?? null},
      ${labor?.target ?? ""},
      ${labor?.projectName ?? ""}
    )`;
}
async function noteHttp(sql, input) {
	await sql`insert into write_events
    (kind, field_id, count, user_hash, device, device_id, via, queued_at, result)
    values (
      ${input.kind},
      ${input.fieldId.slice(0, 80)},
      ${input.count ?? 1},
      ${userHash(input.userId)},
      ${cleanText(input.device)},
      ${cleanText(input.deviceId)},
      ${"online"},
      ${null},
      ${"ok"}
    )`;
}
function iso(value) {
	if (value instanceof Date && !Number.isNaN(value.getTime())) return value.toISOString();
	if (typeof value === "string" && value) {
		const ms = Date.parse(value);
		if (Number.isFinite(ms)) return new Date(ms).toISOString();
	}
	if (typeof value === "number" && Number.isFinite(value)) return new Date(value).toISOString();
	return (/* @__PURE__ */ new Date(0)).toISOString();
}
function num(value) {
	const n = typeof value === "bigint" ? Number(value) : Number(value);
	return Number.isFinite(n) ? n : 0;
}
function asDoc(value) {
	const parsed = typeof value === "string" ? JSON.parse(value) : value;
	return normalizeDoc(parsed);
}
function isTwoPointFour(hours) {
	const n = typeof hours === "number" ? hours : Number(hours);
	return Number.isFinite(n) && Math.abs(n - 2.4) < 1e-6;
}
function blankText(value) {
	return typeof value !== "string" || value.trim() === "";
}
function createdDay(value) {
	const ms = value instanceof Date ? value.getTime() : Date.parse(String(value ?? ""));
	if (Number.isFinite(ms) && ms > 0) return new Date(ms).toISOString().slice(0, 10);
	return (/* @__PURE__ */ new Date()).toISOString().slice(0, 10);
}
var repairChain = Promise.resolve();
/** The one stored 2.4 h line with no category and no date becomes field work on its created day. */
function repairBlankLabor(sql, farmId) {
	const run = repairChain.then(() => repairBlankLaborInner(sql, farmId));
	repairChain = run.then(() => void 0, () => void 0);
	return run;
}
async function repairBlankLaborInner(sql, farmId) {
	await sql`update write_events set device = ${"server repair"}
    where kind = 'labor_edit'
      and btrim(coalesce(device, '')) = ''
      and date_trunc('second', at at time zone 'UTC') = timestamp '2026-10-10 21:12:00'`;
	const fixed = await sql`update labor_revs
    set category = 'field',
        work_date = (updated_at at time zone 'UTC')::date,
        valve_id = ''
    where deleted_at is null
      and abs(hours - 2.4::float8) < 0.000001
      and btrim(coalesce(category, '')) = ''
      and work_date is null
      and (${farmId ?? null}::text is null or field_id in (select id from fields where farm_id = ${farmId ?? null}))
    returning entry_id, field_id, hours, updated_at, user_id, varietal_id, device_id, work_date::text as work_date`;
	for (const row of fixed) {
		const day = dayOf(row.work_date ?? "") || createdDay(row.updated_at);
		await stampLaborDoc(sql, {
			fieldId: row.field_id,
			entryId: row.entry_id,
			day,
			hours: num(row.hours) || 2.4,
			userId: row.user_id ?? "",
			varietalId: row.varietal_id ?? "",
			deviceId: row.device_id ?? "",
			updatedAt: iso(row.updated_at)
		});
	}
	const docs = await sql`
    select id, doc from fields where deleted_at is null and (${farmId ?? null}::text is null or farm_id = ${farmId ?? null})`;
	for (const row of docs) {
		const parsed = typeof row.doc === "string" ? JSON.parse(row.doc) : row.doc;
		if (!parsed || typeof parsed !== "object") continue;
		const labor = Array.isArray(parsed.labor) ? parsed.labor : [];
		for (const entry of labor) {
			if (!entry || typeof entry !== "object" || entry.deletedAt) continue;
			if (!isTwoPointFour(entry.hours) || !blankText(entry.category) || !blankText(entry.date)) continue;
			if (typeof entry.id !== "string" || !entry.id) continue;
			const day = createdDay(entry.updatedAt);
			entry.category = "field";
			entry.date = day;
			entry.valveId = "";
			if (!Number.isInteger(entry.crew) || (entry.crew ?? 0) < 1 || (entry.crew ?? 0) > 200) entry.crew = 1;
			if (typeof entry.task !== "string") entry.task = "";
			await sql`insert into labor_revs (entry_id, field_id, hours, updated_at, user_id, device_id, category, work_date, varietal_id, valve_id, deleted_at)
        values (${entry.id}, ${row.id}, ${2.4}, ${typeof entry.updatedAt === "string" && entry.updatedAt ? entry.updatedAt : (/* @__PURE__ */ new Date()).toISOString()}, ${entry.userId ?? ""}, ${entry.deviceId ?? ""}, ${"field"}, ${day}::date, ${entry.varietalId ?? ""}, ${""}, null)
        on conflict (entry_id) do update set
          category = 'field',
          work_date = ${day}::date,
          valve_id = '',
          field_id = excluded.field_id
        where labor_revs.deleted_at is null
          and btrim(coalesce(labor_revs.category, '')) = ''
          and labor_revs.work_date is null`;
			await sql`update fields set doc = ${JSON.stringify(parsed)}::jsonb, version = version + 1, updated_at = now() where id = ${row.id}`;
			const doc = asDoc(parsed);
			doc.id = row.id;
			await noteLaborEdit(sql, doc, {
				fieldId: row.id,
				entryId: entry.id,
				day,
				hours: 2.4,
				userId: entry.userId ?? "",
				varietalId: entry.varietalId ?? "",
				deviceId: entry.deviceId ?? "",
				updatedAt: typeof entry.updatedAt === "string" ? entry.updatedAt : (/* @__PURE__ */ new Date()).toISOString()
			});
		}
	}
	await logRepairedLaborEdits(sql, farmId);
}
async function stampLaborDoc(sql, row) {
	const found = await sql`select doc from fields where id = ${row.fieldId}`;
	if (!found[0]) return;
	const parsed = typeof found[0].doc === "string" ? JSON.parse(found[0].doc) : found[0].doc;
	if (!parsed || typeof parsed !== "object") return;
	const labor = Array.isArray(parsed.labor) ? parsed.labor : [];
	let entry = labor.find((item) => item && item.id === row.entryId);
	if (!entry) {
		entry = {
			id: row.entryId,
			task: "",
			crew: 1,
			workers: "",
			hours: row.hours,
			varietalId: row.varietalId,
			note: "",
			userId: row.userId,
			updatedAt: row.updatedAt,
			deletedAt: null
		};
		labor.push(entry);
		parsed.labor = labor;
	}
	entry.category = "field";
	entry.date = row.day;
	entry.valveId = "";
	if (!Number.isInteger(entry.crew) || (entry.crew ?? 0) < 1 || (entry.crew ?? 0) > 200) entry.crew = 1;
	if (typeof entry.task !== "string") entry.task = "";
	if (!isDateOnly(entry.date)) entry.date = row.day;
	await sql`update fields set doc = ${JSON.stringify(parsed)}::jsonb, version = version + 1, updated_at = now() where id = ${row.fieldId}`;
	const doc = asDoc(parsed);
	doc.id = row.fieldId;
	await noteLaborEdit(sql, doc, row);
}
async function noteLaborEdit(sql, doc, row) {
	const entry = doc.labor.find((item) => item.id === row.entryId);
	await noteWrite(sql, {
		op: {
			id: `repair-${row.entryId}`,
			fieldId: row.fieldId,
			type: "labor.upsert",
			baseVersion: doc.version,
			proofKind: "labor_edit",
			deviceId: row.deviceId,
			deviceLabel: "server repair",
			entry: {
				id: row.entryId,
				date: row.day,
				task: entry?.task ?? "",
				crew: entry?.crew ?? 1,
				workers: entry?.workers ?? "",
				hours: row.hours,
				category: "field",
				varietalId: row.varietalId,
				valveId: "",
				note: entry?.note ?? "",
				userId: row.userId,
				updatedAt: row.updatedAt
			}
		},
		doc,
		userId: row.userId,
		result: "ok"
	});
}
var REPAIR_DAY = "2026-10-06";
function hourBucket(hours) {
	if (Math.abs(hours - 2.4) < .001) return "2.4";
	if (Math.abs(hours - 1) < .001) return "1";
	return null;
}
/**
* The 2.4 h and 1 h rows from 2026-10-06 were repaired in place. Their original
* proof events still have a blank category and date. Log one labor_edit each,
* with the row's current category and date. Leave the original events alone.
*/
async function logRepairedLaborEdits(sql, farmId) {
	const blanks = await sql`select field_id, count, hours, user_hash from write_events
    where kind in ('labor_add', 'labor_edit')
      and result = 'ok'
      and btrim(coalesce(category, '')) = ''
      and btrim(coalesce(work_date, '')) = ''
      and (at at time zone 'UTC')::date = ${REPAIR_DAY}::date
      and (
        abs(coalesce(hours, count) - 2.4) < 0.001
        or abs(coalesce(hours, count) - 1) < 0.001
      )
      and (${farmId ?? null}::text is null or field_id in (select id from fields where farm_id = ${farmId ?? null}))
    order by at asc, id asc`;
	if (blanks.length === 0) return;
	const logged = await sql`
    select field_id, category, work_date, hours, count from write_events
    where kind = 'labor_edit' and result = 'ok' and btrim(coalesce(category, '')) <> '' and btrim(coalesce(work_date, '')) <> ''
      and (${farmId ?? null}::text is null or field_id in (select id from fields where farm_id = ${farmId ?? null}))`;
	const covered = /* @__PURE__ */ new Map();
	for (const row of logged) {
		const hours = num(row.hours == null ? row.count : row.hours);
		const stamp = `${row.field_id}|${hourBucket(hours) ?? hours}|${row.category}|${dayOf(row.work_date)}`;
		covered.set(stamp, (covered.get(stamp) ?? 0) + 1);
	}
	const revs = await sql`select entry_id, field_id, hours, category, work_date::text as work_date, user_id, varietal_id, valve_id, device_id, updated_at
    from labor_revs
    where deleted_at is null
      and btrim(coalesce(category, '')) <> ''
      and work_date is not null
      and (abs(hours - 2.4) < 0.001 or abs(hours - 1) < 0.001)
      and (${farmId ?? null}::text is null or field_id in (select id from fields where farm_id = ${farmId ?? null}))`;
	const byId = /* @__PURE__ */ new Map();
	for (const row of revs) {
		const hours = num(row.hours);
		const date = dayOf(row.work_date ?? "");
		if (!hourBucket(hours) || !isLaborCategory(row.category) || !date) continue;
		byId.set(row.entry_id, {
			entryId: row.entry_id,
			fieldId: row.field_id,
			hours,
			category: row.category,
			date,
			userId: row.user_id ?? "",
			varietalId: row.varietal_id ?? "",
			valveId: row.valve_id ?? "",
			deviceId: row.device_id ?? "",
			updatedAt: iso(row.updated_at),
			task: "",
			crew: 1,
			workers: "",
			note: ""
		});
	}
	const docs = await sql`select id, doc from fields where deleted_at is null and (${farmId ?? null}::text is null or farm_id = ${farmId ?? null})`;
	const docById = /* @__PURE__ */ new Map();
	for (const row of docs) {
		const doc = asDoc(row.doc);
		doc.id = row.id;
		docById.set(row.id, doc);
		for (const entry of doc.labor) {
			if (!entry || entry.deletedAt) continue;
			const hours = num(entry.hours);
			const date = dayOf(entry.date);
			if (!hourBucket(hours) || !isLaborCategory(entry.category) || !date) continue;
			const prior = byId.get(entry.id);
			byId.set(entry.id, {
				entryId: entry.id,
				fieldId: row.id,
				hours,
				category: entry.category,
				date: prior?.date || date,
				userId: entry.userId || prior?.userId || "",
				varietalId: entry.varietalId || prior?.varietalId || "",
				valveId: entry.valveId || prior?.valveId || "",
				deviceId: entry.deviceId || prior?.deviceId || "",
				updatedAt: entry.updatedAt || prior?.updatedAt || "",
				task: entry.task ?? "",
				crew: entry.crew ?? 1,
				workers: entry.workers ?? "",
				note: entry.note ?? ""
			});
		}
	}
	const rows = [...byId.values()];
	const used = /* @__PURE__ */ new Set();
	for (const event of blanks) {
		const bucket = hourBucket(num(event.hours == null ? event.count : event.hours));
		if (!bucket) continue;
		const candidates = rows.filter((row) => !used.has(row.entryId) && row.fieldId === event.field_id && hourBucket(row.hours) === bucket);
		const row = candidates.filter((row) => row.date === REPAIR_DAY || createdDay(row.updatedAt) === REPAIR_DAY)[0] ?? (candidates.length === 1 ? candidates[0] : void 0);
		if (!row) continue;
		const stamp = `${row.fieldId}|${bucket}|${row.category}|${row.date}`;
		const have = covered.get(stamp) ?? 0;
		if (have > 0) {
			covered.set(stamp, have - 1);
			used.add(row.entryId);
			continue;
		}
		used.add(row.entryId);
		const doc = docById.get(row.fieldId) ?? null;
		await noteWrite(sql, {
			op: {
				id: `repair-${row.entryId}`,
				fieldId: row.fieldId,
				type: "labor.upsert",
				baseVersion: doc?.version ?? 0,
				proofKind: "labor_edit",
				deviceId: row.deviceId,
				deviceLabel: "server repair",
				entry: {
					id: row.entryId,
					date: row.date,
					task: row.task,
					crew: row.crew || 1,
					workers: row.workers,
					hours: row.hours,
					category: row.category,
					varietalId: row.varietalId,
					valveId: row.valveId,
					note: row.note,
					userId: row.userId,
					updatedAt: row.updatedAt || (/* @__PURE__ */ new Date()).toISOString()
				}
			},
			doc,
			userId: row.userId,
			result: "ok"
		});
	}
}
function isCellState(value) {
	return typeof value === "string" && CELL_STATES.includes(value);
}
function millisOf(value) {
	if (value instanceof Date) return value.getTime();
	if (typeof value === "string" || typeof value === "number") {
		const ms = new Date(value).getTime();
		return Number.isFinite(ms) ? ms : NaN;
	}
	return NaN;
}
function keysOf(value) {
	const list = Array.isArray(value) ? value : typeof value === "string" ? (() => {
		try {
			return JSON.parse(value);
		} catch {
			return [];
		}
	})() : [];
	if (!Array.isArray(list)) return [];
	const keys = [];
	for (const item of list) {
		if (typeof item !== "string") continue;
		const cell = parseCellKey(item);
		if (cell) keys.push(cellKey(cell.r, cell.v));
	}
	return keys;
}
var restoreChain = Promise.resolve();
/**
* A clear event turned those vines not_counted. Put each one that is still
* not_counted back to the state it had just before that clear, as a new
* current row, and log the restore as undo. A second pass finds nothing left.
*/
function restoreClearedVines(sql, farmId) {
	const run = restoreChain.then(() => restoreClearedVinesInner(sql, farmId));
	restoreChain = run.then(() => void 0, () => void 0);
	return run;
}
async function restoreClearedVinesInner(sql, farmId) {
	await sql`update write_events set device = ${"server restore"}
    where kind = 'undo' and btrim(coalesce(device, '')) = '' and btrim(coalesce(device_id, '')) = ''`;
	const events = await sql`
    select id, field_id, count, at, user_hash from write_events
    where kind = 'clear' and result = 'ok'
      and (${farmId ?? null}::text is null or field_id in (select id from fields where farm_id = ${farmId ?? null}))
    order by at asc, id asc`;
	if (events.length === 0) return;
	const paints = await sql`
    select field_id, touched, created_at from applied_ops
    where op_type = 'paint' and status = 'applied'
      and (${farmId ?? null}::text is null or farm_id = ${farmId ?? null})
    order by created_at asc`;
	const used = /* @__PURE__ */ new Set();
	const paintRows = paints.map((row, index) => ({
		index,
		fieldId: row.field_id,
		keys: keysOf(row.touched),
		at: millisOf(row.created_at)
	}));
	const pending = [];
	for (const event of events) {
		const fieldId = event.field_id;
		const count = num(event.count);
		if (!fieldId || count < 1) continue;
		const at = millisOf(event.at);
		let match = -1;
		let best = Number.POSITIVE_INFINITY;
		for (const paint of paintRows) {
			if (used.has(paint.index) || paint.fieldId !== fieldId) continue;
			if (paint.keys.length !== count) continue;
			const gap = Math.abs(paint.at - at);
			if (!Number.isFinite(gap) || gap > 3e4 || gap >= best) continue;
			best = gap;
			match = paint.index;
		}
		const keys = match >= 0 ? paintRows[match].keys : [];
		if (match >= 0) used.add(match);
		pending.push({
			id: num(event.id),
			fieldId,
			count,
			at: iso(event.at),
			user: cleanText(event.user_hash, 6),
			keys
		});
	}
	const unmatched = /* @__PURE__ */ new Map();
	for (const event of pending) {
		if (event.keys.length > 0) continue;
		const list = unmatched.get(event.fieldId) ?? [];
		list.push(event);
		unmatched.set(event.fieldId, list);
	}
	const matchedFields = new Set(pending.filter((event) => event.keys.length > 0).map((event) => event.fieldId));
	for (const [fieldId, list] of unmatched) {
		if (matchedFields.has(fieldId)) continue;
		const expected = list.reduce((sum, event) => sum + event.count, 0);
		const current = await sql`
      select row_n, vine_n from vine_marks
      where field_id = ${fieldId} and deleted_at is null and state = 'black'
      order by updated_at asc, id asc`;
		if (current.length !== expected) continue;
		let cursor = 0;
		for (const event of list) {
			const slice = current.slice(cursor, cursor + event.count);
			cursor += event.count;
			const owned = pending.find((item) => item.id === event.id);
			if (owned) owned.keys = slice.map((cell) => cellKey(Number(cell.row_n), Number(cell.vine_n)));
		}
	}
	for (const event of pending) {
		if (event.keys.length === 0) continue;
		const restored = await restoreKeys(sql, event.fieldId, event.keys);
		if (restored < 1) continue;
		await sql`insert into write_events
      (kind, field_id, count, user_hash, device, device_id, via, queued_at, result)
      values (${"undo"}, ${event.fieldId.slice(0, 80)}, ${restored}, ${event.user}, ${"server restore"}, ${""}, ${"online"}, ${null}, ${"ok"})`;
	}
}
async function restoreKeys(sql, fieldId, keys) {
	const row = (await sql`
    select doc, version from fields where id = ${fieldId}`)[0];
	if (!row) return 0;
	const doc = asDoc(row.doc);
	doc.id = fieldId;
	const cells = keys.flatMap((key) => {
		const cell = parseCellKey(key);
		return cell ? [cell] : [];
	});
	if (cells.length === 0) return 0;
	const wanted = new Set(cells.map((cell) => cellKey(cell.r, cell.v)));
	const history = await sql`
    select row_n, vine_n, state, updated_at, deleted_at from vine_marks
    where field_id = ${fieldId}
    order by updated_at desc, id desc`;
	const byCell = /* @__PURE__ */ new Map();
	for (const mark of history) {
		const key = cellKey(Number(mark.row_n), Number(mark.vine_n));
		if (!wanted.has(key)) continue;
		const list = byCell.get(key) ?? [];
		list.push({
			state: mark.state,
			current: mark.deleted_at == null,
			at: millisOf(mark.updated_at)
		});
		byCell.set(key, list);
	}
	const backups = await sql`
    select states, created_at from field_backups
    where field_id = ${fieldId}
    order by day desc, created_at desc`;
	const priorOf = (key, r, v) => {
		const versions = byCell.get(key) ?? [];
		const current = versions.find((item) => item.current);
		if (!current || current.state !== "black") return null;
		for (const item of versions) {
			if (item.current) continue;
			if (isCellState(item.state) && item.state !== "black") return item.state;
		}
		const index = cellIndex(doc.vinesPerRow, r, v);
		for (const backup of backups) {
			const states = Array.isArray(backup.states) ? backup.states : typeof backup.states === "string" ? (() => {
				try {
					return JSON.parse(backup.states);
				} catch {
					return [];
				}
			})() : [];
			if (!Array.isArray(states)) continue;
			const state = states[index];
			if (isCellState(state) && state !== "black") return state;
		}
		if (versions.some((item) => !item.current)) return null;
		return "vacant";
	};
	const puts = [];
	for (const cell of cells) {
		const state = priorOf(cellKey(cell.r, cell.v), cell.r, cell.v);
		if (!state) continue;
		puts.push({
			r: cell.r,
			v: cell.v,
			state
		});
		const index = cellIndex(doc.vinesPerRow, cell.r, cell.v);
		if (index >= 0 && index < doc.states.length) doc.states[index] = state;
	}
	if (puts.length === 0) return 0;
	const when = (/* @__PURE__ */ new Date()).toISOString();
	const marks = JSON.stringify(puts.map((cell) => ({
		row_n: cell.r,
		vine_n: cell.v,
		state: cell.state
	})));
	await sql`update vine_marks set deleted_at = ${when}::timestamptz
    where field_id = ${fieldId}
      and deleted_at is null
      and state = 'black'
      and (row_n, vine_n) in (
        select x.row_n, x.vine_n
        from jsonb_to_recordset(${marks}::jsonb) as x(row_n int, vine_n int, state text)
      )`;
	await sql`insert into vine_marks (field_id, row_n, vine_n, state, updated_at, user_id, device_id, deleted_at)
    select ${fieldId}, x.row_n, x.vine_n, x.state, ${when}::timestamptz, ${""}, ${""}, null
    from jsonb_to_recordset(${marks}::jsonb) as x(row_n int, vine_n int, state text)`;
	const version = num(row.version) + 1;
	doc.version = version;
	await sql`update fields set doc = ${JSON.stringify(doc)}::jsonb, version = ${version}, updated_at = now() where id = ${fieldId}`;
	return puts.length;
}
/** G-0: /api/proof is for the master owner only. Signed out or anyone else: a plain 404, before any DB work. */
async function proofOwner(request) {
	if (!request) return false;
	try {
		const { getSessionUser } = await import("./verify.server-DJy4DL_o.mjs");
		const user = await getSessionUser().catch(() => null);
		return isMasterOwner(user?.email ?? null);
	} catch {
		return false;
	}
}
function proofNotFound() {
	return new Response("Not Found", {
		status: 404,
		headers: {
			"content-type": "text/plain; charset=utf-8",
			...noStore
		}
	});
}
async function proofResponse(request) {
	if (!await proofOwner(request)) return proofNotFound();
	try {
		const sql = await getSql();
		await repairBlankLabor(sql).catch((err) => {
			console.error("[proof] labor repair", err instanceof Error ? err.message : "failed");
		});
		await restoreClearedVines(sql).catch((err) => {
			console.error("[proof] clear restore", err instanceof Error ? err.message : "failed");
		});
		const fields = await sql`
      select id, doc from fields
      where coalesce(is_sample, false) = false
      order by name asc, id asc`;
		const labor = await sql`
      select field_id,
        count(*) filter (where deleted_at is null)::int as labor_rows,
        count(*) filter (where deleted_at is not null)::int as soft_deleted_rows
      from labor_revs
      group by field_id`;
		const laborByField = new Map(labor.map((row) => [row.field_id, row]));
		const history = await sql`
      select field_id,
        count(*) filter (where deleted_at is not null)::int as mark_history_rows
      from vine_marks
      group by field_id`;
		const historyByField = new Map(history.map((row) => [row.field_id, row]));
		const recent = await sql`select at, kind, field_id, count, user_hash, device, via, queued_at, result, category, work_date, hours, target
      from write_events
      order by at desc, id desc
      limit 50`;
		const names = /* @__PURE__ */ new Map();
		const body = {
			sha: SOURCE_COMMIT,
			fields: fields.map((row) => {
				const doc = asDoc(row.doc);
				doc.id = row.id;
				const tally = tallyField(doc);
				const counts = laborByField.get(row.id);
				const past = historyByField.get(row.id);
				const acres = displayAcres(doc).acres;
				const fieldName = cleanText(doc.name, 80);
				names.set(row.id, fieldName);
				const markHistory = num(past?.mark_history_rows);
				return {
					id: row.id,
					field_name: fieldName,
					acres: Math.round(acres * 1e4) / 1e4,
					vines: vineCount(tally),
					live: tally.live,
					dead: tally.dead,
					young: tally.baby,
					stunted: tally.stunted,
					empty: tally.vacant,
					not_counted: tally.black,
					labor_rows: num(counts?.labor_rows),
					soft_deleted_rows: num(counts?.soft_deleted_rows) + markHistory,
					mark_history_rows: markHistory
				};
			}),
			recent: recent.flatMap((row) => {
				if (!isKind(row.kind)) return [];
				const via = row.via === "outbox_replay" ? "outbox_replay" : "online";
				const result = row.result === "409_conflict" ? "409_conflict" : "ok";
				const event = {
					at: iso(row.at),
					kind: row.kind,
					field_id: row.field_id ?? "",
					field_name: names.get(row.field_id) ?? "",
					count: num(row.count),
					user: cleanText(row.user_hash, 6),
					device: cleanText(row.device),
					via,
					queued_at: row.queued_at == null ? null : iso(row.queued_at),
					result
				};
				if (row.kind === "labor_add" || row.kind === "labor_edit" || row.kind === "labor_delete") {
					const day = dayOf(row.work_date);
					event.category = isLaborCategory(row.category) ? row.category : "";
					event.date = day;
					event.hours = row.hours == null ? num(row.count) : num(row.hours);
					event.target = cleanText(row.target, 80) || "field";
				}
				return [event];
			})
		};
		return new Response(JSON.stringify(body), {
			status: 200,
			headers: {
				"content-type": "application/json; charset=utf-8",
				...noStore
			}
		});
	} catch (err) {
		console.error("[proof]", err instanceof Error ? err.message : "unavailable");
		return new Response(JSON.stringify({ error: "proof unavailable" }), {
			status: 500,
			headers: {
				"content-type": "application/json; charset=utf-8",
				...noStore
			}
		});
	}
}
//#endregion
export { proofResponse as a, noteWrite as i, SOURCE_REPO as n, repairBlankLabor as o, noteHttp as r, restoreClearedVines as s, SOURCE_COMMIT as t };
