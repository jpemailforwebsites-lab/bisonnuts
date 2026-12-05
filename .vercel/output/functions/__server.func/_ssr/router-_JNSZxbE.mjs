import { o as __toESM } from "../_runtime.mjs";
import { t as __exportAll } from "./rolldown-runtime-D7D4PA-g.mjs";
import { C as serializeSignedCookie, L as string, N as number, P as object, R as union, j as literal } from "../_libs/@better-auth/core+[...].mjs";
import { l as signInBoot } from "./sign-in-return-CA37seIh.mjs";
import { S as require_jsx_runtime, X as require_react, _ as lazyRouteComponent, f as Scripts, g as Outlet, h as createRouter, p as HeadContent, v as createFileRoute, x as useRouter, y as createRootRoute } from "../_libs/@tanstack/react-router+[...].mjs";
import { a as getSql, t as dbSource } from "./db-hj5oi4D6.mjs";
import { a as getServerFnById, i as TSS_SERVER_FUNCTION, r as createServerFn } from "./ssr.mjs";
import { i as signInToSaveResponse, n as databaseLive, r as healthPayload, t as authMiddleware } from "./middleware-nEwqix8i.mjs";
import { i as DEFAULT_SETTINGS, n as CELL_STATES, t as CAT_COLORS } from "./types-CwWmwDU-.mjs";
import { a as fieldInFarm, d as memberCanRead, f as memberCanWrite, t as activeFarmOf } from "./farm-access-D9Dy4xIs.mjs";
import { t as memberAccessOf } from "./member-access-QMaInae5.mjs";
import { a as env$2, n as SESSION_TOKEN_COOKIE, r as auth } from "./server-CprcGWHY.mjs";
import { Bt as displayAcres, Cn as fullEdge, Lr as normalizeDoc, O as addDays, Qi as scheduleOn, Ta as tallyField, Un as inField, Ya as vineCount, bn as freshVarietal, ct as checkFieldShape, ki as readPlanSeason, mo as weekdayUTC, ot as cellIndex, pt as cleanIssueId, q as blankField, yt as cleanTrellis } from "./budget-BlvxvT4g.mjs";
import { a as proofResponse, n as SOURCE_REPO, r as noteHttp, t as SOURCE_COMMIT } from "./proof.server-48BlI4eY.mjs";
import { d as cleanPosts, m as mergeFieldLogs, u as cleanBuild } from "./send-union-XzHdWszg.mjs";
import { u as TriangleAlert } from "../_libs/lucide-react.mjs";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
//#region node_modules/.nitro/vite/services/ssr/assets/master-fns-DVbRI2J0.js
var createSsrRpc = (functionId) => {
	const url = "/_serverFn/" + functionId;
	const serverFnMeta = { id: functionId };
	const fn = async (...args) => {
		return (await getServerFnById(functionId, { origin: "server" }))(...args);
	};
	return Object.assign(fn, {
		url,
		serverFnMeta,
		[TSS_SERVER_FUNCTION]: true
	});
};
/** SELECT only. Columns follow the live migrations, not the GitHub guesses. */
var getMasterTotals = createServerFn({ method: "GET" }).handler(createSsrRpc("7551789034345a878d7e546c7fcbd93d6c33535d65e858c65da03205f5ab46e4"));
/** Owner-only farm list for /master. SELECT only; the page view is audited by getMasterTotals. */
var getMasterFarms = createServerFn({ method: "GET" }).handler(createSsrRpc("f76876246e621a8489cf481018be19493332b19bbc8e9e764efdd212a39e640d"));
/** Owner-only Paid switch. One owner_audit row per real flip, in the same statement. */
var setFarmPaid = createServerFn({ method: "POST" }).validator((input) => input).handler(createSsrRpc("08c96f12d29c9455fe0fd1dd70d320c928daab726039ac5515c5ed396cbccd06"));
/** Field-app entry flag. False for signed-out and non-owners. Writes nothing. */
var masterAccess = createServerFn({ method: "GET" }).handler(createSsrRpc("ed528591967dbef9a9427a59b9faceba245d38dd6085876481ded99bd8afd6be"));
//#endregion
//#region node_modules/.nitro/vite/services/ssr/assets/device-records-D00j6C2o.js
var WX_MODULE_KEY = "fv.wx.module.v1";
/** One rain log keeps this id on every phone, so two logs merge instead of one replacing the other. */
function rainRecordId(rain) {
	return `${rain.scope.trim()}|${rain.at.trim()}`;
}
function finite(value) {
	return typeof value !== "number" || !Number.isFinite(value) ? null : value;
}
function normalizeWxModule(raw) {
	const src = raw ?? {};
	const t = src.thresholds ?? {};
	const thresholds = {
		windMinMph: finite(t.windMinMph),
		windMaxMph: finite(t.windMaxMph),
		sulfurMaxF: finite(t.sulfurMaxF),
		heatWatchF: finite(t.heatWatchF),
		heatSevereF: finite(t.heatSevereF),
		frostWatchF: finite(t.frostWatchF),
		freezeF: finite(t.freezeF),
		tissueF: finite(t.tissueF)
	};
	const rains = [];
	for (const item of src.rains ?? []) {
		const result = checkRain(item);
		if (result.ok) rains.push(result.rain);
	}
	return {
		thresholds,
		rains
	};
}
function writeWxModule(next) {
	if (typeof localStorage === "undefined") return;
	localStorage.setItem(WX_MODULE_KEY, JSON.stringify(normalizeWxModule(next)));
	window.dispatchEvent(new Event("fv-wx"));
}
function checkRain(entry) {
	if (!entry) return {
		ok: false,
		reason: "Need a rain reading."
	};
	if (entry.source !== "gauge" && entry.source !== "station") return {
		ok: false,
		reason: "Only a gauge or a station reading counts."
	};
	if (entry.unit !== "in") return {
		ok: false,
		reason: "Use inches."
	};
	if (typeof entry.at !== "string" || entry.at.trim().length < 8) return {
		ok: false,
		reason: "Need a date and time."
	};
	if (typeof entry.scope !== "string" || !entry.scope.trim()) return {
		ok: false,
		reason: "Need the field."
	};
	if (typeof entry.inches !== "number" || !Number.isFinite(entry.inches) || entry.inches < 0 || entry.inches > 20) return {
		ok: false,
		reason: "Rain must be from 0 to 20 inches."
	};
	return {
		ok: true,
		rain: {
			inches: entry.inches,
			at: entry.at.trim(),
			scope: entry.scope.trim(),
			unit: "in",
			source: entry.source
		}
	};
}
var SNAPSHOT_IDB_KEY = "premigrate:v1";
var DEVICE_STORES = [
	"plan-target",
	"plan-yield",
	"lab-report",
	"jar",
	"lab-legacy",
	"soil",
	"cabinet",
	"cabinet-place",
	"cabinet-order",
	"supplier",
	"location",
	"rei",
	"clearance",
	"reorder",
	"greenhouse",
	"wx-module"
];
var DEVICE_KEYS = {
	"plan-target": "fv.season.targets.v1",
	"plan-yield": "fieldview.plan.last-yield.v1",
	"lab-report": "fv.plan.evidence.v1",
	"jar": "fv.plan.evidence.v1",
	"lab-legacy": "fieldview.soil.labtests.v1",
	soil: "fv.soil.v1",
	cabinet: "fieldview.stock.cabinets.v1",
	"cabinet-place": "fieldview.stock.cabinet-place.v1",
	"cabinet-order": "fieldview.stock.cabinet-order.v1",
	supplier: "fieldview.stock.suppliers.v1",
	location: "fieldview.stock.locations.v1",
	rei: "fieldview.stock.rei.v1",
	clearance: "fieldview.stock.clearance.v1",
	reorder: "fieldview.stock.reorder.v1",
	greenhouse: "fv.greenhouse.v1",
	"wx-module": WX_MODULE_KEY
};
var DEVICE_KEY_LIST = [...new Set(Object.values(DEVICE_KEYS))];
function emptyBag() {
	return {
		targets: {},
		yields: {},
		reports: [],
		jars: [],
		legacy: [],
		readings: [],
		tests: [],
		notes: [],
		labs: [],
		runs: [],
		results: [],
		dismissed: [],
		soilExtra: {},
		cabinets: [],
		placement: {},
		order: [],
		suppliers: [],
		locations: [],
		rei: {},
		clearance: {},
		reorder: {},
		greenhouse: [],
		wxSeen: false,
		wxThresholds: null,
		wxRains: [],
		loose: {
			reports: [],
			jars: [],
			legacy: [],
			cabinets: [],
			suppliers: [],
			locations: [],
			greenhouse: [],
			wx: []
		}
	};
}
function stableString(value) {
	if (value === null || typeof value !== "object") return JSON.stringify(value) ?? "null";
	if (Array.isArray(value)) return `[${value.map((item) => stableString(item)).join(",")}]`;
	const row = value;
	return `{${Object.keys(row).sort().map((key) => `${JSON.stringify(key)}:${stableString(row[key])}`).join(",")}}`;
}
function hashText(text) {
	let h = 2166136261;
	for (let i = 0; i < text.length; i += 1) {
		h ^= text.charCodeAt(i);
		h = Math.imul(h, 16777619);
	}
	return (h >>> 0).toString(16).padStart(8, "0");
}
function bodyHash(body) {
	return hashText(stableString(body));
}
function stampKey(store, id) {
	return `${store}\t${id}`;
}
function stampNewer(a, b) {
	const ta = Date.parse(a);
	const tb = Date.parse(b);
	const aOk = Number.isFinite(ta);
	const bOk = Number.isFinite(tb);
	if (aOk && bOk) return ta > tb;
	if (aOk && !bOk) return true;
	if (!aOk && bOk) return false;
	return a > b;
}
function snapshotId(deviceId, keys) {
	return `${deviceId}:${hashText(stableString(keys))}`;
}
function devsyncFlagKey(store) {
	return `fv.devsync.${store}.v1`;
}
function flagValue(count, iso) {
	return `${count}|${iso}`;
}
function readFlagStores(read) {
	const flagged = /* @__PURE__ */ new Set();
	for (const store of DEVICE_STORES) {
		const raw = read(devsyncFlagKey(store));
		if (raw && raw.includes("|")) flagged.add(store);
	}
	return flagged;
}
function isRow(value) {
	return !!value && typeof value === "object" && !Array.isArray(value);
}
function text(value) {
	return typeof value === "string" ? value : "";
}
function asArray(value) {
	return Array.isArray(value) ? value : [];
}
function numMap(value) {
	if (!isRow(value)) return {};
	const out = {};
	for (const [key, item] of Object.entries(value)) if (typeof item === "number" && Number.isFinite(item)) out[key] = item;
	return out;
}
function rowsWithId(value) {
	const rows = [];
	const loose = [];
	for (const item of asArray(value)) if (isRow(item) && text(item.id)) rows.push(item);
	else loose.push(item);
	return {
		rows,
		loose
	};
}
function fieldOfTarget(id) {
	const parts = id.split("|");
	if (parts.length < 4) return "";
	return parts.slice(0, -3).join("|");
}
function fieldOfYield(id) {
	const parts = id.split("|");
	if (parts.length < 3) return "";
	return parts.slice(0, -2).join("|");
}
function parseDeviceStorage(current) {
	const bag = emptyBag();
	const read = (key) => {
		const raw = current[key];
		if (raw == null) return null;
		try {
			return JSON.parse(raw);
		} catch {
			return null;
		}
	};
	bag.targets = numMap(read(DEVICE_KEYS["plan-target"]));
	bag.yields = numMap(read(DEVICE_KEYS["plan-yield"]));
	const evidence = read(DEVICE_KEYS["lab-report"]);
	if (isRow(evidence)) {
		const reports = rowsWithId(evidence.reports);
		const jars = asArray(evidence.jars);
		bag.reports = reports.rows;
		bag.loose.reports = reports.loose;
		for (const jar of jars) if (isRow(jar) && text(jar.fieldId)) bag.jars.push(jar);
		else bag.loose.jars.push(jar);
	}
	const legacy = rowsWithId(read(DEVICE_KEYS["lab-legacy"]));
	bag.legacy = legacy.rows;
	bag.loose.legacy = legacy.loose;
	const soil = read(DEVICE_KEYS.soil);
	if (isRow(soil)) {
		const known = /* @__PURE__ */ new Set([
			"readings",
			"tests",
			"notes",
			"labs",
			"runs",
			"results",
			"dismissed"
		]);
		bag.readings = rowsWithId(soil.readings).rows;
		bag.tests = rowsWithId(soil.tests).rows;
		bag.notes = rowsWithId(soil.notes).rows;
		bag.labs = asArray(soil.labs).filter(isRow);
		bag.runs = rowsWithId(soil.runs).rows;
		bag.results = rowsWithId(soil.results).rows;
		bag.dismissed = asArray(soil.dismissed).filter((item) => typeof item === "string");
		for (const [key, value] of Object.entries(soil)) if (!known.has(key)) bag.soilExtra[key] = value;
	}
	const cabinets = rowsWithId(read(DEVICE_KEYS.cabinet));
	bag.cabinets = cabinets.rows;
	bag.loose.cabinets = cabinets.loose;
	const place = read(DEVICE_KEYS["cabinet-place"]);
	if (isRow(place)) {
		for (const [key, value] of Object.entries(place)) if (typeof value === "string") bag.placement[key] = value;
	}
	bag.order = asArray(read(DEVICE_KEYS["cabinet-order"])).filter((item) => typeof item === "string");
	const suppliers = rowsWithId(read(DEVICE_KEYS.supplier));
	bag.suppliers = suppliers.rows;
	bag.loose.suppliers = suppliers.loose;
	const locations = rowsWithId(read(DEVICE_KEYS.location));
	bag.locations = locations.rows;
	bag.loose.locations = locations.loose;
	const rei = read(DEVICE_KEYS.rei);
	if (isRow(rei)) bag.rei = { ...rei };
	const clearance = read(DEVICE_KEYS.clearance);
	if (isRow(clearance)) bag.clearance = { ...clearance };
	const reorder = read(DEVICE_KEYS.reorder);
	if (isRow(reorder)) {
		for (const [key, value] of Object.entries(reorder)) if (value == null || typeof value === "number" && Number.isFinite(value)) bag.reorder[key] = value == null ? null : value;
	}
	for (const site of asArray(read(DEVICE_KEYS.greenhouse))) if (isRow(site) && text(site.id)) bag.greenhouse.push(site);
	else bag.loose.greenhouse.push(site);
	const wx = read(DEVICE_KEYS["wx-module"]);
	if (isRow(wx)) {
		bag.wxSeen = true;
		bag.wxThresholds = isRow(wx.thresholds) ? wx.thresholds : {};
		for (const item of asArray(wx.rains)) if (isRow(item)) bag.wxRains.push(item);
		else bag.loose.wx.push(item);
	}
	return bag;
}
function reportBody(report) {
	const fileData = report.fileData;
	const next = {};
	for (const [key, value] of Object.entries(report)) if (key !== "fileData") next[key] = value;
	next.hasFile = typeof fileData === "string" && fileData.length > 0 || report.hasFile === true;
	return next;
}
function jarId(jar) {
	return `${text(jar.fieldId)}|${text(jar.scopeId)}`;
}
function labId(lab) {
	return `lab:${text(lab.fieldId)}:${text(lab.zoneId)}`;
}
function wxRainId(row) {
	const at = text(row.at);
	const scope = text(row.scope);
	if (!at || !scope) return "";
	return rainRecordId({
		at,
		scope
	});
}
function thresholdsSet(row) {
	if (!row) return false;
	return Object.values(row).some((value) => typeof value === "number" && Number.isFinite(value));
}
function pushRow(out, store, id, fieldId, body) {
	if (!id) return;
	out.push({
		store,
		id,
		fieldId,
		body,
		updatedAt: "",
		deletedAt: null
	});
}
function recordsFromBag(bag, opts) {
	const out = [];
	for (const [id, lbPerAc] of Object.entries(bag.targets)) pushRow(out, "plan-target", id, fieldOfTarget(id), { lbPerAc });
	for (const [id, tonsPerAcre] of Object.entries(bag.yields)) {
		if (opts?.skipYieldFields?.has(fieldOfYield(id))) continue;
		pushRow(out, "plan-yield", id, fieldOfYield(id), { tonsPerAcre });
	}
	for (const report of bag.reports) pushRow(out, "lab-report", text(report.id), text(report.fieldId), reportBody(report));
	for (const jar of bag.jars) pushRow(out, "jar", jarId(jar), text(jar.fieldId), jar);
	for (const test of bag.legacy) pushRow(out, "lab-legacy", text(test.id), text(test.blockId), test);
	const lists = [
		[
			"soil",
			"reading",
			bag.readings
		],
		[
			"soil",
			"test",
			bag.tests
		],
		[
			"soil",
			"note",
			bag.notes
		],
		[
			"soil",
			"run",
			bag.runs
		],
		[
			"soil",
			"result",
			bag.results
		]
	];
	for (const [, kind, rows] of lists) for (const row of rows) pushRow(out, "soil", `${kind}:${text(row.id)}`, text(row.fieldId), row);
	for (const lab of bag.labs) pushRow(out, "soil", labId(lab), text(lab.fieldId), lab);
	if (bag.dismissed.length > 0 || Object.keys(bag.soilExtra).length > 0 || bag.readings.length || bag.tests.length || bag.notes.length || bag.labs.length || bag.runs.length || bag.results.length) pushRow(out, "soil", "dismissed", "", { ids: bag.dismissed });
	for (const row of bag.cabinets) pushRow(out, "cabinet", text(row.id), "", row);
	for (const [productId, cabinetId] of Object.entries(bag.placement)) pushRow(out, "cabinet-place", productId, "", { cabinetId });
	if (bag.order.length > 0) pushRow(out, "cabinet-order", "order", "", { ids: bag.order });
	for (const row of bag.suppliers) pushRow(out, "supplier", text(row.id), "", row);
	for (const row of bag.locations) pushRow(out, "location", text(row.id), "", row);
	for (const [productId, body] of Object.entries(bag.rei)) pushRow(out, "rei", productId, "", body);
	for (const [id, body] of Object.entries(bag.clearance)) pushRow(out, "clearance", id, id, body);
	for (const [productId, level] of Object.entries(bag.reorder)) pushRow(out, "reorder", productId, "", { level });
	for (const site of bag.greenhouse) pushRow(out, "greenhouse", text(site.id), "", site);
	if (bag.wxSeen && thresholdsSet(bag.wxThresholds)) pushRow(out, "wx-module", "thresholds", "", bag.wxThresholds);
	for (const rain of bag.wxRains) pushRow(out, "wx-module", wxRainId(rain), text(rain.scope), rain);
	return out;
}
function liveMap(records, store) {
	const map = /* @__PURE__ */ new Map();
	for (const rec of records) {
		if (rec.store !== store || rec.deletedAt) continue;
		map.set(rec.id, rec);
	}
	return map;
}
function orderedRows(prev, next, idOf) {
	const map = new Map(next.map((row) => [idOf(row), row]));
	const out = [];
	for (const row of prev) {
		const id = idOf(row);
		const hit = map.get(id);
		if (!hit) continue;
		out.push(hit);
		map.delete(id);
	}
	for (const row of next) {
		const id = idOf(row);
		if (!map.has(id)) continue;
		out.push(row);
		map.delete(id);
	}
	return out;
}
function asBody(rec) {
	return isRow(rec.body) ? rec.body : {};
}
function bagFromRecords(prev, records) {
	const next = emptyBag();
	next.loose = {
		reports: prev.loose.reports.slice(),
		jars: prev.loose.jars.slice(),
		legacy: prev.loose.legacy.slice(),
		cabinets: prev.loose.cabinets.slice(),
		suppliers: prev.loose.suppliers.slice(),
		locations: prev.loose.locations.slice(),
		greenhouse: prev.loose.greenhouse.slice(),
		wx: prev.loose.wx.slice()
	};
	next.soilExtra = { ...prev.soilExtra };
	const targets = liveMap(records, "plan-target");
	const targetOrder = [...Object.keys(prev.targets), ...targets.keys()];
	for (const id of [...new Set(targetOrder)]) {
		const rec = targets.get(id);
		if (!rec) continue;
		const lb = asBody(rec).lbPerAc;
		if (typeof lb === "number" && Number.isFinite(lb)) next.targets[id] = lb;
	}
	const yields = liveMap(records, "plan-yield");
	const yieldOrder = [...Object.keys(prev.yields), ...yields.keys()];
	for (const id of [...new Set(yieldOrder)]) {
		const rec = yields.get(id);
		if (!rec) continue;
		const tons = asBody(rec).tonsPerAcre;
		if (typeof tons === "number" && Number.isFinite(tons)) next.yields[id] = tons;
	}
	const prevReports = new Map(prev.reports.map((row) => [text(row.id), row]));
	const reportRows = [];
	for (const rec of liveMap(records, "lab-report").values()) {
		const body = { ...asBody(rec) };
		delete body.fileData;
		const old = prevReports.get(rec.id);
		if (old && typeof old.fileData === "string" && old.fileData.length > 0) {
			body.fileData = old.fileData;
			if (!Object.prototype.hasOwnProperty.call(old, "hasFile")) delete body.hasFile;
		}
		reportRows.push(body);
	}
	next.reports = orderedRows(prev.reports, reportRows, (row) => text(row.id));
	const jarRows = [...liveMap(records, "jar").values()].map((rec) => asBody(rec));
	next.jars = orderedRows(prev.jars, jarRows, jarId);
	const legacyRows = [...liveMap(records, "lab-legacy").values()].map((rec) => asBody(rec));
	next.legacy = orderedRows(prev.legacy, legacyRows, (row) => text(row.id));
	const soil = liveMap(records, "soil");
	const take = (kind, prevRows) => {
		const rows = [];
		for (const rec of soil.values()) {
			if (!rec.id.startsWith(`${kind}:`)) continue;
			rows.push(asBody(rec));
		}
		return orderedRows(prevRows, rows, (row) => text(row.id));
	};
	next.readings = take("reading", prev.readings);
	next.tests = take("test", prev.tests);
	next.notes = take("note", prev.notes);
	next.runs = take("run", prev.runs);
	next.results = take("result", prev.results);
	const labRows = [...soil.values()].filter((rec) => rec.id.startsWith("lab:")).map((rec) => asBody(rec));
	next.labs = orderedRows(prev.labs, labRows, labId);
	const dismissed = soil.get("dismissed");
	const dismissedIds = dismissed ? asBody(dismissed).ids : void 0;
	next.dismissed = Array.isArray(dismissedIds) ? dismissedIds.filter((item) => typeof item === "string") : [];
	const cabinetRows = [...liveMap(records, "cabinet").values()].map((rec) => asBody(rec));
	next.cabinets = orderedRows(prev.cabinets, cabinetRows, (row) => text(row.id));
	for (const rec of liveMap(records, "cabinet-place").values()) {
		const cabinetId = asBody(rec).cabinetId;
		if (typeof cabinetId === "string") next.placement[rec.id] = cabinetId;
	}
	const order = liveMap(records, "cabinet-order").get("order");
	const orderIds = order ? asBody(order).ids : void 0;
	next.order = Array.isArray(orderIds) ? orderIds.filter((item) => typeof item === "string") : [];
	next.suppliers = orderedRows(prev.suppliers, [...liveMap(records, "supplier").values()].map(asBody), (row) => text(row.id));
	next.locations = orderedRows(prev.locations, [...liveMap(records, "location").values()].map(asBody), (row) => text(row.id));
	for (const rec of liveMap(records, "rei").values()) next.rei[rec.id] = rec.body ?? {};
	for (const rec of liveMap(records, "clearance").values()) next.clearance[rec.id] = rec.body ?? {};
	for (const rec of liveMap(records, "reorder").values()) {
		const level = asBody(rec).level;
		if (level == null || typeof level === "number" && Number.isFinite(level)) next.reorder[rec.id] = level == null ? null : level;
	}
	next.greenhouse = orderedRows(prev.greenhouse, [...liveMap(records, "greenhouse").values()].map(asBody), (row) => text(row.id));
	const wx = liveMap(records, "wx-module");
	const thresholdRec = wx.get("thresholds");
	next.wxThresholds = thresholdRec ? asBody(thresholdRec) : prev.wxThresholds ? { ...prev.wxThresholds } : null;
	const rainRows = [...wx.values()].filter((rec) => rec.id !== "thresholds").map(asBody);
	next.wxRains = orderedRows(prev.wxRains, rainRows, (row) => wxRainId(row) || text(row.id));
	next.wxSeen = prev.wxSeen || thresholdRec != null || next.wxRains.length > 0 || next.wxThresholds != null;
	return next;
}
function canParse(raw) {
	try {
		JSON.parse(raw);
		return true;
	} catch {
		return false;
	}
}
function sameJson(a, b) {
	try {
		return stableString(JSON.parse(a)) === stableString(JSON.parse(b));
	} catch {
		return a === b;
	}
}
function evidenceJson(bag) {
	return JSON.stringify({
		reports: [...bag.reports, ...bag.loose.reports],
		jars: [...bag.jars, ...bag.loose.jars]
	});
}
function listJson(rows, loose) {
	return JSON.stringify([...rows, ...loose]);
}
function soilJson(bag) {
	return JSON.stringify({
		readings: bag.readings,
		tests: bag.tests,
		notes: bag.notes,
		dismissed: bag.dismissed,
		labs: bag.labs,
		runs: bag.runs,
		results: bag.results,
		...bag.soilExtra
	});
}
function serializeBag(bag) {
	return {
		[DEVICE_KEYS["plan-target"]]: JSON.stringify(bag.targets),
		[DEVICE_KEYS["plan-yield"]]: JSON.stringify(bag.yields),
		[DEVICE_KEYS["lab-report"]]: evidenceJson(bag),
		[DEVICE_KEYS["lab-legacy"]]: listJson(bag.legacy, bag.loose.legacy),
		[DEVICE_KEYS.soil]: soilJson(bag),
		[DEVICE_KEYS.cabinet]: listJson(bag.cabinets, bag.loose.cabinets),
		[DEVICE_KEYS["cabinet-place"]]: JSON.stringify(bag.placement),
		[DEVICE_KEYS["cabinet-order"]]: JSON.stringify(bag.order),
		[DEVICE_KEYS.supplier]: listJson(bag.suppliers, bag.loose.suppliers),
		[DEVICE_KEYS.location]: listJson(bag.locations, bag.loose.locations),
		[DEVICE_KEYS.rei]: JSON.stringify(bag.rei),
		[DEVICE_KEYS.clearance]: JSON.stringify(bag.clearance),
		[DEVICE_KEYS.reorder]: JSON.stringify(bag.reorder),
		[DEVICE_KEYS.greenhouse]: listJson(bag.greenhouse, bag.loose.greenhouse),
		[DEVICE_KEYS["wx-module"]]: JSON.stringify({
			thresholds: bag.wxThresholds ?? {},
			rains: [...bag.wxRains, ...bag.loose.wx]
		})
	};
}
function emptySerialized(key, value) {
	const parsed = JSON.parse(value);
	if (key === DEVICE_KEYS.soil && isRow(parsed)) return [
		"readings",
		"tests",
		"notes",
		"labs",
		"runs",
		"results",
		"dismissed"
	].every((name) => {
		const item = parsed[name];
		return !Array.isArray(item) || item.length === 0;
	}) && Object.keys(parsed).every((name) => [
		"readings",
		"tests",
		"notes",
		"labs",
		"runs",
		"results",
		"dismissed"
	].includes(name));
	if (Array.isArray(parsed)) return parsed.length === 0;
	if (isRow(parsed)) {
		if (key === DEVICE_KEYS["lab-report"]) return asArray(parsed.reports).length === 0 && asArray(parsed.jars).length === 0;
		if (key === DEVICE_KEYS["wx-module"]) {
			const thresholds = isRow(parsed.thresholds) ? parsed.thresholds : {};
			return asArray(parsed.rains).length === 0 && !thresholdsSet(thresholds);
		}
		return Object.keys(parsed).length === 0;
	}
	return false;
}
/** Writes that keep an existing key and never delete one. Absent empty stores stay absent. */
function changedWrites(current, bag) {
	const proposed = serializeBag(bag);
	const writes = [];
	for (const key of DEVICE_KEY_LIST) {
		const value = proposed[key];
		if (value == null) continue;
		if (current[key] == null) {
			if (emptySerialized(key, value)) continue;
			writes.push({
				key,
				value
			});
			continue;
		}
		if (!canParse(current[key])) continue;
		if (sameJson(current[key], value)) continue;
		writes.push({
			key,
			value
		});
	}
	return writes;
}
function mergeDeviceRecords(local, remote) {
	const keys = /* @__PURE__ */ new Set();
	const localMap = /* @__PURE__ */ new Map();
	const remoteMap = /* @__PURE__ */ new Map();
	for (const rec of local) {
		const key = stampKey(rec.store, rec.id);
		keys.add(key);
		localMap.set(key, rec);
	}
	for (const rec of remote) {
		const key = stampKey(rec.store, rec.id);
		keys.add(key);
		remoteMap.set(key, rec);
	}
	const records = [];
	const conflicts = [];
	for (const key of keys) {
		const left = localMap.get(key);
		const right = remoteMap.get(key);
		if (left && !right) {
			records.push(left);
			continue;
		}
		if (!left && right) {
			records.push(right);
			continue;
		}
		if (!left || !right) continue;
		const kept = stampNewer(right.updatedAt, left.updatedAt) ? right : left;
		records.push(kept);
		if (stableString(left.body) !== stableString(right.body) || (left.deletedAt || "") !== (right.deletedAt || "")) conflicts.push({
			store: left.store,
			id: left.id,
			local: left,
			remote: right,
			kept
		});
	}
	return {
		records,
		conflicts
	};
}
function dedupeNewest(rows) {
	const map = /* @__PURE__ */ new Map();
	for (const rec of rows) {
		const key = stampKey(rec.store, rec.id);
		const prev = map.get(key);
		if (!prev || stampNewer(rec.updatedAt, prev.updatedAt) || !stampNewer(prev.updatedAt, rec.updatedAt) && rec.deletedAt && !prev.deletedAt) map.set(key, rec);
	}
	return [...map.values()];
}
function rowsForUpload(live, stamps, outbox, flagged, now) {
	const send = [];
	const seen = /* @__PURE__ */ new Set();
	for (const rec of live) {
		const key = stampKey(rec.store, rec.id);
		seen.add(key);
		const hash = bodyHash(rec.body);
		const prev = stamps[key];
		const changed = !prev || prev.hash !== hash || !!prev.deletedAt;
		if (!changed && flagged.has(rec.store)) continue;
		if (!changed) {
			send.push({
				...rec,
				updatedAt: prev?.at || now,
				deletedAt: null
			});
			continue;
		}
		send.push({
			...rec,
			fieldId: rec.fieldId || prev?.fieldId || "",
			updatedAt: now,
			deletedAt: null
		});
	}
	for (const [key, prev] of Object.entries(stamps)) {
		if (seen.has(key) || prev.deletedAt) continue;
		const tab = key.indexOf("	");
		const store = key.slice(0, tab);
		const id = key.slice(tab + 1);
		send.push({
			store,
			id,
			fieldId: prev.fieldId || "",
			body: prev.body ?? {},
			updatedAt: now,
			deletedAt: now
		});
	}
	for (const extra of outbox) send.push(extra);
	return dedupeNewest(send);
}
/**
* FX-10: the outbox to persist right after a local device-store write (online or offline).
* Recomputed from live rows and stamps with the same rowsForUpload rule; it replaces the stored outbox
* instead of appending to it, so a row deleted before it was ever sent is not revived.
* Null when there is nothing to write (no dirty rows and the stored outbox is already empty).
*/
function outboxAfterWrite(live, stamps, stored, flagged, now) {
	const send = rowsForUpload(live, stamps, [], flagged, now);
	if (send.length === 0 && stored.length === 0) return null;
	return send;
}
function commitSent(stamps, sent) {
	const next = { ...stamps };
	for (const rec of sent) next[stampKey(rec.store, rec.id)] = {
		at: rec.updatedAt,
		hash: bodyHash(rec.deletedAt ? {} : rec.body),
		deletedAt: rec.deletedAt,
		body: rec.body ?? {},
		fieldId: rec.fieldId
	};
	return next;
}
function recordChunks(rows, size = 400) {
	if (rows.length === 0) return [];
	const n = size > 0 ? Math.floor(size) : rows.length;
	const chunks = [];
	for (let i = 0; i < rows.length; i += n) chunks.push(rows.slice(i, i + n));
	return chunks;
}
function storesToFlag(live, returned, opts) {
	const back = new Set(returned.map((rec) => stampKey(rec.store, rec.id)));
	const out = [];
	for (const store of DEVICE_STORES) {
		if (opts.already.has(store)) continue;
		if (store === "lab-report" && !opts.filesOk) continue;
		const ids = live.filter((rec) => rec.store === store).map((rec) => rec.id);
		if (!ids.every((id) => back.has(stampKey(store, id)))) continue;
		out.push({
			store,
			count: ids.length
		});
	}
	return out;
}
/** The pre-migration copy is written once. A later load keeps it. */
function takeSnapshot(existing, fresh) {
	return existing == null ? fresh : existing;
}
function upsertLive(prev, rec) {
	const rest = recordsFromBag(prev).filter((row) => !(row.store === rec.store && row.id === rec.id));
	return bagFromRecords(prev, rec.deletedAt ? rest : [...rest, {
		...rec,
		deletedAt: null
	}]);
}
function labFilesFromReports(reports) {
	const files = [];
	for (const report of reports) {
		const data = report.fileData;
		if (typeof data !== "string" || data.length === 0) continue;
		files.push({
			reportId: text(report.id),
			fileName: text(report.fileName),
			data
		});
	}
	return files;
}
function snapshotKeys(current) {
	const keys = {};
	for (const key of DEVICE_KEY_LIST) keys[key] = current[key] ?? null;
	return keys;
}
/** FX-6: keys of the rows this run sends as a change (new id, new body hash, or a delete flip). Unchanged re-sends are left out. */
function editedKeys(send, stamps) {
	const edited = /* @__PURE__ */ new Set();
	for (const row of send) {
		const key = stampKey(row.store, row.id);
		const prev = stamps[key];
		if (!prev || prev.hash !== bodyHash(row.deletedAt ? {} : row.body) || !!prev.deletedAt !== !!row.deletedAt) edited.add(key);
	}
	return edited;
}
/** FX-6: only conflicts on a record this run sent as a change get logged. The merge result itself is not filtered. */
function conflictsToLog(conflicts, edited) {
	return conflicts.filter((conflict) => edited.has(stampKey(conflict.store, conflict.id)));
}
/** FX-6: a stored device-* "Needs a look" row whose server copy is strictly newer. That copy was already applied here. */
function isFastForwardDeviceConflict(row) {
	if (!row || typeof row !== "object") return false;
	const { collection, local, remote } = row;
	if (typeof collection !== "string" || !collection.startsWith("device-")) return false;
	const localAt = local?.updatedAt;
	const remoteAt = remote?.updatedAt;
	if (typeof localAt !== "string" || typeof remoteAt !== "string") return false;
	return stampNewer(remoteAt, localAt);
}
//#endregion
//#region node_modules/.nitro/vite/services/ssr/assets/book-payload-CqIkmwAw.js
var SW_REV = "38";
var BOOT_KEY = "fv.swBoot38";
var shellListening = false;
/**
* Register /sw.js at scope "/" on every load, including the preview.
* A stuck older worker (the one that only kept font files) is unregistered
* first. The first time this revision takes control, reload once so that
* controlled load fills the cache with the document, scripts, and styles.
*/
function registerShellWorker() {
	if (typeof window === "undefined" || !("serviceWorker" in navigator)) return;
	const url = `/sw.js?v=${SW_REV}`;
	const current = navigator.serviceWorker.controller;
	if (current && current.scriptURL.includes(`v=${SW_REV}`)) try {
		window.sessionStorage.setItem(BOOT_KEY, "1");
	} catch {}
	if (!shellListening) {
		shellListening = true;
		navigator.serviceWorker.addEventListener("controllerchange", () => {
			const next = navigator.serviceWorker.controller;
			if (!next || !next.scriptURL.includes(`v=${SW_REV}`)) return;
			let seen = false;
			try {
				seen = window.sessionStorage.getItem(BOOT_KEY) === "1";
			} catch {
				seen = false;
			}
			if (seen) return;
			try {
				window.sessionStorage.setItem(BOOT_KEY, "1");
			} catch {}
			window.location.reload();
		});
	}
	navigator.serviceWorker.getRegistrations().then((regs) => Promise.all(regs.filter((reg) => !reg.active || !reg.active.scriptURL.includes(`v=${SW_REV}`)).map((reg) => reg.unregister()))).then(() => navigator.serviceWorker.register(url, {
		scope: "/",
		updateViaCache: "none"
	})).catch(() => void 0);
}
/** Menu, html, health, and /fv-build.txt all read this and nothing else. */
var FV_SHA = SOURCE_COMMIT;
var FV_BUILT_AT = "2026-12-04T04:53:57.244Z";
/** A loader failed because the phone cannot reach the server. */
function isUnreachable(err) {
	if (typeof navigator !== "undefined" && navigator.onLine === false) return true;
	return /failed to fetch|networkerror|load failed|network request failed|the network connection was lost|offline/i.test(errorText(err));
}
function emptyBook() {
	return {
		settings: DEFAULT_SETTINGS,
		fields: []
	};
}
function errorText(err) {
	if (!err) return "";
	if (typeof err === "string") return err;
	if (err instanceof Error) {
		const cause = "cause" in err ? errorText(err.cause) : "";
		return `${err.name} ${err.message} ${cause}`;
	}
	return String(err);
}
var listBook = createServerFn({ method: "GET" }).validator((input) => ({ farmId: input?.farmId ?? "" })).handler(createSsrRpc("337beaea64ec4fee0d69feaaf9997ce1c9135db6c7532157bd3f208e9a53fe26"));
var myRole = createServerFn({ method: "GET" }).middleware([authMiddleware]).validator((input) => ({ farmId: input?.farmId ?? "" })).handler(createSsrRpc("1914e5dcfeb1e955080dabadc5703eb268ead69dab2eaa8a8670d2232013b65c"));
var saveSettings = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => input).handler(createSsrRpc("85457be9d7ab40d2d4e683e8e24e40076ba3cf7449ec274e69e8cbe7d75c1167"));
var nameFarm = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("d9d88133506e54f9f5f6a8af9cbfe14d7e79d811f7ca2e8a1be7e8640e97de80"));
var createFarm = createServerFn({ method: "POST" }).middleware([authMiddleware]).handler(createSsrRpc("85024b15939f50456653ef4b2b6330c9eabe1dd356e44e149b254d9fd4f1fdc8"));
var setMemberRole = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => input).handler(createSsrRpc("fb4a7fc60e941f795662266c8a0f5f82b3d6b23bb8e81d36383631c65fdf85b5"));
var inviteMember = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => input).handler(createSsrRpc("4d657fcc60b14186345939381be8156d000a78891b3c7e8772b6ea805737a11e"));
var removeAccess = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => input).handler(createSsrRpc("242f543b3c9b29e8dc761466fccc451485060fcf9730a6b0228a64e2c64fb0fe"));
var requestEditor = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => ({ farmId: input?.farmId ?? "" })).handler(createSsrRpc("5fbc2de0a1343ee55bb059a06af455cdde90e6530668bd5730f5626b16b3bbe9"));
var decideRequest = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => input).handler(createSsrRpc("8a4f2b3753b7b29478024c6cccb336c08b34dcd24802db09bf225f3381089a54"));
var personRecent = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => input).handler(createSsrRpc("c6b8e99e895ea2b5e33a64a2a7a7cb4f6766027772ed41f4a7a1bd2c9b219da7"));
var syncBatch = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => input).handler(createSsrRpc("4ba30f6bbd0a472b1a399067e828f51a0d52a5337a55b2f198e83c98df0e95fa"));
var fieldHistory = createServerFn({ method: "GET" }).middleware([authMiddleware]).validator((input) => {
	if (typeof input === "string") return {
		fieldId: input.slice(0, 80),
		farmId: ""
	};
	return {
		fieldId: (input?.fieldId ?? "").slice(0, 80),
		farmId: input?.farmId ?? ""
	};
}).handler(createSsrRpc("c8e7c67b7c650e59279942a24f81e13d6dac925ea1935bc3ab8f17d075ca5036"));
var PHONE_JOURNAL_KEY = "fv.phone.book.v1";
function journalKeyFor(uid, farm) {
	if (!uid) return PHONE_JOURNAL_KEY;
	if (farm) return "fv.phone.book.v1::" + uid + "::" + farm;
	return "fv.phone.book.v1::" + uid;
}
function stateKeyFor(uid, farm) {
	if (!uid) return "state";
	if (farm) return "state::" + uid + "::" + farm;
	return "state::" + uid;
}
function activePickKeyFor(uid, farm) {
	if (!uid) return "fv.activePick";
	if (farm) return "fv.activePick::" + uid + "::" + farm;
	return "fv.activePick::" + uid;
}
/** An IndexedDB miss is not an empty book. Only a successful empty read may seed. */
function shouldSeedEmptyBook(readOk, picked) {
	return readOk && picked == null;
}
/** A field that was never stored (version 0) stays when the server list omits it. */
function keepPhoneOnlyFields(local, remote) {
	const seen = new Set(remote.map((row) => row?.id).filter((id) => !!id));
	const extra = [];
	for (const row of local) {
		if (!row?.id || seen.has(row.id) || row.deletedAt) continue;
		if ((row.version ?? 0) !== 0) continue;
		seen.add(row.id);
		extra.push(row);
	}
	return extra.length ? [...remote, ...extra] : remote;
}
/** Every phone-only field stays, queued or not. A deleted row is not brought back. */
function unionLocalFields(local, remote) {
	const seen = new Set(remote.map((row) => row?.id).filter((id) => !!id));
	const extra = [];
	for (const row of local) {
		if (!row?.id || seen.has(row.id) || row.deletedAt) continue;
		seen.add(row.id);
		extra.push(row);
	}
	return extra.length ? [...remote, ...extra] : remote;
}
function unionMissing(remote, local) {
	const base = [...remote ?? []];
	const seen = new Set(base.map((row) => row?.id).filter((id) => !!id));
	let added = false;
	for (const row of local ?? []) {
		if (!row?.id || seen.has(row.id)) continue;
		seen.add(row.id);
		base.push(row);
		added = true;
	}
	return added ? base : remote ?? base;
}
/**
* Keep this phone's grid when the server copy is older or blank.
* Same version keeps the phone's cells, and any labor, scout, run, or vigor
* row the server list does not already have. A higher server version with a
* real grid is left alone.
*/
function keepPhoneField(local, remote) {
	const localV = local.version ?? 0;
	const remoteV = remote.version ?? 0;
	if ((remote.states?.length ?? 0) === 0 && (local.states?.length ?? 0) > 0 || localV > remoteV) return mergeFieldLogs(local, remote, "local");
	if (localV !== remoteV) return remote;
	let next = remote;
	if (Array.isArray(local.states) && Array.isArray(remote.states) && local.states.length === remote.states.length && local.states.some((cell, index) => cell !== remote.states[index])) next = {
		...next,
		states: local.states.slice(),
		...local.plantedSeason ? { plantedSeason: local.plantedSeason } : {},
		...local.plantedDate ? { plantedDate: local.plantedDate } : {}
	};
	const labor = unionMissing(next.labor, local.labor);
	const scouts = unionMissing(next.scouts, local.scouts);
	const runs = unionMissing(next.runs, local.runs);
	const vigor = unionMissing(next.vigor, local.vigor);
	if (labor !== next.labor || scouts !== next.scouts || runs !== next.runs || vigor !== next.vigor) next = {
		...next,
		labor,
		scouts,
		runs,
		vigor
	};
	return next;
}
function isBaseMarker(row) {
	if (!row || typeof row !== "object") return false;
	const marker = row;
	return marker.fx9 === "eq" && typeof marker.id === "string" && marker.id !== "" && typeof marker.version === "number";
}
/** Deep equality for two normalized docs. Cheap checks first; a mismatch there can never be equal. */
function sameStoredDoc(base, field) {
	if (base === field) return true;
	if (base.version !== field.version || base.updatedAt !== field.updatedAt) return false;
	if ((base.states?.length ?? -1) !== (field.states?.length ?? -1)) return false;
	return JSON.stringify(base) === JSON.stringify(field);
}
/**
* FX-9: persist bases that deep-equal their field as { id, version, fx9: "eq" }.
* Returns a new state; the input (in-memory) state is never changed. Every other base stays full.
*/
function compactBases(state) {
	if (!state || !Array.isArray(state.fields) || !Array.isArray(state.bases)) return state;
	const fieldsById = /* @__PURE__ */ new Map();
	for (const field of state.fields) if (field?.id) fieldsById.set(field.id, field);
	let changed = false;
	const bases = state.bases.map((base) => {
		if (!base?.id || typeof base.version !== "number" || isBaseMarker(base)) return base;
		const field = fieldsById.get(base.id);
		if (!field || typeof field.version !== "number" || !sameStoredDoc(base, field)) return base;
		changed = true;
		return {
			id: base.id,
			version: base.version,
			fx9: "eq"
		};
	});
	return changed ? {
		...state,
		bases
	} : state;
}
/**
* FX-9: expand every marker back to a fresh clone of its field (no shared references).
* A marker with no matching field is dropped, never kept as a stub.
*/
function expandBases(state) {
	if (!state || !Array.isArray(state.fields) || !Array.isArray(state.bases)) return state;
	if (!state.bases.some(isBaseMarker)) return state;
	const fieldsById = /* @__PURE__ */ new Map();
	for (const field of state.fields) if (field?.id) fieldsById.set(field.id, field);
	const bases = [];
	for (const base of state.bases) {
		if (!isBaseMarker(base)) {
			bases.push(base);
			continue;
		}
		const field = fieldsById.get(base.id);
		if (!field) continue;
		const clone = structuredClone(field);
		clone.version = base.version;
		bases.push(clone);
	}
	return {
		...state,
		bases
	};
}
function slimField(field) {
	let scouts = field.scouts;
	let vigor = field.vigor;
	if (scouts?.some((row) => row.photos?.some((photo) => photo.length > 180))) scouts = scouts.map((row) => row.photos?.some((photo) => photo.length > 180) ? {
		...row,
		photos: []
	} : row);
	if (vigor?.some((row) => row.photos?.some((photo) => photo.length > 180))) vigor = vigor.map((row) => row.photos?.some((photo) => photo.length > 180) ? {
		...row,
		photos: []
	} : row);
	if (scouts === field.scouts && vigor === field.vigor) return field;
	return {
		...field,
		scouts,
		vigor
	};
}
function slimState(state) {
	return {
		...state,
		fields: state.fields.map(slimField),
		bases: state.bases.map(slimField)
	};
}
function photosOf(rows) {
	const map = /* @__PURE__ */ new Map();
	for (const row of rows ?? []) if (row?.id && row.photos?.some((photo) => photo.length > 0)) map.set(row.id, row.photos);
	return map;
}
function restorePhotoRows(rows, saved) {
	if (!rows) return rows;
	let changed = false;
	const next = rows.map((row) => {
		const photos = saved.get(row.id);
		if (!photos || row.photos?.some((photo) => photo.length > 0)) return row;
		changed = true;
		return {
			...row,
			photos
		};
	});
	return changed ? next : rows;
}
function mergeKeptPhotos(primary, fallback) {
	const byId = new Map(fallback.fields.map((field) => [field.id, field]));
	return {
		...primary,
		fields: primary.fields.map((field) => {
			const prior = byId.get(field.id);
			if (!prior) return field;
			const scouts = restorePhotoRows(field.scouts, photosOf(prior.scouts)) ?? field.scouts;
			const vigor = restorePhotoRows(field.vigor, photosOf(prior.vigor)) ?? field.vigor;
			if (scouts === field.scouts && vigor === field.vigor) return field;
			return {
				...field,
				scouts,
				vigor
			};
		})
	};
}
function readPhoneJournal(accountId, farmId) {
	if (accountId === null) return null;
	if (typeof localStorage === "undefined") return null;
	const farm = farmId != null ? farmId : (typeof localStorage !== "undefined" ? localStorage.getItem("fv.liveFarm") : null) || "";
	const key = accountId ? journalKeyFor(accountId, farm) : PHONE_JOURNAL_KEY;
	try {
		const raw = localStorage.getItem(key);
		if (!raw) return null;
		const parsed = JSON.parse(raw);
		const state = parsed?.state;
		if (!state || !Array.isArray(state.fields) || !Array.isArray(state.bases) || !Array.isArray(state.ops)) return null;
		return {
			rev: typeof parsed.rev === "number" && Number.isFinite(parsed.rev) ? parsed.rev : typeof state.phoneRev === "number" ? state.phoneRev : 0,
			state: expandBases(state)
		};
	} catch {
		return null;
	}
}
/** Synchronous copy so a reload during an IndexedDB write still has the book. Photos stay in IndexedDB. */
function writePhoneJournal(state, accountId, farmId) {
	if (accountId === null) return;
	if (typeof localStorage === "undefined") return;
	const farm = farmId != null ? farmId : (typeof localStorage !== "undefined" ? localStorage.getItem("fv.liveFarm") : null) || "";
	const key = accountId ? journalKeyFor(accountId, farm) : PHONE_JOURNAL_KEY;
	try {
		localStorage.setItem(key, JSON.stringify({
			rev: state.phoneRev ?? 0,
			state: slimState(compactBases(state))
		}));
	} catch {}
}
/** Higher journal rev wins. Equal rev keeps IndexedDB so photos are not replaced by the slim copy. */
function pickPhoneBook(idb, journal) {
	if (!idb && !journal) return null;
	if (!journal) return idb;
	if (!idb) return journal.state;
	const idbRev = typeof idb.phoneRev === "number" ? idb.phoneRev : 0;
	if (journal.rev > idbRev) return mergeKeptPhotos(journal.state, idb);
	return idb;
}
var FARM_CACHE_KEYS = [
	PHONE_JOURNAL_KEY,
	"fv.activePick",
	"fieldview.sends.v1",
	"fieldview.stock.ledger.v1",
	"fieldview.stock.lots.v1",
	"fv.budgetStage.v1",
	"fieldview.nutrient.v1",
	"fv.home.card.v1",
	"fv.warn.snooze",
	"fv.plan.side",
	...DEVICE_KEY_LIST,
	"fieldview.stages.v1",
	"fieldview.snapshots.v1",
	"fieldview.snapshots.index.v1",
	"fieldview.stock.bottles.v1",
	"fieldview.stock.undo.v1",
	"farm.outbox.conflicts.v1",
	"farm.pending.ops.v1",
	"fv.sends.v1",
	"farm.error.log",
	"farm.audit.log",
	"fieldview-reminder-sent",
	"fieldview-reminder-mail",
	"fieldview-reminder-prefs"
];
var CLASS_A_PREFIXES = ["fv.warn.", "fv.devsync."];
var LIVE_OWNER_KEY = "fv.liveOwner";
var LIVE_FARM_KEY = "fv.liveFarm";
var SCOPE_G3_KEY = "fv.scope.g3";
var SCOPE_G4_KEY = "fv.scope.g4";
var DEVSYNC_ADOPT_FLAG = "fv.scope.devsync.g3";
var UNCLAIMED = "unclaimed";
function scopedStorageKey(base, accountId) {
	return base + "::" + accountId;
}
function scopedFarmKey(base, accountId, farmId) {
	return base + "::" + accountId + "::" + farmId;
}
function defaultStorage() {
	if (typeof globalThis !== "undefined" && "localStorage" in globalThis) return globalThis.localStorage;
	return null;
}
function readPhoneAccount() {
	const storage = defaultStorage();
	if (!storage) return null;
	try {
		const raw = JSON.parse(storage.getItem("fv.lastUser") || "null");
		return raw && typeof raw.id === "string" && raw.id ? raw.id : null;
	} catch {
		return null;
	}
}
function listPrefixKeys(storage, prefix) {
	const out = [];
	try {
		const len = storage.length;
		for (let i = 0; i < len; i++) {
			const key = storage.key(i);
			if (key && key.startsWith(prefix) && !key.includes("::")) out.push(key);
		}
	} catch {}
	return out;
}
function allLiveClassAKeys(storage) {
	const exact = [...FARM_CACHE_KEYS];
	const pref = [];
	for (const p of CLASS_A_PREFIXES) pref.push(...listPrefixKeys(storage, p));
	return [.../* @__PURE__ */ new Set([...exact, ...pref])];
}
function stashToSlot(s, base, slot) {
	const value = s.getItem(base);
	if (base === "fv.phone.book.v1") {
		const existing = s.getItem(slot);
		if (existing != null && existing !== "") return;
		if (value == null) return;
		s.setItem(slot, value);
		return;
	}
	if (value == null) return;
	s.setItem(slot, value);
}
function restoreFarmCache(accountId, storage) {
	const s = storage ?? defaultStorage();
	if (!s || !accountId) return;
	try {
		for (const base of FARM_CACHE_KEYS) {
			const slotVal = s.getItem(scopedStorageKey(base, accountId));
			if (slotVal == null) s.removeItem(base);
			else s.setItem(base, slotVal);
		}
		for (const prefix of CLASS_A_PREFIXES) {
			const liveNow = listPrefixKeys(s, prefix).slice();
			for (const live of liveNow) s.removeItem(live);
			const suffix = "::" + accountId;
			const toRestore = [];
			const len = s.length;
			for (let i = 0; i < len; i++) {
				const key = s.key(i);
				if (!key) continue;
				if (key.endsWith(suffix) && key.startsWith(prefix)) {
					const base = key.slice(0, -suffix.length);
					const val = s.getItem(key);
					if (val != null) toRestore.push({
						base,
						val
					});
				}
			}
			for (const item of toRestore) s.setItem(item.base, item.val);
		}
	} catch {}
}
function readAdoptedUids(s) {
	try {
		const raw = s.getItem(SCOPE_G4_KEY);
		if (!raw) return [];
		const parsed = JSON.parse(raw);
		return Array.isArray(parsed) ? parsed.filter((x) => typeof x === "string") : [];
	} catch {
		return [];
	}
}
function writeAdoptedUids(s, uids) {
	try {
		s.setItem(SCOPE_G4_KEY, JSON.stringify(uids));
	} catch {}
}
function switchLiveAccount(next, storage) {
	const s = storage ?? defaultStorage();
	if (!s) return;
	try {
		const current = s.getItem("fv.liveOwner") ?? "";
		if (current === next) return;
		const liveFarm = s.getItem("fv.liveFarm") ?? "";
		if (current && liveFarm) for (const base of allLiveClassAKeys(s)) stashToSlot(s, base, scopedFarmKey(base, current, liveFarm));
		if (current) for (const base of allLiveClassAKeys(s)) stashToSlot(s, base, scopedStorageKey(base, current));
		if (next) {
			const preferred = s.getItem(scopedStorageKey("fv.activeFarm", next)) ?? "";
			let restored = false;
			if (preferred) {
				if (FARM_CACHE_KEYS.some((base) => s.getItem(scopedFarmKey(base, next, preferred)) != null)) {
					for (const base of FARM_CACHE_KEYS) {
						const val = s.getItem(scopedFarmKey(base, next, preferred));
						if (val == null) s.removeItem(base);
						else s.setItem(base, val);
					}
					for (const prefix of CLASS_A_PREFIXES) {
						const liveNow = listPrefixKeys(s, prefix).slice();
						for (const live of liveNow) s.removeItem(live);
						const suffix = "::" + next + "::" + preferred;
						const toRestore = [];
						const len = s.length;
						for (let i = 0; i < len; i++) {
							const key = s.key(i);
							if (!key) continue;
							if (key.endsWith(suffix) && key.startsWith(prefix)) {
								const base = key.slice(0, -suffix.length);
								const val = s.getItem(key);
								if (val != null) toRestore.push({
									base,
									val
								});
							}
						}
						for (const item of toRestore) s.setItem(item.base, item.val);
					}
					s.setItem(LIVE_FARM_KEY, preferred);
					restored = true;
				}
			}
			if (!restored) {
				restoreFarmCache(next, s);
				s.removeItem(LIVE_FARM_KEY);
			}
		} else {
			for (const base of allLiveClassAKeys(s)) s.removeItem(base);
			s.removeItem(LIVE_FARM_KEY);
		}
		s.setItem(LIVE_OWNER_KEY, next);
	} catch {}
}
function adoptScopeG3(lastUserId, storage) {
	const s = storage ?? defaultStorage();
	if (!s) return;
	try {
		if (s.getItem("fv.scope.g3") === "1") return;
		const owner = s.getItem(LIVE_OWNER_KEY);
		if (owner != null && owner !== "") {
			s.setItem(SCOPE_G3_KEY, "1");
			return;
		}
		if (lastUserId) s.setItem(LIVE_OWNER_KEY, lastUserId);
		else {
			let any = false;
			for (const base of allLiveClassAKeys(s)) {
				const value = s.getItem(base);
				if (value != null) {
					s.setItem(scopedStorageKey(base, UNCLAIMED), value);
					any = true;
				}
			}
			if (any || owner === null) s.setItem(LIVE_OWNER_KEY, "");
		}
		s.setItem(SCOPE_G3_KEY, "1");
	} catch {}
}
function journalWriteTarget(bookAccount, currentUser) {
	if (bookAccount == null && currentUser == null) return void 0;
	if (bookAccount == null) return currentUser ?? void 0;
	if (currentUser == null) return null;
	return bookAccount === currentUser ? bookAccount : null;
}
async function adoptDevsyncLegacyPure(args) {
	const { get, put, del, liveOwner, storage } = args;
	if (storage && storage.getItem("fv.scope.devsync.g3") === "1") return;
	const target = liveOwner || "unclaimed";
	for (const base of [
		"stamps:v1",
		"outbox:v1",
		"files:v1"
	]) {
		const legacy = await get(base);
		if (legacy == null) continue;
		const dest = base + "::" + target;
		if (await get(dest) == null) {
			await put(dest, legacy);
			await del(base);
		}
	}
	if (storage) try {
		storage.setItem(DEVSYNC_ADOPT_FLAG, "1");
	} catch {}
}
function readSkipIds(uid, storage) {
	const s = storage ?? defaultStorage();
	if (!s) return [];
	try {
		const raw = s.getItem(scopedStorageKey("fv.nameFarm.skip", uid));
		if (!raw) return [];
		const parsed = JSON.parse(raw);
		return Array.isArray(parsed) ? parsed.filter((x) => typeof x === "string") : [];
	} catch {
		return [];
	}
}
function writeSkipIds(uid, ids, storage) {
	const s = storage ?? defaultStorage();
	if (!s) return;
	try {
		s.setItem(scopedStorageKey("fv.nameFarm.skip", uid), JSON.stringify(ids));
	} catch {}
}
function shouldOpenNameSheet(args) {
	if (!args.signedIn || !args.roleFresh) return false;
	if (!args.farm || !args.farm.needsName) return false;
	if (args.farm.role && args.farm.role !== "owner") return false;
	if (args.farm.id === "farm-legacy") return false;
	if (args.skipped.includes(args.farm.id)) return false;
	if (args.otherSheetOpen) return false;
	if ([
		"/login",
		"/master",
		"/privacy"
	].some((p) => args.route.startsWith(p))) return false;
	if (args.route.includes("share")) return false;
	return true;
}
function readActiveFarmId(uid, storage) {
	const s = storage ?? defaultStorage();
	if (!s || !uid) return "";
	try {
		return s.getItem(scopedStorageKey("fv.activeFarm", uid)) ?? "";
	} catch {
		return "";
	}
}
function scopedFor(base, owner, farm) {
	if (owner && farm) return base + "::" + owner + "::" + farm;
	if (owner) return base + "::" + owner;
	return base;
}
function switchLiveFarm(accountId, nextFarmId, storage) {
	const s = storage ?? defaultStorage();
	if (!s || !accountId || !nextFarmId) return;
	try {
		const currentFarm = s.getItem("fv.liveFarm") ?? "";
		if (currentFarm === nextFarmId) return;
		const activeKey = scopedStorageKey("fv.activeFarm", accountId);
		const activeFarm = s.getItem(activeKey) ?? "";
		if (!currentFarm && !activeFarm) for (const base of allLiveClassAKeys(s)) stashToSlot(s, base, scopedStorageKey(base, accountId));
		else if (!currentFarm && activeFarm) for (const base of allLiveClassAKeys(s)) stashToSlot(s, base, scopedFarmKey(base, accountId, activeFarm));
		else if (currentFarm && currentFarm !== nextFarmId) for (const base of allLiveClassAKeys(s)) stashToSlot(s, base, scopedFarmKey(base, accountId, currentFarm));
		for (const base of FARM_CACHE_KEYS) {
			const slot = scopedFarmKey(base, accountId, nextFarmId);
			const val = s.getItem(slot);
			if (val == null) s.removeItem(base);
			else s.setItem(base, val);
		}
		for (const prefix of CLASS_A_PREFIXES) {
			const liveNow = listPrefixKeys(s, prefix).slice();
			for (const live of liveNow) s.removeItem(live);
			const suffix = "::" + accountId + "::" + nextFarmId;
			const toRestore = [];
			const len = s.length;
			for (let i = 0; i < len; i++) {
				const key = s.key(i);
				if (!key) continue;
				if (key.endsWith(suffix) && key.startsWith(prefix)) {
					const base = key.slice(0, -suffix.length);
					const val = s.getItem(key);
					if (val != null) toRestore.push({
						base,
						val
					});
				}
			}
			for (const item of toRestore) s.setItem(item.base, item.val);
		}
		s.setItem(LIVE_FARM_KEY, nextFarmId);
		s.setItem(activeKey, nextFarmId);
	} catch {}
}
function adoptScopeG4(accountId, resolvedFarmId, storage) {
	const s = storage ?? defaultStorage();
	if (!s || !accountId || !resolvedFarmId) return;
	try {
		const adopted = readAdoptedUids(s);
		if (adopted.includes(accountId)) return;
		const liveFarm = s.getItem(LIVE_FARM_KEY);
		if (liveFarm && liveFarm === resolvedFarmId) {
			adopted.push(accountId);
			writeAdoptedUids(s, adopted);
			return;
		}
		for (const base of allLiveClassAKeys(s)) {
			const value = s.getItem(base);
			const accountSlot = scopedStorageKey(base, accountId);
			const farmSlot = scopedFarmKey(base, accountId, resolvedFarmId);
			const src = value != null ? value : s.getItem(accountSlot);
			if (src != null && s.getItem(farmSlot) == null) s.setItem(farmSlot, src);
		}
		s.setItem(LIVE_FARM_KEY, resolvedFarmId);
		s.setItem(scopedStorageKey("fv.activeFarm", accountId), resolvedFarmId);
		adopted.push(accountId);
		writeAdoptedUids(s, adopted);
	} catch {}
}
function adoptJournalFarm(uid, farmId, storage) {
	const s = storage ?? defaultStorage();
	if (!s || !uid || !farmId) return;
	try {
		const jSrc = "fv.phone.book.v1::" + uid;
		const jDest = "fv.phone.book.v1::" + uid + "::" + farmId;
		if (s.getItem(jDest) == null) {
			const v = s.getItem(jSrc);
			if (v != null) {
				s.setItem(jDest, v);
				s.removeItem(jSrc);
			}
		}
		const pSrc = "fv.activePick::" + uid;
		const pDest = "fv.activePick::" + uid + "::" + farmId;
		if (s.getItem(pDest) == null) {
			const v = s.getItem(pSrc);
			if (v != null) {
				s.setItem(pDest, v);
				s.removeItem(pSrc);
			}
		}
	} catch {}
}
function farmWriteTarget(bookFarm, currentFarm) {
	if (bookFarm == null && currentFarm == null) return void 0;
	if (bookFarm == null) return currentFarm ?? void 0;
	if (currentFarm == null) return null;
	return bookFarm === currentFarm ? bookFarm : null;
}
function snapCellCount(snap) {
	return snap.count > 0 ? snap.count : snap.cells.length;
}
/** Keep the newest snapshots up to 30,000 cells. The latest snapshot is always kept. */
function capMarkUndo(stack) {
	if (stack.length <= 1) return stack.slice();
	const kept = [];
	let cells = 0;
	for (let i = stack.length - 1; i >= 0; i -= 1) {
		const snap = stack[i];
		const n = snapCellCount(snap);
		if (kept.length > 0 && cells + n > 3e4) break;
		kept.push(snap);
		cells += n;
	}
	return kept.reverse();
}
/** Hoist a shared previous state onto the snapshot. Mixed befores stay on each cell. */
function compactMarkUndo(snap) {
	const cells = snap.cells;
	if (cells.length === 0) return {
		...snap,
		count: snap.count || 0,
		cells: []
	};
	const state = cells[0]?.state ?? snap.state;
	if (!state) return {
		...snap,
		count: snap.count || cells.length
	};
	for (const cell of cells) if ((cell.state ?? snap.state) !== state) return {
		...snap,
		count: snap.count || cells.length
	};
	return {
		id: snap.id,
		fieldId: snap.fieldId,
		count: cells.length,
		state,
		cells: cells.map((cell) => ({
			r: cell.r,
			v: cell.v
		}))
	};
}
function markUndoStates(snap) {
	const out = [];
	for (const cell of snap.cells) {
		const state = cell.state ?? snap.state;
		if (typeof state === "string" && CELL_STATES.includes(state)) out.push({
			r: cell.r,
			v: cell.v,
			state
		});
	}
	return out;
}
/** Push and drop undo snapshots. The cell cap applies only when a snapshot is pushed. */
function touchMarkUndo(stack, touch) {
	let next = stack.slice();
	if (touch.dropId) next = next.filter((item) => item.id !== touch.dropId);
	if (!touch.push) return next;
	return capMarkUndo([...next, compactMarkUndo(touch.push)]);
}
/** Newest snapshot for this field. Other fields' snapshots stay where they are. */
function newestFieldMark(stack, fieldId) {
	for (let i = stack.length - 1; i >= 0; i -= 1) if (stack[i]?.fieldId === fieldId) return stack[i];
}
var DB = "fieldview";
var STORE = "kv";
/** Serializes IndexedDB work so a read cannot overlap a write on this database. */
function createAsyncGate() {
	let tail = Promise.resolve();
	return function gate(work) {
		const run = tail.then(work, work);
		tail = run.then(() => void 0, () => void 0);
		return run;
	};
}
/**
* True when a snapshot was published after an IndexedDB read started.
* The read is stale and must not be written back over that snapshot.
*/
function loadWasOvertaken(atStart, current) {
	return current !== atStart;
}
var gate = createAsyncGate();
var dbPromise = null;
function openDb() {
	if (!dbPromise) dbPromise = new Promise((resolve, reject) => {
		const req = indexedDB.open(DB, 2);
		req.onupgradeneeded = () => {
			const db = req.result;
			if (!db.objectStoreNames.contains(STORE)) db.createObjectStore(STORE);
			if (!db.objectStoreNames.contains("lab-files")) db.createObjectStore("lab-files");
		};
		req.onsuccess = () => {
			const db = req.result;
			db.onversionchange = () => {
				db.close();
				dbPromise = null;
			};
			resolve(db);
		};
		req.onerror = () => {
			dbPromise = null;
			reject(req.error);
		};
		req.onblocked = () => {
			dbPromise = null;
			reject(req.error ?? /* @__PURE__ */ new Error("indexedDB blocked"));
		};
	});
	return dbPromise;
}
function stateKey(accountId, farmId) {
	if (accountId === null) return null;
	if (!accountId) return "state";
	return stateKeyFor(accountId, farmId != null ? farmId : (typeof localStorage !== "undefined" ? localStorage.getItem("fv.liveFarm") : null) || "");
}
async function loadLocalDetailed(accountId) {
	const key = stateKey(accountId);
	if (key == null) return {
		ok: true,
		state: null
	};
	if (typeof indexedDB === "undefined") return { ok: false };
	return gate(async () => {
		try {
			const db = await openDb();
			const state = await new Promise((resolve, reject) => {
				const req = db.transaction(STORE, "readonly").objectStore(STORE).get(key);
				req.onsuccess = () => resolve(req.result ?? null);
				req.onerror = () => reject(req.error);
			});
			return {
				ok: true,
				state: state ? expandBases(state) : null
			};
		} catch {
			return { ok: false };
		}
	});
}
async function loadLocal(accountId) {
	const loaded = await loadLocalDetailed(accountId);
	if (!loaded.ok) return null;
	return loaded.state;
}
/** An old tab must not write an older field over a newer one. QA-R9-Dec03 stays in the rejected list. */
function takeSyncedField(current, incoming, write) {
	if (current && incoming.version < current.version) return;
	write(incoming);
}
function guardOlderFields(current, incoming) {
	if (!current) return incoming;
	const byId = new Map(current.fields.map((field) => [field.id, field]));
	const fields = incoming.fields.map((field) => {
		const stored = byId.get(field.id);
		let kept = field;
		takeSyncedField(stored, field, (next) => {
			kept = next;
		});
		return stored && kept === field && field.version < stored.version ? stored : kept;
	});
	for (const stored of current.fields) if (!fields.some((field) => field.id === stored.id)) fields.push(stored);
	const rejected = incoming.rejected.slice();
	const seen = new Set(rejected.map((row) => row.id));
	for (const row of current.rejected) if ((row.id === "QA-R9-Dec03" || row.summary === "QA-R9-Dec03") && !seen.has(row.id)) rejected.push(row);
	return {
		...incoming,
		fields,
		rejected
	};
}
async function saveLocal(state, accountId, farmId) {
	const key = stateKey(accountId, farmId);
	if (key == null || typeof indexedDB === "undefined") return;
	return gate(async () => {
		try {
			const db = await openDb();
			await new Promise((resolve, reject) => {
				const tx = db.transaction(STORE, "readwrite");
				const got = tx.objectStore(STORE).get(key);
				got.onsuccess = () => {
					state = guardOlderFields(got.result ? expandBases(got.result) : null, state);
					tx.objectStore(STORE).put(compactBases(state), key);
				};
				tx.oncomplete = () => resolve();
				tx.onerror = () => reject(tx.error);
			});
		} catch {}
	});
}
async function wipeCaches() {
	if (typeof caches !== "undefined") {
		const keys = await caches.keys();
		await Promise.all(keys.map((key) => caches.delete(key)));
	}
	if (typeof navigator !== "undefined" && navigator.serviceWorker?.controller) navigator.serviceWorker.controller.postMessage("wipe");
}
async function wipeLocal() {
	if (typeof indexedDB === "undefined") return;
	return gate(async () => {
		try {
			const db = await openDb();
			await new Promise((resolve, reject) => {
				const tx = db.transaction(STORE, "readwrite");
				const owner = (typeof localStorage !== "undefined" ? localStorage.getItem("fv.liveOwner") : null) || "";
				const farm = (typeof localStorage !== "undefined" ? localStorage.getItem("fv.liveFarm") : null) || "";
				const keys = ["state"];
				if (owner) keys.push("state::" + owner);
				if (owner && farm) keys.push("state::" + owner + "::" + farm);
				for (const k of keys) tx.objectStore(STORE).delete(k);
				tx.oncomplete = () => resolve();
				tx.onerror = () => reject(tx.error);
			});
		} catch {}
	});
}
async function adoptStateFarm(uid, farmId) {
	if (!uid || !farmId) return;
	const dest = "state::" + uid + "::" + farmId;
	const src = "state::" + uid;
	return gate(async () => {
		const db = await openDb();
		await new Promise((resolve, reject) => {
			const store = db.transaction(STORE, "readwrite").objectStore(STORE);
			const destReq = store.get(dest);
			destReq.onsuccess = () => {
				if (destReq.result != null) {
					resolve();
					return;
				}
				const srcReq = store.get(src);
				srcReq.onsuccess = () => {
					if (srcReq.result == null) {
						resolve();
						return;
					}
					store.put(srcReq.result, dest);
					store.delete(src);
					resolve();
				};
				srcReq.onerror = () => reject(srcReq.error);
			};
			destReq.onerror = () => reject(destReq.error);
		});
	});
}
async function loadWxCache(fieldId) {
	if (typeof indexedDB === "undefined") return null;
	return gate(async () => {
		try {
			const db = await openDb();
			return await new Promise((resolve, reject) => {
				const req = db.transaction(STORE, "readonly").objectStore(STORE).get(`wx:${fieldId}`);
				req.onsuccess = () => resolve(req.result ?? null);
				req.onerror = () => reject(req.error);
			});
		} catch {
			return null;
		}
	});
}
async function saveWxCache(snapshot) {
	if (typeof indexedDB === "undefined") return;
	return gate(async () => {
		try {
			const db = await openDb();
			await new Promise((resolve, reject) => {
				const tx = db.transaction(STORE, "readwrite");
				tx.objectStore(STORE).put(snapshot, `wx:${snapshot.fieldId}`);
				tx.oncomplete = () => resolve();
				tx.onerror = () => reject(tx.error);
			});
		} catch {}
	});
}
var memoryDevice = null;
function browserName(ua) {
	if (/Edg\//.test(ua)) return "Edge";
	if (/Firefox\//.test(ua)) return "Firefox";
	if (/Chrome\//.test(ua) || /CriOS\//.test(ua)) return "Chrome";
	if (/Safari\//.test(ua)) return "Safari";
	return "Browser";
}
function osName(ua) {
	if (/Android/.test(ua)) return "Android";
	if (/iPhone|iPad|iPod/.test(ua)) return "iOS";
	if (/Mac OS X|Macintosh/.test(ua)) return "macOS";
	if (/Windows/.test(ua)) return "Windows";
	if (/Linux/.test(ua)) return "Linux";
	return "OS";
}
function suffix() {
	const alphabet = "abcdefghijklmnopqrstuvwxyz0123456789";
	const bytes = /* @__PURE__ */ new Uint8Array(4);
	crypto.getRandomValues(bytes);
	return [...bytes].map((byte) => alphabet[byte % 36]).join("");
}
function deviceLabelFrom(ua) {
	return `${browserName(ua)} ${osName(ua)} ${suffix()}`;
}
async function kvGet(key) {
	if (typeof indexedDB === "undefined") return null;
	return gate(async () => {
		const db = await openDb();
		return await new Promise((resolve, reject) => {
			const req = db.transaction(STORE, "readonly").objectStore(STORE).get(key);
			req.onsuccess = () => resolve(req.result ?? null);
			req.onerror = () => reject(req.error);
		});
	});
}
async function kvPut(key, value) {
	if (typeof indexedDB === "undefined") return;
	return gate(async () => {
		const db = await openDb();
		await new Promise((resolve, reject) => {
			const tx = db.transaction(STORE, "readwrite");
			tx.objectStore(STORE).put(value, key);
			tx.oncomplete = () => resolve();
			tx.onerror = () => reject(tx.error);
		});
	});
}
function peekDevice() {
	return memoryDevice;
}
/** First sign-in on this browser. The id stays in IndexedDB. */
async function ensureDevice() {
	if (memoryDevice) return memoryDevice;
	try {
		const stored = await kvGet("device");
		if (stored?.id && stored.label) {
			memoryDevice = {
				id: stored.id,
				label: stored.label
			};
			return memoryDevice;
		}
	} catch {}
	const created = {
		id: crypto.randomUUID(),
		label: deviceLabelFrom(typeof navigator === "undefined" ? "" : navigator.userAgent)
	};
	memoryDevice = created;
	try {
		await kvPut("device", created);
	} catch {}
	return created;
}
var STATES = new Set(CELL_STATES);
function isEdge(value) {
	if (!value || typeof value !== "object") return false;
	const edge = value;
	return Number.isInteger(edge.start) && Number.isInteger(edge.end) && typeof edge.startLocked === "boolean" && typeof edge.endLocked === "boolean";
}
function isCategory(value) {
	return value === "field" || value === "canopy" || value === "irrigation" || value === "fertilizer" || value === "pest" || value === "plant" || value === "harvest" || value === "misc";
}
function toTransfer(doc) {
	const shown = displayAcres(doc);
	const marks = [];
	for (let r = 1; r <= doc.rows; r += 1) {
		const edge = doc.edges[r - 1];
		for (let v = 1; v <= doc.vinesPerRow; v += 1) {
			if (!edge || !inField(edge, v)) continue;
			marks.push({
				r,
				v,
				state: doc.states[cellIndex(doc.vinesPerRow, r, v)] ?? "vacant"
			});
		}
	}
	return {
		name: doc.name,
		plantSpacing: doc.vineFt,
		rowSpacing: doc.rowFt,
		plotSize: {
			rows: doc.rows,
			vinesPerRow: doc.vinesPerRow,
			headlandFt: doc.headlandFt,
			edges: doc.edges.map((edge) => ({ ...edge }))
		},
		acres: shown.acres,
		acresOverride: doc.acresOverride,
		vineCount: vineCount(tallyField(doc)),
		varietals: doc.varietals.map((item) => structuredClone(item)),
		valves: doc.valves.map((item) => structuredClone(item)),
		marks,
		labor: doc.labor.map((entry) => ({
			id: entry.id,
			fieldId: doc.id,
			category: entry.category ?? "misc",
			hours: entry.hours,
			date: entry.date,
			userId: entry.userId ?? "",
			varietalId: entry.varietalId ?? "",
			valveId: entry.category === "irrigation" ? entry.valveId ?? "" : "",
			projectId: entry.projectId ?? null,
			projectName: entry.projectName ?? null,
			task: entry.task,
			note: entry.note ?? "",
			savedBy: entry.savedBy ?? "",
			updatedAt: entry.updatedAt ?? "",
			deletedAt: entry.deletedAt ?? null,
			...entry.issueId ? { issueId: entry.issueId } : {},
			...readPlanSeason(entry.planSeason) != null ? { planSeason: readPlanSeason(entry.planSeason) } : {}
		})),
		projects: (doc.projects ?? []).map((item) => structuredClone(item)),
		...doc.posts ? { posts: { ...doc.posts } } : {},
		...doc.build ? { build: structuredClone(doc.build) } : {},
		...doc.trellis ? { trellis: doc.trellis } : {},
		...doc.plantedSeason ? { plantedSeason: { ...doc.plantedSeason } } : {},
		...doc.plantedDate ? { plantedDate: { ...doc.plantedDate } } : {},
		...doc.ageAsked ? { ageAsked: { ...doc.ageAsked } } : {},
		...Number.isInteger(doc.newPlanting) ? { newPlanting: doc.newPlanting } : {}
	};
}
function toLabor(entry) {
	const category = typeof entry.category === "string" && isCategory(entry.category) ? entry.category : "misc";
	const issueId = cleanIssueId(entry.issueId);
	return {
		id: typeof entry.id === "string" && entry.id ? entry.id : crypto.randomUUID(),
		date: typeof entry.date === "string" ? entry.date : "",
		task: typeof entry.task === "string" ? entry.task : "",
		crew: 1,
		workers: "",
		hours: typeof entry.hours === "number" ? entry.hours : 0,
		category,
		varietalId: typeof entry.varietalId === "string" ? entry.varietalId : "",
		valveId: category === "irrigation" && typeof entry.valveId === "string" ? entry.valveId : "",
		projectId: typeof entry.projectId === "string" && entry.projectId.trim() ? entry.projectId.trim() : null,
		projectName: typeof entry.projectName === "string" && entry.projectName.trim() ? entry.projectName.trim().slice(0, 80) : null,
		note: typeof entry.note === "string" ? entry.note : "",
		userId: typeof entry.userId === "string" ? entry.userId : "",
		savedBy: typeof entry.savedBy === "string" ? entry.savedBy : "",
		updatedAt: typeof entry.updatedAt === "string" ? entry.updatedAt : "",
		deletedAt: typeof entry.deletedAt === "string" && entry.deletedAt ? entry.deletedAt : null,
		...issueId ? { issueId } : {},
		...readPlanSeason(entry.planSeason) != null ? { planSeason: readPlanSeason(entry.planSeason) } : {}
	};
}
function fromTransfer(payload, input) {
	if (!payload || typeof payload !== "object") throw new Error("That field could not be read.");
	const raw = payload;
	const plot = raw.plotSize;
	if (!plot || typeof plot !== "object" || !Array.isArray(plot.edges) || !plot.edges.every(isEdge)) throw new Error("That field could not be read.");
	const doc = blankField({
		id: input.id,
		name: typeof raw.name === "string" ? raw.name : "",
		rows: plot.rows,
		vinesPerRow: plot.vinesPerRow,
		vineFt: Number(raw.plantSpacing),
		rowFt: Number(raw.rowSpacing),
		headlandFt: plot.headlandFt,
		lat: null,
		lon: null,
		weatherZip: null,
		now: input.now
	});
	doc.acresOverride = typeof raw.acresOverride === "number" && Number.isFinite(raw.acresOverride) ? raw.acresOverride : null;
	doc.edges = plot.edges.map((edge) => ({ ...edge }));
	doc.varietals = Array.isArray(raw.varietals) ? raw.varietals.map((item) => structuredClone(item)) : [];
	doc.valves = Array.isArray(raw.valves) ? raw.valves.map((item) => structuredClone(item)) : [];
	if (!Array.isArray(raw.marks)) throw new Error("That field could not be read.");
	for (const mark of raw.marks) {
		if (!mark || !Number.isInteger(mark.r) || !Number.isInteger(mark.v) || typeof mark.state !== "string" || !STATES.has(mark.state)) continue;
		if (mark.r < 1 || mark.r > doc.rows || mark.v < 1 || mark.v > doc.vinesPerRow) continue;
		doc.states[cellIndex(doc.vinesPerRow, mark.r, mark.v)] = mark.state;
	}
	doc.labor = Array.isArray(raw.labor) ? raw.labor.map((entry) => toLabor(entry)) : [];
	doc.projects = Array.isArray(raw.projects) ? raw.projects.map((item) => structuredClone(item)) : [];
	doc.version = 1;
	const posts = cleanPosts(raw.posts);
	if (posts) doc.posts = posts;
	const build = raw.build === void 0 ? null : cleanBuild(raw.build);
	if (build) doc.build = build;
	const trellis = cleanTrellis(raw.trellis);
	if (trellis) doc.trellis = trellis;
	if (raw.plantedSeason) doc.plantedSeason = raw.plantedSeason;
	if (raw.plantedDate) doc.plantedDate = raw.plantedDate;
	if (raw.ageAsked) doc.ageAsked = raw.ageAsked;
	if (typeof raw.newPlanting === "number") doc.newPlanting = raw.newPlanting;
	return normalizeDoc(doc);
}
/**
* The only mass conversion and the only numeric flag.
* The read page, the flag check, and Plan all call these.
* A stock table is used only when the lab prints no range.
*/
function toPpm(value, unit, basis, field) {
	if (!Number.isFinite(value)) return value;
	const oxide = /k2o|p2o5/i.test(basis);
	const factor = oxide && field === "P" ? .436 : oxide && field === "K" ? .83 : 1;
	const u = unit.toLowerCase().replace(/\s+/g, "");
	const thousand = /1000/.test(u);
	const acres = /acre/.test(u) || u === "lb/ac" || u === "lbs/ac" || u === "lb/a" || u === "lbs/a" || u === "lbperacre" || u === "lbsperacre";
	if (thousand) return value * factor * 21.78;
	if (acres) return value * factor / 2;
	return value;
}
/** Common ppm for the soil read. Null when the unit cannot be converted. pH, OM, and soluble salts stay themselves. */
function isPpm(unit) {
	const u = unit.toLowerCase().replace(/[^a-z]/g, "");
	return u === "ppm" || u === "mgkg";
}
function toCommonPpm(value, unit, basis, field) {
	if (!Number.isFinite(value)) return null;
	if (field === "pH" || field === "OM" || field === "Soluble salts") return null;
	if (isPpm(unit)) return value;
	const oxide = /k2o|p2o5/i.test(basis);
	const factor = oxide && field === "P" ? .436 : oxide && field === "K" ? .83 : 1;
	const u = unit.toLowerCase().replace(/\s+/g, "");
	if (/1000/.test(u)) return value * factor * 21.78;
	if (/acre/.test(u) || u === "lb/ac" || u === "lbs/ac" || u === "lb/a" || u === "lbs/a" || u === "lbperacre" || u === "lbsperacre") return value * factor / 2;
	if (u === "meq/100g") {
		const meq = field === "K" ? 390 : field === "Ca" ? 200 : field === "Mg" ? 121 : null;
		return meq == null ? null : value * meq;
	}
	return null;
}
/** Once the value is common ppm, check-method and check-unit are cleared. */
function clearFlags(field) {
	const name = field.field || "";
	if (name === "pH" || name === "OM" || name === "Soluble salts") return {
		flagged: "",
		method: field.method,
		unit: field.unit
	};
	if (toCommonPpm(field.value, field.unit, field.method, name) != null) return {
		flagged: "",
		method: field.method,
		unit: "ppm"
	};
	return {
		flagged: field.flagged || "check unit",
		method: field.method,
		unit: field.unit
	};
}
function flag(value, rangeLo, rangeHi) {
	if (rangeLo == null && rangeHi == null) return "OK";
	if (rangeHi != null && value > rangeHi) return "HIGH";
	if (rangeLo != null && value < rangeLo) return "LOW";
	return "OK";
}
/**
* Turns a lab-reader JSON payload into the Check results rows.
* Keeps printed numbers, including a leading decimal. Phosphorus matches
* the lab's own name. Junk text is not kept as a unit. Each nutrient once.
* No layout rules, no guessed numbers, no spot.
*/
var READER_VERSION$1 = "2026-12-01-vision6";
var TISSUE_MACRO = /* @__PURE__ */ new Set([
	"N",
	"P",
	"K",
	"Ca",
	"Mg",
	"S"
]);
var TISSUE_MICRO = /* @__PURE__ */ new Set([
	"Mn",
	"Fe",
	"Cu",
	"B",
	"Zn"
]);
/** Petiole nitrate stays ppm. Total N stays percent. */
function isTissueNitrate(rawField, rawNutrient) {
	return /nitrate|no3/i.test(`${rawField} ${rawNutrient}`);
}
function tissueUnit(nutrient, printed) {
	if (TISSUE_MICRO.has(nutrient)) return "ppm";
	if (TISSUE_MACRO.has(nutrient)) return "%";
	return printed;
}
/** Soil fields the Check results screen knows. The model must use these names. */
var SOIL_FIELDS = [
	{
		field: "pH",
		nutrient: "pH"
	},
	{
		field: "Buffer pH",
		nutrient: "Buffer pH"
	},
	{
		field: "Soluble salts",
		nutrient: "Soluble salts"
	},
	{
		field: "Excess lime",
		nutrient: "Excess lime"
	},
	{
		field: "OM",
		nutrient: "OM"
	},
	{
		field: "Nitrate-N",
		nutrient: "N"
	},
	{
		field: "Depth nitrate",
		nutrient: "Depth nitrate"
	},
	{
		field: "Olsen P",
		nutrient: "P"
	},
	{
		field: "Bray P",
		nutrient: "P"
	},
	{
		field: "Mehlich P",
		nutrient: "P"
	},
	{
		field: "P",
		nutrient: "P"
	},
	{
		field: "K",
		nutrient: "K"
	},
	{
		field: "Ca",
		nutrient: "Ca"
	},
	{
		field: "Mg",
		nutrient: "Mg"
	},
	{
		field: "Na",
		nutrient: "Na"
	},
	{
		field: "Sulfate-S",
		nutrient: "S"
	},
	{
		field: "S",
		nutrient: "S"
	},
	{
		field: "Zn",
		nutrient: "Zn"
	},
	{
		field: "Fe",
		nutrient: "Fe"
	},
	{
		field: "Mn",
		nutrient: "Mn"
	},
	{
		field: "Cu",
		nutrient: "Cu"
	},
	{
		field: "B",
		nutrient: "B"
	},
	{
		field: "Cl",
		nutrient: "Cl"
	},
	{
		field: "CEC",
		nutrient: "CEC"
	},
	{
		field: "N lb/a",
		nutrient: "N"
	},
	{
		field: "Base sat H",
		nutrient: "Base sat H"
	},
	{
		field: "Base sat K",
		nutrient: "Base sat K"
	},
	{
		field: "Base sat Ca",
		nutrient: "Base sat Ca"
	},
	{
		field: "Base sat Mg",
		nutrient: "Base sat Mg"
	},
	{
		field: "Base sat Na",
		nutrient: "Base sat Na"
	}
];
/** Tissue fields on the same importer. No soil screen, no spot. */
var TISSUE_FIELDS = [
	{
		field: "N",
		nutrient: "N"
	},
	{
		field: "P",
		nutrient: "P"
	},
	{
		field: "K",
		nutrient: "K"
	},
	{
		field: "Ca",
		nutrient: "Ca"
	},
	{
		field: "Mg",
		nutrient: "Mg"
	},
	{
		field: "S",
		nutrient: "S"
	},
	{
		field: "Na",
		nutrient: "Na"
	},
	{
		field: "Zn",
		nutrient: "Zn"
	},
	{
		field: "B",
		nutrient: "B"
	},
	{
		field: "Mn",
		nutrient: "Mn"
	},
	{
		field: "Fe",
		nutrient: "Fe"
	},
	{
		field: "Cu",
		nutrient: "Cu"
	}
];
var ONCE = /* @__PURE__ */ new Set([
	"pH",
	"N",
	"P",
	"K",
	"Ca",
	"Mg",
	"S",
	"Zn",
	"B",
	"Mn",
	"Fe",
	"Cu",
	"Cl",
	"Na"
]);
/** Full words a lab prints, mapped onto the symbol the screen already uses. */
var WORDS = {
	nitrogen: "N",
	phosphorus: "P",
	potassium: "K",
	calcium: "Ca",
	magnesium: "Mg",
	sulfur: "S",
	sulphur: "S",
	zinc: "Zn",
	boron: "B",
	manganese: "Mn",
	iron: "Fe",
	copper: "Cu",
	sodium: "Na",
	chloride: "Cl",
	chlorine: "Cl"
};
function labFieldNames(kind) {
	return (kind === "tissue" ? TISSUE_FIELDS : SOIL_FIELDS).map((row) => row.field);
}
function catalog(kind) {
	return kind === "tissue" ? TISSUE_FIELDS : SOIL_FIELDS;
}
function asRecord$1(value) {
	if (!value || typeof value !== "object" || Array.isArray(value)) return null;
	return value;
}
function textOf(value, max) {
	if (typeof value !== "string" && typeof value !== "number") return "";
	return String(value).replace(/\s+/g, " ").trim().slice(0, max);
}
/**
* A printed number only. `.74` is kept as `0.74`. Ratings, blanks, and prose are dropped.
* Decimal commas (5,2 or 94,6) become decimals; thousands (1,200) stay stripped.
*/
function numberOf(value) {
	const raw = textOf(value, 24).replace(/\s/g, "");
	const signMatch = raw.match(/^([<>])?(.*)$/);
	const sign = signMatch?.[1] ?? "";
	let body = signMatch?.[2] ?? raw;
	if (/^\d+,\d{1,2}$/.test(body) && !body.includes(".")) body = body.replace(",", ".");
	else body = body.replace(/,/g, "");
	const match = body.match(/^(\d+(?:\.\d+)?|\.\d+)$/);
	if (!match) return "";
	return `${sign}${match[1].startsWith(".") ? `0${match[1]}` : match[1]}`;
}
/** Excess lime is often a letter rating (L, M, H), not a number. */
function excessLimeRating(field, value) {
	if (field !== "Excess lime") return "";
	const raw = textOf(value, 16);
	if (!raw || raw.length > 12 || !/^[A-Za-z][A-Za-z .+-]*$/.test(raw)) return "";
	return raw;
}
function compactOf(key) {
	return key.toLowerCase().replace(/[^a-z0-9]/g, "");
}
/** Phosphorus under the lab's own name: P2O5, Phosphorus-P2O5, Olsen P, and the rest. */
function phosphorusField(kind, compact) {
	const rows = catalog(kind);
	if (!(compact === "p" || compact === "p2o5" || compact.includes("p2o5") || compact.includes("phosphorus") || compact.includes("phosphate") || /olsenp|brayp|mehlichp/.test(compact))) return null;
	const preferred = /olsen/.test(compact) ? "Olsen P" : /bray/.test(compact) ? "Bray P" : /mehlich/.test(compact) ? "Mehlich P" : "P";
	return rows.find((row) => row.field === preferred) ?? rows.find((row) => row.field === "P") ?? null;
}
function wordField(kind, compact) {
	const symbol = WORDS[compact];
	if (!symbol) return null;
	const rows = catalog(kind);
	return rows.find((row) => row.field === symbol) ?? rows.find((row) => row.nutrient === symbol) ?? null;
}
function methodField(kind, text) {
	const compact = compactOf(text);
	if (!compact) return null;
	const rows = catalog(kind);
	const pick = (symbol) => rows.find((row) => row.field === symbol) ?? rows.find((row) => row.nutrient === symbol) ?? null;
	const lower = text.toLowerCase();
	if (kind === "soil") {
		if (compact.includes("excesslime") || compact.includes("exlime") || /excess.?lime|lime.?rating/.test(lower)) return pick("Excess lime");
		if (compact.includes("organicmatter") || compact === "om" || compact.includes("loi")) return pick("OM");
		if (compact.includes("cationexchange") || compact === "cec") return pick("CEC");
		if (!compact.includes("nitrate") && !compact.includes("no3") && /^n/.test(compact) && /lb/.test(compact) && (/acre/.test(compact) || /lba/.test(compact))) return pick("N lb/a");
		if (compact.includes("depthnitrate") || compact.includes("nitratedepth") || /depth.?no3|no3.?depth/.test(lower)) return pick("Depth nitrate");
		if (compact.includes("nitraten") || compact.includes("no3n") || /nitrate[-\s]?n|no3[-\s]?n/.test(lower)) return pick("Nitrate-N");
		if (/%|percent|sat/.test(lower) && /\d+\s*(?:to|[–-])\s*\d+/.test(lower)) {
			if (/magnesium/.test(lower) || /\bmg\b/.test(lower)) return pick("Base sat Mg");
			if (/potassium/.test(lower) || /\bk\b/.test(lower)) return pick("Base sat K");
			if (/calcium/.test(lower) || /\bca\b/.test(lower)) return pick("Base sat Ca");
			if (/sodium/.test(lower) || /\bna\b/.test(lower)) return pick("Base sat Na");
			if (/hydrogen/.test(lower) || /\bh\b/.test(lower)) return pick("Base sat H");
		}
	}
	if (compact.includes("k2o") || compact.includes("potassium")) return pick("K");
	if (compact.includes("so4") || compact.includes("sulfate") || compact.includes("sulphate")) return pick("S");
	if ((compact.includes("sulfur") || compact.includes("sulphur")) && !compact.includes("total")) return pick("S");
	if (kind === "soil" && (compact.includes("nitrate") || compact.includes("no3") || /no3.?n|nitrate.?n/.test(compact))) return pick("Nitrate-N");
	if (compact.includes("nitrate") || compact.includes("nitrogen")) return pick(kind === "soil" ? "Nitrate-N" : "N");
	if (compact.includes("calcium")) return pick("Ca");
	if (compact.includes("magnesium")) return pick("Mg");
	if (compact.includes("sodium")) return pick("Na");
	if (compact.includes("chloride") || compact.includes("chlorine")) return pick("Cl");
	if (compact.includes("zinc")) return pick("Zn");
	if (compact.includes("manganese")) return pick("Mn");
	if (compact.includes("copper")) return pick("Cu");
	if (compact.includes("boron")) return pick("B");
	if (compact === "iron" || /(^|[^a-z])iron([^a-z]|$)/.test(text.toLowerCase())) return pick("Fe");
	const parts = text.toLowerCase().split(/[^a-z0-9]+/).filter(Boolean);
	const symbols = [
		"cec",
		"om",
		"ph",
		"ca",
		"mg",
		"zn",
		"fe",
		"mn",
		"cu",
		"na",
		"cl",
		"n",
		"p",
		"k",
		"s",
		"b"
	];
	const unitWords = /* @__PURE__ */ new Set([
		"ppm",
		"mg",
		"kg",
		"percent",
		"pct"
	]);
	const methodWords = /* @__PURE__ */ new Set([
		"dtpa",
		"exch",
		"exchangeable",
		"olsen",
		"bray",
		"mehlich",
		"aa",
		"acetate",
		"water",
		"inch",
		"in",
		"cm",
		"mm",
		"soluble",
		"extract",
		"extracted",
		"available",
		"total",
		"soil"
	]);
	const preferred = parts.filter((part) => symbols.includes(part) && !unitWords.has(part));
	const symbolsFound = preferred.length > 0 ? preferred : parts.filter((part) => symbols.includes(part));
	const extras = parts.filter((part) => !symbols.includes(part) && !methodWords.has(part) && !unitWords.has(part) && !/^\d+$/.test(part));
	if (symbolsFound.length === 1 && extras.length === 0) {
		const part = symbolsFound[0];
		return pick(part === "ph" ? "pH" : part === "om" ? "OM" : part === "cec" ? "CEC" : part.length === 1 ? part.toUpperCase() : part[0].toUpperCase() + part.slice(1));
	}
	return null;
}
function canonOf(kind, field) {
	const key = field.trim().toLowerCase();
	if (!key || key === "spot" || key === "row" || key === "vine") return null;
	const exact = catalog(kind).find((row) => row.field.toLowerCase() === key);
	if (exact) return exact;
	const compact = compactOf(key);
	return phosphorusField(kind, compact) ?? wordField(kind, compact) ?? methodField(kind, field);
}
var PAGE_CAP = 24;
var IMAGE_CHARS = 7e5;
/** JPEG or PNG data URLs only. Text payloads are ignored. */
function pageImages(input) {
	if (!Array.isArray(input)) return [];
	const out = [];
	for (const item of input) {
		if (typeof item !== "string") continue;
		const url = item.trim().replace(/\s/g, "");
		if (!/^data:image\/(?:jpeg|jpg|png);base64,[a-z0-9+/=]+$/i.test(url)) continue;
		if (url.length < 32 || url.length > IMAGE_CHARS) continue;
		out.push(url);
		if (out.length >= PAGE_CAP) break;
	}
	return out;
}
/**
* A unit is a short measurement. Emails, dates, and multi-word labels are not units.
* The nutrient stays; the bad unit is cleared.
*/
function cleanUnit(value) {
	const raw = textOf(value, 40);
	if (!raw || raw.length > 32) return "";
	if (/@/.test(raw) || /https?:|www\./i.test(raw)) return "";
	if (/^(?:jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)\b/i.test(raw)) return "";
	if (/^\d{1,4}[\/.-]\d{1,2}([\/.-]\d{1,4})?$/.test(raw)) return "";
	if (/\b(?:19|20)\d{2}\b/.test(raw) && !/[a-z]{4,}/i.test(raw.replace(/\d/g, ""))) return "";
	if (/\s/.test(raw) && !/[%/]/.test(raw)) return "";
	if (raw.includes("/")) {
		const sides = raw.split("/").map((side) => side.replace(/[^a-z]/gi, ""));
		if (sides.some((side) => side.length > 6)) return "";
		if (!/\d/.test(raw) && sides.every((side) => side.length > 3)) return "";
	}
	return raw;
}
function formatPpm(value) {
	return value.toFixed(4).replace(/0+$/, "").replace(/\.$/, "");
}
function keepsPrintedUnit(field) {
	return field === "pH" || field === "OM" || field === "Soluble salts" || field === "N lb/a" || field === "CEC" || field.startsWith("Base sat");
}
function isMassUnit(unit) {
	const u = unit.toLowerCase().replace(/\s+/g, "");
	return /1000/.test(u) || /acre/.test(u) || u === "lb/ac" || u === "lbs/ac" || u === "lb/a" || u === "lbs/a" || u === "lbperacre" || u === "lbsperacre";
}
/**
* Keep the first occurrence of each field. Elements that share one row
* (Olsen P and P) also keep only the first, so a sample never lists Phosphorus twice.
* Force soil nitrate patterns to Nitrate-N. Depth nitrate stays its own field.
*/
function fieldsFromNutrients(nutrients, kind) {
	const fields = [];
	const seenField = /* @__PURE__ */ new Set();
	const seenNutrient = /* @__PURE__ */ new Set();
	const massUnitOf = /* @__PURE__ */ new Map();
	const basisOf = /* @__PURE__ */ new Map();
	for (const raw of nutrients) {
		const row = asRecord$1(raw);
		if (!row) continue;
		const rawField = textOf(row.field, 80);
		const rawNutrient = textOf(row.nutrient, 80);
		let canon = canonOf(kind, rawField);
		if (kind === "soil" && /nitrate|no3/i.test(rawField) && !/depth/i.test(rawField)) canon = catalog(kind).find((entry) => entry.field === "Nitrate-N") ?? {
			field: "Nitrate-N",
			nutrient: "N"
		};
		const value = numberOf(row.value) || (canon ? excessLimeRating(canon.field, row.value) : "");
		if (!canon || !value) continue;
		const basis = `${rawField} ${textOf(row.method, 40)}`;
		if (/desired/i.test(rawField) && seenNutrient.has(canon.nutrient)) {
			const prev = fields.find((field) => field.nutrient === canon.nutrient);
			const unit0 = massUnitOf.get(canon.nutrient) || cleanUnit(row.unit) || "lbs/acre";
			const n = Number(value);
			if (prev && Number.isFinite(n)) prev.rangeText = `desired ${isMassUnit(unit0) ? formatPpm(toPpm(n, unit0, basisOf.get(canon.nutrient) || basis, canon.nutrient)) : value}`;
			continue;
		}
		const fieldKey = canon.field.toLowerCase();
		if (seenField.has(fieldKey)) continue;
		if (ONCE.has(canon.nutrient) && canon.field !== "N lb/a" && seenNutrient.has(canon.nutrient)) continue;
		seenField.add(fieldKey);
		if (canon.field !== "N lb/a") seenNutrient.add(canon.nutrient);
		const printed = cleanUnit(row.unit);
		if (kind === "tissue" && isMassUnit(printed)) continue;
		let unit = kind === "tissue" ? tissueUnit(canon.nutrient, printed) : printed;
		if (kind === "tissue" && canon.nutrient === "N" && isTissueNitrate(rawField, rawNutrient)) unit = "ppm";
		else if (kind === "tissue" && canon.nutrient === "N") unit = "%";
		let shown = value;
		let flagged = false;
		if (kind === "soil") {
			if (canon.field === "pH") unit = "";
			else if (canon.field === "OM" && (!unit || /ppm/i.test(unit))) unit = "%";
			else if (canon.field === "Soluble salts") unit = "mmhos/cm";
			else if (canon.field === "CEC" && (!unit || /ppm/i.test(unit))) unit = "meq/100g";
			else if (canon.field === "N lb/a" && (!unit || isMassUnit(unit))) unit = "lb/ac";
			else if (!keepsPrintedUnit(canon.field)) {
				const n = Number(value);
				const ppm = Number.isFinite(n) ? toCommonPpm(n, printed || unit, basis, canon.nutrient) : null;
				if (ppm == null) flagged = true;
				else if (isMassUnit(printed) || /meq\/100g/i.test(printed)) {
					shown = formatPpm(ppm);
					unit = "ppm";
					if (isMassUnit(printed)) {
						massUnitOf.set(canon.nutrient, printed);
						basisOf.set(canon.nutrient, basis);
					}
				} else if (isPpm(printed) && !/mg\/kg/i.test(printed)) unit = "ppm";
			}
		}
		let rangeText = printedRangeText(row.rangeText ?? row.range ?? row.sufficiency);
		if (!rangeText && canon.field.startsWith("Base sat")) {
			const band = rawField.match(/(\d+(?:\.\d+)?)\s*(?:to|[–-])\s*(\d+(?:\.\d+)?)/i);
			if (band) rangeText = `${band[1]}-${band[2]}`;
		}
		const desiredOnly = numberOf(row.desired);
		if (kind === "soil" && !keepsPrintedUnit(canon.field) && massUnitOf.has(canon.nutrient)) {
			const unit0 = massUnitOf.get(canon.nutrient);
			const basis0 = basisOf.get(canon.nutrient) || basis;
			if (rangeText && !/ppm|mg\/kg|%|meq/i.test(rangeText)) rangeText = rangeText.replace(/(\d+(?:\.\d+)?)/g, (num) => formatPpm(toPpm(Number(num), unit0, basis0, canon.nutrient)));
			else if (!rangeText && desiredOnly) rangeText = `desired ${formatPpm(toPpm(Number(desiredOnly), unit0, basis0, canon.nutrient))}`;
		}
		const method = textOf(row.method, 40);
		const draft = {
			field: canon.field,
			nutrient: canon.nutrient,
			value: shown,
			unit,
			method,
			...rangeText ? { rangeText } : {}
		};
		if (kind === "soil" && flagged) draft.flagged = true;
		fields.push(draft);
	}
	return fields;
}
function normalizeLabRead(input, kind) {
	const root = asRecord$1(input);
	const list = Array.isArray(root?.samples) ? root.samples : [];
	const samples = [];
	for (const item of list) {
		const sample = asRecord$1(item);
		if (!sample) continue;
		const fields = fieldsFromNutrients(Array.isArray(sample.nutrients) ? sample.nutrients : [], kind);
		const layers = sortLayers((Array.isArray(sample.layers) ? sample.layers : []).flatMap((rawLayer) => {
			const layer = asRecord$1(rawLayer);
			if (!layer) return [];
			const depth = textOf(layer.depth, 40);
			const layerFields = fieldsFromNutrients(Array.isArray(layer.nutrients) ? layer.nutrients : [], kind);
			if (!depth || !layerFields.length) return [];
			return [{
				depth,
				fields: layerFields
			}];
		}));
		const sampleDate = textOf(sample.date, 40);
		const depth = textOf(sample.depth, 40);
		const rawLabel = textOf(sample.label, 200);
		const label = depth && !rawLabel.toLowerCase().includes(depth.trim().toLowerCase()) ? `${rawLabel}${rawLabel ? " " : ""}${depth.trim()}` : rawLabel;
		samples.push({
			label,
			fields,
			...layers.length ? { layers } : {},
			...sampleDate ? { date: sampleDate } : {}
		});
	}
	const labName = textOf(root?.labName, 80);
	const reportDate = textOf(root?.reportDate, 40);
	const stage = textOf(root?.stage, 40);
	if (samples.length > 40) samples.splice(40);
	return {
		samples,
		...labName ? { labName } : {},
		...reportDate ? { reportDate } : {},
		...stage ? { stage } : {}
	};
}
var DEPTH_RE = /(\d+(?:\.\d+)?)\s*[-–]\s*(\d+(?:\.\d+)?)\s*(?:"|''|in\b|inch|cm)?/i;
function unitOf(text) {
	const hit = text.match(/\b(ppm|%|mg\/kg|meq\/100g|mmho\/cm|dS\/m|lb\/acre|lb\/ac|lbs\/acre|mmolc)\b/i);
	return hit ? hit[1] : "";
}
function depthOf(text) {
	const hit = text.match(DEPTH_RE);
	return hit ? `${hit[1]}-${hit[2]}"` : "";
}
/** Shallow to deep. Surface totals (0-24") sort last. */
function sortLayers(layers) {
	const key = (depth) => {
		const m = depth.match(/^(\d+)-(\d+)/);
		if (!m) return [9999, 0];
		const start = Number(m[1]);
		const end = Number(m[2]);
		if (start === 0 && end > 12) return [1e3 + end, 0];
		return [start, end];
	};
	return [...layers].sort((a, b) => {
		const ka = key(a.depth);
		const kb = key(b.depth);
		return ka[0] - kb[0] || ka[1] - kb[1];
	});
}
function normName(text) {
	return text.replace(/[^a-z0-9]/gi, "").toLowerCase();
}
function fieldFromText(text) {
	const lower = text.toLowerCase();
	const n = normName(text);
	if (!n) return null;
	if (/%|percent/.test(lower) && /\d+\s*(?:to|[–-])\s*\d+/.test(lower)) {
		if (/magnesium|\bmg\b/.test(lower)) return "Base sat Mg";
		if (/potassium|\bk\b/.test(lower)) return "Base sat K";
		if (/calcium|\bca\b/.test(lower)) return "Base sat Ca";
		if (/sodium|\bna\b/.test(lower)) return "Base sat Na";
		if (/hydrogen|\bh\b/.test(lower)) return "Base sat H";
	}
	if (/sat|%|percent|base/.test(lower) && /[kmgcnah]/.test(n)) {
		if (/k/.test(n)) return "Base sat K";
		if (/mg/.test(n)) return "Base sat Mg";
		if (/ca/.test(n)) return "Base sat Ca";
		if (/na/.test(n)) return "Base sat Na";
		if (/h/.test(n)) return "Base sat H";
	}
	if (/organic|orgmatter|^om$/.test(n)) return "OM";
	if (/bray/.test(n)) return "Bray P";
	if (/olsen/.test(n)) return "Olsen P";
	if (/^phosphorus|^p2o5|^p$/.test(n)) return "P";
	if (/^potassium|^k$/.test(n)) return "K";
	if (/^magnesium|^mg$/.test(n)) return "Mg";
	if (/^calcium|^ca$/.test(n)) return "Ca";
	if (/^sodium|^na$/.test(n)) return "Na";
	if (/buffer/.test(n)) return "Buffer pH";
	if (/^soilph|^soil$|^ph$/.test(n)) return "pH";
	if (/^cec|capacity/.test(n)) return "CEC";
	if (/nitrate|^no3/.test(n)) return "Nitrate-N";
	if (/^n$/.test(n)) return "N";
	if (/^sulfur|^sulphur|^s$|^sulfate|^sulphate|^so4/.test(n)) return "S";
	if (/^zinc|^zn$/.test(n)) return "Zn";
	if (/^manganese|^mn$/.test(n)) return "Mn";
	if (/^copper|^cu$/.test(n)) return "Cu";
	if (/^boron|^b$/.test(n)) return "B";
	if (/chloride|^cl$/.test(n)) return "Cl";
	if (/^iron|^fe$/.test(n)) return "Fe";
	if (/solublesalt|solsalt|^salts$|^soluble$/.test(n)) return "Soluble salts";
	return null;
}
function numberIn(text) {
	const raw = text.replace(/\s/g, "");
	const signMatch = raw.match(/^([<>])?(.*)$/);
	const sign = signMatch?.[1] ?? "";
	let body = signMatch?.[2] ?? raw;
	if (/^\d+,\d{1,2}$/.test(body) && !body.includes(".")) body = body.replace(",", ".");
	else body = body.replace(/,/g, "");
	let match = body.match(/^(\d+(?:\.\d+)?|\.\d+)$/);
	if (match) return `${sign}${match[1].startsWith(".") ? `0${match[1]}` : match[1]}`;
	match = raw.replace(/(\d),(\d{1,2})(?!\d)/g, "$1.$2").replace(/,/g, "").match(/([<>])?(\d+(?:\.\d+)?|\.\d+)/);
	if (!match) return "";
	const digits = match[2].startsWith(".") ? `0${match[2]}` : match[2];
	return (match[1] ?? "") + digits;
}
function depthLabel(text) {
	const match = text.match(/(\d+)\s*[-–]\s*(\d+)\s*(\d+)?/);
	if (!match) return "";
	return `${match[1]}-${match[3] ? match[2] + match[3] : match[2]}"`;
}
function rowsOfItems(items) {
	const tolerance = .5 * (items.reduce((sum, item) => sum + (item.height || 10), 0) / (items.length || 1));
	const sorted = [...items].sort((a, b) => a.y - b.y || a.x - b.x);
	const rows = [];
	for (const item of sorted) {
		const last = rows[rows.length - 1];
		if (last && Math.abs(last.y - item.y) <= tolerance) last.items.push(item);
		else rows.push({
			y: item.y,
			items: [item]
		});
	}
	for (const row of rows) row.items.sort((a, b) => a.x - b.x);
	return rows;
}
function parseDepthRows(rows) {
	const names = [];
	for (const row of rows) {
		const field = fieldFromText(row.items.filter((item) => item.x < 60).map((item) => item.str).join(""));
		if (field) names.push({
			y: row.y,
			field
		});
	}
	const byDepth = /* @__PURE__ */ new Map();
	const shared = [];
	for (const row of rows) {
		const depthItem = row.items.find((item) => DEPTH_RE.test(item.str) && item.x < 130);
		const valueItem = row.items.find((item) => {
			const n = numberIn(item.str);
			return n && item !== depthItem && !DEPTH_RE.test(item.str) && item.x > 40 && item.x < 220 && parseFloat(n) > 0;
		});
		if (!valueItem) continue;
		const nearest = names.filter((name) => name.y <= row.y + 8 && row.y - name.y < 55).sort((a, b) => row.y - a.y - (row.y - b.y))[0];
		if (!nearest) continue;
		const depth = depthItem ? depthLabel(depthItem.str) : "";
		const entry = {
			field: nearest.field,
			value: numberIn(valueItem.str),
			unit: "",
			method: ""
		};
		if (depth) {
			const list = byDepth.get(depth) ?? [];
			if (!list.some((row) => row.field === nearest.field)) list.push(entry);
			byDepth.set(depth, list);
		} else if (!shared.some((row) => row.field === nearest.field)) shared.push(entry);
	}
	for (const row of rows) {
		const phDepth = row.items.find((item) => DEPTH_RE.test(item.str) && item.x > 200 && item.x < 320);
		const phValue = row.items.find((item) => {
			const n = numberIn(item.str);
			return n && item !== phDepth && !DEPTH_RE.test(item.str) && item.x > 280 && item.x < 330 && parseFloat(n) > 5 && parseFloat(n) < 12;
		});
		if (!phDepth || !phValue) continue;
		const depth = depthLabel(phDepth.str);
		if (!depth) continue;
		const list = byDepth.get(depth) ?? [];
		if (!list.some((row) => row.field === "pH")) list.push({
			field: "pH",
			value: numberIn(phValue.str),
			unit: "",
			method: ""
		});
		byDepth.set(depth, list);
	}
	const topDepth = "0-6\"";
	const topNutrients = [...byDepth.get(topDepth) ?? [], ...shared];
	const layers = sortLayers(Array.from(byDepth.entries()).map(([depth, list]) => ({
		depth,
		nutrients: depth === topDepth ? topNutrients : list
	})));
	const samples = [];
	if (topNutrients.length || layers.length) samples.push({
		label: "",
		nutrients: topNutrients,
		layers
	});
	return samples;
}
/** A printed method name, for any lab. Blank when the text names none. */
function printedMethod(text) {
	const raw = text.replace(/\s+/g, " ").trim();
	if (!raw) return "";
	if (/^(o\s*-?\s*p|olsen|bicarbonate)\b/i.test(raw)) return "Olsen";
	if (/^bray\b/i.test(raw)) return "Bray P1";
	if (/^(ammonium\s*acetate|nh4\s*-?\s*oac)\b/i.test(raw)) return "Ammonium acetate";
	if (/^dtpa\b/i.test(raw)) return "DTPA";
	if (/^sulfate\b/i.test(raw)) return "sulfate-S";
	if (/^(mehlich|m\s*-?\s*3)\b/i.test(raw)) return "Mehlich-3";
	if (/^hot\s*water\b/i.test(raw)) return "Hot water";
	return "";
}
function joinedPhrases(items) {
	const sorted = [...items].filter((item) => item.str.trim()).sort((a, b) => a.x - b.x);
	const out = [];
	for (const item of sorted) {
		const last = out[out.length - 1];
		if (last && item.x - last.end < 14) {
			last.text += item.str;
			last.end = item.x + Math.max(item.str.length * 3, 4);
		} else out.push({
			x: item.x,
			end: item.x + Math.max(item.str.length * 3, 4),
			text: item.str
		});
	}
	return out.map((row) => ({
		x: row.x,
		text: row.text
	}));
}
function methodForColumn(headerRows, x) {
	const marks = [];
	for (const header of headerRows) {
		const phrases = joinedPhrases(header.items);
		for (const phrase of phrases) {
			const method = printedMethod(phrase.text);
			if (method) marks.push({
				x: phrase.x,
				method
			});
		}
		for (let i = 0; i < phrases.length - 1; i += 1) {
			const here = phrases[i];
			const next = phrases[i + 1];
			if (next.x - here.x > 55) continue;
			const method = printedMethod(`${here.text} ${next.text}`);
			if (method) marks.push({
				x: here.x,
				method
			});
		}
	}
	if (!marks.length) return "";
	marks.sort((a, b) => a.x - b.x);
	const group = /* @__PURE__ */ new Set([
		"Ammonium acetate",
		"DTPA",
		"sulfate-S"
	]);
	for (let i = 0; i < marks.length; i += 1) {
		const here = marks[i];
		if (!group.has(here.method)) continue;
		const next = marks.slice(i + 1).find((mark) => group.has(mark.method))?.x ?? here.x + 90;
		if (x >= here.x - 16 && x < next) return here.method;
	}
	let best = "";
	let bestDist = 22;
	for (const mark of marks) {
		const dist = Math.abs(x - mark.x);
		if (dist < bestDist) {
			best = mark.method;
			bestDist = dist;
		}
	}
	return best;
}
/** Tissue names include nitrogen. Soil fieldFromText stays as it is. */
function tissueField(text) {
	const n = normName(text);
	if (/^nitrogen|^n$/.test(n)) return "N";
	return fieldFromText(text);
}
function isUnitToken(text) {
	const t = text.trim().toLowerCase();
	return t === "%" || t === "ppm" || t === "percent" || t === "pct";
}
var SAMPLE_STOP = /range|ratio|actual|expected|normal|deficient|sufficient|excessive|analysis|element|basis|satisfactory|matter|test|plant|rating|high|low|very|percent|ppm/i;
/** One nutrient name on the left, values to its right. Column headers (many names) are not rows. */
function tissueRowHits(rows) {
	const hits = [];
	const seen = /* @__PURE__ */ new Set();
	const ordered = [...rows].sort((a, b) => b.y - a.y);
	for (const row of ordered) {
		const names = row.items.flatMap((item) => {
			const field = tissueField(item.str);
			return field ? [{
				item,
				field
			}] : [];
		});
		if (names.length !== 1) continue;
		const name = names[0];
		if (/:\s*$/.test(name.item.str.trim())) continue;
		if (seen.has(name.field)) continue;
		const nums = row.items.filter((item) => item.x > name.item.x + 6 && numberIn(item.str) && !DEPTH_RE.test(item.str)).sort((a, b) => a.x - b.x).map((item) => {
			const between = row.items.find((other) => other.x > name.item.x && other.x <= item.x && isUnitToken(other.str));
			return {
				x: item.x,
				value: numberIn(item.str),
				unit: unitOf(item.str) || (between ? unitOf(between.str) : "")
			};
		});
		if (!nums.length) continue;
		seen.add(name.field);
		hits.push({
			y: row.y,
			field: name.field,
			nameX: name.item.x,
			nums
		});
	}
	return hits;
}
/** Split a row report only when real sample names sit above the value columns. */
function tissueMultiSamples(rows, hits) {
	const xs = [];
	for (const hit of hits) for (const num of hit.nums) if (!xs.some((x) => Math.abs(x - num.x) < 18)) xs.push(num.x);
	xs.sort((a, b) => a - b);
	if (xs.length < 2) return null;
	const top = Math.max(...hits.map((hit) => hit.y));
	const bot = Math.min(...hits.map((hit) => hit.y));
	const band = rows.filter((row) => row.y > top + 4 && row.y - top < 90 || row.y < bot - 4 && bot - row.y < 90);
	const labels = [];
	for (const x of xs) {
		let label = "";
		for (const row of band) {
			const item = row.items.find((entry) => Math.abs(entry.x - x) < 22 && /[A-Za-z]/.test(entry.str) && !tissueField(entry.str) && !isUnitToken(entry.str) && !SAMPLE_STOP.test(entry.str) && entry.str.trim().length <= 24);
			if (item) {
				label = item.str.trim();
				break;
			}
		}
		if (label) labels.push({
			x,
			label
		});
	}
	if (new Set(labels.map((row) => row.label.toLowerCase())).size < 2) return null;
	return labels.map((col) => {
		const nutrients = [];
		for (const hit of hits) {
			const num = hit.nums.filter((entry) => Math.abs(entry.x - col.x) < 22).sort((a, b) => Math.abs(a.x - col.x) - Math.abs(b.x - col.x))[0];
			if (!num || nutrients.some((row) => row.field === hit.field)) continue;
			nutrients.push({
				field: hit.field,
				value: num.value,
				unit: num.unit,
				method: ""
			});
		}
		return {
			label: col.label,
			nutrients
		};
	}).filter((sample) => sample.nutrients.length >= 3);
}
/** Column layout. The nearest nutrient header wins, so a Na/Cl line under the values cannot steal K or Cu. */
function parseTissueColumns(rows) {
	const headers = rows.map((row) => {
		const cols = [];
		for (const item of row.items) {
			if (/%/.test(item.str) && !/[a-z]/i.test(item.str)) continue;
			const field = tissueField(item.str);
			if (!field) continue;
			if (!cols.some((col) => Math.abs(col.x - item.x) < 18)) cols.push({
				x: item.x,
				field
			});
		}
		return {
			row,
			cols
		};
	}).filter((header) => header.cols.length >= 3);
	const found = [];
	for (const data of rows) {
		if (data.items.filter((item) => numberIn(item.str) && !DEPTH_RE.test(item.str)).length < 4) continue;
		const header = headers.filter((entry) => Math.abs(entry.row.y - data.y) > 2).sort((a, b) => Math.abs(a.row.y - data.y) - Math.abs(b.row.y - data.y))[0];
		if (!header || Math.abs(header.row.y - data.y) > 160) continue;
		const cols = [...header.cols].sort((a, b) => a.x - b.x);
		const nutrients = [];
		const used = /* @__PURE__ */ new Set();
		for (const col of cols) {
			const hit = data.items.filter((item) => !used.has(item) && numberIn(item.str) && !DEPTH_RE.test(item.str) && Math.abs(item.x - col.x) < 22).sort((a, b) => Math.abs(a.x - col.x) - Math.abs(b.x - col.x))[0];
			if (!hit) continue;
			used.add(hit);
			if (nutrients.some((row) => row.field === col.field)) continue;
			nutrients.push({
				field: col.field,
				value: numberIn(hit.str),
				unit: unitOf(hit.str),
				method: ""
			});
		}
		if (nutrients.length < 3) continue;
		const labelItem = data.items.filter((item) => !numberIn(item.str) && !isUnitToken(item.str) && /[A-Za-z]/.test(item.str)).sort((a, b) => a.x - b.x)[0];
		const label = labelItem && labelItem.x < 90 ? labelItem.str.trim() : "";
		found.push({
			y: data.y,
			headerY: header.row.y,
			label,
			nutrients
		});
	}
	const down = found.length ? found[0].y - found[0].headerY : 1;
	found.sort((a, b) => down > 0 ? a.y - b.y : b.y - a.y);
	return found.map(({ label, nutrients }) => ({
		label,
		nutrients
	}));
}
/** A page shift is 2000. A gap bigger than 500 starts the next page. */
function tissuePages(rows) {
	const ordered = [...rows].sort((a, b) => a.y - b.y);
	const pages = [];
	let current = [];
	for (const row of ordered) {
		const prev = current[current.length - 1];
		if (prev && row.y - prev.y > 500) {
			pages.push(current);
			current = [];
		}
		current.push(row);
	}
	if (current.length) pages.push(current);
	return pages;
}
/** Description, then statement, then sample id. Stops before the next label on the row. */
function tissuePageLabel(rows) {
	for (const key of [
		"description",
		"statement id",
		"sample id"
	]) for (const row of rows) {
		const items = [...row.items].sort((a, b) => a.x - b.x);
		const idx = items.findIndex((item) => item.str.toLowerCase().includes(key));
		if (idx < 0) continue;
		const right = [];
		let prevX = items[idx].x;
		for (const item of items.slice(idx + 1)) {
			if (item.x - prevX > 120 && right.length) break;
			if (/:\s*$/.test(item.str.trim()) && right.length) break;
			const text = item.str.trim();
			if (text) right.push(text);
			prevX = item.x;
		}
		const label = right.join(" ").trim();
		if (label) return label.slice(0, 80);
	}
	return "";
}
/** When a row prints As Sampled and Dry Matter, keep the dry-matter number. */
function preferDryMatter(hit, rows) {
	let chosen = hit.nums[0];
	if (hit.nums.length >= 2) {
		let dryX = null;
		let sampledX = null;
		for (const row of rows) {
			if (Math.abs(row.y - hit.y) < 2 || Math.abs(row.y - hit.y) > 48) continue;
			for (const item of row.items) {
				const text = item.str.toLowerCase();
				if (/dry\s*matter/.test(text)) dryX = item.x;
				if (/as\s*sampled/.test(text)) sampledX = item.x;
			}
		}
		if (dryX != null && sampledX != null) {
			const near = hit.nums.filter((num) => Math.abs(num.x - dryX) < 36).sort((a, b) => Math.abs(a.x - dryX) - Math.abs(b.x - dryX))[0];
			if (near) chosen = near;
		}
	}
	return {
		field: hit.field,
		value: chosen.value,
		unit: chosen.unit,
		method: ""
	};
}
/**
* Tissue only. Pages stay separate (a 2000 shift is a new page).
* A row report takes the first number to the right of each nutrient, or dry matter when both bases are printed.
* Several samples on one page are kept only when their names sit above or below those columns.
* Otherwise the closest nutrient header owns each value row, in print order.
*/
function parseTissueReport(rows) {
	const all = [];
	for (const page of tissuePages(rows)) {
		const hits = tissueRowHits(page);
		if (hits.length >= 3) {
			const multi = tissueMultiSamples(page, hits);
			if (multi && multi.length >= 2) {
				all.push(...multi);
				continue;
			}
			all.push({
				label: tissuePageLabel(page),
				nutrients: hits.map((hit) => preferDryMatter(hit, page))
			});
			continue;
		}
		all.push(...parseTissueColumns(page));
	}
	return all;
}
function detectLayout(rows) {
	const headerRows = rows.filter((row) => {
		const names = row.items.filter((item) => {
			const field = fieldFromText(item.str);
			return field && !field.startsWith("Base sat");
		});
		const nums = row.items.filter((item) => numberIn(item.str));
		return names.length >= 3 && nums.length < names.length / 2;
	});
	const headerBands = [];
	for (const row of [...headerRows].sort((a, b) => a.y - b.y)) {
		const band = headerBands.find((group) => Math.abs(group[0].y - row.y) < 20);
		if (band) band.push(row);
		else headerBands.push([row]);
	}
	if (headerBands.length === 1) {
		const band = headerBands[0];
		const headerXs = {
			y: band[0].y,
			items: band.flatMap((row) => row.items)
		}.items.filter((item) => {
			const field = fieldFromText(item.str);
			return field && !field.startsWith("Base sat");
		}).map((item) => item.x);
		const dataRows = rows.filter((row) => {
			if (band.some((headerRow) => headerRow.y === row.y)) return false;
			return row.items.filter((item) => numberIn(item.str) && !DEPTH_RE.test(item.str)).length >= 3;
		});
		if (dataRows.length >= 1) {
			let aligned = 0;
			for (const data of dataRows) {
				const nums = data.items.filter((item) => numberIn(item.str) && !DEPTH_RE.test(item.str));
				if (nums.filter((num) => headerXs.some((x) => Math.abs(num.x - x) < 22)).length >= Math.min(3, Math.ceil(nums.length * .6))) aligned += 1;
			}
			if (aligned >= Math.ceil(dataRows.length * .7)) return "table";
		}
	}
	if (headerRows.length !== 0) return null;
	if (rows.filter((row) => {
		const names = row.items.filter((item) => fieldFromText(item.str));
		if (names.length < 1 || names.length > 2) return false;
		const nums = row.items.filter((item) => numberIn(item.str));
		if (nums.length < 1) return false;
		return names.some((name) => nums.some((num) => num.x > name.x + 4));
	}).length >= 4) return "namevalue";
	return null;
}
function parseCleanTable(rows) {
	const headerField = (text) => {
		const direct = fieldFromText(text);
		if (direct) return direct;
		return fieldFromText(text.replace(/\b(ppm|%|mg\/kg|meq\/100g|mmho\/cm|dS\/m|lb\/acre|lb\/ac|lbs\/acre|mmolc)\b/gi, " "));
	};
	const headerRows = rows.filter((row) => {
		const names = row.items.filter((item) => {
			const field = headerField(item.str);
			return field && !field.startsWith("Base sat");
		});
		const nums = row.items.filter((item) => numberIn(item.str));
		return names.length >= 3 && nums.length < names.length / 2;
	});
	const headerBands = [];
	for (const row of [...headerRows].sort((a, b) => a.y - b.y)) {
		const band = headerBands.find((group) => Math.abs(group[0].y - row.y) < 20);
		if (band) band.push(row);
		else headerBands.push([row]);
	}
	if (headerBands.length !== 1) return [];
	const headerBand = headerBands[0];
	const cols = {
		y: headerBand[0].y,
		items: headerBand.flatMap((row) => row.items)
	}.items.filter((item) => {
		const field = headerField(item.str);
		return field && !field.startsWith("Base sat");
	}).map((item) => ({
		x: item.x,
		field: headerField(item.str),
		unit: unitOf(item.str)
	})).sort((a, b) => a.x - b.x);
	if (cols.length < 3) return [];
	const firstColX = cols[0].x;
	const found = [];
	for (const data of rows) {
		if (headerBand.some((row) => row.y === data.y)) continue;
		const label = data.items.find((item) => item.x < firstColX - 8 && !isUnitToken(item.str) && (!numberIn(item.str) || /^\d{1,3}$/.test(item.str.trim())))?.str.trim() || "";
		const nutrients = [];
		const used = /* @__PURE__ */ new Set();
		for (const col of cols) {
			const candidates = data.items.filter((item) => !used.has(item) && numberIn(item.str) && !DEPTH_RE.test(item.str) && Math.abs(item.x - col.x) < 16).sort((a, b) => Math.abs(a.x - col.x) - Math.abs(b.x - col.x));
			if (!candidates.length) continue;
			const hit = candidates.find((item) => !(col.field === "pH" && /^\d{1,2}$/.test(item.str.trim()) && item.x < 100));
			if (!hit) continue;
			used.add(hit);
			const unit = unitOf(hit.str) || col.unit || "";
			nutrients.push({
				field: col.field,
				value: numberIn(hit.str),
				unit,
				method: ""
			});
		}
		if (nutrients.length >= 3) found.push({
			y: data.y,
			label,
			nutrients
		});
	}
	found.sort((a, b) => a.y - b.y);
	return found.map(({ label, nutrients }) => ({
		label,
		nutrients
	}));
}
function parseNameValue(rows) {
	const nutrients = [];
	const seen = /* @__PURE__ */ new Set();
	for (const row of rows) {
		const named = row.items.map((item) => ({
			item,
			field: fieldFromText(item.str)
		})).filter((entry) => !!entry.field).sort((a, b) => a.item.x - b.item.x);
		if (!named.length || named.length > 2 || row.items.length > 6) continue;
		if (row.items.some((item) => /desired/i.test(item.str))) continue;
		for (let i = 0; i < named.length; i += 1) {
			const name = named[i];
			if (seen.has(name.field)) continue;
			const nextX = named[i + 1]?.item.x ?? Infinity;
			const right = row.items.filter((item) => item.x > name.item.x + 4 && item.x < nextX && numberIn(item.str) && !DEPTH_RE.test(item.str)).sort((a, b) => a.x - b.x);
			if (!right.length) continue;
			const hit = right[0];
			const value = numberIn(hit.str);
			if (!value) continue;
			const source = name.item.str.trim();
			const band = source.match(/((?:\d+\.\d+|\.\d+|\d+))\s*(?:to|[–-])\s*((?:\d+\.\d+|\.\d+|\d+))/i);
			const sat = name.field.startsWith("Base sat");
			const unit = sat ? "%" : unitOf(hit.str) || unitOf(source) || "";
			const shown = (raw) => raw.startsWith(".") ? `0${raw}` : raw;
			seen.add(name.field);
			nutrients.push({
				field: name.field,
				value,
				unit,
				method: "",
				...sat && band ? { rangeText: `${shown(band[1])}-${shown(band[2])}` } : {}
			});
		}
	}
	if (nutrients.length < 3) return [];
	return [{
		label: "",
		nutrients
	}];
}
function stackedHeaderField(item, neighbors) {
	const text = item.str.trim();
	const around = neighbors.filter((other) => Math.abs(other.y - item.y) < 22 && Math.abs(other.x - item.x) < 28);
	const blob = around.map((other) => other.str).join(" ");
	if (/nitrate/i.test(text) && /\blbs?\b|acre/i.test(blob)) return "N lb/a";
	if (/^(?:sum|cations|cec)$/i.test(text) && /cation|cec|100/i.test(blob)) return "CEC";
	if (/^me$/i.test(text) && around.some((other) => /100/.test(other.str))) return "CEC";
	return fieldFromText(text);
}
function parseStackedTable(rows) {
	const dataRows = rows.filter((row) => {
		return row.items.filter((item) => numberIn(item.str) && !DEPTH_RE.test(item.str)).length >= 6;
	});
	if (!dataRows.length) return [];
	const found = [];
	for (const data of dataRows) {
		const headerRows = rows.filter((row) => Math.abs(row.y - data.y) > 2 && Math.abs(row.y - data.y) < 100 && row.items.filter((item) => numberIn(item.str)).length < 4);
		const headerItems = headerRows.flatMap((header) => header.items);
		const cols = [];
		for (const header of headerRows) for (const item of header.items) {
			const field = stackedHeaderField(item, headerItems);
			if (!field) continue;
			const unit = unitOf(item.str);
			const near = cols.find((col) => Math.abs(col.x - item.x) < 16);
			if (near) {
				if (field === "Buffer pH" || field.startsWith("Base sat") || field === "N lb/a" || field === "CEC") near.field = field;
				if (unit) near.unit = unit;
			} else cols.push({
				x: item.x,
				field,
				unit
			});
		}
		for (const header of headerRows) for (const item of header.items) {
			const bare = item.str.trim();
			if (!/^(ppm|lb\/a|lbs\/acre|lb\/acre|lb\/ac|mg\/kg|mmho\/cm|dS\/m)$/i.test(bare)) continue;
			let best = null;
			let bestDx = 18;
			for (const col of cols) {
				const dx = Math.abs(col.x - item.x);
				if (dx < bestDx) {
					best = col;
					bestDx = dx;
				}
			}
			if (best && !best.unit) best.unit = bare;
		}
		if (cols.length < 6) continue;
		cols.sort((a, b) => a.x - b.x);
		const nutrients = [];
		const used = /* @__PURE__ */ new Set();
		for (const col of cols) {
			const candidates = data.items.filter((item) => !used.has(item) && numberIn(item.str) && Math.abs(item.x - col.x) < 20);
			if (!candidates.length) continue;
			const hit = candidates.sort((a, b) => Math.abs(a.x - col.x) - Math.abs(b.x - col.x))[0];
			used.add(hit);
			if (nutrients.some((row) => row.field === col.field)) continue;
			const unit = unitOf(hit.str) || col.unit || "";
			const near = rows.filter((row) => Math.abs(row.y - data.y) > 1 && Math.abs(row.y - data.y) < 100);
			nutrients.push({
				field: col.field,
				value: numberIn(hit.str),
				unit,
				method: methodForColumn(near, col.x)
			});
		}
		if (nutrients.length >= 8) {
			const headerY = headerRows.reduce((best, row) => Math.abs(row.y - data.y) < Math.abs(best - data.y) ? row.y : best, headerRows[0]?.y ?? data.y);
			found.push({
				y: data.y,
				headerY,
				nutrients
			});
		}
	}
	const down = found.length ? found[0].y - found[0].headerY : 1;
	found.sort((a, b) => down > 0 ? a.y - b.y : b.y - a.y);
	return found.map(({ nutrients }) => ({
		label: "",
		nutrients
	}));
}
/**
* Local read only for layouts already proven right:
* - tissue (Agro-One style)
* - depth-layer soil (Agvise style, 2+ real depth labels)
* - stacked full table (Ward style, every sample has >=8 nutrients)
* Everything else returns null so the AI reader runs.
*/
function provenLocalRead(items, kind) {
	const clean = items.filter((item) => item.str.trim());
	if (!clean.length) return null;
	const rows = rowsOfItems(clean);
	if (kind === "tissue") {
		const samples = parseTissueReport(rows);
		if (!samples.length) return null;
		const read = normalizeLabRead({ samples }, kind);
		if (readIsSparse(read) || read.samples.length === 0 || read.samples.length > 40) return null;
		return read;
	}
	const depthLabels = /* @__PURE__ */ new Set();
	for (const item of clean) {
		if (!DEPTH_RE.test(item.str)) continue;
		if (item.str.trim().length > 24) continue;
		if (!/(?:"|''|\bin\b|inch|\bcm\b)/i.test(item.str)) continue;
		const label = depthOf(item.str);
		if (!label || label.length > 10) continue;
		const m = label.match(/^(\d+)-(\d+)"$/);
		if (!m) continue;
		const a = Number(m[1]), b = Number(m[2]);
		if (a < 48 && b <= 48 && b > a) depthLabels.add(label);
	}
	if (depthLabels.size >= 2) {
		const samples = parseDepthRows(rows);
		if (!samples.length) return null;
		const read = normalizeLabRead({ samples }, kind);
		return localReadPassesGate(read) ? read : null;
	}
	const stacked = parseStackedTable(rows);
	if (!(stacked.length && stacked.every((s) => s.nutrients.length >= 16))) return null;
	if (detectLayout(rows) !== "table") return null;
	const table = parseCleanTable(rows);
	if (table.length !== stacked.length) return null;
	const main = /* @__PURE__ */ new Set([
		"P",
		"K",
		"Ca",
		"Mg",
		"Na",
		"S",
		"Zn",
		"Mn",
		"Fe",
		"Cu",
		"B"
	]);
	const same = (a, b) => {
		const na = numberIn(a), nb = numberIn(b);
		return na === nb || na !== "" && nb !== "" && parseFloat(na) === parseFloat(nb);
	};
	const agrees = (rows) => {
		for (let i = 0; i < stacked.length; i += 1) for (const field of main) {
			const left = stacked[i].nutrients.find((n) => n.field === field);
			const right = rows[i].nutrients.find((n) => n.field === field);
			if (!left || !right) continue;
			if (!same(left.value, right.value)) return false;
		}
		return true;
	};
	if (!agrees(agrees(table) ? table : [...table].reverse())) return null;
	const named = parseNameValue(rows);
	if (named.length && named[0].nutrients.length) for (const field of main) {
		const left = stacked[0].nutrients.find((n) => n.field === field);
		const right = named[0].nutrients.find((n) => n.field === field);
		if (!left || !right) continue;
		if (!same(left.value, right.value)) return null;
	}
	const read = normalizeLabRead({ samples: stacked }, kind);
	if (!read.samples.length || read.samples.some((sample) => sample.fields.length < 16)) return null;
	if (!read.samples.every((sample) => sample.fields.filter((f) => main.has(f.field) && f.unit.trim()).length >= 4)) return null;
	return localReadPassesGate(read) ? read : null;
}
function sampleKey(page, label, depth) {
	return `${page}|${label.trim()}|${depth.trim()}`;
}
function depthOfSample(sample, label, nutrients) {
	const explicit = textOf(sample.depth, 40).trim();
	if (explicit) return explicit;
	const inLabel = label.match(/(\d+(?:\.\d+)?\s*[-–]\s*\d+(?:\.\d+)?)/);
	if (inLabel) return inLabel[1].replace(/\s+/g, "");
	return "";
}
/**
* Join page-sized reads. The same printed sample name stays one sample
* when the next page only adds nutrients at the same depth. A numbered
* sample is keyed with its page, so page 2's 1 does not replace page 1's 1.
* A different depth stays its own sample.
*/
function combineLabReads(chunks, kind) {
	const samples = [];
	let labName = "";
	let reportDate = "";
	let stage = "";
	for (let chunkIndex = 0; chunkIndex < chunks.length; chunkIndex++) {
		const chunk = chunks[chunkIndex];
		const root = asRecord$1(chunk);
		if (!labName) labName = textOf(root?.labName, 80);
		if (!reportDate) reportDate = textOf(root?.reportDate, 40);
		if (!stage) stage = textOf(root?.stage, 40);
		const list = Array.isArray(root?.samples) ? root.samples : [];
		for (const item of list) {
			const sample = asRecord$1(item);
			if (!sample) continue;
			const nutrients = Array.isArray(sample.nutrients) ? sample.nutrients.slice() : [];
			const label = textOf(sample.label, 200);
			const date = textOf(sample.date, 40);
			const depth = depthOfSample(sample, label, nutrients);
			const printedPage = Number(textOf(sample.page, 8));
			let page = Number.isFinite(printedPage) && printedPage > 0 ? printedPage : chunkIndex + 1;
			const numbered = /^\d+$/.test(label.trim()) || /^sample\s*\d+/i.test(label.trim());
			const site = /\bsite\s*\d+/i.test(label);
			if ((numbered || site) && !(printedPage > 0)) {
				const seen = samples.filter((row) => row.label.trim() === label.trim()).length;
				if (seen > 0) page = chunkIndex + 1 + seen;
			}
			const fold = (value) => value.trim().toLowerCase();
			const pageScoped = numbered || site || printedPage > 0;
			if (pageScoped) {
				let guard = 0;
				while (guard < 80 && samples.some((row) => sampleKey(page, fold(label), fold(depth)) === sampleKey(row.page, fold(row.label), fold(row.depth)))) {
					page += 1;
					guard += 1;
				}
			}
			const keyPage = pageScoped ? page : 0;
			if (label) {
				const existing = samples.find((row) => sampleKey(keyPage, fold(label), fold(depth)) === sampleKey(pageScoped ? row.page : keyPage, fold(row.label), fold(row.depth)));
				if (existing && !pageScoped) {
					existing.nutrients.push(...nutrients);
					if (!existing.depth && depth) existing.depth = depth;
					if (!existing.date && date) existing.date = date;
				} else samples.push({
					label,
					depth,
					page,
					nutrients,
					...date ? { date } : {}
				});
				continue;
			}
			samples.push({
				label,
				depth,
				page,
				nutrients,
				...date ? { date } : {}
			});
		}
	}
	return normalizeLabRead({
		samples,
		...labName ? { labName } : {},
		...reportDate ? { reportDate } : {},
		...stage ? { stage } : {}
	}, kind);
}
/** A text-model read with almost no nutrients is treated as NOT FOUND and sent to vision. */
function readIsSparse(read) {
	return read.samples.reduce((count, sample) => count + sample.fields.length, 0) < 3;
}
var MAIN_NUTRIENTS = /* @__PURE__ */ new Set([
	"P",
	"K",
	"Ca",
	"Mg",
	"Na",
	"S",
	"Zn",
	"Mn",
	"Fe",
	"Cu",
	"B",
	"Cl",
	"N",
	"Nitrate-N",
	"Olsen P",
	"Bray P",
	"Mehlich P"
]);
/** True only when a local read is safe to show as confident. Otherwise the AI reader must run. */
function localReadPassesGate(read) {
	if (!read || readIsSparse(read)) return false;
	if (read.samples.length === 0 || read.samples.length > 40) return false;
	let total = 0;
	for (const sample of read.samples) {
		total += sample.fields.length;
		const ph = sample.fields.find((f) => f.field === "pH");
		if (ph) {
			const val = parseFloat(ph.value);
			if (!Number.isFinite(val) || val < 3 || val > 10 || /^\d{1,2}$/.test(ph.value.trim())) return false;
		}
		for (const field of sample.fields) if (MAIN_NUTRIENTS.has(field.field) && /%|meq|mmolc/i.test(field.unit)) return false;
	}
	if (total / read.samples.length < 3) return false;
	return true;
}
var READ_CACHE = /* @__PURE__ */ new Map();
async function hashLabPdf(data) {
	const digest = await crypto.subtle.digest("SHA-256", data.slice(0));
	return [...new Uint8Array(digest)].map((byte) => byte.toString(16).padStart(2, "0")).join("");
}
function cacheStorage() {
	try {
		return globalThis.localStorage ?? null;
	} catch {
		return null;
	}
}
function cacheKey(hash, kind) {
	return `${READER_VERSION$1}:${kind}:${hash}`;
}
/** A repeated upload of the same PDF. Only a model result is reused. A previous local read is recomputed. */
function cachedLabRead(hash, kind) {
	if (!/^[a-f0-9]{64}$/i.test(hash)) return null;
	const key = cacheKey(hash, kind);
	const memory = READ_CACHE.get(key);
	if (memory) {
		if (memory.source !== "model") return null;
		return memory;
	}
	const raw = cacheStorage()?.getItem(`fv-lab:${key}`);
	if (!raw) return null;
	try {
		const parsed = JSON.parse(raw);
		if (parsed.source !== "model") return null;
		const read = normalizeLabRead(parsed, kind);
		if (readIsSparse(read)) return null;
		const tagged = Object.assign(read, { source: parsed.source });
		READ_CACHE.set(key, tagged);
		return tagged;
	} catch {
		return null;
	}
}
function rememberLabRead(hash, kind, read, source = "model") {
	if (!/^[a-f0-9]{64}$/i.test(hash) || readIsSparse(read)) return;
	const key = cacheKey(hash, kind);
	const tagged = {
		...read,
		source
	};
	READ_CACHE.set(key, tagged);
	const payload = JSON.stringify({
		source,
		...read.labName ? { labName: read.labName } : {},
		...read.reportDate ? { reportDate: read.reportDate } : {},
		...read.stage ? { stage: read.stage } : {},
		samples: read.samples.map((sample) => ({
			label: sample.label,
			...sample.date ? { date: sample.date } : {},
			nutrients: sample.fields.map((row) => ({
				field: row.field,
				value: row.value,
				unit: row.unit,
				method: row.method
			}))
		}))
	});
	try {
		cacheStorage()?.setItem(`fv-lab:${key}`, payload);
	} catch {}
}
/** True when the extracted text looks like a soil report and not a petiole or blade report. */
function looksLikeSoilReport(text) {
	const lower = text.toLowerCase();
	const hasTissueWord = /\bpetioles?\b/.test(lower) || /\b(blades?|leafs?|ear[\s-]?leafs?|leaf[\s-]?blades?)\b/.test(lower);
	const soilHits = [
		/\bcec\b/,
		/organic matter/,
		/buffer ph/,
		/base sat/,
		/meq\/100g/,
		/mmho\/cm/,
		/soluble salts/,
		/\bolsen\b/,
		/\bbray\b/,
		/\bmehlich\b/,
		/soil analysis/,
		/soil report/,
		/soil health/,
		/soil test/
	].filter((re) => re.test(lower)).length;
	if (soilHits >= 2) return true;
	if (hasTissueWord) return false;
	return /\bsoil report\b/.test(lower) || soilHits >= 1;
}
var PETIOLE_IN_SOIL_WARNING = "This looks like a petiole report. Add it under Petiole.";
var RANGE_RE = /(\d+(?:\.\d+)?)\s*[–-]\s*(\d+(?:\.\d+)?)/g;
var NAME_RE = /\b(nitrogen|phosphorus|potassium|calcium|magnesium|sulfur|sulphur|zinc|boron|manganese|iron|copper)\b|\(([npk]|ca|mg|s|zn|b|mn|fe|cu)\)/gi;
function keyOf(raw) {
	return {
		nitrogen: "N",
		n: "N",
		phosphorus: "P",
		p: "P",
		potassium: "K",
		k: "K",
		calcium: "Ca",
		ca: "Ca",
		magnesium: "Mg",
		mg: "Mg",
		sulfur: "S",
		sulphur: "S",
		s: "S",
		zinc: "Zn",
		zn: "Zn",
		boron: "B",
		b: "B",
		manganese: "Mn",
		mn: "Mn",
		iron: "Fe",
		fe: "Fe",
		copper: "Cu",
		cu: "Cu"
	}[raw.toLowerCase().replace(/[()]/g, "")] ?? null;
}
var SYMBOL_RE = /(?:^|[\s|(])([NPK]|Ca|Mg|S|Zn|B|Mn|Fe|Cu)(?=[\s)|,]|$)/gi;
function rangesOn(line) {
	return [...line.matchAll(new RegExp(RANGE_RE.source, "g"))];
}
function namesOn(line) {
	const hits = [];
	for (const match of line.matchAll(new RegExp(NAME_RE.source, "gi"))) {
		const key = keyOf(match[1] || match[2] || match[0] || "");
		if (!key) continue;
		hits.push({
			key,
			index: match.index ?? 0
		});
	}
	for (const match of line.matchAll(new RegExp(SYMBOL_RE.source, "gi"))) {
		const raw = match[1] || "";
		const key = keyOf(raw);
		if (!key) continue;
		const index = (match.index ?? 0) + Math.max(0, match[0].lastIndexOf(raw));
		if (hits.some((hit) => hit.key === key && Math.abs(hit.index - index) <= 4)) continue;
		hits.push({
			key,
			index
		});
	}
	hits.sort((a, b) => a.index - b.index);
	return hits;
}
function loneNumber(line) {
	return line.match(/^\s*(\d+(?:\.\d+)?)\s*$/)?.[1] ?? null;
}
/** Drop trailing zeros so 5.00–6.00 and 2.25–4.00 read as 5–6 and 2.25–4. Dash ranges stay as printed. */
function trimPrintedNum(raw) {
	if (!raw.includes(".")) return raw;
	return raw.replace(/0+$/, "").replace(/\.$/, "");
}
function isBlankOrRule(line) {
	const trimmed = line.trim();
	return !trimmed || /^\|?\s*-{2,}/.test(trimmed);
}
/** A markdown continuation row (no nutrient name) is not the next sample line. */
function isSkippable(line) {
	if (isBlankOrRule(line)) return true;
	return line.trim().startsWith("|") && namesOn(line).length === 0 && !loneNumber(line);
}
function nearestLone(lines, start, step, limit = 6) {
	for (let n = 1; n <= limit; n++) {
		const line = lines[start + step * n] ?? "";
		if (isSkippable(line)) continue;
		const lone = loneNumber(line);
		if (lone) return lone;
		return null;
	}
	return null;
}
function printedRangeText(value) {
	const raw = textOf(value, 80);
	const match = raw.match(/(\d+(?:\.\d+)?)\s*[–-]\s*(\d+(?:\.\d+)?)/);
	if (match) return `${match[1]}–${match[2]}`;
	const level = raw.trim();
	if (/^(?:below\s+|above\s+)?(?:optimum|adequate|sufficient|normal|desired|high|excessive|low|deficient|questionable|borderline|marginal)\b/i.test(level)) return level;
	return "";
}
/** A printed range stays with the nutrient named just before it, never the next name on the line. */
function printedRangeMap(text) {
	const out = {};
	const lines = text.split(/\n/);
	const claim = (key, lo, hi) => {
		if (!key || out[key]) return;
		out[key] = `${lo}–${hi}`;
	};
	const isCommentRange = (line) => {
		const l = line.toLowerCase();
		if (/\brange\b|\bsufficiency\b|\bnormal\b|\boptimum\b|\bdesired\b|\btarget\b/.test(l)) return false;
		return /\blbs?\b|\bgypsum\b|\brecommend\b|\bapply\b|\bapplication\b|\bton\b|\bacre\b|\bcomment\b/.test(l);
	};
	for (let i = 0; i < lines.length; i++) {
		const line = lines[i] ?? "";
		if (isCommentRange(line)) continue;
		const names = namesOn(line);
		const ranges = rangesOn(line);
		if (names.length && ranges.length) {
			for (const range of ranges) {
				const start = range.index ?? 0;
				const before = names.filter((name) => name.index < start);
				const name = before[before.length - 1];
				if (!name) continue;
				if (start - name.index > 48) continue;
				claim(name.key, range[1] ?? "", range[2] ?? "");
			}
			continue;
		}
		if (!ranges.length || names.length) continue;
		let prior = null;
		for (let j = i - 1; j >= 0 && i - j <= 3; j--) {
			const prevNames = namesOn(lines[j] ?? "");
			if (prevNames.length && !rangesOn(lines[j] ?? "").length) {
				prior = prevNames;
				break;
			}
		}
		if (!prior) continue;
		const keys = [];
		for (const hit of prior) if (!keys.includes(hit.key)) keys.push(hit.key);
		if (keys.length === ranges.length || keys.length === 1 && ranges.length === 1) {
			const width = Math.min(keys.length, ranges.length);
			for (let n = 0; n < width; n++) claim(keys[n] ?? "", ranges[n]?.[1] ?? "", ranges[n]?.[2] ?? "");
		}
	}
	for (let i = 0; i < lines.length; i++) {
		const line = lines[i] ?? "";
		if (isCommentRange(line)) continue;
		const names = namesOn(line);
		const keys = [];
		for (const hit of names) if (!keys.includes(hit.key)) keys.push(hit.key);
		if (keys.length !== 1) continue;
		const key = keys[0] ?? "";
		if (!key || out[key]) continue;
		const rowNums = line.match(/\d+(?:\.\d+)?/g) ?? [];
		const lo = (rowNums.length === 1 ? rowNums[0] : null) ?? nearestLone(lines, i, -1);
		const hi = nearestLone(lines, i, 1);
		if (!lo || !hi) continue;
		claim(key, trimPrintedNum(lo), trimPrintedNum(hi));
	}
	return out;
}
function printedLabName(text) {
	if (/\bFGL\b|fruit\s+growers/i.test(text)) return "FGL";
	if (text.match(/provost\s*&\s*pritchard/i)) return "Provost & Pritchard";
	if (text.match(/ward\s+laborator(?:y|ies)/i)) return "Ward Laboratories";
	const labLine = text.split(/\n/).map((line) => line.trim()).filter(Boolean).find((line) => /laborator/i.test(line) && !/^date\b/i.test(line) && !/^lab(?:oratory)?\s+(?:report|number|results?)\b/i.test(line));
	if (labLine) {
		const from = labLine.match(/report from\s*[:\-]?\s*(.+)$/i);
		if (from?.[1]) return from[1].trim();
		return labLine.replace(/\s+(?:DATE|REPORT)\b.*$/i, "").trim();
	}
	const named = text.match(/(?:lab|laboratory|report from)\s*[:\-]\s*([A-Z][A-Za-z &]+)/i);
	if (named?.[1] && !/^(?:report|number|results?)$/i.test(named[1].trim())) return named[1].trim();
	if (!/laborator/i.test(text)) {
		const domain = text.match(/(?:www\.)?([a-z0-9-]+)\.(?:com|net|org)/i);
		if (domain) {
			const name = domain[1];
			return name[0].toUpperCase() + name.slice(1);
		}
	}
	return "";
}
function printedReportDate(text) {
	const date = String.raw`(\d{1,2}[\/\-]\d{1,2}[\/\-]\d{2,4})`;
	const after = (label) => {
		const re = new RegExp(label.source, "ig");
		let hit;
		while (hit = re.exec(text)) {
			const found = text.slice(hit.index + hit[0].length, hit.index + hit[0].length + 80).match(new RegExp(String.raw`^\s*[:\-]?\s*(?:[^\d]{0,60}?)${date}`, "i"));
			if (found?.[1]) return found[1];
		}
		return "";
	};
	const sampled = after(/sampled\s+date|date\s+sampled|sample\s+date/);
	if (sampled) return sampled;
	const tight = text.match(/(?:date of report|report date|reported)\s*[:\-]?\s*(\d{1,2}[\/\-]\d{1,2}[\/\-]\d{2,4})/i);
	if (tight?.[1]) return tight[1];
	return after(/date(?:[\s|]){0,24}of(?:[\s|]){0,12}report|report(?:[\s|]){0,12}date|date(?:[\s|]){0,24}reported|reported(?:[\s|]){0,12}date/);
}
function attachPrintedRanges(read, text) {
	const found = printedRangeMap(text);
	if (!Object.keys(found).length) return read;
	return {
		...read,
		samples: read.samples.map((sample) => ({
			...sample,
			fields: sample.fields.map((field) => {
				if (field.rangeText?.trim()) return field;
				const rangeText = found[field.nutrient];
				return rangeText ? {
					...field,
					rangeText
				} : field;
			})
		}))
	};
}
/** Same positive matches as detectTissueType. Null when the report names neither tissue. */
function detectTissue(text) {
	const lower = text.toLowerCase();
	if (/\bpetioles?\b/.test(lower)) return "petiole";
	if (/\b(blades?|leafs?|ear[\s-]?leafs?|leaf[\s-]?blades?)\b/.test(lower)) return "blade";
	return null;
}
/** Veraison wins over bloom. Empty when the stage text names neither. */
function timingFromStage(stage) {
	const text = (stage ?? "").toLowerCase();
	if (text.includes("veraison")) return "veraison";
	if (text.includes("bloom")) return "bloom";
	return "";
}
function makeAudit(tableName, recordId, action, actor, before, after) {
	return {
		id: crypto.randomUUID(),
		tableName,
		recordId,
		action,
		actor,
		at: (/* @__PURE__ */ new Date()).toISOString(),
		before,
		after
	};
}
var RECORD_KEYS = [
	"note",
	"title",
	"name",
	"date",
	"season",
	"resolvedAt",
	"product",
	"kind",
	"pestOther"
];
function stamp(kind, raw) {
	if (!raw || typeof raw !== "object") return null;
	const row = raw;
	const id = typeof row.id === "string" ? row.id : "";
	if (!id) return null;
	const updatedAt = typeof row.updatedAt === "string" && row.updatedAt ? row.updatedAt : typeof row.date === "string" ? row.date : "";
	const author = typeof row.author === "string" ? row.author : typeof row.savedBy === "string" ? row.savedBy : "";
	const value = { id };
	if (updatedAt) value.updatedAt = updatedAt;
	for (const key of RECORD_KEYS) {
		const item = row[key];
		if (typeof item === "string" || typeof item === "number" || item == null) value[key] = item;
	}
	return {
		kind,
		id,
		updatedAt,
		author,
		value
	};
}
/** Sends, flag walks, and issues only. Vine grids stay on the device so the post cannot 502. */
function bookRecords(payload) {
	if (!payload || typeof payload !== "object") return [];
	const book = payload;
	const out = [];
	const push = (record) => {
		if (record && out.length < 200) out.push(record);
	};
	if (Array.isArray(book.records)) for (const row of book.records) {
		if (!row || typeof row !== "object") continue;
		const kind = typeof row.kind === "string" ? row.kind : "record";
		const value = row.value;
		push(stamp(kind, value && typeof value === "object" ? value : row));
	}
	const fields = Array.isArray(book.fields) ? book.fields : [];
	for (const field of fields) {
		if (!field || typeof field !== "object") continue;
		const doc = field;
		for (const row of Array.isArray(doc.fertilizers) ? doc.fertilizers : []) push(stamp("send", row));
		for (const row of Array.isArray(doc.scouts) ? doc.scouts : []) push(stamp("scout", row));
		for (const row of Array.isArray(doc.projects) ? doc.projects : []) push(stamp("issue", row));
	}
	return out;
}
/** A book ack small enough for the queue and for /api/sync. The vine grid stays on the phone. */
function slimBookPayload(payload) {
	if (!payload || typeof payload !== "object") return {
		activeId: "",
		fields: [],
		opIds: [],
		records: []
	};
	const book = payload;
	const fields = Array.isArray(book.fields) ? book.fields : [];
	const ops = Array.isArray(book.ops) ? book.ops : [];
	return {
		activeId: typeof book.activeId === "string" ? book.activeId : "",
		fields: fields.slice(0, 80).flatMap((field) => {
			if (!field || typeof field !== "object") return [];
			const row = field;
			return [{
				id: typeof row.id === "string" ? row.id : "",
				name: typeof row.name === "string" ? row.name.slice(0, 60) : "",
				version: typeof row.version === "number" ? row.version : 0
			}];
		}),
		opIds: ops.slice(0, 200).flatMap((op) => {
			if (!op || typeof op !== "object" || typeof op.id !== "string") return [];
			return [op.id];
		}),
		records: bookRecords(payload).map((record) => ({
			kind: record.kind,
			id: record.id,
			updatedAt: record.updatedAt,
			value: record.value
		}))
	};
}
/** What /api/sync receives. Book posts are the slim ack so a full snapshot cannot 502 the host. */
function bodyForPost(op) {
	if (op.collection !== "book" && op.collection !== "backup.restore") return op;
	return {
		...op,
		payload: slimBookPayload(op.payload)
	};
}
//#endregion
//#region node_modules/.nitro/vite/services/ssr/assets/router-_JNSZxbE.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var FALLBACK_MESSAGE = "An unexpected error occurred. Try reloading the page.";
function errorMessage(error) {
	if (error instanceof Error && error.message) return error.message;
	if (typeof error === "string" && error) return error;
	return FALLBACK_MESSAGE;
}
function AppErrorComponent({ error }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("main", {
		className: "flex min-h-screen flex-col items-center justify-center gap-3 px-6 text-center bg-zinc-50 text-zinc-900 dark:bg-zinc-950 dark:text-zinc-50",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "text-red-500",
				"aria-hidden": "true",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TriangleAlert, {
					className: "size-10",
					strokeWidth: 2
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
				className: "text-lg font-semibold",
				children: "Something went wrong"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "max-w-md text-sm break-words text-zinc-500 dark:text-zinc-400",
				children: errorMessage(error)
			})
		]
	});
}
/**
* Path-based preview hosts serve the dev server under `/{port_id}/` and strip
* that prefix before forwarding, so SSR sees `/` while the browser URL keeps the
* prefix. TanStack Start resets `basepath` on hydration, so a `rewrite` keeps
* client routing and generated links aligned with the public URL.
*/
var PATH_BASED_PREVIEW_HOSTS = /* @__PURE__ */ new Set([
	"preview.grok.genai.mil",
	"preview.grok.mil",
	"preview.grokgsac.com"
]);
var PORT_ID_PREFIX = /^\/hds-[a-z0-9]+-\d+-[a-z0-9]+(?=\/|$)/i;
function previewPathPrefix(hostname, pathname) {
	if (!PATH_BASED_PREVIEW_HOSTS.has(hostname.toLowerCase())) return void 0;
	return PORT_ID_PREFIX.exec(pathname)?.[0];
}
function prefixRewrite(prefix) {
	return {
		input: ({ url }) => {
			if (url.pathname === prefix) url.pathname = "/";
			else if (url.pathname.startsWith(`${prefix}/`)) url.pathname = url.pathname.slice(prefix.length);
			return url;
		},
		output: ({ url }) => {
			url.pathname = `${prefix}${url.pathname}`;
			return url;
		}
	};
}
function previewPathRewrite() {
	if (typeof window === "undefined") return void 0;
	const prefix = previewPathPrefix(window.location.hostname, window.location.pathname);
	return prefix ? prefixRewrite(prefix) : void 0;
}
/**
* App-wide client provider mounted once near the root (in `src/routes/__root.tsx`):
*
*   <AuthProvider><Outlet /></AuthProvider>
*
* Better Auth's React client (`@/lib/auth/client`) needs NO context provider —
* its `useSession()` works standalone — so this is a passthrough today. It's
* kept as the single, stable mount point for any future client-side providers
* (e.g. a toast or theme provider) without churning the root shell.
*/
function AuthProvider({ children }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_jsx_runtime.Fragment, { children });
}
var CONNECTOR_TOKEN_READY_EVENT = "grok:connector-token-ready";
function isGrokEmbedderOrigin(origin) {
	try {
		const url = new URL(origin);
		if (url.protocol !== "https:" && url.protocol !== "http:") return false;
		const host = url.hostname.toLowerCase();
		if (host === "grok.com" || host.endsWith(".grok.com")) return true;
		if (host === "localhost" || host === "127.0.0.1" || host === "[::1]") return true;
		return false;
	} catch {
		return false;
	}
}
function isSandboxPreviewGuestHost(hostname) {
	const host = hostname.toLowerCase();
	return host === "grok-sandbox.com" || host.endsWith(".grok-sandbox.com");
}
function isRemintPreviewPair(guestHost, parentHost) {
	const guest = guestHost.toLowerCase();
	const parent = parentHost.toLowerCase();
	const i = guest.indexOf(".preview.");
	if (i <= 0) return false;
	const label = guest.slice(0, i);
	const rest = guest.slice(i + 9);
	if (label.includes(".") || !rest.includes(".")) return false;
	return parent === rest || parent === `grok.${rest}`;
}
function resolveParentEmbedderOrigin(parentIsSelf, referrer, ancestorOrigin, guestHostname = "") {
	if (parentIsSelf) return null;
	for (const candidate of [referrer, ancestorOrigin ?? ""].filter(Boolean)) try {
		const url = new URL(candidate.includes("://") ? candidate : `https://${candidate}`);
		if (url.protocol !== "https:" && url.protocol !== "http:") continue;
		if (isGrokEmbedderOrigin(url.origin)) return url.origin;
		if (isSandboxPreviewGuestHost(guestHostname) || isRemintPreviewPair(guestHostname, url.hostname)) return url.origin;
	} catch {}
	return null;
}
/**
* Guest side of the grok-web ↔ sandbox preview postMessage bridge.
*
* Activates only when this page is framed by an allowlisted Grok embedder.
* Top-level runs (download/export, local `npm run dev`, deployed sites) noop.
*/
var PREVIEW_BRIDGE_CHANNEL = "grok-preview-bridge";
var EnvelopeSchema = object({
	channel: literal(PREVIEW_BRIDGE_CHANNEL),
	version: number().int().positive(),
	type: string().min(1)
});
var HelloSchema = EnvelopeSchema.extend({ type: literal("hello") });
var NavigateSchema = EnvelopeSchema.extend({
	type: literal("navigate"),
	path: string().min(1)
});
var HistorySchema = EnvelopeSchema.extend({
	type: literal("history"),
	delta: union([literal(-1), literal(1)])
});
var ConnectorTokenReadySchema = EnvelopeSchema.extend({ type: literal("connector-token-ready") });
function isSafeBridgePath(path) {
	if (!path.startsWith("/") || path.startsWith("//") || path.includes("\\")) return false;
	try {
		return new URL(path, "https://preview.invalid").origin === "https://preview.invalid";
	} catch {
		return false;
	}
}
/**
* Origin of the Grok embedder framing this page, or null when the page runs
* top-level (download/export, local `npm run dev`, deployed sites) or under a
* non-Grok parent. Client-only; null during SSR.
*/
function resolveCurrentEmbedderOrigin() {
	if (typeof window === "undefined") return null;
	const ancestorOrigin = typeof location.ancestorOrigins !== "undefined" && location.ancestorOrigins.length > 0 ? location.ancestorOrigins[0] : null;
	return resolveParentEmbedderOrigin(window.parent === window, document.referrer, ancestorOrigin, window.location.hostname);
}
/**
* Install host↔guest messaging. Returns a dispose function.
* Noops (returns a no-op dispose) when not embedded under a Grok parent.
*/
function installPreviewHostBridge(options = {}) {
	const parentOrigin = resolveCurrentEmbedderOrigin();
	if (parentOrigin === null) return () => {};
	const ROOT_STATE_KEY = "__grokPreviewBridgeRoot";
	const originalPushState = window.history.pushState.bind(window.history);
	const originalReplaceState = window.history.replaceState.bind(window.history);
	const isAtHistoryRoot = () => {
		const state = window.history.state;
		return Boolean(state && typeof state === "object" && state[ROOT_STATE_KEY] === true);
	};
	try {
		const current = window.history.state;
		if (!(current !== null && typeof current === "object" && Object.prototype.hasOwnProperty.call(current, ROOT_STATE_KEY))) {
			const isRoot = window.history.length <= 1;
			originalReplaceState(current && typeof current === "object" ? {
				...current,
				[ROOT_STATE_KEY]: isRoot
			} : { [ROOT_STATE_KEY]: isRoot }, "", window.location.href);
		}
	} catch {}
	const post = (message) => {
		window.parent.postMessage(message, parentOrigin);
	};
	const reportLocation = () => {
		post({
			channel: PREVIEW_BRIDGE_CHANNEL,
			version: 1,
			type: "location",
			path: window.location.pathname || "/",
			search: window.location.search,
			hash: window.location.hash
		});
	};
	const reportRoutes = () => {
		const paths = options.getRoutePaths?.() ?? [];
		post({
			channel: PREVIEW_BRIDGE_CHANNEL,
			version: 1,
			type: "routes",
			paths
		});
	};
	const defaultNavigate = (path) => {
		if (!isSafeBridgePath(path)) return;
		try {
			const url = new URL(path, window.location.origin);
			if (url.origin !== window.location.origin) return;
			const next = `${url.pathname}${url.search}${url.hash}`;
			window.history.pushState(window.history.state, "", next);
			window.dispatchEvent(new PopStateEvent("popstate", { state: window.history.state }));
		} catch {}
	};
	const navigate = (path) => {
		if (!isSafeBridgePath(path)) return;
		if (options.navigate) {
			options.navigate(path);
			return;
		}
		defaultNavigate(path);
	};
	const announce = () => {
		reportLocation();
		reportRoutes();
		post({
			channel: PREVIEW_BRIDGE_CHANNEL,
			version: 1,
			type: "ready"
		});
	};
	const onHello = (data) => {
		if (!HelloSchema.safeParse(data).success) return;
		announce();
	};
	const onNavigate = (data) => {
		const parsed = NavigateSchema.safeParse(data);
		if (!parsed.success) return;
		navigate(parsed.data.path);
		queueMicrotask(reportLocation);
	};
	const onHistory = (data) => {
		const parsed = HistorySchema.safeParse(data);
		if (!parsed.success) return;
		if (parsed.data.delta === -1 && isAtHistoryRoot()) return;
		window.history.go(parsed.data.delta);
	};
	const onConnectorTokenReady = (data) => {
		if (!ConnectorTokenReadySchema.safeParse(data).success) return;
		window.dispatchEvent(new Event(CONNECTOR_TOKEN_READY_EVENT));
	};
	const hostMessageHandlers = /* @__PURE__ */ new Map([
		["hello", onHello],
		["navigate", onNavigate],
		["history", onHistory],
		["connector-token-ready", onConnectorTokenReady]
	]);
	const onMessage = (event) => {
		if (event.source !== window.parent) return;
		if (event.origin !== parentOrigin) return;
		const envelope = EnvelopeSchema.safeParse(event.data);
		if (!envelope.success || envelope.data.version !== 1) return;
		hostMessageHandlers.get(envelope.data.type)?.(event.data);
	};
	const onPopState = () => {
		reportLocation();
	};
	const onHashChange = () => {
		reportLocation();
	};
	window.history.pushState = (data, unused, url) => {
		const next = data && typeof data === "object" ? {
			...data,
			[ROOT_STATE_KEY]: false
		} : data;
		originalPushState(next, unused, url);
		reportLocation();
	};
	window.history.replaceState = (data, unused, url) => {
		const next = isAtHistoryRoot() ? {
			...data && typeof data === "object" ? data : {},
			[ROOT_STATE_KEY]: true
		} : data;
		originalReplaceState(next, unused, url);
		reportLocation();
	};
	window.addEventListener("message", onMessage);
	window.addEventListener("popstate", onPopState);
	window.addEventListener("hashchange", onHashChange);
	announce();
	return () => {
		window.removeEventListener("message", onMessage);
		window.removeEventListener("popstate", onPopState);
		window.removeEventListener("hashchange", onHashChange);
		window.history.pushState = originalPushState;
		window.history.replaceState = originalReplaceState;
	};
}
/** Collect static path patterns from a TanStack route tree (best-effort). */
function collectRoutePathsFromTree(routeTree) {
	const paths = /* @__PURE__ */ new Set();
	const walk = (node) => {
		if (!node || typeof node !== "object") return;
		const record = node;
		const full = typeof record.fullPath === "string" ? record.fullPath : typeof record.path === "string" ? record.path : null;
		if (full !== null && full !== "") paths.add(full.startsWith("/") ? full : `/${full}`);
		else if (full === "") paths.add("/");
		const children = record.children;
		if (Array.isArray(children)) for (const child of children) walk(child);
		else if (children && typeof children === "object") for (const child of Object.values(children)) walk(child);
	};
	walk(routeTree);
	return [...paths];
}
/**
* Mount once in `__root.tsx` so the Grok preview chrome can drive navigation
* (and later receive registered routes). Noops when the app is not embedded.
*/
function PreviewHostBridge() {
	const router = useRouter();
	(0, import_react.useEffect)(() => {
		return installPreviewHostBridge({
			navigate: (path) => {
				router.history.push(path);
			},
			getRoutePaths: () => collectRoutePathsFromTree(router.routeTree)
		});
	}, [router]);
	return null;
}
var styles_default$1 = "/assets/styles-CLqrc18r.css";
var styles_default = "/*! tailwindcss v4.3.3 | MIT License | https://tailwindcss.com */\n@layer properties{@supports (((-webkit-hyphens:none)) and (not (margin-trim:inline))) or ((-moz-orient:inline) and (not (color:rgb(from red r g b)))){*,:before,:after,::backdrop{--tw-scale-x:1;--tw-scale-y:1;--tw-scale-z:1;--tw-rotate-x:initial;--tw-rotate-y:initial;--tw-rotate-z:initial;--tw-skew-x:initial;--tw-skew-y:initial;--tw-space-y-reverse:0;--tw-border-style:solid;--tw-font-weight:initial;--tw-ordinal:initial;--tw-slashed-zero:initial;--tw-numeric-figure:initial;--tw-numeric-spacing:initial;--tw-numeric-fraction:initial;--tw-shadow:0 0 #0000;--tw-shadow-color:initial;--tw-shadow-alpha:100%;--tw-inset-shadow:0 0 #0000;--tw-inset-shadow-color:initial;--tw-inset-shadow-alpha:100%;--tw-ring-color:initial;--tw-ring-shadow:0 0 #0000;--tw-inset-ring-color:initial;--tw-inset-ring-shadow:0 0 #0000;--tw-ring-inset:initial;--tw-ring-offset-width:0px;--tw-ring-offset-color:#fff;--tw-ring-offset-shadow:0 0 #0000;--tw-outline-style:solid;--tw-blur:initial;--tw-brightness:initial;--tw-contrast:initial;--tw-grayscale:initial;--tw-hue-rotate:initial;--tw-invert:initial;--tw-opacity:initial;--tw-saturate:initial;--tw-sepia:initial;--tw-drop-shadow:initial;--tw-drop-shadow-color:initial;--tw-drop-shadow-alpha:100%;--tw-drop-shadow-size:initial;--tw-duration:initial;--tw-ease:initial;--tw-content:\"\";--tw-translate-x:0;--tw-translate-y:0;--tw-translate-z:0;--tw-leading:initial;--tw-tracking:initial}}}@layer theme{:root,:host{--font-sans:-apple-system, BlinkMacSystemFont, \"Segoe UI\", Roboto, \"Helvetica Neue\", \"Noto Sans\", Arial, sans-serif, \"Apple Color Emoji\", \"Segoe UI Emoji\", \"Segoe UI Symbol\", \"Noto Color Emoji\";--font-serif:ui-serif, Georgia, Cambria, \"Times New Roman\", Times, serif;--font-mono:ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, \"Liberation Mono\", \"Courier New\", monospace;--color-red-500:oklch(63.7% .237 25.331);--color-zinc-50:oklch(98.5% 0 none);--color-zinc-400:oklch(70.5% .015 286.067);--color-zinc-500:oklch(55.2% .016 285.938);--color-zinc-900:oklch(21% .006 285.885);--color-zinc-950:oklch(14.1% .005 285.823);--color-neutral-100:oklch(97% 0 none);--color-neutral-300:oklch(87% 0 none);--color-neutral-500:oklch(55.6% 0 none);--color-neutral-700:oklch(37.1% 0 none);--color-neutral-900:oklch(20.5% 0 none);--color-black:#000;--color-white:#fff;--spacing:.25rem;--container-sm:24rem;--container-md:28rem;--text-xs:.75rem;--text-sm:.875rem;--text-sm--line-height:calc(1.25 / .875);--text-base:1rem;--text-lg:1.125rem;--text-lg--line-height:calc(1.75 / 1.125);--text-xl:1.25rem;--text-xl--line-height:calc(1.75 / 1.25);--text-2xl:1.5rem;--text-3xl:1.875rem;--font-weight-medium:500;--font-weight-semibold:600;--tracking-tight:-.025em;--tracking-wide:.025em;--tracking-widest:.1em;--leading-tight:1.25;--leading-snug:1.375;--leading-normal:1.5;--radius-xs:.125rem;--radius-sm:.25rem;--radius-md:.375rem;--radius-lg:.5rem;--radius-xl:.75rem;--radius-2xl:1rem;--ease-out:cubic-bezier(0, 0, .2, 1);--ease-in-out:cubic-bezier(.4, 0, .2, 1);--animate-pulse:pulse 2s cubic-bezier(.4, 0, .6, 1) infinite;--default-transition-duration:.15s;--default-transition-timing-function:cubic-bezier(.4, 0, .2, 1);--default-font-family:var(--font-sans);--default-mono-font-family:var(--font-mono)}}@layer base{@supports (not ((-webkit-appearance:-apple-pay-button))) or (contain-intrinsic-size:1px){::placeholder{color:currentColor}@supports (color:color-mix(in lab, red, red)){::placeholder{color:color-mix(in oklab, currentcolor 50%, transparent)}}}*,:after,:before,::backdrop{box-sizing:border-box;border:0 solid;margin:0;padding:0}::file-selector-button{box-sizing:border-box;border:0 solid;margin:0;padding:0}html,:host{-webkit-text-size-adjust:100%;tab-size:4;line-height:1.5;font-family:var(--default-font-family,-apple-system, BlinkMacSystemFont, \"Segoe UI\", Roboto, \"Helvetica Neue\", \"Noto Sans\", Arial, sans-serif, \"Apple Color Emoji\", \"Segoe UI Emoji\", \"Segoe UI Symbol\", \"Noto Color Emoji\");font-feature-settings:var(--default-font-feature-settings,normal);font-variation-settings:var(--default-font-variation-settings,normal);-webkit-tap-highlight-color:transparent}hr{height:0;color:inherit;border-top-width:1px}abbr:where([title]){-webkit-text-decoration:underline dotted;text-decoration:underline dotted}h1,h2,h3,h4,h5,h6{font-size:inherit;font-weight:inherit}a{color:inherit;-webkit-text-decoration:inherit;-webkit-text-decoration:inherit;-webkit-text-decoration:inherit;-webkit-text-decoration:inherit;text-decoration:inherit}b,strong{font-weight:bolder}code,kbd,samp,pre{font-family:var(--default-mono-font-family,ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, \"Liberation Mono\", \"Courier New\", monospace);font-feature-settings:var(--default-mono-font-feature-settings,normal);font-variation-settings:var(--default-mono-font-variation-settings,normal);font-size:1em}small{font-size:80%}sub,sup{vertical-align:baseline;font-size:75%;line-height:0;position:relative}sub{bottom:-.25em}sup{top:-.5em}table{text-indent:0;border-color:inherit;border-collapse:collapse}:-moz-focusring:where(:not(iframe)){outline:auto}progress{vertical-align:baseline}summary{display:list-item}ol,ul,menu{list-style:none}img,svg,video,canvas,audio,iframe,embed,object{vertical-align:middle;display:block}img,video{max-width:100%;height:auto}button,input,select,optgroup,textarea{font:inherit;font-feature-settings:inherit;font-variation-settings:inherit;letter-spacing:inherit;color:inherit;opacity:1;background-color:#0000;border-radius:0}::file-selector-button{font:inherit;font-feature-settings:inherit;font-variation-settings:inherit;letter-spacing:inherit;color:inherit;opacity:1;background-color:#0000;border-radius:0}:where(select:is([multiple],[size])) optgroup{font-weight:bolder}:where(select:is([multiple],[size])) optgroup option{padding-inline-start:20px}::file-selector-button{margin-inline-end:4px}::placeholder{opacity:1}@supports (not ((-webkit-appearance:-apple-pay-button))) or (contain-intrinsic-size:1px){::placeholder{color:currentColor}@supports (color:color-mix(in lab, red, red)){::placeholder{color:color-mix(in oklab, currentcolor 50%, transparent)}}}textarea{resize:vertical}::-webkit-search-decoration{-webkit-appearance:none}::-webkit-date-and-time-value{min-height:1lh;text-align:inherit}::-webkit-datetime-edit{display:inline-flex}::-webkit-datetime-edit-fields-wrapper{padding:0}::-webkit-datetime-edit{padding-block:0}::-webkit-datetime-edit-year-field{padding-block:0}::-webkit-datetime-edit-month-field{padding-block:0}::-webkit-datetime-edit-day-field{padding-block:0}::-webkit-datetime-edit-hour-field{padding-block:0}::-webkit-datetime-edit-minute-field{padding-block:0}::-webkit-datetime-edit-second-field{padding-block:0}::-webkit-datetime-edit-millisecond-field{padding-block:0}::-webkit-datetime-edit-meridiem-field{padding-block:0}::-webkit-calendar-picker-indicator{line-height:1}:-moz-ui-invalid{box-shadow:none}button,input:where([type=button],[type=reset],[type=submit]){appearance:button}::file-selector-button{appearance:button}::-webkit-inner-spin-button{height:auto}::-webkit-outer-spin-button{height:auto}[hidden]:where(:not([hidden=until-found])){display:none!important}}@layer components;@layer utilities{.isolate{isolation:isolate}.row-1{grid-row:1}@media (width>=40rem){.container{max-width:40rem}}@media (width>=48rem){.container{max-width:48rem}}@media (width>=64rem){.container{max-width:64rem}}@media (width>=80rem){.container{max-width:80rem}}@media (width>=96rem){.container{max-width:96rem}}.mx-auto{margin-inline:auto}.mt-0\\.5{margin-top:calc(var(--spacing) * .5)}.mt-2{margin-top:calc(var(--spacing) * 2)}.mt-3{margin-top:calc(var(--spacing) * 3)}.mt-4{margin-top:calc(var(--spacing) * 4)}.mr-2{margin-right:calc(var(--spacing) * 2)}.mb-2{margin-bottom:calc(var(--spacing) * 2)}.mb-3{margin-bottom:calc(var(--spacing) * 3)}.mb-4{margin-bottom:calc(var(--spacing) * 4)}.mb-5{margin-bottom:calc(var(--spacing) * 5)}.-ml-8{margin-left:calc(var(--spacing) * -8)}.\\!hidden{display:none!important}.contents{display:contents}.inline-block{display:inline-block}.inline-grid{display:inline-grid}.h-7{height:calc(var(--spacing) * 7)}.h-10{height:calc(var(--spacing) * 10)}.h-14{height:calc(var(--spacing) * 14)}.min-h-full{min-height:100%}.w-7{width:calc(var(--spacing) * 7)}.w-10{width:calc(var(--spacing) * 10)}.w-16{width:calc(var(--spacing) * 16)}.flex-1{flex:1}.flex-shrink-0{flex-shrink:0}.grow{flex-grow:1}.flex-wrap{flex-wrap:wrap}.items-baseline{align-items:baseline}.justify-between{justify-content:space-between}.gap-1{gap:var(--spacing)}:where(.space-y-2>:not(:last-child)){--tw-space-y-reverse:0;margin-block-start:calc(calc(var(--spacing) * 2) * var(--tw-space-y-reverse));margin-block-end:calc(calc(var(--spacing) * 2) * calc(1 - var(--tw-space-y-reverse)))}.border-2{border-style:var(--tw-border-style);border-width:2px}.border-dashed{--tw-border-style:dashed;border-style:dashed}.bg-\\[\\#161814\\]{background-color:#161814}@supports (color:color-mix(in lab, red, red)){.bg-black\\/10{background-color:color-mix(in oklab, var(--color-black) 10%, transparent)}}.p-3{padding:calc(var(--spacing) * 3)}.p-4{padding:calc(var(--spacing) * 4)}.px-1{padding-inline:var(--spacing)}.px-3{padding-inline:calc(var(--spacing) * 3)}.px-8{padding-inline:calc(var(--spacing) * 8)}.py-1{padding-block:var(--spacing)}.py-3{padding-block:calc(var(--spacing) * 3)}.pt-3{padding-top:calc(var(--spacing) * 3)}.pb-2{padding-bottom:calc(var(--spacing) * 2)}.pb-8{padding-bottom:calc(var(--spacing) * 8)}.text-left{text-align:left}.text-\\[11px\\]{font-size:11px}.text-\\[12px\\]{font-size:12px}.text-\\[14px\\]{font-size:14px}.text-\\[15px\\]{font-size:15px}.text-\\[18px\\]{font-size:18px}.text-\\[20px\\]{font-size:20px}.text-\\[22px\\]{font-size:22px}.leading-snug{--tw-leading:var(--leading-snug);line-height:var(--leading-snug)}.tracking-wide{--tw-tracking:var(--tracking-wide);letter-spacing:var(--tracking-wide)}.tracking-widest{--tw-tracking:var(--tracking-widest);letter-spacing:var(--tracking-widest)}.capitalize{text-transform:capitalize}.uppercase{text-transform:uppercase}.italic{font-style:italic}.opacity-40{opacity:.4}@supports (color:color-mix(in lab, red, red)){.outline-black\\/10{outline-color:color-mix(in oklab, var(--color-black) 10%, transparent)}}@media (hover:hover){.hover\\:bg-neutral-100:hover{background-color:var(--color-neutral-100)}.hover\\:underline:hover{text-decoration-line:underline}}.active\\:scale-\\[0\\.96\\]:active{scale:.96}.active\\:opacity-90:active{opacity:.9}.active\\:not-disabled\\:scale-\\[0\\.96\\]:active:not(:disabled){scale:.96}@media (prefers-color-scheme:dark){.dark\\:border-neutral-700{border-color:var(--color-neutral-700)}.dark\\:bg-white\\/20{background-color:#fff3}@supports (color:color-mix(in lab, red, red)){.dark\\:bg-white\\/20{background-color:color-mix(in oklab, var(--color-white) 20%, transparent)}}.dark\\:bg-zinc-950{background-color:var(--color-zinc-950)}.dark\\:text-zinc-50{color:var(--color-zinc-50)}.dark\\:text-zinc-400{color:var(--color-zinc-400)}.dark\\:outline-white\\/10{outline-color:#ffffff1a}@supports (color:color-mix(in lab, red, red)){.dark\\:outline-white\\/10{outline-color:color-mix(in oklab, var(--color-white) 10%, transparent)}}@media (hover:hover){.dark\\:hover\\:bg-neutral-900:hover{background-color:var(--color-neutral-900)}}}.collapse{visibility:collapse}.invisible{visibility:hidden}.visible{visibility:visible}.sr-only{clip-path:inset(50%);white-space:nowrap;border-width:0;width:1px;height:1px;margin:-1px;padding:0;position:absolute;overflow:hidden}.absolute{position:absolute}.fixed{position:fixed}.relative{position:relative}.static{position:static}.sticky{position:sticky}.inset-0{inset:0}.right-1{right:var(--spacing)}.right-2{right:calc(var(--spacing) * 2)}.right-3{right:calc(var(--spacing) * 3)}.right-4{right:calc(var(--spacing) * 4)}.left-1{left:var(--spacing)}.left-2{left:calc(var(--spacing) * 2)}.left-3{left:calc(var(--spacing) * 3)}.left-4{left:calc(var(--spacing) * 4)}.container{width:100%}@media (width>=40rem){.container{max-width:40rem}}@media (width>=48rem){.container{max-width:48rem}}@media (width>=64rem){.container{max-width:64rem}}@media (width>=80rem){.container{max-width:80rem}}@media (width>=96rem){.container{max-width:96rem}}.ml-px{margin-left:1px}.block{display:block}.flex{display:flex}.grid{display:grid}.hidden{display:none}.inline{display:inline}.inline-flex{display:inline-flex}.table{display:table}.size-5{width:calc(var(--spacing) * 5);height:calc(var(--spacing) * 5)}.size-10{width:calc(var(--spacing) * 10);height:calc(var(--spacing) * 10)}.h-8{height:calc(var(--spacing) * 8)}.min-h-screen{min-height:100vh}.w-8{width:calc(var(--spacing) * 8)}.w-full{width:100%}.max-w-md{max-width:var(--container-md)}.max-w-sm{max-width:var(--container-sm)}.shrink{flex-shrink:1}.border-collapse{border-collapse:collapse}.scale-100{--tw-scale-x:100%;--tw-scale-y:100%;--tw-scale-z:100%;scale:var(--tw-scale-x) var(--tw-scale-y)}.scale-\\[0\\.25\\]{scale:.25}.transform{transform:var(--tw-rotate-x,) var(--tw-rotate-y,) var(--tw-rotate-z,) var(--tw-skew-x,) var(--tw-skew-y,)}.animate-pulse{animation:var(--animate-pulse)}.cursor-pointer{cursor:pointer}.resize{resize:both}.flex-col{flex-direction:column}.place-items-center{place-items:center}.items-center{align-items:center}.justify-center{justify-content:center}.gap-2{gap:calc(var(--spacing) * 2)}.gap-3{gap:calc(var(--spacing) * 3)}:where(.space-y-3>:not(:last-child)){--tw-space-y-reverse:0;margin-block-start:calc(calc(var(--spacing) * 3) * var(--tw-space-y-reverse));margin-block-end:calc(calc(var(--spacing) * 3) * calc(1 - var(--tw-space-y-reverse)))}.truncate{text-overflow:ellipsis;white-space:nowrap;overflow:hidden}.rounded{border-radius:.25rem}.rounded-2xl{border-radius:var(--radius-2xl)}.rounded-full{border-radius:2147480064px}.rounded-lg{border-radius:var(--radius-lg)}.rounded-md{border-radius:var(--radius-md)}.rounded-xl{border-radius:var(--radius-xl)}.border{border-style:var(--tw-border-style);border-width:1px}.border-t{border-top-style:var(--tw-border-style);border-top-width:1px}.border-b{border-bottom-style:var(--tw-border-style);border-bottom-width:1px}.border-neutral-300{border-color:var(--color-neutral-300)}.bg-black{background-color:var(--color-black)}.bg-black\\/10{background-color:#0000001a}@supports (color:color-mix(in lab, red, red)){.bg-black\\/10{background-color:color-mix(in oklab, var(--color-black) 10%, transparent)}}.bg-zinc-50{background-color:var(--color-zinc-50)}.object-cover{object-fit:cover}.p-2{padding:calc(var(--spacing) * 2)}.p-6{padding:calc(var(--spacing) * 6)}.p-8{padding:calc(var(--spacing) * 8)}.p-\\[16px\\]{padding:16px}.px-4{padding-inline:calc(var(--spacing) * 4)}.px-6{padding-inline:calc(var(--spacing) * 6)}.py-2{padding-block:calc(var(--spacing) * 2)}.pr-3\\.5{padding-right:calc(var(--spacing) * 3.5)}.pl-4{padding-left:calc(var(--spacing) * 4)}.text-center{text-align:center}.text-lg{font-size:var(--text-lg);line-height:var(--tw-leading,var(--text-lg--line-height))}.text-sm{font-size:var(--text-sm);line-height:var(--tw-leading,var(--text-sm--line-height))}.text-xl{font-size:var(--text-xl);line-height:var(--tw-leading,var(--text-xl--line-height))}.text-\\[13px\\]{font-size:13px}.font-medium{--tw-font-weight:var(--font-weight-medium);font-weight:var(--font-weight-medium)}.font-semibold{--tw-font-weight:var(--font-weight-semibold);font-weight:var(--font-weight-semibold)}.text-balance{text-wrap:balance}.text-wrap{text-wrap:wrap}.break-words{overflow-wrap:break-word}.text-neutral-500{color:var(--color-neutral-500)}.text-red-500{color:var(--color-red-500)}.text-white{color:var(--color-white)}.text-zinc-500{color:var(--color-zinc-500)}.text-zinc-900{color:var(--color-zinc-900)}.tabular-nums{--tw-numeric-spacing:tabular-nums;font-variant-numeric:var(--tw-ordinal,) var(--tw-slashed-zero,) var(--tw-numeric-figure,) var(--tw-numeric-spacing,) var(--tw-numeric-fraction,)}.underline-offset-4{text-underline-offset:4px}.antialiased{-webkit-font-smoothing:antialiased;-moz-osx-font-smoothing:grayscale}.opacity-0{opacity:0}.opacity-70{opacity:.7}.opacity-100{opacity:1}.shadow{--tw-shadow:0 1px 3px 0 var(--tw-shadow-color,#0000001a), 0 1px 2px -1px var(--tw-shadow-color,#0000001a);box-shadow:var(--tw-inset-shadow), var(--tw-inset-ring-shadow), var(--tw-ring-offset-shadow), var(--tw-ring-shadow), var(--tw-shadow)}.ring{--tw-ring-shadow:var(--tw-ring-inset,) 0 0 0 calc(1px + var(--tw-ring-offset-width)) var(--tw-ring-color,currentcolor);box-shadow:var(--tw-inset-shadow), var(--tw-inset-ring-shadow), var(--tw-ring-offset-shadow), var(--tw-ring-shadow), var(--tw-shadow)}.outline,.outline-1{outline-style:var(--tw-outline-style);outline-width:1px}.-outline-offset-1{outline-offset:calc(1px * -1)}.outline-black\\/10{outline-color:#0000001a}@supports (color:color-mix(in lab, red, red)){.outline-black\\/10{outline-color:color-mix(in oklab, var(--color-black) 10%, transparent)}}.blur{--tw-blur:blur(8px);filter:var(--tw-blur,) var(--tw-brightness,) var(--tw-contrast,) var(--tw-grayscale,) var(--tw-hue-rotate,) var(--tw-invert,) var(--tw-saturate,) var(--tw-sepia,) var(--tw-drop-shadow,)}.blur-\\[4px\\]{--tw-blur:blur(4px);filter:var(--tw-blur,) var(--tw-brightness,) var(--tw-contrast,) var(--tw-grayscale,) var(--tw-hue-rotate,) var(--tw-invert,) var(--tw-saturate,) var(--tw-sepia,) var(--tw-drop-shadow,)}.blur-none{--tw-blur: ;filter:var(--tw-blur,) var(--tw-brightness,) var(--tw-contrast,) var(--tw-grayscale,) var(--tw-hue-rotate,) var(--tw-invert,) var(--tw-saturate,) var(--tw-sepia,) var(--tw-drop-shadow,)}.grayscale{--tw-grayscale:grayscale(100%);filter:var(--tw-blur,) var(--tw-brightness,) var(--tw-contrast,) var(--tw-grayscale,) var(--tw-hue-rotate,) var(--tw-invert,) var(--tw-saturate,) var(--tw-sepia,) var(--tw-drop-shadow,)}.invert{--tw-invert:invert(100%);filter:var(--tw-blur,) var(--tw-brightness,) var(--tw-contrast,) var(--tw-grayscale,) var(--tw-hue-rotate,) var(--tw-invert,) var(--tw-saturate,) var(--tw-sepia,) var(--tw-drop-shadow,)}.sepia{--tw-sepia:sepia(100%);filter:var(--tw-blur,) var(--tw-brightness,) var(--tw-contrast,) var(--tw-grayscale,) var(--tw-hue-rotate,) var(--tw-invert,) var(--tw-saturate,) var(--tw-sepia,) var(--tw-drop-shadow,)}.filter{filter:var(--tw-blur,) var(--tw-brightness,) var(--tw-contrast,) var(--tw-grayscale,) var(--tw-hue-rotate,) var(--tw-invert,) var(--tw-saturate,) var(--tw-sepia,) var(--tw-drop-shadow,)}.transition{transition-property:color,background-color,border-color,outline-color,text-decoration-color,fill,stroke,--tw-gradient-from,--tw-gradient-via,--tw-gradient-to,opacity,box-shadow,transform,translate,scale,rotate,filter,-webkit-backdrop-filter,backdrop-filter,display,content-visibility,overlay,pointer-events;transition-timing-function:var(--tw-ease,var(--default-transition-timing-function));transition-duration:var(--tw-duration,var(--default-transition-duration))}.transition-\\[box-shadow\\]{transition-property:box-shadow;transition-timing-function:var(--tw-ease,var(--default-transition-timing-function));transition-duration:var(--tw-duration,var(--default-transition-duration))}.transition-\\[opacity\\,filter\\,scale\\]{transition-property:opacity,filter,scale;transition-timing-function:var(--tw-ease,var(--default-transition-timing-function));transition-duration:var(--tw-duration,var(--default-transition-duration))}.transition-\\[scale\\,background-color\\]{transition-property:scale,background-color;transition-timing-function:var(--tw-ease,var(--default-transition-timing-function));transition-duration:var(--tw-duration,var(--default-transition-duration))}.transition-\\[scale\\,opacity\\,filter\\]{transition-property:scale,opacity,filter;transition-timing-function:var(--tw-ease,var(--default-transition-timing-function));transition-duration:var(--tw-duration,var(--default-transition-duration))}.transition-transform{transition-property:transform,translate,scale,rotate;transition-timing-function:var(--tw-ease,var(--default-transition-timing-function));transition-duration:var(--tw-duration,var(--default-transition-duration))}.duration-150{--tw-duration:.15s;transition-duration:.15s}.duration-300{--tw-duration:.3s;transition-duration:.3s}.ease-\\[cubic-bezier\\(0\\.2\\,0\\,0\\,1\\)\\]{--tw-ease:cubic-bezier(.2,0,0,1);transition-timing-function:cubic-bezier(.2,0,0,1)}.ease-out{--tw-ease:var(--ease-out);transition-timing-function:var(--ease-out)}.after\\:absolute:after{content:var(--tw-content);position:absolute}.after\\:top-1\\/2:after{content:var(--tw-content);top:50%}.after\\:left-1\\/2:after{content:var(--tw-content);left:50%}.after\\:size-10:after{content:var(--tw-content);width:calc(var(--spacing) * 10);height:calc(var(--spacing) * 10)}.after\\:-translate-1\\/2:after{content:var(--tw-content);--tw-translate-x:calc(calc(1 / 2 * 100%) * -1);--tw-translate-y:calc(calc(1 / 2 * 100%) * -1);translate:var(--tw-translate-x) var(--tw-translate-y)}@media (hover:hover){.hover\\:bg-neutral-100:hover{background-color:var(--color-neutral-100)}.hover\\:underline:hover{text-decoration-line:underline}}.active\\:scale-\\[0\\.96\\]:active,.active\\:not-disabled\\:scale-\\[0\\.96\\]:active:not(:disabled){scale:.96}.disabled\\:cursor-wait:disabled{cursor:wait}.disabled\\:no-underline:disabled{text-decoration-line:none}@media (prefers-color-scheme:dark){.dark\\:border-neutral-700{border-color:var(--color-neutral-700)}.dark\\:bg-white\\/20{background-color:#fff3}@supports (color:color-mix(in lab, red, red)){.dark\\:bg-white\\/20{background-color:color-mix(in oklab, var(--color-white) 20%, transparent)}}.dark\\:bg-zinc-950{background-color:var(--color-zinc-950)}.dark\\:text-zinc-50{color:var(--color-zinc-50)}.dark\\:text-zinc-400{color:var(--color-zinc-400)}.dark\\:outline-white\\/10{outline-color:#ffffff1a}@supports (color:color-mix(in lab, red, red)){.dark\\:outline-white\\/10{outline-color:color-mix(in oklab, var(--color-white) 10%, transparent)}}@media (hover:hover){.dark\\:hover\\:bg-neutral-900:hover{background-color:var(--color-neutral-900)}}}}:root{--lightningcss-light: ;--lightningcss-dark:initial;--lightningcss-light: ;--lightningcss-dark:initial;color-scheme:dark;--bg:#0b100c;--surface-1:#121a14;--surface-2:#1a241c;--border:#2a3a2e;--border-strong:#3a4f3f;--gold:#e0b84c;--gold-dim:#a8872f;--on-gold:#0b100c;--text:#f2efe6;--text-2:#a9b5aa;--text-3:#808d82;--live:#5fa85a;--dead:#d4534a;--dead-text:#e36a61;--young:#5b8fd4;--stunted:#e0b15a;--empty:#8a948b;--not-counted:#000;--not-counted-outline:#fff;--info:#3bb2cd;--magenta:#dd59ce;--cat-1:#3bb2cd;--cat-2:#dd59ce;--cat-3:#e0b84c;--cat-4:#9a7be0;--cat-5:#e0873a;--cat-6:#5aa2f0;--cat-7:#a5d05a;--cat-8:#f07a7a;--scrim:#0000008c;--sp-1:4px;--sp-2:8px;--sp-3:12px;--sp-4:16px;--sp-5:20px;--sp-6:24px;--sp-8:32px;--sp-12:48px;--screen-pad:16px;--tap:48px;--tap-lg:56px;--tap-gap:8px;--r-control:10px;--r-card:14px;--r-sheet:22px;--r-full:999px;--t-tap:.16s;--t-sheet:.26s;--ease:ease-out;--font-ui:\"Outfit\", system-ui, sans-serif;--font-serif:\"Source Serif 4\", Georgia, serif;--tabbar-h:64px;--topbar-h:56px;--toolbar-h:72px;--ctxbar-h:96px;--fab:56px;--map-bars-h:0px;--safe-top:env(safe-area-inset-top,0px);--safe-bottom:env(safe-area-inset-bottom,0px);--color-bg:var(--bg);--color-surface:var(--surface-1);--color-surface-2:var(--surface-2);--color-fg:var(--text);--color-muted:var(--text-2);--color-line:var(--border);--color-live:var(--live);--color-dead:var(--dead);--color-vacant:var(--empty);--color-black:var(--not-counted);--color-baby:var(--young);--font-sans:var(--font-ui);--radius-sm:var(--r-control);--radius-md:var(--r-card);--radius-lg:var(--r-sheet)}.t-display{font:600 32px/36px var(--font-serif)}.t-title{font:600 24px/30px var(--font-serif)}.t-sheet{font:600 20px/26px var(--font-serif)}.t-section{font:600 18px/24px var(--font-ui)}.t-body{font:400 16px/24px var(--font-ui)}.t-label{font:500 14px/20px var(--font-ui)}.t-eyebrow{font:500 14px/20px var(--font-ui);text-transform:uppercase;letter-spacing:.06em;color:var(--text-2)}.t-caption{font:400 14px/20px var(--font-ui);color:var(--text-2)}.t-number-lg{font:600 28px/32px var(--font-serif);font-variant-numeric:tabular-nums}.t-stat{font:600 18px/22px var(--font-serif);font-variant-numeric:tabular-nums}.app-shell{background:var(--bg);width:100%;max-width:100%;height:100dvh;max-height:100dvh;color:var(--text);padding-bottom:calc(var(--tabbar-h) + var(--safe-bottom));flex-direction:column;display:flex;overflow:hidden}.is-field{overscroll-behavior:none}.topbar{height:calc(var(--topbar-h) + var(--safe-top));padding:var(--safe-top) var(--screen-pad) 0;justify-content:space-between;align-items:center;gap:var(--sp-2);background:var(--surface-1);border-bottom:1px solid var(--border);flex:none;display:flex}.name-btn,.field-switch{min-width:0;min-height:var(--tap);align-items:center;gap:var(--sp-2);border:1px solid var(--border-strong);border-radius:var(--r-control);background:var(--surface-1);max-width:calc(100% - 150px);color:var(--text);font:500 16px/24px var(--font-ui);padding:0 12px;display:inline-flex}.name-btn strong,.field-switch strong{text-overflow:ellipsis;white-space:nowrap;font-weight:600;overflow:hidden}.switch-copy{flex-direction:column;align-items:flex-start;min-width:0;display:flex}.switch-copy .t-caption{line-height:16px}.eyebrow{display:none}.page{overscroll-behavior:contain;min-width:0;min-height:0;padding:var(--sp-4) var(--screen-pad) calc(var(--tabbar-h) + var(--safe-bottom) + 16px + var(--fab) + 16px);gap:var(--sp-2);flex-direction:column;flex:1;display:flex;overflow:hidden auto}.app-shell:not(.is-field) .page{margin-bottom:calc(var(--fab) + 16px);padding-bottom:16px}.page-title{font:600 24px/30px var(--font-serif);color:var(--gold);margin:0}.section{font:600 18px/24px var(--font-ui);margin:0}.serif-line{font:600 20px/26px var(--font-serif);margin:0}.note,.sample-banner,.t-caption{color:var(--text-2);font:400 14px/20px var(--font-ui);margin:0}.note.warn{color:var(--dead-text)}.stack{gap:var(--sp-3);flex-direction:column;min-width:0;display:flex}.spread{justify-content:space-between;align-items:center;gap:var(--sp-2);min-width:0;display:flex}.plain{gap:var(--sp-2);flex-direction:column;margin:0;padding:0;list-style:none;display:flex}.plain.nest{margin-top:var(--sp-2);padding-left:var(--sp-3)}.pair{gap:var(--sp-2);grid-template-columns:1fr 1fr;display:grid}.pressable{transition:transform var(--t-tap) var(--ease), background-color var(--t-tap) var(--ease), border-color var(--t-tap) var(--ease)}.pressable:active{transform:scale(.97)}.btn,.text-btn{height:var(--tap);min-height:var(--tap);border-radius:var(--r-control);font:600 16px/1 var(--font-ui);justify-content:center;align-items:center;gap:var(--sp-2);cursor:pointer;border:1px solid #0000;padding:0 20px;display:inline-flex}.btn{background:var(--gold);color:var(--on-gold)}.btn:active{background:var(--gold-dim);transform:scale(.97)}.btn-lg,.fv-sheet-foot .btn,.ctxbar .btn{height:var(--tap-lg);min-height:var(--tap-lg)}.btn-primary{background:var(--gold);color:var(--on-gold)}.btn.secondary,.btn-secondary,.text-btn{background:var(--surface-2);color:var(--gold);border-color:var(--border-strong)}.btn-ghost,.text-btn.ghost{color:var(--gold);background:0 0;border-color:#0000;padding:0 12px}.btn-destructive{color:var(--dead-text);border-color:var(--dead);background:0 0}.btn[disabled],.btn[aria-disabled=true]{opacity:.4;pointer-events:none}.row-actions{gap:var(--sp-2);flex-wrap:wrap;align-items:center;display:flex}.chip-row{gap:var(--sp-2);margin-top:var(--sp-2);flex-wrap:wrap;display:flex}.chip-row .chip{pointer-events:none;min-height:32px}.chip,.state-chip{border-radius:var(--r-control);background:var(--surface-1);border:1px solid var(--border-strong);height:40px;color:var(--text);font:500 14px/20px var(--font-ui);align-items:center;gap:var(--sp-2);padding:0 14px;display:inline-flex}.chip[aria-pressed=true],.chip.is-selected,.state-chip.on{border:2px solid var(--gold);background:var(--surface-2);color:var(--gold)}.pill{border-radius:var(--r-full)}.status-pill,.pill,.hub-pill{align-items:center;gap:var(--sp-2);border-radius:var(--r-full);background:var(--surface-1);border:2px solid var(--live);height:48px;min-height:48px;font:500 14px/20px var(--font-ui);color:var(--text);flex:none;padding:0 14px;display:inline-flex}.status-pill.is-waiting,.pill-pending{border-color:var(--gold)}.status-pill.is-offline,.pill-offline{border-color:var(--dead)}.pill-live,.pill-local,.pill-view{border-color:var(--live)}.card,.rowcard,.day-card{background:var(--surface-1);border:1px solid var(--border);border-radius:var(--r-card);padding:var(--sp-4);color:var(--text);text-align:left}.card.is-featured{border-color:#e0b84cb3}.card.is-nav,.card-btn,button.card{align-items:center;gap:var(--sp-3);border-color:var(--border-strong);background:var(--surface-1);width:100%;min-height:48px;color:var(--text);text-align:left;padding:8px 16px;display:flex}.card.is-nav>span,.banner>span,.valve-row>span,.day-card{flex-direction:column;flex:1;align-items:flex-start;gap:4px;min-width:0;display:flex}.card.is-nav:after,.valve-row:after{content:\"\";border-right:2px solid var(--text-2);border-top:2px solid var(--text-2);flex:none;width:8px;height:8px;margin-left:auto;transform:rotate(45deg)}.card.is-nav:has(.chev):after{content:none}.card.is-nav:has(svg.chev):after{content:none}.card.is-nav.is-stack{flex-direction:column;justify-content:center;align-items:flex-start;gap:4px;min-height:64px}.card.is-nav.is-stack:after{content:none}.card.is-nav.is-stack strong,.card.is-nav.is-stack .t-caption{display:block}.card strong,.rowcard strong,.banner strong,.valve-row strong{font:600 16px/22px var(--font-ui);display:block}.rowcard{flex-direction:column;gap:4px;display:flex}.rowcard .kv{justify-content:space-between;gap:var(--sp-3);padding:var(--sp-2) 0;border-top:1px solid var(--border);display:flex}.rowcard .k{font:400 14px/20px var(--font-ui);color:var(--text-2);align-items:center;gap:8px;display:flex}.rowcard .btn-destructive,.people-remove{align-self:flex-start;height:48px;min-height:48px;padding:0 16px}.rowcard .v{font:500 16px/22px var(--font-ui);font-variant-numeric:tabular-nums;text-align:right}.field-label{font:500 14px/20px var(--font-ui);color:var(--text-2);margin-bottom:var(--sp-1);display:block}.input,.field-input,select.field-input,textarea.field-input{width:100%;height:var(--tap);min-height:var(--tap);background:var(--surface-2);color:var(--text);border:1px solid var(--border-strong);border-radius:var(--r-control);font:400 16px/24px var(--font-ui);padding:0 16px}textarea.field-input,textarea.input{height:auto;min-height:96px;padding:12px 16px}.input:focus,.field-input:focus{border:2px solid var(--gold);outline:none}.input-error{color:var(--dead-text);font:400 14px/20px var(--font-ui)}.seg,.segment{gap:var(--sp-2);min-width:0;display:flex}.seg>button,.segment>button{min-width:0;height:var(--tap);border-radius:var(--r-control);background:var(--surface-2);border:1px solid var(--border-strong);color:var(--text);font:600 14px/20px var(--font-ui);justify-content:center;align-items:center;gap:var(--sp-2);flex:1;display:flex}.seg>button[aria-pressed=true],.segment>button.on,.segment>button[aria-pressed=true]{border:2px solid var(--gold);color:var(--gold);background:var(--surface-2)}.seg-grid{gap:var(--sp-2);grid-template-columns:1fr 1fr;display:grid}.seg-grid>button{height:var(--tap-lg);border-radius:var(--r-control);background:var(--surface-2);border:1px solid var(--border-strong);color:var(--text);font:600 16px/24px var(--font-ui);justify-content:center;align-items:center;gap:var(--sp-2);display:flex}.seg-grid>button:last-child{grid-column:1/-1}.seg-grid>button[aria-pressed=true],.seg-grid>button.on{border:2px solid var(--gold);color:var(--gold)}.scrim,.sheet-back{background:var(--scrim);z-index:40;align-items:flex-end;display:flex;position:fixed;inset:0}.fv-sheet,.sheet{z-index:41;background:var(--surface-1);border-top:1px solid var(--border-strong);border-radius:var(--r-sheet) var(--r-sheet) 0 0;width:100%;height:90dvh;max-height:90dvh;box-shadow:none;flex-direction:column;padding:0;display:flex;position:relative;bottom:0;left:0;right:0;overflow:hidden}.fv-sheet.is-short{height:50dvh}.fv-sheet.is-short .fv-sheet-handle{margin:4px auto 0;padding:4px 0}.fv-sheet.is-short .fv-sheet-foot{padding:8px 16px}.fv-sheet.is-short .seg-grid{gap:8px}.fv-sheet.is-short .seg-grid>button{height:56px}.fv-sheet-handle{background:var(--border-strong);touch-action:none;cursor:grab;background-clip:content-box;border-radius:2px;flex:none;width:36px;height:4px;margin:8px auto 0;padding:12px 0}.fv-sheet-head,.sheet-bar{padding:var(--sp-2) var(--sp-4) 0;justify-content:space-between;align-items:center;gap:var(--sp-2);flex:none;display:flex}.fv-sheet-title,.sheet-bar h2{font:600 20px/26px var(--font-serif);color:var(--text);margin:0}.fv-sheet-title.is-gold{color:var(--gold)}.fv-sheet-close{width:var(--tap);height:var(--tap);color:var(--text-2);background:0 0;border:0;place-items:center;margin-right:-12px;display:grid}.fv-sheet-body,.sheet-body{padding:var(--sp-4);gap:var(--sp-3);flex-direction:column;flex:1;margin:0;display:flex;overflow-y:auto}.fv-sheet-foot{padding:var(--sp-2) var(--sp-4) calc(var(--sp-2) + var(--safe-bottom));border-top:1px solid var(--border-strong);background:var(--surface-1);justify-content:space-between;align-items:center;gap:var(--sp-3);flex:none;display:flex}.fv-sheet-foot .btn-primary{min-width:140px}.date-field{width:100%;display:block;position:relative}.date-field .date-face{z-index:1;pointer-events:none;color:var(--text);font:400 16px/24px var(--font-ui);align-items:center;padding:0 16px;display:flex;position:absolute;inset:0}.date-field input{color:#0000;caret-color:#0000}.date-field input::-webkit-datetime-edit{color:#0000}.date-field input::-webkit-datetime-edit-fields-wrapper{color:#0000}.banner>svg{color:var(--gold);flex:none}.banner>span{flex:1}.dialog{z-index:42;background:var(--surface-1);border:1px solid var(--border-strong);border-radius:var(--r-card);max-width:360px;padding:var(--sp-5);margin:0 auto;position:fixed;top:50%;left:16px;right:16px;transform:translateY(-50%)}.dialog h2{font:600 20px/26px var(--font-serif);margin:0}.dialog p{color:var(--text-2);margin:var(--sp-2) 0 0}.dialog-foot{justify-content:space-between;gap:var(--sp-3);margin-top:var(--sp-5);display:flex}.dialog-foot .btn{height:56px;min-height:56px}.banner{align-items:center;gap:var(--sp-3);padding:var(--sp-3) var(--sp-4);min-height:var(--tap-lg);background:var(--surface-1);border:2px solid var(--gold);border-radius:var(--r-control);font:400 16px/22px var(--font-ui);color:var(--text);text-align:left;width:100%;margin:0;display:flex}.banner-danger{border-color:var(--dead)}.toast{left:50%;bottom:calc(var(--tabbar-h) + var(--safe-bottom) + var(--fab) + var(--sp-6));background:var(--surface-2);border:1px solid var(--border-strong);border-radius:var(--r-control);padding:var(--sp-3) var(--sp-4);font:500 16px/22px var(--font-ui);color:var(--text);gap:var(--sp-2);z-index:50;align-items:center;max-width:calc(100% - 32px);display:flex;position:fixed;transform:translate(-50%)}.fab{right:16px;bottom:calc(var(--tabbar-h) + var(--safe-bottom) + var(--map-bars-h) + 16px);width:var(--fab);height:var(--fab);border-radius:var(--r-full);background:var(--gold);color:var(--on-gold);z-index:35;border:0;place-items:center;display:grid;position:fixed}.fab:active{background:var(--gold-dim);transform:scale(.95)}.fab svg{width:24px;height:24px}.hint-btn{width:var(--tap);height:var(--tap);color:var(--text-2);background:0 0;border:0;place-items:center;display:inline-grid}.hint-wrap{display:inline-flex;position:relative}.hint-pop{z-index:5;width:min(260px,70vw);padding:var(--sp-3);background:var(--surface-2);border:1px solid var(--border-strong);border-radius:var(--r-control);color:var(--text);font:400 14px/20px var(--font-ui);position:absolute;top:100%;right:0}.empty{text-align:center;justify-items:center;gap:var(--sp-3);padding:var(--sp-8) var(--sp-4);align-content:center;place-items:center;height:auto;display:grid}.empty svg{width:48px;height:48px;color:var(--text-2)}.empty h3{font:600 18px/24px var(--font-serif);color:var(--text);margin:0}.empty p{color:var(--text-2);margin:0}.skeleton{background:var(--surface-2);border-radius:var(--r-control)}.strip{background:var(--surface-2);border-radius:4px;width:100%;height:8px;display:flex;overflow:hidden}.strip>i,.strip>.live,.strip>.dead,.strip>.baby,.strip>.stunted{height:100%;display:block}.strip>.live{background:var(--live)}.strip>.dead{background:var(--dead)}.strip>.baby{background:var(--young)}.strip>.stunted{background:var(--stunted)}.tabs,.tabbar{height:calc(var(--tabbar-h) + var(--safe-bottom));padding-bottom:var(--safe-bottom);background:var(--surface-1);border-top:1px solid var(--border-strong);z-index:30;display:flex;position:fixed;bottom:0;left:0;right:0}.tab,.tabbar button{min-width:0;height:var(--tabbar-h);color:var(--text-2);font:500 14px/20px var(--font-ui);box-shadow:none;background:0 0;border:0;border-radius:0;flex-direction:column;flex:1 1 0;justify-content:center;align-items:center;gap:2px;padding:0 2px;display:flex;position:relative}.tab svg,.tabbar button svg{width:24px;height:24px}.tab[aria-current=page],.tabbar button.on{color:var(--gold)}.tab[aria-current=page]:before,.tabbar button.on:before{content:\"\";background:var(--gold);border-radius:0 0 3px 3px;width:32px;height:3px;margin-left:-16px;position:absolute;top:0;left:50%}.tab .badge{border-radius:var(--r-full);background:var(--gold);min-width:8px;height:8px;position:absolute;top:8px;right:10px}.field-pane{flex-direction:column;flex:1;min-width:0;min-height:0;display:flex;overflow:hidden}.field-pane.is-hidden{display:none}.map-frame,.vine-map{touch-action:none;overscroll-behavior:none;background:var(--bg);flex-direction:column;flex:1;min-width:0;min-height:0;display:flex;position:relative;overflow:hidden}.map-frame:focus-visible,.vine-map:focus-visible{outline:2px solid var(--gold);outline-offset:-2px}.zoom-pad{gap:var(--sp-2);z-index:3;flex-direction:column;display:flex;position:absolute;top:16px;right:16px}.zoom-pad button{border-radius:var(--r-full);border:1px solid var(--border-strong);background:var(--surface-1);width:48px;height:48px;min-height:48px;color:var(--text-2);place-items:center;padding:0;display:grid}.key-chip{z-index:3;height:48px;min-height:48px;position:absolute;top:16px;left:16px}.app-shell.is-field .map-frame{flex:auto;min-height:0}.ctxbar,.context-bar{z-index:4;background:var(--surface-1);border:0;border-top:1px solid var(--border);border-radius:0;flex-direction:column;flex:none;justify-content:center;gap:2px;height:128px;max-height:128px;padding:4px 0;display:flex;position:relative;bottom:auto;left:auto;right:auto;overflow:hidden}.ctxbar.is-compact{height:96px;max-height:96px}.ctxbar-line,.tool-name{font:500 14px/16px var(--font-ui);color:var(--text);letter-spacing:0;text-transform:none;white-space:nowrap;text-overflow:ellipsis;flex:none;margin:0;padding:0 16px;overflow:hidden}.ctxbar-row{align-items:center;gap:2px;min-height:0;padding:0 4px;display:flex}.ctxbar .seg{gap:2px;padding:0 4px}.ctxbar-row .btn,.ctxbar-row>button,.ctxbar .btn,.ctxbar .seg>button{white-space:nowrap;flex:0 auto;min-width:0;height:48px;min-height:48px;padding:0 4px;font-size:12px}.ctxbar.is-compact .ctxbar-row .btn,.ctxbar.is-compact .btn,.ctxbar.is-compact .seg>button{height:56px;min-height:56px}.ctxbar .hint-btn{flex:none;width:48px;min-width:48px;height:48px;min-height:48px;padding:0}.bar,.tools{background:var(--surface-1);border-top:1px solid var(--border);flex-direction:row;flex:none;gap:2px;height:64px;padding:4px;display:flex;overflow:hidden}.tool,.tools button{min-width:56px;height:56px;min-height:56px;color:var(--text-2);font:500 14px/20px var(--font-ui);border-radius:var(--r-control);background:0 0;border:2px solid #0000;flex-direction:column;flex:1 1 0;justify-content:center;align-items:center;gap:2px;padding:0;display:flex}.tool svg,.tools button svg{width:24px;height:24px}.tool[aria-pressed=true],.tools button.on{color:var(--gold);border-color:var(--gold);background:0 0}.swatch{background:currentColor;border-radius:99px;flex:none;width:12px;height:12px;display:inline-block}.swatch-live{background:var(--live);color:var(--live)}.swatch-dead{background:var(--dead);color:var(--dead)}.swatch-baby{background:var(--young);color:var(--young)}.swatch-stunted{background:var(--stunted);color:var(--stunted)}.swatch-vacant{box-shadow:inset 0 0 0 2px var(--empty);background:0 0}.swatch-black{background:var(--not-counted);box-shadow:inset 0 0 0 1px var(--not-counted-outline)}.hub-top{height:calc(168px + var(--safe-top));margin:calc(var(--sp-4) * -1) calc(var(--screen-pad) * -1) 0;padding:calc(var(--safe-top) + var(--sp-3)) var(--screen-pad) var(--sp-4);background:#121a14 url(/dusk.jpg) 50% 42%/cover no-repeat;flex-direction:column;flex:none;justify-content:space-between;display:flex;position:relative}.hub-top:after{content:\"\";background:var(--scrim);pointer-events:none;position:absolute;inset:0}.hub-top>*{z-index:1;position:relative}.hub-top-row{justify-content:space-between;align-items:center;gap:var(--sp-2);display:flex}.hub-brand{font:500 14px/20px var(--font-ui);letter-spacing:.06em;text-transform:uppercase;color:var(--gold)}.hub-date{font:600 32px/36px var(--font-serif);color:var(--gold);margin:0}.hub-field{font:400 16px/24px var(--font-ui);color:var(--text);margin:0}.hub-switch{width:100%;min-height:48px;color:var(--text);text-align:left;background:0 0;border:0;align-items:center;padding:0;display:flex}.hub-stack{gap:var(--sp-6);flex-direction:column;display:flex}.hub-now{width:100%;min-height:56px}.hub-addlog{width:100%}.legend{gap:var(--sp-3);color:var(--text-2);font:500 14px/20px var(--font-ui);flex-wrap:wrap;margin:0;display:flex}.legend i,.dots i{border-radius:99px;width:8px;height:8px;display:inline-block}.dots em{font:500 14px/14px var(--font-ui);color:var(--text-2);font-style:normal}.cal-grid button.on .dots em{color:var(--on-gold)}.page.is-calendar{padding-left:8px;padding-right:8px}.cal-bar{align-items:center;gap:2px;width:100%;min-width:0;min-height:48px;display:flex}.cal-bar .seg{flex:none;gap:2px;min-width:0}.cal-bar .seg>button{white-space:nowrap;flex:none;height:48px;min-height:48px;padding:0 3px;font-size:12px}.cal-bar .icon-btn{width:48px;min-width:48px;height:48px;min-height:48px}.cal-bar .chip{flex:none;min-width:48px;height:48px;min-height:48px;padding:0 8px}.cal-label{min-width:0;height:48px;color:var(--gold);font:600 12px/48px var(--font-serif);white-space:nowrap;text-overflow:ellipsis;background:0 0;border:0;flex:auto;padding:0;overflow:hidden}.page.is-calendar .cal-grid{flex:1;grid-auto-rows:minmax(44px,1fr);min-height:60dvh}.dots i.water,.legend i.water{background:var(--cat-1)}.dots i.work,.legend i.work{background:var(--cat-5)}.dots i.crop,.legend i.crop{background:var(--cat-7)}.cal-week,.cal-grid{grid-template-columns:repeat(7,minmax(0,1fr));gap:2px;display:grid}.cal-week{color:var(--text-2);font:500 14px/20px var(--font-ui);text-align:center}.cal-grid button{border-radius:var(--r-control);min-width:0;min-height:48px;color:var(--text);font:500 14px/20px var(--font-ui);background:0 0;border:1px solid #0000;padding:0;position:relative}.cal-grid button.on{background:var(--gold);color:var(--on-gold)}.cal-grid button.today{border-color:var(--gold)}.cal-grid button.on .dots i{background:var(--on-gold)}.cal-grid button:disabled{visibility:hidden}.cal-grid .dots{justify-content:center;gap:2px;display:flex;position:absolute;bottom:4px;left:0;right:0}.week-list{gap:var(--sp-2);flex-direction:column;display:flex}.day-card{gap:var(--sp-1);width:100%}.day-card.on{border:2px solid var(--gold)}.quick-grid{gap:var(--sp-2);grid-template-columns:1fr;display:grid}.quick-grid button{min-height:var(--tap-lg);white-space:normal;height:auto}.more-grid{gap:var(--sp-2);flex-direction:column;display:flex}.more-grid button{background:var(--surface-1);width:100%;min-height:64px;color:var(--text);border:1px solid var(--border-strong);border-radius:var(--r-card);padding:0 var(--sp-4);font:600 16px/24px var(--font-ui);justify-content:flex-start}.color-row{gap:var(--sp-2);flex-wrap:wrap;display:flex}.color-row button{border-radius:var(--r-control);border:1px solid var(--border-strong);width:48px;height:48px;min-height:48px;padding:0}.color-row button.on{outline:2px solid var(--gold);outline-offset:2px}.valve-row{align-items:center;gap:var(--sp-3);background:var(--surface-1);border:1px solid var(--border);border-radius:var(--r-card);width:100%;min-height:64px;color:var(--text);padding:var(--sp-3) var(--sp-4);text-align:left;display:flex}.valve-swatch{border-radius:99px;flex:none;width:12px;height:12px}.edge-list li{gap:var(--sp-2);flex-wrap:wrap;align-items:center;display:flex}.stepper{align-items:center;gap:var(--sp-2);display:inline-flex}.stepper button{border-radius:var(--r-control);border:1px solid var(--border-strong);background:var(--surface-2);width:48px;height:48px;color:var(--text)}.check-row{align-items:center;gap:var(--sp-2);min-height:var(--tap);font:500 16px/24px var(--font-ui);display:flex}.brix-chart{width:100%;height:220px;min-height:220px;color:var(--text-2);flex:none}.more-fold{border:1px solid var(--border);border-radius:var(--r-card);padding:var(--sp-3);background:var(--surface-1)}.more-fold>summary{min-height:48px;font:600 16px/22px var(--font-ui);cursor:pointer;align-items:center;display:flex}.brix-chart text{fill:var(--text-2);font-size:14px}.log-photo{border-radius:var(--r-control);width:100%}.group{gap:var(--sp-2);flex-direction:column;display:flex}.day-card span,.cal-grid button{font-size:14px}.more-grid button{min-height:48px}.valve-row{min-height:48px;padding:8px 16px}.group-label{margin:8px 0 0}.fv-sheet.is-short .fv-sheet-body{gap:8px;padding:8px 16px}.fv-sheet.is-short .fv-sheet-head{padding:0 16px}.fv-sheet.is-short .seg-grid>button:last-child{grid-column:auto}.hint-pop .btn{width:100%;margin-top:8px}.icon-btn{width:var(--tap);height:var(--tap);color:var(--text-2);background:0 0;border:0;flex:none;place-items:center;display:grid}.sr-only{clip:rect(0, 0, 0, 0);white-space:nowrap;border:0;width:1px;height:1px;margin:-1px;padding:0;position:absolute;overflow:hidden}.key{display:none}.wx-block,.wx-home,.wx-days{display:contents}@media (prefers-reduced-motion:reduce){*{transition-duration:0s!important;animation-duration:0s!important}.pressable:active,.btn:active,.fab:active{transform:none}}@keyframes rise{0%{transform:translateY(8px)}to{transform:none}}.field-pane{position:relative}.fv-float{z-index:6;pointer-events:none;align-items:center;gap:4px;height:52px;display:flex;position:absolute;top:0;left:4px;right:4px}.fv-float>*{pointer-events:auto}.fv-hit{background:0 0;border:0;align-items:center;min-width:0;height:48px;padding:2px 0;display:flex}.fv-fieldhit{flex:auto;overflow:hidden}.fv-cap{height:44px;color:var(--text);background:#121a14e6;border:1px solid #3a4f3ff2;border-radius:999px;align-items:center;gap:6px;min-width:0;max-width:100%;padding:0 10px;display:inline-flex}.fv-cap.is-on{border-color:var(--gold);box-shadow:0 0 0 1px var(--gold)}.fv-fieldcap{width:100%}.fv-fname{text-overflow:ellipsis;white-space:nowrap;min-width:0;color:var(--gold);font:600 16px/18px var(--font-serif);flex:auto;overflow:hidden}.fv-div{background:var(--border-strong);flex:none;width:1px;height:16px}.fv-sync{color:var(--text);font:500 14px/16px var(--font-ui);white-space:nowrap;flex:none;align-items:center;gap:4px;display:inline-flex}.fv-sync .led{background:var(--live);border-radius:99px;flex:none;width:8px;height:8px}.fv-sync.is-waiting{color:var(--gold)}.fv-sync.is-waiting .led{background:var(--gold)}.fv-sync.is-offline{color:var(--dead-text)}.fv-sync.is-offline .led{background:var(--dead)}.fv-counts{flex:none;gap:5px}.fv-counts b{font:600 14px/16px var(--font-ui);font-variant-numeric:tabular-nums}.fv-fit{width:48px;height:48px;color:var(--text);background:#121a14e6;border:1px solid #3a4f3ff2;border-radius:999px;flex:none;place-items:center;margin-left:auto;padding:0;display:grid}.map-dock{z-index:7;-webkit-backdrop-filter:blur(10px);backdrop-filter:blur(10px);background:#121a14d1;border:1px solid #3a4f3ff2;border-radius:18px;justify-content:space-between;align-items:center;gap:2px;height:60px;padding:2px 4px;display:flex;position:absolute;bottom:4px;left:8px;right:8px}.map-dock.is-tool{justify-content:flex-start;gap:4px}.map-dock .tool-main{width:56px;min-width:48px;max-width:76px;height:56px;color:var(--text-2);font:600 14px/14px var(--font-ui);white-space:nowrap;background:0 0;border:0;border-radius:12px;flex-direction:column;flex:1 1 0;justify-content:center;align-items:center;gap:0;padding:0;display:flex}.map-dock .tool-main:disabled{opacity:.4}.map-dock .tool-main[aria-pressed=true]{background:var(--gold);color:var(--on-gold)}.dock-close,.dock-icon,.dock-go{width:48px;min-width:48px;height:48px;color:var(--text);background:0 0;border:0;border-radius:12px;flex:none;place-items:center;padding:0;display:grid;position:relative}.dock-close{color:var(--gold)}.dock-x{background:var(--gold);width:12px;height:12px;color:var(--on-gold);border-radius:99px;padding:1px;position:absolute;top:6px;right:6px}.dock-icon[aria-pressed=true]{color:var(--gold);background:#e0b84c38}.dock-go{background:var(--gold);color:var(--on-gold);border-radius:999px}.dock-go:disabled,.dock-icon:disabled,.dock-dot:disabled{opacity:.4}.dock-end{margin-left:auto}.dock-dot{background:0 0;border:0;border-radius:999px;flex:none;place-items:center;width:48px;min-width:48px;height:48px;padding:0;display:grid}.dock-dot:after{content:\"\";background:var(--dot,var(--live));border-radius:99px;width:22px;height:22px}.dock-dot.dot-live{--dot:var(--live)}.dock-dot.dot-dead{--dot:var(--dead)}.dock-dot.dot-baby{--dot:var(--young)}.dock-dot.dot-stunted{--dot:var(--stunted)}.dock-dot.dot-vacant{--dot:var(--empty)}.dock-dot.dot-black{--dot:#d0d0d0}.dock-dot.dot-black:after{background:0 0;box-shadow:inset 0 0 0 2px #d0d0d0}.dock-dot[aria-pressed=true]{box-shadow:0 0 0 2px var(--dot,var(--gold))}.dock-badge{background:var(--surface-2);min-width:36px;height:32px;color:var(--text);font:600 14px/16px var(--font-ui);font-variant-numeric:tabular-nums;border-radius:8px;flex:none;place-items:center;padding:0 6px;display:grid}.dock-chip{border:1px solid var(--border-strong);min-width:48px;height:48px;font:600 14px/16px var(--font-ui);background:0 0;border-radius:12px;flex:1 1 0;justify-content:center;align-items:center;gap:4px;padding:0 6px;display:inline-flex}.dock-chip span{text-overflow:ellipsis;white-space:nowrap;overflow:hidden}.dock-chip[aria-pressed=true]{border-color:var(--gold);background:#e0b84c29}.chip-line{flex:none;width:22px;height:8px}.chip-swatch{flex:none;display:inline-flex}.dock-toggle{min-width:48px;height:48px;color:var(--text-2);font:600 14px/16px var(--font-ui);background:0 0;border:0;border-radius:12px;flex:1 1 0}.dock-toggle[aria-pressed=true]{background:var(--gold);color:var(--on-gold)}.fv-pop{z-index:10;border:1px solid var(--border-strong);background:#121a14f5;border-radius:14px;flex-direction:column;gap:4px;padding:8px;display:flex;position:absolute;box-shadow:0 8px 24px #00000059}.fv-pop p{min-height:36px;color:var(--text);font:500 14px/20px var(--font-ui);align-items:center;gap:8px;margin:0;display:flex}.fv-pop p b{font-variant-numeric:tabular-nums;margin-left:auto;font-weight:600}.fv-pop.is-field{width:260px;top:52px;left:8px}.fv-pop.is-key{width:230px;top:52px;left:50%;transform:translate(-50%)}.fv-pop.is-walkmenu{width:220px;bottom:210px;right:12px}.fv-pop.is-note{bottom:210px;left:8px;right:8px}.fv-pop .menu-row{width:100%;min-height:48px;color:var(--text);font:600 16px/20px var(--font-ui);text-align:left;background:0 0;border:0;border-radius:10px;align-items:center;gap:8px;padding:0 10px;display:flex}.fv-pop .menu-row[aria-pressed=true]{color:var(--gold);background:#e0b84c2e}.fv-pop .menu-row:disabled{opacity:.4}.fv-pop.is-note .btn{width:100%;min-height:48px}.fv-seg{border:1px solid var(--border-strong);border-radius:10px;height:48px;display:flex;overflow:hidden}.fv-seg button{height:48px;min-height:48px;color:var(--text-2);font:600 14px/16px var(--font-ui);background:0 0;border:0;flex:1 1 0}.fv-seg button[aria-pressed=true]{background:var(--gold);color:var(--on-gold)}.fv-scrim{z-index:8;background:0 0;border:0;padding:0;position:absolute;inset:0}.post-ico{background:#8b5a2b;flex:none;width:8px;height:16px;box-shadow:inset 0 3px #a97142}.walk-panel{z-index:7;background:#0b100cf0;border:1px solid #3a4f3ff2;border-radius:18px;flex-direction:column;gap:6px;height:198px;padding:6px;display:flex;position:absolute;bottom:4px;left:8px;right:8px}.walk-row1,.walk-row3{flex:none;align-items:center;gap:6px;min-width:0;display:flex}.walk-row1{height:48px}.walk-row3{height:56px}.walk-x,.walk-prev{border:1px solid var(--border-strong);background:var(--surface-2);width:48px;height:48px;color:var(--text);border-radius:12px;flex:none;place-items:center;padding:0;display:grid}.walk-dir{border:1px solid var(--border-strong);border-radius:12px;flex:none;height:48px;display:flex;overflow:hidden}.walk-dir button{background:var(--surface-2);width:48px;height:48px;color:var(--text-2);border:0;place-items:center;padding:0;display:grid}.walk-dir button+button{border-left:1px solid var(--border-strong)}.walk-dir button[aria-pressed=true]{background:var(--gold);color:var(--on-gold)}.walk-where{flex:1;min-width:0}.walk-where p{color:var(--text);font:600 15px/18px var(--font-ui);white-space:nowrap;text-overflow:ellipsis;align-items:center;gap:4px;margin:0;display:flex;overflow:hidden}.walk-dots{color:var(--text-2);font:500 14px/16px var(--font-ui)}.walk-tiles{flex:auto;grid-template-columns:repeat(5,minmax(0,1fr));gap:6px;min-height:64px;display:grid}.walk-tile{border:1px solid var(--border-strong);background:var(--surface-2);height:100%;min-height:64px;color:var(--text);font:600 12px/14px var(--font-ui);border-radius:12px;flex-direction:column;justify-content:center;align-items:center;gap:2px;display:flex}.walk-tile:disabled{opacity:.4}.walk-tile .swatch{width:14px;height:14px}.walk-pill{border:1px solid var(--border);background:var(--surface-2);min-width:0;height:48px;color:var(--text);font:500 14px/16px var(--font-ui);border-radius:999px;flex:auto;align-items:center;gap:4px;margin:0;padding:0 0 0 8px;display:flex;overflow:hidden}.walk-pill span{text-overflow:ellipsis;white-space:nowrap;overflow:hidden}.walk-pill button{min-width:48px;height:48px;color:var(--gold);font:600 14px/16px var(--font-ui);background:0 0;border:0;flex:none;margin-left:auto;padding:0 8px}.walk-skip{background:var(--gold);min-width:108px;height:56px;color:var(--on-gold);font:700 16px/20px var(--font-ui);white-space:nowrap;border:0;border-radius:14px;flex:none;padding:0 10px}.walk-skip.is-wide{flex:auto}.walk-summary{z-index:12;border:1px solid var(--gold);background:#121a14f5;border-radius:18px;flex-direction:column;gap:8px;padding:12px;display:flex;position:absolute;bottom:4px;left:8px;right:8px}.walk-sum-title{color:var(--gold);font:700 16px/20px var(--font-ui);align-items:center;gap:6px;margin:0;display:flex}.walk-sum-stats{color:var(--text);font:500 14px/18px var(--font-ui);flex-wrap:wrap;align-items:center;gap:6px 10px;margin:0;display:flex}.walk-sum-stats b{font-weight:700}.walk-sum-actions{gap:8px;display:flex}.walk-save,.walk-keep{min-width:0;height:56px;font:700 16px/20px var(--font-ui);border-radius:14px;flex:1 1 0}.walk-save{background:var(--gold);color:var(--on-gold);border:0}.walk-keep{border:1px solid var(--border-strong);background:var(--surface-2);color:var(--text)}.app-shell.is-field .map-frame{flex:auto}.map-stage{touch-action:none;flex:auto;width:100%;min-width:0;height:100%;min-height:0;position:relative}.map-stage canvas{touch-action:none;width:100%;height:100%;display:block}.map-boxchip{z-index:5;border:1.5px solid var(--gold);height:36px;color:var(--gold);font:600 14px/16px var(--font-ui);pointer-events:auto;white-space:nowrap;background:#0b100cf0;border-radius:999px;align-items:center;gap:2px;padding:0 0 0 12px;display:inline-flex;position:absolute;transform:translate(-100%,-50%)}.map-boxchip button{width:48px;height:48px;color:var(--text);background:0 0;border:0;border-radius:999px;place-items:center;margin-right:-6px;display:grid}.box-chip{border:1.5px solid var(--gold);width:48px;min-width:48px;height:48px;color:var(--gold);background:#e0b84c1f;border-radius:12px;flex-direction:column;flex:none;justify-content:center;align-items:center;gap:0;padding:0;display:flex}.map-dock.is-tight{gap:0;padding:2px;left:4px;right:4px}.map-dock.is-tight .dock-apply{padding:0 10px}.box-chip b{font:700 14px/14px var(--font-ui)}.tool-ico{place-items:center;width:22px;height:18px;display:grid;position:relative}.tool-badge{background:var(--gold);min-width:18px;height:18px;color:var(--on-gold);font:700 14px/18px var(--font-ui);border-radius:99px;padding:0 3px;font-style:normal;position:absolute;top:-8px;right:-14px}.map-dock .tool-main.has-box{color:var(--gold);box-shadow:inset 0 0 0 1.5px var(--gold)}.dock-apply{background:var(--gold);min-width:48px;height:48px;min-height:48px;color:var(--on-gold);font:700 14px/16px var(--font-ui);white-space:nowrap;border:0;border-radius:999px;margin-left:auto;padding:0 14px}.dock-apply:disabled{opacity:.4}.dock-hint{min-width:0;color:var(--text-2);font:500 14px/18px var(--font-ui);flex:1;padding:0 8px}@keyframes boxpulse{0%,to{box-shadow:0 0 #e0b84c8c}70%{box-shadow:0 0 0 8px #e0b84c00}}.dock-pulse{animation:1.4s ease-out infinite boxpulse}.fv-pop.is-fields{gap:0;width:min(340px,100% - 16px);max-height:420px;padding:8px;top:52px;left:8px;overflow:hidden}.fv-fieldlist{flex-direction:column;max-height:252px;display:flex;overflow-y:auto}.fv-fieldrow{width:100%;height:56px;min-height:56px;color:var(--text);text-align:left;background:0 0;border:0;border-radius:10px;align-items:center;gap:8px;padding:0 8px;display:flex}.fv-fieldrow span{flex-direction:column;min-width:0;display:flex}.fv-fieldrow strong{font:600 16px/20px var(--font-ui);text-overflow:ellipsis;white-space:nowrap;overflow:hidden}.fv-fieldrow .t-caption{text-overflow:ellipsis;white-space:nowrap;overflow:hidden}.fv-fieldrow[aria-current=true]{background:#e0b84c14}.fv-fieldrow[aria-current=true] strong{color:var(--gold)}.fv-fieldrow svg{color:var(--gold);flex:none;margin-left:auto}.fv-newfield{border:1.5px solid var(--gold);width:100%;height:48px;min-height:48px;color:var(--gold);font:600 16px/20px var(--font-ui);background:0 0;border-radius:12px;margin:6px 0}.fv-sheet.is-create{height:450px;max-height:min(450px,92dvh)}.fv-sheet.is-create .fv-sheet-foot{border-top:0}.nf-create{width:100%}.nf-pair{grid-template-columns:1fr 1fr;gap:8px;display:grid}.nf-row{border:1px solid var(--border-strong);background:#0b100c59;border-radius:16px;align-items:center;gap:8px;height:52px;min-height:52px;padding:0 14px;display:flex}.nf-row>span{color:var(--text-2);font:500 16px/20px var(--font-ui);white-space:nowrap}.nf-row input,.nf-row select,.nf-zip input{min-width:0;height:48px;color:var(--text);text-align:right;font:500 16px/20px var(--font-ui);background:0 0;border:0;flex:1}.nf-row input:focus,.nf-row select:focus{outline:none}.nf-loc{gap:8px;padding-right:6px}.nf-zip{flex:1;align-items:center;gap:8px;min-width:0;display:flex}.nf-zip span{color:var(--text-2);font:500 16px/20px var(--font-ui)}.nf-loc .fv-seg{flex:none;width:148px;height:48px}.nf-loc .fv-seg button{height:48px;min-height:48px;font-size:14px}.home-fields{grid-template-columns:1fr 1fr;gap:8px;display:grid}.home-field{border:1px solid var(--border);min-height:96px;color:var(--text);text-align:left;background:#121a148c;border-radius:14px;flex-direction:column;gap:2px;padding:10px 12px;display:flex;position:relative}.home-field strong{font:600 16px/20px var(--font-ui);padding-right:12px}.home-field .acres{color:var(--text-2);font:500 14px/18px var(--font-ui)}.home-field .strip{height:4px;margin:6px 0 4px}.home-field .counts{color:var(--text-2);font:500 14px/18px var(--font-ui)}.home-field .attn{background:var(--dead);border-radius:99px;width:8px;height:8px;position:absolute;top:12px;right:10px}.home-field.is-new{border-style:dashed;border-color:var(--gold);color:var(--gold);font:600 16px/20px var(--font-ui);background:0 0;justify-content:center;align-items:center}@media (prefers-reduced-motion:reduce){.dock-pulse{animation:none}}.fx-page{background:var(--bg);min-width:0;min-height:0;color:var(--text);flex-direction:column;flex:auto;display:flex;position:relative;overflow:hidden}.fx-body{flex-direction:column;flex:1;gap:12px;min-height:0;padding:8px 16px 24px;display:flex;overflow:hidden auto}.fx-bar{flex:none;align-items:center;gap:4px;min-height:64px;padding:8px 12px 0 4px;display:flex}.fx-bar h1{color:var(--gold);font:600 28px/32px var(--font-serif);margin:0}.fx-back{width:48px;height:48px;color:var(--gold);background:0 0;border:0;place-items:center;display:grid}.fx-side{color:var(--text-2);font:500 14px/20px var(--font-ui);margin-left:auto}.fx-foot{flex:none;padding:8px 16px 12px}.fx-save{width:100%}.fx-home .hub-top,.fx-hero{height:auto;min-height:132px;padding:calc(var(--safe-top) + 16px) 16px 18px;margin:0}.fx-hero .hub-brand:before{content:\"✦ \"}.status-pill .led{background:var(--live);border-radius:99px;width:8px;height:8px;display:inline-block}.status-pill.is-waiting .led{background:var(--gold)}.status-pill.is-offline .led{background:var(--dead)}.fx-card,.fx-hub,.fx-row,.fx-valve,.fx-issue,.fx-step,.fx-chips,.fx-note,.fx-line,.fx-alerts{background:#101710;border:1px solid #e0b84c52}button.fx-card,button.fx-hub,button.fx-row,button.fx-valve{width:100%;color:var(--text);text-align:left}.fx-card{border-radius:18px;padding:4px 0}.fx-wx{padding:12px 10px 8px}.fx-wx-now{width:100%;min-height:56px;color:var(--gold);text-align:left;background:0 0;border:0;align-items:center;gap:10px;padding:0 6px;display:flex}.fx-wx-now>b{font:600 42px/46px var(--font-serif);color:var(--text)}.fx-wx-now>span{text-align:right;color:var(--text-2);font:500 14px/18px var(--font-ui);flex-direction:column;margin-left:auto;display:flex}.fx-wx-now strong{color:var(--text);font-weight:600}.fx-wx-days{grid-template-columns:repeat(7,minmax(0,1fr));gap:2px;padding-top:8px;display:grid}.fx-wx-days>div{min-width:0;color:var(--text-2);font:500 14px/16px var(--font-ui);flex-direction:column;align-items:center;gap:2px;padding-bottom:6px;display:flex}.fx-wx-days b{color:var(--text);font:600 14px/16px var(--font-ui)}.fx-wx-days small{font:500 14px/16px var(--font-ui)}.fx-wx-days .is-today{box-shadow:inset 0 -3px 0 var(--gold);color:var(--text)}.fx-rain{color:#3ec6e0}.fx-alerts{padding:0;overflow:hidden}.fx-alerts button{width:100%;min-height:52px;color:var(--text);font:600 16px/20px var(--font-ui);text-align:left;background:0 0;border:0;border-top:1px solid #ffffff0f;align-items:center;gap:10px;padding:0 14px;display:flex}.fx-alerts button:first-child{border-top:0}.fx-alerts svg{color:var(--gold);flex:none}.fx-alerts span{flex:1}.fx-card-title{margin:0;padding:12px 14px 8px}.fx-card-title b{color:var(--gold);font:600 22px/26px var(--font-serif)}.fx-card-title span{color:var(--text-2);font:500 16px/22px var(--font-ui);margin-left:6px}.fx-counts{grid-template-columns:repeat(4,minmax(0,1fr));gap:8px;padding:0 12px 12px;display:grid}.fx-counts p{background:#1a241c;border-radius:14px;flex-direction:column;justify-content:center;align-items:center;min-height:68px;margin:0;display:flex}.fx-counts b{font:600 18px/22px var(--font-serif)}.fx-counts span{color:var(--text-2);font:500 14px/16px var(--font-ui)}.fx-counts .is-live{color:var(--live)}.fx-counts .is-dead{color:var(--dead-text)}.fx-counts .is-young{color:var(--young)}.fx-counts .is-stunted{color:var(--stunted)}.fx-brix{grid-template-columns:44px 1fr auto;align-items:center;gap:6px 8px;width:100%;padding:12px 14px;display:grid}.fx-brix-mark{width:40px;height:40px;color:var(--gold);border:1px solid #e0b84c8c;border-radius:99px;place-items:center;display:grid}.fx-brix-copy{flex-direction:column;display:flex}.fx-brix-copy small{color:var(--text-2);letter-spacing:.08em;text-transform:uppercase;font:500 14px/16px var(--font-ui)}.fx-brix-copy b{color:var(--gold);font:600 18px/22px var(--font-serif);text-transform:uppercase}.fx-brix-go{color:var(--text-2);font:500 14px/18px var(--font-ui);align-items:center;gap:2px;display:inline-flex}.fx-brix-row{text-align:center;grid-column:1/-1;grid-template-columns:repeat(3,1fr);display:grid}.fx-brix-row small{color:var(--text-2);font:500 14px/16px var(--font-ui);display:block}.fx-brix-row b{font:600 22px/26px var(--font-serif)}.fx-hub-top{flex:none;justify-content:space-between;align-items:center;gap:8px;padding:16px 16px 4px;display:flex}.fx-hub-top h1{color:var(--gold);font:600 36px/40px var(--font-serif);margin:0}.fx-switch{border:1px solid var(--border-strong);max-width:62%;min-height:48px;color:var(--text);background:#121a14;border-radius:999px;align-items:center;gap:8px;padding:0 12px;display:inline-flex}.fx-switch b{color:var(--gold);font:600 16px/20px var(--font-serif);text-overflow:ellipsis;white-space:nowrap;overflow:hidden}.fx-switch>i{background:var(--border-strong);flex:none;width:1px;height:16px}.fx-switch span{font:500 14px/16px var(--font-ui);white-space:nowrap;align-items:center;gap:6px;display:inline-flex}.fx-switch .is-ok:before,.fx-switch .is-wait:before,.fx-switch .is-off:before{content:\"\";background:var(--live);border-radius:99px;width:8px;height:8px}.fx-switch .is-wait:before{background:var(--gold)}.fx-switch .is-off:before{background:var(--dead)}.fx-switch-list{z-index:6;background:#142016;border:1px solid #e0b84c59;border-radius:14px;flex-direction:column;min-width:180px;max-height:280px;display:flex;position:absolute;top:68px;right:16px;overflow:auto}.fx-switch-list button{min-height:48px;color:var(--text);text-align:left;font:600 16px/20px var(--font-ui);background:0 0;border:0;padding:0 14px}.fx-hub{border-radius:18px;align-items:center;gap:12px;min-height:76px;padding:12px 14px;display:flex}.fx-hub>i,.fx-row>i{width:44px;height:44px;color:var(--gold);border:1px solid #e0b84c73;border-radius:99px;flex:none;place-items:center;display:grid}.fx-hub>span,.fx-row>span,.fx-valve>span,.fx-issue>span{flex-direction:column;flex:1;min-width:0;display:flex}.fx-hub b{color:var(--gold);font:600 18px/22px var(--font-serif)}.fx-hub small,.fx-row small,.fx-valve small,.fx-issue small{color:var(--text-2);font:400 14px/18px var(--font-ui)}.fx-hub svg:last-child{color:var(--text-2);flex:none}.fx-dock{z-index:34;left:16px;right:16px;bottom:calc(var(--tabbar-h) + var(--safe-bottom) + 12px);pointer-events:none;align-items:center;gap:12px;display:flex;position:fixed}.fx-dock.is-flow{z-index:2;pointer-events:auto;flex:none;margin:4px 0 8px;position:static;bottom:auto;left:auto;right:auto}.fx-dock>*{pointer-events:auto}.fx-dock.is-end{justify-content:flex-end}.fx-account{min-width:0;height:56px;color:var(--text);font:600 16px/20px var(--font-ui);background:#121a14;border:1px solid #e0b84c73;border-radius:999px;flex:1;align-items:center;gap:8px;padding:0 14px;display:flex}.fx-account span{text-overflow:ellipsis;white-space:nowrap;text-align:left;flex:1;overflow:hidden}.fx-account .is-up{transform:rotate(180deg)}.fx-plus{background:var(--gold);width:56px;height:56px;color:var(--on-gold);border:0;border-radius:999px;flex:none;place-items:center;display:grid}.fx-plus svg{width:24px;height:24px}.fx-scrim{z-index:44;background:0 0;border:0;position:fixed;inset:0}.fx-menu{z-index:45;left:16px;bottom:calc(var(--tabbar-h) + var(--safe-bottom) + 80px);background:#142016;border:1px solid #e0b84c66;border-radius:18px;flex-direction:column;width:min(280px,100vw - 108px);padding:8px;display:flex;position:fixed;box-shadow:0 16px 40px #000c}.fx-menu button{min-height:48px;color:var(--text);font:600 16px/20px var(--font-ui);text-align:left;background:0 0;border:0;border-radius:10px;align-items:center;gap:10px;padding:0 8px;display:flex}.fx-menu em{font-style:normal;font:600 14px/18px var(--font-ui);color:var(--text-2);margin-left:auto}.fx-menu em.is-ok{color:var(--live)}.fx-menu hr{border:0;border-top:1px solid var(--border);margin:4px 8px}.fx-segs{background:#101710;border:1px solid #e0b84c38;border-radius:16px;gap:4px;padding:4px;display:flex}.fx-segs button{min-height:48px;color:var(--text-2);font:600 14px/18px var(--font-ui);background:0 0;border:1px solid #0000;border-radius:12px;flex:1;padding:0 4px}.fx-segs button[aria-selected=true]{color:var(--gold);border-color:var(--gold);background:#161e12}.fx-line{min-height:56px;color:var(--text);background:#101710;border-radius:18px;justify-content:space-between;align-items:center;gap:12px;padding:8px 14px;display:flex;position:relative}.fx-card>.fx-line,.fx-card>label.fx-line,.fx-card>button.fx-line,.fx-card>p.fx-line{background:0 0;border:0;border-top:1px solid #ffffff0f;border-radius:0}.fx-card>.fx-line:first-child,.fx-card>label.fx-line:first-child,.fx-card>button.fx-line:first-child,.fx-card>p.fx-line:first-child{border-top:0}.fx-line>span{color:var(--text-2);font:500 16px/20px var(--font-ui)}.fx-line>b,.fx-line input:not([type=date]):not([type=time]):not([type=checkbox]),.fx-line select{color:var(--text);font:600 16px/22px var(--font-ui);text-align:right}.fx-line input:not([type=date]):not([type=time]):not([type=checkbox]),.fx-line select{min-width:0;min-height:48px;color:var(--text);background:0 0;border:0;flex:1}.fx-line input[type=date],.fx-line input[type=time]{opacity:0;width:100%;height:100%;position:absolute;inset:0}.fx-line input[type=checkbox]{appearance:none;background:#3a3420;border:0;border-radius:999px;flex:none;width:52px;height:32px;position:relative}.fx-line input[type=checkbox]:after{content:\"\";background:#1a1208;border-radius:99px;width:26px;height:26px;position:absolute;top:3px;left:3px}.fx-line input[type=checkbox]:checked{background:var(--gold)}.fx-line input[type=checkbox]:checked:after{transform:translate(20px)}.fx-line>em{font-style:normal;font:600 14px/18px var(--font-ui);color:var(--text-2);background:#1a241c;border-radius:999px;padding:2px 8px}.fx-line.is-gold,.is-gold{color:var(--gold)}.fx-k{color:var(--text-2);font:500 14px/18px var(--font-ui);margin:0 0 8px;display:block}.fx-chips{border-radius:18px;padding:12px}.fx-chips>div{flex-wrap:wrap;gap:8px;display:flex}.fx-chips button{border:1px solid var(--border-strong);min-height:48px;color:var(--text);font:600 16px/20px var(--font-ui);background:0 0;border-radius:999px;padding:0 16px}.fx-chips button[aria-pressed=true]{border-color:var(--gold);color:var(--gold)}.fx-note{border-radius:18px;gap:12px;min-height:96px;padding:12px 14px;display:flex}.fx-note span{color:var(--text-2);font:500 16px/20px var(--font-ui);flex:none}.fx-note textarea{min-height:72px;color:var(--text);font:600 16px/22px var(--font-ui);resize:vertical;background:0 0;border:0;flex:1}.fx-step{border-radius:18px;align-items:center;gap:8px;min-height:64px;padding:8px 12px;display:flex}.fx-step>span{font:500 16px/20px var(--font-ui);flex:1}.fx-step>b{text-align:center;min-width:72px;font:600 18px/22px var(--font-serif)}.fx-step button,.fx-total button{border:1px solid var(--border-strong);width:48px;height:48px;color:var(--gold);font:600 22px/22px var(--font-ui);background:#1a241c;border-radius:14px}.fx-total{justify-content:space-between;align-items:center;gap:8px;min-height:56px;display:flex}.fx-total>b{font:600 44px/48px var(--font-serif)}.fx-total small{font:500 18px/22px var(--font-serif);color:var(--text-2)}.fx-total>span{color:var(--gold);font:600 16px/20px var(--font-ui);align-items:center;gap:4px;display:flex}.fx-total button{background:0 0;border:0}.fx-row,.fx-valve{border-radius:18px;align-items:center;gap:10px;min-height:72px;padding:10px 14px;display:flex}.fx-row b,.fx-valve b,.fx-issue b{font:600 16px/20px var(--font-ui)}.fx-valve>i{border-radius:4px;flex:none;align-self:stretch;width:4px;min-height:36px}.fx-valve em,.fx-row>em{text-align:right;color:var(--text);font-style:normal;font:600 14px/18px var(--font-ui);flex-direction:column;display:flex}.fx-row>em{color:var(--gold);font-size:16px}.fx-valve em b{font:600 20px/22px var(--font-serif)}.fx-valve em .is-up{color:var(--live)}.fx-dashed,.fx-quiet,.fx-danger{width:100%;min-height:56px;font:600 16px/20px var(--font-ui);border-radius:18px}.fx-dashed{color:var(--gold);background:0 0;border:1px dashed #e0b84c99}.fx-quiet{border:1px solid var(--border);color:var(--text-2);background:#101710}.fx-danger{border:1px solid var(--dead);color:var(--dead-text);background:#2a1412}.fx-dot{background:var(--dead);border-radius:99px;width:8px;height:8px;margin-right:6px;display:inline-block}.fx-live{align-items:baseline;gap:8px;margin:0;padding:14px 14px 4px;display:flex}.fx-live>b{font:600 40px/44px var(--font-serif)}.fx-live>span{text-align:right;color:var(--text-2);font:500 14px/18px var(--font-ui);margin-left:auto}.fx-barline{background:#1a241c;border-radius:99px;height:8px;margin:10px 14px;display:flex;overflow:hidden}.fx-barline i{height:100%;display:block}.fx-barline .is-live{background:var(--live)}.fx-barline .is-dead{background:var(--dead)}.fx-barline .is-young{background:var(--young)}.fx-barline .is-stunted{background:var(--stunted)}.fx-quad{grid-template-columns:1fr 1fr;gap:8px;padding:8px 12px 12px;display:grid}.fx-quad p{min-height:48px;font:500 14px/18px var(--font-ui);background:#1a241c;border-radius:14px;align-items:center;gap:8px;margin:0;padding:0 12px;display:flex}.fx-quad b{font:600 18px/22px var(--font-serif);margin-left:auto}.fx-split{justify-content:space-between;align-items:center;gap:8px;display:flex}.fx-body h2,.fx-split h2{color:var(--gold);font:600 20px/24px var(--font-serif);margin:4px 0 0}.fx-link{min-height:48px;color:var(--gold);font:600 16px/20px var(--font-ui);background:0 0;border:1px solid #e0b84c8c;border-radius:14px;padding:0 14px}.fx-issue{border-radius:18px;align-items:center;gap:10px;min-height:72px;padding:10px 12px;display:flex}.fx-issue em{border:1px solid var(--border-strong);font-style:normal;font:600 14px/16px var(--font-ui);color:var(--text-2);border-radius:999px;padding:6px 10px}.fx-issue em.is-disease{color:#e0873a;border-color:#e0873a}.fx-issue em.is-spray{color:#5aa2f0;border-color:#5aa2f0}.fx-issue em.is-pest{color:#e36a61;border-color:#e36a61}.fx-issue em.is-water{color:#3bb2cd;border-color:#3bb2cd}.fx-issue time{color:var(--text-2);font:500 14px/18px var(--font-ui);flex:none}.fx-flow{grid-template-columns:1fr auto;grid-template-areas:\"label num\"\"meta num\";align-items:center;gap:4px 12px;padding:14px 16px;display:grid}.fx-flow>span{color:var(--text-2);font:500 14px/18px var(--font-ui);grid-area:label}.fx-flow>b{color:var(--gold);font:600 40px/44px var(--font-serif);grid-area:num;position:static}.fx-flow small{color:var(--text-2);font:400 14px/18px var(--font-ui);grid-area:meta;margin:0;display:block}.fx-line>b.is-gold{color:var(--gold)}.fx-next{color:var(--gold);font:600 22px/28px var(--font-serif);padding:4px 14px 10px;display:block}.fx-plan{text-align:center;color:var(--text-2);font:500 14px/20px var(--font-ui);margin:0}.fx-days{gap:4px;display:flex}.fx-days button{border:1px solid var(--border-strong);min-width:0;min-height:48px;color:var(--text);font:600 14px/16px var(--font-ui);background:#101710;border-radius:14px;flex:1;padding:0}.fx-days button[aria-pressed=true]{border-color:var(--gold);color:var(--gold)}.fx-stats{grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;display:grid}.fx-stats.is-four{grid-template-columns:1fr 1fr}.fx-picks{grid-template-columns:1fr 1fr;gap:8px;display:grid}.fx-picks label{min-height:56px;color:var(--text-2);font:500 16px/20px var(--font-ui);background:#101710;border:1px solid #e0b84c52;border-radius:18px;justify-content:space-between;align-items:center;gap:8px;padding:0 12px;display:flex}.fx-picks select{min-width:0;min-height:48px;color:var(--text);font:600 16px/20px var(--font-ui);background:0 0;border:0;flex:1}.fx-stats p{background:#101710;border:1px solid #e0b84c47;border-radius:16px;flex-direction:column;justify-content:center;align-items:center;gap:4px;min-height:76px;margin:0;display:flex}.fx-stats span{color:var(--text-2);font:500 14px/16px var(--font-ui);text-align:center}.fx-stats b{font:600 22px/26px var(--font-serif)}.fx-triple{text-align:center;grid-template-columns:repeat(3,1fr);padding:4px 8px 12px;display:grid}.fx-triple b{color:var(--gold);font:600 26px/30px var(--font-serif);display:block}.fx-triple span,.fx-head{color:var(--text-2);font:500 14px/18px var(--font-ui)}.fx-year{color:var(--text-2);font:500 14px/18px var(--font-ui);margin:0;padding:12px 14px 0}.fx-stage{color:var(--gold);font:600 28px/32px var(--font-serif);padding:0 14px 8px;display:block}.fx-card>span:last-child{text-align:right;color:var(--text-2);font:500 14px/18px var(--font-ui);padding:0 14px 12px}.fx-add-row{width:100%;min-height:64px;color:var(--text);font:600 18px/22px var(--font-ui);text-align:left;background:#152016;border:1px solid #e0b84c47;border-radius:16px;align-items:center;gap:12px;margin-bottom:8px;padding:8px 12px;display:flex}.fx-add-row i{width:44px;height:44px;color:var(--gold);border:1px solid #e0b84c73;border-radius:12px;flex:none;place-items:center;display:grid}.fx-add-row span{flex:1}.fx-role{min-height:40px;color:var(--gold);font:600 14px/18px var(--font-ui);background:0 0;border:1px solid #e0b84c80;border-radius:999px;padding:0 12px}.fx-datechip{color:#3bb2cd;font-style:normal;font:600 14px/16px var(--font-ui);border:1px solid #3bb2cd;border-radius:999px;padding:8px 10px}.fx-body>p{font:400 16px/24px var(--font-ui);margin:0}button.fx-line{width:100%;color:var(--gold);background:0 0}.fx-card .fx-chips{background:0 0;border:0;padding:8px 12px 12px}.fx-titles{flex-direction:column;min-width:0;display:flex}.fx-titles h1{color:var(--gold);font:600 28px/32px var(--font-serif);margin:0}.fx-titles small{color:var(--text-2);font:500 14px/18px var(--font-ui)}.fx-action{min-height:48px;color:var(--gold);font:600 16px/20px var(--font-ui);background:0 0;border:0;margin-left:auto;padding:0 12px}.fx-sample{color:var(--text-2);font-style:normal;font:500 12px/16px var(--font-ui);letter-spacing:.04em}.fx-picker b{color:var(--gold);font:600 18px/22px var(--font-serif)}.fx-hubbar{width:100%;margin:8px 0 0}.fx-hubchips{background:0 0;border:0;padding:6px 0 0}.fx-hubchips em{border:1px solid var(--border-strong);min-height:32px;font-style:normal;font:600 14px/18px var(--font-ui);border-radius:999px;align-items:center;gap:6px;padding:0 10px;display:inline-flex}.fx-hubchips i{border-radius:99px;width:8px;height:8px;display:inline-block}.fx-minimap{pointer-events:none;background:#0c120e;border:1px solid #e0b84c52;border-radius:18px;width:100%;height:170px;display:block}.fx-mapbtn{width:100%;min-height:56px;color:var(--gold);font:600 16px/20px var(--font-ui);background:0 0;border:1px solid #e0b84cb3;border-radius:18px;justify-content:center;align-items:center;gap:8px;display:flex}.fx-pair{grid-template-columns:1fr 1fr;gap:8px;display:grid}.fx-pair .btn{min-height:48px}.fx-itable{padding:4px 0 8px}.fx-ihead,.fx-irow{grid-template-columns:64px 72px 1fr 1.2fr;align-items:center;gap:6px;min-height:40px;margin:0;padding:6px 12px;display:grid}.fx-ihead{color:var(--text-2);font:500 14px/18px var(--font-ui)}.fx-irow{width:100%;color:var(--text);text-align:left;font:500 14px/18px var(--font-ui);background:0 0;border-top:1px solid #ffffff0f}.fx-irow b{font:600 14px/18px var(--font-ui)}.fx-irow .is-spray{color:var(--gold)}.fx-irow .is-disease{color:#e0873a}.fx-irow .is-pest{color:var(--dead-text)}.fx-irow .is-water{color:#3bb2cd}.fx-spark{width:100%;height:64px;padding:0 8px 8px;display:block}.fx-readout{background:#101710;border:1px solid #e0b84c52;border-radius:18px;justify-content:center;align-items:baseline;gap:8px;min-height:96px;margin:0;display:flex}.fx-readout b{color:var(--gold);font:600 56px/64px var(--font-serif)}.fx-readout small{color:var(--text-2);font:500 18px/24px var(--font-ui)}.fx-keys{grid-template-columns:repeat(3,1fr);gap:8px;display:grid}.fx-keys button{min-height:64px;color:var(--text);font:500 28px/32px var(--font-serif);background:#101710;border:1px solid #e0b84c47;border-radius:16px}.fx-laborhead{align-items:center;gap:8px;display:flex}.fx-laborhead .fx-segs{flex:1}.fx-filter{width:48px;height:48px;color:var(--gold);background:#101710;border:1px solid #e0b84c52;border-radius:16px;flex:none}.fx-legend{color:var(--text-2);font:500 14px/18px var(--font-ui);flex-wrap:wrap;gap:8px 12px;margin:0;padding:0 14px 12px;display:flex}.fx-legend i,.fx-tick{border-radius:99px;width:8px;height:8px;display:inline-block}.fx-dayhead{color:var(--text);font:600 16px/20px var(--font-ui);justify-content:space-between;align-items:center;margin:4px 0 0;display:flex}.fx-dayhead b{color:var(--gold)}.fx-cal{background:#101710;border:1px solid #e0b84c52;border-radius:18px;grid-template-columns:repeat(7,1fr);gap:4px;padding:8px;display:grid}.fx-cal>span{text-align:center;min-height:28px;color:var(--text-2);font:500 12px/16px var(--font-ui)}.fx-cal button{min-height:48px;color:var(--text);font:600 14px/16px var(--font-ui);background:0 0;border:1px solid #0000;border-radius:12px;flex-direction:column;justify-content:center;align-items:center;gap:2px;display:flex}.fx-cal button.is-on{border-color:var(--gold);color:var(--gold)}.fx-cal i{gap:2px;height:6px;display:flex}.fx-cal i b{border-radius:99px;width:4px;height:4px}.fx-body>.fx-year{color:var(--text);justify-content:center;align-items:center;gap:8px;margin:0;padding:0;display:flex}.fx-body>.fx-year>b{color:var(--text);font:600 28px/32px var(--font-serif)}.fx-body>.fx-year>button{width:48px;height:48px;color:var(--gold);background:0 0;border:0}.fx-months{overscroll-behavior-x:contain;box-sizing:border-box;scrollbar-width:none;flex:0 0 48px;align-items:center;gap:8px;width:100%;min-width:0;height:48px;min-height:48px;max-height:48px;padding:0;scroll-padding-inline:12px;display:flex;overflow:auto hidden}.fx-months::-webkit-scrollbar{height:0;display:none}.fx-months:before,.fx-months:after{content:\"\";flex:0 0 12px;height:1px}.fx-months button{border:1px solid var(--border-strong);width:48px;height:48px;min-height:48px;color:var(--text);font-family:var(--font-ui);background:0 0;border-radius:999px;flex:none;justify-content:center;align-items:center;padding:0;font-size:14px;font-weight:600;line-height:16px;display:inline-flex}.fx-months button[aria-pressed=true]{border-color:var(--gold);background:var(--gold);color:var(--on-gold)}.fx-wxrow{min-height:40px;color:var(--text);font:500 14px/18px var(--font-ui);border-top:1px solid #ffffff0f;grid-template-columns:52px 22px 36px 1fr 36px 44px;align-items:center;gap:6px;margin:0;padding:4px 12px;display:grid}.fx-wxrow:first-child{border-top:0}.fx-wxrow svg{color:var(--gold)}.fx-wxrow i{background:#243028;border-radius:99px;height:6px;display:block;position:relative}.fx-wxrow i em{background:linear-gradient(90deg,#5fa85a,#e0b84c);border-radius:99px;position:absolute;top:0;bottom:0}.fx-wxrow em.is-rain{color:#3bb2cd;font-style:normal}.fx-swatches{align-items:center;gap:10px;display:flex}.fx-swatches button{border:2px solid #0000;border-radius:99px;width:32px;height:32px;min-height:32px;padding:0}.fx-swatches button[aria-pressed=true]{border-color:var(--text);box-shadow:0 0 0 2px var(--gold)}.fx-hold{display:contents}.fx-hold.is-off{display:none}.area-banner{border:1px solid var(--gold);min-width:0;height:44px;color:var(--text);font:600 14px/18px var(--font-ui);background:#121a14f0;border-radius:999px;flex:1;align-items:center;gap:8px;padding:0 8px 0 12px;display:flex}.area-banner b{color:var(--gold);text-overflow:ellipsis;white-space:nowrap;overflow:hidden}.area-banner button{width:36px;height:36px;color:var(--text);background:0 0;border:0;border-radius:99px;place-items:center;margin-left:auto;display:grid}.area-mark{border-radius:2px;flex:none;width:22px;height:8px}.area-mark.is-line{background:var(--gold);height:3px}.area-mark.is-zig{background:repeating-linear-gradient(90deg,#3bb2cd 0 8px,#0000 8px 12px);height:3px}.map-dock.is-area{height:72px}.area-save{background:var(--gold);min-width:112px;height:52px;color:var(--on-gold);font:600 16px/20px var(--font-ui);border:0;border-radius:999px;margin-left:auto}.nf-screen{z-index:30;background:var(--bg);padding-bottom:calc(var(--tabbar-h) + var(--safe-bottom));flex-direction:column;display:flex;position:fixed;inset:0}.nf-dots{gap:6px;margin-left:auto;padding-right:12px;display:flex}.nf-dots i{background:#3a4a3e;border-radius:99px;width:8px;height:8px}.nf-dots i.is-on{background:var(--gold)}.nf-grid{grid-template-columns:1fr 1fr;gap:8px;display:grid}.nf-step{background:#101710;border:1px solid #e0b84c52;border-radius:18px;flex-direction:column;justify-content:center;align-items:center;gap:6px;min-height:96px;padding:8px;display:flex}.nf-step span{color:var(--text-2);font:500 14px/18px var(--font-ui)}.nf-step b{font:600 28px/32px var(--font-serif)}.nf-step div{align-items:center;gap:8px;display:flex}.nf-step b{text-align:center;min-width:40px}.nf-step button{border:1px solid var(--border-strong);width:48px;height:48px;color:var(--gold);font:600 22px/22px var(--font-ui);background:#1a241c;border-radius:14px}.nf-preview-wrap{background:#101710;border:1px solid #e0b84c52;border-radius:18px;overflow:hidden}.nf-preview{width:100%;height:180px;display:block}.nf-sum{min-height:48px;font:600 14px/18px var(--font-ui);border-top:1px solid #ffffff0f;justify-content:center;align-items:center;gap:6px;margin:0;display:flex}.nf-sum b{color:var(--gold)}.nf-cap{text-align:center;color:var(--text-2);font:500 14px/18px var(--font-ui);margin:0}.nf-recap{background:#101710;border:1px solid #e0b84c73;border-radius:18px;padding:14px}.nf-recap b{color:var(--gold);font:600 22px/26px var(--font-serif);display:block}.nf-recap span{color:var(--text-2);font:500 14px/18px var(--font-ui)}.fx-card>.fx-step{background:0 0;border:0;border-top:1px solid #ffffff0f;border-radius:0}.fx-card>.fx-step:first-child{border-top:0}.fx-itable.is-3 .fx-ihead,.fx-itable.is-3 .fx-irow{grid-template-columns:1.1fr .8fr .9fr}.fx-itable.is-chem .fx-ihead,.fx-itable.is-chem .fx-irow{grid-template-columns:1.15fr .7fr .7fr .7fr}.fx-stagecard{justify-content:space-between;align-items:flex-end;gap:12px;padding:14px 16px;display:flex}.fx-stagecard span{color:var(--text-2);font:500 14px/18px var(--font-ui)}.fx-stagecard b{color:var(--gold);font:600 32px/36px var(--font-serif);display:block}.fx-stagecard em{text-align:right;color:var(--text);font-style:normal;font:500 14px/18px var(--font-ui)}.fx-stagecard small{color:var(--text-2);font:500 14px/18px var(--font-ui);display:block}.fx-chips .fx-chip{border:1px solid var(--border-strong);min-height:40px;color:var(--text);font:600 14px/18px var(--font-ui);border-radius:999px;align-items:center;padding:0 14px;display:inline-flex}.fx-pin{z-index:2;margin-top:auto;position:sticky;bottom:8px}.fx-split span{color:var(--text-2);font:500 14px/18px var(--font-ui)}@keyframes pulse{50%{opacity:.5}}button,[role=button]{cursor:pointer}.map-dock,.map-dock button,.walk-tile,.walk-skip,.walk-prev,.walk-dir button{touch-action:manipulation}.fv-build{color:#8a8478;letter-spacing:.04em;margin:10px 16px 6px;font-size:11px}.lh-sheet.fv-sheet{background:#101710;height:calc(100dvh - 10px);max-height:calc(100dvh - 10px)}.lh-head{flex:none;justify-content:space-between;align-items:center;gap:8px;min-height:48px;padding:0 4px 4px 16px;display:flex}.lh-head h2{color:var(--gold);font:600 22px/28px var(--font-serif);margin:0}.lh-head-side{align-items:center;display:flex}.lh-delete{width:auto;height:48px;min-height:48px;color:var(--dead-text);font:600 15px/20px var(--font-ui);background:0 0;border:0;flex:none;padding:0 8px}.lh-body{gap:10px;padding-top:8px}.lh-cats{grid-template-columns:repeat(4,1fr);gap:8px;display:grid}.lh-cat{border:1px solid var(--border);height:72px;min-height:72px;color:var(--text);font:500 12px/14px var(--font-ui);background:#141c16;border-radius:16px;flex-direction:column;flex:none;justify-content:center;align-items:center;gap:6px;padding:8px 2px;display:flex}.lh-cat svg{width:22px;height:22px;color:var(--text-2)}.lh-cat.is-on{background:var(--gold);border-color:var(--gold);color:var(--on-gold)}.lh-cat.is-on svg{color:var(--on-gold)}.lh-task-empty{border:1.5px dashed var(--border-strong);min-height:64px;color:var(--text-3);font:500 16px/22px var(--font-ui);border-radius:16px;place-items:center;display:grid}.lh-picks,.lh-chips,.lh-date,.lh-valve{flex-wrap:wrap;align-items:center;gap:8px;display:flex}.lh-picks button,.lh-chips button,.lh-date button,.lh-valve button,.lh-other-btn,.lh-note,.lh-step>button,.lh-box{min-height:48px}.lh-picks button,.lh-date button,.lh-valve button{border:1px solid var(--border-strong);width:auto;height:48px;min-height:48px;color:var(--text);font:600 15px/20px var(--font-ui);background:#141c16;border-radius:999px;flex:none;padding:0 14px}.lh-date{position:relative}.lh-date button{flex:1}.lh-chips button{border:1px solid var(--border-strong);height:48px;color:var(--text);font:600 16px/20px var(--font-ui);background:#141c16;border-radius:14px;flex:1}.lh-picks button.is-on,.lh-chips button.is-on,.lh-date button.is-on,.lh-valve button.is-on{background:var(--gold);border-color:var(--gold);color:var(--on-gold)}.lh-other-btn,.lh-note{border:1.5px solid var(--border-strong);width:100%;height:48px;color:var(--text);font:500 16px/22px var(--font-ui);background:0 0;border-radius:14px;flex:none;justify-content:center;align-items:center;gap:8px;display:flex}.lh-note{color:var(--text-2);border-style:dashed}.lh-other{border:1.5px solid var(--gold);min-height:48px;color:var(--gold);background:#141c16;border-radius:14px;align-items:center;gap:8px;padding:0 14px;display:flex}.lh-other svg{flex:none;width:18px;height:18px}.lh-other input{min-width:0;height:46px;color:var(--text);font:500 16px/22px var(--font-ui);background:0 0;border:0;outline:none;flex:1}.lh-step{align-items:center;gap:8px;display:flex}.lh-step>button:not(.lh-box){border:1.5px solid var(--border-strong);width:48px;height:48px;color:var(--text);font:400 24px/24px var(--font-ui);background:0 0;border-radius:999px;flex:none}.lh-box{border:1.5px dashed var(--border-strong);width:auto;height:48px;color:var(--text-3);font:600 18px/24px var(--font-ui);background:0 0;border-radius:14px;flex:1;justify-content:center;align-items:center;gap:3px;display:flex;position:relative}.lh-box.has-value{color:var(--text);border-style:solid;border-color:#cbb56a}.lh-box.is-open{border-color:var(--gold)}.lh-box small{font:500 14px/18px var(--font-ui);color:var(--text-2)}.lh-box .lh-key{width:18px;height:18px;color:var(--text-2);position:absolute;right:12px}.lh-valve>span{color:var(--text-3);font:500 12px/16px var(--font-ui);margin-right:2px}.lh-valve button i{border-radius:99px;width:8px;height:8px;margin-right:6px;display:inline-block}.lh-date button.is-quiet{border-color:var(--border);color:var(--gold);background:0 0}.lh-date button{align-items:center;gap:6px;display:inline-flex}.lh-date-input{opacity:0;pointer-events:none;width:1px;height:1px;position:absolute}.lh-note-field{border:1.5px solid var(--gold);width:100%;min-height:88px;color:var(--text);resize:none;font:500 16px/22px var(--font-ui);background:#141c16;border-radius:14px;outline:none;padding:12px 14px}.lh-foot{background:#101710;flex:none;align-items:stretch;gap:10px;padding:8px 16px 12px;display:flex}.lh-again{border:1.5px solid var(--gold);width:118px;height:56px;min-height:56px;color:var(--gold);font:600 13px/16px var(--font-ui);background:0 0;border-radius:14px;flex:0 0 118px;padding:0 8px}.lh-save{background:var(--gold);width:auto;height:56px;min-height:56px;color:var(--on-gold);font:600 17px/24px var(--font-ui);border:0;border-radius:14px;flex:1}.lh-again:disabled{color:#6d7a70;opacity:1;background:0 0;border-color:#2a3a2e}.lh-save:disabled{color:#6d7a70;opacity:1;background:#24302a}.lh-keypad{padding:4px 16px calc(12px + var(--safe-bottom));background:#101710;flex:none;grid-template-columns:repeat(3,1fr);gap:8px;display:grid}.lh-keypad button{height:56px;min-height:52px;color:var(--text);font:500 22px/28px var(--font-ui);background:#1c2820;border:0;border-radius:12px;place-items:center;display:grid}.lh-keypad svg{width:22px;height:22px}.lh-ask{z-index:60}.lh-sheet.is-keypad .lh-cats,.lh-sheet.is-keypad .lh-tasks{display:none}.lh-cat[data-cat=canopy]:not(.is-on) svg{color:#5fa85a}.lh-cat[data-cat=irrigation]:not(.is-on) svg{color:#5aa2f0}.lh-cat[data-cat=pest]:not(.is-on) svg{color:#e0873a}.lh-cat[data-cat=harvest]:not(.is-on) svg{color:#9a7be0}.lh-note{justify-content:flex-start;padding-left:14px}.login-page .login-card{flex-direction:column;align-items:stretch;gap:12px;width:min(440px,100%);margin:0 auto;padding:48px 16px 24px;display:flex}.login-page .btn{width:100%}.login-page .eyebrow{display:block}.app-shell.is-field{--map-bars-h:72px}.app-shell.is-field.is-bars-mid{--map-bars-h:168px}.app-shell.is-field.is-bars-tall{--map-bars-h:200px}.app-shell.is-field.is-bars-area{--map-bars-h:148px}.fx-proj-wrap{flex-direction:column;gap:8px;display:flex}.fx-proj-head{align-items:center;gap:8px;display:flex}.fx-proj-head span{color:#a2afa3;font:700 11px/14px var(--font-ui);letter-spacing:.06em;text-transform:uppercase;flex:1}.fx-proj-head button,.fx-proj-head em{color:#e0b84c;font:700 12px/16px var(--font-ui)}.fx-proj-head button{background:#e0b84c24;border:1px solid #e0b84c73;border-radius:999px;padding:4px 11px}.fx-proj-empty{color:#a2afa3;border:1px dashed #354739;border-radius:12px;margin:0;padding:12px;font-size:13px}.fx-proj-grid{grid-template-columns:1fr 1fr;gap:8px;display:grid}.fx-proj-grid.is-compact{grid-template-columns:repeat(2,minmax(0,1fr))}.fx-proj-card{text-align:left;color:#f2f5f0;background:#101710;border:1px solid #253227;border-left-width:3px;border-radius:14px;flex-direction:column;gap:6px;padding:10px 12px;display:flex;position:relative}.fx-proj-top{align-items:center;gap:6px;min-width:0;display:flex}.fx-proj-top b{text-overflow:ellipsis;white-space:nowrap;min-width:0;font-size:16px;overflow:hidden}.fx-proj-top strong{color:#a2afa3;white-space:nowrap;margin-left:auto;font-size:13px}.fx-proj-top strong i{color:#e0b84c;font-style:normal}.fx-catpill{border:1px solid;border-radius:999px;align-items:center;gap:4px;padding:1px 7px;font-size:11px;font-style:normal;display:inline-flex}.fx-catpill i,.fx-proj-bot small i{border-radius:99px;width:7px;height:7px;display:inline-block}.fx-proj-bar{background:#1a241c;border-radius:999px;height:5px;overflow:hidden}.fx-proj-bar i{border-radius:inherit;height:100%;display:block}.fx-proj-bot{color:#a2afa3;align-items:center;gap:8px;font-size:12px;display:flex}.fx-proj-bot em{color:#e0b84c;white-space:nowrap;background:#e0b84c29;border:1px solid #e0b84c80;border-radius:999px;margin-left:auto;padding:3px 8px;font-style:normal;font-weight:700}.fx-proj-edit{color:#6e7d70;align-self:flex-start;font-size:10px;text-decoration:underline}.fx-home-split{grid-template-columns:1fr 1fr;gap:8px;display:grid}.fx-problem,.fx-recent{text-align:left;width:100%;color:inherit;background:0 0;border:0;align-items:center;gap:8px;padding:6px 0;display:flex}.fx-problem b,.fx-recent b{font-size:13px;display:block}.fx-problem small,.fx-recent small,.fx-quiet{color:#6e7d70;font-size:11px}.fx-recent i{border-radius:4px;align-self:stretch;width:4px}.fx-recent em{margin-left:auto;font-style:normal;font-weight:700}.fx-fab{right:16px;bottom:calc(72px + var(--safe-bottom));z-index:20;color:#15120a;background:linear-gradient(#d8b546,#b99329);border:0;border-radius:999px;width:52px;height:52px;font-size:28px;position:fixed}.fx-post-sheet,.fx-upload-sheet{color:#f2f5f0;background:#101710;max-height:min(92dvh,760px)}.fx-post-head{align-items:center;gap:8px;padding:0 12px 8px;display:flex}.fx-post-head h2{margin:0;font-size:20px}.fx-post-head small{color:#a2afa3;font-size:12px}.fx-post-close{color:#e0b84c;background:0 0;border:0;margin-left:auto;font-weight:700}.fx-proj-pill{border:1px solid;border-radius:999px;padding:2px 8px;font-size:12px}.fx-post-body{flex-direction:column;gap:8px;padding-bottom:12px;display:flex}.fx-post-logged{text-align:right;color:#a2afa3;letter-spacing:.04em;margin:0;font-size:11px}.fx-pills{flex-wrap:wrap;gap:6px;display:flex}.fx-pills button{color:#f2f5f0;background:#121a14;border:1px solid #354739;border-radius:999px;padding:6px 10px;font-size:12px}.fx-pills button[aria-pressed=true]{color:#e0b84c;background:#e0b84c29;border-color:#e0b84c;font-weight:700}.fx-pills.is-muted{opacity:.45;pointer-events:none}.fx-cat-grid{grid-template-columns:repeat(4,minmax(0,1fr));gap:8px;display:grid}.fx-cat-grid button{color:#f2f5f0;background:#121a14;border:1px solid #253227;border-radius:12px;flex-direction:column;justify-content:center;align-items:center;gap:4px;min-height:64px;font-size:12px;display:flex}.fx-cat-grid button i{border-radius:99px;width:8px;height:8px}.fx-cat-grid button.is-on{border-width:1.5px}.fx-post-split{grid-template-columns:1fr 1fr;gap:8px;display:grid}.fx-stepper,.fx-field input,.fx-post-split input{color:#f2f5f0;background:#121a14;border:1px solid #354739;border-radius:12px;align-items:center;gap:6px;width:100%;min-height:44px;padding:0 8px;display:flex}.fx-stepper input,.fx-field input,.fx-post-split input{color:inherit;background:0 0;border:0;width:100%}.fx-stepper button{color:#f2f5f0;background:#1a241c;border:1px solid #354739;border-radius:8px;width:32px;height:32px}.fx-post-foot{padding:8px 12px calc(10px + var(--safe-bottom));gap:8px;display:flex}.fx-btn-gold,.fx-btn-ghost,.fx-btn-gold-line{border-radius:12px;min-height:46px;padding:0 12px;font-weight:700}.fx-btn-gold{color:#15120a;background:linear-gradient(#d8b546,#b99329);border:0;flex:1}.fx-btn-ghost,.fx-btn-gold-line{color:#e0b84c;background:#e0b84c1a;border:1.5px solid #e0b84c}.fx-text-danger{color:#e36a61;text-align:left;background:0 0;border:0}.fx-toast{color:#7fd07a;margin:0}.fx-labor-bar{align-items:center;gap:8px;display:flex}.fx-labor-bar h1{text-align:center;flex:1;font-size:16px}.fx-labor-bar .is-ok{color:#5fa85a}.fx-labor-sub{color:#a2afa3;justify-content:space-between;gap:8px;margin:0;font-size:12px;display:flex}.fx-labor-sub b{color:#e0b84c}.fx-labor-actions{grid-template-columns:1fr 1fr;gap:10px;display:grid}.fx-labor-sum .fx-sum-head{flex-wrap:wrap;align-items:center;gap:6px;display:flex}.fx-cat-legend{grid-template-columns:repeat(4,minmax(0,1fr));gap:4px;display:grid}.fx-cat-legend button{color:#a2afa3;background:0 0;border:0;align-items:center;gap:4px;padding:2px 0;font-size:11px;display:flex}.fx-cat-legend i{border-radius:99px;width:8px;height:8px}.fx-cat-legend .is-on{color:#e0b84c}.fx-log-head,.fx-log-row{align-items:center;gap:8px;display:flex}.fx-log-head{color:#a2afa3;letter-spacing:.06em;text-transform:uppercase;font-size:11px}.fx-log-head span{margin-left:auto}.fx-log-row{text-align:left;color:#f2f5f0;background:#101710;border:1px solid #253227;border-radius:12px;width:100%;min-height:54px;padding:10px 12px}.fx-log-row>i{border-radius:4px;align-self:stretch;width:4px}.fx-log-date{width:44px}.fx-log-date b,.fx-log-mid b{display:block}.fx-log-date small,.fx-log-mid small{color:#6e7d70;font-size:11px}.fx-log-mid{flex:1;min-width:0}.fx-log-mid em{color:#e0b84c;border:1px solid #e0b84c80;border-radius:999px;margin-left:6px;padding:0 6px;font-size:11px;font-style:normal}.fx-log-mid small i{border-radius:99px;width:8px;height:8px;margin-right:4px;display:inline-block}.fx-valve-chip{color:#3ec4d8;background:#3ec4d824;border:1px solid #3ec4d873;border-radius:999px;margin-left:6px;padding:0 6px;font-style:normal}.fx-drop{background:#e0b84c0f;border:1.5px dashed #e0b84c8c;border-radius:12px;flex-wrap:wrap;align-items:center;gap:8px;padding:12px;display:flex}.fx-drop input{display:none}.fx-drop b,.fx-drop small{display:block}.fx-map-chips{flex-wrap:wrap;gap:6px;display:flex}.fx-map-chips span{border:1px solid #354739;border-radius:8px;padding:4px 8px;font-size:11px}.fx-preview{flex-direction:column;gap:4px;max-height:240px;font-size:12px;display:flex;overflow:auto}.fx-preview>div{grid-template-columns:52px 1.4fr .8fr 40px .7fr;align-items:center;gap:4px;display:grid}.fx-preview .is-bad{opacity:.55}.fx-valid{color:#7fd07a;background:#5fa85a1f;border:1px solid #5fa85a66;border-radius:10px;margin:0;padding:8px 10px}.is-ok{color:#5fa85a}.fx-proj-actions{flex-wrap:wrap;gap:6px;margin-top:2px;display:flex}.fx-proj-post,.fx-done-post-btn{color:#e2b857;background:#c89b3c21;border:1px solid #c89b3c61;border-radius:999px;padding:4px 10px;font-size:11.5px;font-weight:600}.fx-proj-finish,.btn-done-line{color:#9ec488;background:#7fa36b24;border:1px solid #7fa36b6b;border-radius:999px;padding:4px 10px;font-size:12px;font-weight:600}.fx-proj-edit{color:#c7c3b8;background:#232a22;border:1px solid #333d31;border-radius:999px;padding:4px 9px;font-size:11.5px;font-weight:600;text-decoration:none}.fx-proj-meta{color:#a2afa3;flex-wrap:wrap;align-items:center;gap:6px;font-size:12px;display:flex}.fx-proj-notes{color:#a2afa3;font-size:12px}.fx-lifecycle{color:#a2afa3;margin:0;font-size:12px}.fx-done-list{flex-direction:column;gap:8px;display:flex}.fx-done-card{background:#181d17d1;border:1px solid #2b3329;border-radius:12px;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:10px;padding:11px 12px;display:flex}.fx-done-copy{flex-direction:column;flex:1;gap:2px;min-width:0;display:flex}.fx-done-copy small{color:#a2afa3;font-size:11px}.fx-done-check{color:#7fa36b;background:#7fa36b29;border:1px solid #7fa36b73;border-radius:999px;justify-content:center;align-items:center;width:24px;height:24px;font-size:12px;font-weight:700;display:inline-flex}.fx-done-reopen-btn,.fx-done-edit-btn{color:#c7c3b8;background:#232a22;border:1px solid #333d31;border-radius:999px;padding:4px 9px;font-size:11.5px;font-weight:600}.fx-problem-card{border-left:3px solid #c89b3c;flex-direction:column;gap:4px;padding:8px 0 8px 8px;display:flex}.fx-problem-top,.fx-problem-meta{align-items:center;gap:6px;margin:0;display:flex}.fx-problem-top b{flex:1;font-size:14px}.fx-problem-top small,.fx-problem-meta{color:#a2afa3;font-size:12px}.fx-problem-top i,.fx-problem-meta i{border-radius:99px;width:8px;height:8px}.fx-problem-actions{flex-wrap:wrap;gap:6px;display:flex}.fx-prob-fix-btn{color:#e2b857;background:#c89b3c21;border:1px solid #c89b3c61;border-radius:999px;padding:4px 10px;font-size:12px;font-weight:600}.fx-prob-resolve-btn{color:#9ec488;background:#7fa36b24;border:1px solid #7fa36b6b;border-radius:999px;padding:4px 10px;font-size:12px;font-weight:600}.fx-issue-add-btn{color:#e2b857;background:#c89b3c29;border:1px solid #c89b3c80;border-radius:999px;padding:4px 10px;font-size:12px;font-weight:700}.fx-btn-issue-line{color:#8fd4e2;background:#3ec4d81a;border:1.5px solid #5aa8b8;border-radius:12px;min-height:46px;padding:0 12px;font-weight:700}.fx-check{color:#f2f5f0;align-items:center;gap:8px;font-size:13px;display:flex}.fx-cat-tile{min-height:64px}.fx-export-csv-btn{color:#e2b857;background:#232a22;border:1px solid #333d31;border-radius:999px;margin-left:auto;padding:4px 10px;font-size:11.5px;font-weight:600}.fx-log-mid em.is-done{color:#9ec488;border-color:#7fa36b80}.fx-hub-page .fx-hub-top{align-items:center;gap:8px;display:flex}.fx-hub-search{gap:8px;display:flex}.fx-hub-search input{color:#f2f5f0;background:#121a14;border:1px solid #354739;border-radius:12px;flex:1;min-height:42px;padding:0 12px}.fx-hub-grid{grid-template-columns:1fr 1fr;gap:8px;display:grid}.fx-hub-card{text-align:left;color:#f2f5f0;background:#121612;border:1px solid #253227;border-radius:14px;flex-direction:column;gap:6px;padding:12px;display:flex}.fx-hub-card small{color:#a2afa3}.fx-hub-note{color:#e2b857;margin:0;font-size:12px;font-weight:700}.fx-hub-quick{flex-wrap:wrap;gap:6px;margin-top:4px;display:flex}.fx-hub-quick button{color:#e2b857;background:#232a22;border:1px solid #333d31;border-radius:999px;padding:4px 8px;font-size:11.5px;font-weight:600}.fx-hub-hits{flex-direction:column;gap:4px;display:flex}.fx-hub-hit{text-align:left;width:100%;color:inherit;background:#101710;border:1px solid #253227;border-radius:10px;justify-content:space-between;gap:8px;padding:8px 10px;display:flex}.fx-hub-hit small{color:#a2afa3}.fx-hub-exports{grid-template-columns:1fr 1fr;gap:8px;display:grid}.fx-hub-exports button{color:#e2b857;background:#1b201a;border:1px solid #333d31;border-radius:12px;min-height:42px;font-weight:700}.fx-card-title button{color:inherit;font:inherit;background:0 0;border:0}.scrim.is-open:has([aria-label=\"Sign in to save\"]){z-index:120}.fx-post-sheet{z-index:90}.fx-varietal-row{align-items:center;gap:8px;display:flex}.fx-varietal-row input{flex:1;min-width:0}.fx-pills button i{border-radius:99px;width:8px;height:8px;margin-right:4px;display:inline-block}.tool-slot{flex:1 1 0;min-width:0;height:100%;display:flex;position:relative}.tool-slot>.tool-main{width:100%;height:100%}.box-mini{z-index:2;width:22px;height:16px;color:var(--gold,#e8c24a);background:#0e1410eb;border:1px solid #e8c24a8c;border-radius:999px;justify-content:center;align-items:center;gap:1px;padding:0 2px;display:inline-flex;position:absolute;top:2px;right:2px}.box-mini[aria-pressed=true]{background:var(--gold);color:var(--on-gold)}.map-count{z-index:9;border:1px solid var(--gold);-webkit-backdrop-filter:blur(10px);width:min(272px,100vw - 16px);max-height:calc(100% - 132px);color:var(--text);background:#101710f5;border-radius:16px;flex-direction:column;gap:8px;padding:12px;display:flex;position:absolute;top:56px;right:8px;overflow-y:auto;box-shadow:0 10px 28px #0000008c}.map-count-head{justify-content:space-between;align-items:center;gap:8px;display:flex}.map-count-head strong{color:var(--gold);font:700 15px/18px var(--font-ui);display:block}.map-count-head small{color:var(--text-2);font:500 12px/15px var(--font-ui);display:block}.map-count-close{border:1px solid var(--border-strong);background:var(--surface-2);width:32px;height:32px;min-height:32px;color:var(--text);border-radius:999px;flex:none;place-items:center;padding:0;display:grid}.map-count-totals{background:#e0b84c1f;border:1px solid #e0b84c59;border-radius:12px;flex-direction:column;gap:4px;padding:8px 10px;display:flex}.map-count-hero{justify-content:space-between;align-items:baseline;gap:8px;display:flex}.map-count-hero span{color:var(--text);font:600 13px/16px var(--font-ui)}.map-count-hero b{color:var(--gold);font:700 18px/20px var(--font-ui);font-variant-numeric:tabular-nums}.map-count-sub{color:var(--text-2);font:500 12px/15px var(--font-ui);justify-content:space-between;align-items:baseline;gap:8px;display:flex}.map-count-sub b{color:var(--text);font-variant-numeric:tabular-nums;font-weight:600}.map-count-list,.map-count-groups{flex-direction:column;gap:4px;display:flex}.map-count-groups{border-top:1px solid var(--border);padding-top:6px}.map-count-sect{color:var(--text-2);font:700 11px/14px var(--font-ui);letter-spacing:.05em;text-transform:uppercase}.map-count p{min-height:26px;font:500 13px/16px var(--font-ui);color:var(--text);align-items:center;gap:8px;margin:0;display:flex}.map-count p.is-muted{color:var(--text-2)}.map-count p span{text-overflow:ellipsis;white-space:nowrap;flex:1;min-width:0;overflow:hidden}.map-count p em{color:var(--text-2);font-style:normal;font:500 12px/15px var(--font-ui);font-variant-numeric:tabular-nums}.map-count p b{text-align:right;font-variant-numeric:tabular-nums;min-width:36px;font-weight:700}.map-boxchip{display:none!important}.map-handles{pointer-events:none;z-index:6;touch-action:none;position:absolute;inset:0}.map-handle{pointer-events:auto;touch-action:none;-webkit-user-select:none;user-select:none;z-index:1;background:0 0;border:0;justify-content:center;align-items:center;width:36px;height:36px;padding:0;display:flex;position:absolute}.map-handle.is-nw,.map-handle.is-ne,.map-handle.is-se,.map-handle.is-sw{z-index:2}.map-handle:after{content:\"\";background:var(--gold,#e0b84c);border:2px solid #0b100c;border-radius:999px;width:12px;height:12px;transition:transform .1s;display:block;box-shadow:0 1px 4px #000000a6}.map-handle.is-n:after,.map-handle.is-s:after,.map-handle.is-e:after,.map-handle.is-w:after{width:10px;height:10px}.map-handle:active:after{transform:scale(1.25)}.map-handle.is-n,.map-handle.is-s{cursor:ns-resize}.map-handle.is-e,.map-handle.is-w{cursor:ew-resize}.map-handle.is-nw,.map-handle.is-se{cursor:nwse-resize}.map-handle.is-ne,.map-handle.is-sw{cursor:nesw-resize}.xp{z-index:8;border:1px solid var(--gold);-webkit-backdrop-filter:blur(10px);color:var(--text);background:#101710f5;border-radius:18px;flex-direction:column;gap:8px;padding:12px;display:flex;position:absolute;bottom:68px;left:8px;right:8px}.xp-head{align-items:center;gap:8px;display:flex}.xp-head>span{color:var(--gold);font:700 15px/18px var(--font-ui);flex:1}.xp-back,.xp-review{border:1px solid var(--gold);height:36px;min-height:36px;color:var(--gold);font:600 13px/16px var(--font-ui);background:#e0b84c29;border-radius:999px;padding:0 12px}.xp-x{border:1px solid var(--border-strong);background:var(--surface-2);width:36px;height:36px;min-height:36px;color:var(--text);border-radius:999px;place-items:center;padding:0;display:grid}.xp-seg{grid-template-columns:1fr 1fr;gap:6px;display:grid}.xp-seg button{border:1px solid var(--border-strong);background:var(--surface-2);height:44px;min-height:44px;color:var(--text-2);font:600 14px/16px var(--font-ui);border-radius:12px}.xp-seg button[aria-pressed=true]{border-color:var(--gold);background:var(--gold);color:var(--on-gold)}.xp-count{align-items:center;gap:8px;display:flex}.xp-count>span{font:600 14px/18px var(--font-ui);flex:1}.xp-count>button{border:1px solid var(--border-strong);background:var(--surface-2);width:44px;height:44px;min-height:44px;color:var(--text);font:600 20px/20px var(--font-ui);border-radius:12px}.xp-count>input{border:1px solid var(--border-strong);width:72px;height:44px;color:var(--text);text-align:center;font:600 16px/20px var(--font-ui);background:#0b100c;border-radius:12px}.xp-q{color:var(--gold);font:700 16px/20px var(--font-ui);margin:0}.xp-body,.xp-note,.xp-size,.xp-status{color:var(--text-2);font:500 13px/18px var(--font-ui);margin:0}.area-banner{z-index:9;border:1px solid var(--gold);color:var(--text);font:600 13px/16px var(--font-ui);text-align:center;background:#101710f5;border-radius:14px;padding:8px 12px;position:absolute;top:56px;left:8px;right:8px}.area-save{background:var(--gold);height:44px;min-height:44px;color:var(--on-gold);font:700 14px/18px var(--font-ui);border:0;border-radius:999px;padding:0 16px}.xp-go{background:var(--gold);height:48px;min-height:48px;color:var(--on-gold);font:700 16px/20px var(--font-ui);border:0;border-radius:14px}.swatch-flag-dot{vertical-align:middle;border-radius:999px;width:9px;height:9px;margin-right:5px;display:inline-block;background:#ff8a3d!important}.walk-mode-seg{background:var(--surface-2);border:1px solid var(--border-strong);border-radius:10px;flex:none;gap:2px;height:36px;padding:3px;display:inline-flex}.walk-mode-seg button{color:var(--text-2);font:700 13px/1 var(--font-ui);background:0 0;border:0;border-radius:7px;padding:0 10px}.walk-mode-seg button[aria-pressed=true]{background:var(--gold);color:var(--on-gold)}.flag-action-row{grid-template-columns:2fr 1fr;gap:8px;display:grid}.flag-main-btn{height:54px;color:var(--text);font:700 15px/1 var(--font-ui);background:#ff8a3d2e;border:1.5px solid #ff8a3d;border-radius:12px;justify-content:center;align-items:center;gap:6px;display:inline-flex}.flag-unflag-btn{border:1px solid var(--border-strong);background:var(--surface-2);height:54px;color:var(--text-2);font:600 14px/1 var(--font-ui);border-radius:12px;justify-content:center;align-items:center;display:inline-flex}.flag-unflag-btn:disabled{opacity:.45}.walk-save-report{border:1px solid var(--gold);height:48px;color:var(--gold);font:700 14px/16px var(--font-ui);white-space:nowrap;background:#e0b84c29;border-radius:12px;flex:1;padding:0 12px}.walk-save-report:disabled{opacity:.45}.flag-save-sheet{flex-direction:column;gap:10px;display:flex}.flag-save-top{justify-content:space-between;align-items:center;display:flex}.flag-save-top b{font:700 16px/1.2 var(--font-display);color:var(--gold)}.flag-save-top span{font:600 12.5px/1 var(--font-ui);color:var(--text-2)}.flag-save-input{border:1.5px solid var(--gold);background:var(--surface-2);height:44px;color:var(--text);font:600 15px/1 var(--font-ui);border-radius:10px;width:100%;padding:0 12px}.flag-save-actions{grid-template-columns:1fr 2fr;gap:8px;display:grid}.flag-back-btn{border:1px solid var(--border-strong);background:var(--surface-2);height:46px;color:var(--text-2);font:600 14px/1 var(--font-ui);border-radius:12px}.flag-confirm-btn{border:1px solid var(--gold);background:var(--gold);height:46px;color:var(--on-gold);font:700 15px/1 var(--font-ui);border-radius:12px}.fx-scatter-card{flex-direction:column;gap:8px;display:flex}.fx-scatter-top{justify-content:space-between;align-items:center;display:flex}.fx-scatter-top b{font:700 15px/1.2 var(--font-ui);color:var(--text)}.fx-scatter-top span{font:600 12.5px/1 var(--font-ui);color:var(--text-2)}.fx-scatter-canvas-wrap{border:1px solid var(--border-strong);background:#0b100c;border-radius:12px;flex-direction:column;gap:7px;padding:9px 10px;display:flex}.fx-scatter-meta{justify-content:space-between;align-items:center;display:flex}.fx-scatter-title{font:700 14px/1.2 var(--font-ui);color:var(--gold);align-items:center;gap:4px;display:inline-flex}.fx-scatter-sub{font:600 12px/1 var(--font-ui);color:var(--text-2)}.fx-scatter-svg{background:#080c09;border:1px solid #1f2c21;border-radius:8px;width:100%;height:146px;display:block}.fx-scatter-hist{border-top:1px solid var(--border);font:500 13px/1.2 var(--font-ui);color:var(--text-2);justify-content:space-between;align-items:center;gap:8px;padding-top:6px;display:flex}.fx-scatter-hist b{color:var(--text);font-weight:600}.fx-scatter-btn{border:1px solid var(--border-strong);background:var(--surface-2);height:30px;color:var(--gold);font:600 12px/1 var(--font-ui);white-space:nowrap;border-radius:999px;padding:0 10px}.fx-home .hub-brand:before{content:\"◆ \"}.fx-home .fx-wx-now>b{font-size:52px;line-height:54px}.fx-wx-dot{background:#050505;border-radius:99px;flex:none;width:14px;height:14px;display:inline-block;box-shadow:inset 0 0 0 1px #000,0 0 0 1px #ffffff0a}.fx-home .fx-card-title b{font-size:26px;line-height:30px}.fx-home .fx-counts b{font:600 22px/26px var(--font-serif)}.fx-home .fx-counts span{text-align:center;font-size:12px;line-height:15px}.hb-board{flex-direction:column;gap:8px;display:flex}.fx-home .fx-body{padding-bottom:calc(168px + var(--safe-bottom))}.hb-board>h2{color:var(--text);font:600 26px/32px var(--font-serif);margin:4px 0 0}.hb-k{color:#8d978c;font:600 12px/16px var(--font-ui);letter-spacing:.08em;text-transform:uppercase;margin:8px 0 0}.hb-k b{color:#e07a72;letter-spacing:0;font-weight:700}.hb-empty{color:#8d978c;font:500 15px/1.4 var(--font-ui);margin:6px 0 0}.fx-proj-grid.is-board{grid-template-columns:1fr}.fx-proj-grid.is-board>.hb-swipe{grid-column:1/-1}.hb-swipe{touch-action:pan-y;border-radius:16px;position:relative;overflow:hidden}.hb-swipe.is-menu{z-index:6;overflow:visible}.hb-swipe-discard{color:#fff;width:92px;font:700 13px/1 var(--font-ui);background:#c4453a;border:0;flex-direction:column;justify-content:center;align-items:center;gap:4px;display:flex;position:absolute;top:0;bottom:0;right:0}.hb-card{z-index:1;border-radius:16px;gap:8px;width:100%;padding:12px 14px;transition:transform .16s;position:relative}.hb-card.is-drag{transition:none}.hb-card .fx-proj-top b{font:700 18px/1.2 var(--font-ui)}.hb-more{color:#8d978c;width:36px;height:28px;font:700 16px/1 var(--font-ui);letter-spacing:.08em;background:0 0;border:0;border-radius:8px;margin-left:auto}.hb-hours{align-items:center;gap:8px;display:flex}.hb-hours .fx-proj-bar{flex:1}.hb-hours strong{color:#f4efe4;font:700 15px/1 var(--font-ui);white-space:nowrap}.hb-hours strong em{color:#8d978c;font-style:normal;font-weight:500}.hb-post{color:#e0b84c;height:32px;font:700 13px/1 var(--font-ui);white-space:nowrap;background:0 0;border:1.5px solid #e0b84c;border-radius:999px;padding:0 12px}.hb-menu{z-index:2;background:#1c2620;border:1px solid #ffffff14;border-radius:14px;flex-direction:column;width:168px;padding:6px;display:flex;position:absolute;top:40px;right:10px;box-shadow:0 14px 32px #00000073}.hb-menu button{color:#f2f5f0;height:40px;font:600 15px/1 var(--font-ui);text-align:left;background:0 0;border:0;border-radius:10px;align-items:center;gap:8px;padding:0 10px;display:flex}.hb-menu .is-discard{color:#e07a72;border-top:1px solid #ffffff14;border-radius:0 0 10px 10px}.hb-today{white-space:nowrap;background:#101710;border:1px solid #253227;border-radius:12px;align-items:center;gap:8px;height:34px;padding:0 12px;display:flex;overflow:hidden}.hb-today>b{color:#e0b84c;font:700 11px/1 var(--font-ui);letter-spacing:.08em;flex:none}.hb-today-bit{flex:none;align-items:center;gap:8px;display:inline-flex}.hb-today-bit button{color:#f2f5f0;height:28px;font:600 13px/1 var(--font-ui);white-space:nowrap;background:0 0;border:0;align-items:center;gap:6px;padding:0;display:inline-flex}.hb-today-dot{color:#8d978c}.hb-more-count{color:#8d978c;font-weight:600}.hb-vpill{height:20px;font:600 12px/1 var(--font-ui);background:#121814;border:1px solid;border-radius:999px;align-items:center;gap:4px;padding:0 8px;font-style:normal;display:inline-flex}.hb-vpill i{border-radius:99px;width:7px;height:7px;display:inline-block}.hb-issues{flex-direction:column;gap:8px;display:flex}.hb-issue-card{background:#101710;border:1px solid #253227;border-radius:16px;padding:2px 8px 6px}.hb-issue-row{width:100%;min-height:52px;color:var(--text);text-align:left;background:0 0;border:0;border-top:1px solid #ffffff0f;align-items:center;gap:10px;padding:8px 4px;display:flex}.hb-issue-row:first-child{border-top:0}.hb-issue-ico{color:#e0b84c;background:#3a2a1c;border-radius:8px;flex:none;place-items:center;width:28px;height:28px;display:grid}.hb-issue-row>span{flex-direction:column;flex:1;gap:2px;min-width:0;display:flex}.hb-issue-row b{font:700 15px/1.2 var(--font-ui)}.hb-issue-row small{color:#8d978c;font-size:12px}.hb-issue-row>em{color:#c8d0c4;font:500 13px/1 var(--font-ui);font-style:normal}.hb-issue-row svg{color:#8d978c;flex:none}.hb-see{color:#e0b84c;width:100%;font:700 14px/1 var(--font-ui);text-align:center;background:0 0;border:0;margin:2px 0 6px;display:block}.hb-issue-meta{color:#8d978c;flex-wrap:wrap;align-items:center;gap:6px;margin:0;font-size:13px;display:flex}.hb-issue-photo{object-fit:cover;border-radius:12px;width:100%;max-height:180px}.hb-undo{left:12px;right:12px;bottom:calc(64px + var(--safe-bottom));z-index:30;color:#1a1814;min-height:48px;font:600 15px/1.2 var(--font-ui);background:#f4efe6;border-radius:14px;justify-content:space-between;align-items:center;padding:0 16px;display:flex;position:fixed;box-shadow:0 8px 24px #00000059}.hb-undo button{color:#8a6a1e;font:800 14px/1 var(--font-ui);letter-spacing:.04em;background:0 0;border:0}.hb-soil{text-align:left;min-height:92px;color:var(--text);border:1px solid #e0b84c59;border-left:3px solid var(--gold);background:#101710;border-radius:16px;flex-direction:column;align-items:flex-start;gap:2px;padding:12px 14px;display:flex}.hb-soil-top{align-items:center;gap:6px;display:flex}.hb-soil b{font:700 18px/1.2 var(--font-ui)}.hb-soil small{color:var(--text-2);font-size:13px}.fx-soil-dot{background:var(--gold);border-radius:99px;width:8px;height:8px;display:inline-block}.fx-fab{font:500 34px/1 var(--font-ui);place-items:center;display:grid;box-shadow:0 8px 18px #00000059}.fx-plus-pop{right:18px;bottom:calc(136px + var(--safe-bottom));z-index:25;background:#1c2620;border:1px solid #ffffff14;border-radius:18px;flex-direction:column;gap:2px;width:168px;padding:8px;display:flex;position:fixed;box-shadow:0 14px 32px #00000080}.fx-plus-pop button{height:52px;color:var(--text);font:600 18px/1 var(--font-ui);background:0 0;border:0;border-radius:12px;align-items:center;gap:10px;padding:0 10px;display:flex}.fx-plus-pop svg{color:var(--text)}.fx-bang{width:22px;color:var(--text);font:700 20px/1 var(--font-ui);text-align:center}.scope-row{flex-wrap:wrap;gap:8px;display:flex}.scope-chip{height:36px;color:var(--text);font:600 14px/1 var(--font-ui);white-space:nowrap;background:0 0;border:1.5px solid #d7d0c061;border-radius:999px;align-items:center;gap:6px;padding:0 14px;display:inline-flex}.scope-chip i{border-radius:99px;flex:none;width:8px;height:8px;display:inline-block}.scope-chip[aria-pressed=true]{background:var(--gold);border-color:var(--gold);color:#1a1408}.vn-sheet.fv-sheet{height:auto;max-height:86dvh}.vn-sheet .fv-sheet-title{font:600 26px/32px var(--font-ui)}.vn-sheet .fv-sheet-body{gap:12px;padding-top:4px}.vn-sheet .fv-sheet-foot .btn-ghost{color:var(--text);font:600 18px/1 var(--font-ui)}.vn-sheet .fv-sheet-foot .btn-primary{background:linear-gradient(#e2c15a,#c9a227);border-radius:16px;min-width:132px}.vn-id{background:#0000002e;border:1px solid #e0b84c47;border-radius:16px;flex-direction:column;gap:6px;padding:12px 14px;display:flex}.vn-id-top{flex-wrap:wrap;align-items:center;gap:8px;display:flex}.vn-status{height:36px;color:var(--text);font:600 16px/1 var(--font-ui);background:0 0;border:1.5px solid #0000;border-radius:12px;align-items:center;gap:6px;padding:0 8px 0 2px;display:inline-flex}.vn-status.is-open{border-color:var(--gold);background:#e0b84c1a;padding:0 10px}.vn-meta,.vn-pick{color:var(--text);font:600 15px/1.3 var(--font-ui);align-items:center;gap:6px;margin:0;display:flex}.vn-meta button{color:inherit;font:inherit;background:0 0;border:0;align-items:center;gap:4px;padding:0;display:inline-flex}.vn-none{color:var(--text-2);font:500 15px/1.3 var(--font-ui);margin:2px 0 0}.vn-openflags{flex-wrap:wrap;gap:8px;display:flex}.vn-flagchip{border:1.5px solid var(--gold);height:32px;color:var(--gold);font:600 14px/1 var(--font-ui);border-radius:999px;align-items:center;gap:6px;padding:0 12px;display:inline-flex}.vn-flagchip i{background:var(--gold);border-radius:99px;width:8px;height:8px}.vn-states{border:1px solid #ffffff14;border-radius:16px;flex-wrap:wrap;gap:8px;padding:10px;display:flex}.vn-state{height:40px;color:var(--text);font:600 15px/1 var(--font-ui);background:0 0;border:1.5px solid #ffffff29;border-radius:999px;align-items:center;gap:6px;padding:0 14px;display:inline-flex}.vn-state i{border-radius:99px;width:10px;height:10px}.vn-state.is-on{border-color:var(--gold);color:#f6e7b8;background:#e0b84c1f}.vn-actions{grid-template-columns:1fr 1fr;gap:10px;display:grid}.vn-flag,.vn-post{height:52px;font:700 17px/1 var(--font-ui);border-radius:14px}.vn-flag{color:var(--gold);background:#16120c;border:1.5px solid #e0b84cd9}.vn-flag.is-on{background:#e0b84c29}.vn-post{color:#1a1408;background:linear-gradient(#e2c15a,#c9a227);border:0}.vn-chips{flex-wrap:wrap;gap:8px;display:flex}.vn-chips.is-pick .scope-chip{color:#f6e7b8;border-color:#e0b84cbf;height:44px;padding:0 16px;font-size:15px}.vn-chips.is-pick .scope-chip[aria-pressed=true]{color:#1a1408;background:var(--gold);border-color:var(--gold)}.vn-note{width:100%;min-height:72px;color:var(--text);font:500 16px/1.4 var(--font-ui);resize:none;background:#00000038;border:1px solid #ffffff1f;border-radius:16px;margin:0;padding:12px 14px}.vn-note::placeholder{color:#6f7b70}.vn-water,.vn-row{width:100%;min-height:52px;color:var(--text);text-align:left;background:0 0;border:1px solid #ffffff1f;border-radius:16px;align-items:center;gap:10px;padding:0 14px;display:flex}.vn-water b,.vn-row b{font:700 13px/1 var(--font-ui);letter-spacing:.04em}.vn-water span,.vn-row span{color:var(--text-2);font:500 15px/1 var(--font-ui)}.vn-water em{color:var(--gold);font:700 15px/1 var(--font-ui);margin-left:auto;font-style:normal}.vn-row span{margin-left:auto}.vn-row span.is-gold,.vn-row .is-gold{color:var(--gold);font-weight:700}.vn-row svg:last-child{color:var(--text-2)}.vn-hist-head{color:#8d978c;font:600 12px/1 var(--font-ui);letter-spacing:.08em;text-transform:uppercase;justify-content:space-between;align-items:center;display:flex}.vn-hist-head button{color:var(--gold);font:700 14px/1 var(--font-ui);letter-spacing:0;text-transform:lowercase;background:0 0;border:0}.vn-empty{color:var(--text-2);font:500 15px/1.4 var(--font-ui);margin:0}.vn-hist-list{flex-direction:column;gap:8px;margin:0;padding:0;list-style:none;display:flex}.vn-hist{background:#00000029;border:1px solid #ffffff1a;border-radius:14px;align-items:center;gap:10px;padding:10px 12px;display:flex}.vn-hist>i{width:36px;height:36px;color:var(--gold);background:#2a2418;border-radius:10px;flex:none;place-items:center;display:grid}.vn-hist>i span{font:700 16px/1 var(--font-ui)}.vn-hist b{font-size:15px;display:block}.vn-hist small{color:var(--text-2);font-size:13px}.vn-hist em{color:var(--text-2);white-space:nowrap;margin-left:auto;font-size:13px;font-style:normal}.vn-loc{width:100%;min-height:48px;color:var(--gold);font:700 16px/1 var(--font-ui);background:#e0b84c1a;border:1.5px solid #e0b84cbf;border-radius:999px;align-items:center;gap:8px;margin:0;padding:0 14px;display:flex}.vn-loc svg{color:#e36a61}.fx-post-head h2{font:600 26px/32px var(--font-ui);color:var(--text)}.fx-post-close{width:44px;height:44px;color:var(--text-2);place-items:center;display:grid}.fx-post-foot{justify-content:space-between;align-items:center}.fx-btn-text{color:var(--text);font:600 18px/1 var(--font-ui);background:0 0;border:0;height:48px;padding:0 8px}.fx-post-sheet .fx-btn-gold{border-radius:16px;flex:none;min-width:148px;height:52px;font-size:17px}.hb-issue-sheet{background:#00000026;border:1px solid #d4534a66;border-left:3px solid #d4534a;border-radius:16px;overflow:hidden}.hb-issue-line{border-top:1px solid #ffffff0f;align-items:center;gap:10px;padding:12px;display:flex}.hb-issue-line:first-child{border-top:0}.hb-issue-line>i{background:#e36a61;border-radius:99px;flex:none;width:8px;height:8px}.hb-issue-line>span{flex:1;min-width:0}.hb-issue-line b{font-size:16px;display:block}.hb-issue-line small{color:var(--text-2);font-size:13px}.hb-resolve{color:#c5e0b4;height:36px;font:600 14px/1 var(--font-ui);background:0 0;border:1.5px solid #8cbe78b3;border-radius:999px;padding:0 14px}.hb-resolved{flex-direction:column;gap:2px;margin:0;display:flex}.hb-resolved small{color:var(--text-2)}.fv-pick{z-index:7;min-height:48px;color:var(--text);font:500 14px/1.2 var(--font-ui);background:#101610f0;border:1.5px solid #e0b84cb3;border-radius:16px;align-items:center;gap:8px;padding:8px 8px 8px 14px;display:flex;position:absolute;top:58px;left:10px;right:10px}.fv-pick b{color:var(--gold);font-weight:700}.fv-pick button{height:36px;color:var(--text);font:600 14px/1 var(--font-ui);background:#00000040;border:1px solid #ffffff29;border-radius:999px;margin-left:auto;padding:0 14px}.fv-pick-use{z-index:8;color:#1a1408;height:52px;font:700 17px/1 var(--font-ui);background:linear-gradient(#e2c15a,#c9a227);border:0;border-radius:16px;position:absolute;bottom:8px;left:12px;right:12px;box-shadow:0 8px 20px #0006}.spot-pick-bar{z-index:8;align-items:center;gap:12px;display:flex;position:absolute;bottom:12px;left:12px;right:12px}.spot-pick-clear{color:#ede4d4;min-height:44px;font:600 16px/1 var(--font-ui);background:0 0;border:0;flex:none;padding:0 8px}.spot-pick-done{color:#1a1408;min-height:44px;font:700 16px/1 var(--font-ui);background:#c9a227;border:0;border-radius:14px;flex:1}.spot-pick-done:disabled{opacity:.45}.sl-head{justify-content:space-between;align-items:center;display:flex}.sl-head h1{color:#e0b84c;font:600 24px/1.1 var(--font-serif,Georgia, serif);margin:0}.sl-head-r{align-items:center;gap:8px;margin-left:auto;display:flex}.sl-badge{font:600 11px/1 var(--font-ui);color:#808d82;white-space:nowrap;border:1px dashed #4a5248;border-radius:999px;padding:3px 9px}.sl-yr{min-width:56px;height:44px;font:600 14px/1 var(--font-ui);color:#f2efe6;background:#18201a;border:1px solid #2f3a30;border-radius:12px;place-items:center;display:grid}.sl-ov{color:#f5f0e1;background:#121812;border:1px solid #2c382e;border-radius:18px;flex-direction:column;gap:10px;padding:14px;display:flex}.sl-ov h2,.sl-ov .sl-sub{margin:0}.sl-ov .sl-sub{color:#c8c0ae;font:500 14px/1.35 var(--font-ui)}.sl-ov .el-mark{box-sizing:border-box;min-width:22px;height:22px;font:700 11px/1 var(--font-ui);letter-spacing:0;background:0 0;border:1.5px solid;border-radius:6px;place-items:center;padding:0 1px;font-style:normal;display:inline-grid}.sl-ov .sl-tex{background:#18201a;border:1px solid #2a332a;border-radius:12px;align-items:center;gap:12px;min-height:52px;padding:0 14px;display:flex}.sl-ov .sl-tex b{font:600 14px/1.2 var(--font-ui);flex:none}.sl-ov .sl-tex .sl-mini{background:0 0;gap:2px;width:64px;height:8px;display:flex;overflow:hidden}.sl-ov .sl-tex .sl-mini i{border-radius:2px;height:100%;display:block}.sl-ov .sl-tex .sl-mini i:first-child{background:#c4a46a}.sl-ov .sl-tex .sl-mini i:nth-child(2){background:#e7d7b2}.sl-ov .sl-tex .sl-mini i:nth-child(3){background:#8a5a32}.sl-ov .sl-legend{font:500 13px/1 var(--font-ui);color:#808d82;align-items:center;gap:16px;margin:0;display:flex}.sl-ov .sl-legend i{border-radius:3px;flex:none;width:14px;height:10px;display:inline-block}.sl-ov .sl-legend .is-target{background:#3f371c;border:1px solid #7f6b2f}.sl-ov .sl-legend .is-now{background:#fff;border-radius:1px;width:2px;height:14px}.sl-ov .sl-legend .is-gap{background:#4b341a;border:1px solid #8e5827}.sl-ov .sl-legend .is-excess{background:#50361c}.sl-ov .sl-rows{--nm:76px;--nf:14px;--tg:94px;border-top:1px solid #23291f}.sl-ov .sl-rows.has-def{--tg:116px}.sl-ov .sl-row{grid-template-columns:22px var(--nm) minmax(0, 1fr) 24px var(--tg);text-align:left;width:100%;min-height:48px;color:inherit;background:0 0;border:0;border-bottom:1px solid #23291f;align-items:center;gap:6px;padding:0;display:grid}.sl-ov .sl-row:last-child{border-bottom:0}.sl-ov .sl-row:active{background:#1d2419}.sl-ov .sl-row:focus-visible{outline:2px solid #e0b84c}.sl-ov .sl-row b{font:600 var(--nf)/1.2 var(--font-ui);white-space:nowrap;color:#f2efe6;overflow:hidden}.sl-ov .sl-row b.is-low{color:#f0c8a0}.sl-ov .sl-num{font:500 13px/1 var(--font-ui);color:#d8dccf;text-align:right;font-variant-numeric:tabular-nums}.sl-ov .sl-tag{height:22px;font:600 11px/1 var(--font-ui);white-space:nowrap;border:1px solid;border-radius:11px;justify-content:center;justify-self:end;align-items:center;padding:0 6px;font-style:normal;display:inline-flex}.sl-ov .sl-tag.is-lab{color:#e0b84c;background:#2a2716;border-color:#8a7330}.sl-ov .sl-tag.is-kit{color:#d9a94a;background:0 0;border-color:#6e5a2a}.sl-ov .sl-tag.is-meter{color:#3fb6d0;background:0 0;border-color:#2d6a78}.sl-ov .sl-tag.is-ai{color:#9a7ef0;background:0 0;border-color:#6b55b0}.sl-ov .sl-tag.is-theory{color:#9aa696;background:0 0;border-color:#4a5248}.sl-ov .sl-tag .is-low{color:#f0955a}.sl-ov .sl-tag .is-high{color:#9aa696}.sl-ov .sl-bar{background:#453822;border-radius:5px;height:10px;position:relative}.sl-ov .sl-bar>s{display:block;position:absolute;top:0;bottom:0}.sl-ov .sl-bar .is-band{background:#1a221c}.sl-ov .sl-bar .is-gap{background:#8e5827}.sl-ov .sl-bar .is-now{background:#e0b84c;border-radius:5px 0 0 5px;left:0}.sl-ov .sl-bar .is-excess{background:#50361c}.sl-ov .sl-bar .is-target{background:0 0;border:1.5px solid #e6dfc8;border-radius:4px;top:-1px;bottom:-1px}.sl-ov .sl-bar .is-mark{background:#fff;border-radius:1px;width:2px;margin-left:-1px;top:-3px;bottom:-3px}.sl-ov .sl-bar.is-theory{background:0 0;border:1px dashed #7a6638}.sl-ov .sl-bar.is-theory .is-now{background:repeating-linear-gradient(135deg,#e0b84cbf 0 3px,#e0b84c33 3px 6px)}.sl-ov .sl-bar.is-theory .is-target{border-style:dashed;border-color:#b8b19c}.sl-ov .sl-bar.is-theory .is-band{background:0 0}.sl-ov .sl-bar.is-theory .is-mark{background:#ffffff8c}@media (width<=379px){.sl-ov .sl-rows{--nm:70px;--nf:13px}}.scope-row{flex-wrap:wrap;align-items:center;gap:8px;display:flex}.scope-chip{min-height:36px;font:700 14px/1 var(--font-ui);color:#f2efe6;background:0 0;border:1.5px solid #0000;border-radius:999px;align-items:center;gap:6px;padding:0 14px;display:inline-flex}.scope-chip i{border-radius:99px;flex:none;width:8px;height:8px}.scope-chip[aria-pressed=true]{color:#1a1408;background:#e0b84c;border-color:#e0b84c}.sl-tabs{gap:6px;display:flex}.sl-tabs button{color:#c8c0ae;min-height:40px;font:700 14px/1 var(--font-ui);background:0 0;border:1px solid #3a403c;border-radius:999px;flex:1}.sl-tabs button[aria-pressed=true]{color:#1a1408;background:#e0b84c;border-color:#e0b84c}.sl-link{text-align:left;color:#f5f0e1;background:#121812;border:1px solid #2c382e;border-radius:14px;align-items:center;gap:8px;width:100%;padding:10px 12px;display:flex}.sl-link b{font:700 15px/1.2 var(--font-ui);display:block}.sl-link small{color:#c8c0ae;font:500 13px/1.3 var(--font-ui)}.sl-ov .sl-fit{background:#1b1a13;border:1px solid #4a3f22;border-radius:12px;margin:12px 0;padding:12px}.sl-fit header{grid-template-columns:32px 1fr 44px;align-items:center;gap:10px;display:grid}.sl-fit-ic{color:#f0955a;background:#3a2a1a;border:1px solid #8e5827;border-radius:8px;place-items:center;width:32px;height:32px;display:grid}.sl-fit h3{font:600 14px/20px var(--font-ui);color:#f2efe6;margin:0}.sl-fit ol{margin:8px 0 0;padding:0;list-style:none}.sl-fit-x{color:#c8c0ae;background:#1d2119;border:1px solid #3a4136;border-radius:12px;place-items:center;width:44px;height:44px;padding:0;display:grid}.sl-fix{width:100%;min-height:44px;color:inherit;text-align:left;background:0 0;border:0;grid-template-columns:22px minmax(0,1fr) 22px 64px;align-items:center;gap:10px;padding:0;display:grid}button.sl-fix:active{background:#22251a}button.sl-fix:focus-visible{outline:2px solid #e0b84c}.sl-fix-n{color:#e0b84c;width:22px;height:22px;font:600 12px/1 var(--font-ui);border:1px solid #7f6b2f;border-radius:999px;place-items:center;font-style:normal;display:grid}.sl-fix b{min-width:0;font:600 14px/1.2 var(--font-ui);color:#f2efe6;white-space:nowrap;text-overflow:ellipsis;overflow:hidden}.sl-fix.is-in b{color:#808d82;font-weight:500}.sl-fix-st{color:#e0b84c;border:0;border-radius:999px;place-items:center;width:22px;height:22px;display:grid}.sl-fix-st:not(:empty){border:1px solid #e0b84c}.sl-fix.is-in .sl-fix-st{color:#141a15;background:#e0b84c;border-color:#e0b84c}.sl-fix em{font:600 12px/1 var(--font-ui);letter-spacing:.06em;color:#9aa696;text-align:right;font-style:normal}.sl-fit-more{color:#e0b84c;width:62px;height:44px;min-height:44px;font:600 13px/1 var(--font-ui);background:0 0;border:0;margin-left:auto;padding:0;display:block}.sl-fit-err{color:#f0955a;margin:0;font-size:12px}.sl-fit-err button{color:#e0b84c;width:62px;height:44px;min-height:44px;font:600 12px/1 var(--font-ui);background:0 0;border:0;padding:0}.sl-cov{background:#151b16;border:1px solid #2a332a;border-radius:16px;margin-top:12px;padding:14px 15px}.sl-cov header{justify-content:space-between;align-items:baseline;display:flex}.sl-cov h2{font:600 20px/24px var(--font-serif);color:#e0b84c;margin:0}.sl-cov header span{color:#808d82;font-size:12px}.sl-cov-item{color:#f2efe6;text-align:left;background:#181f19;border:1px solid #2a332a;border-radius:12px;grid-template-columns:32px minmax(0,1fr) 16px;align-items:center;gap:12px;width:100%;min-height:56px;margin-top:8px;padding:0 12px;display:grid}.sl-cov-item i{color:#e0b84c;background:#1f2a20;border-radius:8px;place-items:center;width:32px;height:32px;display:grid}.sl-cov-item b{min-width:0;font:600 14px/1.2 var(--font-ui);color:#f2efe6;white-space:nowrap;text-overflow:ellipsis;overflow:hidden}.sl-cov-item>svg{color:#808d82}.sl-cov-good{color:#c8c0ae;margin:10px 0 0;font-size:14px}.sl-cov-good b{color:#e0b84c}@media (width<=379px){.sl-fix{grid-template-columns:22px minmax(0,1fr) 22px 58px;gap:8px}.sl-fix b{letter-spacing:-.02em;font-size:13px}}.sl-cov-row{margin-top:8px;position:relative}.sl-cov-row>.sl-cov-item{margin-top:0}.sl-cov-item.has-src{min-height:76px;padding-bottom:32px}.sl-cov-item.has-src>svg{position:absolute;top:30px;right:13px}.sl-src{color:#e0b84c;width:64px;height:44px;font:600 12px/44px var(--font-ui);text-align:left;white-space:nowrap;background:0 0;border:0;padding:0;position:absolute;bottom:0;left:57px}.sl-src:focus-visible{outline-offset:-2px;border-radius:8px;outline:2px solid #e0b84c}.sl-src-host{color:#9aa696;overflow-wrap:anywhere;-webkit-user-select:text;user-select:text;margin:0;font-size:12px}.sl-src-why{color:#c8c0ae;margin:10px 0 0;font-size:14px;line-height:20px}.sl-src-err{color:#f0955a;margin:10px 0 0;font-size:12px}.sl-src-err button{color:#e0b84c;min-height:44px;font:600 12px var(--font-ui);background:0 0;border:0}.sl-cond{flex-direction:column;display:flex}.sl-cond>.sl-foot{order:1}.sl-notes{flex-direction:column;gap:8px;margin-top:20px;display:flex}.sl-notes-head{justify-content:space-between;align-items:baseline;gap:8px;padding:0 2px;display:flex}.sl-notes-head h3{font:600 14px/20px var(--font-ui);color:#f2efe6;margin:0}.sl-notes-head span{font:500 13px/18px var(--font-ui);color:#c8c0ae;white-space:nowrap}.sl-notes article{background:#12140f;border:1px solid #2a332a;border-radius:14px;flex-direction:column;align-items:flex-start;padding:12px 14px;display:flex}.sl-notes article header{align-items:center;gap:8px;width:100%;display:flex}.sl-notes article header i{color:#c8c0ae;background:#18201a;border-radius:8px;flex:none;place-items:center;width:28px;height:28px;display:grid}.sl-notes article header b{min-width:0;font:600 14px/20px var(--font-ui);color:#f2efe6;flex:1}.sl-notes article time{font:500 13px/18px var(--font-ui);color:#9aa696;white-space:nowrap}.sl-notes article p{font:500 13px/18px var(--font-ui);color:#c8c0ae;margin:4px 0 0 36px}.sl-notes .sl-fit-tag{font:600 12px/16px var(--font-ui);color:#e0b84c;white-space:nowrap;border:1px solid #6a5a2a;border-radius:999px;margin:8px 0 0 36px;padding:3px 9px;font-style:normal}.sl-notes .sl-labor{min-height:44px;font:600 13px/18px var(--font-ui);color:#f2efe6;background:0 0;border:1px solid #3a403c;border-radius:999px;align-items:center;gap:6px;margin:8px 0 0 36px;padding:0 14px;display:inline-flex}.sl-notes .sl-labor.is-text{color:#9aa696;border:0;min-height:0;padding:0;font-weight:500}.sl-notes-empty{font:500 14px/20px var(--font-ui);color:#9aa696;border:1px dashed #3a403c;border-radius:14px;margin:0;padding:12px 14px}.sl-unit{color:#f2efe6;background:#151b16;border:1px solid #2a332a;border-radius:16px;margin:0;padding:14px 15px}.sl-unit header{justify-content:space-between;align-items:center;gap:8px;display:flex}.sl-unit h3{font:600 14px/20px var(--font-ui);color:#f2efe6;margin:0}.sl-unit header em{height:22px;font:600 11px/1 var(--font-ui);letter-spacing:.06em;color:#f0955a;white-space:nowrap;border:1px solid #8e5827;border-radius:11px;align-items:center;padding:0 8px;font-style:normal;display:inline-flex}.sl-unit header em.is-ready{color:#9ec488;border-color:#7fa36b80}.sl-unit>div{flex-direction:column;gap:4px;margin-top:10px;display:flex}.sl-unit p{align-items:baseline;gap:8px;min-width:0;margin:0;display:flex}.sl-unit p span{width:76px;font:500 13px/20px var(--font-ui);color:#9aa696;flex:none}.sl-unit p b{min-width:0;font:600 14px/20px var(--font-ui);color:#f2efe6}.sl-unit p b.is-empty{color:#808d82;font-weight:500}.sl-unit p small{font:500 12px/16px var(--font-ui);color:#9aa696;white-space:nowrap;flex:none}.sl-gate{color:#f2efe6;background:#151b16;border:1px solid #2a332a;border-radius:16px;margin:12px 0 0;padding:14px 15px}.sl-gate>i{color:#e0b84c;background:#1f2a20;border-radius:8px;place-items:center;width:32px;height:32px;display:grid}.sl-gate h3{font:600 14px/20px var(--font-ui);color:#f2efe6;margin:10px 0 0}.sl-gate p{font:400 14px/20px var(--font-ui);color:#c8c0ae;margin:6px 0 0}.sl-gate>button{color:#1a1408;width:100%;min-height:44px;font:600 14px/1 var(--font-ui);background:#e0b84c;border:1px solid #e0b84c;border-radius:999px;margin-top:12px;padding:0 14px}.sl-good{font:500 14px/20px var(--font-ui);color:#c8c0ae;margin:12px 0 0;padding:0 2px}.sl-good b{color:#e0b84c}.sl-foot{font:500 13px/18px var(--font-ui);color:#9aa696;margin:12px 0 0;padding:0 2px}.fv-pop.is-fields{max-height:calc(100dvh - 52px - var(--tabbar-h) - 64px - env(safe-area-inset-bottom,0px));top:52px;overflow:hidden}.fv-fieldlist{touch-action:pan-y;overscroll-behavior:contain;-webkit-overflow-scrolling:touch;flex:auto;min-height:0;max-height:none;overflow-y:auto}.fv-pop.is-fields .fv-newfield,.fv-pop.is-fields .menu-row{flex-shrink:0}:is(.map-frame:has(.fv-pop.is-fields),.vine-map:has(.fv-pop.is-fields)){touch-action:pan-y}.sp-quality-toggle{border:1px dashed var(--sp-border,#ccc);width:100%;font:inherit;cursor:pointer;background:0 0;border-radius:4px;align-items:center;gap:.5rem;margin:.5rem 0;padding:.6rem .8rem;display:flex}.sp-quality-toggle .sp-plus{font-size:1.1em;font-weight:700}.sp-quality-row{grid-template-columns:minmax(0,1fr) minmax(0,1fr) minmax(0,1fr);gap:.75rem;margin-bottom:.75rem;display:grid}.sp-quality-row .sp-meta{min-width:0;margin:0}.sp-quality-row .sp-input,.sp-tons-brix .sp-input{box-sizing:border-box;width:100%;min-width:0}.sp-quality-row .sp-unit{opacity:.7;margin-left:.25rem;font-size:.8em}.sp-tons-brix{grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:.75rem;display:grid}.sp-tons-brix .sp-meta{min-width:0;margin:0}.home-cal{color:#ede4d4;scrollbar-width:none;background:#10120f;border:1px solid #2a2c28;border-radius:16px;margin:12px 0 16px;padding:10px 10px 12px}.home-cal::-webkit-scrollbar{display:none}.cal-field-header{align-items:center;gap:8px;padding:4px 4px 8px;display:flex}.cal-field-header>div{flex:1;min-width:0;font-size:13px;line-height:1.35}.cal-field-header b{color:#f3ead7}.cal-field-header span{color:#b7b1a4}.cal-plan-btn,.home-cal .is-gold{color:#0c0e0c;cursor:pointer;background:#c4a035;border:none;border-radius:20px;padding:6px 14px;font-weight:600}.cal-plan-btn.is-wide{width:100%;margin-top:8px;display:block}.cal-toggle{color:#ede4d4;cursor:pointer;background:0 0;border:1px solid #3a3c3a;border-radius:999px;width:32px;height:32px}.cal-week{gap:4px;display:flex;overflow:hidden}.cal-day,.cal-mday{color:#ede4d4;cursor:pointer;background:#1a1c1a;border:1px solid #2a2c2a}.cal-day{text-align:center;border-radius:10px;flex-direction:column;flex:1;align-items:center;gap:2px;min-width:0;padding:6px 2px;font-size:11px;display:flex}.cal-day strong{font-size:16px;line-height:1}.cal-day.is-today,.cal-mday.is-today{background:#2a2818;border-color:#c4a035}.cal-mday.is-selected{box-shadow:inset 0 0 0 1px #c4a035}.cal-hint{color:#8d887c;justify-content:flex-end;align-items:center;gap:4px;margin:6px 0 0;font-size:11px;display:flex}.cal-hint button,.cal-month-nav button{color:#c4a035;cursor:pointer;background:0 0;border:0;padding:0 2px}.cal-month-nav{justify-content:space-between;align-items:center;margin:4px 0 8px;display:flex}.cal-month-nav b{font-size:18px}.cal-month-grid{grid-template-columns:repeat(7,minmax(0,1fr));gap:3px;display:grid}.cal-dow{text-align:center;color:#8d887c;font-size:11px}.cal-mday{text-align:center;border-radius:8px;flex-direction:column;align-items:center;min-height:52px;padding:3px 1px;font-size:11px;display:flex}.cal-mday.is-out{opacity:.4}.cal-mday small,.cal-day small{color:#b7b1a4;font-size:9px}.cal-icons{color:#9caf88;justify-content:center;gap:2px;min-height:12px;display:flex}.cal-sky{color:#e2b657;height:14px}.cal-freeze{color:#9ecbff;margin-left:2px}.cal-day-detail{border-top:1px solid #2a2c28;margin-top:10px;padding-top:8px}.cal-day-kicker{color:#b7b1a4;letter-spacing:.04em;margin:0 0 6px;font-size:11px}.cal-day-wx{align-items:baseline;gap:6px;margin:0 0 8px;display:flex}.cal-day-wx strong{margin-left:auto;font-size:22px}.cal-day-wx small{color:#b7b1a4;font-size:14px}.cal-event{border-top:1px solid #242824;grid-template-columns:16px 1fr;gap:2px 8px;padding:6px 0;display:grid}.cal-event svg{color:#9caf88;grid-row:span 2;align-self:center}.cal-event small{color:#b7b1a4}.cal-quiet{text-align:center;color:#8d887c;margin:8px 0;font-size:12px}.cal-upnext{background:#0e0d0b;border:1px solid #2a2c28;border-radius:12px;margin-top:12px;padding:10px}.cal-upnext-head{color:#c4a035;justify-content:space-between;font-size:12px;display:flex}.cal-upnext-head span:last-child{color:#8d887c}.cal-suggested,.cal-next{margin-top:8px}.cal-suggested{background:#1e1c14;border-radius:8px;grid-template-columns:16px 1fr auto auto;align-items:center;gap:4px 8px;padding:8px;display:grid}.cal-suggested small{color:#b7b1a4;grid-column:2}.cal-tag{letter-spacing:.06em;color:#c4a035;border:1px solid #6a5c40;border-radius:999px;padding:1px 6px;font-size:10px}.cal-suggested button{color:#ede4d4;cursor:pointer;background:0 0;border:1px solid #3a3c3a;border-radius:999px;padding:4px 8px}.plan-sheet-overlay{z-index:80;background:#0009;justify-content:center;align-items:flex-end;display:flex;position:fixed;inset:0}.plan-sheet{color:#ede4d4;scrollbar-width:none;background:#101710;border-radius:16px 16px 0 0;width:min(520px,100%);max-height:88vh;padding:8px 16px 24px;overflow:auto}.plan-sheet::-webkit-scrollbar{display:none}.plan-sheet-handle{background:#3a3c3a;border-radius:4px;width:36px;height:4px;margin:4px auto 10px}.plan-sheet h2{margin:0;font-size:22px}.plan-field{color:#b7b1a4;margin:2px 0 8px}.plan-kinds,.plan-checks,.plan-chips{flex-wrap:wrap;gap:8px;display:flex}.plan-kinds button,.plan-checks button,.plan-chips button{color:#ede4d4;cursor:pointer;background:#1a1c1a;border:1px solid #3a3c3a;border-radius:20px;padding:8px 12px}.plan-kinds button{flex:1}.plan-kinds button.is-on,.plan-checks button.is-on,.plan-chips button.is-on{color:#f2c46b;background:#2a2818;border-color:#c4a035}.plan-row{grid-template-columns:88px 1fr;align-items:center;gap:8px;margin:8px 0;display:grid}.plan-row span{color:#b7b1a4;letter-spacing:.04em;font-size:12px}.plan-row input,.plan-row select{color:#ede4d4;background:#1a1c1a;border:1px solid #3a3c3a;border-radius:10px;width:100%;padding:8px 10px}.plan-actions{align-items:center;gap:8px;margin-top:12px;display:flex}.plan-hint{color:#8d887c;flex:1;margin:0;font-size:12px}.plan-actions .is-gold{padding:10px 16px}.fx-home .tv-logo.hub-brand:before{content:none}.fx-home .tv-logo{font-size:22px}.fx-home .insight-switch{color:var(--gold);cursor:pointer;align-items:center;gap:6px;margin-left:12px;font-size:12px;display:inline-flex}.wx-hero{cursor:pointer;background-position:50% 40%;background-size:cover;border-radius:16px;height:180px;margin:0 0 12px;position:relative;overflow:hidden}.wx-hero:before{content:\"\";background:linear-gradient(#00000026,#00000073);position:absolute;inset:0}.wx-hero-main{z-index:1;color:#f3ead7;justify-content:space-between;align-items:flex-start;padding:16px 16px 0;display:flex;position:relative}.wx-hero-temp{letter-spacing:-2px;font-size:72px;font-weight:300;line-height:1}.wx-hero-side{text-align:right;padding-top:8px}.wx-hero-side strong{font-size:18px;font-weight:500;display:block}.wx-hero-side span{opacity:.85;font-size:13px}.wx-freeze-pill{z-index:1;color:#e8e4dc;-webkit-backdrop-filter:blur(4px);backdrop-filter:blur(4px);background:#14181cbf;border:1px solid #ffffff26;border-radius:999px;padding:6px 12px;font-size:13px;position:absolute;bottom:16px;left:16px}.hub-pin{margin-right:6px;font-size:14px}.wx-hero-top{z-index:1;color:#f3ead7;align-items:center;gap:8px;padding:12px 16px 0;display:flex;position:relative}.wx-hero-top .tv-logo{font-size:18px}.wx-hero{height:200px}.ob-screen{justify-content:center;align-items:center;min-height:calc(100dvh - 92px);padding:24px;display:flex}.ob-body{text-align:center;width:100%;max-width:440px}.ob-email{color:#c9a227;margin:0 0 8px;font-size:14px}.ob-title{color:#c9a227;margin:0 0 4px;font-size:32px;font-weight:600}.ob-sub{color:#9caf88;margin:0 0 24px;font-size:16px}.ob-btn{color:#c9a227;background:0 0;border:1px solid #c9a227;border-radius:16px;width:100%;margin:0 0 12px;padding:18px 24px;font-size:18px;font-weight:600;display:block}.ob-note{color:#8a8173;margin:8px 0 0;font-size:13px}@property --tw-scale-x{syntax:\"*\";inherits:false;initial-value:1}@property --tw-scale-y{syntax:\"*\";inherits:false;initial-value:1}@property --tw-scale-z{syntax:\"*\";inherits:false;initial-value:1}@property --tw-rotate-x{syntax:\"*\";inherits:false}@property --tw-rotate-y{syntax:\"*\";inherits:false}@property --tw-rotate-z{syntax:\"*\";inherits:false}@property --tw-skew-x{syntax:\"*\";inherits:false}@property --tw-skew-y{syntax:\"*\";inherits:false}@property --tw-space-y-reverse{syntax:\"*\";inherits:false;initial-value:0}@property --tw-border-style{syntax:\"*\";inherits:false;initial-value:solid}@property --tw-leading{syntax:\"*\";inherits:false}@property --tw-font-weight{syntax:\"*\";inherits:false}@property --tw-tracking{syntax:\"*\";inherits:false}@property --tw-ordinal{syntax:\"*\";inherits:false}@property --tw-slashed-zero{syntax:\"*\";inherits:false}@property --tw-numeric-figure{syntax:\"*\";inherits:false}@property --tw-numeric-spacing{syntax:\"*\";inherits:false}@property --tw-numeric-fraction{syntax:\"*\";inherits:false}@property --tw-shadow{syntax:\"*\";inherits:false;initial-value:0 0 #0000}@property --tw-shadow-color{syntax:\"*\";inherits:false}@property --tw-shadow-alpha{syntax:\"<percentage>\";inherits:false;initial-value:100%}@property --tw-inset-shadow{syntax:\"*\";inherits:false;initial-value:0 0 #0000}@property --tw-inset-shadow-color{syntax:\"*\";inherits:false}@property --tw-inset-shadow-alpha{syntax:\"<percentage>\";inherits:false;initial-value:100%}@property --tw-ring-color{syntax:\"*\";inherits:false}@property --tw-ring-shadow{syntax:\"*\";inherits:false;initial-value:0 0 #0000}@property --tw-inset-ring-color{syntax:\"*\";inherits:false}@property --tw-inset-ring-shadow{syntax:\"*\";inherits:false;initial-value:0 0 #0000}@property --tw-ring-inset{syntax:\"*\";inherits:false}@property --tw-ring-offset-width{syntax:\"<length>\";inherits:false;initial-value:0}@property --tw-ring-offset-color{syntax:\"*\";inherits:false;initial-value:#fff}@property --tw-ring-offset-shadow{syntax:\"*\";inherits:false;initial-value:0 0 #0000}@property --tw-outline-style{syntax:\"*\";inherits:false;initial-value:solid}@property --tw-blur{syntax:\"*\";inherits:false}@property --tw-brightness{syntax:\"*\";inherits:false}@property --tw-contrast{syntax:\"*\";inherits:false}@property --tw-grayscale{syntax:\"*\";inherits:false}@property --tw-hue-rotate{syntax:\"*\";inherits:false}@property --tw-invert{syntax:\"*\";inherits:false}@property --tw-opacity{syntax:\"*\";inherits:false}@property --tw-saturate{syntax:\"*\";inherits:false}@property --tw-sepia{syntax:\"*\";inherits:false}@property --tw-drop-shadow{syntax:\"*\";inherits:false}@property --tw-drop-shadow-color{syntax:\"*\";inherits:false}@property --tw-drop-shadow-alpha{syntax:\"<percentage>\";inherits:false;initial-value:100%}@property --tw-drop-shadow-size{syntax:\"*\";inherits:false}@property --tw-duration{syntax:\"*\";inherits:false}@property --tw-ease{syntax:\"*\";inherits:false}@property --tw-content{syntax:\"*\";inherits:false;initial-value:\"\"}@property --tw-translate-x{syntax:\"*\";inherits:false;initial-value:0}@property --tw-translate-y{syntax:\"*\";inherits:false;initial-value:0}@property --tw-translate-z{syntax:\"*\";inherits:false;initial-value:0}";
var season_ui_default = "/assets/season-ui-BHN0g6ZE.css";
var foliar_budget_default$1 = "/assets/foliar-budget-C3TypKAZ.css";
var SW_BOOT = `(function(){if(!("serviceWorker"in navigator))return;var KEY="fv.swBoot38";var REV="v=38";var cur=navigator.serviceWorker.controller;if(cur&&cur.scriptURL.indexOf(REV)>=0){try{sessionStorage.setItem(KEY,"1")}catch(e){}}navigator.serviceWorker.addEventListener("controllerchange",function(){var next=navigator.serviceWorker.controller;if(!next||next.scriptURL.indexOf(REV)<0)return;var seen=false;try{seen=sessionStorage.getItem(KEY)==="1"}catch(e){}if(seen)return;try{sessionStorage.setItem(KEY,"1")}catch(e){}location.reload()});navigator.serviceWorker.getRegistrations().then(function(regs){return Promise.all(regs.filter(function(r){return !r.active||r.active.scriptURL.indexOf(REV)<0}).map(function(r){return r.unregister()}))}).then(function(){return navigator.serviceWorker.register("/sw.js?v=38",{scope:"/",updateViaCache:"none"})}).catch(function(){})})();`;
/** Dev serves `/src/styles.css` as a JS module unless the URL asks for CSS. The preview fetches styles without a CSS Accept header, so the bare URL comes back as script and the page renders unstyled. */
var stylesheetHref = styles_default$1;
/** Published pages keep the CSS in the document. A saved stylesheet response was coming back as the wrong file, so the link loaded and the browser applied nothing. */
var inlineCss = String(styles_default).replace(/<\/(style)/gi, "<\\/$1") + String("\n.dt-card.is-anim,.dt-card.is-anim .dt-morph{overflow:hidden}.dt-rail,.dt-card,.dt-morph{scrollbar-width:none}.dt-page{flex-direction:column;min-height:0;display:flex}.dt-top h1{color:#e0b84c;font:600 34px/1.1 var(--font-serif,Georgia, serif);margin:0}.dt-top{align-items:baseline;gap:10px;padding:8px 16px 0;display:flex}.dt-page .fx-body{flex-direction:column;gap:12px;padding:8px 16px 24px;display:flex}.dt-page .dt-add-pill{color:#f4f0e6;min-height:36px;font:700 14px/1 var(--font-ui);background:0 0;border:1px solid #6a6456;border-radius:999px;align-items:center;padding:0 14px;display:inline-flex}.dt-page .dt-switch{align-items:center;gap:10px;display:flex}.dt-page .dt-field{color:#f4f0e6;background:#12180f;border:1px solid #3a4034;border-radius:16px;flex:1;justify-content:space-between;align-items:center;min-height:48px;padding:0 14px;display:flex}.dt-page .dt-field b{font:700 16px/1.2 var(--font-ui)}.dt-page .dt-year{text-align:center;color:#e0b84c;min-width:64px;font:700 16px/1 var(--font-ui)}.dt-page .dt-menu{flex-direction:column;gap:4px;display:flex}.dt-page .dt-menu button{text-align:left;color:#f4f0e6;min-height:44px;font:600 15px/1 var(--font-ui);background:#10170f;border:1px solid #3a4034;border-radius:12px;padding:0 12px}.dt-card{color:#f5f0e1;background:#121812;border:1px solid #2c382e;border-radius:18px;flex-direction:column;gap:10px;padding:14px;display:flex}.dt-card h2{color:#f5f0e1;font:600 22px/1.2 var(--font-serif,Georgia, serif);margin:0}.dt-quiet,.dt-facts{color:#c8c0ae;font:500 14px/1.35 var(--font-ui);margin:0}.dt-seg,.dt-tools{align-items:center;gap:6px;display:flex}.dt-seg button,.dt-tools button,.dt-logs-toggle,.dt-fold,.dt-advance,.dt-post,.dt-add{color:#e0b84c;min-height:40px;font:700 14px/1 var(--font-ui);background:0 0;border:1px solid #3a4034;border-radius:999px;padding:0 12px}.dt-seg button[aria-pressed=true]{color:#1a1408;background:#e0b84c;border-color:#e0b84c}.dt-card-head,.dt-labor-top,.dt-sec{justify-content:space-between;align-items:center;gap:8px;display:flex}.dt-sec h2{color:#e0b84c;font:650 18px/1.2 var(--font-ui);letter-spacing:.04em;margin:8px 0 0}.dt-info{color:#e0b84c;font:700 14px/1 var(--font-ui);background:0 0;border:0;min-height:36px}.dt-rail{touch-action:pan-x;scrollbar-width:none;gap:6px;display:flex;overflow:auto hidden}.dt-rail button{color:#c8c0ae;min-height:36px;font:700 13px/1 var(--font-ui);background:0 0;border:1px solid #3a4034;border-radius:999px;flex:none;align-items:center;gap:4px;padding:0 10px;display:inline-flex}.dt-rail button[aria-pressed=true]{color:#1a1408;background:#e0b84c;border-color:#e0b84c}.dt-thead{color:#8a8478;font:700 11px/1 var(--font-ui);grid-template-columns:30px repeat(5,minmax(0,1fr));display:grid}.dt-row{grid-template-columns:30px 1fr;align-items:center;min-height:28px;display:grid;position:relative}.dt-row.dt-nut{grid-template-columns:30px minmax(0,1fr) auto;column-gap:8px;min-height:32px}.dt-morph:not(.is-full){grid-template-columns:1fr 1fr;align-items:center;gap:8px 14px;display:grid}.dt-morph:not(.is-full)>.dt-extra,.dt-morph:not(.is-full)>.dt-band,.dt-morph:not(.is-full)>.dt-row.is-enter{display:none}.dt-morph.is-full{flex-direction:column;gap:4px;display:flex}.dt-morph.is-full .dt-row.dt-nut{grid-template-columns:30px minmax(0,1fr)}.dt-morph.is-full .dt-snap-num{opacity:0;width:1px;height:1px;position:absolute;overflow:hidden}.dt-band{padding-top:6px}.dt-band .el-group{margin:0}.dt-track{background:#2c3830;border-radius:99px;width:100%;min-width:0;height:6px;display:block;position:relative;overflow:visible}.dt-track .dt-fill{background:#e0b84c;border-radius:99px;height:100%;position:absolute;top:0}.dt-track .dt-tick{background:#d5d0c4;width:2px;height:14px;margin-left:-1px;position:absolute;top:-4px}.dt-snap-num{text-align:right;color:#f4f0e6;min-width:28px;font:650 15px/1 var(--font-ui);font-variant-numeric:tabular-nums}.dt-nums{opacity:0;pointer-events:none;grid-template-columns:repeat(5,minmax(0,1fr));align-items:center;display:grid;position:absolute;inset:0 0 0 30px}.dt-nums span{text-align:right;color:#f5f0e1;font:600 12px/1.4 var(--font-ui);padding:4px}.dt-morph.is-full .dt-nums,.dt-morph.is-full .dt-extra,.dt-morph.is-full .dt-row.is-enter{opacity:1}.dt-morph.is-full .dt-track,.dt-morph.is-full .dt-snap-num{opacity:0;visibility:hidden}.dt-morph:not(.is-full) .dt-nums,.dt-morph:not(.is-full) .dt-row.is-enter{visibility:hidden}.dt-morph.is-hide .dt-track,.dt-morph.is-hide .dt-snap-num,.dt-morph.is-hide .dt-nums,.dt-morph.is-hide .dt-extra,.dt-morph.is-hide .dt-row.is-enter{transition:opacity .11s linear}.dt-morph.is-hide:not(.is-full) .dt-track,.dt-morph.is-hide:not(.is-full) .dt-snap-num,.dt-morph.is-hide.is-full .dt-nums,.dt-morph.is-hide.is-full .dt-extra,.dt-morph.is-hide.is-full .dt-row.is-enter,.dt-morph.is-hide.is-full .dt-track,.dt-morph.is-hide.is-full .dt-snap-num{opacity:0}.dt-morph.is-move .dt-track,.dt-morph.is-move .dt-snap-num,.dt-morph.is-move .dt-nums,.dt-morph.is-move .dt-extra,.dt-morph.is-move .dt-row.is-enter{visibility:hidden;opacity:0!important;transition:none!important;animation:none!important}.dt-morph.is-show.is-full .dt-nums,.dt-morph.is-show.is-full .dt-extra,.dt-morph.is-show.is-full .dt-row.is-enter{visibility:visible;animation:.11s linear both dt-in}.dt-morph.is-show.is-full .dt-track,.dt-morph.is-show.is-full .dt-snap-num{visibility:hidden;opacity:0!important;transition:none!important;animation:none!important}.dt-morph.is-show:not(.is-full) .dt-track,.dt-morph.is-show:not(.is-full) .dt-snap-num{visibility:visible;animation:.11s linear both dt-in}.dt-morph.is-show:not(.is-full) .dt-nums,.dt-morph.is-show:not(.is-full) .dt-extra,.dt-morph.is-show:not(.is-full) .dt-row.is-enter{visibility:hidden;opacity:0!important;transition:none!important;animation:none!important}.dt-extra{overflow:hidden}.dt-morph.is-full .dt-extra{opacity:1;max-height:none}.dt-fold{align-self:flex-start;align-items:center;gap:4px;display:inline-flex}.dt-fold svg{transition:transform .2s linear}.dt-fold svg.is-flip{transform:rotate(180deg)}.dt-vbar{background:#1a221c;border-radius:99px;width:64px;height:4px;display:block;overflow:hidden}.dt-vbar i{background:#e0b84c;height:100%;display:block}.dt-labor{flex-direction:row;justify-content:space-between;align-items:center;gap:12px;min-height:76px;display:flex;position:relative}.dt-labor-open{color:inherit;text-align:left;background:0 0;border:0;border-radius:14px;align-items:center;padding:12px 128px 12px 12px;display:flex;position:absolute;inset:0}.dt-labor-num{flex-direction:column;gap:2px;min-width:0;display:flex}.dt-labor-num b{color:#f4f0e6;font:700 36px/1 var(--font-serif,Georgia, serif);white-space:nowrap}.dt-labor-num small{color:#c8c0ae;font:500 13px/1.2 var(--font-ui);white-space:nowrap}.dt-labor.is-empty .dt-labor-num small{color:#8a8478}.dt-labor .dt-post{z-index:1;white-space:nowrap;flex:none;margin-left:auto;position:relative}.dt-labor,.dt-valve{text-align:left;color:#f5f0e1;background:#121812;border:1px solid #2c382e;border-radius:14px;align-items:center;gap:8px;width:100%;padding:10px 12px;display:flex}.dt-labor{flex-direction:row;align-items:center;gap:12px}.dt-valve{white-space:nowrap;grid-template-columns:10px minmax(0,1fr) auto 16px;align-items:center;column-gap:10px;display:grid}.dt-vdot{border-radius:99px;width:10px;height:10px}.dt-vname{min-width:0;overflow:hidden}.dt-vname b,.dt-vname small{text-overflow:ellipsis;white-space:nowrap;display:block;overflow:hidden}.dt-valve.dt-valve-empty{white-space:nowrap;justify-content:space-between;align-items:center;gap:12px;display:flex}.dt-valve.dt-valve-empty b{white-space:nowrap}.dt-valve.dt-valve-empty .dt-add{white-space:nowrap;flex:none;margin-left:auto}.dt-valve b{font:700 15px/1.2 var(--font-ui)}.dt-valve small{color:#c8c0ae;font:500 13px/1.3 var(--font-ui)}.dt-valves,.dt-entries{flex-direction:column;gap:8px;display:flex}.dt-gal{color:#e0b84c;font:700 18px/1 var(--font-ui);font-variant-numeric:tabular-nums;white-space:nowrap;justify-self:end}.dt-logs{flex-direction:column;gap:6px;margin:0;padding:0;list-style:none;display:flex}.dt-logs button{text-align:left;color:#f4f0e6;background:#10170f;border:1px solid #2c382e;border-radius:12px;flex-direction:column;justify-content:center;align-items:flex-start;gap:2px;width:100%;min-height:48px;padding:8px 12px;display:flex}.dt-logs button b,.dt-logs button small{display:block}.dt-logs button small{color:#c8c0ae;font:500 13px/1.3 var(--font-ui)}.dt-logs button.is-on{border-color:#e0b84c}.dt-entries{margin:0;padding:0;list-style:none}.dt-entries li,.dt-legend{color:#c8c0ae;font:600 13px/1.3 var(--font-ui);align-items:center;gap:8px;display:flex}.dt-exports{grid-template-columns:1fr 1fr;gap:8px;display:grid}.dt-exports button,.dt-add{color:#e0b84c;min-height:44px;font:700 14px/1 var(--font-ui);background:0 0;border:1px solid #e0b84c;border-radius:12px}.dt-log-line{color:#c8c0ae;font:600 14px/1.35 var(--font-ui);margin:0 0 8px}.dt-log-els{flex-direction:column;gap:6px;margin:0 0 8px;padding:0;list-style:none;display:flex}.dt-log-els li{color:#f4f0e6;align-items:center;gap:8px;min-height:32px;display:flex}.dt-log-els b{font-variant-numeric:tabular-nums;margin-left:auto}.dt-send-foot{color:#9a9486;font:600 12px/1.2 var(--font-ui);margin:4px 0 0}@keyframes dt-in{0%{opacity:0}to{opacity:1}}\n.sk-page{flex-direction:column;min-height:0;display:flex}.sk-top h1{color:#e0b84c;font:600 34px/1.1 var(--font-serif,Georgia, serif);margin:0}.sk-top{align-items:baseline;gap:10px;padding:8px 16px 0;display:flex}.sk-top span{color:#c8c0ae;font:600 16px/1.2 var(--font-ui)}.sk-page .fx-body{flex-direction:column;gap:12px;padding:8px 16px 24px;display:flex}.sk-page .sk-pill{color:#c8c0ae;min-height:28px;font:600 12px/1 var(--font-ui);border:1px dashed #6a6456;border-radius:999px;align-items:center;padding:0 10px;display:inline-flex}.sk-add,.sk-filters button,.sk-search input,.sk-card,.sk-path{color:#f4f0e6;background:#121812;border:1px solid #2c382e}.sk-add,.sk-filters button{min-height:44px;font:700 14px/1 var(--font-ui);border-radius:999px;padding:0 14px}.sk-add{color:#e0b84c;background:0 0;border-color:#e0b84c}.sk-filters{gap:8px;display:flex}.sk-filters button[aria-pressed=true]{color:#1a1408;background:#e0b84c;border-color:#e0b84c}.sk-search{border:1px solid #3a4034;border-radius:14px;align-items:center;gap:8px;min-height:48px;padding:0 12px;display:flex}.sk-search input{color:#f4f0e6;min-height:44px;font:600 16px/1 var(--font-ui);background:0 0;border:0;flex:1}.sk-card{text-align:left;border-radius:16px;gap:12px;width:100%;padding:10px;display:flex}.sk-card-copy{flex-direction:column;flex:1;gap:4px;min-width:0;display:flex}.sk-name{align-items:center;gap:8px;display:flex}.sk-name b{font:700 16px/1.2 var(--font-ui)}.sk-name em{margin:0}.sk-name em,.sk-line,.sk-empty{color:#c8c0ae;font:500 14px/1.3 var(--font-ui);font-style:normal}.sk-thumb{object-fit:cover;background:#1a2218;border-radius:14px;flex:none;place-items:center;width:56px;height:56px;display:grid;overflow:hidden}.sk-thumb.lg{width:72px;height:72px}.sk-photo{color:#8a8478;background:#242820;border:1px solid #3a4034}.sk-photo svg{display:block}.sk-amt{color:#f4f0e6;font:600 14px/1 var(--font-ui);align-items:center;gap:8px;display:flex}.sk-bar,.sk-remain{background:#1a221c;border-radius:99px;flex:1;min-width:48px;height:4px;display:block;overflow:hidden}.sk-bar i,.sk-remain i{background:#3e9a62;height:100%;display:block}.sk-bar.is-low i,.sk-remain i.is-low{background:#e0b84c}.sk-hint{color:#c8c0ae;font:500 13px/1.3 var(--font-ui)}.sk-total{color:#c8c0ae;font:600 14px/1.3 var(--font-ui);margin:0}.sk-paths,.sk-matches{flex-direction:column;gap:8px;display:flex}.sk-path,.sk-match{text-align:left;border-radius:14px;align-items:center;gap:10px;width:100%;min-height:56px;padding:8px 12px;display:flex}.sk-confirm-head{align-items:center;gap:12px;display:flex}.sk-split,.sk-units{flex-wrap:wrap;gap:8px;display:flex}.sk-field,.sk-split label,.sk-units button{min-height:48px}.sk-page .sk-note{color:#c8c0ae;font:500 14px/1.35 var(--font-ui);margin:0}.sk-pills{flex-wrap:wrap;gap:6px;display:flex}.sk-pills span{color:#f4f0e6;min-height:28px;font:700 13px/1 var(--font-ui);background:#1c2418;border-radius:999px;padding:4px 8px}.sk-log{flex-direction:column;gap:6px;display:flex}.sk-actions{gap:8px;display:flex}.sk-actions button,.sk-edit,.sk-adjust{min-height:48px}\n.tab-scroll{-webkit-overflow-scrolling:touch;touch-action:pan-y;overscroll-behavior-y:contain;flex:auto;width:100%;min-width:0;min-height:0;overflow:clip auto}.tab-scroll.is-off{display:none}.tab-scroll .fx-page,.tab-scroll .fx-body{touch-action:pan-y;flex:none;height:auto;min-height:auto;max-height:none;overflow:visible}\n.sl-page{flex-direction:column;min-height:0;display:flex}:where(.sl-top) h1{color:#e0b84c;font:600 34px/1.1 var(--font-serif,Georgia, serif);margin:0}:where(.sl-top){align-items:baseline;gap:10px;padding:8px 16px 0;display:flex}:where(.sl-top)>span{color:#c8c0ae;font:600 16px/1.2 var(--font-ui)}.sl-page .fx-body{flex-direction:column;gap:12px;padding:8px 16px 24px;display:flex}.sl-quiet{color:#c8c0ae;font:500 14px/1.35 var(--font-ui);margin:0}:where(.sl-notes) p{color:#c8c0ae;font:500 13px/1.3 var(--font-ui)}.sl-tap{color:#9a9486;font:500 14px/1.3 var(--font-ui);margin:0}.sl-sec{align-items:center;gap:8px;display:flex}.sl-sec h3{color:#e0b84c;font:700 13px/1 var(--font-ui);letter-spacing:.08em;text-transform:uppercase;margin:0}.sl-sec span{color:#c8c0ae;font:600 13px/1 var(--font-ui);margin-left:auto}.sl-stage{color:#1a1408;font:800 12px/1 var(--font-ui);background:#e0b84c;border-radius:999px;margin-left:8px;padding:4px 10px;font-style:normal}.sl-grid{grid-template-columns:1fr 1fr;gap:10px;display:grid}.sl-tile{text-align:left;color:#f4f0e6;background:#12180f;border:1px solid #3d4a3c;border-radius:18px;min-height:112px;padding:12px;position:relative}.sl-tile.is-stale{opacity:.42}.sl-tile b{font:700 16px/1.25 var(--font-ui);margin-top:10px;display:block}.sl-tile small{color:#c8c0ae;font:500 14px/1.3 var(--font-ui);margin-top:2px;display:block}.sl-tile-icon{color:#e0b84c;background:#1c2418;border-radius:12px;place-items:center;width:36px;height:36px;display:grid}.sl-tile-icon.lg{border-radius:16px;width:56px;height:56px}.sl-due{background:#e0b84c;border-radius:99px;width:8px;height:8px;position:absolute;top:14px;right:14px}.sl-rail{align-items:flex-start;display:flex}.sl-rail-step{flex:1;align-items:center;min-width:0;display:flex}.sl-rail-step>i{background:#3a4034;flex:1;height:2px;margin:0 4px 22px}.sl-rail-step>i.is-on{background:#e0b84c}.sl-rail-step button{color:#9a9486;min-width:72px;min-height:56px;font:700 11px/1 var(--font-ui);letter-spacing:.04em;text-transform:uppercase;background:0 0;border:0;flex-direction:column;align-items:center;gap:6px;display:flex}.sl-rail-step button b{width:32px;height:32px;font:700 14px/1 var(--font-ui);border:1px solid #3a4034;border-radius:99px;place-items:center;display:grid}.sl-rail-step button[data-state=done] b,.sl-rail-step button[data-state=now] b{color:#1a1408;background:#e0b84c;border-color:#e0b84c}.sl-rail-step button[data-state=done],.sl-rail-step button[data-state=now]{color:#e0b84c}.sl-lab,.sl-rec{background:#121812;border:1px solid #2c382e;border-radius:16px;flex-direction:column;gap:8px;padding:12px;display:flex}.sl-start{align-items:center;gap:12px;display:flex}.sl-start b{color:#e0b84c;font:700 22px/1.2 var(--font-serif,Georgia, serif);display:block}.sl-start small{color:#f4f0e6;font:500 15px/1.3 var(--font-ui);display:block}.sl-zone{color:#e0b84c;min-height:44px;font:700 15px/1 var(--font-ui);border:1px solid #e0b84c;border-radius:999px;align-items:center;gap:8px;margin:8px 0;padding:0 14px;display:inline-flex}.sl-zone i{border-radius:99px;width:8px;height:8px}.sl-start-steps{gap:8px;margin:8px 0 12px;padding:0;list-style:none;display:flex}.sl-start-steps li{color:#9a9486;font:600 13px/1.2 var(--font-ui);flex-direction:column;flex:1;align-items:center;gap:6px;display:flex}.sl-start-steps b{border:1px solid #3a4034;border-radius:99px;place-items:center;width:36px;height:36px;display:grid}.sl-start-steps li.is-now{color:#e0b84c}.sl-start-steps li.is-now b{color:#1a1408;background:#e0b84c;border-color:#e0b84c}.sl-form{flex-direction:column;gap:8px;display:flex}.sl-form input{color:#f4f0e6;background:#10170f;border:1px solid #3a4034;border-radius:10px;min-height:40px;padding:0 10px}.sl-values{margin:0;padding:0;list-style:none}.sl-values li{color:#f4f0e6;justify-content:space-between;min-height:32px;display:flex}\n.fv-sheet.is-hug{height:auto;max-height:min(92dvh, calc(100dvh - var(--tabbar-h) - 8px))}.fv-sheet.is-hug .fv-sheet-body{flex:0 auto;overflow:visible}.fv-sheet.is-hug .fv-sheet-foot{flex:none}.fv-pop.is-vartest{scrollbar-width:none;max-height:240px;bottom:72px;left:8px;right:8px;overflow:auto}.fv-pop.is-vartest .menu-row{align-items:center;gap:8px;width:100%;display:flex}.fv-pop.is-vartest .menu-row b{color:#e0b84c;margin-left:auto}.fx-labor-actions button{white-space:nowrap}.fx-labor-sum{flex-direction:column;gap:8px;padding:12px;display:flex}.fx-labor-sum .fx-segs{flex:none;width:100%}.fx-labor-sum .fx-segs button{white-space:nowrap}.fx-sum-step{grid-template-columns:44px minmax(0,1fr) 44px;align-items:center;height:40px;display:grid}.fx-sum-step button{color:#e0b84c;width:44px;height:36px;font:700 22px/1 var(--font-ui);background:0 0;border:0}.fx-sum-step b{text-align:center;color:#f4f0e6;min-width:0;font:650 15px/1.2 var(--font-ui);white-space:nowrap;text-overflow:ellipsis;overflow:hidden}.fx-labor-sum .fx-live{align-items:baseline;height:48px;min-height:48px;max-height:48px;margin:0;padding:0;overflow:hidden}.fx-labor-sum .fx-live>span{white-space:nowrap;text-overflow:ellipsis;min-width:0;overflow:hidden}.fx-sum-meter{flex-direction:column;gap:8px;height:38px;min-height:38px;display:flex;overflow:hidden}.fx-labor-sum .fx-barline,.fx-catbar-slot{flex:none;height:8px;margin:0}.fx-labor-sum .fx-cat-legend{flex-wrap:nowrap;align-items:center;gap:10px;height:22px;min-height:22px;margin:0;display:flex;overflow:auto hidden}.fx-labor-sum .fx-cat-legend button{color:#a2afa3;height:22px;min-height:0;font:600 12px/1 var(--font-ui);white-space:nowrap;background:0 0;border:0;flex:none;align-items:center;gap:4px;padding:0;display:inline-flex}.fx-labor-sum .fx-cat-legend i{border-radius:99px;flex:none;width:8px;height:8px}.fx-labor-sum .fx-cat-legend .is-on{color:#e0b84c}.fx-labor-sub span{text-overflow:ellipsis;white-space:nowrap;min-width:0;overflow:hidden}.fx-park{color:#a2afa3;width:100%;min-height:44px;font:600 14px/1 var(--font-ui);text-align:left;white-space:nowrap;background:0 0;border:1px solid #2c382e;border-radius:12px;padding:0 14px}.fx-park[aria-expanded=true]{color:#e0b84c;border-color:#3a4034}.fx-park-body{flex-direction:column;gap:8px;display:flex}.dt-add-pill{color:#f4f0e6;min-height:36px;font:700 14px/1 var(--font-ui);background:0 0;border:1px solid #6a6456;border-radius:999px;align-items:center;padding:0 14px;display:inline-flex}.dt-switch{align-items:center;gap:10px;display:flex}.dt-field{color:#f4f0e6;background:#12180f;border:1px solid #3a4034;border-radius:16px;flex:1;justify-content:space-between;align-items:center;min-height:48px;padding:0 14px;display:flex}.dt-field b{font:700 16px/1.2 var(--font-ui)}.dt-year{text-align:center;color:#e0b84c;min-width:64px;font:700 16px/1 var(--font-ui)}.dt-menu{flex-direction:column;gap:4px;display:flex}.dt-menu button{text-align:left;color:#f4f0e6;min-height:44px;font:600 15px/1 var(--font-ui);background:#10170f;border:1px solid #3a4034;border-radius:12px;padding:0 12px}:where(.el-mark){box-sizing:border-box;min-width:22px;height:22px;font:700 11px/1 var(--font-ui);letter-spacing:0;background:0 0;border:1.5px solid;border-radius:6px;place-items:center;padding:0 3px;font-style:normal;display:inline-grid}:where(.el-group){color:#9a9486;font:700 11px/1.2 var(--font-ui);letter-spacing:.08em;text-transform:uppercase;margin:8px 0 2px}.fx-me{color:#e0b84c;font:700 14px/1.3 var(--font-ui);margin:0 0 8px}.fx-avatars{gap:2px;display:inline-flex}.fx-avatars i{color:#e0b84c;width:18px;height:18px;font:700 10px/1 var(--font-ui);background:#1a221c;border-radius:99px;justify-content:center;align-items:center;font-style:normal;display:inline-flex}\n*{scrollbar-width:none;-ms-overflow-style:none}html,body,.app-shell,.tab-scroll,.fx-body,.fv-sheet-body,.nb-scroll,.fk-chips,.fk-rail,.dt-rail,.dt-card,.dt-morph,.lbl-pop,.map-count{scrollbar-width:none}::-webkit-scrollbar{background:0 0;width:0!important;height:0!important;display:none!important}.sk-pill{color:#c8c0ae;min-height:28px;font:600 12px/1 var(--font-ui);border:1px dashed #6a6456;border-radius:999px;align-items:center;padding:0 10px;display:inline-flex}.sk-note{color:#c8c0ae;font:500 14px/1.35 var(--font-ui);margin:0}.bld-body{flex-direction:column;gap:8px;display:flex}.bld-sec{color:#9a9486;font:700 11px/1.2 var(--font-ui);letter-spacing:.08em;text-transform:uppercase;margin:12px 0 4px}.bld-line{justify-content:space-between;align-items:center;gap:12px;min-height:36px;margin:0;display:flex}.bld-line b{color:#f4f0e6;font:600 15px/1.3 var(--font-ui);display:block}.bld-line small{color:#9a9486;font:500 13px/1.3 var(--font-ui);display:block}.bld-line em{color:#f4f0e6;text-align:right;font-style:normal;font-weight:650}.bld-meta{color:#c8c0ae;font:500 14px/1.3 var(--font-ui);margin:0}.info-count.map-count{position:static}.info-vline{color:#f4f0e6;font:500 14px/1.35 var(--font-ui);border-top:1px solid #2c382e;margin:0;padding:6px 0}.lbl-ring{z-index:70;pointer-events:none;border:1.5px solid #e0b84c;border-radius:999px;position:fixed}.lbl-pop{z-index:36;box-sizing:border-box;width:min(280px,100vw - 16px);max-height:calc(100dvh - var(--tabbar-h) - 16px);color:#f4f0e6;background:#12180f;border:1px solid #3a4034;border-radius:16px;padding:12px;position:fixed;overflow-y:auto}.lbl-pop-head{align-items:center;gap:8px;min-height:32px;display:flex}.lbl-pop-head b{min-width:0;font:700 16px/1.2 var(--font-ui);flex:1}.lbl-pop-head .swatch{border-radius:99px;flex:none;width:10px;height:8px}.lbl-pop-x{color:#c8c0ae;background:0 0;border:0;border-radius:999px;width:36px;height:36px}.lbl-pop-acts{flex-direction:column;gap:6px;margin-top:8px;display:flex}.lbl-pop-acts .btn{width:100%;min-height:48px}\n.sl-build{align-items:baseline;gap:8px;padding:0 2px;display:flex}.sl-build h3{font:600 14px/20px var(--font-ui);color:#f2efe6;margin:0}.sl-build>span{font:500 13px/18px var(--font-ui);color:#c8c0ae;white-space:nowrap;margin-left:auto}.sl-form .sl-check{min-height:44px;font:500 14px/20px var(--font-ui);color:#f2efe6;flex-direction:row;align-items:center;gap:10px;display:flex}.sl-check input{accent-color:#e0b84c;flex:none;width:20px;height:20px;margin:0}\n.scope-chip,.sl-tabs button,.dt-add-pill{position:relative}.scope-chip:before,.sl-tabs button:before,.dt-add-pill:before{content:\"\";position:absolute;inset:min(0px,50% - 22px) 0}\n.sl-proc-page{z-index:50;overscroll-behavior:contain;-webkit-overflow-scrolling:touch;background:var(--bg);color:var(--text);font:500 15px/1.35 var(--font-ui);padding:calc(env(safe-area-inset-top,0px) + 12px) 16px calc(env(safe-area-inset-bottom,0px) + 32px);flex-direction:column;gap:12px;display:flex;position:fixed;inset:0;overflow-y:auto}.sl-proc-page h2{color:var(--gold);font:600 30px/1.1 var(--font-serif,Georgia,serif);margin:0}.sl-back{min-height:var(--tap);color:var(--text-2);font:600 15px/1 var(--font-ui);background:0 0;border:0;align-self:flex-start;align-items:center;gap:6px;padding:0 12px 0 4px;display:inline-flex}.sl-proc-switch{justify-content:space-between;align-items:center;gap:12px;display:flex}.sl-zone-select select{min-height:var(--tap);background:var(--surface-1);color:var(--text);border:1px solid var(--border-strong);border-radius:var(--r-control);font:600 15px/1 var(--font-ui);padding:0 12px}.sl-proc-cap{color:var(--text-2);font:500 14px/1.3 var(--font-ui);margin:0}.sl-proc-card{background:var(--surface-1);border:1px solid var(--border-strong);border-radius:var(--r-card);flex-direction:column;gap:12px;padding:16px;display:flex}.sl-proc-card header{justify-content:space-between;align-items:baseline;gap:12px;display:flex}.sl-proc-card h3{color:var(--gold);font:650 18px/1.2 var(--font-ui);margin:0}.sl-proc-card header b{color:var(--gold);font:700 20px/1 var(--font-ui);font-variant-numeric:tabular-nums}.sl-proc-card p{color:var(--text-2);margin:0}.sl-steps{gap:8px;display:flex}.sl-steps>div{color:var(--text-3);font:600 13px/1.2 var(--font-ui);flex-direction:column;flex:1;align-items:center;gap:6px;display:flex}.sl-steps>div i{border:1px solid var(--border-strong);border-radius:var(--r-full);place-items:center;width:32px;height:32px;font-style:normal;display:grid}.sl-steps>div[data-state=now],.sl-steps>div[data-state=done]{color:var(--gold)}.sl-steps>div[data-state=now] i,.sl-steps>div[data-state=done] i{background:var(--gold);border-color:var(--gold);color:var(--on-gold)}.sl-proc-actions,.sl-save-row{gap:8px;display:flex}.sl-proc-actions>*,.sl-save-row>*{flex:1}.sl-gold,.sl-ghost{min-height:var(--tap-lg);border-radius:var(--r-control);font:700 16px/1 var(--font-ui);padding:0 16px}.sl-gold{background:var(--gold);color:var(--on-gold);border:0}.sl-ghost{color:var(--text);border:1px solid var(--border-strong);background:0 0}.sl-proc-card label{color:var(--text-2);font:600 13px/1.2 var(--font-ui);flex-direction:column;gap:4px;display:flex}.sl-proc-card input{min-height:var(--tap);background:var(--surface-2);color:var(--text);border:1px solid var(--border-strong);border-radius:var(--r-control);font:600 16px/1 var(--font-ui);padding:0 12px}.sl-help{color:var(--dead-text);font:500 14px/1.3 var(--font-ui);margin:0}\n.fx-labor-compact .fx-post-head{padding-bottom:4px}.fx-labor-compact .fx-post-body{gap:4px;padding-top:4px;padding-bottom:8px}.fx-labor-compact .fx-me{margin:0}.fx-labor-compact .fx-k{margin-bottom:4px}.fx-labor-compact .fx-post-body>.fx-k,.fx-labor-compact .scope-row>.fx-k{margin:0}.fx-labor-compact .fx-post-body>.scope-row,.fx-labor-compact .fx-cat-block{margin-bottom:4px}.fx-labor-compact .fx-cat-grid{gap:6px}.fx-labor-compact .fx-cat-grid button{flex-direction:row;gap:4px;min-height:44px;padding:0 4px}.fx-labor-compact .fx-cat-grid button i{display:none}.fx-labor-compact .fx-post-split{align-items:end}.fx-labor-compact .fx-date-pills{flex-wrap:nowrap;align-items:center;min-height:44px}\n.sp-page,.ap-page{color:#f3efe4;box-sizing:border-box;width:100%;max-width:880px;margin:0 auto;padding:12px 16px 28px}.sp-kicker{color:#c4a46a;font:650 11px/1 var(--font-ui);letter-spacing:.14em;text-transform:uppercase;margin:0}.sp-head,.ap-head{justify-content:space-between;align-items:flex-end;gap:12px;margin:4px 0 10px;display:flex}.sp-head h1,.ap-head h1{color:#e0b84c;font:650 40px/1 var(--font-serif);margin:0}.sp-select,.ap-select,.sp-input,.ap-input{color:#f3efe4;min-height:44px;font:600 15px/1 var(--font-ui);background:#121a14;border:1px solid #3a4f3f;border-radius:12px;padding:0 12px}.sp-scope{justify-content:space-between;align-items:flex-end;gap:12px;display:flex}.sp-scope b{font:650 22px/1.2 var(--font-ui)}.sp-acres{color:#9caf88;text-align:right;font-size:13px}.sp-now{justify-content:space-between;align-items:center;gap:8px;margin:12px 0;display:flex}.sp-now button,.sp-link,.ap-link{color:#e0b84c;font:650 14px/1 var(--font-ui);background:0 0;border:0;min-height:44px;padding:0}.sp-strip,.sp-tests,.sp-card,.ap-card{text-align:left;width:100%;color:inherit;background:#182118;border:1px solid #2c3b30;border-radius:16px;padding:12px 14px}.sp-strip{border-left:3px solid #e0b84c;justify-content:space-between;align-items:center;gap:12px;margin:8px 0 14px;display:flex}.sp-theory{color:#9aa696;width:100%;font:500 13px/1.35 var(--font-ui);text-align:left;background:0 0;border:0;align-items:center;gap:8px;margin:2px 0 12px;padding:0;display:flex}.sp-theory.is-open{cursor:pointer;min-height:36px}.sp-theory .is-miss{color:#e0b84c}.sp-theory-mark{color:#8f9888;flex:none;display:inline-flex}.sp-theory-ok{color:#8f9888;flex:none;margin-left:auto}.sp-year{color:#e0b84c;appearance:none;background-color:#0000;background-image:linear-gradient(45deg,#0000 50%,#e0b84c 50%),linear-gradient(135deg,#e0b84c 50%,#0000 50%);background-position:calc(100% - 14px) 14px,calc(100% - 9px) 14px;background-repeat:no-repeat;background-size:5px 5px,5px 5px;border:1px solid #e0b84c;border-radius:14px;height:34px;min-height:34px;padding:0 26px 0 12px}.vc-wrap{min-width:0;margin:0 0 10px;position:relative}.vc-wrap:after{content:\"\";pointer-events:none;background:linear-gradient(90deg,#10171000,#101710 78%);width:28px;height:100%;position:absolute;top:0;right:0}.vc-row{scrollbar-width:none;flex-wrap:nowrap;gap:8px;padding-right:24px;display:flex;overflow-x:auto}.vc-row::-webkit-scrollbar{display:none}.sp-strip small,.sp-meta,.ap-meta{color:#9caf88;font-size:13px;display:block}.sp-label{color:#8a8478;font:700 11px/1 var(--font-ui);letter-spacing:.06em;text-transform:uppercase;grid-template-columns:minmax(0,1fr) 64px 48px 86px 14px;gap:6px;margin:8px 0;display:grid}.sp-label span:not(:first-child){text-align:right;white-space:nowrap}.sp-row{width:100%;min-height:58px;color:inherit;text-align:left;background:0 0;border-top:1px solid #243028;grid-template-columns:minmax(0,1fr) 64px 48px 86px 14px;align-items:center;gap:6px;padding:6px 0;display:grid}.sp-name{align-items:center;gap:8px;min-width:0;display:flex}.sp-name>span{flex:1;min-width:0}.sp-title{align-items:center;gap:6px;min-width:0;display:flex}.sp-name b,.sp-title b{text-overflow:ellipsis;white-space:nowrap;font-size:15px;display:block;overflow:hidden}.sp-name small{color:#9caf88;text-overflow:ellipsis;white-space:nowrap;font-size:12px;display:block;overflow:hidden}.sp-yield-ask{color:#c4a574;width:100%;max-width:100%;font:600 13px/1.3 var(--font-ui);text-align:left;white-space:nowrap;text-overflow:ellipsis;background:0 0;border:0;margin:0 0 8px;padding:0;display:block;overflow:hidden}.sp-num{text-align:right;font-variant-numeric:tabular-nums;white-space:nowrap}.sp-num.is-plan,.sp-num.is-left,.sp-num.is-held{color:#e0b84c;font-weight:700}.sp-num.is-est{color:#b9a36a;font-weight:650}.sp-num.is-zero{color:#6e675c;font-weight:650}.sp-num.is-over{color:#e15b4a;font-size:12px;font-weight:750}.sp-low{color:#f3d2b4;font:700 10px/1.4 var(--font-ui);background:#6a3a22;border-radius:99px;flex:none;padding:1px 6px;font-style:normal}.sp-tag{font:700 10px/1.4 var(--font-ui);vertical-align:1px;border-radius:99px;margin-right:4px;padding:1px 7px;font-style:normal;display:inline-block}.sp-tag.is-good{color:#c6e6c0;background:#24432c}.sp-tag.is-early{color:#f6e2ae;background:#5c4616}.sp-tag.is-late{color:#f3d2b4;background:#6a3a22}.sp-tag-note{color:#c8c0ae}.sp-name small.sp-foliar{color:#a9b5aa}.sp-name small.sp-foliar b{color:#9fd3a4;font-weight:650;display:inline}.sp-foliar-sent{color:#8f988c;font:500 12px/1.3 var(--font-ui);margin:0 0 8px}.is-overplan{color:#c9a27a;font-style:normal;font-weight:650}.hs-wrap{width:100%;position:relative}.hs-wrap.is-caption{padding-bottom:14px}.hs{background:#121814;border-radius:99px;width:100%;position:relative;box-shadow:inset 0 0 0 1px #2c382e}.hs-track,.hs-fill{border-radius:99px;position:absolute;top:0;bottom:0;left:0;overflow:hidden}.hs-track{right:0}.hs-fill{z-index:1;border-radius:99px 0 0 99px}.hs-fill.is-full{border-radius:99px}.hs-canvas{height:100%;position:relative}.hs-seg{position:absolute;top:0;bottom:0}.hs-blend{width:5px;position:absolute;top:0;bottom:0;transform:translate(-50%)}.hs-over{z-index:2;pointer-events:none;background:linear-gradient(90deg,#f0a85a00,#f0a85abf);border-radius:0 99px 99px 0;position:absolute;top:0;bottom:0;right:0}.hs-pend{z-index:1;pointer-events:none;position:absolute;top:0;bottom:0}.fb-heat{margin:0 0 8px 28px}.fb-plus.is-quiet{color:#8f988c;font-style:normal}.hs-glow{z-index:1;pointer-events:none;background:radial-gradient(circle,#f0a85abf,#f0a85a00 70%);border-radius:99px;width:14px;height:14px;position:absolute;top:50%;right:-2px;transform:translate(40%,-50%)}.hs-hatch{z-index:2;pointer-events:none;background:repeating-linear-gradient(135deg,#f3c9a699 0 1.5px,#0000 1.5px 4px);border-radius:3px;height:calc(100% + 2px);position:absolute;top:-1px}.hs-bubble{z-index:3;box-sizing:border-box;pointer-events:none;background:#101710;border:1.6px solid #f2efe6e6;border-radius:99px;position:absolute;top:50%;transform:translateY(-50%)}.hs-tick{z-index:4;pointer-events:none;width:2px;height:calc(100% + 8px);position:absolute;top:-4px;transform:translate(-50%);box-shadow:0 0 0 1px #101710}.hs-cap{font:700 8.5px/1 var(--font-ui);letter-spacing:.04em;text-transform:uppercase;white-space:nowrap;position:absolute;top:16px;transform:translate(-50%)}.met-read{flex-direction:column;align-items:flex-end;gap:2px;min-width:0;line-height:1;display:flex}.met-read b{font:650 15px/1 var(--font-ui);font-variant-numeric:tabular-nums;white-space:nowrap;align-items:center;gap:3px;display:inline-flex}.met-read small{color:#8f988c;font:500 11px/1.15 var(--font-ui);white-space:nowrap}.met-check{flex:none;width:12px;height:12px}.sp-left .met-read b{font-size:13px}.met-stack{flex-direction:column;align-items:flex-end;gap:1px;min-width:0;max-width:100%;display:flex}.sp-over{color:#e15b4a;font:750 10px/1.1 var(--font-ui);white-space:nowrap}.sp-name small.is-met{color:#9fd3a4}.sc-check .sc-heat{grid-column:2/-1;margin:1px 0 6px}.ap-pace{margin:8px 0 0}.ap-pace p{color:#e9cf8f;font:500 11.5px/1.35 var(--font-ui);align-items:center;gap:6px;margin:0;display:flex}.ap-pace i{background:#e9cf8f;border-radius:99px;flex:none;width:6px;height:6px}.sp-chev{color:#8a8478;text-align:right;font-size:16px;line-height:1}.sp-num .sp-was{color:#8a8478;white-space:nowrap;font-size:10px;font-weight:650;line-height:1.1;display:block}.sp-name small.is-hold{color:#c4a574}.sp-row.is-n-held{background:#17140c;border-radius:10px}.sp-hold{color:#e0b84c;min-height:44px;font:650 14px/1.2 var(--font-ui);background:#17140c;border:1.5px solid #e0b84c;border-radius:14px;justify-content:space-between;align-items:center;gap:8px;margin:0 0 10px;padding:8px 14px;display:flex}.sp-hold span{color:#f3efe4;white-space:nowrap;font-weight:500}.sp-n-hold p{color:#f3efe4;font:500 14px/1.35 var(--font-ui);margin:0 0 8px}.sp-n-src{justify-content:space-between;align-items:center;gap:8px;display:flex}.sp-n-src p{color:#d7d0c0;font:500 13px/1.3 var(--font-ui);margin:0}.sp-n-src b{color:#e0b84c;margin-right:6px;font-weight:700}.sp-n-src small{color:#9caf88;margin-top:2px;display:block}.sp-undo,.sp-undo-ask button{color:#f3efe4;min-height:44px;font:650 14px/1 var(--font-ui);background:0 0;border:0;padding:0 2px}.sp-undo-ask{color:#f3efe4;font:500 13px/1.2 var(--font-ui);white-space:nowrap;align-items:center;gap:8px;display:flex}.sp-fold{background:#121910;border:1px solid #2c3b30;border-radius:16px;margin:0 0 8px;padding:12px}.sp-tap{color:#c8c0ae;font:500 13px/1.35 var(--font-ui);margin:8px 0 0}.sp-fold .sp-link{align-items:center;width:100%;display:flex}.sp-says{flex-wrap:wrap;gap:8px;margin:10px 0;display:flex}.sp-says button,.ap-kinds button{color:#f3efe4;background:0 0;border:1px solid #3a4f3f;border-radius:999px;min-height:40px;padding:0 12px}.sp-says button.is-on,.ap-kinds button.is-on{color:#1a1408;background:#e0b84c;border-color:#e0b84c}.sp-foot,.ap-actions{justify-content:space-between;align-items:center;gap:12px;margin-top:14px;display:flex}.sp-primary,.ap-primary{color:#1a1408;min-height:48px;font:750 15px/1 var(--font-ui);background:#e0b84c;border:0;border-radius:14px;padding:0 16px}.sp-primary:disabled,.ap-primary:disabled{opacity:.45}.sp-list{flex-direction:column;gap:8px;display:flex}.sp-list button,.ap-product{text-align:left;color:inherit;background:#182118;border:1px solid #2c3b30;border-radius:14px;min-height:64px;padding:10px 12px}.ap-kinds{gap:8px;margin:8px 0 12px;display:flex}.ap-kinds button{flex:1}.ap-pills{flex-wrap:wrap;gap:8px;margin:8px 0;display:flex}.ap-pills button{color:#f3efe4;background:0 0;border:1px solid #3a4f3f;border-radius:999px;min-height:40px;padding:0 12px}.ap-pills button.is-on{color:#1a1408;background:#e0b84c}.ap-product{align-items:center;gap:8px;width:100%;display:flex}.ap-pending{border-left:3px solid #7eb6ff}.sp-kicker{margin:0 0 2px}.sp-tests{grid-template-columns:1fr 1fr;gap:10px;margin:2px 0 8px;display:grid}.sp-test-label{color:#8a8478;font:700 10px/1 var(--font-ui);letter-spacing:.08em;text-transform:uppercase;margin:0 0 6px}.sp-test-row{grid-template-columns:1fr 1fr;gap:8px;display:grid}.sp-chip{width:100%;min-height:62px;color:inherit;text-align:left;background:#141c16;border-radius:16px;align-items:center;gap:6px;padding:8px;display:flex;position:relative}.sp-chip b{font-size:12px;line-height:1.15;display:block}.sp-chip small{color:#9caf88;font-size:11px;display:block}.sp-chip svg{fill:none;stroke:#e0b84c;stroke-width:1.6px;stroke-linecap:round;stroke-linejoin:round;flex:none;width:20px;height:20px}.sp-chip.is-done{border:1.5px solid #e0b84c}.sp-chip.is-due{border:1.5px solid #e0b84c;box-shadow:inset 0 0 0 1px #e0b84c}.sp-chip.is-missing{border:1.5px dashed #465246}.sp-chip.is-missing svg{stroke:#6d786c}.sp-chip.is-stale{background:#23180f;border:1.5px solid #d0894a}.sp-chip.is-stale svg{stroke:#d0894a}.sp-chip-check{color:#1a1408;width:16px;height:16px;font:700 10px/16px var(--font-ui);text-align:center;background:#e0b84c;border-radius:99px;font-style:normal;position:absolute;top:-6px;right:-4px}.sp-next{color:#f3efe4;text-align:left;background:#17160f;border:1px solid #4a4330;border-radius:14px;justify-content:space-between;align-items:center;gap:8px;width:100%;min-height:44px;margin:2px 0 12px;padding:10px 12px;display:flex}.sp-next em{color:#8a8478;margin-right:6px;font-style:normal}.sp-next b{color:#e0b84c;font-weight:750}.sp-switch{flex-wrap:wrap;justify-content:space-between;align-items:center;gap:8px;margin:2px 0 4px;display:flex}.sp-switch .sp-says{flex-wrap:nowrap;flex:none;margin:0}.sp-switch .sp-says button{min-height:34px;font:650 13px/1 var(--font-ui);white-space:nowrap;padding:0 12px}.sp-route-scope{color:#8a8478;font:600 11px/1.3 var(--font-ui);text-align:right}.sp-num.is-unset{color:#8a8478;font-size:12px;font-weight:500}.sp-left{justify-content:flex-end;align-items:center;min-width:0;display:flex}.sp-heat{grid-column:1/-1;min-width:0;margin:2px 16px 2px 0}.sp-open{background:#141c16;border:1px solid #2c3b30;border-radius:16px;margin:4px 0 8px;padding:2px 8px 8px}.sp-open .sp-row{border-top-color:#0000}.sp-big{justify-content:space-between;align-items:baseline;gap:10px;display:flex}.sp-big strong{color:#e0b84c;font:700 28px/1.1 var(--font-ui)}.sp-big strong.is-est{color:#b9a36a}.sp-big em{color:#c8c0ae;text-align:right;font-size:13px;font-style:normal}.sp-sentence{color:#f3efe4;font:500 14px/1.35 var(--font-ui);margin:10px 0 4px}.sp-sentence b{color:#e0b84c}.sp-math{margin:4px 0 8px;display:grid}.sp-math div{border-top:1px solid #243028;justify-content:space-between;gap:12px;padding:7px 0;font-size:13px;display:flex}.sp-math span{color:#9aa696}.sp-math b{text-align:right;font-weight:650}.sp-quiet{color:#9aa696;font:500 12px/1.35 var(--font-ui);margin:4px 0 8px}.sp-firm h3{color:#8a8478;font:700 11px/1 var(--font-ui);letter-spacing:.08em;text-transform:uppercase;margin:8px 0 0}.sp-firm-row{border-top:1px solid #243028;align-items:center;gap:8px;min-height:40px;display:flex}.sp-firm-row b{flex:1;min-width:0;font-size:14px}.sp-firm-row span{color:#9aa696;text-align:right;font-size:12px}.sp-firm-row .sp-link{flex:none;min-height:36px}.sp-fold-actions{justify-content:space-between;align-items:center;gap:8px;display:flex}.sp-sources{flex-direction:column;gap:4px;margin-top:6px;display:flex}.sp-sources a{color:#c4a574;font-size:12px}.sp-num .sp-unit,.sp-unit{color:#8a8478;font-size:9px;font-weight:600;line-height:1.15;display:block}.sp-card form,form.sp-card{display:block}form.sp-card .sp-select,form.sp-card .sp-input{box-sizing:border-box;width:100%;min-width:0;margin-top:4px;display:block}form.sp-card label.sp-meta{margin:8px 0 0}.sp-harvest-row{grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:8px;margin-top:8px;display:grid}.sp-harvest-row .sp-select,.sp-harvest-row .sp-input{margin-top:0}form.sp-card .sp-primary{width:100%;margin-top:10px}.sp-card-head span,.sp-aging{color:#e0b84c}.sp-aging{border:1px solid #e0b84c;border-radius:99px;margin-left:auto;padding:2px 8px;font-size:12px;display:inline-flex}.sp-soil-head{justify-content:flex-end;min-height:8px;display:flex}.sp-soil-sub{color:#c8c0ae;margin:0 0 10px}.sp-age{background:#2a332c;border-radius:99px;height:6px;margin:8px 0;overflow:hidden}.sp-age i{background:#e0b84c;border-radius:99px;height:100%;display:block}.sp-age.is-stale i{background:#d0894a}.sp-age-line{color:#9caf88;justify-content:space-between;font-size:12px;display:flex}.sp-jar-row{justify-content:space-between;align-items:center;gap:8px;margin:10px 0;display:flex}.sp-block{justify-content:center;align-items:center;width:100%;display:flex}.sp-center{text-align:center}.sp-soil-sheet .fv-sheet-title{font:650 22px/1.25 var(--font-serif);color:#e8d48a}.sp-target{padding:0 0 8px 36px}.sp-page{scrollbar-width:none;max-width:460px;overflow-x:clip}.sp-page::-webkit-scrollbar{display:none}.adv-sheet.fv-sheet{height:auto;max-height:92dvh}.adv-sheet .fv-sheet-title{font:650 28px/1.1 var(--font-serif);color:#f4efe4}.adv-sheet .fv-sheet-body{gap:12px}.adv-lead{color:#c8c0ae;font:500 14px/1.4 var(--font-ui);margin:0}.adv-row{border-top:1px solid #2c3b30;flex-wrap:wrap;align-items:center;gap:8px;min-height:52px;display:flex}.adv-name{min-width:0;font:650 16px/1.2 var(--font-ui);color:#f3efe4;flex:1}.adv-dot{border-radius:99px;flex:none;width:8px;height:8px}.adv-date{font:650 15px/1 var(--font-ui);color:#f3efe4}.adv-edit,.adv-skip,.adv-add,.adv-seen{min-height:36px;font:650 14px/1 var(--font-ui);color:#e0b84c;background:0 0;border:1px solid #3a4034;border-radius:999px;padding:0 14px}.adv-seen{color:#1a1408;background:#e0b84c;border-color:#e0b84c}.adv-add{border-color:#e0b84c}.adv-input{color:#f3efe4;width:72px;min-height:40px;font:650 16px/1 var(--font-ui);text-align:right;background:#12160f;border:1px solid #e0b84c;border-radius:14px;padding:0 10px}.adv-date-input{color:#f3efe4;width:138px;min-height:36px;font:650 14px/1 var(--font-ui);background:0 0;border:0}.adv-unit{color:#9caf88;font:600 13px/1 var(--font-ui)}.adv-hint{color:#e0b84c;font:600 12px/1 var(--font-ui)}.adv-note{color:#d7d0c0;font:500 13px/1.35 var(--font-ui);border:1px solid #3a4034;border-radius:16px;align-items:flex-start;gap:10px;margin-top:4px;padding:12px 14px;display:flex}.adv-note b{color:#f3efe4;font:650 14px/1.3 var(--font-ui);display:block}.adv-note small{color:#9caf88;display:block}.adv-note svg{color:#e0b84c;flex:none;margin-top:2px}.adv-actions{flex-direction:column;gap:4px;display:flex}.adv-save{color:#1a1408;width:100%;min-height:52px;font:700 16px/1 var(--font-ui);background:#e0b84c;border:0;border-radius:16px}.adv-plain{color:#c8c0ae;width:100%;min-height:44px;font:600 14px/1 var(--font-ui);background:0 0;border:0}@media (width<=420px){.sp-row,.sp-label{grid-template-columns:minmax(0,1fr) 54px 38px 82px 12px}.sp-label{letter-spacing:0}.sp-num{font-size:13px}.sp-head h1{font-size:34px}.sp-chip{min-height:56px;padding:6px}.sp-chip svg{width:16px;height:16px}}@media (width>=1024px){.sp-page,.ap-page{padding:24px 8px 40px}}.adv-note.is-set{align-items:center}.adv-set{color:#e0b84c;font:700 14px/1 var(--font-ui);background:0 0;border:0;min-height:36px;margin-left:auto;padding:0 2px}.wh-side{background:#121812;border:1px solid #3a4a38;border-radius:14px;grid-template-columns:1fr 1fr;gap:0;margin:0 0 14px;padding:3px;display:grid}.wh-side button{color:#c8c2b4;min-height:36px;font:650 14px/1 var(--font-ui);background:0 0;border:1px solid #0000;border-radius:11px}.wh-side button[aria-selected=true]{color:#e0b84c;background:#1a2218;border-color:#e0b84c}.wh{flex-direction:column;gap:10px;padding-bottom:12px;display:flex}.wh-card,.wh-valve{color:#f3efe4;background:#10170f;border:1px solid #2a382c;border-radius:16px}.wh-card{padding:12px 14px 14px}.wh-card header,.wh-label{color:#9aa696;font:650 11px/1 var(--font-ui);letter-spacing:.08em;text-transform:uppercase;justify-content:space-between;gap:8px;display:flex}.wh-need{width:100%;color:inherit;text-align:left;background:0 0;border:0;align-items:baseline;gap:8px;margin:8px 0 6px;padding:0;display:flex}.wh-need b{color:#f4f0e6;font:650 40px/1 var(--font-serif)}.wh-need b.is-state{font:650 22px/1.25 var(--font-ui)}.wh-need span{color:#d9d3c6;font:600 16px/1 var(--font-ui)}.wh-card p{color:#9aa696;font:500 13px/1.35 var(--font-ui);margin:0}.wh-label{margin:6px 2px 0}.wh-valve{padding:10px 12px 12px}.wh-open{width:100%;color:inherit;text-align:left;background:0 0;border:0;grid-template-columns:auto minmax(0,1fr) auto;align-items:start;gap:8px;padding:0;display:grid}.wh-id,.wh-when{flex-direction:column;gap:2px;min-width:0;display:flex}.wh-id b,.wh-when b{font:700 16px/1.2 var(--font-ui)}.wh-id small,.wh-when small{color:#9aa696;font:500 12px/1.3 var(--font-ui)}.wh-when{text-align:right;align-items:flex-end}.wh-when b.is-gold{color:#e0b84c}.wh-when b.is-warn{color:#e0984a}.wh-when svg{position:absolute}.wh-when{padding-right:16px;position:relative}.wh-when svg{color:#9aa696;top:2px;right:0}.wh-meter{grid-template-columns:minmax(0,1fr) auto;align-items:center;gap:10px;margin:8px 0 8px 32px;display:grid}.wh-meter i{background:#2a332c;border-radius:99px;height:6px;display:block;overflow:hidden}.wh-meter em{background:#6aa6e8;border-radius:99px;height:100%;display:block}.wh-meter button{color:#d7d1c4;font:600 12px/1.2 var(--font-ui);text-align:right;background:0 0;border:0;padding:0}.wh-pills{flex-wrap:wrap;gap:6px;margin-left:32px;display:flex}.wh-pills span{color:#e7e2d6;min-height:26px;font:600 12px/1 var(--font-ui);border:1px solid #3a4a38;border-radius:999px;align-items:center;gap:6px;padding:0 10px;display:inline-flex}.wh-pills i{border-radius:99px;width:8px;height:8px}.wh-pills .is-young{color:#e0b84c}.wh-actions{grid-template-columns:1fr 1fr;gap:8px;margin-top:4px;display:grid}.wh-actions button{color:#e0b84c;min-height:44px;font:700 15px/1 var(--font-ui);background:#121812;border:1px solid #3a4a38;border-radius:14px;justify-content:center;align-items:center;gap:6px;display:inline-flex}.wh-basis p,.wh-basis h2{margin:0 0 8px}.wh-split{border-top:1px solid #ffffff14;flex-direction:column;gap:2px;padding:8px 0;display:flex}.wh-split b{font:700 15px/1.2 var(--font-ui)}.wh-split span,.wh-split small{color:#c8c2b4;font:500 13px/1.35 var(--font-ui)}.fv-pop .menu-row.wh-sched{border:1px solid #0000}.fv-pop .menu-row.wh-sched svg{color:#6aa6e8;flex:none}.fv-pop .menu-row.wh-sched .wh-go{color:#8d978c;font:500 13px/1 var(--font-ui);margin-left:auto}.fv-pop .menu-row.wh-sched:active,.fv-pop .menu-row.wh-sched:focus-visible{border-color:#e0b84c;outline:none}.vg-sheet.fv-sheet{height:auto;max-height:92dvh}.vg-sheet .fv-sheet-title{font:650 28px/1.1 var(--font-serif);color:#f4efe4}.vg-capture .fv-sheet-title{clip:rect(0 0 0 0);width:1px;height:1px;position:absolute;overflow:hidden}.vg-sheet .fv-sheet-body{scrollbar-width:none}.vg-sheet .fv-sheet-body::-webkit-scrollbar{display:none}.vg-who{align-items:center;gap:8px;display:flex}.vg-who i{border-radius:99px;flex:none;width:8px;height:8px}.vg-who b{font:650 16px/1.2 var(--font-ui);color:#f3efe4}.vg-who span{color:#9caf88;font:600 13px/1 var(--font-ui);margin-left:auto}.vg-q{color:#f4efe4;font:650 26px/1.15 var(--font-serif);margin:8px 0 4px}.vg-choices{flex-direction:column;gap:8px;display:flex}.vg-choice{color:#9aa392;text-align:left;background:#12160f;border:1px solid #3a4034;border-radius:16px;align-items:center;gap:12px;width:100%;min-height:64px;padding:10px 12px;display:flex}.vg-choice b{color:#f3efe4;font:700 16px/1.2 var(--font-ui);display:block}.vg-choice small{color:#9caf88;font:500 13px/1.3 var(--font-ui);display:block}.vg-choice.is-on{color:#e0b84c;border-color:#e0b84c;box-shadow:inset 0 0 0 1px #e0b84c}.vg-choice svg{flex:none;margin-left:auto}.vg-bars{flex:none;align-items:flex-end;gap:3px;width:22px;height:18px;display:flex}.vg-bars i{background:currentColor;border-radius:2px;width:4px;display:block}.vg-bars i:first-child{height:7px}.vg-bars i:nth-child(2){height:12px}.vg-bars i:nth-child(3){height:17px}.vg-opt,.vg-check,.vg-switch{justify-content:space-between;align-items:center;gap:8px;display:flex}.vg-opt{color:#8a8478;font:700 11px/1 var(--font-ui);letter-spacing:.08em;text-transform:uppercase;margin-top:8px}.vg-check{min-height:44px}.vg-check>span,.vg-switch>span{color:#f3efe4;font:600 15px/1 var(--font-ui)}.vg-pair{gap:6px;display:flex}.vg-pair button,.vg-mode{color:#c8c0ae;min-height:36px;font:650 14px/1 var(--font-ui);background:0 0;border:1px solid #3a4034;border-radius:999px;padding:0 12px}.vg-pair button.is-on{color:#e0b84c;background:#3a3424;border-color:#6a5a30}.vg-photo{color:#f3efe4;min-height:52px;font:650 15px/1 var(--font-ui);border:1px solid #3a4034;border-radius:16px;align-items:center;gap:8px;margin-top:6px;padding:0 12px;display:flex}.vg-photo small{color:#9caf88;margin-left:6px;font-weight:500}.vg-photo b{color:#e0b84c;margin-left:auto;font-size:20px}.vg-photo input{opacity:0;width:1px;height:1px;position:absolute}.vg-photo-note{color:#9caf88;margin:0;font-size:12px}.vg-save{color:#1a1408;width:100%;min-height:52px;font:700 16px/1 var(--font-ui);background:#e0b84c;border:0;border-radius:16px;margin-top:8px}.vg-save:disabled{opacity:.45}.vg-delete{color:#9caf88;width:100%;min-height:40px;font:600 14px/1 var(--font-ui);background:0 0;border:0}.vg-mode{text-align:left;border-radius:16px;width:100%;padding:12px 14px;display:block}.vg-mode b,.vg-mode small{display:block}.vg-mode small{color:#9caf88;font:500 13px/1.3 var(--font-ui);margin-top:2px}.vg-mode.is-on{color:#f3efe4;border-color:#e0b84c}.vg-days{color:#f3efe4;font:600 15px/1 var(--font-ui);justify-content:space-between;align-items:center;gap:8px;display:flex}.vg-days input{color:#f3efe4;text-align:right;width:88px;min-height:40px;font:650 16px/1 var(--font-ui);background:#12160f;border:1px solid #3a4034;border-radius:12px;padding:0 10px}.vg-hint{color:#9caf88;font:500 12px/1.3 var(--font-ui);margin:0}.vg-switch{background:0 0;border:0;width:100%;min-height:48px;padding:0}.vg-switch i{background:#2a332c;border-radius:99px;flex:none;width:42px;height:26px;position:relative}.vg-switch i:after{content:\"\";background:#c8c0ae;border-radius:99px;width:20px;height:20px;position:absolute;top:3px;left:3px}.vg-switch i.is-on{background:#e0b84c}.vg-switch i.is-on:after{background:#1a1408;left:19px}.vg-card{background:#14180f;border:1px solid #6a5a30;border-radius:18px;margin:4px 0 10px;padding:12px}.vg-card header{align-items:center;gap:8px;display:flex}.vg-card header b{color:#f4efe4;font:650 18px/1.2 var(--font-ui)}.vg-card header em{color:#e0b84c;font:650 11px/1 var(--font-ui);border:1px solid #e0b84c;border-radius:99px;margin-left:auto;padding:3px 8px;font-style:normal}.vg-card>p{color:#c8c0ae;font:500 14px/1.3 var(--font-ui);margin:6px 0 10px}.vg-mark{color:#e0b84c;align-items:flex-end;gap:2px;width:16px;height:14px;display:flex}.vg-mark i{background:currentColor;border-radius:2px;width:3px;display:block}.vg-mark i:first-child{height:6px}.vg-mark i:nth-child(2){height:10px}.vg-mark i:nth-child(3){height:14px}.vg-rate{color:#1a1408;width:100%;min-height:48px;font:750 16px/1 var(--font-ui);background:#e0b84c;border:0;border-radius:14px}.vg-card ul{border-top:1px solid #2c3b30;margin:10px 0 0;padding:8px 0 0;list-style:none}.vg-card li{color:#f3efe4;min-height:28px;font:600 14px/1.2 var(--font-ui);align-items:center;gap:8px;display:flex}.vg-card li i{border-radius:99px;flex:none;width:8px;height:8px}.vg-card li small{color:#9caf88;margin-left:auto;font-weight:500}.dt-page button.dt-year{appearance:none;color:#e0b84c;white-space:nowrap;cursor:pointer;background:#12180f;border:1px solid #3a4034;border-radius:16px;flex:none;justify-content:center;align-items:center;gap:2px;min-height:48px;padding:0 12px;display:inline-flex}.dt-page .dt-plan-row{justify-content:flex-end;margin-top:-4px;display:flex}.dt-page .dt-plan-link{color:#e0b84c;min-height:32px;font:600 14px/1 var(--font-ui);background:0 0;border:0;padding:0 2px}.dt-page .tl-totals{background:#10160f;border:1px solid #2a3328;border-radius:16px;grid-template-columns:repeat(4,minmax(0,1fr));padding:10px 2px 8px;display:grid}.dt-page .tl-totals p{text-align:center;min-width:0;margin:0}.dt-page .tl-totals b{color:#f4efe4;font:700 16px/1.15 var(--font-ui);white-space:nowrap;display:block}.dt-page .tl-totals span{color:#8d897c;font:500 11px/1.2 var(--font-ui)}.dt-page .tl-sofar{flex-wrap:nowrap;align-items:center;gap:10px;min-height:32px;display:flex}.dt-page .tl-sofar .tl-year{color:#9a9486;font:500 13px/1 var(--font-ui);white-space:nowrap}.dt-page .tl-sofar .dt-info{white-space:nowrap;min-height:32px;padding:0}.dt-page .tl-sofar .dt-plan-link{white-space:nowrap;margin-left:auto}.dt-page .tl-types{scrollbar-width:none;flex-wrap:nowrap;gap:6px;display:flex;overflow-x:auto}.dt-page .tl-types::-webkit-scrollbar{display:none}.dt-page .tl-types button{color:#d9d3c5;min-height:32px;font:600 13px/1 var(--font-ui);background:0 0;border:1px solid #3a4034;border-radius:999px;flex:none;padding:0 12px}.dt-page .tl-types button[aria-pressed=true]{color:#1a1408;background:#e0b84c;border-color:#e0b84c}.dt-page .tl-tools{flex-wrap:nowrap;align-items:center;gap:8px;display:flex}.dt-page .tl-book{color:#f4efe4;min-height:40px;font:700 14px/1 var(--font-ui);white-space:nowrap;background:0 0;border:1px solid #3a4034;border-radius:999px;padding:0 12px}.dt-page .tl-week{color:#9a9486;font:650 11px/1 var(--font-ui);letter-spacing:.04em;white-space:nowrap;justify-content:space-between;gap:8px;margin:4px 0 2px;display:flex}.dt-page .tl-split{color:#9a9486;font:650 11px/1 var(--font-ui);letter-spacing:.06em;margin:12px 0 2px}.dt-page .tl-rows{margin:0;padding:0;list-style:none}.dt-page .tl-row{width:100%;min-height:52px;color:inherit;text-align:left;font:inherit;background:0 0;border:0;border-bottom:1px solid #1e261c;border-radius:0;grid-template-columns:28px minmax(0,1fr) auto;align-items:center;gap:8px;padding:8px 0;display:grid}.dt-page button.tl-row{cursor:pointer}.dt-page .tl-row.is-on{background:#161c14}.dt-page .tl-ico{color:#c8c0ae;background:#1c241c;border-radius:99px;place-items:center;width:28px;height:28px;display:grid}.dt-page .tl-ico.is-send,.dt-page .tl-ico.is-stage{color:#e0b84c;background:#2a2416}.dt-page .tl-ico.is-labor{color:#8fce7a;background:#1a2a1c}.dt-page .tl-ico.is-test{color:#c4b0e0;background:#241c32}.dt-page .tl-ico.is-water{color:#8ec8d8;background:#16242c}.dt-page .tl-ico.is-issue{color:#e07070;background:#2c1a1a}.dt-page .tl-ico.is-harvest{color:#d0a0c0;background:#2a1c28}.dt-page .tl-main{flex-direction:column;gap:3px;min-width:0;display:flex}.dt-page .tl-title{color:#f3efe4;font:650 15px/1.2 var(--font-ui);overflow-wrap:anywhere}.dt-page .tl-sub{color:#9a9486;min-width:0;font:500 12px/1.2 var(--font-ui);white-space:nowrap;align-items:center;gap:6px;display:flex}.dt-page .tl-scope{color:#d9d3c5;flex:none;align-items:center;gap:4px;display:inline-flex}.dt-page .tl-scope i{border-radius:99px;flex:none;width:7px;height:7px}.dt-page .tl-sub em{text-overflow:ellipsis;min-width:0;font-style:normal;overflow:hidden}.dt-page .tl-right{color:#f3efe4;font:650 14px/1 var(--font-ui);white-space:nowrap}.dt-page .tl-right.is-stage{color:#e0b84c}.dt-page .tl-right.is-issue{color:#e0a060}.dt-page .tl-row.is-resolved .tl-title{color:#9a9486}.dt-page .tl-row.is-resolved .tl-ico{opacity:.6}.dt-page .tl-note{text-overflow:ellipsis;white-space:nowrap;color:#9a9486;min-width:0;font:500 12px/1.2 var(--font-ui);display:block;overflow:hidden}.dt-page .tl-fold{color:#c8c0ae;width:100%;min-height:40px;font:600 13px/1 var(--font-ui);white-space:nowrap;background:0 0;border:0;justify-content:center;align-items:center;gap:6px;display:flex}.dt-page .tl-fold .is-up{transform:rotate(180deg)}.dt-page .tl-valves{color:#e0b84c;min-height:36px;font:600 14px/1 var(--font-ui);background:0 0;border:0;align-self:center;padding:0 8px}.dt-page .tl-feed .dt-inline{margin:0 0 8px 36px}.sd-scrim{z-index:70;background:#080a08b8;justify-content:center;align-items:flex-end;display:flex;position:fixed;inset:0}.sd-back{background:0 0;border:0;position:absolute;inset:0}.sd-sheet{z-index:1;scrollbar-width:none;box-sizing:border-box;color:#f3efe4;background:#10140f;border-radius:18px 18px 0 0;width:min(520px,100%);max-height:92dvh;padding:8px 16px 28px;position:relative;overflow:auto}.sd-sheet::-webkit-scrollbar{display:none}.sd-grab{background:#3a4034;border-radius:2px;width:36px;height:4px;margin:4px auto 10px}.sd-head,.sd-label,.sd-line,.sd-record p,.sd-credit{justify-content:space-between;align-items:center;gap:10px;display:flex}.sd-head p,.sd-label,.sd-scope{color:#c4a46a;font:650 12px/1.2 var(--font-ui);white-space:nowrap;margin:0}.sd-head button,.sd-edit button{color:#e0b84c;font:650 14px/1 var(--font-ui);white-space:nowrap;background:0 0;border:0}.sd-edit{gap:12px;display:flex}.sd-sheet h2{color:#f4efe4;font:680 28px/1.1 var(--font-ui);text-overflow:ellipsis;white-space:nowrap;margin:4px 0 12px;overflow:hidden}.sd-sheet section{margin:0 0 14px}.sd-label{color:#9a9486;font:650 11px/1 var(--font-ui);letter-spacing:.06em;text-transform:uppercase}.sd-label span:last-child{color:#9a9486;text-transform:none;letter-spacing:0;font-weight:600}.sd-line,.sd-record p{min-height:28px;font:550 14px/1.2 var(--font-ui);border-bottom:1px solid #1e261c;margin:0}.sd-line b,.sd-record b,.sd-shares b{text-overflow:ellipsis;white-space:nowrap;min-width:0;font-weight:650;overflow:hidden}.sd-line span,.sd-record span{white-space:nowrap;flex:none}.sd-scope{color:#d9d3c5;text-transform:none;letter-spacing:0;margin:2px 0 6px}.sd-bar{background:#1c241c;border-radius:99px;height:8px;display:flex;overflow:hidden}.sd-bar i{min-width:2px;display:block}.sd-shares{grid-template-columns:1fr 1fr;gap:6px 12px;margin:8px 0 0;padding:0;list-style:none;display:grid}.sd-shares li{color:#f3efe4;min-width:0;font:550 13px/1.2 var(--font-ui);white-space:nowrap;align-items:center;gap:6px;display:flex}.sd-shares i{border-radius:99px;flex:none;width:7px;height:7px}.sd-shares span{color:#d9d3c5;flex:none;margin-left:auto}.sd-credit{align-items:flex-start;margin-top:8px}.sd-chips{flex-wrap:wrap;gap:6px;min-width:0;display:flex}.sd-chip{color:#f3efe4;min-height:26px;font:650 13px/1 var(--font-ui);white-space:nowrap;background:#1a1f1a;border-radius:8px;align-items:center;gap:4px;padding:0 8px;display:inline-flex}.sd-missing{color:#9a9486}.sd-pick select{color:#d9d3c5;max-width:140px;height:28px;font:600 13px/1 var(--font-ui);text-align:right;background:0 0;border:0}.sd-gold{color:#e0b84c;font:650 13px/1.2 var(--font-ui);white-space:nowrap;background:#2a2114;border-radius:10px;justify-content:space-between;gap:8px;margin:8px 0;padding:8px 10px;display:flex}.sd-gold i{background:#e0703a;border-radius:99px;width:7px;height:7px;margin-right:6px;display:inline-block}.sd-record em,.sd-gold em{color:#9caf88;background:#1c2a22;border-radius:99px;margin-left:6px;padding:1px 6px;font-size:11px;font-style:normal}.sd-form{gap:8px;margin-top:8px;display:grid}.sd-form label{color:#9a9486;font:600 13px/1 var(--font-ui);white-space:nowrap;justify-content:space-between;align-items:center;gap:8px;display:flex}.sd-form input{box-sizing:border-box;color:#f3efe4;width:58%;min-width:0;height:36px;font:600 14px/1 var(--font-ui);background:#0c100d;border:1px solid #3a4f3f;border-radius:8px;padding:0 8px}.sd-msg{color:#e0a060;font:600 13px/1.3 var(--font-ui);margin:8px 0 0}.sd-delete{margin:4px 0 18px}.sd-delete p{color:#f3efe4;font:600 14px/1.35 var(--font-ui);margin:0 0 8px}.sd-delete span{gap:12px;display:flex}.sd-delete button{color:#e0b84c;font:650 14px/1 var(--font-ui);cursor:pointer;background:0 0;border:0;padding:0}.dt-page .th-list{flex-direction:column;min-width:0;display:flex}.dt-page .th-card{border-bottom:1px solid #1e261c;min-width:0;padding:6px 0 8px}.dt-page .th-head{width:100%;color:inherit;text-align:left;background:0 0;border:0;flex-direction:column;align-items:stretch;gap:3px;min-width:0;margin:0;padding:0;display:flex}.dt-page .th-top{align-items:center;gap:8px;min-width:0;display:flex}.dt-page .th-top>i{border-radius:99px;flex:none;width:8px;height:8px}.dt-page .th-top b{text-overflow:ellipsis;white-space:nowrap;color:#f3efe4;min-width:0;font:650 15px/1.2 var(--font-ui);overflow:hidden}.dt-page .th-acres{color:#9a9486;font:500 12px/1 var(--font-ui);white-space:nowrap;margin-left:auto}.dt-page .th-top svg,.dt-page .th-row>svg,.dt-page .th-method svg{color:#9a9486;flex:none}.dt-page .th-top>svg{margin-left:auto}.dt-page .th-acres+svg{margin-left:8px}.dt-page .th-top svg.is-up,.dt-page .th-row>svg.is-up,.dt-page .th-method svg.is-up{transform:rotate(180deg)}.dt-page .th-sum,.dt-page .th-empty{color:#c8c0ae;font:500 13px/1.3 var(--font-ui);white-space:nowrap;text-overflow:ellipsis;margin:0 0 0 16px;overflow:hidden}.dt-page .th-row{width:100%;min-height:46px;color:inherit;text-align:left;background:0 0;border:0;grid-template-columns:minmax(0,1fr) auto auto;align-items:center;gap:8px;min-width:0;margin:0;padding:4px 0 4px 16px;display:grid}.dt-page .th-copy{min-width:0}.dt-page .th-copy b{color:#f3efe4;font:600 14px/1.25 var(--font-ui);white-space:nowrap;text-overflow:ellipsis;display:block;overflow:hidden}.dt-page .th-says{color:#d9d3c5;font-weight:500}.dt-page .th-copy small{color:#9a9486;font:500 12px/1.2 var(--font-ui);white-space:nowrap;text-overflow:ellipsis;margin-top:2px;display:block;overflow:hidden}.dt-page .th-trend{color:#e0b84c;display:block}.dt-page .th-panel{background:#10160f;border:1px solid #2a3328;border-radius:12px;min-width:0;margin:2px 0 8px 16px;padding:10px 10px 4px}.dt-page .th-grid{align-items:center;gap:8px;min-width:0;display:grid}.dt-page .th-grid b{color:#9a9486;font:600 12px/1 var(--font-ui);text-align:center}.dt-page .th-grid>span{color:#f3efe4;min-width:0;font:600 13px/1.2 var(--font-ui);text-align:center;white-space:nowrap;text-overflow:ellipsis;overflow:hidden}.dt-page .th-code{box-sizing:border-box;color:#d9d3c5;min-width:22px;height:22px;font:700 11px/1 var(--font-ui);border:1.5px solid #9a9486;border-radius:6px;place-items:center;font-style:normal;display:inline-grid}.dt-page .th-method{color:#c8c0ae;width:100%;min-height:36px;font:600 13px/1 var(--font-ui);background:0 0;border:0;justify-content:space-between;align-items:center;gap:8px;margin-top:4px;padding:0;display:flex}.dt-page .th-method-body p{color:#d9d3c5;font:500 13px/1.3 var(--font-ui);white-space:nowrap;text-overflow:ellipsis;margin:0 0 4px;overflow:hidden}.dt-page .dt-switch .dt-field{min-width:0}.dt-page .dt-switch .dt-field b{text-overflow:ellipsis;white-space:nowrap;overflow:hidden}.dt-page .dt-year .sc-vs-label{color:#8d897c;font:500 12px/1 var(--font-ui);margin:0 4px}.dt-page .dt-years .sc-pick{align-items:stretch;gap:6px;display:flex}.dt-page .dt-years .sc-pick>button[role=option]{flex:1;min-width:0}.dt-page .dt-years .sc-vs{text-align:center;color:#c8c0ae;flex:none;width:52px;padding:0}.dt-page .dt-years .sc-vs[aria-pressed=true]{color:#1a1408;background:#e0b84c;border-color:#e0b84c}.dt-page .sc-table{grid-template-columns:minmax(0,1fr) max-content max-content max-content;column-gap:10px;min-width:0;display:grid}.dt-page .sc-table>section{grid-template-columns:subgrid;grid-column:1/-1;display:grid}.dt-page .sc-table section+section{margin-top:16px}.dt-page .sc-head,.dt-page .sc-row{grid-template-columns:subgrid;grid-column:1/-1;align-items:center;display:grid}.dt-page .sc-head{align-items:end;min-height:22px}.dt-page .sc-kicker{color:#8d897c;font:650 11px/1 var(--font-ui);letter-spacing:.08em;text-transform:uppercase;white-space:nowrap}.dt-page .sc-head b{color:#8d897c;font:650 11px/1 var(--font-ui);letter-spacing:.04em;text-align:right;text-transform:uppercase;white-space:nowrap}.dt-page .sc-head b.is-now{color:#e0b84c;text-transform:none}.dt-page .sc-row{border-bottom:1px solid #1e261c;min-height:40px}.dt-page button.sc-row{width:100%;color:inherit;text-align:left;font:inherit;cursor:pointer;background:0 0;border-top:0;border-left:0;border-right:0;border-radius:0;margin:0;padding:0}.dt-page .sc-name{color:#f3efe4;align-items:center;gap:8px;min-width:0;display:flex}.dt-page .sc-name .el-mark{flex:none}.dt-page .sc-name b{text-overflow:ellipsis;white-space:nowrap;min-width:0;font:600 14px/1.2 var(--font-ui);overflow:hidden}.dt-page .sc-name svg{color:#9a9486;flex:none}.dt-page .sc-name svg.is-up{transform:rotate(180deg)}.dt-page .sc-dot{border-radius:99px;flex:none;width:8px;height:8px}.dt-page .sc-row.is-part .sc-name{padding-left:12px;box-shadow:inset 1px 0 #2a3328}.dt-page .sc-row.is-part .sc-name b{font-weight:500}.dt-page .sc-num{color:#f3efe4;font:650 14px/1 var(--font-ui);font-variant-numeric:tabular-nums;text-align:right;white-space:nowrap}.dt-page .sc-num.is-now{color:#e0b84c}.adv-pick-note{text-align:left;width:140px}.hv-sheet.fv-sheet{height:auto;max-height:92dvh}.hv-sheet .fv-sheet-head{align-items:baseline;gap:12px;display:flex}.hv-sheet .fv-sheet-title{font:650 28px/1.1 var(--font-serif);color:#f4efe4;flex:1}.hv-sheet .fv-sheet-body{scrollbar-width:none;gap:14px}.hv-sheet .fv-sheet-body::-webkit-scrollbar{display:none}.hv-year{color:#e0b84c;font:650 18px/1 var(--font-ui)}.hv-grid{grid-template-columns:minmax(0,1.5fr) auto auto auto;align-items:center;column-gap:10px;display:grid}.hv-head,.hv-row{grid-template-columns:subgrid;grid-column:1/-1;align-items:center;display:grid}.hv-head{color:#8d897c;min-height:22px;font:650 11px/1 var(--font-ui);letter-spacing:.06em;text-transform:uppercase;text-align:right}.hv-head span:first-child{text-align:left}.hv-row{border-top:1px solid #1e261c;min-height:52px}.hv-who{flex-direction:column;gap:3px;min-width:0;display:flex}.hv-who b{color:#f3efe4;min-width:0;font:650 15px/1.2 var(--font-ui);align-items:center;gap:8px;display:flex}.hv-who b i{border-radius:99px;flex:none;width:8px;height:8px}.hv-who small{color:#8d897c;font:500 12px/1.3 var(--font-ui);text-overflow:ellipsis;white-space:nowrap;overflow:hidden}.hv-date,.hv-brix,.hv-tons{color:#f3efe4;font:600 14px/1 var(--font-ui);font-variant-numeric:tabular-nums;text-align:right;white-space:nowrap}.hv-tons.is-on{color:#e0b84c;text-align:center;border:1px solid #e0b84c;border-radius:8px;justify-self:end;min-width:36px;padding:4px 8px}.hv-empty{color:#8d897c;grid-column:1/-1;margin:8px 0}.hv-foot{justify-content:space-between;align-items:center;gap:10px;min-height:36px;margin-top:8px;display:flex}.hv-foot b{color:#f3efe4;font:650 15px/1.2 var(--font-ui)}.hv-carry{color:#d7c48a;min-height:28px;font:650 12px/1 var(--font-ui);white-space:nowrap;background:#243024;border-radius:999px;align-items:center;gap:6px;padding:0 10px;display:inline-flex}.hv-carry svg{color:#e0b84c}.dt-page .nr{flex-direction:column;gap:8px;min-width:0;display:flex}.dt-page .nr h2{color:#e0b84c;font:650 28px/1.1 var(--font-ui);margin:4px 0 0}.dt-page .nr-total{justify-content:space-between;align-items:baseline;gap:8px;margin:0;display:flex}.dt-page .nr-total span{color:#8d897c;font:600 11px/1 var(--font-ui);letter-spacing:.06em;text-transform:uppercase}.dt-page .nr-total b{color:#f4efe4;font:700 28px/1 var(--font-ui);font-variant-numeric:tabular-nums}.dt-page .nr-total small{color:#8d897c;font:550 13px/1 var(--font-ui);margin-left:8px}.dt-page .nr-meter{min-height:28px;position:relative}.dt-page .nr-bar{background:#1c2418;border-radius:999px;height:12px;display:flex;position:relative;overflow:hidden}.dt-page .nr-bar i{min-width:0;height:100%;display:block}.dt-page .nr-tick{background:#f4efe4;width:2px;height:16px;position:absolute;top:-2px;transform:translate(-1px)}.dt-page .nr-tick-label{color:#8d897c;font:500 11px/1 var(--font-ui);white-space:nowrap;margin:0;position:absolute;top:16px;transform:translate(-50%)}.dt-page .nr-sources p,.dt-page .nr-scope p{border-bottom:1px solid #242b20;align-items:center;gap:8px;min-height:32px;margin:0;display:grid}.dt-page .nr-sources p{grid-template-columns:10px minmax(0,1fr) auto}.dt-page .nr-sources i,.dt-page .nr-scope i{background:#8d897c;border-radius:99px;width:8px;height:8px}.dt-page .nr-sources span,.dt-page .nr-scope span{color:#e7e1d4;min-width:0;font:550 14px/1.2 var(--font-ui);text-overflow:ellipsis;white-space:nowrap;overflow:hidden}.dt-page .nr-sources b,.dt-page .nr-scope span:not(:first-child){font-variant-numeric:tabular-nums;text-align:right}.dt-page .nr-sources b{color:#f4efe4;font:650 14px/1 var(--font-ui)}.dt-page .nr-sources .is-miss span,.dt-page .nr-sources .is-wait span,.dt-page .nr-scope .is-wait{color:#c4a574;white-space:normal;font-size:12px;line-height:1.15}.dt-page .nr-factor{align-items:center;gap:8px;min-height:32px;display:flex}.dt-page .nr-factor input,.dt-page .nr-factor>b{color:#f4efe4;width:64px;font:650 14px/32px var(--font-ui);text-align:right;background:#12180f;border:1px solid #3a4034;border-radius:8px;margin:0;padding:0 8px}.dt-page .nr-factor>b{background:0 0;border:0;width:auto;padding:0;display:inline-block}.dt-page .nr-factor button{color:#c4a574;font:550 13px/1 var(--font-ui);background:0 0;border:0;padding:0}.dt-page .nr-cite{color:#d7c48a;font:500 13px/1.3 var(--font-ui);margin:0}.dt-page .nr-net{justify-content:space-between;align-items:baseline;margin:4px 0 0;display:flex}.dt-page .nr-net span{color:#f4efe4;font:650 15px/1 var(--font-ui)}.dt-page .nr-net b{color:#e0b84c;font:700 18px/1 var(--font-ui);font-variant-numeric:tabular-nums}.dt-page .nr-scope{margin-top:8px}.dt-page .nr-scope p{grid-template-columns:minmax(0,1.4fr) minmax(52px,.7fr) minmax(72px,.9fr) minmax(44px,.6fr)}.dt-page .nr-scope p span:first-child{align-items:center;gap:6px;display:flex}.dt-page .nr-head span{color:#8d897c;font:600 10px/1 var(--font-ui);letter-spacing:.04em;text-transform:uppercase}.dt-page .nr-scope .is-on span{color:#e0b84c}.dt-page .nr-pdf{color:#1a1408;width:100%;min-height:48px;font:700 16px/1 var(--font-ui);cursor:pointer;background:#e0b84c;border:0;border-radius:14px;justify-content:center;align-items:center;gap:8px;margin-top:8px;display:flex}.dt-page .nr-sources button{width:100%;min-height:32px;color:inherit;text-align:left;cursor:pointer;background:0 0;border:0;border-bottom:1px solid #242b20;grid-template-columns:10px minmax(0,1fr) auto;align-items:center;gap:8px;margin:0;padding:0;display:grid}.dt-page .nr-sources .has-sub{align-items:start;padding:6px 0}.dt-page .nr-sources .nr-sub{color:#9caf88;font:500 11px/1.25 var(--font-ui);white-space:normal;margin-top:2px;display:block}.dt-page .nr-sources b small{color:#c4a574;font:600 11px/1.2 var(--font-ui);text-align:right;margin-top:2px;display:block}.wt-sheet.fv-sheet{height:auto;max-height:92dvh}.wt-sheet .fv-sheet-head{align-items:baseline;gap:12px;display:flex}.wt-sheet .fv-sheet-title{font:650 28px/1.1 var(--font-serif);color:#f4efe4;flex:1}.wt-sheet .fv-sheet-body{scrollbar-width:none;gap:8px}.wt-sheet .fv-sheet-body::-webkit-scrollbar{display:none}.wt-year{color:#e0b84c;font:650 18px/1 var(--font-ui)}.wt-formula{color:#d7c48a;font:550 12px/1.35 var(--font-ui);margin:0}.wt-list,.wt-form,.wt-fold{flex-direction:column;gap:8px;display:flex}.wt-row,.wt-line{color:#e7e1d4;text-align:left;background:0 0;border:0;border-bottom:1px solid #242b20;grid-template-columns:minmax(0,1fr) auto;align-items:center;gap:4px 10px;width:100%;margin:0;padding:8px 0;display:grid}.wt-row b{font:650 15px/1.2 var(--font-ui);grid-column:1}.wt-row span{color:#9caf88;font:500 12px/1.2 var(--font-ui);grid-column:1}.wt-row em{color:#f4efe4;font:650 14px/1 var(--font-ui);grid-area:1/2/span 2;font-style:normal}.wt-line span{color:#9caf88;font:600 12px/1 var(--font-ui)}.wt-line input,.wt-line select{color:#f3efe4;min-height:36px;font:650 14px/1 var(--font-ui);background:#12160f;border:1px solid #3a4034;border-radius:12px;padding:0 10px}.wt-units{gap:8px;display:flex}.wt-units button,.wt-pick,.wt-more,.wt-add,.wt-delete{color:#e0b84c;min-height:36px;font:650 14px/1 var(--font-ui);background:0 0;border:1px solid #3a4034;border-radius:999px;padding:0 14px}.wt-units button[aria-pressed=true],.wt-pick[aria-pressed=true]{color:#1a1408;background:#e0b84c;border-color:#e0b84c}.wt-save{color:#1a1408;width:100%;min-height:48px;font:700 16px/1 var(--font-ui);background:#e0b84c;border:0;border-radius:14px}.wt-empty,.wt-error{color:#c4a574;font:600 13px/1.3 var(--font-ui);margin:0}.wt-read p{color:#9caf88;font:500 12px/1.4 var(--font-ui);justify-content:space-between;gap:8px;margin:0;display:flex}.wt-read b{color:#f4efe4;font-weight:650}.dt-page .dt-top{align-items:center}.dt-page .dt-export{color:#e0b84c;background:#121a14;border:1px solid #3a4034;border-radius:12px;place-items:center;width:40px;height:40px;margin-left:auto;display:grid}.ex-sheet .fv-sheet-body{scrollbar-width:none}.ex-sheet .fv-sheet-body::-webkit-scrollbar{width:0;height:0}.ex-sheet .fv-sheet-head{align-items:baseline;gap:12px;display:flex}.ex-sheet .fv-sheet-title{font:650 28px/1.1 var(--font-serif);color:#f4efe4;flex:1}.ex-field{color:#9caf88;font:600 14px/1 var(--font-ui);margin-right:4px}.ex-k{color:#8d907f;font:650 11px/1 var(--font-ui);letter-spacing:.14em;text-transform:uppercase;margin:16px 0 8px}.ex-k:first-of-type{margin-top:2px}.ex-chips{flex-wrap:wrap;gap:8px;display:flex}.ex-chip{color:#f4efe4;min-height:36px;font:600 13px/1 var(--font-ui);background:0 0;border:1px solid #3a4034;border-radius:999px;padding:0 14px}.ex-chip.is-on{color:#1a1408;background:#e0b84c;border-color:#e0b84c}.ex-span{grid-template-columns:1fr 1fr;gap:8px;margin-top:10px;display:grid}.ex-span label{color:#f4efe4;background:#121a14;border:1px solid #3a4034;border-radius:12px;justify-content:space-between;align-items:center;min-height:44px;padding:0 12px;display:flex;position:relative}.ex-span b{font:650 14px/1 var(--font-ui)}.ex-span svg{color:#8d907f;flex:none}.ex-span input{opacity:0;cursor:pointer;position:absolute;inset:0}.ex-reports{flex-direction:column;display:flex}.ex-row{color:#f4efe4;text-align:left;cursor:pointer;background:0 0;border:0;border-bottom:1px solid #2a3128;grid-template-columns:18px 1fr auto;align-items:center;gap:10px;min-height:48px;display:grid}.ex-row i{box-sizing:border-box;border:1.5px solid #6f7b70;border-radius:50%;width:16px;height:16px}.ex-row.is-on i{background:radial-gradient(circle,#e0b84c 0 5px,#0000 6px);border-color:#e0b84c}.ex-row b{font:650 15px/1.2 var(--font-ui)}.ex-row span{color:#8d907f;font:550 12px/1 var(--font-ui)}.ex-row.is-on b,.ex-row.is-on>span{color:#e0b84c}.ex-fmt{font-style:normal}.ex-fmt button{color:#8d907f;font:650 12px/1 var(--font-ui);background:0 0;border:0;padding:0 2px}.ex-fmt button[aria-pressed=true]{color:#e0b84c}.ex-sheet .fv-sheet-foot{display:block}.ex-go{color:#1a1408;width:100%;min-height:48px;font:700 16px/1 var(--font-ui);background:#e0b84c;border:0;border-radius:14px}.tab-scroll .dt-page.fx-page,.tab-scroll .dt-page .fx-body{touch-action:pan-x pan-y;min-width:0;max-width:100%}.dt-page{width:100%;min-width:0;max-width:100%;overflow-x:clip}.dt-page .fx-body{width:100%;min-width:0;max-width:100%}.dt-page .vc-wrap,.dt-page .tl-types-wrap{width:100%;min-width:0;max-width:100%;overflow:hidden}.dt-page .vc-row,.dt-page .tl-types{touch-action:pan-x pan-y;overscroll-behavior-x:contain;max-width:100%}.dt-page .vc-row .scope-chip,.dt-page .tl-types button{flex:none}.dt-page .vc-wrap:after{opacity:0}.dt-page .vc-wrap.is-more:after{opacity:1}.dt-page .tl-types-wrap{position:relative}.dt-page .tl-types-wrap.is-more:after{content:\"\";pointer-events:none;background:linear-gradient(90deg,#10171000,#101710 80%);width:28px;position:absolute;top:0;bottom:0;right:0}.vm{flex-direction:column;flex:none;align-items:center;width:20px;display:inline-flex}.vm>span{box-sizing:border-box;color:#f4efe4;width:20px;height:20px;font:700 11px/1 var(--font-ui);background:0 0;border:1.4px solid #e7e1d4;border-radius:99px;place-items:center;display:grid}.vm>i{background:#8d897c;border-radius:1px;width:1.4px;height:4px;margin-top:0}.fx-valve-name{align-items:center;gap:8px;display:inline-flex}.valve-row .vm{align-self:center}.nr-back.fx-back{color:#e0b84c;width:auto;height:auto;min-height:32px;font:650 16px/1 var(--font-ui);justify-content:flex-start;padding:0}.dt-page .nr-scope.is-no-net p{grid-template-columns:minmax(0,1.4fr) minmax(52px,.7fr) minmax(72px,.9fr)}.dt-page .nr-scope .is-dash,.dt-page .nr-scope .is-on span.is-dash{color:#8d897c}.wx-empty{color:#8d897c;font:500 13px/1.3 var(--font-ui);margin:4px 0 0}.hv-plan{color:#e0b84c;font:650 14px/1.3 var(--font-ui);background:0 0;border:0;padding:0}.fs-cover{z-index:40;background:#101710;flex-direction:column;min-height:0;display:flex;position:absolute;inset:0}.fs-cover .fx-page{flex:1;width:100%;min-height:0}.fs-setup .fx-body{scrollbar-width:none}.fs-setup .fx-body::-webkit-scrollbar{display:none}.fs-setup .fs-back.fx-back{color:#e0b84c;width:auto;height:auto;min-height:36px;font:650 16px/1 var(--font-ui);white-space:nowrap;justify-content:flex-start;align-items:center;padding:0 8px 0 10px;display:inline-flex}.fs-done{color:#e0b84c;font:650 17px/1 var(--font-ui);background:0 0;border:0;margin-left:auto;padding:8px 10px}.fs-done:disabled{opacity:.4}.fs-k{color:#8d897c;font:650 11px/1 var(--font-ui);letter-spacing:.14em;text-transform:uppercase;margin:14px 2px 6px}.fs-setup .fx-body>.fs-k:first-child,.fs-setup .fx-body>.fs-head:first-child .fs-k{margin-top:2px}.fs-card{border:1px solid #e7e1d42e;border-radius:16px;overflow:hidden}.fs-setup .fs-card .fx-line{width:100%;min-height:52px;color:inherit;text-align:left;background:0 0;border:0;border-bottom:1px solid #e7e1d41f;border-radius:0}.fs-setup .fs-card .fx-line:last-child{border-bottom:0}.fs-tail{color:#f4efe4;justify-content:flex-end;align-items:center;gap:8px;min-width:0;margin-left:auto;display:inline-flex}.fs-tail b{color:#f4efe4;font:650 16px/1.2 var(--font-ui)}.fs-tail svg{color:#8d897c;flex:none}.fs-dim{color:#8d897c;font:500 13px/1.2 var(--font-ui);font-style:normal}.fs-chip{color:#9caf88;font-style:normal;font:600 12px/16px var(--font-ui);border:1px solid #6f8f62;border-radius:99px;padding:2px 8px}.fs-note{color:#8d897c;font:500 13px/1.35 var(--font-ui);margin:0;padding:0 14px 12px}.fs-src,.fs-err{color:#cfc8b8;font:500 14px/1.35 var(--font-ui);margin:0 0 8px}.fs-err{color:#e0b84c}.fs-num{color:#f4efe4;font:600 16px/1 var(--font-ui);border:1px solid #e7e1d459;border-radius:12px;align-items:center;gap:4px;margin-left:auto;padding:0 10px 0 4px;display:inline-flex}.fs-setup .fs-card .fs-num input,.fs-setup .fs-card input.fs-zip{text-align:right;flex:none;width:52px;min-width:36px;min-height:40px;padding:0}.fs-head{justify-content:space-between;align-items:baseline;gap:8px;display:flex}.fs-head .fs-k{margin-bottom:0}.fs-head .fs-dim{text-align:right;margin-left:auto}.fs-pills{flex-wrap:wrap;gap:8px;display:flex}.fs-pill{color:#f4efe4;font:600 15px/1 var(--font-ui);background:0 0;border:1px solid #e7e1d447;border-radius:999px;align-items:center;gap:8px;padding:7px 12px 7px 8px;display:inline-flex}.fs-pill>i{border-radius:99px;flex:none;width:8px;height:8px;display:inline-block}.fs-valves .vm>i{display:none}.fs-setup .fs-alerts{color:#f4efe4;background:0 0;border:0;border-radius:0;width:100%;padding-left:2px;padding-right:2px}.fs-setup .fs-alerts svg{color:#8d897c;margin-left:auto}.vs-setup .fx-body{scrollbar-width:none}.vs-setup .fx-body::-webkit-scrollbar{display:none}.vs-dot{border-radius:99px;flex:none;width:14px;height:14px;display:inline-block}.vs-old{color:#8d897c;font:500 13px/1.35 var(--font-ui);margin:0;padding:0 14px 12px}.vs-move{color:#e0b84c;font:600 13px/1.2 var(--font-ui);background:0 0;border:0;padding:0}.vs-setup .fs-tail b.vs-measure{color:#e0b84c}.vs-setup .vs-valve{color:#f4efe4;align-items:center;gap:8px;min-width:0;display:inline-flex}.vs-setup .vs-valve b{color:#f4efe4;font:650 16px/1.2 var(--font-ui)}.vs-setup .vs-valve small{color:#8d897c;font:500 13px/1.2 var(--font-ui)}.vs-setup .vs-label{color:#c9c3b4;font:500 16px/20px var(--font-ui);text-align:left;background:0 0;border:0;padding:0}.vs-pct{color:#f4efe4;font:600 16px/1 var(--font-ui);border:1px solid #e7e1d459;border-radius:12px;align-items:center;gap:2px;margin-left:auto;padding:0 10px;display:inline-flex}.vs-setup.fs-setup .fs-card .vs-pct input{text-align:right;flex:none;width:42px;min-width:28px;min-height:40px;padding:0}.vs-brix{align-items:center;gap:6px;margin-left:auto;display:inline-flex}.vs-setup.fs-setup .fs-card .vs-brix input{text-align:right;flex:none;width:48px;min-width:32px;min-height:40px;padding:0}.vs-src{color:#c9c3b4;font:500 15px/1.4 var(--font-ui);margin:0 0 10px}.vs-shade{flex-direction:column;gap:8px;margin:0 0 8px;display:flex}.vs-shade span{color:#c9c3b4;font:500 15px/1.35 var(--font-ui)}.vs-shade input{color:#f4efe4;min-height:44px;font:600 18px/1 var(--font-ui);background:0 0;border:1px solid #e7e1d459;border-radius:12px;padding:0 12px}.vs-checks{flex-direction:column;gap:8px;margin-top:8px;display:flex}.vs-checks label{color:#f4efe4;font:500 15px/1.3 var(--font-ui);align-items:center;gap:8px;display:flex}.wxp-page .fx-body{scrollbar-width:none}.wxp-page .fx-body::-webkit-scrollbar{display:none}.wxp-page .fx-bar{align-items:flex-start}.wxp-page .fs-back.fx-back{color:#e0b84c;width:auto;height:auto;min-height:36px;font:650 16px/1 var(--font-ui);white-space:nowrap;background:0 0;border:0;justify-content:flex-start;align-items:center;padding:0 8px 0 10px;display:inline-flex}.wxp-page .fx-titles{flex:1;min-width:0}.wxp-page .fx-titles h1{color:#e0b84c;font-family:var(--font-serif,Georgia, serif);margin:0;font-size:34px;font-weight:650;line-height:1}.wxp-gear{color:#e0b84c;background:0 0;border:1px solid #e0b84c73;border-radius:14px;place-items:center;width:42px;height:42px;margin-left:auto;display:grid}.wxp-gear:disabled{opacity:.4}.wxp-sub{color:#c9c3b4;font:500 14px/1.2 var(--font-ui);align-items:center;gap:8px;margin:2px 0 14px;display:flex}.wxp-sub>span:first-child{color:#f4efe4}.wxp-chip{color:#8d897c;font:600 12px/16px var(--font-ui);border:1px solid #e7e1d447;border-radius:99px;padding:2px 8px}.wxp-chip.is-station{color:#9caf88;border-color:#6f8f62}.wxp-head{justify-content:space-between;align-items:center;gap:8px;margin:16px 0 8px;display:flex}.wxp-page h2{color:#8d897c;font:650 11px/1 var(--font-ui);letter-spacing:.14em;text-transform:uppercase;margin:0}.wxp-head small,.wxp-chart p,.wxp-page .wx-empty{color:#8d897c;font:500 13px/1.35 var(--font-ui)}.wxp-switch{border:1px solid #e7e1d433;border-radius:999px;padding:2px;display:inline-flex}.wxp-switch button{color:#c9c3b4;font:600 13px/1 var(--font-ui);background:0 0;border:1px solid #0000;border-radius:999px;padding:6px 10px}.wxp-switch button[aria-pressed=true]{color:#e0b84c;border-color:#e0b84cb3}.wxp-tiles{grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;display:grid}.wxp-tiles p{border:1px solid #e7e1d42e;border-radius:16px;min-width:0;margin:0;padding:10px 10px 8px}.wxp-tiles span,.wxp-tiles small{color:#8d897c;font:500 12px/1.2 var(--font-ui);display:block}.wxp-tiles b{color:#f4efe4;font:650 22px/1.1 var(--font-ui);margin:4px 0 2px;display:block}.wxp-rows{margin-top:8px}.wxp-day{color:#f4efe4;min-height:36px;font:500 14px/1 var(--font-ui);border-top:1px solid #e7e1d41a;grid-template-columns:52px 36px minmax(0,1fr) 36px 36px auto;align-items:center;gap:6px;display:grid}.wxp-day>span:first-child{color:#f4efe4}.wxp-day b{text-align:right;font-weight:600}.wxp-day>i{background:#e7e1d424;border-radius:99px;height:6px;display:block;position:relative}.wxp-day>i em{background:linear-gradient(90deg,#8fb4c9,#e0b84c);border-radius:99px;position:absolute;top:0;bottom:0}.wxp-day>em{text-align:right;color:#c9c3b4;font-style:normal}.wxp-tag{color:#d5e4ee;font:600 12px/1 var(--font-ui);border:1px solid #6d8ea3;border-radius:99px;justify-self:end;padding:3px 8px}.wxp-tag.is-hot{color:#e0b84c;border-color:#a6843f}.wxp-k{margin:18px 0 8px}.wxp-vs,.wxp-links,.wxp-chart{border:1px solid #e7e1d42e;border-radius:16px;overflow:hidden}.wxp-vs p,.wxp-links button{color:#c9c3b4;text-align:left;min-height:46px;font:500 15px/1.2 var(--font-ui);background:0 0;border-bottom:1px solid #e7e1d41a;grid-template-columns:minmax(0,1fr) auto auto;align-items:center;gap:10px;margin:0;padding:0 12px;display:grid}.wxp-vs p:last-child,.wxp-links button:last-child{border-bottom:0}.wxp-vs b,.wxp-links b{color:#f4efe4;font:650 16px/1.2 var(--font-ui);text-align:right}.wxp-vs em{color:#8d897c;text-align:right;min-width:64px;font-style:normal}.wxp-links button{width:100%}.wxp-links svg{color:#8d897c}.wxp-chart{padding:8px 8px 10px}.wxp-chart svg{width:100%;height:auto;display:block}.wxp-chart p{margin:4px 4px 0}.wxp-line{fill:none;stroke-width:2px}.wxp-line.is-now{stroke:#e0b84c}.wxp-line.is-last{stroke:#8d897c;stroke-dasharray:4 3}.wxp-year{fill:#8d897c;font:650 11px var(--font-ui)}.wxp-year.is-now{fill:#e0b84c}.wxp-tick{fill:#8d897c;font:500 10px var(--font-ui)}.wxp-spray{margin:14px 0 6px}.wxp-forecast{color:#8fbf8a;font:650 12px/1 var(--font-ui);letter-spacing:.08em;text-transform:uppercase;background:0 0;border:0;padding:0}.wxp-src,.wxp-risk,.wxp-notes{color:#c9c3b4;font:450 13px/1.35 var(--font-ui);margin:0 0 8px}.wxp-card{border:1px solid #e7e1d42e;border-radius:18px;padding:14px 14px 12px}.wxp-card-top{justify-content:space-between;align-items:flex-start;gap:8px;display:flex}.wxp-card h3{color:#f4efe4;font:620 32px/1.05 var(--font-ui);letter-spacing:-.03em;margin:0}.wxp-side{color:#8fbf8a;font:650 15px/1 var(--font-ui);padding-top:10px}.wxp-subline{color:#c9c3b4;font:500 15px/1.35 var(--font-ui);margin:6px 0 12px}.wxp-strip{grid-template-columns:repeat(12,minmax(0,1fr));gap:4px;display:grid}.wxp-cell{flex-direction:column;align-items:center;gap:4px;min-width:0;display:flex}.wxp-cell i{background:#1c241e;border-radius:5px;width:100%;height:22px;display:block}.wxp-cell.is-ok i{background:#3f6b48}.wxp-cell.is-caution i{background:#c4a574}.wxp-cell.is-now i{box-shadow:inset 0 0 0 1.5px #f4efe4}.wxp-cell span{color:#8d897c;font:500 9px/1 var(--font-ui)}.wxp-sulfur{color:#e0b84c;font:600 13px/1.3 var(--font-ui);margin:8px 0 0}.wxp-rain{color:#e08a3c;font:650 14px/1.3 var(--font-ui);align-items:center;gap:6px;margin:8px 0 0;display:flex}.wxp-chips{grid-template-columns:repeat(4,minmax(0,1fr));gap:8px;margin-top:10px;display:grid}.wxp-chipday{border:1px solid #e7e1d429;border-radius:14px;min-width:0;padding:8px 8px 10px}.wxp-chipday.is-open{border-color:#3f6b48}.wxp-chipday b{color:#f4efe4;font:700 14px/1.2 var(--font-ui);display:block}.wxp-chipday span{color:#c9c3b4;font:500 12px/1.25 var(--font-ui);margin-top:4px;display:block}.wxp-chipday.is-open span{color:#d7e6d4}.th-page .fx-body{scrollbar-width:none}.th-page .fx-body::-webkit-scrollbar{display:none}.th-page .fx-bar{flex-wrap:wrap;align-items:flex-start}.th-page .fs-back.fx-back{color:#e0b84c;width:auto;height:auto;min-height:36px;font:650 16px/1 var(--font-ui);white-space:nowrap;background:0 0;border:0;flex:1 0 100%;justify-content:flex-start;align-items:center;padding:0 8px 0 10px;display:inline-flex}.th-page .fx-titles{flex:1;min-width:0}.th-page .fx-titles h1{color:#e0b84c;font-family:var(--font-serif,Georgia, serif);margin:0;font-size:34px;font-weight:650;line-height:1}.th-page h2{color:#8d897c;font:650 11px/1 var(--font-ui);letter-spacing:.14em;text-transform:uppercase;margin:16px 0 8px}.th-sub{justify-content:space-between;align-items:center;gap:12px;display:flex}.th-sub p{color:#8d897c;font:500 14px/1.3 var(--font-ui);margin:0}.th-save{color:#e0b84c;font:700 16px/1 var(--font-ui);background:0 0;border:0;padding:0}.th-save:disabled{opacity:.4}.th-card{border:1px solid #e7e1d429;border-radius:16px;overflow:hidden}.th-row{color:#f4efe4;text-align:left;background:0 0;border-bottom:1px solid #e7e1d41a;flex-wrap:wrap;align-items:center;gap:8px;width:100%;min-height:52px;padding:8px 12px;display:flex}.th-row:last-child{border-bottom:0}.th-row.is-open{box-shadow:inset 0 0 0 1px #c4a574}.th-label{min-width:38%;color:inherit;text-align:left;font:550 16px/1.2 var(--font-ui);background:0 0;border:0;flex:1;padding:0}.th-row em{color:#8d897c;font-style:normal;font:500 13px/1 var(--font-ui)}.th-num{color:#f4efe4;text-align:center;width:58px;height:36px;font:650 16px/1 var(--font-ui);background:#121612;border:1px solid #e7e1d459;border-radius:12px}.th-num::-webkit-outer-spin-button{appearance:none;margin:0}.th-num::-webkit-inner-spin-button{appearance:none;margin:0}.th-to,.th-unit{color:#c9c3b4;font:500 14px/1 var(--font-ui)}.th-go{color:#c9c3b4;font:500 14px/1 var(--font-ui);background:0 0;border:0;margin-left:auto;padding:0}.th-src{color:#c9c3b4;font:450 13px/1.35 var(--font-ui);flex-basis:100%;margin:0}.th-link{font:550 16px/1.2 var(--font-ui)}.th-link b{color:#c9c3b4;margin-left:auto;font-weight:500}.th-switch{background:#3a4038;border:0;border-radius:99px;width:46px;height:28px;margin-left:auto;padding:0;position:relative}.th-switch i{background:#d9d3c6;border-radius:50%;width:22px;height:22px;position:absolute;top:3px;left:3px}.th-switch.is-on{background:#c4a574}.th-switch.is-on i{background:#1a140c;left:21px}.th-switch:disabled{opacity:.45}.th-head{justify-content:space-between;align-items:baseline;display:flex}.th-head h2{margin-bottom:8px}.th-head small{color:#8d897c;font:500 12px/1 var(--font-ui)}.th-page .fx-wwarn{margin-top:0}.ap-rainwarn{color:#e08a3c;font:650 13px/1.3 var(--font-ui);margin-top:4px;display:block}.ap-rainlink{color:#e0b84c;font:650 13px/1.2 var(--font-ui);text-align:left;background:0 0;border:0;margin-top:4px;padding:0;display:block}.vs-year .fx-line{border-bottom:0}.vs-year{border-bottom:1px solid #e7e1d41f}.vs-age{color:#8d897c;font:500 13px/1.3 var(--font-ui);margin:0;padding:0 14px 12px}.vs-setup .vs-pct input:disabled{color:#8d897c;opacity:1}.vp-cover{z-index:25;top:0;left:0;right:0;bottom:calc(var(--tabbar-h) + var(--safe-bottom));min-height:0;padding-top:var(--safe-top);background:#101710;flex-direction:column;display:flex;position:fixed;overflow:hidden}.vp-cover .fx-page{background:#101710;flex:1;width:100%;min-height:0}.vp-cover,.vp-page .fx-body,.vp-page .dialog,.vp-form .vp-note,.vp-note{z-index:2;flex-direction:column;align-items:stretch;width:100%;position:relative}.vp-note textarea,.vp-note input{pointer-events:auto;z-index:2;width:100%;position:relative}.vp-cover::-webkit-scrollbar{display:none}.vp-page .fx-body::-webkit-scrollbar{display:none}.vp-page .dialog::-webkit-scrollbar{display:none}.vp-form::-webkit-scrollbar{display:none}.vp-page .fx-body{padding-top:2px}.vp-page:has(.fs-back) .fx-bar{flex-direction:column;align-items:flex-start;gap:0;min-height:0;padding:6px 16px 0}.vp-page .fs-back.fx-back{color:#e0b84c;width:auto;height:auto;min-height:28px;font:650 16px/1 var(--font-ui);justify-content:flex-start;align-items:center;padding:2px 8px 2px 0;display:inline-flex}.vp-page .fx-titles h1{color:#e0b84c;font:650 40px/1.05 var(--font-serif)}.vp-sub{color:#d7d1c4;font:500 14px/1.2 var(--font-ui);align-items:center;gap:8px;margin:0;display:flex}.vp-map{position:relative}.vp-map .fx-minimap{height:84px}.vp-mapgo{z-index:1;color:#e0b84c;font:650 13px/1 var(--font-ui);background:0 0;border:0;padding:4px;position:absolute;bottom:10px;right:12px}.vp-card{color:#f3efe4;background:#10170f;border:1px solid #2a382c;border-radius:16px;padding:12px 14px 14px}.vp-k{color:#9aa696;font:650 11px/1 var(--font-ui);letter-spacing:.12em;text-transform:uppercase;margin:2px 2px 0}.vp-card>.vp-k{margin:0 0 8px}.vp-next{justify-content:space-between;align-items:baseline;gap:12px;display:flex}.vp-next>b{color:#f4f0e6;font:650 28px/1.1 var(--font-ui)}.vp-next .len{color:#f4f0e6;font:650 18px/1 var(--font-ui);white-space:nowrap}.vp-muted{color:#9aa696;font:500 13px/1.35 var(--font-ui);margin:8px 0 0}.vp-cadence{color:#9aa696;width:100%;font:500 13px/1.35 var(--font-ui);text-align:left;background:0 0;border:0;margin:8px 0 0;padding:0;display:block}.vp-none,.vp-state{color:#f4f0e6;font:650 20px/1.3 var(--font-ui)}.vp-suggest{background:#0e1610;border-color:#2c5a3c}.vp-suggest>.vp-k{color:#7dcea0}.vp-suggest-row{justify-content:space-between;align-items:center;gap:12px;display:flex}.vp-suggest-row p{flex-wrap:wrap;align-items:baseline;gap:8px;margin:0;display:flex}.vp-suggest-row b{color:#f4f0e6;font:650 32px/1 var(--font-ui)}.vp-suggest-row .gal{color:#c8c2b4;font:600 15px/1 var(--font-ui)}.vp-use{color:#e0b84c;min-width:64px;min-height:44px;font:700 16px/1 var(--font-ui);background:0 0;border:1.5px solid #e0b84c;border-radius:14px;flex:none;padding:0 14px}.vp-use:disabled{opacity:.4}.vp-why{color:#8d978c;font:500 13px/1 var(--font-ui);background:0 0;border:0;margin-top:10px;padding:0}.vp-up{padding-top:4px;padding-bottom:4px}.vp-up p{color:#f4f0e6;font:600 16px/1.2 var(--font-ui);border-top:1px solid #ffffff14;justify-content:space-between;align-items:baseline;gap:12px;margin:0;padding:12px 0;display:flex}.vp-up p:first-child{border-top:0}.vp-up b{font-weight:700}.vp-set{color:#1a1408;width:100%;min-height:52px;font:700 17px/1 var(--font-ui);background:#e0b84c;border:0;border-radius:16px}.vp-season{justify-content:space-between;align-items:center;gap:12px;display:flex}.vp-season p{color:#d7d1c4;font:600 16px/1 var(--font-ui);margin:0}.vp-season b{color:#f4f0e6;font:650 36px/1 var(--font-ui)}.vp-season small{color:#9aa696;font:500 13px/1.2 var(--font-ui);margin-top:4px;display:block}.vp-log{color:#e0b84c;min-height:44px;font:700 15px/1 var(--font-ui);background:0 0;border:1.5px solid #c4a46a;border-radius:16px;flex:none;padding:0 14px}.vp-week{flex-direction:column;display:flex}.vp-weekhead{justify-content:space-between;align-items:baseline;gap:8px;margin-top:4px;display:flex}.vp-weekhead span:first-child{color:#9aa696;font:650 11px/1.2 var(--font-ui);letter-spacing:.12em}.vp-weekhead span:last-child{color:#e7e2d6;font:600 13px/1.2 var(--font-ui);text-align:right}.vp-bar{background:#243028;border-radius:99px;height:5px;margin:8px 0 2px;display:block;overflow:hidden}.vp-bar em{background:#6aa6e8;border-radius:99px;height:100%;display:block}.vp-run{width:100%;color:inherit;font:inherit;text-align:left;background:0 0;border:0;border-bottom:1px solid #ffffff14;justify-content:space-between;align-items:flex-start;gap:12px;padding:12px 0;display:flex}.vp-run b{color:#f4f0e6;font:700 16px/1.25 var(--font-ui);display:block}.vp-run small{font:600 13px/1.25 var(--font-ui);margin-top:2px;display:block}.vp-run .side{text-align:right}.vp-run .side small{color:#c8c2b4;font-weight:500}.vp-run .is-ran{color:#7dcea0}.vp-run .is-short{color:#e0984a}.vp-run .is-skip{color:#9aa696}.sr-page.vp-page:has(.fs-back) .fx-bar{grid-template-columns:minmax(0,1fr) auto;align-items:center;gap:0 8px;min-height:0;padding:8px 16px 0;display:grid}.sr-page .fx-back{grid-area:1/1}.sr-page .vp-save{grid-area:1/2;justify-self:end}.sr-page .fx-titles{grid-area:2/1/auto/-1}.vp-save{color:#e0b84c;font:700 18px/1 var(--font-ui);background:0 0;border:0;padding:8px 0}.vp-save:disabled{opacity:.4}.sr-card{background:#10170f;border:1px solid #2a382c;border-radius:18px;padding:2px 14px 8px}.sr-row{border-bottom:1px solid #ffffff14;justify-content:space-between;align-items:center;gap:12px;min-height:58px;display:flex}.sr-row>span:first-child{color:#c8c2b4;font:600 15px/1 var(--font-ui)}.sr-repeat{border-bottom:0;align-items:flex-start;padding:14px 0 6px}.sr-pills,.sr-len,.sr-switch{flex-wrap:wrap;justify-content:flex-end;align-items:center;gap:8px;display:flex}.sr-pill{color:#f4f0e6;min-height:42px;font:650 16px/1 var(--font-ui);border:1px solid #3d4a3c;border-radius:14px;align-items:center;gap:4px;padding:0 12px;display:inline-flex;position:relative}.sr-pill input[type=date],.sr-pill input[type=time]{opacity:0;width:100%;height:100%;position:absolute;inset:0}.sr-pill input:not([type=date]):not([type=time]){width:2.4ch;color:inherit;font:inherit;text-align:right;background:0 0;border:0;padding:0}.sr-pill input[aria-label=\"Gal per vine\"]{text-align:center;width:5ch}.sr-switch button{color:#d7d1c4;min-height:42px;font:650 15px/1 var(--font-ui);background:0 0;border:1px solid #3d4a3c;border-radius:16px;padding:0 14px}.sr-switch button[aria-pressed=true]{color:#e0b84c;border-color:#e0b84c}.sr-len small{color:#9aa696;font:500 13px/1.2 var(--font-ui)}.sr-days{flex-wrap:wrap;justify-content:flex-end;gap:6px;max-width:250px;display:flex}.sr-days button{color:#d7d1c4;width:42px;height:42px;font:650 13px/1 var(--font-ui);background:#161c16;border:1px solid #3d4a3c;border-radius:99px;padding:0}.sr-days button[aria-pressed=true]{color:#1a1408;background:#e0b84c;border-color:#e0b84c}.sr-suggest{min-width:0;color:inherit;text-align:left;background:0 0;border:0;flex-direction:column;flex:1;align-items:flex-start;gap:6px;padding:0;display:flex}.sr-suggest .vp-k{color:#7dcea0;margin:0}.sr-suggest p{flex-wrap:wrap;align-items:baseline;gap:8px;margin:0;display:flex}.sr-suggest b{color:#f4f0e6;font:650 32px/1 var(--font-ui)}.sr-suggest .gal{color:#c8c2b4;font:600 15px/1.2 var(--font-ui)}.sr-suggest .vp-state{color:#f4f0e6;font:650 18px/1.3 var(--font-ui)}.vp-suggest.is-open{border-color:#e0b84c}.sr-basis{flex-direction:column;margin-top:6px;display:flex}.sr-line{color:#c8c2b4;width:100%;font:500 14px/1.3 var(--font-ui);text-align:left;background:0 0;border:0;border-top:1px solid #ffffff14;grid-template-columns:minmax(0,1.5fr) auto minmax(52px,auto);align-items:baseline;gap:4px 10px;padding:11px 0;display:grid}.sr-line b{color:#f4f0e6;font:700 14px/1.2 var(--font-ui);text-align:right}.sr-line small{color:#8d978c;font:500 12px/1.2 var(--font-ui);text-align:right}.sr-line em,.sr-line ul{color:#9aa696;font:500 12px/1.35 var(--font-ui);grid-column:1/-1;margin:0;padding:0;font-style:normal;list-style:none}.sr-basis>p{color:#9aa696;font:500 13px/1.35 var(--font-ui);margin:10px 0 0}.vp-note{color:#8d978c;font:500 13px/1.4 var(--font-ui);margin:2px 2px 0}.vp-basis{background:#101710;border-color:#0000;max-width:440px}.sr-page .fx-body::-webkit-scrollbar{display:none}.vp-basis::-webkit-scrollbar{display:none}.sr-basis::-webkit-scrollbar{display:none}.vp-dated{color:#9aa696;font:500 13px/1.45 var(--font-ui);margin:0;padding:0 2px;list-style:none}.vp-pills{flex-wrap:wrap;gap:6px;display:flex}.vp-pills span{color:#e7e2d6;min-height:26px;font:600 12px/1 var(--font-ui);border:1px solid #3a4a38;border-radius:999px;align-items:center;gap:6px;padding:0 10px;display:inline-flex}.vp-pills i{border-radius:99px;width:8px;height:8px}.sp-fold.sp-detail .sp-link{white-space:normal;width:auto;max-width:100%;display:inline-flex}.sp-firm h3{letter-spacing:.04em;white-space:normal;overflow-wrap:normal;word-break:normal;margin:10px 0 4px;line-height:1.35}.sp-firm-row{flex-wrap:wrap;align-items:flex-start;padding:8px 0}.sp-firm-row b{white-space:normal;flex:12em;line-height:1.35}.sp-firm-row span{white-space:normal;flex:8em;line-height:1.35}.sp-fold-actions{flex-wrap:wrap;row-gap:2px}.sp-sentence,.sp-math b,.sp-sources a,.sp-quiet{overflow-wrap:anywhere;min-width:0}.sp-math div{align-items:baseline}.sp-math b{min-width:0}.sp-page label.sp-meta .sp-input,.sp-page label.sp-meta .sp-select,.sp-page label.sp-meta select,.sp-page label.sp-meta input:not([type=file]){box-sizing:border-box;width:100%;min-width:0;margin-top:4px;display:block}.sp-upload{box-sizing:border-box;color:#f3efe4;background:#182118;border:1px solid #2c3b30;border-radius:16px;flex-direction:column;align-items:stretch;gap:8px;width:100%;margin:12px 0;padding:12px 14px;display:flex}.sp-upload input[type=file]{color:#f3efe4;width:100%;max-width:100%;min-height:44px;margin:0;display:block;position:static}.sp-lab-grid{grid-template-columns:minmax(0,1.2fr) minmax(72px,.8fr) minmax(92px,.9fr);align-items:center;gap:8px;margin-top:10px;display:grid}.sp-lab-grid .sp-select,.sp-lab-grid .sp-input{box-sizing:border-box;width:100%;min-width:0}.sp-lab-method{grid-column:1/-1}@media (width<=420px){.sp-lab-grid{grid-template-columns:minmax(0,1fr) minmax(92px,.7fr)}.sp-lab-grid .sp-select:first-child{grid-column:1/-1}}@media (width<=720px){.sp-page,.ap-page{padding-left:8px;padding-right:8px}.sp-page .vc-row,.ap-page .vc-row{flex-wrap:wrap;padding-right:0;overflow:visible}.sp-page .vc-wrap:after,.ap-page .vc-wrap:after{display:none}}.sp-page .scope-chip,.ap-page .scope-chip{text-overflow:clip;max-width:none;overflow:visible}.wxp-forecast-card{background:#141c16;border:1px solid #2c3b30;border-radius:16px;margin:0 0 12px;padding:12px}.wxp-now{justify-content:space-between;align-items:baseline;gap:10px;margin:0 0 10px;display:flex}.wxp-now b{color:#f3efe4;font:650 40px/1 var(--font-ui)}.wxp-now span{color:#c8c0ae;font:600 14px/1.3 var(--font-ui);text-align:right}.wxp-week{grid-template-columns:repeat(7,minmax(0,1fr));gap:4px;display:grid}.wxp-week div{flex-direction:column;align-items:center;gap:2px;min-width:0;display:flex}.wxp-week span,.wxp-week small{color:#9aa696;font:600 11px/1.2 var(--font-ui)}.wxp-week b{color:#f3efe4;font:650 13px/1.2 var(--font-ui)}.home-lead{flex-direction:column;gap:8px;padding:56px 12px 0;display:flex}.season-report{color:#e0b84c;width:100%;font:650 18px/1.2 var(--font-ui);text-align:left;background:#121812;border:1px solid #3a4034;border-radius:14px;margin:0;padding:12px 14px;display:block}.fx-opening{color:#9aa696;font:600 12px/1.3 var(--font-ui);margin:2px 0 8px}.sc-dock{margin:4px 0 8px}.sc-dock-line{color:#d7d0c0;width:100%;min-height:36px;font:600 13px/1.2 var(--font-ui);background:0 0;border:0;justify-content:space-between;align-items:center;gap:8px;padding:0 2px;display:flex}.sc-dock-line svg{color:#8a8478;width:12px;height:12px;transition:transform .15s}.sc-dock-line svg.is-open{transform:rotate(180deg)}.sc-dialog{max-height:min(86vh,720px);overflow:auto}.sc-title{align-items:center;gap:8px;display:flex}.sc-title img{object-fit:contain;width:28px;height:28px}.sc-title h2{margin:0}.sc-dialog .sc-sub{color:#8f988c;font:500 12px/1.2 var(--font-ui);margin:2px 0 0}.sc-check .sc-head{color:#e0b84c;font:500 12px/1.3 var(--font-ui);border:1px solid #e0b84c73;border-radius:8px;margin:10px 0 8px;padding:6px 8px}.sc-check .sc-row{color:#f3efe4;text-align:left;width:100%;min-height:32px;font:inherit;cursor:pointer;background:0 0;border:0;grid-template-columns:22px minmax(72px,.9fr) minmax(0,1.4fr);align-items:center;gap:8px;padding:0;display:grid}.sc-check .sc-block{grid-template-columns:22px minmax(72px,.9fr) minmax(0,1.4fr);align-items:center;column-gap:8px;display:grid}.sc-check .sc-block.is-split{margin-top:6px}.sc-check .sc-row{grid-column:1/-1}.sc-check .sc-row.is-dim{opacity:.75}.sc-check .sc-name{align-items:baseline;gap:6px;min-width:0;display:flex}.sc-check .sc-name b{min-width:0;font:600 13px/1.2 var(--font-ui);text-overflow:ellipsis;white-space:nowrap;overflow:hidden}.sc-check .sc-name small{color:#8f988c;font:500 10px/1.2 var(--font-ui);white-space:nowrap;flex:none}.sc-check .sc-lines{min-width:0}.sc-check .sc-memo{color:#a9b5aa;font:500 12px/1.2 var(--font-ui);text-align:right;text-overflow:ellipsis;white-space:nowrap;display:block;overflow:hidden}.sc-check .sc-memo .is-early{color:#f6e2ae}.sc-check .sc-memo .is-late{color:#f3c9a6}.sc-check .sc-memo .is-good{color:#9fd3a4}.sc-check .sc-memo .is-next{color:#e0b84c}.sc-check .sc-memo .is-skip{color:#6d7a70}.sc-check .sc-memo .is-rest{color:#a9b5aa}.sc-check .sc-foliar{color:#a9b5aa;font:500 10.5px/1.2 var(--font-ui);text-align:right;text-overflow:ellipsis;white-space:nowrap;display:block;overflow:hidden}.sc-check .sc-foliar b{color:#9fd3a4;font-weight:650}.sc-check .sc-detail{color:#8f988c;font:500 11px/1.3 var(--font-ui);grid-column:1/-1;margin:0 0 4px 30px}.sc-check .sc-micro{color:#6d7a70}.sc-got{width:100%;margin-top:12px}.bb-head{background:#14180f;border:1px solid #c4a574;border-radius:12px;justify-content:space-between;align-items:center;gap:8px;margin:8px 0;padding:8px 10px;display:flex}.bb-head.is-mature{background:0 0;border:0;margin:4px 0 8px;padding:0}.bb-head>span{align-items:center;gap:8px;min-width:0;display:flex}.bb-head b{font-size:14px}.bb-tag{color:#1a1408;letter-spacing:.04em;background:#c4a574;border-radius:999px;padding:2px 6px;font-size:10px}.bb-pill{color:#e0b84c;font:650 13px/1 var(--font-ui);background:0 0;border:1px solid #c4a574;border-radius:999px;flex:none;padding:4px 10px}.bb-card{max-width:420px}.bb-card h2{color:#e0b84c;margin:0 0 4px}.bb-card p{color:#b7c3b4;margin:0 0 10px}.bb-segs{gap:6px;margin:8px 0 12px;display:flex}.bb-segs button,.bb-offer-row button,.bb-yn button{color:#eeece4;font:650 13px/1.2 var(--font-ui);background:0 0;border:1px solid #3a4a34;border-radius:999px;flex:1;padding:8px 6px}.bb-segs button.is-on,.bb-done,.bb-offer-row button.is-gold,.bb-yn button.is-yes{color:#1a1408;background:#c4a574;border-color:#c4a574}.bb-yn button.is-no{color:#f3c9a6;background:#3a221c;border-color:#8a4a3a}.bb-done{width:100%;font:700 16px/1 var(--font-ui);border:0;border-radius:999px;padding:12px}.bb-math,.bb-quiet{color:#8f988c;font-size:12px}.bb-good{color:#9fd3a4;font-style:normal}.bb-row{padding-bottom:16px;position:relative}.bb-label,.bb-row{grid-template-columns:minmax(0,1fr) 48px 40px minmax(88px,max-content) 12px}.sp-name small.bb-math{color:#8f988c;white-space:normal}.bb-stage-ico{vertical-align:-5px;object-fit:contain;width:22px;height:22px;margin-right:6px;display:inline-block}.bb-strip{background:#121814;border-radius:999px;grid-column:1/-1;height:8px;position:absolute;bottom:4px;left:0;right:18px;overflow:hidden;box-shadow:inset 0 0 0 1px #2c382e}.bb-fill{background:#3e9a62;position:absolute;inset:0 auto 0 0}.bb-glow{background:linear-gradient(90deg,#0000,#e07a3a);width:18%;position:absolute;top:0;bottom:0;right:0}.bb-tick{z-index:2;background:#e0b84c;width:2px;position:absolute;top:0;bottom:0;box-shadow:0 0 0 1px #101710}.bb-bubble{z-index:2;box-sizing:border-box;background:#101710;border:1.6px solid #f2efe6e6;border-radius:999px;width:14px;height:8px;position:absolute;top:0}.bb-quiet{color:#c9d2c4;border:1px solid #2c3a30;border-radius:12px;margin:6px 0;padding:8px 12px;font-size:13px}.bb-quiet:before{content:\"✓  \";color:#9fd3a4}.bb-offer,.bb-ask{background:#141c16;border-radius:14px;margin:8px 0;padding:12px}.bb-offer p,.bb-ask p{color:#b7c3b4;margin:4px 0}.bb-offer-row{gap:8px;display:flex}.bb-check{justify-content:space-between;align-items:center;gap:12px;margin:10px 0;display:flex}.bb-check input{accent-color:#c4a574;flex:none;width:22px;height:22px}.bb-check small,.bb-kicker{color:#8f988c;display:block}.bb-kicker{letter-spacing:.06em;text-transform:uppercase;margin:10px 0 4px;font-size:11px}.bb-yn{grid-template-columns:1fr auto auto;align-items:center;gap:6px;margin:6px 0;display:grid}.bb-ask h2{color:#e0b84c;margin:0}.vn-planted{color:#e8dcc4;font:600 14px/1.3 var(--font-ui);margin:8px 0 0;display:block;position:relative}.vn-planted-picker{opacity:0;cursor:pointer;border:0;width:100%;height:100%;margin:0;position:absolute;inset:0}.view-report{z-index:7;color:#f4efe4;font:600 14px/1.25 var(--font-ui);background:#121a14;border:1px solid #c4a574b3;border-radius:16px;align-items:center;gap:10px;padding:8px 10px;display:flex;position:absolute;top:52px;left:8px;right:8px}.view-report span{flex-direction:column;flex:1;gap:1px;min-width:0;display:flex}.view-report b{font:600 14px/1.25 var(--font-ui);color:#f4efe4}.view-report small{color:#c5cec2;font:500 13px/1.2 var(--font-ui)}.view-report-flag{color:#e0b84c;background:#e0b84c29;border-radius:10px;flex:none;place-items:center;width:32px;height:32px;display:grid}.view-report button{color:#c4a574;background:0 0;border:0;border-radius:8px;flex:none;width:28px;height:28px}.flag-pick{flex-direction:column;flex:1;gap:6px;min-height:0;display:flex}.flag-pick-list{flex-direction:column;flex:1;gap:4px;min-height:0;display:flex;overflow:auto}.flag-pick-list p{color:#c5cec2;font:500 13px/1.3 var(--font-ui);margin:0}.flag-pick-list button{color:#f4efe4;text-align:left;background:0 0;border:1px solid #c4a57461;border-radius:12px;flex-direction:column;align-items:flex-start;gap:1px;width:100%;padding:6px 10px;display:flex}.flag-pick-list b{font:700 14px/1.2 var(--font-ui)}.flag-pick-list span{color:#c5cec2;font:500 12px/1.2 var(--font-ui)}.flag-pick .flag-confirm-btn{flex:none;height:40px}.map-dock.is-mark{box-sizing:border-box;justify-content:flex-start;gap:0;padding:2px;left:4px;right:4px;overflow:hidden}.map-dock.is-mark .dock-close,.map-dock.is-mark .dock-icon{flex:none;width:34px;min-width:34px;height:44px}.map-dock.is-mark .dock-dot{flex:none;width:28px;min-width:28px;height:44px}.map-dock.is-mark .dock-dot:after{width:16px;height:16px}.map-dock.is-mark .dock-apply{text-overflow:ellipsis;flex:auto;min-width:0;margin-left:2px;padding:0 8px;overflow:hidden}.sp-page label.sp-field{min-width:0;max-width:100%;display:block}.sp-page label.sp-field .sp-select{box-sizing:border-box;width:100%;min-width:0;max-width:100%;margin:4px 0 0;display:block}.sp-stage-dots{vertical-align:middle;align-items:center;gap:4px;display:inline-flex}.sp-stage-dots i{border-radius:99px;width:8px;height:8px;display:inline-block}.vine-tray{z-index:6;color:#f4efe4;background:#101710;border:1px solid #c4a5746b;border-radius:22px;flex-direction:column;gap:8px;max-height:min(58dvh,100% - 108px);padding:14px 16px 8px;display:flex;position:absolute;bottom:72px;left:8px;right:8px;overflow:hidden;box-shadow:0 8px 18px #00000047}.vt-head,.vt-status,.vt-icons,.vt-states{flex:none}.vt-head{justify-content:space-between;align-items:flex-start;gap:8px;display:flex}.vt-head h2{font:500 30px/1.05 var(--font-serif,Georgia, serif);letter-spacing:-.02em;margin:0}.vt-x{color:#9aa396;background:0 0;border:0;place-items:center;width:32px;height:32px;display:grid}.vt-status{color:#f4efe4;font:500 15px/1.3 var(--font-ui);flex-wrap:wrap;align-items:center;gap:6px;margin:0;display:flex}.vt-dot{border-radius:99px;flex:none;width:8px;height:8px}.vt-link{color:inherit;font:inherit;background:0 0;border:0;padding:0}.vt-link:disabled{color:inherit}.vt-states{flex-wrap:wrap;gap:6px;display:flex}.vt-states button{color:#f4efe4;height:32px;font:600 13px/1 var(--font-ui);background:0 0;border:1px solid #c4a57459;border-radius:999px;align-items:center;gap:6px;padding:0 10px;display:inline-flex}.vt-states button.is-on{color:#1a1408;background:#e0b84c;border-color:#e0b84c}.vt-states i{border-radius:99px;width:8px;height:8px}.vt-panel{scrollbar-width:none;flex-direction:column;flex:auto;gap:8px;min-height:0;display:flex;overflow:auto}.vt-panel::-webkit-scrollbar{width:0;height:0;display:none}.vt-kicker{color:#9aa396;letter-spacing:.08em;font:600 11px/1 var(--font-ui);margin:2px 0 0}.vt-card{text-align:left;color:#f4efe4;background:0 0;border:1px solid #c4a57461;border-radius:16px;flex-direction:column;gap:4px;width:100%;padding:12px 14px;display:flex}.vt-card b{font:700 16px/1.25 var(--font-ui)}.vt-card span,.vt-card em{color:#c5cec2;font:500 14px/1.35 var(--font-ui);font-style:normal}.vt-card q{color:#d7ddd4;font:500 14px/1.35 var(--font-ui);quotes:\"“\" \"”\"}.vt-valve:disabled{opacity:1}.vt-pair{grid-template-columns:1fr 1fr;gap:8px;display:grid}.vt-pair b{font:600 26px/1.1 var(--font-ui)}.vt-log{color:#e0b84c;width:100%;height:48px;font:700 16px/1 var(--font-ui);background:0 0;border:1.5px solid #e0b84c;border-radius:14px}.vt-post{color:#1a1408;width:100%;height:48px;font:700 17px/1 var(--font-ui);background:#e0b84c;border:0;border-radius:14px}.vt-help,.vt-quiet{color:#9aa396;font:500 13px/1.3 var(--font-ui);margin:0}.vt-issue{flex-direction:row;justify-content:space-between;align-items:center}.vt-issue b,.vt-issue span{display:block}.vt-resolve{color:#e0b84c;height:36px;font:700 14px/1 var(--font-ui);background:#1a221c;border:1px solid #c4a57473;border-radius:12px;flex:none;padding:0 14px}.vt-chips{flex-wrap:wrap;gap:8px;display:flex}.vt-chips button{color:#f4efe4;min-height:36px;font:600 14px/1.15 var(--font-ui);background:0 0;border:1px solid #d7d0c061;border-radius:999px;padding:6px 12px}.vt-chips button.is-on{color:#1a1408;background:#e0b84c;border-color:#e0b84c}.vt-note,.vt-note-line input{box-sizing:border-box;color:#f4efe4;width:100%;font:500 16px/1.35 var(--font-ui);background:0 0;border:0;border-bottom:1px solid #c4a57461;padding:8px 2px}.vt-note{resize:none;border:1px solid #c4a57461;border-radius:14px;padding:12px 14px}.vt-note-line{flex-direction:column;gap:2px;display:flex}.vt-note-line span{color:#9aa396;letter-spacing:.08em;font:600 11px/1 var(--font-ui)}.vt-icon{color:#a8b2a6;min-height:62px;font:500 12px/1 var(--font-ui);background:0 0;border:0;border-radius:16px;flex-direction:column;justify-content:center;align-items:center;gap:4px;display:flex}.vt-icon svg{stroke-width:1.6px}.vt-planted{position:relative}.vt-planted .vn-planted-picker{opacity:0;position:absolute;inset:0}.vt-icons{flex:none;grid-template-columns:repeat(4,1fr);gap:4px;display:grid}.vt-icon.is-on{color:#e0b84c;background:#e0b84c29}.vt-icon.is-on span{color:#e0b84c}.nf-sub{color:#c5cec2;font:500 14px/1.2 var(--font-ui);margin:0}.nf-label{color:#9aa396;letter-spacing:.14em;text-transform:uppercase;font:650 12px/1 var(--font-ui);margin:8px 2px}.nf-pill{color:#c5cec2;font:600 11px/1.2 var(--font-ui);background:#2a332c;border-radius:999px;flex:none;margin-left:8px;padding:3px 8px;font-style:normal}.nf-step input{color:#f4efe4;text-align:center;width:52px;min-width:0;font:600 28px/32px var(--font-serif);background:0 0;border:0;padding:0}.nf-choice,.nf-quiet{text-align:left;color:#f4efe4;border-radius:18px;align-items:center;gap:12px;width:100%;margin:0 0 10px;padding:14px;display:flex}.nf-choice{background:#101710;border:1px solid #e0b84cb3}.nf-choice.is-on b,.nf-quiet b{font:650 18px/1.25 var(--font-ui);display:block}.nf-choice small,.nf-quiet small{color:#c5cec2;font:500 14px/1.35 var(--font-ui);margin-top:2px;display:block}.nf-quiet{background:#101710;border:1px solid #ffffff14}.nf-quiet b{color:#f4efe4}.nf-ico{color:#e0b84c;background:#1c261e;border-radius:12px;flex:none;place-items:center;width:36px;height:36px;display:grid}.nf-choice>svg,.nf-quiet>svg{color:#e0b84c;flex:none}.nf-spacing{margin-bottom:10px}.nf-rows{background:#101710;border:1px solid #e0b84c47;border-radius:18px;max-height:42vh;overflow:auto}.nf-rowline{color:#f4efe4;text-align:left;background:0 0;border:0;border-bottom:1px solid #ffffff0f;grid-template-columns:auto 1fr auto auto auto;align-items:center;gap:8px;width:100%;min-height:52px;padding:6px 12px;display:grid}.nf-rowline em{text-align:center;border:1px solid #ffffff29;border-radius:12px;justify-self:end;min-width:44px;padding:6px 10px;font-style:normal}.nf-rowline.is-on{border:1px solid #e0b84c;border-radius:16px;width:calc(100% - 8px);margin:4px}.nf-rowline.is-on>b{color:#e0b84c}.nf-rowline.is-on button{color:#e0b84c;width:36px;height:36px;font:600 18px/1 var(--font-ui);background:#1a241c;border:1px solid #e0b84c73;border-radius:12px}.nf-rowline.is-on input{color:#f4efe4;text-align:center;width:48px;height:36px;font:650 16px/1 var(--font-ui);background:0 0;border:1px solid #e0b84c;border-radius:12px}.nf-same{min-width:0;padding:0 10px;width:auto!important;font:600 13px/1 var(--font-ui)!important;border-style:dashed!important}.nf-rowops{justify-content:space-between;gap:12px;padding:10px 12px 12px;display:flex}.nf-rowops button{color:#c5cec2;font:600 14px/1 var(--font-ui);background:0 0;border:0}.nf-rowops button:disabled{opacity:.4}.nf-empty-wrap{flex:1;justify-content:center;align-items:flex-start;padding:24px 16px;display:flex}.nf-empty{width:100%;max-width:520px;position:relative}.nf-empty h3{color:#e0b84c;font:650 28px/1.15 var(--font-serif);margin:0 40px 6px 0}.nf-empty p{color:#c5cec2;font:500 16px/1.35 var(--font-ui);margin:0 0 14px}.nf-empty .btn{width:100%}.nf-help{color:#d7d0c0;background:0 0;border:1px solid #c4a5748c;border-radius:99px;place-items:center;width:32px;height:32px;display:grid;position:absolute;top:12px;right:12px}.nf-tips{flex-direction:column;margin:0;padding:0;list-style:none;display:flex}.nf-tips li{border-top:1px solid #ffffff14;align-items:flex-start;gap:12px;padding:12px 0;display:flex}.nf-tips li:first-child{border-top:0}.nf-tips b{color:#f4efe4;font:700 16px/1.3 var(--font-ui);display:block}.nf-tips small{color:#c5cec2;font:500 14px/1.4 var(--font-ui);margin-top:2px;display:block}.nf-tips small b{font:700 14px/1.4 var(--font-ui);display:inline}.nf-tips-k{color:#9aa396;font:500 16px/1 var(--font-ui);margin-left:8px}.nf-first{z-index:6;pointer-events:auto;background:#121a14f0;border:1px solid #e0b84c47;border-radius:18px;flex-direction:column;gap:8px;padding:12px;display:flex;position:absolute;bottom:76px;left:8px;right:8px}.nf-first p{color:#c5cec2;font:500 15px/1.35 var(--font-ui);margin:0}.nf-first-btn{color:#e0b84c;width:100%;min-height:48px;font:700 16px/1 var(--font-ui);background:0 0;border:1.5px dashed #e0b84c;border-radius:16px}.nf-age{margin-bottom:8px}.sp-default{color:#9aa094;font:600 11px/16px var(--font-ui);background:#2c332e;border-radius:999px;flex:none;padding:1px 7px;font-style:normal}.map-dock.is-mark{overflow:hidden}.map-dock.is-mark .dock-dot{width:28px;min-width:28px}.map-dock.is-mark .dock-icon{width:34px}.sp-page label.sp-field .sp-select{max-width:100%}.nf-first{position:absolute;bottom:76px;left:8px;right:8px}.sr-page .fx-body,.vp-basis,.sr-basis{scrollbar-width:none}.tab-help-slot{flex:none;align-items:center;display:inline-flex}.tab-help{color:#c8c2b4;width:30px;height:30px;font:600 16px/1 var(--font-ui);background:0 0;border:1px solid #b8b4a8b3;border-radius:99px;place-items:center;padding:0;display:grid}.hub-date-row{justify-content:space-between;align-items:center;gap:12px;display:flex}.fx-hero .hub-top-row{min-height:48px}.hub-top>.hub-sync-line{font:500 12px/16px var(--font-ui);color:#9aa694;letter-spacing:.01em;text-align:left;text-shadow:0 1px 8px #0b100cf2;cursor:pointer;z-index:1;background:0 0;border:0;height:auto;min-height:0;padding:0;display:block;position:absolute;bottom:1px;left:16px}.hub-top>.hub-sync-line.is-signin{color:var(--text-2,#c8cfc6);border-bottom:1px solid #a9b5aa66;border-radius:0;padding-bottom:1px;display:inline-block}.sp-title-line,.cab-name{align-items:center;gap:8px;display:flex}.ap-head>.tab-help-slot{align-self:center}.ap-note{flex-direction:column;align-items:stretch;gap:4px;width:100%;margin-top:8px;display:flex}.ap-note .ap-input{box-sizing:border-box;width:100%}.ap-actions .ap-primary{flex:1;width:100%}h1.page-title{color:#e0b84c;font:650 40px/1 var(--font-serif);margin:0}.empty-title{color:#e0b84c;font:650 22px/1.2 var(--font-serif);margin:0 0 6px}.nf-empty{box-sizing:border-box;padding:12px 14px}.nf-empty-wrap{padding-top:calc(60px + env(safe-area-inset-top,0px))}.empty-card .btn{width:100%;margin-top:8px}.app-shell .page.stock-page{box-sizing:border-box;color:#eeece4;padding:8px 16px 28px}.tl-recovered{color:#8a8478;font:500 11px/1 var(--font-ui);flex:none;font-style:normal}.sd-head .sd-recovered{color:#8a8478;font:500 11px/1 var(--font-ui);margin-left:8px;font-style:normal}@media (width<=720px){.app-shell .page.stock-page,.dt-page>.dt-top,.dt-page>.fx-body{padding-left:8px;padding-right:8px}}@media (width>=1024px){.app-shell .page.stock-page,.dt-page>.dt-top,.dt-page>.fx-body{padding-left:8px;padding-right:8px}}.cab-head{flex-direction:column;align-items:stretch;gap:8px;min-width:0;margin:8px 0 12px;display:flex}.cab-actions{flex:none;justify-content:flex-end;gap:8px;display:flex}.cab-actions button{white-space:nowrap;flex:none}.cab-nameblock{width:100%;min-width:0}.cab-nameblock .page-title{-webkit-line-clamp:2;white-space:normal;-webkit-box-orient:vertical;flex:auto;min-width:0;max-width:100%;display:-webkit-box;overflow:hidden}.cab-place{color:#9caf88;white-space:normal;text-overflow:unset;margin:2px 0 0;font-size:13px;overflow:visible}@media (width<=720px){.sp-row,.sp-label{grid-template-columns:max-content minmax(2rem,.7fr) minmax(1.4rem,.5fr) minmax(3.2rem,1fr) 10px;gap:4px}.sp-name{min-width:max-content}.sp-title{flex:none;min-width:max-content;overflow:visible}.sp-title b{text-overflow:clip;flex:none;width:auto;overflow:visible}.sp-num{min-width:0;font-size:12px}}.vt-open{color:#e0b84c;min-height:28px;font:500 13px/1.2 var(--font-ui);background:0 0;border:0;justify-content:space-between;align-items:center;gap:8px;width:100%;margin:0;padding:0;display:flex}.vt-open>button:first-child{color:inherit;font:inherit;text-align:left;background:0 0;border:0;padding:0}.vt-open .vt-resolve{height:28px;padding:0 10px;font-size:13px}.sp-evidence{color:#f3efe4;text-align:left;background:#17160f;border:1px solid #4a4330;border-radius:14px;justify-content:space-between;align-items:center;gap:10px;width:100%;min-height:44px;margin:0 0 8px;padding:10px 12px;display:flex}.sp-evidence span{flex-direction:column;gap:2px;min-width:0;display:flex}.sp-evidence b{font:650 14px/1.25 var(--font-ui)}.sp-evidence small{color:#9aa696;font:500 12px/1.3 var(--font-ui)}.sp-evidence em{color:#e0b84c;font:750 14px/1 var(--font-ui);flex:none;font-style:normal}.dt-setup{grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;display:grid}.dt-setup.is-three{grid-template-columns:repeat(3,minmax(0,1fr))}.dt-setup.is-three .dt-tile{min-width:0;padding-left:12px;padding-right:8px}.dt-setup.is-three .dt-tile-name{min-width:0}.dt-setup.is-three .dt-tile-name span{min-width:0;line-height:1.15}.dt-setup.is-three .dt-tile small{overflow-wrap:anywhere}.dt-tile,.dt-reports{text-align:left;color:#f3efe4;background:#121a14;border:1px solid #2a382c;border-radius:16px;position:relative;overflow:hidden}.dt-tile{flex-direction:column;justify-content:center;gap:4px;min-height:74px;padding:10px 10px 10px 14px;display:flex}.dt-tile-name,.dt-reports b{font:700 14px/1.2 var(--font-ui);align-items:center;gap:6px;display:flex}.dt-tile small,.dt-reports small{color:#9aa696;font:500 12px/1.3 var(--font-ui)}.dt-tile.is-none{color:#9aa696}.dt-tile.is-none .dt-edge{background:#3a4034}.dt-edge{border-radius:3px;width:3px;position:absolute;top:10px;bottom:10px;left:0}.dt-edge.is-field{background:#d7d0c2}.dt-edge.is-var{background:#7d9a62}.dt-edge.is-valve{background:#6aa6e8}.dt-edge.is-gold{background:#e0b84c;border-radius:0;width:4px;top:0;bottom:0}.dt-reports{align-items:center;gap:10px;width:100%;min-height:64px;padding:10px 12px 10px 16px;display:flex}.dt-rep-ico{color:#e0b84c;background:#2a2416;border-radius:50%;flex:none;place-items:center;width:32px;height:32px;display:grid}.dt-rep-copy{flex-direction:column;flex:1;gap:2px;min-width:0;display:flex}.dt-reports svg:last-child{color:#9aa696;flex:none}.rp-body{scrollbar-width:none}.rp-body::-webkit-scrollbar{display:none}.rp-sub{color:#9aa696;font:500 13px/1.35 var(--font-ui);margin:0}.rp-head{justify-content:space-between;align-items:flex-start;gap:12px;display:flex}.rp-scope{flex-wrap:wrap;gap:8px;display:flex;position:relative}.rp-scope>button{color:#f3efe4;min-height:36px;font:600 13px/1 var(--font-ui);background:#121a14;border:1px solid #3a4034;border-radius:999px;align-items:center;gap:4px;padding:0 12px;display:inline-flex}.rp-scope>button.is-date{color:#e0b84c}.rp-menu{z-index:6;scrollbar-width:none;background:#10170f;border:1px solid #3a4034;border-radius:14px;flex-direction:column;gap:4px;max-height:280px;padding:6px;display:flex;position:absolute;top:44px;left:0;right:0;overflow:auto}.rp-menu button{text-align:left;color:#f3efe4;min-height:40px;font:600 14px/1.2 var(--font-ui);background:0 0;border:0;border-radius:10px;padding:0 10px}.rp-count{color:#cfc8b8;font:500 13px/1.3 var(--font-ui);margin:0}.rp-list{flex-direction:column;display:flex}.rp-row{text-align:left;color:#f3efe4;background:0 0;border:0;border-bottom:1px solid #243028;grid-template-columns:auto minmax(0,1fr) auto;align-items:center;gap:10px;width:100%;min-height:58px;padding:11px 2px;display:grid}.rp-row b{font:650 15px/1.2 var(--font-ui);display:block}.rp-row small,.rp-card small,.rp-issue small,.rp-proj small{color:#9aa696;font:500 12px/1.3 var(--font-ui)}.rp-row.is-muted{opacity:.72}.rp-aside{color:#e0b84c;font:700 14px/1 var(--font-ui);background:0 0;border:0;padding:8px}.rp-ico{color:#d7d0c2;background:#1c261e;border-radius:50%;flex:none;place-items:center;width:32px;height:32px;display:grid}.rp-ico.is-flags{color:#e7b089;background:#3a2a22}.rp-ico.is-nitrogen{color:#8fbf78;background:#1c3324}.rp-ico.is-issues{color:#e0b84c;background:#3a341c}.rp-ico.is-labor{color:#c5cdc4;background:#242824}.rp-ico.is-spray{color:#7ec4d4;background:#16303a}.rp-ico.is-budget{color:#e0b84c;background:#3a3418}.rp-ico.is-caps{color:#e0a090;background:#3a2824}.rp-ico.is-water{color:#7eb6e8;background:#163044}.rp-ico.is-stock{color:#d2c4a4;background:#2a261c}.rp-ico.is-tests{color:#c4b0e0;background:#241c32}.rp-empty{color:#9aa696;font:500 14px/1.4 var(--font-ui);margin:8px 0}.rp-stack{flex-direction:column;gap:8px;display:flex}.rp-card,.rp-send{background:#121a14;border:1px solid #2a382c;border-radius:16px;overflow:hidden}.rp-send{background:0 0;border:0;border-radius:0}.rp-card-top,.rp-send-top,.rp-proj-top{text-align:left;color:#f3efe4;background:0 0;border:0;align-items:center;gap:10px;width:100%;padding:12px;display:flex}.rp-card-top>span:nth-child(2),.rp-send-top>span,.rp-proj-top>span{flex:1;min-width:0}.rp-card-top b,.rp-send-top b,.rp-proj-top b{font:650 15px/1.2 var(--font-ui)}.rp-end{white-space:nowrap;margin-left:auto}.rp-card-body{flex-direction:column;gap:8px;padding:0 12px 12px;display:flex}.rp-line{color:#cfc8b8;font:500 13px/1.35 var(--font-ui);justify-content:space-between;align-items:baseline;gap:12px;margin:0;display:flex}.rp-line b{color:#f3efe4;font:650 14px/1.3 var(--font-ui);text-align:right}.rp-line b small,.rp-hero small,.rp-grid small{color:#9aa696;font:500 11px/1.2 var(--font-ui);display:block}.rp-line i{border-radius:50%;width:8px;height:8px;margin-right:6px;display:inline-block}.rp-note{color:#f3efe4;font:500 14px/1.4 var(--font-ui);background:#10170f;border-radius:12px;margin:4px 0 0;padding:10px 12px}.rp-card-foot{justify-content:flex-end;margin:0;display:flex}.rp-map{color:#e0b84c;font:700 14px/1 var(--font-ui);background:0 0;border:0;min-height:32px}.rp-issue{border-bottom:1px solid #243028;align-items:center;gap:10px;margin:0;padding:8px 0;display:flex}.rp-issue>i{border-radius:50%;flex:none;width:8px;height:8px}.rp-issue>span{flex:1;min-width:0}.rp-issue b{color:#f3efe4;font:650 15px/1.2 var(--font-ui);display:block}.rp-issue em{color:#9aa696;font:600 12px/1 var(--font-ui);font-style:normal}.rp-hero{flex-direction:column;gap:2px;margin:0;display:flex}.rp-hero>span,.rp-pair span{color:#9aa696;font:500 13px/1 var(--font-ui)}.rp-hero b{color:#f3efe4;font:650 40px/1 var(--font-serif)}.rp-hero b small{color:#cfc8b8;font:500 14px/1 var(--font-ui);margin-left:6px;display:inline}.rp-bar{background:#1c261e;border-radius:99px;gap:2px;height:8px;display:flex;overflow:hidden}.rp-bar i{min-width:4px;display:block}.rp-cat{color:#f3efe4;font:600 14px/1 var(--font-ui);grid-template-columns:10px minmax(72px,auto) 1fr auto;align-items:center;gap:8px;margin:0;padding:7px 0;display:grid}.rp-cat i:first-child{border-radius:50%;width:8px;height:8px}.rp-track{background:#1c261e;border-radius:99px;height:6px;overflow:hidden}.rp-track i{border-radius:99px;height:100%;display:block}.rp-kicker{color:#9aa696;font:650 11px/1 var(--font-ui);letter-spacing:.12em;text-transform:uppercase;margin:8px 0 0}.rp-proj{border-bottom:1px solid #243028}.rp-proj .is-up{transform:rotate(90deg)}.rp-month{color:#9aa696;font:650 11px/1 var(--font-ui);letter-spacing:.12em;margin:10px 0 0}.rp-when{color:#e0b84c;flex:none;width:58px}.rp-picks{flex-wrap:wrap;gap:8px;display:flex}.rp-picks button{color:#f3efe4;min-height:34px;font:650 13px/1 var(--font-ui);background:#121a14;border:1px solid #3a4034;border-radius:999px;padding:0 14px}.rp-picks button[aria-pressed=true],.rp-files button.is-on{color:#1a160c;background:#e0b84c;border-color:#e0b84c}.rp-grid{color:#f3efe4;font:500 13px/1.3 var(--font-ui);grid-template-columns:minmax(0,1.4fr) repeat(3,minmax(0,.8fr));align-items:baseline;gap:6px;margin:0;display:grid}.rp-grid.is-head{color:#9aa696;letter-spacing:.04em;text-transform:uppercase;font-size:11px}.rp-grid span:not(:first-child){text-align:right}.rp-grid small{font-size:10px}.rp-grid .is-over{color:#e0b84c}.rp-block{color:#f3efe4;font:700 16px/1.2 var(--font-ui);align-items:center;gap:8px;margin:0 0 6px;display:flex}.rp-block i{border-radius:50%;width:8px;height:8px}.rp-cap{color:#f3efe4;font:600 14px/1.35 var(--font-ui);margin:0 0 8px}.rp-pair{grid-template-columns:1fr 1fr;gap:10px;display:grid}.rp-pair p{flex-direction:column;gap:2px;margin:0;display:flex}.rp-pair b{color:#f3efe4;font:650 22px/1.1 var(--font-ui)}.rp-pair small{color:#9aa696;font:500 12px/1 var(--font-ui)}.rp-files{grid-template-columns:1fr 1fr;gap:8px;display:grid}.rp-files button{color:#f3efe4;min-height:48px;font:700 16px/1 var(--font-ui);background:0 0;border:1px solid #3a4034;border-radius:999px;justify-content:center;align-items:center;gap:8px;display:flex}.rp-dates{grid-template-columns:1fr 1fr;gap:8px;display:grid}.rp-dates label{color:#9aa696;font:500 12px/1 var(--font-ui);background:#10170f;border:1px solid #2a382c;border-radius:14px;flex-direction:column;gap:4px;padding:8px 10px;display:flex}.rp-dates b,.rp-dates input{color:#f3efe4;font:650 16px/1.2 var(--font-ui);background:0 0;border:0;padding:0}.rp-share-note{color:#9aa696;font:500 13px/1.35 var(--font-ui);margin:4px 0 0}.rp-go{color:#1a160c;width:100%;min-height:48px;font:750 16px/1 var(--font-ui);background:#e0b84c;border:0;border-radius:999px}.vl-card{text-align:left;color:#f3efe4;background:#121a14;border:1px solid #2a382c;border-radius:18px;flex-direction:column;gap:8px;width:100%;padding:12px 12px 10px 16px;display:flex;position:relative}.vl-edge{border-radius:3px;width:3px;position:absolute;top:12px;bottom:12px;left:0}.vl-top,.vl-n{justify-content:space-between;align-items:center;gap:8px;display:flex}.vl-pill{min-height:32px;font:700 15px/1 var(--font-ui);border:1px solid #3a4034;border-radius:999px;align-items:center;gap:6px;padding:0 12px;display:inline-flex}.vl-pill i{border-radius:50%;width:8px;height:8px}.vl-stage{color:#f3efe4;font:600 13px/1 var(--font-ui);align-items:center;gap:6px;display:inline-flex}.vl-stage img{width:16px;height:16px}.vl-meta{color:#cfc8b8;font:500 13px/1.3 var(--font-ui)}.vl-n{color:#9aa696;font:500 13px/1 var(--font-ui);border-top:1px solid #243028;padding-top:8px}.vl-n b{color:#e0b84c;font:750 16px/1 var(--font-ui);margin-left:auto}.vl-add{color:#e0b84c;min-height:52px;font:750 16px/1 var(--font-ui);background:0 0;border:1px dashed #6a6456;border-radius:18px}.rp-card .is-up,.rp-send .is-up{transform:rotate(180deg)}.st-edit,.st-near{scrollbar-width:none}.st-edit::-webkit-scrollbar{display:none}.st-near::-webkit-scrollbar{display:none}.st-edit{flex-direction:column;gap:6px;margin:8px 0;display:flex}.st-code{color:#f3efe4;align-items:center;gap:8px;min-height:44px;display:flex}.st-code span{color:#9aa696;font:600 14px/1 var(--font-ui);flex:none}.st-code input{color:#f3efe4;min-width:0;min-height:40px;font:600 15px/1 var(--font-ui);background:#121a14;border:1px solid #3a4034;border-radius:12px;flex:1;padding:0 10px}.st-now{color:#e0b84c;font:650 14px/1.2 var(--font-ui);margin:0}.st-row,.st-none{text-align:left;color:#f3efe4;width:100%;min-height:40px;font:600 14px/1.2 var(--font-ui);background:#10170f;border:1px solid #2a382c;border-radius:12px;padding:8px 12px}.st-row.is-on,.st-none.is-on{color:#e0b84c;border-color:#e0b84c}.st-err{color:#e0b84c;font:600 13px/1.3 var(--font-ui);margin:0}.vs-drip{border-bottom:1px solid #e7e1d41f;justify-content:space-between;align-items:center;gap:8px;min-height:52px;padding:6px 14px;display:flex}.vs-drip span{color:#f3efe4;font:600 15px/1.2 var(--font-ui)}.vs-drip div{align-items:center;gap:4px;display:flex}.vs-drip button{color:#e0b84c;width:32px;height:32px;font:600 16px/1 var(--font-ui);background:0 0;border:1px solid #3a4034;border-radius:10px}.vs-drip button:disabled,.vs-drip input:disabled{opacity:.45}.vs-drip input{text-align:center;color:#f3efe4;width:64px;min-height:36px;font:650 16px/1 var(--font-ui);background:#121a14;border:1px solid #3a4034;border-radius:10px}.vs-drip input::-webkit-outer-spin-button{appearance:none;margin:0}.vs-drip input::-webkit-inner-spin-button{appearance:none;margin:0}label.fx-line.bb-year,.bb-card label.bb-year{justify-content:space-between;align-items:center;gap:12px;min-height:52px;display:flex}label.fx-line.bb-year input,.bb-card label.bb-year input{box-sizing:border-box;text-align:center;color:#f4efe4;caret-color:#e0b84c;width:112px;min-width:112px;max-width:140px;min-height:44px;font:600 16px/1 var(--font-ui);pointer-events:auto;background:#121a14;border:1px solid #c4a574;border-radius:12px;flex:0 0 112px;margin-left:auto;padding:0 10px}label.fx-line.bb-year input:disabled{opacity:.55}.bb-year-err{color:#e0b84c;font:600 12px/1.3 var(--font-ui);margin:0 0 8px}.bb-segs button{min-height:44px}.nf-empty .empty-signin,.empty-card .empty-signin{color:#9aa696;font:500 13px/1.35 var(--font-ui);text-align:center;margin:10px 0 0}.nf-empty .empty-signin .text-btn,.empty-card .empty-signin .text-btn{color:#c4a574;height:auto;min-height:0;font:inherit;cursor:pointer;box-shadow:none;background:0 0;border:0;padding:0;display:inline}.field-pane .fs-cover{-webkit-overflow-scrolling:touch;touch-action:pan-y;overflow:auto}.field-pane .fs-cover .fx-page,.field-pane .fs-cover .fx-body{flex:none;height:auto;min-height:auto;max-height:none;overflow:visible}.field-pane .fs-cover .fx-body>*{flex-shrink:0}.fs-cover{-webkit-overflow-scrolling:touch;touch-action:pan-y;overscroll-behavior-y:contain;scrollbar-width:none;overflow-y:auto}.fs-cover::-webkit-scrollbar{display:none}.fs-cover .fx-page{flex:none;height:auto;min-height:100%;max-height:none;overflow:visible}.fs-cover .fx-body{height:auto;padding-bottom:calc(var(--tabbar-h,64px) + var(--safe-bottom,0px) + 24px);flex:none;overflow:visible}.fs-setup .fx-quiet,.fs-setup .fx-danger{justify-content:center;align-items:center;gap:8px;display:flex}.fs-setup.vs-setup .fx-body{padding-bottom:128px}.fs-setup.vs-setup .fx-segs button{height:40px;min-height:36px}.fv-pop.is-viewreports{z-index:12;max-height:240px;bottom:72px;left:8px;right:8px;overflow:auto}.fv-pop.is-viewreports.is-menu{overflow:visible}.fv-pop.is-viewreports .flag-pick{max-height:220px}.fv-pop.is-viewreports .flag-pick-list{overflow:visible}.fv-pop.is-viewreports .flag-pick-list>button,.fv-pop.is-viewreports .vr-row{background:#121a14}.fv-pop.is-viewreports .flag-pick-list button.is-current{border-color:#e0b84c;box-shadow:inset 0 0 0 1px #e0b84c}.fv-pop.is-viewreports .hb-swipe{border-radius:12px}.fv-pop.is-viewreports .vr-acts{width:148px;display:flex;position:absolute;top:0;bottom:0;right:0}.fv-pop.is-viewreports .vr-acts button{color:#fff;width:74px;font:700 12px/1.1 var(--font-ui);background:#3d5c45;border:0;border-radius:0;justify-content:center;align-items:center;gap:4px;padding:0}.fv-pop.is-viewreports .vr-acts button.is-delete{background:#c4453a}.fv-pop.is-viewreports .vr-row{z-index:1;align-items:stretch;width:100%;transition:transform .16s;display:flex;position:relative}.fv-pop.is-viewreports .vr-row.is-drag{transition:none}.fv-pop.is-viewreports .flag-pick-list .flag-open{flex:1;width:auto;min-width:0;padding-right:36px}.fv-pop.is-viewreports .flag-pick-list .hb-more{color:#8d978c;background:0 0;border:0;border-radius:8px;flex-direction:row;justify-content:center;align-items:center;width:36px;height:28px;padding:0;position:absolute;top:6px;right:4px}.fv-pop.is-viewreports .hb-menu{top:auto;bottom:calc(100% + 4px)}.fv-pop.is-viewreports .hb-menu button{color:#f2f5f0;width:100%;height:40px;font:600 15px/1 var(--font-ui);background:0 0;border:0;border-radius:10px;flex-direction:row;justify-content:flex-start;align-items:center;gap:8px;padding:0 10px}.fv-pop.is-viewreports .hb-menu button.is-discard{color:#e07a72}.rp-arch{background:#121a14;border:1px solid #2a382c;border-radius:16px;overflow:hidden}.rp-arch>summary{color:#c5cec2;font:650 13px/1 var(--font-ui);cursor:pointer;padding:12px 14px}.rp-arch .rp-card{border:0;border-top:1px solid #2a382c;border-radius:0}.rp-arch-acts{gap:12px;display:flex}.rp-arch-acts button{color:#e0b84c;font:650 13px/1 var(--font-ui);background:0 0;border:0;padding:0}.rp-arch-acts button:last-child{color:#e07a72}.vine-tray.view-info .vi-rows{scrollbar-width:none;flex-direction:column;gap:2px;min-height:0;display:flex;overflow:auto}.vine-tray.view-info .vi-rows::-webkit-scrollbar{width:0;height:0;display:none}.vi-row{color:#f4efe4;font:500 15px/1.2 var(--font-ui);align-items:center;gap:8px;min-height:28px;margin:0;display:flex}.vi-row b{font-variant-numeric:tabular-nums;margin-left:auto;font-weight:600}.vi-row em{color:#c5cec2;text-align:right;flex:none;width:56px;font-style:normal}.vi-row.is-muted,.vi-row.is-muted em{color:#9aa396}.flag-save-title-row{position:relative}.flag-save-title-row .flag-save-input{box-sizing:border-box;width:100%;padding-right:118px}.flag-tag-link{color:#9aa696;min-height:32px;font:500 12px/1 var(--font-ui);cursor:pointer;white-space:nowrap;background:0 0;border:0;justify-content:flex-end;align-items:center;padding:0 6px;display:inline-flex;position:absolute;top:50%;right:4px;transform:translateY(-50%)}.flag-tag-row{align-items:center;display:flex}.flag-chips{flex-wrap:wrap;align-items:center;gap:4px;display:inline-flex}.flag-chip{box-sizing:border-box;min-width:22px;height:22px;color:inherit;font:700 11px/1 var(--font-ui);cursor:pointer;opacity:.4;background:0 0;border:1.5px solid;border-radius:6px;place-items:center;padding:0 3px;display:inline-grid}.flag-chip.is-picked{opacity:1;background:color-mix(in srgb, currentColor 18%, transparent)}.flag-chip.is-display,.flag-chips:not(.is-picker) .flag-chip{cursor:default;opacity:1;background:color-mix(in srgb, currentColor 18%, transparent);border-width:1.25px;border-radius:4px;min-width:17px;height:17px;font-size:9px}.flag-pick-list b .flag-chips,.flag-open .flag-chips,.vt-card span .flag-chips{vertical-align:middle;margin-left:6px}.rp-scope>button.is-tagged{color:#e0b84c;border-color:#e0b84c}.rp-card-top small .flag-chips,.fx-line small .flag-chips,.fx-scatter-pick .flag-chips{vertical-align:middle;margin-left:6px}.rp-tag-menu .flag-chips.is-picker{flex-wrap:wrap;gap:8px;padding:6px 10px 8px;display:flex}.rp-tag-menu .flag-chip{min-width:22px;height:22px;min-height:0;font:700 11px/1 var(--font-ui);text-align:center;border:1.5px solid;border-radius:6px;padding:0 3px}.rp-tag-menu>button[aria-pressed=true]{background:#1c2a20}.dialog-vigor{margin-top:var(--sp-4)}.dialog-vigor-label{color:#8a8478;font:700 11px/1 var(--font-ui);letter-spacing:.06em;text-transform:uppercase;margin-bottom:var(--sp-2)}.dialog-vigor-chips{gap:var(--sp-2);display:flex}.dialog-vigor-chips .chip{flex:1;justify-content:center;min-width:0;height:34px;min-height:34px}.dialog-vigor-hint{color:var(--text-2);font:400 13px/18px var(--font-ui);margin-top:var(--sp-2)}.sp-report-actions{align-items:center;gap:12px;display:flex}.vg-choice small.vg-n{color:#9caf88;margin-top:4px;display:block}.sp-pickers{flex:none;align-items:center;gap:6px;margin-left:auto;display:flex}.sp-subtitle{justify-content:space-between;align-items:center;gap:8px;margin:2px 0 0;display:flex}.sp-subtitle .tab-help-slot{flex:none;margin-left:auto}.sp-title-line{width:100%}.tab-scroll .sp-page{padding-bottom:calc(var(--tabbar-h,72px) + 24px)}.sp-fold.sp-detail form .sp-primary{box-sizing:border-box;width:100%;margin-top:10px;display:block}.toast{bottom:calc(var(--tabbar-h,64px) + var(--safe-bottom,0px) + 12px)}.fx-dock.is-flow{margin-bottom:64px}.dt-page .fx-back.fs-back{color:#e0b84c;width:auto;height:auto;min-height:36px;font:650 16px/1 var(--font-ui);white-space:nowrap;background:0 0;border:0;justify-content:flex-start;align-items:center;padding:0 8px 0 10px;display:inline-flex}.sp-leaf{font:600 12px/1 var(--font-ui);align-items:center;gap:4px;margin-top:2px;display:inline-flex}.sp-leaf img{width:14px;height:14px}.sp-leaf em{font-style:normal}.sp-leaf.is-low,.sp-leaf.is-high{color:#e07060}.sp-leaf.is-ok{color:#3dba6a}.sp-high{color:#f6d0c8;font:700 10px/1.4 var(--font-ui);background:#6a2a22;border-radius:99px;flex:none;padding:1px 6px;font-style:normal}.sp-ok{color:#c6e6c0;font:700 10px/1.4 var(--font-ui);background:#24432c;border-radius:99px;flex:none;padding:1px 6px;font-style:normal}\n.fb-title{flex-wrap:wrap;align-items:baseline;gap:10px;min-width:0;display:flex}.fb-title h1{flex:none}.fb-scope{color:#8f9888;min-width:0;font:500 16px/1.2 var(--font-ui);margin:0}.tab-scroll .ap-page:has(.fb-card){padding-bottom:calc(var(--tabbar-h,72px) + 20px);overflow-x:hidden}.ap-selects{flex-direction:column;gap:8px;max-width:100%;margin:2px 0 12px;display:flex}.ap-selects .ap-kinds,.ap-selects .ap-pills{max-width:100%;margin:0}.ap-selects .ap-pills{scrollbar-width:none;flex-wrap:wrap}.ap-selects .ap-pills::-webkit-scrollbar{display:none}.fb-rail{touch-action:pan-y;-webkit-user-select:none;user-select:none;scrollbar-width:none;align-items:flex-end;gap:4px;width:100%;max-width:100%;margin:8px 0 12px;padding:10px 0 2px;display:flex;overflow:hidden}.fb-rail::-webkit-scrollbar{display:none}.fb-rail-row{flex:auto;gap:6px;min-width:0;display:flex}.fb-rail.is-baby .fb-stage{flex:1 1 0;width:auto;min-width:0;max-width:none}.fb-rail.is-flat{justify-content:center}.fb-rail.is-flat .fb-rail-row{flex:0 auto;justify-content:center}.fb-rail.is-flat .fb-stage{flex:0 0 76px;width:76px;max-width:76px}.fb-stage{color:#b7b1a4;width:auto;min-width:0;max-width:76px;height:60px;box-shadow:none;background:#121812;border:1px solid #2a342c;border-radius:14px;flex-direction:column;flex:1 1 0;justify-content:flex-end;align-items:center;gap:2px;margin:0;padding:16px 2px 6px;display:flex;position:relative}.fb-stage img{object-fit:contain;pointer-events:none;-webkit-user-drag:none;width:26px;height:26px}.fb-stage small{max-width:100%;color:inherit;font:600 10px/1 var(--font-ui);letter-spacing:0;white-space:nowrap}.fb-stage.is-now{color:#f6efe0;background:#16140e;border:2px solid #e0b84c}.fb-stage.is-preview{color:#f6efe0;background:#14140f;border:1.5px dashed #e0b84c}.fb-now,.fb-preview{font:700 9px/1 var(--font-ui);letter-spacing:.01em;white-space:nowrap;border-radius:999px;padding:2px 6px 3px;font-style:normal;position:absolute;top:-8px;left:50%;transform:translate(-50%)}.fb-now{color:#1a1408;background:#e0b84c}.fb-preview{color:#e0b84c;background:#12140f;box-shadow:inset 0 0 0 1px #e0b84c}.fb-stack{background:0 0;border:0;flex:0 0 16px;width:16px;height:60px;margin:0;padding:0;position:relative}.fb-stack i{background:#121812;border:1px solid #2a342c;border-radius:8px;width:12px;height:48px;position:absolute;top:6px}.fb-stack.is-left i{left:0}.fb-stack.is-right i{right:0}.fb-stack.is-now.is-left i{border-left:2px solid #e0b84c}.fb-stack.is-now.is-right i{border-right:2px solid #e0b84c}.fk-card.fb-card{box-shadow:none;background:#141c16;border:1px solid #314033;border-radius:18px;gap:0;padding:14px 12px 4px}.fb-card .fk-card-head{padding:0 4px 6px}.fb-card .fk-card-head h2{color:#f3ead6;min-width:0;font:600 22px/1.15 var(--font-serif,Georgia, serif);white-space:nowrap;margin:0}.fb-card .fk-card-head span{color:#8f9888;font:500 13px/1.2 var(--font-ui);white-space:nowrap}.fb-item+.fb-item{border-top:1px solid #243028}.fb-row{width:100%;min-height:46px;color:inherit;text-align:left;box-shadow:none;background:0 0;border:0;border-radius:0;grid-template-columns:28px minmax(120px,1.4fr) minmax(64px,1fr) auto 12px;align-items:center;column-gap:10px;margin:0;padding:7px 2px;display:grid}.fb-sym{background:color-mix(in srgb, currentColor 18%, transparent);width:26px;height:26px;font:700 12px/1 var(--font-ui);border:1.5px solid;border-radius:7px;place-items:center;font-style:normal;display:grid}.fb-name{min-width:0}.fb-name b{color:#f4f0e6;font:600 15px/1.15 var(--font-ui);text-overflow:ellipsis;white-space:nowrap;display:block;overflow:hidden}.fb-sub{color:#8d9686;font:500 12px/1.2 var(--font-ui);font-variant-numeric:tabular-nums;text-overflow:ellipsis;white-space:nowrap;margin-top:1px;display:block;overflow:hidden}.fb-sub.is-skip{color:#6e675c}.fb-ask{color:#c4a574;width:100%;font:600 13px/1.3 var(--font-ui);text-align:left;white-space:nowrap;text-overflow:ellipsis;background:0 0;border:0;margin:0 0 8px;padding:0;display:block;overflow:hidden}.fb-plus{color:#6ec4be;margin-left:5px;font-style:normal;font-weight:650}.fb-track{background:color-mix(in srgb, var(--n) 28%, #101410);border-radius:99px;height:7px;position:relative;overflow:hidden}.fb-done{z-index:1;background:var(--n);border-radius:99px;position:absolute;top:0;bottom:0;left:0}.fb-mark{z-index:2;background:#f4efe4;border-radius:1px;width:2px;position:absolute;top:-3px;bottom:-3px;box-shadow:0 0 0 .5px #0c100c73}.fb-pend{z-index:1;background:repeating-linear-gradient(-45deg,#6ec4be33 0 3px,#6ec4bef2 3px 5px);position:absolute;top:0;bottom:0}.fb-zero,.fb-unknown{color:#d5ccb8;height:20px;font:600 11px/20px var(--font-ui);font-variant-numeric:tabular-nums;text-align:center;white-space:nowrap;border-radius:99px}.fb-zero{background:repeating-linear-gradient(-45deg,#3a3422 0 5px,#16140e 5px 10px)}.fb-unknown{color:#9aa696;background:#1a221c}.fb-left{min-width:54px;font:650 15px/1 var(--font-ui);font-variant-numeric:tabular-nums;text-align:right;white-space:nowrap}.fb-left.is-muted{color:#8f988c}.fb-left{flex-direction:column;align-items:flex-end;gap:1px;display:flex}.fb-over{color:#e15b4a;white-space:nowrap;font-size:10px;font-weight:750;line-height:1.1}.fb-detail{color:#8f988c;font:500 12px/1.35 var(--font-ui);overflow-wrap:break-word;margin:0 0 8px 34px}.fb-win.is-open{color:#9caf88}.fb-win.is-caution{color:#d7a15a}.fb-win.is-avoid{color:#a67a68}.fb-item.is-window .fb-row{min-height:40px}.fb-src{color:#c4a574;max-width:100%;font:600 12px/1.3 var(--font-ui);text-align:left;white-space:normal;background:0 0;border:0;margin:2px 0 0;padding:0;display:block}.fb-sources{margin:8px 0 0;padding:0;list-style:none}.fb-sources li{color:#eeece4;font:500 13px/1.35 var(--font-ui);margin:0 0 8px}.fb-chev{color:#8a8478;width:11px;height:11px}.fb-row.is-open .fb-chev{transform:rotate(90deg)}@media (width<=719px){.fb-card .fk-card-head h2{font-size:18px}.fb-row{grid-template-columns:26px minmax(108px,1.2fr) minmax(28px,.8fr) auto 11px;column-gap:8px;padding:6px 0}.fb-name b{font-size:14px}.fb-sub{font-size:11px}.fb-left{min-width:72px;font-size:14px}.fb-left .met-read b{font-size:14px}.fb-scope{font-size:15px}}.ap-block{background:#10140f;border:1px solid #2a332c;border-radius:16px;margin:14px 0 0;padding:12px}.ap-block-head,.ap-loaded,.ap-recipient,.ap-picker-head{justify-content:space-between;align-items:center;gap:8px;display:flex}.ap-block-head{color:#f4f0e6;font:650 14px/1.2 var(--font-ui);margin-bottom:8px}.ap-block-head button,.ap-picker-head button,.ap-loaded button{color:#e0b84c;min-height:36px;font:650 13px/1 var(--font-ui);background:0 0;border:1px solid #3a4034;border-radius:999px;padding:0 10px}.ap-load{color:#e0b84c;width:100%;min-height:44px;font:700 15px/1 var(--font-ui);background:0 0;border:1px solid #e0b84c;border-radius:999px;margin-top:8px}.ap-loaded{border-top:1px solid #243028;min-height:48px;padding:6px 0}.ap-loaded span{flex:1;min-width:0}.ap-loaded b,.ap-recipient b{color:#f4f0e6;font:650 14px/1.2 var(--font-ui);display:block}.ap-loaded small,.ap-recipient small{color:#9aa696;font:500 12px/1.2 var(--font-ui);display:block}.ap-loaded .ap-input{width:84px;min-height:40px}.ap-recipient{color:#f4f0e6;text-align:left;background:#0c100e;border:1px solid #2c382e;border-radius:12px;width:100%;min-height:52px;margin:0 0 6px;padding:8px 10px}.ap-recipient.is-on{background:#1a160e;border-color:#e0b84c}.ap-recipient>b{color:#7ec8c2;font:700 14px/1 var(--font-ui)}.ap-method{gap:8px;margin:12px 0;display:flex}.ap-method button{color:#e0b84c;min-height:42px;font:700 14px/1 var(--font-ui);background:0 0;border:1px solid #3a4034;border-radius:999px;flex:1}.ap-method button.is-on{color:#1a1408;background:#e0b84c;border-color:#e0b84c}.ap-loaded .ap-fix{width:auto;min-height:28px;margin-top:4px;padding:0 8px;font-size:12px;display:inline-flex}.ap-picker{margin-top:12px}.ap-picker-head{margin-bottom:8px}.ap-picker-head h2{color:#f4f0e6;font:650 22px/1 var(--font-ui);margin:0}.ap-picker .sp-list{scrollbar-width:none;max-height:min(46vh,420px);overflow:auto}.ap-picker .sp-list::-webkit-scrollbar{display:none}.ap-picker .ap-product{margin-top:8px}.ap-pending{border-left-color:#6ec4be}.dt-inline{color:#f4f0e6;font:500 13px/1.35 var(--font-ui);background:#141910;border:1px solid #3a3422;border-radius:12px;margin:0 0 8px;padding:10px 12px}.dt-inline p{margin:0 0 4px}.dt-inline p:first-child{color:#e0b84c;font-weight:700}.dt-track .dt-pick{background:#ffe7a3;border-radius:99px;height:100%;position:absolute;top:0;box-shadow:inset 0 0 0 1px #e0b84c}.dt-track .dt-fill.is-rest{opacity:.28}.tab-scroll .ap-page:has(.ap-block){overflow-x:hidden}@media (width>=720px){.ap-block{padding:14px 16px}}.fb-left-row{justify-content:flex-end;align-items:center;gap:6px;max-width:100%;display:inline-flex}.fb-left.is-near{color:#e08a3c}.fb-left.is-over{color:#c45c4a}.fb-item.is-cap-over{background:#1a1210;border:1px solid #c45c4a;border-radius:16px;margin:6px 0;padding:2px 8px 8px}.cap-ring{color:#e0b84c;flex:none;display:block}.cap-ring.is-near{color:#e08a3c}.cap-ring.is-over{color:#c45c4a}.cap-panel{max-width:100%;margin:2px 0 4px;overflow:hidden}.cap-lead{color:#8f9888;font:500 12px/1.35 var(--font-ui);margin:2px 0 6px}.cap-near{color:#e08a3c;font:700 13px/1.3 var(--font-ui);margin:0 0 4px}.cap-head{justify-content:space-between;align-items:flex-start;gap:8px;margin:0 0 6px;display:flex}.cap-head span{color:#f4f0e6;min-width:0;font:600 13px/1.35 var(--font-ui)}.cap-pill{color:#1a100e;font:750 11px/1 var(--font-ui);background:#c45c4a;border-radius:999px;flex:none;padding:4px 8px;font-style:normal}.cap-bar{background:#243028;border-radius:99px;height:8px;margin:0 0 8px;position:relative;overflow:hidden}.cap-used,.cap-pend,.cap-hot{position:absolute;top:0;bottom:0}.cap-used{background:#9caf88;left:0}.cap-pend{background:repeating-linear-gradient(115deg,#3aa8a0 0 3px,#163e3c 3px 6px)}.cap-hot{background:repeating-linear-gradient(115deg,#c45c4a 0 3px,#6a2e26 3px 6px)}.cap-tick{background:#f4f0e6;width:2px;margin-left:-1px;position:absolute;top:-2px;bottom:-2px}.cap-warn{color:#c45c4a;font:700 13px/1.3 var(--font-ui);margin:0 0 6px}.cap-lines{margin:0;padding:0;list-style:none}.cap-lines li{color:#d9d3c6;font:500 12px/1.3 var(--font-ui);border-top:1px solid #2a2420;grid-template-columns:52px minmax(0,1fr) auto;align-items:baseline;gap:8px;padding:4px 0;display:grid}.cap-lines b{text-overflow:ellipsis;white-space:nowrap;min-width:0;font-weight:650;overflow:hidden}.cap-lines em{color:#e0b84c;font-style:normal}.cap-lines .is-now{color:#e7a090}.cap-lines .is-now em{color:#c45c4a}.cap-source{color:#9caf88;font:600 12px/1.2 var(--font-ui);background:0 0;border:0;margin:6px 0 0;padding:0}.cap-sheet{z-index:80;background:#060806b8;justify-content:center;align-items:flex-end;display:flex;position:fixed;inset:0}.cap-sheet-card{scrollbar-width:none;box-sizing:border-box;color:#f4f0e6;background:#121612;border-radius:18px 18px 0 0;width:min(420px,100%);max-height:86vh;padding:16px 16px 22px;overflow:auto}.cap-sheet-card::-webkit-scrollbar{display:none}.cap-sheet-card header{justify-content:space-between;align-items:center;gap:8px;display:flex}.cap-sheet-card header b{color:#e0b84c;font:650 18px/1.2 var(--font-ui)}.cap-sheet-card header button{color:#f4f0e6;background:0 0;border:0;font-size:22px}.cap-sheet-card p{color:#b7b1a4;font:500 13px/1.4 var(--font-ui);margin:8px 0 12px}.cap-choices{flex-direction:column;gap:8px;display:flex}.cap-choices>button,.cap-choices label button{color:#f4f0e6;min-height:42px;font:650 14px/1.2 var(--font-ui);text-align:left;background:0 0;border:1px solid #3a4034;border-radius:12px;padding:0 12px}.cap-choices>button[aria-pressed=true]{color:#e0b84c;border-color:#e0b84c}.cap-choices label{color:#9caf88;font:600 12px/1.3 var(--font-ui);flex-direction:column;gap:6px;display:flex}.cap-choices input{color:#f4f0e6;background:#0c100d;border:1px solid #3a4f3f;border-radius:12px;min-height:42px;padding:0 12px;font-size:16px}.ap-send{flex-wrap:wrap;align-items:center;gap:10px;display:flex}.ap-send-copy{flex:160px;min-width:0}.ap-send-copy b{color:#f4f0e6;font:650 13px/1.3 var(--font-ui);text-overflow:ellipsis;white-space:nowrap;display:block;overflow:hidden}.ap-send-copy small{color:#c45c4a;font:650 12px/1.3 var(--font-ui);display:block}.ap-page .ap-send .ap-primary{flex:none;width:auto;min-width:92px}@media (width<=420px){.cap-head{flex-wrap:wrap}.fb-item.is-cap-over{padding-right:6px}}\n.wh-side button{justify-content:center;align-items:center;gap:6px;display:inline-flex}.wh-drop{width:14px;height:14px}.wl{flex-direction:column;gap:10px;margin-top:8px;display:flex}.wl-valves{gap:8px;padding-bottom:2px;display:flex;overflow-x:auto}.wl-chip{color:#f3efe4;min-height:36px;font:650 14px/1 var(--font-ui);white-space:nowrap;background:0 0;border:1.5px solid #3a4a3e;border-radius:999px;align-items:center;gap:6px;padding:0 12px;display:inline-flex}.wl-chip.is-all.is-on{color:#1c160c;background:#e0b84c;border-color:#e0b84c}.wl-drop{flex:none;width:14px;height:14px}.wl-filter{color:#9caf88;font:600 13px/1.2 var(--font-ui);justify-content:space-between;align-items:center;gap:12px;display:flex}.wl-select{color:#f3efe4;background:#121a14;border:1px solid #3a4a3e;border-radius:12px;align-items:center;gap:8px;min-height:36px;padding:0 10px;display:inline-flex}.wl-select i{border-radius:99px;width:8px;height:8px}.wl-select select{color:inherit;font:650 14px/1 var(--font-ui);background:0 0;border:0;max-width:220px}.wl-card{background:#101710;border:1px solid #243028;border-radius:18px;padding:12px 14px}.wl-card header,.wl-card-head{text-align:left;width:100%;color:inherit;background:0 0;border:0;align-items:center;gap:10px;padding:0;display:flex}.wl-card header{color:#9caf88;font:700 11px/1 var(--font-ui);letter-spacing:.08em;text-transform:uppercase;justify-content:space-between}.wl-card-head{cursor:pointer}.wl-card-head b{color:#f3efe4;font:650 16px/1.2 var(--font-ui);display:block}.wl-card-head small,.wl-note,.wl-foot,.wl-source{color:#8f988c;font:600 13px/1.35 var(--font-ui)}.wl-card-head em{color:#9caf88;margin-left:auto;font-style:normal}.wl-mark{background:#182118;border-radius:10px;flex:none;place-items:center;width:32px;height:32px;display:grid}.wl-need{color:#f3efe4;background:0 0;border:0;align-items:baseline;gap:8px;padding:8px 0 0;display:flex}.wl-need b{font:650 40px/1 var(--font-ui)}.wl-need b.is-state{font-size:22px}.wl-card>p{color:#9caf88;font:600 13px/1.3 var(--font-ui);margin:4px 0 0}.wl-dots{gap:4px;margin-left:auto;display:flex}.wl-dots i,.wl-chips i{width:22px;height:22px;font:700 10px/1 var(--font-ui);color:#1c160c;background:#c4a574;border-radius:7px;place-items:center;font-style:normal;display:grid}.wl-dots i{border-radius:99px;width:8px;height:8px;padding:0}.wl-hours{color:#e0b84c;font:700 16px/1 var(--font-ui)}.wl-body{flex-direction:column;gap:8px;margin-top:10px;display:flex}.wl-bar{background:#1c261e;border-radius:99px;height:8px;display:flex;overflow:hidden}.wl-bar i{height:100%;display:block}.wl-bar-key{color:#8f988c;font:600 12px/1.3 var(--font-ui);justify-content:space-between;gap:8px;margin:0;display:flex}.wl-var,.wl-run,.wl-use,.wl-credit,.wl-watch{align-items:center;gap:10px;display:flex}.wl-var{border-top:1px solid #243028;justify-content:space-between;padding-top:6px}.wl-var b,.wl-run b,.wl-credit b{color:#f3efe4;font:650 15px/1.2 var(--font-ui)}.wl-var small,.wl-run small{color:#8f988c;font:600 12px/1.3 var(--font-ui);display:block}.wl-var>span:last-child,.wl-run em,.wl-use em{text-align:right;color:#e0b84c;font:700 14px/1.2 var(--font-ui)}.wl-var>span:last-child small{color:#e0b84c}.wl-var i{border-radius:99px;width:8px;height:8px;margin-right:6px;display:inline-block}.wl-run,.wl-use{width:100%;color:inherit;text-align:left;background:0 0;border:0;padding:4px 0}.wl-pill{font:650 13px/1 var(--font-ui);border:1.5px solid;border-radius:999px;align-items:center;gap:4px;padding:4px 8px;display:inline-flex}.wl-pill .wl-drop{width:12px;height:12px}.wl-note{margin:0}.wl-foot{justify-content:space-between;margin:0;display:flex}.wl-foot button{color:#9caf88;background:0 0;border:0}.wl-spark{width:72px;height:28px;margin-left:auto}.wl-spark polyline{fill:none;stroke:#7eb6e8;stroke-width:2px;stroke-linecap:round;stroke-dasharray:0}.wl-years{color:#8f988c;font:600 12px/1.2 var(--font-ui);grid-template-columns:auto 1fr 1fr;gap:8px;display:grid}.wl-years b{color:#f3efe4;font:700 16px/1.2 var(--font-ui);display:block}.wl-years small{display:block}.wl-use b{color:#7eb6e8;margin-left:auto}.wl-chips{gap:4px;margin-left:auto;display:flex}.wl-chips .is-n{color:#07140c;background:#3e9a62}.wl-chips .is-b{color:#1c1208;background:#c4844a}.wl-test-head,.wl-credit{justify-content:space-between}.wl-test-head{color:#9caf88;font:600 13px/1.3 var(--font-ui);display:flex}.wl-test-head button,.wl-source,.wl-pill-btn{color:#e0b84c;font:650 13px/1 var(--font-ui);background:0 0;border:0}.wl-pill-btn{color:#d7d3c4;border:1px solid #3a4a3e;border-radius:999px;padding:6px 10px}.wl-watch{border-top:1px solid #243028;align-items:flex-start;padding:8px 0}.wl-watch>i{color:#e7d7b8;width:36px;height:36px;font:700 11px/1 var(--font-ui);border:1px solid #c4a574;border-radius:10px;place-items:center;font-style:normal;display:grid}.wl-watch b{color:#f3efe4}.wl-watch small{color:#8f988c;margin-top:4px;display:block}.wl-watch .is-tip{color:#9ec0ea}.wl-watch em{text-align:right;color:#e0b84c;font:700 14px/1.2 var(--font-ui);margin-left:auto;font-style:normal}.wl-watch em small{color:#e0b84c}.wl-clear{color:#8fce9a;margin:0}.wl-credit i{width:28px;height:28px;font:700 12px/1 var(--font-ui);border-radius:8px;place-items:center;font-style:normal;display:grid}.wl-credit .is-n{color:#8fce9a;background:#14361f;border:1px solid #3e9a62}.wl-credit .is-b{color:#e0b07a;background:#2a1c10;border:1px solid #c4844a}.wl-credit small{color:#8f988c;display:block}.wl-setup-row{align-items:center;gap:10px;display:flex}.wl-setup-row b{color:#f3efe4;font:650 18px/1.2 var(--font-ui);display:block}.wl-setup-row small{color:#8f988c;display:block}.wl-gold{color:#1c160c;min-height:40px;font:700 15px/1 var(--font-ui);background:#e0b84c;border:0;border-radius:999px;margin-left:auto;padding:0 16px}.wl-test-link{color:#e0b84c;font:700 15px/1 var(--font-ui);background:0 0;border:0;margin-top:12px;padding:0}.wl-test-link em{color:#8f988c;margin-left:8px;font-style:normal;font-weight:600}.wl-tip{color:#8f988c;font:600 13px/1.4 var(--font-ui);margin:0;padding:0 4px}.wl-set{color:#e0b84c}.cap-drop{background:#7eb6d8;border-radius:99px 99px 99px 0;width:8px;height:8px;margin-right:6px;display:inline-block;transform:rotate(-45deg)}.sp-water-account{flex-direction:column;gap:6px;margin:0 0 10px;display:flex}.sp-water-account p{grid-template-columns:64px 1fr auto;align-items:baseline;gap:8px;margin:0;display:grid}.sp-water-account span{color:#f3efe4;font:650 14px/1.2 var(--font-ui)}.sp-water-name{align-items:center;gap:4px;display:inline-flex}.sp-water-account small{color:#8f988c}.sp-water-account b{color:#f3efe4;font:650 15px/1 var(--font-ui)}.wt-methods{gap:8px;display:flex}.wt-methods button{color:#f3efe4;min-height:44px;font:650 15px/1 var(--font-ui);background:#121a14;border:1px solid #3a4a3e;border-radius:999px;flex:1}.wt-methods button[aria-pressed=true]{color:#1c160c;background:#e0b84c;border-color:#e0b84c}.wt-badge{color:#e0b07a;font:700 10px/1 var(--font-ui);border:1px solid #c4844a;border-radius:999px;margin-left:6px;padding:2px 6px}.wt-grid{grid-template-columns:1fr 1fr;gap:8px;display:grid}.wt-grid .wt-line,.wt-nitrate{background:#121a14;border:1px solid #3a4a3e;border-radius:14px;padding:8px 10px}.wt-nitrate{align-items:center;gap:8px;display:flex}.wt-nitrate input{font:650 28px/1 var(--font-ui)}.wt-pair{grid-template-columns:1fr 1fr;gap:8px;display:grid}.wt-opt{color:#8f988c;font:700 11px/1 var(--font-ui);letter-spacing:.08em;margin:8px 0 4px}\n.tabs{z-index:50}.scrim.is-open{bottom:calc(var(--tabbar-h) + var(--safe-bottom));overflow:hidden}.scrim.is-open>.fv-sheet{max-height:100%}.scrim.is-open>.fv-sheet.is-tall,.scrim.is-open>.fv-sheet.is-create{height:100%;max-height:100%}.tl-quiet{color:#c8c0ae;font:500 14px/1.35 var(--font-ui);margin:4px 0 0}\n.fx-scrim.am-scrim{z-index:44;background:#0008}.fx-menu.am-sheet{top:auto;left:0;right:0;bottom:calc(var(--tabbar-h) + var(--safe-bottom));width:auto;max-height:calc(100dvh - var(--tabbar-h) - var(--safe-bottom) - 12px);z-index:46;scrollbar-width:none;background:#101710;border:0;border-top:1px solid #2a3a2e;border-radius:22px 22px 0 0;margin:0;padding:8px 16px 18px;overflow:auto;box-shadow:0 -18px 40px #0006}.fx-menu.am-sheet::-webkit-scrollbar{display:none}.fx-menu.am-sheet button{width:100%;min-height:48px;color:inherit;font:inherit;text-align:left;box-shadow:none;background:0 0;border:0;border-radius:0;align-items:center;gap:10px;padding:0 12px;display:flex}.am-grab{background:#3a4a3c;border-radius:99px;width:36px;height:4px;margin:4px auto 14px;display:block}.am-id{align-items:center;gap:12px;min-height:56px;padding:0 2px 14px;display:flex}.am-avatar{color:#1a1408;background:#e0b84c;border-radius:999px;flex:none;place-items:center;width:48px;height:48px;font:700 16px/1 Outfit,system-ui,sans-serif;display:grid}.am-avatar.is-out{color:#a9b5aa;background:0 0;border:1.5px dashed #8d998e}.am-who{flex-direction:column;flex:1;gap:2px;min-width:0;display:flex}.am-who strong{color:#f2efe6;font:600 18px/22px Outfit,system-ui,sans-serif}.am-who span{color:#a9b5aa;text-overflow:ellipsis;white-space:nowrap;font:400 13px/18px Outfit,system-ui,sans-serif;overflow:hidden}.am-chip{color:#e0b84c;border:1.5px solid #e0b84c;border-radius:999px;flex:none;padding:4px 10px;font:600 13px/18px Outfit,system-ui,sans-serif}.am-sync{color:#f2efe6;background:#121a14;border:1px solid #2a3a2e;border-radius:14px;font:600 15px/20px Outfit,system-ui,sans-serif}.am-sync .dot{background:#5fa85a;border-radius:99px;flex:none;width:8px;height:8px;font-style:normal}.am-sync.is-ok span{color:#7dbe78}.am-sync.is-ok .dot{background:#5fa85a}.am-sync.is-wait span{color:#e0b84c}.am-sync.is-wait .dot{background:#e0b84c}.am-sync.is-bad{background:#2a1614;border-color:#6a3030}.am-sync.is-bad span{color:#e7b2a8}.am-sync.is-bad .dot{background:#e36a61}.am-sync em{color:#a9b5aa;font-weight:500}.am-card{background:#121a14;border:1px solid #2a3a2e;border-radius:16px;margin-top:12px;overflow:hidden}.am-row{color:#f2efe6;text-align:left;cursor:pointer;background:0 0;border:0;border-top:1px solid #2a3a2e;align-items:center;gap:10px;width:100%;min-height:48px;padding:0 12px;font:500 16px/20px Outfit,system-ui,sans-serif;display:flex}.am-card>.am-row:first-child,.am-card>.am-unit:first-child,.am-card>.am-backup .am-row:first-child{border-top:0}.am-row svg{color:#a9b5aa;flex:none}.am-row b{font-weight:500}.am-row em,.am-sync em{color:#a9b5aa;align-items:center;gap:2px;margin-left:auto;font:400 14px/18px Outfit,system-ui,sans-serif;display:flex}.am-card .am-backup{background:0 0;border:0;margin:0}.am-card .backup-controls{display:block}.am-out{flex-direction:column;gap:10px;margin:2px 0 4px;display:flex}.fx-menu.am-sheet .am-google,.fx-menu.am-sheet .am-x{text-align:center;border-radius:14px;justify-content:center;gap:10px;height:48px;font:600 16px/1 Outfit,system-ui,sans-serif}.fx-menu.am-sheet .am-google{color:#1a1a1a;background:#f4f1ea;border:0}.fx-menu.am-sheet .am-x{color:#f2efe6;background:0 0;border:1.5px solid #3a4a3c}.fx-menu.am-sheet .am-sign{color:#e7a090;background:0 0;justify-content:center;width:auto;min-height:44px;margin:18px auto 0;padding:0 12px;font:600 16px/20px Outfit,system-ui,sans-serif}.fx-menu.am-sheet .fv-build{text-align:center;color:#6d786f;margin:6px 0 2px;font-size:12px}.am-k{color:#8d998e;letter-spacing:.08em;text-transform:uppercase;margin:16px 2px 6px;font:600 11px/16px Outfit,system-ui,sans-serif}.am-unit{border-top:1px solid #2a3a2e;justify-content:space-between;align-items:center;gap:12px;min-height:52px;padding:8px 12px;display:flex}.am-unit>span{color:#f2efe6;font:500 16px/20px Outfit,system-ui,sans-serif}.am-seg{background:#0c120e;border-radius:12px;flex:none;gap:2px;padding:3px;display:flex}.am-seg button{color:#a9b5aa;background:0 0;border:1.5px solid #0000;border-radius:10px;place-items:center;width:58px;height:36px;min-height:36px;padding:0;font:600 14px/1 Outfit,system-ui,sans-serif;display:grid}.am-seg button[aria-pressed=true]{color:#e0b84c;background:#1c2416;border-color:#e0b84c}.am-seg.is-ro button,.am-zone.is-ro,.am-row.is-ro{opacity:.55}.am-page .fx-body{scrollbar-width:none;gap:0}.am-page .fx-body::-webkit-scrollbar{display:none}.am-page .fx-bar{min-height:0;padding:8px 16px 0;display:block;position:relative}.am-page .am-back{color:#e0b84c;background:0 0;border:0;align-items:center;width:auto;height:auto;min-height:0;padding:0;font:500 15px/20px Outfit,system-ui,sans-serif;display:inline-flex}.am-page .fx-bar h1{color:#e0b84c;margin:2px 0 8px;font:600 40px/44px \"Source Serif 4\",Georgia,serif}.am-page .fx-side{margin:0;position:absolute;top:34px;right:16px}.am-copy{color:#f2efe6;background:0 0;border:1.5px solid #3a4a3c;border-radius:999px;align-items:center;gap:6px;height:36px;min-height:36px;padding:0 12px;font:600 14px/1 Outfit,system-ui,sans-serif;display:inline-flex}.am-zone{color:#f2efe6;text-align:left;background:0 0;border:0;border-top:1px solid #2a3a2e;justify-content:space-between;align-items:center;width:100%;min-height:48px;padding:0 14px;font:500 16px/20px Outfit,system-ui,sans-serif;display:flex}.am-card>.am-zone:first-child{border-top:0}.am-zone[aria-pressed=true]{color:#e0b84c}.am-log-card{background:#121a14;border:1px solid #2a3a2e;border-radius:16px;padding:4px 14px}.am-log{border-top:1px solid #2a3a2e;padding:12px 0}.am-log:first-child{border-top:0}.am-log time{color:#a9b5aa;font:500 13px/18px Outfit,system-ui,sans-serif}.am-tab{color:#e0b84c;border:1px solid #e0b84c;border-radius:999px;margin-left:8px;padding:1px 8px;font:600 12px/16px Outfit,system-ui,sans-serif;display:inline-flex}.am-log p{color:#f2efe6;margin:8px 0 0;font:400 15px/22px ui-monospace,SFMono-Regular,Menlo,Consolas,monospace}.am-clear{color:#8d998e;background:0 0;border:0;margin:18px auto 8px;font:600 16px/20px Outfit,system-ui,sans-serif;display:block}.am-empty{color:#a9b5aa;margin:8px 2px;font:400 16px/22px Outfit,system-ui,sans-serif}.am-page .date-field{color:#f2efe6}.scrim:has(.dialog.is-signout){z-index:70;background:#0006;align-items:center}.dialog.is-signout{z-index:71;background:#16211a;border:1px solid #2a3a2e;border-radius:18px}.dialog.is-signout h2{color:#e0b84c;font:600 22px/28px \"Source Serif 4\",Georgia,serif}.dialog.is-signout p{color:#f2efe6;font:400 16px/22px Outfit,system-ui,sans-serif}.dialog.is-signout .dialog-foot{gap:10px}.dialog.is-signout .am-stay,.dialog.is-signout .am-go{cursor:pointer;border-radius:12px;flex:1;height:48px;min-height:48px;font:600 16px/1 Outfit,system-ui,sans-serif}.dialog.is-signout .am-stay{color:#f2efe6;background:0 0;border:1.5px solid #3a4a3c}.dialog.is-signout .am-go{color:#1a100e;background:#e7a08a;border:0}.am-chip.is-quiet{color:#d7ddd4;border-color:#3a4a3c}.pp-invite{color:#e0b84c;background:#121a14;border:1.5px dashed #c4a574;border-radius:16px;justify-content:center;align-items:center;gap:8px;width:100%;min-height:52px;margin:4px 0 12px;font:600 16px/1 Outfit,system-ui,sans-serif;display:flex}.pp-person{color:#f2efe6;text-align:left;background:0 0;border:0;border-top:1px solid #2a3a2e;align-items:center;gap:12px;width:100%;min-height:64px;padding:10px 12px;display:flex}.am-card>.pp-person:first-child,.pp-ask .pp-person{border-top:0}.pp-avatar{color:#1a1408;border-radius:999px;flex:none;place-items:center;width:40px;height:40px;font:700 13px/1 Outfit,system-ui,sans-serif;display:grid}.pp-avatar.is-lg{width:72px;height:72px;font-size:22px}.pp-avatar.is-mail{color:#a9b5aa;background:0 0;border:1.5px dashed #8d998e}.pp-who{flex-direction:column;flex:1;gap:2px;min-width:0;display:flex}.pp-who b{color:#f2efe6;font:600 16px/20px Outfit,system-ui,sans-serif}.pp-you{color:#8d998e;margin-left:6px;font:500 13px/1 Outfit,system-ui,sans-serif}.pp-sub{color:#a9b5aa;text-overflow:ellipsis;white-space:nowrap;font:400 13px/18px Outfit,system-ui,sans-serif;overflow:hidden}.pp-person .am-chip{margin-left:0}.pp-person svg{color:#8d998e;flex:none}.pp-ask{margin-bottom:12px;padding-bottom:12px}.pp-actions{gap:10px;padding:0 12px 2px;display:flex}.pp-decline,.pp-approve,.pp-add{border-radius:14px;min-height:48px;font:700 16px/1 Outfit,system-ui,sans-serif}.pp-decline{color:#f2efe6;background:0 0;border:1.5px solid #3a4a3c;flex:1}.pp-approve,.pp-add{color:#1a1408;background:#e0b84c;border:0}.pp-approve{flex:1.4}.pp-add{width:100%;margin-top:8px}.pp-add:disabled{opacity:.45}.pp-x{color:#a9b5aa;background:0 0;border:0;flex:none;place-items:center;width:32px;height:32px;min-height:32px;padding:0;display:grid}.pp-roles .pp-role{color:#f2efe6;text-align:left;background:0 0;border:0;border-top:1px solid #2a3a2e;align-items:center;gap:12px;width:100%;min-height:64px;padding:10px 14px;display:flex}.pp-roles .pp-role:first-child{border-top:0}.pp-role i{box-sizing:border-box;border:1.5px solid #8d998e;border-radius:99px;flex:none;width:18px;height:18px}.pp-role[aria-pressed=true] i{border:5px solid #e0b84c}.pp-role b{font:600 16px/20px Outfit,system-ui,sans-serif;display:block}.pp-role[aria-pressed=true] b{color:#e0b84c}.pp-role small{color:#a9b5aa;font:400 13px/18px Outfit,system-ui,sans-serif;display:block}.pp-hero{align-items:center;gap:14px;padding:8px 2px 4px;display:flex}.pp-hero h2{color:#e0b84c;margin:0;font:600 32px/36px \"Source Serif 4\",Georgia,serif}.pp-hero p{color:#a9b5aa;margin:2px 0 0;font:400 14px/18px Outfit,system-ui,sans-serif}.pp-live{color:#7dbe78!important}.pp-recent{color:#f2efe6;border-top:1px solid #2a3a2e;align-items:center;gap:12px;min-height:48px;margin:0;padding:10px 14px;font:500 15px/20px Outfit,system-ui,sans-serif;display:flex}.am-card>.pp-recent:first-child{border-top:0}.pp-recent em{color:#a9b5aa;margin-left:auto;font-style:normal;font-weight:400}.pp-remove{color:#e7a08a;background:0 0;border:1.5px solid #8a4034;border-radius:16px;justify-content:center;align-items:center;gap:8px;width:100%;min-height:52px;margin-top:18px;font:600 16px/1 Outfit,system-ui,sans-serif;display:flex}.pp-note{color:#e7b2a8;margin:8px 2px 0;font:400 14px/20px Outfit,system-ui,sans-serif}.pp-scrim{z-index:60;background:#0006;align-items:flex-end;display:flex;position:fixed;inset:0}.pp-sheet{width:100%;max-height:calc(100dvh - var(--tabbar-h) - 24px);padding:8px 16px calc(18px + var(--tabbar-h));scrollbar-width:none;background:#101710;border-top:1px solid #2a3a2e;border-radius:22px 22px 0 0;overflow:auto}.pp-sheet::-webkit-scrollbar{display:none}.pp-sheet-head{justify-content:space-between;align-items:center;margin-bottom:8px;display:flex}.pp-sheet-head h2{color:#e0b84c;margin:0;font:600 32px/36px \"Source Serif 4\",Georgia,serif}.pp-email input{box-sizing:border-box;color:#f2efe6;background:#0c120e;border:1.5px solid #e0b84c;border-radius:14px;width:100%;min-height:52px;margin-top:12px;padding:0 14px;font:500 16px/1 Outfit,system-ui,sans-serif}.pp-hint{color:#a9b5aa;margin:8px 2px 0;font:400 13px/18px Outfit,system-ui,sans-serif}.pp-waitchip{color:#e0b84c;border:1.5px solid #e0b84c;border-radius:999px;padding:3px 10px;font:600 13px/18px Outfit,system-ui,sans-serif}.pp-waitchip.is-no{color:#a9b5aa;border-color:#8d998e}.am-reset{color:#e8a290;text-align:left;background:#150e0c;border:1.5px solid #4a2a22;border-radius:16px;align-items:center;gap:10px;width:100%;min-height:52px;margin-top:18px;padding:0 14px;font:600 16px/20px Outfit,system-ui,sans-serif;display:flex}.am-reset b{color:#e8a290;font-weight:600}.am-reset svg{color:#e8a290;flex:none}.am-reset svg:last-child{margin-left:auto}.rf-sheet h2{color:#e8a290}.rf-line{color:#f2efe6;margin:0 2px 12px;font:400 16px/22px Outfit,system-ui,sans-serif}.rf-backup{color:#f2efe6;text-align:left;background:#121a14;border:1px solid #2a3a2e;border-radius:16px;align-items:center;gap:12px;width:100%;min-height:64px;padding:10px 14px;display:flex}.rf-backup b{font:600 16px/20px Outfit,system-ui,sans-serif;display:block}.rf-backup small{color:#a9b5aa;font:400 13px/18px Outfit,system-ui,sans-serif;display:block}.rf-check{color:#7dbe78;background:#1d3a22;border-radius:99px;flex:none;place-items:center;width:28px;height:28px;display:grid}.rf-type{color:#8d998e;letter-spacing:.08em;margin:16px 2px 6px;font:600 11px/16px Outfit,system-ui,sans-serif}.rf-type b{color:#e0b84c;letter-spacing:0;font-size:13px;font-weight:600}.rf-name{box-sizing:border-box;color:#f2efe6;background:#0c120e;border:1.5px solid #e8a290;border-radius:14px;width:100%;min-height:52px;margin-top:8px;padding:0 14px;font:500 16px/1 Outfit,system-ui,sans-serif}.rf-name:focus{border-color:#e8a290;outline:none}.rf-save,.rf-go{color:#1a100e;background:#e8a290;border:0;border-radius:14px;width:100%;min-height:52px;margin-top:12px;font:700 16px/1 Outfit,system-ui,sans-serif}.rf-save:disabled,.rf-go:disabled{opacity:.45}.bk-bad,.bk-preview{color:#f2efe6;margin:8px 0 0;font:400 14px/20px Outfit,system-ui,sans-serif}.bk-bad{color:#e8a290}.bk-preview{background:#121a14;border:1px solid #2a3a2e;border-radius:14px;padding:12px}.bk-preview p{margin:0 0 6px}.bk-actions{gap:8px;margin-top:8px;display:flex}.am-farm-list{flex-direction:column;gap:4px;margin:8px 0 4px;display:flex}.am-farm-row{color:#f2efe6;text-align:left;background:0 0;border:none;border-radius:8px;align-items:center;gap:8px;width:100%;padding:10px 12px;font:500 16px/20px system-ui;display:flex}.am-farm-row:active{background:#e0b84c14}.am-farm-check{color:#e0b84c;flex-shrink:0;width:16px;font-weight:700}.am-farm-spacer{flex-shrink:0;width:16px}.am-farm-name{flex:1}.am-farm-row .am-chip{margin-left:auto}.am-new-farm{text-align:left;color:#f2efe6;background:0 0;border:none;border-radius:8px;width:100%;padding:10px 12px;font:500 16px/20px system-ui;display:block}.am-new-farm:active{background:#f2efe60f}.pp-inv-acts{flex:none;gap:14px;margin-left:auto;display:inline-flex}.pp-textbtn{color:#e0b84c;background:0 0;border:0;padding:6px 0;font:500 13px/1 Outfit,system-ui,sans-serif}.pp-upgrade{color:#a9b5aa;margin:4px 2px 12px;font:400 14px/20px Outfit,system-ui,sans-serif}.pp-email input[readonly]{border-color:#e0b84c}.tabs .tab.is-locked{opacity:.55}.pp-mail-acts{flex-wrap:wrap;gap:8px;margin-top:12px;display:flex}.pp-mail-act{color:#e0b84c;white-space:nowrap;background:#0c120e;border:1px solid #2a3a2e;border-radius:12px;flex:1 1 0;justify-content:center;align-items:center;min-width:92px;min-height:40px;padding:0 8px;font:600 13px/1 Outfit,system-ui,sans-serif;text-decoration:none;display:inline-flex}.pp-mail-act.is-done{color:#a9b5aa;border-color:#a9b5aa}.pp-sheet.removed .pp-sheet-head h2{font:600 22px/26px \"Source Serif 4\",Georgia,serif}\n.lab-results{--lab-bg:#0c0e0c;--lab-card:#141614;--lab-line:#222;--lab-fg:#eeece4;--lab-muted:#a0a090;--lab-gold:#c9a227;--lab-gold-light:#c4a574;--lab-low:#d4a017;--lab-ok:#3d9a55;--lab-high:#ef4444;--lab-bar-track:#2a2c2a;background:var(--lab-bg);color:var(--lab-fg);min-height:100%;padding:12px 12px 28px;font-family:\"Source Sans 3\",Source Sans Pro,system-ui,sans-serif;overflow-x:hidden}.lab-results h1{color:var(--lab-gold);margin:0;font-family:Outfit,system-ui,sans-serif;font-size:28px;font-weight:600;line-height:1}.lab-results .lab-done{border:1px solid var(--lab-gold-light);color:var(--lab-gold-light);background:0 0;border-radius:999px;flex:none;padding:6px 16px;font-size:14px;line-height:1.2}.lab-results .lab-id{color:var(--lab-muted);margin:8px 0 0;font-size:14px;line-height:1.3}.lab-results .lab-sub{color:var(--lab-muted);margin:1px 0 0;font-size:13px}.lab-rows{margin-top:14px}.lab-row{border-bottom:1px solid #222;padding:10px 0}.lab-row-line{align-items:center;gap:8px;min-width:0;font-size:14px;display:flex}.lab-row-line .nutrient-badge{margin-right:2px}.lab-name{flex:auto;min-width:0;font-weight:600}.lab-value{text-align:right;white-space:nowrap;font-variant-numeric:tabular-nums;flex:none;min-width:4.4rem}.lab-range{text-align:center;width:4.2rem;color:var(--lab-muted);white-space:nowrap;flex:none;font-size:12px}.lab-status{text-align:right;flex:none;width:2.6rem;font-weight:600}.lab-status.is-low{color:var(--lab-low)}.lab-status.is-ok{color:var(--lab-ok)}.lab-status.is-high{color:var(--lab-high)}.lab-bar{background:var(--lab-bar-track);border-radius:999px;flex:none;width:2.6rem;height:6px;position:relative}.lab-bar i{border-radius:999px;width:12px;height:12px;margin-top:-6px;position:absolute;top:50%}.lab-bar i.is-low{background:var(--lab-low);left:0}.lab-bar i.is-ok{background:var(--lab-ok);margin-left:-6px;left:50%}.lab-bar i.is-high{background:var(--lab-high);right:0}.lab-note{color:var(--lab-muted);margin:6px 0 0;font-size:13px;line-height:1.35}.lab-section{margin-top:22px}.lab-section h2{color:var(--lab-gold);margin:0;font-family:Outfit,system-ui,sans-serif;font-size:18px;font-weight:600}.lab-foliar{border-bottom:1px solid #222;grid-template-columns:6.6rem 1fr;align-items:start;gap:10px;margin-top:8px;padding:8px 0 10px;display:grid}.lab-foliar b{font-size:14px;font-weight:600}.lab-foliar b.is-low{color:var(--lab-low)}.lab-foliar b.is-ok{color:var(--lab-ok)}.lab-foliar p{color:var(--lab-muted);margin:0;font-size:13px;line-height:1.35}.lab-budget{border-collapse:collapse;width:100%;margin-top:6px;font-size:13px}.lab-budget th{color:var(--lab-muted);text-align:right;white-space:nowrap;padding:4px 0 6px;font-size:11px;font-weight:500}.lab-budget th:first-child,.lab-budget td:first-child{text-align:left}.lab-budget th:nth-child(2),.lab-budget th:nth-child(3),.lab-budget th:nth-child(4),.lab-budget td:nth-child(2),.lab-budget td:nth-child(3),.lab-budget td:nth-child(4){width:3.4rem;padding-left:6px}.lab-budget th:last-child,.lab-budget td:last-child{text-align:left;color:var(--lab-muted);white-space:nowrap;padding-left:10px;font-weight:400}.lab-budget td{text-align:right;font-variant-numeric:tabular-nums;border-top:1px solid #222;padding:8px 0}.lab-rate{color:var(--lab-muted);margin-top:1px;font-size:10px;font-weight:400;line-height:1.2;display:block}.lab-budget td:first-child{text-align:left;color:var(--lab-fg);font-weight:600}.lab-analyzing{color:#eeece4;background:#0c0e0c;flex-direction:column;justify-content:center;align-items:flex-start;gap:8px;min-height:100%;padding:32px 20px;display:flex}.lab-analyzing h1{color:#c9a227;margin:0;font-family:Outfit,system-ui,sans-serif;font-size:22px;font-weight:600}.lab-analyzing p{color:#a0a090;margin:0;font-size:14px}.lab-indeterminate{background:#2a2c2a;border-radius:999px;width:100%;max-width:280px;height:3px;margin-top:12px;overflow:hidden}.lab-indeterminate span{background:#c9a227;width:40%;height:100%;animation:1.1s ease-in-out infinite lab-slide;display:block}@keyframes lab-slide{0%{transform:translate(-120%)}to{transform:translate(320%)}}@media (prefers-reduced-motion:reduce){.lab-indeterminate span{width:100%;animation:none}}.lab-sheet{top:0;left:0;right:0;bottom:calc(var(--tabbar-h,64px) + var(--safe-bottom,0px));z-index:46;background:#0c0e0c;flex-direction:column;display:flex;position:fixed;overflow:hidden}.lab-sheet.is-front{z-index:60}.lab-sheet .lab-results,.lab-sheet .lab-analyzing{flex:auto;min-height:0;overflow:auto}.lab-add-bar{background:#0c0e0c;flex:none;padding:10px 16px 14px}.lab-add{color:#1a1408;background:#e0b84c;border:0;border-radius:16px;justify-content:center;align-items:center;width:100%;height:52px;font-family:Outfit,system-ui,sans-serif;font-size:18px;font-weight:650;line-height:1;display:flex}.lab-add:active{background:#c9a227}.pl-chip-slot{margin:3px 0 1px;line-height:1;display:block}.pl-chip{letter-spacing:.01em;white-space:nowrap;background:#2a2926;border-radius:5px;padding:1px 6px;font-family:Outfit,\"Source Sans 3\",system-ui,sans-serif;font-size:11px;font-weight:650;line-height:1.35;display:inline-block}.pl-chip.is-low,.pl-chip.is-high{color:#e07060}.pl-chip.is-ok{color:#3dba6a}.pl-chip.is-pending{visibility:hidden}.pl-flight{pointer-events:none}.pl-guide{z-index:70;pointer-events:none;background:#c4a574e6;width:1px;position:fixed}.pl-fly{z-index:71;color:#f4efe6;white-space:nowrap;pointer-events:none;background:#161410;border:1.5px solid #ef4444;border-radius:8px;padding:3px 8px;font-family:Outfit,\"Source Sans 3\",system-ui,sans-serif;font-size:13px;font-weight:650;line-height:1.2;position:fixed;box-shadow:0 4px 12px #00000059}.pl-fly.is-ok{border-color:#3dba6a}.pl-fly.is-low,.pl-fly.is-high{border-color:#ef4444}@media (prefers-reduced-motion:reduce){.pl-fly{animation:none}}").replace(/<\/(style)/gi, "<\\/$1");
function RootDocument() {
	(0, import_react.useEffect)(() => {
		registerShellWorker();
	}, []);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("html", {
		lang: "en",
		"data-fv-build": FV_SHA,
		"data-fv-built": FV_BUILT_AT,
		suppressHydrationWarning: true,
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("head", { children: [inlineCss ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("style", { dangerouslySetInnerHTML: { __html: inlineCss } }) : null, /* @__PURE__ */ (0, import_jsx_runtime.jsx)(HeadContent, {})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("body", { children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("script", {
				suppressHydrationWarning: true,
				dangerouslySetInnerHTML: { __html: SW_BOOT }
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PreviewHostBridge, {}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AuthProvider, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Outlet, {}) }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Scripts, {})
		] })]
	});
}
var Route$13 = createRootRoute({
	head: () => ({
		meta: [
			{ charSet: "utf-8" },
			{
				name: "viewport",
				content: "width=device-width, initial-scale=1, viewport-fit=cover"
			},
			{ title: "FieldView" },
			{
				name: "description",
				content: "Field book for the vines you walk."
			},
			{
				name: "theme-color",
				content: "#0B100C"
			}
		],
		links: [
			{
				rel: "icon",
				href: "/favicon.ico",
				sizes: "32x32"
			},
			{
				rel: "icon",
				type: "image/svg+xml",
				href: "/favicon.svg"
			},
			{
				rel: "stylesheet",
				href: stylesheetHref
			},
			{
				rel: "stylesheet",
				href: season_ui_default
			},
			{
				rel: "stylesheet",
				href: foliar_budget_default$1
			},
			{
				rel: "manifest",
				href: "/__grok/manifest.webmanifest"
			},
			{
				rel: "apple-touch-icon",
				href: "/__grok/icon-180.png"
			},
			{
				rel: "preconnect",
				href: "https://fonts.googleapis.com"
			},
			{
				rel: "preconnect",
				href: "https://fonts.gstatic.com",
				crossOrigin: "anonymous"
			},
			{
				rel: "stylesheet",
				href: "https://fonts.googleapis.com/css2?family=Outfit:wght@400;500;600&family=Source+Serif+4:wght@600&display=swap"
			}
		]
	}),
	component: RootDocument
});
/** Cookie check stays on the server. The client route only receives true or false. */
var readSignInReturning = createServerFn({ method: "GET" }).validator((search) => typeof search === "string" ? search : "").handler(createSsrRpc("7bc4b257b2bac8fa2d5d21f7df227e3b21c59c50f34465339b42643e45749dea"));
var $$splitComponentImporter$3 = () => import("./routes-BwO-S6Gw.mjs");
var $$splitErrorComponentImporter = () => import("./routes-CnV9DILC.mjs");
async function signingInNow(search) {
	if (typeof document !== "undefined" && signInBoot(search, document.cookie).returning) return true;
	try {
		return await readSignInReturning({ data: search });
	} catch {
		return false;
	}
}
async function offlineSeed() {
	const accountId = readPhoneAccount();
	if (!accountId) return null;
	const picked = pickPhoneBook(await loadLocal(accountId), readPhoneJournal(accountId));
	if (!picked) return null;
	const fields = picked.fields?.length ? picked.fields : picked.bases ?? [];
	return {
		settings: picked.settings,
		fields
	};
}
function withTimeout(work, ms) {
	return new Promise((resolve, reject) => {
		const timer = setTimeout(() => reject(/* @__PURE__ */ new Error("offline")), ms);
		work.then((value) => {
			clearTimeout(timer);
			resolve(value);
		}, (err) => {
			clearTimeout(timer);
			reject(err);
		});
	});
}
var Route$12 = createFileRoute("/")({
	staleTime: 6e4,
	loader: async ({ location }) => {
		const href = location.href ?? "";
		const signingIn = await signingInNow(href.includes("?") ? href.slice(href.indexOf("?")) : "");
		const finish = (seed) => ({
			...seed,
			signingIn
		});
		if (typeof window === "undefined") return finish(emptyBook());
		if (typeof navigator !== "undefined" && navigator.onLine === false) return finish(await offlineSeed() ?? emptyBook());
		try {
			return finish(await withTimeout(listBook({ data: { farmId: readActiveFarmId(localStorage.getItem("fv.liveOwner") || "") } }), 3e3));
		} catch (err) {
			if (typeof window !== "undefined" && (isUnreachable(err) || err instanceof Error && err.message === "offline")) return finish(await offlineSeed() ?? emptyBook());
			if (isUnreachable(err)) return finish(emptyBook());
			throw err;
		}
	},
	errorComponent: lazyRouteComponent($$splitErrorComponentImporter, "errorComponent"),
	component: lazyRouteComponent($$splitComponentImporter$3, "component")
});
var $$splitComponentImporter$2 = () => import("./login-B9yDzEur.mjs");
var Route$11 = createFileRoute("/login")({ component: lazyRouteComponent($$splitComponentImporter$2, "component") });
var $$splitComponentImporter$1 = () => import("./master-DZ0567zk.mjs");
var Route$10 = createFileRoute("/master")({
	loader: async () => {
		return {
			totals: await getMasterTotals(),
			farms: await getMasterFarms()
		};
	},
	head: () => ({ meta: [{
		name: "robots",
		content: "noindex, nofollow"
	}] }),
	component: lazyRouteComponent($$splitComponentImporter$1, "component")
});
var $$splitComponentImporter = () => import("./privacy-NJBFUme9.mjs");
var Route$9 = createFileRoute("/privacy")({ component: lazyRouteComponent($$splitComponentImporter, "component") });
function json$1(body, status) {
	return new Response(JSON.stringify(body), {
		status,
		headers: {
			"content-type": "application/json; charset=utf-8",
			"cache-control": "no-store"
		}
	});
}
async function sessionUserId(headers) {
	return (await auth.api.getSession({ headers }).catch(() => null))?.user?.id ?? null;
}
/** Same cookie session the write server functions use. A stale Authorization must not hide that cookie. */
async function signedIn(request) {
	const id = await sessionUserId(request.headers);
	if (id) return id;
	if (!request.headers.get("cookie") || !request.headers.get("authorization")) return null;
	const headers = new Headers(request.headers);
	headers.delete("authorization");
	return sessionUserId(headers);
}
function deviceFrom(request) {
	const clip = (value) => (value ?? "").replace(/[\u0000-\u001f]/g, "").trim().slice(0, 80);
	return {
		device: clip(request.headers.get("x-fv-device-label")),
		deviceId: clip(request.headers.get("x-fv-device"))
	};
}
function asDoc(value) {
	const parsed = typeof value === "string" ? JSON.parse(value) : value;
	return normalizeDoc(parsed);
}
async function exportFieldResponse(request) {
	const userId = await signedIn(request);
	if (!userId) return signInToSaveResponse();
	if (request.method !== "GET") return json$1({ error: "Method not allowed" }, 405);
	const pref = request.headers.get("x-fv-farm") || "";
	if (!memberCanRead(await memberAccessOf(userId, void 0, pref))) return json$1({ error: "That field is not on this phone." }, 404);
	const fieldId = new URL(request.url).searchParams.get("field")?.slice(0, 80) ?? "";
	if (!fieldId) return json$1({ error: "That field is not on this phone." }, 404);
	const farm = await activeFarmOf(userId, void 0, pref || void 0);
	if (!farm || !await fieldInFarm(fieldId, farm.farmId)) return json$1({ error: "That field is not on this phone." }, 404);
	const sql = await getSql();
	const row = (await sql`
    select doc from fields
    where id = ${fieldId} and farm_id = ${farm.farmId} and deleted_at is null and coalesce(is_sample, false) = false`)[0];
	if (!row) return json$1({ error: "That field is not on this phone." }, 404);
	const doc = asDoc(row.doc);
	doc.id = fieldId;
	const device = deviceFrom(request);
	await noteHttp(sql, {
		kind: "export",
		fieldId,
		userId,
		device: device.device,
		deviceId: device.deviceId
	});
	return json$1(toTransfer(doc), 200);
}
async function importFieldResponse(request) {
	const userId = await signedIn(request);
	if (!userId) return signInToSaveResponse();
	if (request.method !== "POST") return json$1({ error: "Method not allowed" }, 405);
	const pref = request.headers.get("x-fv-farm") || "";
	if (!memberCanWrite(await memberAccessOf(userId, void 0, pref))) return json$1({ error: "View only" }, 403);
	const farm = await activeFarmOf(userId, void 0, pref || void 0);
	if (!farm || !memberCanWrite(farm.access)) return json$1({ error: "View only" }, 403);
	let body;
	try {
		body = await request.json();
	} catch {
		return json$1({ error: "That field could not be read." }, 400);
	}
	const now = (/* @__PURE__ */ new Date()).toISOString();
	let doc;
	try {
		doc = fromTransfer(body, {
			id: crypto.randomUUID(),
			now
		});
	} catch {
		return json$1({ error: "That field could not be read." }, 400);
	}
	doc.labor = doc.labor.map((entry) => ({
		...entry,
		id: crypto.randomUUID(),
		userId: entry.userId || userId,
		updatedAt: entry.updatedAt || now
	}));
	const check = checkFieldShape(doc);
	if (!check.ok) return json$1({ error: check.reason }, 400);
	doc.version = 1;
	doc.updatedAt = now;
	const sql = await getSql();
	const device = deviceFrom(request);
	await sql`insert into fields (farm_id, id, name, version, deleted_at, user_id, device_id, doc)
    values (${farm.farmId}, ${doc.id}, ${doc.name}, ${1}, ${null}, ${userId}, ${device.deviceId}, ${JSON.stringify(doc)}::jsonb)`;
	const marks = body.marks ?? [];
	if (marks.length > 0) await sql`insert into vine_marks (field_id, row_n, vine_n, state, updated_at, user_id, device_id, deleted_at)
      select ${doc.id}, x.r, x.v, x.state, ${now}::timestamptz, ${userId}, ${device.deviceId}, null
      from jsonb_to_recordset(${JSON.stringify(marks)}::jsonb) as x(r int, v int, state text)
      on conflict (field_id, row_n, vine_n) where deleted_at is null do nothing`;
	const labor = doc.labor.filter((entry) => entry.date && entry.task);
	if (labor.length > 0) {
		const rows = labor.map((entry) => ({
			id: entry.id,
			hours: entry.hours,
			category: entry.category ?? "misc",
			date: entry.date,
			varietalId: entry.varietalId ?? "",
			valveId: entry.category === "irrigation" ? entry.valveId ?? "" : "",
			userId: entry.userId || userId,
			deletedAt: entry.deletedAt ?? null
		}));
		await sql`insert into labor_revs (entry_id, field_id, hours, updated_at, user_id, device_id, category, work_date, varietal_id, valve_id, deleted_at)
      select x.id, ${doc.id}, x.hours, ${now}::timestamptz, x."userId", ${device.deviceId}, x.category, x.date::date, x."varietalId", x."valveId", x."deletedAt"::timestamptz
      from jsonb_to_recordset(${JSON.stringify(rows)}::jsonb) as x(
        id text, hours double precision, category text, date text, "varietalId" text, "valveId" text, "userId" text, "deletedAt" text
      )
      on conflict (entry_id) do nothing`;
	}
	await noteHttp(sql, {
		kind: "import",
		fieldId: doc.id,
		userId,
		device: device.device,
		deviceId: device.deviceId
	});
	return json$1({
		...toTransfer(doc),
		id: doc.id,
		fieldId: doc.id
	}, 200);
}
var Route$8 = createFileRoute("/api/export")({ server: { handlers: {
	GET: ({ request }) => exportFieldResponse(request),
	POST: ({ request }) => exportFieldResponse(request)
} } });
var noStore$1 = { "cache-control": "no-store" };
async function healthResponse() {
	try {
		const rows = await (await getSql())`select name from _migrations order by name asc`;
		const body = healthPayload({
			db: "up",
			database: databaseLive(dbSource),
			sha: SOURCE_COMMIT,
			source: SOURCE_REPO,
			builtAt: FV_BUILT_AT,
			migrations: rows.map((row) => row.name)
		});
		return new Response(JSON.stringify(body), {
			status: 200,
			headers: {
				"content-type": "application/json; charset=utf-8",
				...noStore$1
			}
		});
	} catch {
		const body = healthPayload({
			db: "down",
			database: databaseLive(dbSource),
			sha: SOURCE_COMMIT,
			source: SOURCE_REPO,
			builtAt: FV_BUILT_AT,
			migrations: []
		});
		return new Response(JSON.stringify(body), {
			status: 503,
			headers: {
				"content-type": "application/json; charset=utf-8",
				...noStore$1
			}
		});
	}
}
var Route$7 = createFileRoute("/api/health")({ server: { handlers: { GET: () => healthResponse() } } });
var Route$6 = createFileRoute("/api/import")({ server: { handlers: {
	GET: ({ request }) => importFieldResponse(request),
	POST: ({ request }) => importFieldResponse(request)
} } });
/**
* Server-only lab reader. The key is read here and never returned.
* Digital reports send reconstructed text to the fast model.
* Thin or scanned pages send one small image each, in parallel, to grok-4.3.
* GROK_API_KEY or XAI_API_KEY is enough. Neither is sent to the browser.
*/
var TEXT_MODEL$1 = "grok-4-1-fast-non-reasoning";
var READER_VERSION = "2026-12-01-vision6";
var VISION_MODEL = "grok-4.3";
var MAX_OUT = 16e3;
var MISSING_KEY$1 = "The lab reader is not available. GROK_API_KEY is not set on the server.";
var FAILED = "The lab reader could not finish. Enter the values by hand.";
var RESULT_CACHE = /* @__PURE__ */ new Map();
var LAB_SCHEMA = {
	name: "lab_read",
	strict: true,
	schema: {
		type: "object",
		additionalProperties: false,
		required: ["samples"],
		properties: {
			labName: { type: "string" },
			reportDate: { type: "string" },
			stage: { type: "string" },
			samples: {
				type: "array",
				items: {
					type: "object",
					additionalProperties: false,
					required: [
						"label",
						"depth",
						"nutrients"
					],
					properties: {
						label: { type: "string" },
						date: { type: "string" },
						depth: { type: "string" },
						nutrients: {
							type: "array",
							items: {
								type: "object",
								additionalProperties: false,
								required: [
									"field",
									"value",
									"unit",
									"method",
									"rangeText"
								],
								properties: {
									field: { type: "string" },
									value: { type: "string" },
									unit: { type: "string" },
									method: { type: "string" },
									rangeText: { type: "string" }
								}
							}
						}
					}
				}
			}
		}
	}
};
function serverKey$1() {
	const named = process.env.GROK_API_KEY?.trim();
	if (named) return named;
	return process.env.XAI_API_KEY?.trim() || void 0;
}
function kindOf(value) {
	return value === "soil" || value === "tissue" ? value : null;
}
function rules(kind) {
	const fields = labFieldNames(kind).join(", ");
	return [
		`This report is a ${kind} test. Soil and petiole (tissue) reports are both valid.`,
		`Allowed field names, exact spelling: ${fields}.`,
		"CRITICAL RULE: Extract ONLY values that are literally printed on the report next to or directly under their exact heading. Never guess, calculate, infer, invent, or move a number from a different column, row, or page.",
		"If you are not 100% certain which nutrient a number belongs to, or if the heading is ambiguous, OMIT that nutrient entirely. Leave it out so the user can check it in the review.",
		"Match each number strictly to its own heading/column. Do not swap or misassign (e.g. never put a Cl value under S, never show acidity as Base sat H, never show a deeper-depth pH as Buffer pH, never invent a Buffer pH or Na that is not printed, never put CEC under P, never put a % saturation under K).",
		"For the main nutrient value (P, K, Ca, Mg, Na, S, Zn, etc.), prefer the column whose unit is ppm, mg/kg, lb/ac, or lbs/acre. Do not use a Base Saturation %, meq/100g, or mmolc column as the main nutrient value. Those go to Base sat K, Base sat Ca, Base sat Mg, Base sat Na, or Base sat H.",
		"OM stays in %. Soluble salts stay in mmho/cm or dS/m. Never force them to ppm.",
		"A comma decimal such as 5,2 or 94,6 is 5.2 or 94.6. Keep it as a decimal.",
		"Only include a rangeText if the report itself prints a sufficiency, normal, or optimum range for that exact nutrient, next to or under that nutrient. A Penn State soil chart that prints Below Optimum, Optimum, and Above Optimum is that nutrient's level: put the band the bar sits in, such as Optimum, in rangeText. Never pull a range from comment text, recommendation text, or nearby prose (for example, do not use '400-500 lbs gypsum' as a range for K). If no range or level is printed for a nutrient, leave rangeText empty.",
		"When the same nutrient prints a Desired Value and a Value Found, the nutrient value is the Value Found number. Put the Desired Value in rangeText as the word desired plus that number, for example 'desired 384'. Do not use the Desired Value as the nutrient value.",
		"Preserve the exact depth and test method printed with the value. Put the depth and method into the method field (example: method '0-6 inch Olsen' or 'DTPA').",
		"For phosphorus, if the report prints Olsen, Bray, or Mehlich, use that exact field (Olsen P, Bray P, Mehlich P). Never mix test methods. Use field P only for generic phosphorus. Phosphorus-P2O5 or P2O5 maps to P.",
		"Extract EVERY sample printed on the report, no matter how many (including 36 or more). One object per printed sample. Use the exact sample name or id printed. Use an empty label when the page does not name the sample. Do not use the laboratory name as a sample label. Count only real sample rows or columns. Do not count header rows, total rows, recommendation rows, or comment rows as samples.",
		"A column is the vertical stack under one heading. Do not move a number into the next column.",
		"Return only values and units that are printed. Never guess, calculate, or invent a number, a unit, or a method.",
		"A number printed without a leading zero, such as .74, .097, .636, .75, .122, or .392, is a real value. Return it as 0.74, 0.097, 0.636, 0.75, 0.122, or 0.392. Never leave that nutrient out.",
		"The heading is the nutrient when it is a chemical symbol (N, P, K, Ca, Mg, S, Zn, Fe, Mn, Cu, B, Cl, Na) or that name plus an extraction method, such as Nitrate-N, Potassium-K2O, SO4-S, Zn DTPA, or Phosphorus-P2O5.",
		"Copy the unit printed in the same column. Do not take the unit from the next column.",
		"A unit is a measurement such as ppm, %, mg/kg, me/100g, or Lbs/1000ft. Never use an email address, a date, a project or location name, or another test's name as a unit.",
		"If a nutrient is not printed, leave it out. The screen shows NOT FOUND for anything left out.",
		"One object per printed sample. Use the sample name or id printed on the page. Use an empty label when the page does not name the sample.",
		"Extract EVERY sample printed on the report, no matter how many (including 36 or more). One object per printed sample. A repeated site name at a different depth is a different sample. Keep the depth with the sample. Do not collapse samples that share a name.",
		"Do not merge the same sample name across different years. A sample printed for another year stays its own sample.",
		"Do not return a row, a vine, a spot, or a map location.",
		"When the page prints a full name, use the allowed symbol: Nitrogen is N, Phosphorus is P, Potassium is K, Calcium is Ca, Magnesium is Mg, Sulfur is S, Zinc is Zn, Boron is B, Manganese is Mn, Iron is Fe, Copper is Cu.",
		"Phosphorus may be printed as Phosphorus, Phosphorus-P2O5, P2O5, P, Olsen P, Bray P, or Mehlich P. Use field P, unless the printed name is Olsen P, Bray P, or Mehlich P. Copy the unit exactly as printed, including Lbs/1000ft, ppm, and lb/ac. Do not convert the unit.",
		"nutrients.field must be one of the allowed field names.",
		"nutrients.value is the printed number only, without the unit.",
		"nutrients.unit is the printed unit. Use an empty string when the page prints no unit.",
		"nutrients.method is the printed method name beside that value. Use an empty string when the page prints no method.",
		"If the same field is printed more than once in a sample, include only the first.",
		"Extract the laboratory company name if it is printed (often at the top of the page). Put it in labName. Leave labName empty if not printed.",
		"Extract the sample collection date or report date if printed. Prefer the sample date. Prefer the printed report date over a date received. Do not use Date Received as the report date. Put the printed date in reportDate (as printed or in ISO form). Never use today's date or the import day.",
		"A printed column N lb/a or N lbs/acre is field 'N lb/a' with unit lb/ac. CEC is field 'CEC' with unit meq/100g. Copy both when they are printed.",
		"MULTI-SAMPLE: A report may print many samples side by side or in a table. Each printed sample is its own object. A number belongs only to the sample column or row it is printed in. Never copy a number from one sample into another.",
		"MULTI-DEPTH: Each depth is its own sample. Put the printed depth in the sample label, for example 'Field A 0-6 in' and 'Field A 6-12 in'. A value printed for one depth stays with that depth. Never use a 0-6 value for a 6-12 sample, or the reverse.",
		"BLANK STAYS BLANK: If a cell is empty, dash, or not printed, leave that nutrient out of that sample. Never fill a blank from a neighboring sample, a neighboring depth, a typical range, or a guess. Cl, buffer pH, Na, and every other field follow this rule.",
		"Do not invent Cl, buffer pH, or any other field that the page does not print for that sample and depth.",
		"Each value must stay tied to its own sample, its own depth, and its own column heading. If you cannot point to the printed cell, omit the nutrient.",
		"Preserve the full sample ID exactly as printed, including depths, dates, or long codes. Do not truncate labels.",
		"Nitrate-N is a distinct soil field. Use field name exactly 'Nitrate-N'. Do not map soil Nitrate-N to total Nitrogen. Depth nitrate is a separate field.",
		"Always include OM (organic matter), CEC (cation exchange capacity), Excess lime rating, and Depth nitrate if they are printed on the report. Use the exact allowed field names.",
		"Do not invent a growth stage, timing, bloom, veraison, or phenology if it is not printed on the report. Leave timing empty when not printed. Never assume Bloom or Petiole stage.",
		"Return EVERY sample row that has nutrient values, including Average, Check, Blank, Total, or summary rows if they appear as rows with values. Do not drop or merge samples. If the report prints 36 samples, return 36 sample objects.",
		"For soil nitrate-nitrogen (printed as NO3-N, Nitrate-N, nitrate-N, NO3, etc.), the field name must be exactly 'Nitrate-N'. Never use 'N' or 'Nitrogen' for soil nitrate. Copy the unit exactly as printed with that nitrate value (mg/kg, ppm, lbs/ac-6\", etc.). Do not convert units and do not take the unit from a different column.",
		"Copy the full sample ID exactly as printed, including lab number, location, depth, and any other text in the sample header. Do not shorten, truncate, or summarize sample labels.",
		"labName must be the laboratory's printed company name (e.g. 'Brookside Laboratories Inc.'). Do not use slogans, taglines, website URLs, email addresses, or phone numbers as the lab name.",
		"If a sample has its own date printed next to it, put that date in the sample's date field. Use reportDate only for a single report-wide date when no per-sample dates exist.",
		"If a growth stage or timing is printed on the report (Bloom, Veraison, EB, Summer, etc.), put it in the stage field. If no stage is printed, leave stage empty. Never invent or assume a stage such as Bloom.",
		"Never invent a value. A blank cell means omit that nutrient. Do not copy a number from a different heading, a % saturation column, or an ESP column.",
		"Copy the exact digits printed. Do not round 209 to 200 or 886 to 880. Copy the unit printed in the same column as the number."
	].join("\n");
}
function jsonFromModel(content) {
	const trimmed = content.trim().replace(/^```(?:json)?/i, "").replace(/```$/, "").trim();
	return JSON.parse(trimmed);
}
function samplesOf(read) {
	return read.samples.map((sample) => ({
		label: sample.label,
		...sample.date ? { date: sample.date } : {},
		nutrients: sample.fields.map((row) => ({
			field: row.field,
			value: row.value,
			unit: row.unit,
			method: row.method,
			...row.rangeText ? { rangeText: row.rangeText } : {}
		}))
	}));
}
function remember$1(hash, kind, model, read) {
	if (!/^[a-f0-9]{64}$/i.test(hash) || readIsSparse(read)) return;
	const key = `${READER_VERSION}:${kind}:${hash}`;
	RESULT_CACHE.set(key, {
		model,
		samples: samplesOf(read)
	});
	if (RESULT_CACHE.size > 40) {
		const first = RESULT_CACHE.keys().next().value;
		if (first) RESULT_CACHE.delete(first);
	}
}
async function complete(apiKey, body) {
	const controller = new AbortController();
	const timer = setTimeout(() => controller.abort(), 85e3);
	try {
		const response = await fetch("https://api.x.ai/v1/chat/completions", {
			method: "POST",
			headers: {
				"Content-Type": "application/json",
				Authorization: `Bearer ${apiKey}`
			},
			body: JSON.stringify(body),
			signal: controller.signal
		});
		if (!response.ok) return {
			json: null,
			status: response.status
		};
		return {
			json: jsonFromModel((await response.json()).choices?.[0]?.message?.content ?? ""),
			status: 200
		};
	} catch {
		return {
			json: null,
			status: 0
		};
	} finally {
		clearTimeout(timer);
	}
}
function dropUnprinted(read, text) {
	const body = text.replace(/\s+/g, " ");
	return {
		...read,
		samples: read.samples.map((sample) => ({
			...sample,
			fields: sample.fields.filter((field) => body.includes(field.value.replace(/^</, "")))
		})).filter((sample) => sample.fields.length)
	};
}
async function askText(apiKey, kind, text) {
	const base = {
		model: TEXT_MODEL$1,
		temperature: 0,
		max_tokens: MAX_OUT,
		messages: [{
			role: "system",
			content: `You read a laboratory report reconstructed as Markdown tables. Return JSON only.\n${rules(kind)}`
		}, {
			role: "user",
			content: `Read every printed nutrient. Leave out anything that is not in this text. Copy each unit from the same column as its number. An empty cell stays empty.\n\n${text}`
		}]
	};
	try {
		const first = await complete(apiKey, {
			...base,
			response_format: {
				type: "json_schema",
				json_schema: LAB_SCHEMA
			}
		});
		const json = first.json ?? (first.status === 400 ? (await complete(apiKey, {
			...base,
			response_format: { type: "json_object" }
		})).json : null);
		return json ? dropUnprinted(normalizeLabRead(json, kind), text) : null;
	} catch {
		return null;
	}
}
async function askVisionPages(apiKey, kind, images) {
	const content = [{
		type: "text",
		text: "These are all the pages of one laboratory report. Read EVERY printed sample on every page. A multi-column or multi-zone report has one sample per column or zone — count them and return all of them. Match each number to the column header directly above it. Do not shift a number into the next column. Keep the unit exactly as printed in that same column (ppm, lb/A, lbs/acre, %, meq/100g, mmolc, mmho/cm, dS/m, meq/L). Do not convert units and do not round. Copy the exact digits printed. If the cell under a nutrient is blank, omit that nutrient — never invent a value and never take a number from a % saturation, ESP, or neighboring column. Method is the printed name (Olsen, Bray, Mehlich-3, DTPA) or empty. Return JSON only."
	}, ...images.map((image) => ({
		type: "image_url",
		image_url: {
			url: image,
			detail: "high"
		}
	}))];
	try {
		const result = await complete(apiKey, {
			model: VISION_MODEL,
			temperature: 0,
			max_tokens: MAX_OUT,
			response_format: {
				type: "json_schema",
				json_schema: LAB_SCHEMA
			},
			messages: [{
				role: "system",
				content: `You read photographs of a laboratory report and return JSON only.\n${rules(kind)}`
			}, {
				role: "user",
				content
			}]
		});
		return result.json ? normalizeLabRead(result.json, kind) : null;
	} catch {
		return null;
	}
}
async function labReadResponse(request) {
	if (request.method !== "POST") return Response.json({
		ok: false,
		error: "Method not allowed"
	}, { status: 405 });
	let body;
	try {
		body = await request.json();
	} catch {
		return Response.json({
			ok: false,
			error: "The report could not be sent."
		}, { status: 400 });
	}
	const record = body && typeof body === "object" ? body : null;
	const kind = kindOf(record?.kind);
	if (!kind) return Response.json({
		ok: false,
		error: "Say whether this report is soil or tissue."
	}, { status: 400 });
	const hash = typeof record?.hash === "string" && /^[a-f0-9]{64}$/i.test(record.hash) ? record.hash.toLowerCase() : "";
	const cached = hash ? RESULT_CACHE.get(`${READER_VERSION}:${kind}:${hash}`) : void 0;
	if (cached) return Response.json({
		ok: true,
		model: cached.model,
		cached: true,
		samples: cached.samples
	});
	const items = Array.isArray(record?.items) ? record.items : [];
	if (items.length) {
		const proven = provenLocalRead(items, kind);
		if (proven) {
			remember$1(hash, kind, "positioned", proven);
			return Response.json({
				ok: true,
				model: "positioned",
				labName: proven.labName,
				reportDate: proven.reportDate,
				stage: proven.stage,
				samples: samplesOf(proven)
			});
		}
	}
	const apiKey = serverKey$1();
	if (!apiKey) return Response.json({
		ok: false,
		error: MISSING_KEY$1
	}, { status: 503 });
	const text = typeof record?.text === "string" ? record.text.slice(0, 1e5) : "";
	const images = pageImages(record?.images);
	if (images.length) {
		const read = await askVisionPages(apiKey, kind, images);
		if (!read || readIsSparse(read)) return Response.json({
			ok: false,
			error: FAILED,
			model: VISION_MODEL
		});
		remember$1(hash, kind, VISION_MODEL, read);
		return Response.json({
			ok: true,
			model: VISION_MODEL,
			labName: read.labName,
			reportDate: read.reportDate,
			stage: read.stage,
			samples: samplesOf(read)
		});
	}
	if (text.trim()) {
		const read = await askText(apiKey, kind, text);
		if (!read) return Response.json({
			ok: false,
			error: FAILED,
			model: TEXT_MODEL$1
		});
		remember$1(hash, kind, TEXT_MODEL$1, read);
		return Response.json({
			ok: true,
			model: TEXT_MODEL$1,
			labName: read.labName,
			reportDate: read.reportDate,
			stage: read.stage,
			samples: samplesOf(read)
		});
	}
	return Response.json({
		ok: false,
		error: FAILED
	}, { status: 400 });
}
var Route$5 = createFileRoute("/api/lab-read")({ server: { handlers: { POST: ({ request }) => labReadResponse(request) } } });
var Route$4 = createFileRoute("/api/proof")({ server: { handlers: { GET: ({ request }) => proofResponse(request) } } });
function validateStockMovement(data) {
	if (!data || typeof data !== "object") return "movement must be an object";
	const m = data;
	if (typeof m.productId !== "string" || !m.productId) return "productId required";
	if (typeof m.quantity !== "number" || !Number.isFinite(m.quantity)) return "quantity must be a number";
	if (typeof m.unit !== "string" || !m.unit) return "unit required";
	if (typeof m.type !== "string") return "type required";
	return null;
}
function validateApplication(data) {
	if (!data || typeof data !== "object") return "application must be an object";
	const a = data;
	if (!Array.isArray(a.lines) || a.lines.length === 0) return "lines required";
	return null;
}
function validateSoilTest(data) {
	if (!data || typeof data !== "object") return "test must be an object";
	const t = data;
	if (typeof t.blockId !== "string") return "blockId required";
	if (!Array.isArray(t.values)) return "values required";
	return null;
}
var STORE_CAP = 80;
var AUDIT_CAP = 40;
function asRecord(value) {
	if (!value || typeof value !== "object") return null;
	return value;
}
function timeOf(value) {
	if (!value) return null;
	const n = Date.parse(value);
	return Number.isFinite(n) ? n : null;
}
/** Strictly newer stamp wins. A missing or equal stamp does not overwrite. */
function newerEditWins(storedAt, incomingAt) {
	const incoming = timeOf(incomingAt);
	const stored = timeOf(storedAt);
	if (incoming == null) return false;
	if (stored == null) return true;
	return incoming > stored;
}
function check(collection, payload) {
	const row = asRecord(payload);
	if (!row) return null;
	if ((collection === "stock" || collection === "stock_movements") && "quantity" in row) return validateStockMovement(row);
	if (collection === "applications" && "lines" in row) return validateApplication(row);
	if ((collection === "soilSamples" || collection === "soil_tests") && "values" in row) return validateSoilTest(row);
	return null;
}
function remember(store, key, row) {
	if (store.has(key)) store.delete(key);
	store.set(key, row);
	while (store.size > STORE_CAP) {
		const first = store.keys().next().value;
		if (first === void 0) break;
		store.delete(first);
	}
}
function keepIfNewer(store, key, row) {
	const prior = store.get(key);
	if (prior && !newerEditWins(prior.updatedAt, row.updatedAt)) return false;
	remember(store, key, {
		...row,
		updatedAt: row.updatedAt || prior?.updatedAt || (/* @__PURE__ */ new Date()).toISOString()
	});
	return true;
}
/**
* Ack a device book without keeping the snapshot.
* Full books were retained in memory until the host returned 502 and the queue never drained.
* Records inside the book merge one by one: a newer updatedAt wins, an older one does not.
*/
function acceptSync(body, store, audit) {
	const collection = typeof body.collection === "string" ? body.collection : "";
	if (collection === "book" || collection === "backup.restore") {
		for (const record of bookRecords(body.payload)) keepIfNewer(store, `${record.kind}:${record.id}`, {
			value: record.value,
			updatedAt: record.updatedAt,
			author: record.author || "This device"
		});
		return {
			status: 200,
			body: { ok: true }
		};
	}
	const invalid = check(collection, body.payload);
	if (invalid) return {
		status: 400,
		body: {
			ok: false,
			reason: invalid
		}
	};
	const payload = asRecord(body.payload);
	const recordId = payload && typeof payload.id === "string" ? payload.id : typeof body.id === "string" ? body.id : "";
	const updatedAt = payload && typeof payload.updatedAt === "string" ? payload.updatedAt : "";
	const author = payload && typeof payload.author === "string" ? payload.author : "This device";
	const key = recordId ? `${collection}:${recordId}` : "";
	const prior = key ? store.get(key) : void 0;
	if (key && prior && !body.resolve && !newerEditWins(prior.updatedAt, updatedAt)) return {
		status: 200,
		body: {
			ok: true,
			stale: true
		}
	};
	if (key) remember(store, key, {
		value: body.payload,
		updatedAt: updatedAt || (/* @__PURE__ */ new Date()).toISOString(),
		author
	});
	const action = body.kind === "delete" ? "delete" : prior ? "update" : "insert";
	audit.push(makeAudit(collection || "sync", recordId || body.id || "unknown", action, author, prior?.value ?? null, body.payload));
	if (audit.length > AUDIT_CAP) audit.splice(0, audit.length - AUDIT_CAP);
	return {
		status: 200,
		body: { ok: true }
	};
}
var seen = /* @__PURE__ */ new Map();
var audit = [];
var Route$3 = createFileRoute("/api/sync")({ server: { handlers: { POST: async ({ request }) => {
	let body;
	try {
		body = await request.json();
	} catch {
		return Response.json({ ok: false }, { status: 400 });
	}
	if (!body || typeof body !== "object") return Response.json({ ok: false }, { status: 400 });
	try {
		const result = acceptSync(body, seen, audit);
		return Response.json(result.body, { status: result.status });
	} catch {
		return Response.json({ ok: false }, { status: 500 });
	}
} } } });
/**
* Server-only TerraVine writer. Bands stay in the client engine.
* The model may only write prose and must not invent a range.
*/
var TEXT_MODEL = "grok-4-1-fast-non-reasoning";
var MISSING_KEY = "TerraVine analysis is not available. GROK_API_KEY is not set on the server.";
var FALLBACK_PROMPT = [
	"Write one or two sentences of advisory prose for the approved sample.",
	"Never invent a range, a band, an ideal, a rate, or a cutoff.",
	"If no published range is in the request, say that none is published for that value.",
	"Total nitrogen percent is not nitrate-N. Copper has no California bloom class in this pack.",
	"Do not turn a diagnostic into a fertilizer rate. Do not add numbers that were not provided."
].join("\n");
function serverKey() {
	const named = process.env.GROK_API_KEY?.trim();
	if (named) return named;
	return process.env.XAI_API_KEY?.trim() || void 0;
}
function promptText() {
	try {
		const dir = dirname(fileURLToPath(import.meta.url));
		return `${readFileSync(join(dir, "terravine-method.md"), "utf8")}\n\n${readFileSync(join(dir, "delve-ranges.md"), "utf8")}\n\nNever invent a range or a band. Where no published range exists, say so.`;
	} catch {
		return FALLBACK_PROMPT;
	}
}
async function terravineAnalysisResponse(request) {
	const key = serverKey();
	if (!key) return Response.json({ error: MISSING_KEY }, { status: 503 });
	let body;
	try {
		body = await request.json();
	} catch {
		return Response.json({ error: "The analysis request was empty." }, { status: 400 });
	}
	const values = (body.values ?? []).filter((row) => row && row.nutrient && row.value).slice(0, 16).map((row) => `${row.nutrient} ${row.value} ${row.unit ?? ""}`.trim());
	if (values.length === 0) return Response.json({ error: "No approved values." }, { status: 400 });
	const controller = new AbortController();
	const timer = setTimeout(() => controller.abort(), 2e4);
	try {
		const response = await fetch("https://api.x.ai/v1/chat/completions", {
			method: "POST",
			headers: {
				"Content-Type": "application/json",
				Authorization: `Bearer ${key}`
			},
			signal: controller.signal,
			body: JSON.stringify({
				model: TEXT_MODEL,
				temperature: 0,
				max_tokens: 180,
				messages: [{
					role: "system",
					content: promptText()
				}, {
					role: "user",
					content: [
						`Kind: ${body.kind === "soil" ? "soil" : "tissue"}`,
						`Varietal: ${String(body.varietal ?? "").slice(0, 80)}`,
						`Stage: ${String(body.stage ?? "").slice(0, 40)}`,
						`Field: ${String(body.field ?? "").slice(0, 80)}`,
						`Approved values: ${values.join("; ")}`,
						"Write the advisory. Do not invent a range."
					].join("\n")
				}]
			})
		});
		if (!response.ok) return Response.json({ error: "The analysis writer did not finish." }, { status: 502 });
		const prose = ((await response.json()).choices?.[0]?.message?.content ?? "").trim().slice(0, 400);
		if (!prose) return Response.json({ error: "The analysis writer returned nothing." }, { status: 502 });
		return Response.json({ prose });
	} catch {
		return Response.json({ error: "The analysis writer did not finish." }, { status: 502 });
	} finally {
		clearTimeout(timer);
	}
}
var Route$2 = createFileRoute("/api/terravine-analysis")({ server: { handlers: { POST: ({ request }) => terravineAnalysisResponse(request) } } });
/** Hosts that may offer the preview-only test sign-in. Published apps never qualify. */
function hostName(value) {
	const trimmed = value.trim().toLowerCase();
	if (!trimmed) return "";
	if (trimmed.startsWith("[")) {
		const end = trimmed.indexOf("]");
		return end > 0 ? trimmed.slice(0, end + 1) : trimmed;
	}
	return trimmed.split(":")[0] ?? "";
}
function listedHosts(host, forwardedHost) {
	const raw = `${host ?? ""},${forwardedHost ?? ""}`;
	const names = [];
	for (const part of raw.split(",")) {
		const name = hostName(part);
		if (name && !names.includes(name)) names.push(name);
	}
	return names;
}
function isPublishedAppHost(hostname) {
	const host = hostName(hostname);
	return host === "grok.me" || host.endsWith(".grok.me");
}
function isSandboxPreviewHost(hostname) {
	const host = hostName(hostname);
	return host === "grok-sandbox.com" || host.endsWith(".grok-sandbox.com");
}
function isLoopbackHost(hostname) {
	const host = hostName(hostname);
	return host === "localhost" || host === "127.0.0.1" || host === "[::1]" || host === "::1";
}
/**
* True only for the live preview. A published `*.grok.me` host is always refused,
* and so is any deployed app (`GROK_PROJECT_ID` set), even if a forwarded host
* is spoofed to look like the sandbox.
*/
function allowTestSignIn(input) {
	if (input.deployed) return false;
	const hosts = listedHosts(input.host, input.forwardedHost);
	if (hosts.length === 0) return false;
	if (hosts.some((host) => isPublishedAppHost(host))) return false;
	return hosts.some((host) => isSandboxPreviewHost(host) || isLoopbackHost(host));
}
/** Browser hostname. Published sites never show the button. */
function showTestSignInButton(hostname) {
	if (isPublishedAppHost(hostname)) return false;
	return isSandboxPreviewHost(hostname) || isLoopbackHost(hostname);
}
var FIELD_N_ID = "field-n-sample";
var FIELD_S_ID = "field-s-sample";
var VALVE_TOP = "valve-n-top";
var VALVE_MID = "valve-n-mid";
var VALVE_BOTTOM = "valve-n-bottom";
var VAR_CAB = "var-n-cab";
var VAR_MERLOT = "var-n-merlot";
var VAR_SYRAH = "var-n-syrah";
var EMPTY_N = 1095;
var INSIDE_N = 2755;
var SOUTH_VALVE = "valve-s-east";
var SOUTH_VAR = "var-s-grenache";
function mulberry32(seed) {
	let state = seed >>> 0;
	return () => {
		state = state + 1831565813 >>> 0;
		let t = Math.imul(state ^ state >>> 15, 1 | state);
		t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
		return ((t ^ t >>> 14) >>> 0) / 4294967296;
	};
}
function shuffle(list, rnd) {
	const next = [...list];
	for (let i = next.length - 1; i > 0; i -= 1) {
		const j = Math.floor(rnd() * (i + 1));
		const swap = next[i];
		next[i] = next[j];
		next[j] = swap;
	}
	return next;
}
function edgesForNorth() {
	const ends = [];
	for (let row = 1; row <= 46; row += 1) {
		let end = 73;
		if (row <= 4) end = 42;
		else if (row <= 8) end = 50;
		else if (row <= 12) end = 58;
		else if (row <= 16) end = 66;
		else if (row <= 20) end = 71;
		ends.push(end);
	}
	let inside = ends.reduce((sum, end) => sum + end, 0);
	let cursor = 45;
	while (inside > INSIDE_N) {
		if (ends[cursor] > 24) {
			ends[cursor] -= 1;
			inside -= 1;
		}
		cursor = cursor === 0 ? 45 : cursor - 1;
	}
	while (inside < INSIDE_N) {
		let best = 0;
		for (let i = 1; i < ends.length; i += 1) if (ends[i] < ends[best]) best = i;
		if (ends[best] >= 73) break;
		ends[best] += 1;
		inside += 1;
	}
	return ends.map((end) => ({
		start: 1,
		end,
		startLocked: false,
		endLocked: false
	}));
}
function scout(partial) {
	return {
		scope: "field",
		varietalId: "",
		valveId: "",
		cells: [],
		photos: [],
		pest: "",
		pestOther: "",
		severityMode: "",
		incidencePct: null,
		severityPct: null,
		scale: null,
		replant: "",
		...partial
	};
}
function summerSchedule(id, valveId, time, anchor) {
	return {
		id,
		valveId,
		monthFrom: 3,
		monthTo: 10,
		mode: "weekdays",
		weekdays: [
			2,
			4,
			6
		],
		everyN: 1,
		anchor,
		startTime: time,
		minutes: 45,
		active: true,
		reason: ""
	};
}
function winterSchedule(id, valveId, time, anchor) {
	return {
		id,
		valveId,
		monthFrom: 11,
		monthTo: 2,
		mode: "weekdays",
		weekdays: [1],
		everyN: 1,
		anchor,
		startTime: time,
		minutes: 30,
		active: false,
		reason: ""
	};
}
function buildRuns(valveId, time, today, sched) {
	const year = today.slice(0, 4);
	const start = `${year}-03-01`;
	const end = addDays(today, -1);
	const dates = [];
	if (start <= end) {
		let cursor = start;
		while (cursor <= end) {
			if (scheduleOn(sched, cursor)) dates.push(cursor);
			cursor = addDays(cursor, 1);
		}
	}
	const skip = /* @__PURE__ */ new Set();
	const forced = `${year}-09-24`;
	if (dates.includes(forced)) skip.add(forced);
	const open = dates.filter((date) => !skip.has(date));
	const extra = Math.max(0, open.length - 79);
	for (let i = 0; i < extra; i += 1) skip.add(open[i]);
	return dates.map((date) => ({
		id: `run-${valveId}-${date}`,
		valveId,
		date,
		time,
		minutes: 45,
		status: skip.has(date) ? "skipped" : "ran",
		note: ""
	}));
}
var TASKS = {
	field: [
		"Mow rows",
		"Post repair",
		"Road grade"
	],
	canopy: [
		"Shoot thin",
		"Tuck shoots",
		"Leaf pulling"
	],
	irrigation: [
		"Flush lines",
		"Filter clean",
		"Drip repair"
	],
	fertilizer: ["Shop"],
	pest: ["Trap check", "Scout pests"],
	plant: ["Stake vines", "Replant"],
	harvest: ["Pick", "Bins"],
	misc: ["Shop", "Fuel"]
};
function bulkLabor(today, valves, varietals) {
	const year = today.slice(0, 4);
	const catLeft = {
		field: 12,
		canopy: 58.5,
		irrigation: 29.5,
		fertilizer: 0,
		pest: 6,
		plant: 6.5,
		harvest: 24,
		misc: 6
	};
	const tgtLeft = {
		field: 49.5,
		cab: 36.5,
		merlot: 34,
		syrah: 22.5
	};
	const rows = [];
	let date = `${year}-01-06`;
	const stop = `${year}-09-27`;
	let n = 0;
	const sizes = [
		2,
		1.5,
		2.5,
		1.5,
		2,
		1,
		3,
		2
	];
	while (Object.values(catLeft).some((value) => value > 0) && Object.values(tgtLeft).some((value) => value > 0) && n < 120) {
		const cat = Object.keys(catLeft).sort((a, b) => catLeft[b] - catLeft[a])[0];
		const target = Object.keys(tgtLeft).sort((a, b) => tgtLeft[b] - tgtLeft[a])[0];
		if (catLeft[cat] <= 0 || tgtLeft[target] <= 0) break;
		let hours = sizes[n % sizes.length];
		if (hours > catLeft[cat]) hours = catLeft[cat];
		if (hours > tgtLeft[target]) hours = tgtLeft[target];
		hours = Math.round(hours * 2) / 2;
		if (hours < .5) hours = .5;
		catLeft[cat] = Math.round((catLeft[cat] - hours) * 2) / 2;
		tgtLeft[target] = Math.round((tgtLeft[target] - hours) * 2) / 2;
		const varietalId = target === "field" ? "" : varietals.find((item) => item.key === target)?.id ?? "";
		const valveId = cat === "irrigation" ? valves[n % valves.length] : "";
		if (date > stop || date > today) date = `${year}-01-06`;
		while (weekdayUTC(date) === 0) date = addDays(date, 1);
		rows.push({
			id: `lab-n-${n}`,
			date,
			task: TASKS[cat][n % TASKS[cat].length],
			crew: 1,
			workers: "",
			hours,
			category: cat,
			varietalId,
			valveId,
			note: ""
		});
		date = addDays(date, n % 4 === 0 ? 2 : 3);
		n += 1;
	}
	return rows;
}
function paintSouth(doc, year) {
	const rnd = mulberry32(3040);
	const cells = [];
	for (let r = 1; r <= doc.rows; r += 1) {
		const edge = doc.edges[r - 1];
		for (let v = 1; v <= doc.vinesPerRow; v += 1) {
			if (!edge || !inField(edge, v)) continue;
			cells.push(cellIndex(doc.vinesPerRow, r, v));
		}
	}
	const order = shuffle(cells, rnd);
	const liveN = 840;
	order.forEach((index, i) => {
		const state = i < liveN ? "live" : i < 912 ? "dead" : i < 1008 ? "baby" : "vacant";
		doc.states[index] = state;
		const row = Math.floor(index / doc.vinesPerRow) + 1;
		if (index % doc.vinesPerRow + 1 <= 22) doc.valveIds[index] = SOUTH_VALVE;
		if (row <= 18) doc.varietalIds[index] = SOUTH_VAR;
	});
	doc.valves = [{
		id: SOUTH_VALVE,
		name: "East",
		color: CAT_COLORS[0],
		notes: "",
		deletedAt: null,
		settings: [{
			emitters: 2,
			gph: 1,
			from: `${year}-01-01`
		}]
	}];
	doc.varietals = [freshVarietal({
		id: SOUTH_VAR,
		name: "Grenache",
		color: CAT_COLORS[4],
		berry: "red"
	})];
}
function buildDemoFields(today, now = `${today}T16:00:00.000Z`) {
	const year = today.slice(0, 4);
	const doc = blankField({
		id: FIELD_N_ID,
		name: "Field N",
		rows: 46,
		vinesPerRow: 73,
		vineFt: 5,
		rowFt: 6,
		headlandFt: 12,
		lat: 31.66,
		lon: -110.58,
		elevationFt: 4950,
		weatherZip: "85637",
		timezone: "America/Phoenix",
		property: "",
		weatherPoint: {
			kind: "azmet",
			id: "az47"
		},
		now
	});
	doc.edges = edgesForNorth();
	const rnd = mulberry32(1660);
	const inside = [];
	for (let r = 1; r <= doc.rows; r += 1) {
		const edge = doc.edges[r - 1];
		for (let v = 1; v <= doc.vinesPerRow; v += 1) {
			if (!edge || !inField(edge, v)) continue;
			inside.push(cellIndex(doc.vinesPerRow, r, v));
		}
	}
	const emptyPick = new Set(shuffle(inside, rnd).slice(0, EMPTY_N));
	const planted = inside.filter((index) => !emptyPick.has(index));
	const top = planted.slice(0, 395);
	const rest = planted.slice(395);
	const restStates = [
		...Array(787).fill("live"),
		...Array(328).fill("dead"),
		...Array(150).fill("baby")
	];
	shuffle([
		...Array(245).fill("live"),
		...Array(108).fill("dead"),
		...Array(42).fill("baby")
	], rnd).forEach((state, index) => {
		doc.states[top[index]] = state;
	});
	shuffle(restStates, rnd).forEach((state, index) => {
		doc.states[rest[index]] = state;
	});
	let bumped = 0;
	for (let index = 0; index < doc.states.length && bumped < 2; index += 1) {
		const row = Math.floor(index / doc.vinesPerRow) + 1;
		const vine = index % doc.vinesPerRow + 1;
		const edge = doc.edges[row - 1];
		if (!edge || !inField(edge, vine) || doc.states[index] !== "vacant") continue;
		doc.states[index] = bumped === 0 ? "live" : "dead";
		bumped += 1;
	}
	paintRowBands(doc, [
		{
			id: VALVE_TOP,
			lastRow: 15
		},
		{
			id: VALVE_MID,
			lastRow: 30
		},
		{
			id: VALVE_BOTTOM,
			lastRow: 46
		}
	], [
		{
			id: VAR_CAB,
			lastRow: 18
		},
		{
			id: VAR_MERLOT,
			lastRow: 32
		},
		{
			id: VAR_SYRAH,
			lastRow: 46
		}
	]);
	const opened = `${year}-01-01`;
	const valve = (id, name, color) => ({
		id,
		name,
		color,
		notes: "",
		deletedAt: null,
		settings: [{
			emitters: 2,
			gph: 1,
			from: opened
		}]
	});
	doc.valves = [
		valve(VALVE_TOP, "Top", CAT_COLORS[2]),
		valve(VALVE_MID, "Mid", CAT_COLORS[1]),
		valve(VALVE_BOTTOM, "Bottom", CAT_COLORS[0])
	];
	const varietal = (id, name, color, yearPlanted, from, to, rootstock, clone, brixLo, brixHi) => {
		const row = freshVarietal({
			id,
			name,
			color,
			berry: "red"
		});
		row.rootstock = rootstock;
		row.clone = clone;
		row.yearPlanted = yearPlanted;
		row.trellis = "VSP";
		row.harvestFrom = from;
		row.harvestTo = to;
		row.targets = {
			...row.targets,
			brixLo,
			brixHi
		};
		row.kc = { ripening: .65 };
		return row;
	};
	doc.varietals = [
		varietal(VAR_CAB, "Cab", CAT_COLORS[0], 2016, "09-12", "10-22", "1103P", "337", 23, 25),
		varietal(VAR_MERLOT, "Merlot B", CAT_COLORS[2], 2017, "09-15", "10-20", "1103P", "181", 23, 25),
		varietal(VAR_SYRAH, "Syrah", CAT_COLORS[1], 2018, "09-20", "10-25", "110R", "470", 22, 24)
	];
	const times = [
		"06:00",
		"06:45",
		"07:30"
	];
	doc.schedules = doc.valves.flatMap((item, index) => [summerSchedule(`sch-${item.id}-s`, item.id, times[index], opened), winterSchedule(`sch-${item.id}-w`, item.id, times[index], opened)]);
	doc.runs = doc.valves.flatMap((item, index) => buildRuns(item.id, times[index], today, doc.schedules[index * 2]));
	const brixFor = (id, end, step) => {
		const dates = [
			"08-06",
			"08-13",
			"08-20",
			"08-27",
			"09-03",
			"09-10",
			"09-17",
			"09-24",
			"10-01"
		];
		const start = end - (dates.length - 1) * step;
		return dates.map((md, index) => {
			const date = `${year}-${md}`;
			const tenths = Math.round((start + index * step) * 10);
			const pinned = id === "var-n-cab" && md === "10-01" ? {
				brixTenths: 234,
				ph: 3.42,
				ta: 6.1
			} : id === "var-n-cab" && md === "09-24" ? {
				brixTenths: 230,
				ph: 3.4,
				ta: 6.4
			} : id === "var-n-cab" && md === "09-17" ? {
				brixTenths: 228,
				ph: 3.36,
				ta: 6.7
			} : id === "var-n-merlot" && md === "10-01" ? {
				brixTenths: 236,
				ph: 3.45,
				ta: 5.8
			} : id === "var-n-merlot" && md === "09-24" ? {
				brixTenths: 232,
				ph: 3.42,
				ta: 6.1
			} : id === "var-n-merlot" && md === "09-17" ? {
				brixTenths: 229,
				ph: 3.38,
				ta: 6.4
			} : id === "var-n-syrah" && md === "10-01" ? {
				brixTenths: 212,
				ph: 3.38,
				ta: 6.6
			} : id === "var-n-syrah" && md === "09-24" ? {
				brixTenths: 208,
				ph: 3.35,
				ta: 6.9
			} : id === "var-n-syrah" && md === "09-17" ? {
				brixTenths: 204,
				ph: 3.32,
				ta: 7.2
			} : null;
			return {
				id: `bx-${id}-${md}`,
				date: date > today ? today : date,
				varietalId: id,
				brixTenths: pinned?.brixTenths ?? tenths,
				ph: pinned?.ph ?? Math.round((3.2 + index * .025) * 100) / 100,
				ta: pinned?.ta ?? Math.round((7.4 - index * .16) * 10) / 10,
				berries: null,
				method: ""
			};
		});
	};
	doc.ripeness = [
		...brixFor(VAR_CAB, 23.4, .75),
		...brixFor(VAR_MERLOT, 23.6, .8),
		...brixFor(VAR_SYRAH, 21.2, .55)
	];
	const stage = (id, kind, date) => ({
		id: `ph-${id}-${kind}`,
		varietalId: id,
		kind,
		date,
		note: ""
	});
	doc.phenology = [
		stage(VAR_CAB, "budbreak", `${year}-03-18`),
		stage(VAR_CAB, "bloom", `${year}-05-02`),
		stage(VAR_CAB, "veraison", `${year}-07-21`),
		stage(VAR_CAB, "harvest", `${year}-09-14`),
		stage(VAR_MERLOT, "budbreak", `${year}-03-22`),
		stage(VAR_MERLOT, "bloom", `${year}-05-06`),
		stage(VAR_MERLOT, "veraison", `${year}-07-24`),
		stage(VAR_MERLOT, "harvest", `${year}-09-18`),
		stage(VAR_SYRAH, "budbreak", `${year}-03-25`),
		stage(VAR_SYRAH, "bloom", `${year}-05-09`),
		stage(VAR_SYRAH, "veraison", `${year}-07-28`),
		stage(VAR_SYRAH, "harvest", `${year}-09-22`)
	];
	const pick = (id, date, tons, vines) => ({
		id: `hv-${id}-${date}`,
		date,
		varietalId: id,
		tons,
		plantedAcres: .73,
		plantedVines: vines
	});
	doc.harvests = [
		pick(VAR_CAB, `${year}-09-28`, .61, 641),
		pick(VAR_CAB, `${year}-09-14`, .38, 641),
		pick(VAR_CAB, `${Number(year) - 1}-09-20`, .84, 641),
		pick(VAR_MERLOT, `${Number(year) - 1}-09-22`, .72, 598),
		pick(VAR_SYRAH, `${Number(year) - 1}-09-26`, .55, 421)
	];
	const late = (iso) => iso > today ? today : iso;
	doc.scouts = [
		scout({
			id: "iss-n-1",
			kind: "replant",
			date: late(`${year}-10-02`),
			note: "row 2 ends",
			replant: "needed"
		}),
		scout({
			id: "iss-n-2",
			kind: "disease",
			date: late(`${year}-09-22`),
			note: "Powdery mildew, east end",
			pest: "powdery",
			severityMode: "scale",
			scale: 2
		}),
		scout({
			id: "iss-n-3",
			kind: "watch",
			date: late(`${year}-09-08`),
			note: "Leafhopper, mid rows",
			pest: "leafhopper",
			scope: "valve",
			valveId: VALVE_MID
		}),
		scout({
			id: "iss-n-4",
			kind: "frost",
			date: `${year}-03-04`,
			note: "Light frost, north edge"
		}),
		scout({
			id: "iss-n-5",
			kind: "watch",
			date: `${year}-04-12`,
			note: "Irrigation leak",
			pestOther: "water",
			scope: "valve",
			valveId: VALVE_TOP
		}),
		scout({
			id: "iss-n-6",
			kind: "disease",
			date: `${year}-05-18`,
			note: "Mites on Syrah",
			pest: "mites",
			severityMode: "scale",
			scale: 1,
			scope: "varietal",
			varietalId: VAR_SYRAH
		}),
		scout({
			id: "iss-n-7",
			kind: "event",
			date: `${year}-06-02`,
			note: "Crew training"
		}),
		scout({
			id: "iss-n-8",
			kind: "replant",
			date: `${year}-06-20`,
			note: "west end",
			replant: "done"
		}),
		scout({
			id: "iss-n-9",
			kind: "watch",
			date: `${year}-07-09`,
			note: "Birds on Cab",
			pest: "birds",
			scope: "varietal",
			varietalId: VAR_CAB
		}),
		scout({
			id: "iss-n-10",
			kind: "disease",
			date: `${year}-07-28`,
			note: "Botrytis, low fruit",
			pest: "botrytis",
			severityMode: "scale",
			scale: 1
		}),
		scout({
			id: "iss-n-11",
			kind: "watch",
			date: `${year}-08-14`,
			note: "Deer at the fence",
			pest: "deer"
		}),
		scout({
			id: "iss-n-12",
			kind: "event",
			date: `${year}-08-30`,
			note: "Netting started"
		}),
		scout({
			id: "iss-n-13",
			kind: "frost",
			date: `${year}-02-11`,
			note: "Hard frost watch"
		})
	];
	doc.sprays = [{
		id: "iss-n-spray",
		date: late(`${year}-10-01`),
		time: "06:00",
		product: "Sulfur",
		target: "",
		phiDays: 0,
		reiHours: 0,
		varietalId: "",
		note: "whole field"
	}];
	const featured = [
		{
			id: "lab-n-cab-leaf",
			date: late(`${year}-09-29`),
			task: "Leaf pulling",
			crew: 1,
			workers: "",
			hours: 2,
			category: "canopy",
			varietalId: VAR_CAB,
			valveId: "",
			note: ""
		},
		{
			id: "lab-n-drip",
			date: late(`${year}-10-01`),
			task: "Drip repair",
			crew: 1,
			workers: "",
			hours: 1.5,
			category: "irrigation",
			varietalId: "",
			valveId: VALVE_TOP,
			note: ""
		},
		{
			id: "lab-n-net",
			date: late(`${year}-10-02`),
			task: "Bird netting",
			crew: 1,
			workers: "",
			hours: 2,
			category: "canopy",
			varietalId: VAR_MERLOT,
			valveId: "",
			note: ""
		}
	];
	doc.labor = [...bulkLabor(today, [
		VALVE_TOP,
		VALVE_MID,
		VALVE_BOTTOM
	], [
		{
			id: VAR_CAB,
			key: "cab"
		},
		{
			id: VAR_MERLOT,
			key: "merlot"
		},
		{
			id: VAR_SYRAH,
			key: "syrah"
		}
	]), ...featured];
	const south = blankField({
		id: FIELD_S_ID,
		name: "South",
		rows: 30,
		vinesPerRow: 40,
		vineFt: 5,
		rowFt: 6,
		headlandFt: 12,
		lat: 31.65,
		lon: -110.57,
		elevationFt: 4900,
		weatherZip: "85637",
		timezone: "America/Phoenix",
		weatherPoint: { kind: "grid" },
		now
	});
	south.edges = Array.from({ length: 30 }, () => fullEdge(40));
	paintSouth(south, year);
	return [doc, south];
}
function bandId(row, bands) {
	for (const band of bands) if (row <= band.lastRow) return band.id;
	return bands[bands.length - 1]?.id ?? "";
}
/** Whole-row blocks. Every in-field cell is assigned, empty spots included. */
function paintRowBands(doc, valves, varietals) {
	for (let r = 1; r <= doc.rows; r += 1) {
		const edge = doc.edges[r - 1];
		if (!edge) continue;
		const valveId = bandId(r, valves);
		const varietalId = bandId(r, varietals);
		for (let v = 1; v <= doc.vinesPerRow; v += 1) {
			if (!inField(edge, v)) continue;
			const index = cellIndex(doc.vinesPerRow, r, v);
			doc.valveIds[index] = valveId;
			doc.varietalIds[index] = varietalId;
		}
	}
}
var TEST_EDITOR_EMAIL = "test@fieldview.test";
var TEST_EDITOR_NAME = "Test Editor";
var TEST_EDITOR_FIELD_ID = "field-n-test-editor";
/** Field N copied off the sample, not the shared sample itself. */
function testEditorField(today) {
	const source = buildDemoFields(today).find((field) => field.id === FIELD_N_ID);
	if (!source) throw new Error("Field N sample is missing");
	const tally = tallyField(source);
	if (tally.live !== 1033 || tally.dead !== 437 || tally.baby !== 192 || tally.vacant !== 1093) throw new Error("Field N census is not the repaired book");
	return {
		...structuredClone(source),
		id: TEST_EDITOR_FIELD_ID,
		name: "Field N",
		version: 1,
		deletedAt: null
	};
}
var noStore = { "cache-control": "no-store" };
function notFound$1() {
	return new Response(JSON.stringify({ error: "Not found" }), {
		status: 404,
		headers: {
			"content-type": "application/json; charset=utf-8",
			...noStore
		}
	});
}
function todayInPhoenix() {
	return new Intl.DateTimeFormat("en-CA", {
		timeZone: "America/Phoenix",
		year: "numeric",
		month: "2-digit",
		day: "2-digit"
	}).format(/* @__PURE__ */ new Date());
}
async function ensureTestEditor(userId) {
	const sql = await getSql();
	await sql`insert into members (farm_id, user_id, role, display_name, email)
    values (${"farm-legacy"}, ${userId}, 'editor', ${TEST_EDITOR_NAME}, ${TEST_EDITOR_EMAIL})
    on conflict (farm_id, user_id) do update set
      role = case when members.role = 'admin' then members.role else 'editor' end,
      display_name = ${TEST_EDITOR_NAME},
      email = ${TEST_EDITOR_EMAIL}`;
	const doc = testEditorField(todayInPhoenix());
	await sql`insert into fields (farm_id, id, name, is_sample, version, user_id, doc)
    values (${"farm-legacy"}, ${doc.id}, ${doc.name}, false, 1, ${userId}, ${JSON.stringify(doc)}::jsonb)
    on conflict (id) do nothing`;
	await sql`update fields set user_id = ${userId} where id = ${TEST_EDITOR_FIELD_ID} and user_id = ''`;
	if (!(await sql`select id from fields where id = ${"field-n-test-editor"} and deleted_at is null`)[0]) throw new Error("Field N was not saved");
}
var THROW_FIELDS = /* @__PURE__ */ new Set([
	"R4 Test",
	"R5 Test",
	"R6 Test"
]);
function json(body, status = 200, extra) {
	const headers = extra ?? new Headers();
	if (!headers.has("content-type")) headers.set("content-type", "application/json; charset=utf-8");
	headers.set("cache-control", "no-store");
	return new Response(JSON.stringify(body), {
		status,
		headers
	});
}
async function readBody(request) {
	if (request.method !== "POST") return null;
	const text = await request.clone().text().catch(() => "");
	if (!text.trim()) return null;
	try {
		const body = JSON.parse(text);
		return body && typeof body === "object" ? body : null;
	} catch {
		return null;
	}
}
async function throwawayName(fieldId) {
	if (!/^[A-Za-z0-9_-]{1,80}$/.test(fieldId)) return null;
	const name = (await (await getSql())`select name from fields where id = ${fieldId}`)[0]?.name ?? "";
	if (name && !THROW_FIELDS.has(name)) return null;
	return name;
}
async function testSignInResponse(request) {
	if (!allowTestSignIn({
		host: request.headers.get("host"),
		forwardedHost: request.headers.get("x-forwarded-host"),
		deployed: Boolean(env$2("GROK_PROJECT_ID"))
	})) return notFound$1();
	if (request.method !== "POST" && request.method !== "GET") return notFound$1();
	const body = await readBody(request);
	if (body?.action === "counts" && typeof body.fieldId === "string") return fieldCounts(body.fieldId);
	if (body?.action === "mark-applied-missing" && typeof body.fieldId === "string") return markAppliedMissing(body.fieldId);
	const asViewer = body?.role === "viewer";
	const context = await auth.$context;
	const email = asViewer ? "viewer@fieldview.test" : TEST_EDITOR_EMAIL;
	const name = asViewer ? "Test Viewer" : TEST_EDITOR_NAME;
	const user = (await context.internalAdapter.findUserByEmail(email))?.user ?? await context.internalAdapter.createUser({
		name,
		email,
		emailVerified: true
	});
	if (!user?.id) return notFound$1();
	if (asViewer) await (await getSql())`insert into members (farm_id, user_id, role, display_name, email)
      values (${"farm-legacy"}, ${user.id}, 'viewer', ${name}, ${email})
      on conflict (farm_id, user_id) do update set role = 'viewer', display_name = ${name}, email = ${email}`;
	else await ensureTestEditor(user.id);
	const session = await context.internalAdapter.createSession(user.id);
	if (!session?.token) return notFound$1();
	const rawValue = (await serializeSignedCookie("__Host-grok-auth.session_token", session.token, context.secret)).slice(31).split(";")[0] ?? "";
	const token = decodeURIComponent(rawValue);
	const cookie = `${SESSION_TOKEN_COOKIE}=${rawValue}; Path=/; Secure; HttpOnly; SameSite=Lax; Max-Age=604800`;
	const expire = (cookieName) => `${cookieName}=; Path=/; Secure; HttpOnly; SameSite=Lax; Max-Age=0`;
	const headers = new Headers();
	headers.set("content-type", "application/json; charset=utf-8");
	headers.set("cache-control", "no-store");
	headers.set("set-auth-token", token);
	headers.append("set-cookie", cookie);
	headers.append("set-cookie", expire("__Host-grok-auth.session_data"));
	for (let i = 0; i < 4; i += 1) headers.append("set-cookie", expire(`__Host-grok-auth.session_data.${i}`));
	return new Response(JSON.stringify({
		ok: true,
		token,
		name,
		fieldId: asViewer ? "" : TEST_EDITOR_FIELD_ID,
		role: asViewer ? "viewer" : "editor"
	}), {
		status: 200,
		headers
	});
}
async function fieldCounts(fieldId) {
	if (!/^[A-Za-z0-9_-]{1,80}$/.test(fieldId)) return notFound$1();
	const sql = await getSql();
	const field = (await sql`select id, name, version from fields where id = ${fieldId}`)[0] ?? null;
	if (field && !THROW_FIELDS.has(field.name)) return notFound$1();
	const labor = await sql`select count(*)::int as n from labor_revs where field_id = ${fieldId} and deleted_at is null`;
	const marks = await sql`select count(*)::int as n from vine_marks where field_id = ${fieldId} and deleted_at is null`;
	return json({
		ok: true,
		field,
		labor: Number(labor[0]?.n ?? 0),
		marks: Number(marks[0]?.n ?? 0)
	});
}
async function markAppliedMissing(fieldId) {
	if (await throwawayName(fieldId) === null) return notFound$1();
	const sql = await getSql();
	await sql`delete from fields where id = ${fieldId}`;
	const opId = `upload-${fieldId}`;
	await sql`insert into applied_ops (farm_id, op_id, field_id, actor_id, actor_name, op_type, base_version, touched, structural, status, summary)
    values (${"farm-legacy"}, ${opId}, ${fieldId}, 'test', 'Test', 'field.replace', 0, '[]'::jsonb, true, 'applied', 'upload')
    on conflict (op_id) do update set status = 'applied'`;
	return json({
		ok: true,
		opId
	});
}
var Route$1 = createFileRoute("/api/test-sign-in")({ server: { handlers: {
	GET: ({ request }) => testSignInResponse(request),
	POST: ({ request }) => testSignInResponse(request)
} } });
var Route = createFileRoute("/api/auth/$")({ server: { handlers: {
	GET: ({ request }) => auth.handler(request),
	POST: ({ request }) => auth.handler(request)
} } });
var rootRouteChildren = {
	IndexRoute: Route$12.update({
		id: "/",
		path: "/",
		getParentRoute: () => Route$13
	}),
	LoginRoute: Route$11.update({
		id: "/login",
		path: "/login",
		getParentRoute: () => Route$13
	}),
	MasterRoute: Route$10.update({
		id: "/master",
		path: "/master",
		getParentRoute: () => Route$13
	}),
	PrivacyRoute: Route$9.update({
		id: "/privacy",
		path: "/privacy",
		getParentRoute: () => Route$13
	}),
	ApiExportRoute: Route$8.update({
		id: "/api/export",
		path: "/api/export",
		getParentRoute: () => Route$13
	}),
	ApiHealthRoute: Route$7.update({
		id: "/api/health",
		path: "/api/health",
		getParentRoute: () => Route$13
	}),
	ApiImportRoute: Route$6.update({
		id: "/api/import",
		path: "/api/import",
		getParentRoute: () => Route$13
	}),
	ApiLabReadRoute: Route$5.update({
		id: "/api/lab-read",
		path: "/api/lab-read",
		getParentRoute: () => Route$13
	}),
	ApiProofRoute: Route$4.update({
		id: "/api/proof",
		path: "/api/proof",
		getParentRoute: () => Route$13
	}),
	ApiSyncRoute: Route$3.update({
		id: "/api/sync",
		path: "/api/sync",
		getParentRoute: () => Route$13
	}),
	ApiTerravineAnalysisRoute: Route$2.update({
		id: "/api/terravine-analysis",
		path: "/api/terravine-analysis",
		getParentRoute: () => Route$13
	}),
	ApiTestSignInRoute: Route$1.update({
		id: "/api/test-sign-in",
		path: "/api/test-sign-in",
		getParentRoute: () => Route$13
	}),
	ApiAuthSplatRoute: Route.update({
		id: "/api/auth/$",
		path: "/api/auth/$",
		getParentRoute: () => Route$13
	})
};
var routeTree = Route$13._addFileChildren(rootRouteChildren)._addFileTypes();
var router_exports = /* @__PURE__ */ __exportAll({ getRouter: () => getRouter });
function getRouter() {
	return createRouter({
		routeTree,
		defaultErrorComponent: AppErrorComponent,
		rewrite: previewPathRewrite()
	});
}
//#endregion
export { readActiveFarmId as $, stampNewer as $t, fromTransfer as A, SNAPSHOT_IDB_KEY as At, loadWxCache as B, isFastForwardDeviceConflict as Bt, detectTissue as C, unionLocalFields as Ct, farmWriteTarget as D, writeSkipIds as Dt, expandBases as E, writePhoneJournal as Et, keepPhoneField as F, conflictsToLog as Ft, nameFarm as G, rainRecordId as Gt, makeAudit as H, mergeDeviceRecords as Ht, keepPhoneOnlyFields as I, devsyncFlagKey as It, personRecent as J, recordsFromBag as Jt, newestFieldMark as K, readFlagStores as Kt, listBook as L, editedKeys as Lt, inviteMember as M, bagFromRecords as Mt, isUnreachable as N, changedWrites as Nt, fieldHistory as O, DEVICE_KEYS as Ot, journalWriteTarget as P, commitSent as Pt, provenLocalRead as Q, stableString as Qt, loadLocalDetailed as R, flagValue as Rt, decideRequest as S, touchMarkUndo as St, ensureDevice as T, wipeLocal as Tt, markUndoStates as U, outboxAfterWrite as Ut, looksLikeSoilReport as V, labFilesFromReports as Vt, myRole as W, parseDeviceStorage as Wt, printedLabName as X, snapshotId as Xt, pickPhoneBook as Y, rowsForUpload as Yt, printedReportDate as Z, snapshotKeys as Zt, cachedLabRead as _, syncBatch as _t, AppErrorComponent as a, masterAccess as an, removeAccess as at, compactMarkUndo as b, toPpm as bt, PHONE_JOURNAL_KEY as c, saveSettings as ct, adoptJournalFarm as d, setMemberRole as dt, storesToFlag as en, readPhoneAccount as et, adoptScopeG3 as f, shouldOpenNameSheet as ft, bodyForPost as g, switchLiveFarm as gt, attachPrintedRanges as h, switchLiveAccount as ht, Route$12 as i, createSsrRpc as in, rememberLabRead as it, hashLabPdf as j, WX_MODULE_KEY as jt, flag as k, DEVICE_KEY_LIST as kt, activePickKeyFor as l, saveWxCache as lt, adoptStateFarm as m, slimBookPayload as mt, showTestSignInButton as n, upsertLive as nn, readSkipIds as nt, FV_SHA as o, setFarmPaid as on, requestEditor as ot, adoptScopeG4 as p, shouldSeedEmptyBook as pt, peekDevice as q, recordChunks as qt, Route$10 as r, writeWxModule as rn, registerShellWorker as rt, PETIOLE_IN_SOIL_WARNING as s, saveLocal as st, router_exports as t, takeSnapshot as tn, readPhoneJournal as tt, adoptDevsyncLegacyPure as u, scopedFor as ut, clearFlags as v, timingFromStage as vt, emptyBook as w, wipeCaches as wt, createFarm as x, toTransfer as xt, combineLabReads as y, tissueUnit as yt, loadWasOvertaken as z, hashText as zt };
