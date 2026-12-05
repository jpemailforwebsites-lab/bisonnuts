import { oa as sendSeason, ta as seasonOf } from "./budget-BlvxvT4g.mjs";
import { t as isMasterOwner } from "./gate-B2WEYWu8.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/handler-Cmp9MdH9.js
var listeners = /* @__PURE__ */ new Set();
function onDeviceWrite(listener) {
	listeners.add(listener);
	return () => listeners.delete(listener);
}
function noteDeviceWrite() {
	for (const listener of listeners) try {
		listener();
	} catch {}
}
var DB_NAME = "fieldview";
var STORE = "lab-files";
var KV = "kv";
var DB_VERSION = 2;
function openDb() {
	return new Promise((resolve, reject) => {
		const req = indexedDB.open(DB_NAME, DB_VERSION);
		req.onupgradeneeded = () => {
			const db = req.result;
			if (!db.objectStoreNames.contains(KV)) db.createObjectStore(KV);
			if (!db.objectStoreNames.contains(STORE)) db.createObjectStore(STORE);
		};
		req.onsuccess = () => resolve(req.result);
		req.onerror = () => reject(req.error);
	});
}
async function putLabFile(id, data) {
	if (typeof indexedDB === "undefined" || !id || !data) return;
	const db = await openDb();
	await new Promise((resolve, reject) => {
		const tx = db.transaction(STORE, "readwrite");
		tx.objectStore(STORE).put(data, id);
		tx.oncomplete = () => resolve();
		tx.onerror = () => reject(tx.error);
	});
	db.close();
}
async function getLabFileLocal(id) {
	if (typeof indexedDB === "undefined" || !id) return null;
	const db = await openDb();
	const result = await new Promise((resolve, reject) => {
		const req = db.transaction(STORE, "readonly").objectStore(STORE).get(id);
		req.onsuccess = () => resolve(req.result ?? null);
		req.onerror = () => reject(req.error);
	});
	db.close();
	return result;
}
/** Readers still use this device key. A signed-in editor also copies each row up. */
var KEY = "fv.plan.evidence.v1";
/** Entered lab name, or "Lab report {year}" when the name was left blank. */
function reportTitle(report) {
	const name = report.lab?.trim() ?? "";
	if (name) return name;
	const year = (report.date ?? "").slice(0, 4);
	return /^\d{4}$/.test(year) ? `Lab report ${year}` : "Lab report";
}
/** Exact tissue rule from Plan's latestPetiole (plan-basis.ts): counts only petiole or blade. */
function isPlanPetiole(report) {
	return report.kind === "tissue" && (report.tissue === "petiole" || report.tissue === "blade");
}
var evidenceVersion = 0;
var cachedBook = null;
var cachedVersion = -1;
var cachedRaw = null;
var scopeCache = /* @__PURE__ */ new Map();
function empty() {
	return {
		reports: [],
		jars: []
	};
}
function invalidateEvidence() {
	evidenceVersion += 1;
	cachedBook = null;
	cachedVersion = -1;
	cachedRaw = null;
	scopeCache.clear();
}
function peekRaw() {
	if (typeof localStorage === "undefined") return null;
	try {
		return localStorage.getItem(KEY);
	} catch {
		return null;
	}
}
function read() {
	const raw = peekRaw();
	if (cachedBook && cachedVersion === evidenceVersion && cachedRaw === raw) return cachedBook;
	if (cachedRaw !== raw) scopeCache.clear();
	if (typeof localStorage === "undefined") return empty();
	try {
		const parsed = JSON.parse(raw || "null");
		if (!parsed || !Array.isArray(parsed.reports) || !Array.isArray(parsed.jars)) cachedBook = empty();
		else {
			const needsMove = parsed.reports.some((row) => row.fileData);
			const book = needsMove ? stripFiles(parsed) : parsed;
			cachedBook = book;
			cachedVersion = evidenceVersion;
			if (needsMove) {
				const next = JSON.stringify(book);
				try {
					localStorage.setItem(KEY, next);
					cachedRaw = next;
				} catch {
					cachedRaw = raw;
				}
			} else cachedRaw = raw;
			return cachedBook;
		}
		cachedVersion = evidenceVersion;
		cachedRaw = raw;
		return cachedBook;
	} catch {
		cachedBook = empty();
		cachedVersion = evidenceVersion;
		cachedRaw = raw;
		return cachedBook;
	}
}
function stripFiles(book) {
	return {
		...book,
		reports: book.reports.map((row) => {
			if (!row.fileData) return row;
			const fileId = row.fileId || row.id;
			putLabFile(fileId, row.fileData);
			return {
				...row,
				fileId,
				fileData: "",
				hasFile: true
			};
		})
	};
}
function write(book) {
	if (typeof localStorage === "undefined") return { ok: true };
	const stripped = stripFiles(book);
	try {
		localStorage.setItem(KEY, JSON.stringify(stripped));
	} catch (err) {
		return {
			ok: false,
			reason: err instanceof DOMException && (err.name === "QuotaExceededError" || err.code === 22) ? "Storage full, report not saved" : "Could not save the report"
		};
	}
	invalidateEvidence();
	noteDeviceWrite();
	if (typeof window !== "undefined") window.dispatchEvent(new Event("fv-plan-evidence"));
	return { ok: true };
}
if (typeof window !== "undefined") {
	window.addEventListener("storage", (event) => {
		if (event.key === KEY) invalidateEvidence();
	});
	window.addEventListener("fv-plan-evidence", () => {
		invalidateEvidence();
	});
}
/** The report's season: the stored Season chip, else the season of its sample date, else null. */
function labSeason(report, lat) {
	if (typeof report.season === "number" && Number.isInteger(report.season)) return report.season;
	const day = (report.date ?? "").slice(0, 10);
	if (!/^\d{4}-\d{2}-\d{2}$/.test(day)) return null;
	return seasonOf(day, lat);
}
function resultValueKey(value) {
	const text = value.trim();
	if (!text) return "";
	const num = Number(text);
	return Number.isFinite(num) ? String(num) : text.toLowerCase();
}
function contentResults(report, includeRange) {
	return (report.results ?? []).map((row) => ({
		nutrient: (row.nutrient ?? "").trim().toLowerCase(),
		value: resultValueKey(row.value ?? ""),
		unit: (row.unit ?? "").trim().toLowerCase(),
		method: (row.method ?? "").trim(),
		rangeText: includeRange ? (row.rangeText ?? "").trim() : ""
	})).sort((a, b) => a.nutrient.localeCompare(b.nutrient) || a.value.localeCompare(b.value) || a.unit.localeCompare(b.unit) || a.method.localeCompare(b.method) || a.rangeText.localeCompare(b.rangeText));
}
function contentKey(report, lat, includeRange) {
	return JSON.stringify({
		fieldId: report.fieldId,
		scopeId: report.scopeId,
		kind: report.kind,
		tissue: report.tissue,
		timing: report.timing ?? "",
		season: labSeason(report, lat),
		sampleId: (report.sampleId ?? "").trim(),
		spotRow: report.spotRow ?? null,
		spotVine: report.spotVine ?? null,
		results: contentResults(report, includeRange)
	});
}
/**
* Two reports with the same key are the same lab report.
* The printed range is part of the content. Leaves out id, savedAt, editedAt, the sample date, lab name, report method, depth and the file.
*/
function labContentKey(report, lat) {
	return contentKey(report, lat, true);
}
/** Same sample, ignoring a missing printed range, so a rangeless copy can be filled in. */
function labIdentityKey(report, lat) {
	return contentKey(report, lat, false);
}
function printedRangeCount(report) {
	return (report.results ?? []).reduce((count, row) => count + (row.rangeText?.trim() ? 1 : 0), 0);
}
/** Read-time only. Same sample collapses to the copy with printed ranges, else the oldest savedAt. Storage is not changed. */
function collapse(reports) {
	const byKey = /* @__PURE__ */ new Map();
	for (const row of reports) {
		const key = labIdentityKey(row);
		const have = byKey.get(key);
		if (!have) {
			byKey.set(key, row);
			continue;
		}
		const rowRanges = printedRangeCount(row);
		const haveRanges = printedRangeCount(have);
		if (rowRanges > haveRanges || rowRanges === haveRanges && row.savedAt < have.savedAt) byKey.set(key, row);
	}
	return [...byKey.values()];
}
function reportsFor(fieldId, scopeId) {
	const raw = peekRaw();
	const key = `${fieldId}\0${scopeId}`;
	const hit = scopeCache.get(key);
	if (hit && hit.version === evidenceVersion && cachedRaw === raw) return hit.reports.slice();
	const reports = collapse(read().reports.filter((row) => row.fieldId === fieldId && (scopeId === "field" || row.scopeId === scopeId || row.scopeId === "field")));
	scopeCache.set(key, {
		version: evidenceVersion,
		reports
	});
	return reports.slice();
}
function duplicateIn(rows, report, lat) {
	const key = labIdentityKey(report, lat);
	const stored = rows.find((row) => row.id === report.id);
	if (stored && labIdentityKey(stored, lat) === key) return null;
	return rows.find((row) => row.id !== report.id && labIdentityKey(row, lat) === key) ?? null;
}
/** Fill empty printed ranges on the stored row. A rangeless copy must not stay rangeless. */
function mergePrintedRanges(stored, incoming) {
	const byKey = new Map(incoming.results.map((row) => [row.nutrient.trim().toLowerCase(), row.rangeText?.trim() || ""]));
	let changed = false;
	const results = stored.results.map((row) => {
		const printed = byKey.get(row.nutrient.trim().toLowerCase());
		if (!printed || row.rangeText?.trim()) return row;
		changed = true;
		return {
			...row,
			rangeText: printed
		};
	});
	return changed ? {
		...stored,
		results
	} : stored;
}
/** The saved report, under another id, that this report would duplicate. Null when there is none. */
function labDuplicateOf(report, lat) {
	return duplicateIn(read().reports, report, lat);
}
/** True when an Edit changed none of the report's fields. The form writes nothing then. */
/** FX-10: the row an Edit saves. savedAt stays the first save's time; editedAt is this edit. keepFile marks an unchanged server-only file. */
function labEditOf(draft, stored, now, keepFile) {
	return {
		...draft,
		...keepFile ? { hasFile: true } : {},
		savedAt: stored.savedAt || draft.savedAt,
		editedAt: now
	};
}
function labEditUnchanged(edited, stored, lat) {
	return labContentKey(edited, lat) === labContentKey(stored, lat) && (edited.date ?? "") === (stored.date ?? "") && (edited.lab ?? "").trim() === (stored.lab ?? "").trim() && (edited.method ?? "").trim() === (stored.method ?? "").trim() && (edited.depth ?? "").trim() === (stored.depth ?? "").trim() && (edited.fileName ?? "") === (stored.fileName ?? "") && (edited.fileData ?? "") === (stored.fileData ?? "");
}
/** Upserts by id. A new id whose values are already saved keeps that id and copies any printed range it lacked. */
function saveReport(report, lat) {
	const book = read();
	const existing = duplicateIn(book.reports, report, lat);
	if (existing) {
		const merged = mergePrintedRanges(existing, report);
		if (merged !== existing) {
			book.reports = book.reports.map((row) => row.id === existing.id ? merged : row);
			const written = write(book);
			if (!written.ok) return {
				ok: false,
				reason: written.reason
			};
		}
		return {
			ok: true,
			id: existing.id,
			merged: true
		};
	}
	book.reports = [report, ...book.reports.filter((row) => row.id !== report.id)];
	const written = write(book);
	if (!written.ok) return {
		ok: false,
		reason: written.reason
	};
	return {
		ok: true,
		id: report.id,
		merged: false
	};
}
/** Removes one saved lab report. Jars and every other store stay. False when the id is not there. */
function deleteReport(id) {
	const text = id.trim();
	if (!text) return false;
	const book = read();
	if (!book.reports.some((row) => row.id === text)) return false;
	return write({
		...book,
		reports: book.reports.filter((row) => row.id !== text)
	}).ok;
}
function archiveReport(id) {
	const book = read();
	const row = book.reports.find((report) => report.id === id);
	if (!row) return false;
	row.archived = true;
	row.archivedAt = (/* @__PURE__ */ new Date()).toISOString();
	write(book);
	return true;
}
function dayParts(iso) {
	const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(iso);
	if (!match) return null;
	return {
		y: Number(match[1]),
		m: Number(match[2]),
		d: Number(match[3])
	};
}
function labAge(date, today) {
	const start = dayParts(date);
	const end = dayParts(today);
	if (!start || !end) return {
		years: 0,
		months: 0,
		due: false
	};
	let months = (end.y - start.y) * 12 + (end.m - start.m);
	months = Math.max(0, months);
	return {
		years: Math.floor(months / 12),
		months: months % 12,
		due: months >= 36
	};
}
function ageText(age) {
	if (age.years === 0) return `${age.months} mo`;
	return `${age.years} yr ${age.months} mo`;
}
function listenEvidence(onChange) {
	if (typeof window === "undefined") return () => void 0;
	window.addEventListener("fv-plan-evidence", onChange);
	return () => window.removeEventListener("fv-plan-evidence", onChange);
}
function jarDraft(fieldId, scopeId) {
	return read().jars.find((row) => row.fieldId === fieldId && row.scopeId === scopeId) ?? null;
}
var DAY_MS = 864e5;
function dayOf(value) {
	return typeof value === "string" && /^\d{4}-\d{2}-\d{2}/.test(value) ? value.slice(0, 10) : "";
}
function storedSeason(value) {
	return typeof value === "number" && Number.isInteger(value) ? value : null;
}
/** Season of a doc entry: stored planSeason, else its date (budget.ts sendSeason). Null when it has neither. */
function entrySeason(entry, lat) {
	const planSeason = storedSeason(entry.planSeason);
	const date = dayOf(entry.date);
	if (planSeason == null && !date) return null;
	return sendSeason({
		date,
		planSeason
	}, lat);
}
function countDoc(fields, pick, keep, season, now) {
	const seen = /* @__PURE__ */ new Set();
	for (const field of fields) {
		const current = seasonOf(now, field.lat);
		for (const entry of pick(field) ?? []) {
			if (!entry || typeof entry.id !== "string" || !entry.id || entry.deletedAt) continue;
			if (!keep(entry) || season(entry, field) !== current) continue;
			seen.add(`${field.id}\u0000${entry.id}`);
		}
	}
	return seen.size;
}
function computeMasterTotals(input, now) {
	const nowMs = Date.parse(now);
	const live = input.fields.filter((field) => !field.deleted && !field.sample);
	const byId = new Map(live.map((field) => [field.id, field]));
	const currentOf = (fieldId) => {
		const field = byId.get(fieldId);
		return field ? seasonOf(now, field.lat) : null;
	};
	const sends = /* @__PURE__ */ new Set();
	for (const row of input.sends) {
		const field = byId.get(row.fieldId);
		if (row.deleted || !field || !row.entry) continue;
		const planSeason = storedSeason(row.entry.planSeason);
		const date = dayOf(row.entry.date);
		if (planSeason == null && !date) continue;
		if (sendSeason({
			date,
			planSeason
		}, field.lat) === seasonOf(now, field.lat)) sends.add(row.id);
	}
	const stages = /* @__PURE__ */ new Set();
	for (const row of input.stages) {
		if (row.deleted || row.season == null) continue;
		if (row.season === currentOf(row.fieldId)) stages.add(row.id);
	}
	const labs = /* @__PURE__ */ new Set();
	for (const row of input.device) {
		const field = byId.get(row.fieldId);
		if (row.store !== "lab-report" || row.deleted || !field || !row.body || typeof row.body !== "object") continue;
		if (labSeason(row.body, field.lat) === seasonOf(now, field.lat)) labs.add(row.id);
	}
	const stockSeason = seasonOf(now, null);
	const stock = /* @__PURE__ */ new Set();
	for (const row of input.stock) {
		const date = dayOf(row.date);
		if (row.kind !== "movement" || row.deleted || !date) continue;
		if (seasonOf(date, null) === stockSeason) stock.add(row.id);
	}
	const byType = {
		applies: sends.size,
		water: countDoc(live, (f) => f.doc.runs, (run) => run.status === "ran", (run, f) => entrySeason(run, f.lat), now),
		labor: countDoc(live, (f) => f.doc.labor, () => true, (entry, f) => entrySeason(entry, f.lat), now),
		stages: stages.size,
		labs: labs.size,
		harvest: countDoc(live, (f) => f.doc.harvests, () => true, (entry, f) => entrySeason(entry, f.lat), now),
		scouts: countDoc(live, (f) => f.doc.scouts, () => true, (log, f) => storedSeason(log.season) ?? entrySeason(log, f.lat), now),
		stock: stock.size
	};
	const active = /* @__PURE__ */ new Set();
	let last = Number.NEGATIVE_INFINITY;
	let lastSync = null;
	for (const write of input.writes) {
		const at = Date.parse(write.at);
		if (!Number.isFinite(at)) continue;
		if (write.userId && at <= nowMs && nowMs - at <= 30 * DAY_MS) active.add(write.userId);
		if (at > last) {
			last = at;
			lastSync = new Date(at).toISOString();
		}
	}
	return {
		accounts: input.accounts,
		active30: active.size,
		fields: live.length,
		season: seasonOf(now, null),
		recordsThisSeason: Object.values(byType).reduce((sum, n) => sum + n, 0),
		byType,
		lastSync
	};
}
async function handleMasterRequest(req) {
	if (!isMasterOwner(req.userEmail)) return { status: 404 };
	const totals = computeMasterTotals(await req.loadInput(), req.now);
	await req.insertAudit({
		userId: (req.userId ?? "").trim(),
		action: "view",
		path: "/master",
		detail: { season: totals.season }
	});
	return {
		status: 200,
		totals
	};
}
async function handleMasterFarms(req) {
	if (!isMasterOwner(req.userEmail)) return { status: 404 };
	return {
		status: 200,
		farms: await req.loadFarms()
	};
}
async function handleSetFarmPaid(req) {
	if (!isMasterOwner(req.userEmail)) return { status: 404 };
	const farmId = typeof req.farmId === "string" ? req.farmId.trim() : "";
	if (farmId === "" || typeof req.paid !== "boolean") return {
		status: 200,
		result: {
			ok: false,
			reason: "Bad request."
		}
	};
	return {
		status: 200,
		result: await req.flip(farmId, req.paid, (req.userId ?? "").trim())
	};
}
function farmSubLine(farm) {
	const parts = [];
	const owner = farm.ownerName.trim();
	if (owner) parts.push(owner);
	parts.push(farm.fields + (farm.fields === 1 ? " field" : " fields"));
	parts.push(farm.people + (farm.people === 1 ? " person" : " people"));
	return parts.join(" · ");
}
function paidOffLine(name) {
	return "Turn off Paid for " + (name.trim() || "this farm") + "? Invites, Apply and Plan stop until it's back on.";
}
/** Entry-point flag for the field app. True only for the owner. No table read, no audit row. */
function handleMasterAccess(req) {
	return { master: isMasterOwner(req.userEmail) };
}
/** Client rule: show the entry point only on a strict `master: true` from the server. */
function showMasterEntry(response) {
	return typeof response === "object" && response !== null && response.master === true;
}
//#endregion
export { reportsFor as C, reportTitle as S, showMasterEntry as T, listenEvidence as _, getLabFileLocal as a, paidOffLine as b, handleMasterRequest as c, jarDraft as d, labAge as f, labSeason as g, labEditUnchanged as h, farmSubLine as i, handleSetFarmPaid as l, labEditOf as m, archiveReport as n, handleMasterAccess as o, labDuplicateOf as p, deleteReport as r, handleMasterFarms as s, ageText as t, isPlanPetiole as u, noteDeviceWrite as v, saveReport as w, putLabFile as x, onDeviceWrite as y };
