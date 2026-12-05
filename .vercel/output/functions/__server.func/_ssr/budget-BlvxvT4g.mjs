import { _ as cleanBottleMeta, a as DEFAULT_THRESHOLDS, c as LABOR_CATEGORIES, d as NITRATE_UNITS, f as NUTRIENT_KEYS, g as WATER_SOURCE_TYPES, m as PHENO_KINDS, n as CELL_STATES, o as DEFAULT_WATER, p as PESTS, r as DEFAULT_DRIP, s as DEFAULT_WEATHER_BOOK, u as MAP_COLORS, v as cleanNutrientVector } from "./types-CwWmwDU-.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/budget-BlvxvT4g.js
var KNOWN_CROP_IDS = /* @__PURE__ */ new Set(["grape", "blueberry"]);
/** A stored id counts only when it is in the catalog. Names, colors, and health do not. */
function explicitCropId(value) {
	return typeof value === "string" && KNOWN_CROP_IDS.has(value) ? value : "";
}
function varietalCropId(varietal) {
	return explicitCropId(varietal?.cropId);
}
/** True when a stored tag is present and is not grape. Display only. Does not rewrite the tag. */
function hasOldCropTag(doc) {
	if (!doc) return false;
	for (const id of doc.cropIds ?? []) {
		const kept = explicitCropId(id);
		if (kept && kept !== "grape") return true;
	}
	for (const item of doc.varietals ?? []) {
		const kept = explicitCropId(item.cropId);
		if (kept && kept !== "grape") return true;
	}
	return false;
}
var M_PER_FT = .3048;
var HA_PER_ACRE = .40468564224;
var L_PER_GAL = 3.785411784;
function ftToLength(ft, unit) {
	return unit === "ft" ? ft : ft * M_PER_FT;
}
function lengthToFt(value, unit) {
	return unit === "ft" ? value : value / M_PER_FT;
}
function acresToArea(acres, unit) {
	return unit === "acres" ? acres : acres * HA_PER_ACRE;
}
function areaToAcres(value, unit) {
	return unit === "acres" ? value : value / HA_PER_ACRE;
}
function galToVolume(gal, unit) {
	return unit === "gal" ? gal : gal * L_PER_GAL;
}
function fToTemp(f, unit) {
	return unit === "F" ? f : (f - 32) * 5 / 9;
}
function tempToF(value, unit) {
	return unit === "F" ? value : value * 9 / 5 + 32;
}
function areaSuffix(unit) {
	return unit === "acres" ? "ac" : "ha";
}
function volumeSuffix(unit) {
	return unit === "gal" ? "gal" : "L";
}
/** "Set 1" and "nominal" read as "Valve 1 - normal flow". Other names stay as typed. */
function displayValveName(name, index = 0) {
	const raw = name.trim();
	const set = /^set\s+(\d+)$/i.exec(raw);
	if (set) return `Valve ${set[1]} - normal flow`;
	if (!raw || /^nominal$/i.test(raw)) return `Valve ${index + 1} - normal flow`;
	return raw;
}
/** Whole gallons, except values under 10 gal, which keep one decimal so a small set does not read as 0. */
function formatVolume(gal, unit) {
	const value = galToVolume(gal, unit);
	const suffix = volumeSuffix(unit);
	if (!Number.isFinite(value)) return `– ${suffix}`;
	if (unit === "gal" && value > 0 && value < 10) return `${value.toFixed(1)} ${suffix}`;
	return `${Math.round(value)} ${suffix}`;
}
function fieldZone(doc, settings) {
	const zone = doc?.timezone?.trim();
	return zone ? zone : settings.timezone;
}
function lengthSuffix(unit) {
	return unit;
}
/** Vine spacing is stored in feet, 1–30 inclusive, half-foot steps. */
function validVineFt(vineFt) {
	if (!Number.isFinite(vineFt) || vineFt < 1 || vineFt > 30) return false;
	const doubled = vineFt * 2;
	return Math.abs(doubled - Math.round(doubled)) < 1e-6;
}
function validRowFt(rowFt) {
	return Number.isFinite(rowFt) && rowFt >= 1 && rowFt <= 30;
}
function validHeadlandFt(ft) {
	return Number.isFinite(ft) && ft >= 0 && ft <= 500;
}
/** Hours typed in the box: 0.25–24, "." or "," as the decimal mark. "1." is not committed. */
function parseHoursText(raw) {
	let text = raw.trim().toLowerCase().replace(/h/g, "").trim();
	if (!text) return null;
	text = text.replace(",", ".");
	if (!/^\d{1,2}(\.\d{1,2})?$/.test(text)) return null;
	const value = Number(text);
	if (!Number.isFinite(value) || value < .25 || value > 24) return null;
	return Math.round(value * 100) / 100;
}
/** Hours above 0 through 24, kept to the hundredth. 2.4 stays 2.4. */
function parseHours(value) {
	if (typeof value !== "number" || !Number.isFinite(value) || value <= 0 || value > 24) return null;
	const hundredths = Math.round(value * 100);
	if (Math.abs(value * 100 - hundredths) > 1e-6) return null;
	return hundredths / 100;
}
function todayInZone(timeZone, now = /* @__PURE__ */ new Date()) {
	try {
		return new Intl.DateTimeFormat("en-CA", {
			timeZone,
			year: "numeric",
			month: "2-digit",
			day: "2-digit"
		}).format(now);
	} catch {
		return new Intl.DateTimeFormat("en-CA", {
			timeZone: "America/Phoenix",
			year: "numeric",
			month: "2-digit",
			day: "2-digit"
		}).format(now);
	}
}
function hourInZone(timeZone, now = /* @__PURE__ */ new Date()) {
	try {
		const parts = new Intl.DateTimeFormat("en-GB", {
			timeZone,
			hour: "2-digit",
			hourCycle: "h23"
		}).formatToParts(now);
		const hour = Number(parts.find((part) => part.type === "hour")?.value);
		if (!Number.isInteger(hour)) return 12;
		return hour === 24 ? 0 : hour;
	} catch {
		return 12;
	}
}
function timeInZone(timeZone, now = /* @__PURE__ */ new Date()) {
	try {
		const parts = new Intl.DateTimeFormat("en-GB", {
			timeZone,
			hour: "2-digit",
			minute: "2-digit",
			hourCycle: "h23"
		}).formatToParts(now);
		return `${parts.find((p) => p.type === "hour")?.value ?? "00"}:${parts.find((p) => p.type === "minute")?.value ?? "00"}`;
	} catch {
		return "12:00";
	}
}
function formatDay(iso, nowYear = (/* @__PURE__ */ new Date()).getFullYear()) {
	const dateOnly = iso.slice(0, 10);
	if (!/^\d{4}-\d{2}-\d{2}$/.test(dateOnly)) return iso;
	const [y, m, d] = dateOnly.split("-").map(Number);
	const months = [
		"Jan",
		"Feb",
		"Mar",
		"Apr",
		"May",
		"Jun",
		"Jul",
		"Aug",
		"Sep",
		"Oct",
		"Nov",
		"Dec"
	];
	if (!months[m - 1] || d < 1 || d > 31) return iso;
	const label = `${months[m - 1]} ${d}`;
	return y === nowYear ? label : `${label}, ${y}`;
}
/** Month-day stored as MM-DD, shown without a year ("Jan 1"). */
function formatMonthDay(monthDay) {
	const parts = monthDay.split("-");
	const month = parts.length >= 2 ? parts[parts.length - 2] : "";
	const day = parts.length >= 2 ? parts[parts.length - 1] : "";
	if (!month || !day) return monthDay;
	return formatDay(`${(/* @__PURE__ */ new Date()).getFullYear()}-${month}-${day}`);
}
function formatDayRange(from, to) {
	return `${formatDay(from)} to ${formatDay(to)}`;
}
/** Calendar month title: "Oct 2026". */
function formatMonth(iso) {
	const dateOnly = iso.slice(0, 10);
	if (!/^\d{4}-\d{2}-\d{2}$/.test(dateOnly)) return iso;
	const [y, m] = dateOnly.split("-").map(Number);
	const months = [
		"Jan",
		"Feb",
		"Mar",
		"Apr",
		"May",
		"Jun",
		"Jul",
		"Aug",
		"Sep",
		"Oct",
		"Nov",
		"Dec"
	];
	if (!months[m - 1]) return iso;
	return `${months[m - 1]} ${y}`;
}
/** One clock style: "5:30 AM". Accepts "05:30", ISO, or a database timestamp. */
function formatClock(value, timeZone) {
	const instant = parseInstant(value);
	if (instant) try {
		return new Intl.DateTimeFormat("en-US", {
			timeZone: timeZone || "UTC",
			hour: "numeric",
			minute: "2-digit"
		}).format(instant);
	} catch {}
	const match = /^(\d{1,2}):(\d{2})/.exec(value);
	if (!match) return value;
	let hour = Number(match[1]);
	const minute = match[2];
	const suffix = hour >= 12 ? "PM" : "AM";
	hour %= 12;
	if (hour === 0) hour = 12;
	return `${hour}:${minute} ${suffix}`;
}
function parseInstant(value) {
	const trimmed = value.trim();
	if (!/\d{4}-\d{2}-\d{2}/.test(trimmed)) return null;
	let normalized = trimmed.includes("T") ? trimmed : trimmed.replace(" ", "T");
	normalized = normalized.replace(/([+-]\d{2})(\d{2})$/, "$1:$2").replace(/([+-]\d{2})$/, "$1:00");
	const date = new Date(normalized);
	if (!Number.isNaN(date.getTime())) return date;
	const raw = new Date(trimmed);
	return Number.isNaN(raw.getTime()) ? null : raw;
}
function formatWhen(iso, timeZone) {
	const date = parseInstant(iso) ?? new Date(iso);
	if (Number.isNaN(date.getTime())) return iso;
	try {
		const day = new Intl.DateTimeFormat("en-CA", {
			timeZone,
			year: "numeric",
			month: "2-digit",
			day: "2-digit"
		}).format(date);
		const clock = new Intl.DateTimeFormat("en-US", {
			timeZone,
			hour: "numeric",
			minute: "2-digit"
		}).format(date);
		return `${formatDay(day)}, ${clock}`;
	} catch {
		return formatDay(iso.slice(0, 10));
	}
}
function isDateOnly(value) {
	if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
	const [y, m, d] = value.split("-").map(Number);
	const utc = new Date(Date.UTC(y, m - 1, d));
	return utc.getUTCFullYear() === y && utc.getUTCMonth() === m - 1 && utc.getUTCDate() === d;
}
function isMonthDay(value) {
	return isDateOnly(`2024-${value}`);
}
function isTimeHM(value) {
	return /^([01]\d|2[0-3]):[0-5]\d$/.test(value);
}
/** Typed name wins. A blank save stays the generic report name. */
function flagWalkTitle(note) {
	return (note ?? "").trim() || "Flag walk";
}
function isFlagWalkLog(log) {
	return log.pestOther === "flag_walk" || log.pest === "flag_walk" || log.note === "Sway test check" && Array.isArray(log.cells) && log.cells.length > 0;
}
var NUTRIENT_TAG_KEYS = [
	"N",
	"P",
	"K",
	"Mg",
	"B",
	"Zn",
	"Fe",
	"?"
];
/** Keep only the eight allowed keys, unique, in canonical order. Return undefined when empty so the field can be omitted. */
function normalizeNutrientTags(raw) {
	if (!raw || raw.length === 0) return void 0;
	const set = new Set(raw);
	const kept = NUTRIENT_TAG_KEYS.filter((k) => set.has(k));
	return kept.length > 0 ? kept : void 0;
}
/** Newest saved flag walk first. Date stays the stored day. */
function savedFlagReports(scouts) {
	return scouts.map((log, index) => ({
		log,
		index
	})).filter((row) => isFlagWalkLog(row.log) && row.log.archived !== true).sort((a, b) => a.log.date < b.log.date ? 1 : a.log.date > b.log.date ? -1 : b.index - a.index).map(({ log }) => {
		const tags = normalizeNutrientTags(log.nutrientTags);
		return {
			id: log.id,
			name: flagWalkTitle(log.note),
			count: Array.isArray(log.cells) ? log.cells.length : 0,
			date: log.date.slice(0, 10),
			...tags ? { tags } : {}
		};
	});
}
/** "Pierces · 2 flagged · Nov 12 · 2027". Stored season wins over the calendar year. */
function flagReportLine(log, lat) {
	const name = flagWalkTitle(log.note);
	const n = Array.isArray(log.cells) ? log.cells.length : 0;
	const stored = log.season;
	const season = typeof stored === "number" && Number.isInteger(stored) && stored >= 1900 && stored <= 2200 ? stored : seasonOf(log.date, lat);
	return `${name} · ${n} flagged · ${formatDay(log.date)} · ${season}`;
}
/** The flag-walk delete used by Data › Field and View › Report. One op, not a second store. */
function deleteFlagWalkOp(fieldId, version, logId, opId) {
	return {
		id: opId,
		fieldId,
		type: "scout.delete",
		baseVersion: version,
		logId
	};
}
function archiveFlagWalkOp(fieldId, version, log, opId) {
	return {
		id: opId,
		fieldId,
		type: "scout.upsert",
		baseVersion: version,
		log: {
			...log,
			archived: true
		}
	};
}
function restoreFlagWalkOp(fieldId, version, log, opId) {
	const next = {
		...log,
		cells: log.cells.map((cell) => ({
			r: cell.r,
			v: cell.v
		})),
		photos: [...log.photos]
	};
	delete next.archived;
	return {
		id: opId,
		fieldId,
		type: "scout.upsert",
		baseVersion: version,
		log: next
	};
}
var SQ_FT_PER_ACRE = 43560;
var PLANTED = /* @__PURE__ */ new Set([
	"live",
	"dead",
	"baby",
	"stunted"
]);
function isPlanted(state) {
	return PLANTED.has(state);
}
function cellIndex(vinesPerRow, row, vine) {
	return (row - 1) * vinesPerRow + (vine - 1);
}
function cellKey(row, vine) {
	return `${row}:${vine}`;
}
function parseCellKey(key) {
	const [rs, vs] = key.split(":");
	const r = Number(rs);
	const v = Number(vs);
	if (!Number.isInteger(r) || !Number.isInteger(v)) return null;
	return {
		r,
		v
	};
}
function inField(edge, vine) {
	if (edge.end < edge.start) return false;
	return vine >= edge.start && vine <= edge.end;
}
/** Live + dead + young + stunted. Empty and black are not vines. */
function vineCount(tally) {
	return tally.live + tally.dead + tally.baby + tally.stunted;
}
function countCells(doc, pick) {
	const c = {
		vines: 0,
		spaces: 0,
		live: 0,
		dead: 0,
		young: 0,
		stunted: 0,
		empty: 0,
		black: 0,
		outside: 0
	};
	let has = (_i) => true;
	if (typeof pick === "function") has = pick;
	else if (pick) {
		const set = /* @__PURE__ */ new Set();
		for (const key of pick) {
			const p = parseCellKey(key);
			if (p && p.r >= 1 && p.r <= doc.rows && p.v >= 1 && p.v <= doc.vinesPerRow) set.add(cellIndex(doc.vinesPerRow, p.r, p.v));
		}
		has = (i) => set.has(i);
	}
	const ok = doc.edges.filter((e) => e && e.end >= e.start);
	const lo = ok.length ? Math.min(...ok.map((e) => e.start)) : 1;
	const hi = ok.length ? Math.max(...ok.map((e) => e.end)) : doc.vinesPerRow;
	for (let r = 1; r <= doc.rows; r += 1) {
		const edge = doc.edges[r - 1];
		for (let v = 1; v <= doc.vinesPerRow; v += 1) {
			const i = cellIndex(doc.vinesPerRow, r, v);
			if (!has(i)) continue;
			if (!edge || !inField(edge, v)) {
				if (v >= lo && v <= hi) c.outside += 1;
				continue;
			}
			const s = doc.states[i] ?? "vacant";
			if (s === "live") c.live += 1;
			else if (s === "dead") c.dead += 1;
			else if (s === "baby") c.young += 1;
			else if (s === "stunted") c.stunted += 1;
			else if (s === "black") c.black += 1;
			else c.empty += 1;
		}
	}
	c.vines = c.live + c.dead + c.young + c.stunted;
	c.spaces = c.vines + c.empty;
	return c;
}
/** One in-field rule: inside the row's edges and not black (live, dead, young or empty). countCells, flow and chips use it. */
function isFieldSpace(doc, r, v) {
	const edge = doc.edges[r - 1];
	return !!edge && inField(edge, v) && (doc.states[cellIndex(doc.vinesPerRow, r, v)] ?? "vacant") !== "black";
}
/** "62.0" style share; "0.0" when the base is 0. Live/Dead/Young use vines, Empty uses spaces. */
function percentOf(n, base) {
	return base > 0 ? formatFixed(n / base * 100, 1) : "0.0";
}
/** Largest-remainder status shares out of Spaces (integer tenths). Base must equal countCells(...).spaces. */
function statusShares(c) {
	const live = c.live | 0;
	const stunted = c.stunted | 0;
	const dead = c.dead | 0;
	const young = c.young | 0;
	const empty = c.empty | 0;
	const spaces = live + stunted + dead + young + empty;
	if (spaces === 0) {
		const zero = {
			tenths: 0,
			text: "0.0"
		};
		return {
			live: zero,
			stunted: zero,
			dead: zero,
			young: zero,
			empty: zero,
			planted: {
				tenths: 0,
				text: "0.0"
			},
			spaces: 0
		};
	}
	const counts = [
		live,
		stunted,
		dead,
		young,
		empty
	];
	const raw = counts.map((n) => n * 1e3 / spaces);
	const floors = raw.map(Math.floor);
	let leftover = 1e3 - floors.reduce((a, b) => a + b, 0);
	const order = counts.map((count, i) => ({
		i,
		frac: raw[i] - floors[i],
		count
	})).sort((a, b) => b.frac - a.frac || b.count - a.count || a.i - b.i);
	const tenths = [...floors];
	for (let k = 0; k < leftover; k++) tenths[order[k].i] += 1;
	const toText = (t) => (t / 10).toFixed(1);
	const rows = {
		live: {
			tenths: tenths[0],
			text: toText(tenths[0])
		},
		stunted: {
			tenths: tenths[1],
			text: toText(tenths[1])
		},
		dead: {
			tenths: tenths[2],
			text: toText(tenths[2])
		},
		young: {
			tenths: tenths[3],
			text: toText(tenths[3])
		},
		empty: {
			tenths: tenths[4],
			text: toText(tenths[4])
		}
	};
	const plantedTenths = tenths[0] + tenths[1] + tenths[3];
	return {
		...rows,
		planted: {
			tenths: plantedTenths,
			text: toText(plantedTenths)
		},
		spaces
	};
}
var toTally = (c) => ({
	live: c.live,
	dead: c.dead,
	baby: c.young,
	stunted: c.stunted,
	vacant: c.empty,
	black: c.black,
	planted: c.spaces,
	spots: c.spaces,
	outside: c.outside
});
function tallyField(doc) {
	return toTally(countCells(doc));
}
function tallyKeys(doc, keys) {
	return toTally(countCells(doc, keys));
}
/** total = distinct selected keys (the Mark button count, unchanged). */
function selectionCensus(doc, keys) {
	const list = new Set([...keys].filter((k) => parseCellKey(k)));
	const t = tallyKeys(doc, list);
	return {
		...t,
		notCounted: list.size - t.planted,
		total: list.size
	};
}
function cellAcres(vineFt, rowFt) {
	return vineFt * rowFt / SQ_FT_PER_ACRE;
}
/** In-field spots only. Black cells and cells outside the posts do not count. Not rounded. */
function fieldAcres(doc) {
	let spots = 0;
	for (let r = 1; r <= doc.rows; r += 1) {
		const edge = doc.edges[r - 1];
		for (let v = 1; v <= doc.vinesPerRow; v += 1) {
			if (!edge || !inField(edge, v)) continue;
			if ((doc.states[cellIndex(doc.vinesPerRow, r, v)] ?? "vacant") !== "black") spots += 1;
		}
	}
	return spots * cellAcres(doc.vineFt, doc.rowFt);
}
/** Override if one is typed. Otherwise the field grid plus the headland lane, labeled est. elsewhere. */
function displayAcres(doc) {
	if (doc.acresOverride != null && Number.isFinite(doc.acresOverride)) return {
		acres: doc.acresOverride,
		override: true
	};
	return {
		acres: fieldAcres(doc) + laneBandAcres(doc),
		override: false
	};
}
function headlandAcres(doc) {
	const h = doc.headlandFt;
	return (doc.rows * doc.rowFt + 2 * h) * (doc.vinesPerRow * doc.vineFt + 2 * h) / SQ_FT_PER_ACRE;
}
/** Perimeter lane only: the headland rectangle minus the bare grid (rows × row spacing by vines × vine spacing). */
function laneBandAcres(doc) {
	const bare = doc.rows * doc.rowFt * doc.vinesPerRow * doc.vineFt / SQ_FT_PER_ACRE;
	return Math.max(0, headlandAcres(doc) - bare);
}
/** Area of live, dead, young, and stunted vines. Empty spots stay out of this acreage. */
function plantedAcres(doc) {
	return vineCount(tallyField(doc)) * cellAcres(doc.vineFt, doc.rowFt);
}
/**
* Acres Plan, Apply, and every other place use. One value everywhere:
* the estimate (field grid plus the perimeter tractor lane) by default,
* or the typed acreage when "Enter my own acreage" is checked.
* Labeled est. elsewhere when not overridden.
*/
function planAcres(doc) {
	return displayAcres(doc).acres;
}
/** Null when planted is 0 — display a dash, do not divide. */
function percentLive(live, planted) {
	if (planted === 0) return null;
	return live / planted;
}
function selectionAcres(doc, keys) {
	let inside = 0;
	for (const key of keys) {
		const cell = parseCellKey(key);
		if (!cell) continue;
		if (cell.r < 1 || cell.r > doc.rows || cell.v < 1 || cell.v > doc.vinesPerRow) continue;
		const edge = doc.edges[cell.r - 1];
		if (!edge || !inField(edge, cell.v)) continue;
		if ((doc.states[cellIndex(doc.vinesPerRow, cell.r, cell.v)] ?? "vacant") === "black") continue;
		inside += 1;
	}
	return inside * cellAcres(doc.vineFt, doc.rowFt);
}
/** Display only. Full precision stays on the number you pass in. */
function formatFixed(n, decimals) {
	if (!Number.isFinite(n)) return "–";
	const factor = 10 ** decimals;
	return (Math.round((n + Number.EPSILON) * factor) / factor).toFixed(decimals);
}
function formatPercent(ratio) {
	if (ratio == null) return "–";
	return `${formatFixed(ratio * 100, 1)}%`;
}
function keysInRect(r0, r1, v0, v1) {
	const rowA = Math.min(r0, r1);
	const rowB = Math.max(r0, r1);
	const vineA = Math.min(v0, v1);
	const vineB = Math.max(v0, v1);
	const keys = [];
	for (let r = rowA; r <= rowB; r += 1) for (let v = vineA; v <= vineB; v += 1) keys.push(cellKey(r, v));
	return keys;
}
function boundingRect(keys) {
	let r0 = Infinity;
	let r1 = -Infinity;
	let v0 = Infinity;
	let v1 = -Infinity;
	let n = 0;
	for (const key of keys) {
		const cell = parseCellKey(key);
		if (!cell) continue;
		n += 1;
		if (cell.r < r0) r0 = cell.r;
		if (cell.r > r1) r1 = cell.r;
		if (cell.v < v0) v0 = cell.v;
		if (cell.v > v1) v1 = cell.v;
	}
	if (n === 0) return null;
	return {
		r0,
		r1,
		v0,
		v1
	};
}
/** True when the keys are exactly one filled rectangle. */
function isRectSelection(keys) {
	const list = Array.isArray(keys) ? keys : [...keys];
	const box = boundingRect(list);
	if (!box) return false;
	const cols = box.v1 - box.v0 + 1;
	const area = (box.r1 - box.r0 + 1) * cols;
	if (list.length !== area || area <= 0) return false;
	const seen = new Uint8Array(area);
	for (let n = 0; n < list.length; n += 1) {
		const cell = parseCellKey(list[n] ?? "");
		if (!cell) return false;
		const i = (cell.r - box.r0) * cols + (cell.v - box.v0);
		if (i < 0 || i >= area || seen[i]) return false;
		seen[i] = 1;
	}
	return true;
}
/** Preview acres for a new field. Grid area plus the perimeter tractor lane. */
function fieldAcresPreview(rows, vinesPerRow, rowSpacingFt, vineSpacingFt, headlandFt) {
	return rows * rowSpacingFt * vinesPerRow * vineSpacingFt / SQ_FT_PER_ACRE + laneBandAcres({
		rows,
		vinesPerRow,
		vineFt: vineSpacingFt,
		rowFt: rowSpacingFt,
		headlandFt
	});
}
var BABY_STAGES = [
	"Dormant",
	"Budbreak",
	"Grow",
	"Post"
];
/** OSU EC1639 p8, low end of each range. Oz of N per vine. */
var BABY_N_OZ = {
	baby1: .5,
	baby2: 1
};
/** OSU EC1639 p8, top of each range. */
var BABY_N_TOP = {
	baby1: 1,
	baby2: 1.5
};
var AGE = [
	"baby1",
	"baby2",
	"mature"
];
function isBaby(cls) {
	return cls === "baby1" || cls === "baby2";
}
function isBabyStage(value) {
	return BABY_STAGES.includes(value);
}
/** How a saved choice reads in a later season. Seasons before `from` are not this stamp. */
function classAt(stamp, season) {
	if (season < stamp.from) return null;
	if (stamp.cls === "mature") return "mature";
	if (stamp.cls === "baby2") return season === stamp.from ? "baby2" : "mature";
	if (season === stamp.from) return "baby1";
	if (season === stamp.from + 1) return "baby2";
	return "mature";
}
/** Missing ageClass is mature. yearPlanted does not choose the class, and nothing is written back. */
function effectiveAge(varietal, season) {
	const stamp = varietal.ageClass;
	if (!stamp) return "mature";
	if (season < stamp.from) {
		const prior = [...varietal.ageClassHistory ?? []].reverse().find((item) => item.from <= season);
		if (prior) return classAt(prior, season) ?? "mature";
		return "mature";
	}
	return classAt(stamp, season) ?? "mature";
}
/** Editor default only. The same classAt rule steps a planted year: this season is Year 1, last season is Year 2, earlier is Producing. */
function ageFromPlantedYear(year, season) {
	if (year == null || !Number.isInteger(year) || year > season) return classAt({
		cls: "mature",
		from: season
	}, season) ?? "mature";
	return classAt({
		cls: "baby1",
		from: year
	}, season) ?? "mature";
}
/** Year planted is 1900 through the season being viewed, or blank. */
function yearPlantedInRange(year, season) {
	return Number.isInteger(year) && year >= 1900 && year <= season;
}
/** Saving a class keeps the previous stamp so earlier seasons stay put. */
function withAge(varietal, cls, season) {
	const prev = varietal.ageClass;
	const history = [...varietal.ageClassHistory ?? []];
	if (prev && prev.from !== season && !history.some((item) => item.from === prev.from && item.cls === prev.cls)) history.push(prev);
	const next = {
		...varietal,
		ageClass: {
			cls,
			from: season
		}
	};
	if (history.length) next.ageClassHistory = history;
	else delete next.ageClassHistory;
	return next;
}
function babyOz(varietal, season, cls) {
	const stored = varietal.babyPlan?.[String(season)]?.ozPerVine;
	if (typeof stored === "number" && Number.isFinite(stored) && stored >= 0) return stored;
	return BABY_N_OZ[cls];
}
function withOz(varietal, season, ozPerVine) {
	return {
		...varietal,
		babyPlan: {
			...varietal.babyPlan ?? {},
			[String(season)]: { ozPerVine }
		}
	};
}
/** Elemental pounds. Oz per vine times the block's vines. */
function babyLb(oz, vines) {
	return oz * vines / 16;
}
/** Product pounds. 15.5% N is the label, not a rate. */
function productLb(oz, vines, percent) {
	if (!(percent > 0) || !(vines > 0)) return null;
	return babyLb(oz, vines) / (percent / 100);
}
function oneDecimal(n) {
	const rounded = Math.round((n + Number.EPSILON) * 10) / 10;
	return Number.isInteger(rounded) ? String(rounded) : rounded.toFixed(1);
}
/** Oz per vine on Apply. Under 1 oz shows two decimals and a real amount never prints as 0. */
function ozVineText(n) {
	if (!Number.isFinite(n) || Math.abs(n) < 5e-7) return "0";
	const abs = Math.abs(n);
	if (abs >= 1) return oneDecimal(abs);
	const hundredths = Math.round((abs + Number.EPSILON) * 100) / 100;
	if (hundredths > 0) return hundredths.toFixed(2);
	const fine = abs.toPrecision(2).replace(/(\.\d*?)0+$/, "$1").replace(/\.$/, "");
	return fine === "0" ? abs.toExponential(1) : fine;
}
/** Elemental ounces of N per vine from product pounds and a label percent. */
function ozNPerVine(lbProduct, percent, vines) {
	if (!(vines > 0) || !(percent > 0) || !Number.isFinite(lbProduct) || lbProduct <= 0) return 0;
	return lbProduct * (percent / 100) * 16 / vines;
}
/** Compact Plan line once a Grow check is saved. Null while any mark is still open. */
function growAnswerLine(check, oz) {
	if (!check || growthOpen(check)) return null;
	if (check.choice === "keep") return `Grow check · answered · kept ${oneDecimal(oz)} oz`;
	if (check.choice === "raise") return `Grow check · answered · raised to ${oneDecimal(oz)} oz`;
	return "Grow check · answered";
}
var MATURE_ORDER = [
	"Dormant",
	"Budbreak",
	"Shoot",
	"Bloom",
	"Set",
	"Lag",
	"Veraison",
	"Harvest",
	"Post"
];
/** Data's stage list. A baby block is the 4-stage rail. Mature, including the season after Year 2, is the 9. */
function stageRail(varietal, season) {
	return isBaby(effectiveAge(varietal, season)) ? BABY_STAGES : MATURE_ORDER;
}
function stageOrder(stage) {
	if (stage === "Grow") return MATURE_ORDER.indexOf("Shoot");
	const index = MATURE_ORDER.indexOf(stage);
	return index < 0 ? 99 : index;
}
function mapFieldToBaby(stage) {
	if (stage === "Budbreak") return "Budbreak";
	if (stage === "Post") return "Post";
	if (stage === "Dormant" || !stage) return "Dormant";
	if (stage === "Grow" || stage === "Shoot") return "Grow";
	return "Grow";
}
function babyToField(stage) {
	if (stage === "Grow") return "Shoot";
	return stage;
}
function blockStageOf(varietal, season, fieldStage) {
	const saved = varietal.blockStage;
	if (saved && saved.season === season && isBabyStage(saved.stage)) return saved.stage;
	return mapFieldToBaby(fieldStage);
}
function babyMemo(kind, stage) {
	if (kind === "pk") return "Skip · set before planting";
	if (kind === "other") return "Skip · Ca · Mg · S · Zn · B · Mn · Cu · Fe";
	if (stage === "Budbreak" || stage === "Grow" || stage === "Shoot") return "Baby · Good time";
	return "";
}
function growthOpen(check) {
	if (!check) return true;
	return check.green == null || check.internodes == null || check.wire == null;
}
function growthNo(check) {
	if (!check) return false;
	return check.green === "n" || check.internodes === "n" || check.wire === "n";
}
function readAgeStamp(raw) {
	if (!raw || typeof raw !== "object") return void 0;
	const cls = raw.cls;
	const from = raw.from;
	if (typeof cls !== "string" || !AGE.includes(cls)) return void 0;
	if (typeof from !== "number" || !Number.isInteger(from) || from < 1900 || from > 2200) return void 0;
	return {
		cls,
		from
	};
}
function readAgeHistory(raw) {
	if (!Array.isArray(raw)) return void 0;
	const out = raw.map(readAgeStamp).filter((item) => !!item);
	return out.length ? out : void 0;
}
function readBabyPlan(raw) {
	if (!raw || typeof raw !== "object") return void 0;
	const out = {};
	for (const [key, value] of Object.entries(raw)) {
		if (!/^\d{4}$/.test(key) || !value || typeof value !== "object") continue;
		const oz = value.ozPerVine;
		if (oz == null) out[key] = { ozPerVine: null };
		else if (typeof oz === "number" && Number.isFinite(oz) && oz >= 0 && oz <= 20) out[key] = { ozPerVine: oz };
	}
	return Object.keys(out).length ? out : void 0;
}
function readGrowthMap(raw) {
	if (!raw || typeof raw !== "object") return void 0;
	const out = {};
	const mark = (value) => value === "y" || value === "n" || value === null ? value : void 0;
	for (const [key, value] of Object.entries(raw)) {
		if (!/^\d{4}$/.test(key) || !value || typeof value !== "object") continue;
		const row = value;
		const green = mark(row.green);
		const internodes = mark(row.internodes);
		const wire = mark(row.wire);
		if (green === void 0 || internodes === void 0 || wire === void 0) continue;
		const choice = row.choice === "keep" || row.choice === "raise" ? row.choice : void 0;
		out[key] = {
			clustersDropped: row.clustersDropped === true,
			green,
			internodes,
			wire,
			...choice ? { choice } : {}
		};
	}
	return Object.keys(out).length ? out : void 0;
}
function readBlockStage(raw) {
	if (!raw || typeof raw !== "object") return void 0;
	const season = raw.season;
	const stage = raw.stage;
	const setAt = raw.setAt;
	if (typeof season !== "number" || !Number.isInteger(season) || season < 1900 || season > 2200) return void 0;
	if (typeof stage !== "string" || !isBabyStage(stage)) return void 0;
	if (typeof setAt !== "string" || !setAt) return void 0;
	return {
		season,
		stage,
		setAt: setAt.slice(0, 40)
	};
}
function readCellYears(raw) {
	if (!raw || typeof raw !== "object") return void 0;
	const out = {};
	for (const [key, value] of Object.entries(raw)) {
		if (!/^\d+$/.test(key)) continue;
		if (typeof value !== "number" || !Number.isInteger(value) || value < 1900 || value > 2200) continue;
		out[key] = value;
	}
	return Object.keys(out).length ? out : void 0;
}
function readTurnedLive(raw) {
	if (!raw || typeof raw !== "object") return void 0;
	const season = raw.season;
	const n = raw.n;
	if (typeof season !== "number" || !Number.isInteger(season)) return void 0;
	if (typeof n !== "number" || !Number.isInteger(n) || n < 1) return void 0;
	return {
		season,
		n
	};
}
function readPlantedSeason(raw) {
	return readCellYears(raw);
}
var DATE_ONLY = /^\d{4}-\d{2}-\d{2}$/;
function readPlantedDate(raw) {
	if (!raw || typeof raw !== "object") return void 0;
	const out = {};
	for (const [key, value] of Object.entries(raw)) {
		if (!/^\d+$/.test(key)) continue;
		if (typeof value !== "string" || !DATE_ONLY.test(value)) continue;
		out[key] = value;
	}
	return Object.keys(out).length ? out : void 0;
}
/** The block's plan stage in a season. Baby blocks keep Grow; mature blocks keep the field stage. */
function blockPlanStage(varietal, season, fieldStageName) {
	if (isBaby(effectiveAge(varietal, season))) return blockStageOf(varietal, season, fieldStageName);
	return fieldStageName || "Dormant";
}
/** Same stage, with Grow read as Shoot, for timing tags that use the nine-stage rail. */
function blockTimingStage(varietal, season, fieldStageName) {
	const name = blockPlanStage(varietal, season, fieldStageName);
	return name === "Grow" ? "Shoot" : name;
}
function replantIndexes(doc, varietalId, plantedSeason) {
	const out = [];
	const planted = doc.plantedSeason ?? {};
	for (let index = 0; index < doc.states.length; index += 1) {
		if (doc.varietalIds[index] !== varietalId) continue;
		if (doc.states[index] !== "baby") continue;
		if (planted[String(index)] !== plantedSeason) continue;
		out.push(index);
	}
	return out;
}
function indexCell(vinesPerRow, index) {
	return {
		r: Math.floor(index / vinesPerRow) + 1,
		v: index % vinesPerRow + 1
	};
}
function ageLabel(cls) {
	if (cls === "baby1") return "Year 1";
	if (cls === "baby2") return "Year 2";
	return "Producing";
}
function babyYear(cls) {
	return cls === "baby1" ? 1 : 2;
}
function withGrowth(varietal, season, check) {
	return {
		...varietal,
		growthCheck: {
			...varietal.growthCheck ?? {},
			[String(season)]: check
		}
	};
}
function growthOf(varietal, season) {
	return varietal.growthCheck?.[String(season)];
}
function ozFromLb(lb, vines) {
	if (!(vines > 0) || !Number.isFinite(lb)) return 0;
	return lb * 16 / vines;
}
/** Hand paint. Young stores the planted day and the season of that day. A hand Live, Dead, Empty, or Black drops both. Stunted leaves both. An automatic Live keeps them. */
function stampPlanted(doc, cells, season) {
	const map = { ...doc.plantedSeason ?? {} };
	const dates = { ...doc.plantedDate ?? {} };
	for (const cell of cells) {
		if (!Number.isInteger(cell.r) || !Number.isInteger(cell.v)) continue;
		const index = cellIndex(doc.vinesPerRow, cell.r, cell.v);
		if (index < 0 || index >= doc.states.length) continue;
		const key = String(index);
		const dated = typeof cell.plantedOn === "string" && DATE_ONLY.test(cell.plantedOn) ? cell.plantedOn : "";
		if (dated) {
			dates[key] = dated;
			map[key] = seasonOf(dated, doc.lat);
			continue;
		}
		if (cell.state === "baby") {
			if (!dates[key] && season != null && Number.isInteger(season)) map[key] = season;
			continue;
		}
		if (cell.keepPlanted) continue;
		if (cell.state === "stunted") continue;
		if (cell.state === "live" || cell.state === "dead" || cell.state === "vacant" || cell.state === "black") {
			delete map[key];
			delete dates[key];
		}
	}
	if (Object.keys(map).length) doc.plantedSeason = map;
	else delete doc.plantedSeason;
	if (Object.keys(dates).length) doc.plantedDate = dates;
	else delete doc.plantedDate;
}
function readAgeAsked(raw) {
	if (!raw || typeof raw !== "object") return void 0;
	const out = {};
	for (const [key, value] of Object.entries(raw)) {
		if (!key || key.length > 80) continue;
		if (value === true) out[key] = true;
	}
	return Object.keys(out).length ? out : void 0;
}
function nextBaby(stage) {
	const index = BABY_STAGES.indexOf(stage);
	if (index < 0 || index >= BABY_STAGES.length - 1) return null;
	return BABY_STAGES[index + 1];
}
function prevBaby(stage) {
	const index = BABY_STAGES.indexOf(stage);
	if (index <= 0) return null;
	return BABY_STAGES[index - 1];
}
/** Replants painted Young in the previous season, on a block that is mature this season. */
function replantsTurning(doc, season) {
	const out = [];
	for (const varietal of doc.varietals) {
		if (varietal.deletedAt) continue;
		if (effectiveAge(varietal, season) !== "mature") continue;
		const indexes = replantIndexes(doc, varietal.id, season - 1);
		if (indexes.length) out.push({
			varietalId: varietal.id,
			indexes
		});
	}
	return out;
}
function withTurned(varietal, season, n) {
	return {
		...varietal,
		turnedLive: {
			season,
			n
		}
	};
}
/** Cells that stay on the young water rate: painted Young, and still Young. */
function plantedYoungCells(doc, season) {
	const out = [];
	const planted = doc.plantedSeason ?? {};
	const seen = /* @__PURE__ */ new Set();
	for (let index = 0; index < doc.states.length; index += 1) {
		if (doc.states[index] !== "baby") continue;
		const varietalId = doc.varietalIds[index] ?? "";
		const varietal = doc.varietals.find((item) => item.id === varietalId && !item.deletedAt);
		if (varietal && isBaby(effectiveAge(varietal, season))) continue;
		if (planted[String(index)] == null) continue;
		const cell = indexCell(doc.vinesPerRow, index);
		const mark = `${cell.r}:${cell.v}`;
		if (seen.has(mark)) continue;
		seen.add(mark);
		out.push(cell);
	}
	return out;
}
/** Whole-field Now: the earliest block, with Grow read as Shoot. */
function earliestNow(doc, season, fieldStageName) {
	let best = null;
	let bestOrder = 99;
	const varietals = doc.varietals.filter((item) => !item.deletedAt);
	const seen = new Set(doc.varietalIds.filter(Boolean));
	for (const varietal of varietals) {
		if (!seen.has(varietal.id)) continue;
		const name = isBaby(effectiveAge(varietal, season)) ? babyToField(blockStageOf(varietal, season, fieldStageName)) : fieldStageName || "Dormant";
		const order = stageOrder(name);
		if (order < bestOrder) {
			bestOrder = order;
			best = name;
		}
	}
	return best || fieldStageName || "Dormant";
}
/** gal/hr × this / ft² = in/hr. Spec constant, not derived from the ET factor. */
var IN_PER_GAL_FT2 = 1.6046;
/** in × ft² × this = gallons. Used for ET demand only. */
var GAL_PER_IN_FT2 = .6234;
var MM_PER_IN = 25.4;
var CANOPY_KC_PER_PCT = .017;
var KC_BANDS = {
	dormant: {
		label: "Dormant",
		low: .1,
		high: .2
	},
	bud: {
		label: "Bud break",
		low: .2,
		high: .3
	},
	shoot: {
		label: "Shoot growth",
		low: .3,
		high: .5
	},
	bloom: {
		label: "Bloom / set",
		low: .5,
		high: .7
	},
	veraison: {
		label: "Veraison",
		low: .7,
		high: .8
	},
	ripening: {
		label: "Ripening",
		low: .6,
		high: .7
	},
	post: {
		label: "Post-harvest",
		low: .3,
		high: .4
	}
};
/** Stored rate on this date. Null when a noRate valve has no row. Older valves with no row still get the stored default. */
function rateOn(valve, date) {
	const rows = (valve.settings ?? []).filter((row) => row && isDateOnly(row.from));
	const eligible = rows.filter((row) => row.from <= date).sort((a, b) => a.from < b.from ? 1 : -1);
	if (eligible[0]) return eligible[0];
	const earliest = [...rows].sort((a, b) => a.from < b.from ? -1 : 1);
	if (earliest[0]) return earliest[0];
	if (valve.noRate) return null;
	return DEFAULT_DRIP;
}
function settingsOn(valve, date) {
	return rateOn(valve, date) ?? DEFAULT_DRIP;
}
function census(doc, match) {
	const c = countCells(doc, match);
	return {
		live: c.live,
		dead: c.dead,
		baby: c.young,
		stunted: c.stunted,
		planted: c.vines
	};
}
/** Planted vines on a valve. A cell holds one valve id, so two valves never share a vine.
*  A valve with cells painted counts only those. When no valve is painted, the first
*  live valve counts the unassigned vines once. Later empty valves count 0, not the whole field.
*/
function vinesOnValve(doc, valveId) {
	if (!valveId) return {
		live: 0,
		dead: 0,
		baby: 0,
		stunted: 0,
		planted: 0
	};
	if (doc.valveIds.some((id) => id === valveId)) return census(doc, (index) => doc.valveIds[index] === valveId);
	const implicit = doc.valves.find((valve) => !valve.deletedAt && !doc.valveIds.some((id) => id === valve.id));
	if (!implicit || implicit.id !== valveId) return {
		live: 0,
		dead: 0,
		baby: 0,
		stunted: 0,
		planted: 0
	};
	return census(doc, (index) => !(doc.valveIds[index] ?? ""));
}
function vinesOnVarietal(doc, varietalId) {
	if (!varietalId) return {
		live: 0,
		dead: 0,
		baby: 0,
		stunted: 0,
		planted: 0
	};
	const direct = census(doc, (index) => doc.varietalIds[index] === varietalId);
	if (direct.planted > 0) return direct;
	if (doc.varietalIds.some((id) => id === varietalId)) return direct;
	return census(doc, () => true);
}
function vinesOnValveAndVarietal(doc, valveId, varietalId) {
	if (!valveId || !varietalId) return 0;
	return census(doc, (index) => doc.valveIds[index] === valveId && doc.varietalIds[index] === varietalId).planted;
}
/** Nominal gal/hr. Dead vines count because the drippers still flow. Capped emitters do not. */
function nominalGph(doc, valve, date) {
	return valveGalHr(doc, valve.id, date);
}
/** Gal/hr from each vine's own rate, after capped drippers. A missing rate is not a line of flow. */
function valveFlow(doc, valve, date) {
	const census = vinesOnValve(doc, valve.id);
	const lines = [];
	let galHr = 0;
	for (const varietal of doc.varietals) {
		if (varietal.deletedAt) continue;
		let vines = 0;
		let part = 0;
		let emitters = 0;
		let gph = 0;
		let missing = false;
		for (let i = 0; i < doc.valveIds.length; i += 1) {
			if (doc.valveIds[i] !== valve.id || doc.varietalIds[i] !== varietal.id) continue;
			if (!isPlanted(doc.states[i] ?? "vacant")) continue;
			vines += 1;
			const drip = cellDrip(doc, i, date);
			emitters = drip.emitters;
			gph = drip.gph;
			if (drip.missing) missing = true;
			else part += drip.galHr;
		}
		if (vines <= 0) continue;
		lines.push({
			varietalId: varietal.id,
			name: varietal.name,
			vines,
			emitters,
			gph,
			galHr: part,
			...missing ? { missing: true } : {}
		});
		galHr += part;
	}
	for (let i = 0; i < doc.valveIds.length; i += 1) {
		if (doc.valveIds[i] !== valve.id || doc.varietalIds[i]) continue;
		if (!isPlanted(doc.states[i] ?? "vacant")) continue;
		const drip = cellDrip(doc, i, date);
		if (!drip.missing) galHr += drip.galHr;
	}
	return {
		...census,
		galHr,
		lines
	};
}
/** Next planned run. The app does not open the valve. */
function nextRun(schedules, valveId, today, nowTime) {
	const mine = schedules.filter((item) => item.valveId === valveId);
	let best = null;
	for (let i = 0; i < 120; i += 1) {
		const date = addDays(today, i);
		for (const schedule of mine) {
			if (!scheduleOn(schedule, date)) continue;
			if (i === 0 && schedule.startTime <= nowTime) continue;
			if (!best || date < best.date || date === best.date && schedule.startTime < best.time) best = {
				date,
				time: schedule.startTime,
				minutes: schedule.minutes
			};
		}
		if (best && best.date === date) break;
	}
	return best;
}
var RUN_DAYS = [
	"Sun",
	"Mon",
	"Tue",
	"Wed",
	"Thu",
	"Fri",
	"Sat"
];
/** Next planned runs, soonest first. Today's run is included only when it is still ahead of now. */
function comingRuns(schedules, valveId, today, nowTime, limit = 3) {
	const mine = schedules.filter((item) => item.valveId === valveId);
	const out = [];
	for (let i = 0; i < 120 && out.length < limit; i += 1) {
		const date = addDays(today, i);
		const day = mine.filter((schedule) => scheduleOn(schedule, date) && !(i === 0 && schedule.startTime <= nowTime)).sort((a, b) => a.startTime.localeCompare(b.startTime));
		for (const schedule of day) {
			out.push({
				date,
				time: schedule.startTime,
				minutes: schedule.minutes
			});
			if (out.length >= limit) break;
		}
	}
	return out;
}
/** "Mon and Thu", or "Every 3 days". */
function scheduleCadence(schedule) {
	if (schedule.mode === "every") return `Every ${schedule.everyN} ${schedule.everyN === 1 ? "day" : "days"}`;
	const names = [...schedule.weekdays].sort((a, b) => (a + 6) % 7 - (b + 6) % 7).map((day) => RUN_DAYS[day] ?? "");
	if (names.length <= 1) return names[0] ?? "";
	if (names.length === 2) return `${names[0]} and ${names[1]}`;
	return `${names.slice(0, -1).join(", ")} and ${names[names.length - 1]}`;
}
/** Planned minutes for this valve, date and time. Null when nothing is scheduled then. */
function plannedMinutesAt(schedules, valveId, date, time) {
	const key = timeKey(time);
	let minutes = null;
	for (const schedule of schedules) {
		if (schedule.valveId !== valveId || !scheduleOn(schedule, date)) continue;
		if (timeKey(schedule.startTime) !== key) continue;
		minutes = schedule.minutes;
	}
	return minutes;
}
function hourMinute(minutes, withM) {
	const whole = Math.max(0, Math.round(minutes));
	const h = Math.floor(whole / 60);
	const m = String(whole % 60).padStart(2, "0");
	return withM ? `${h} h ${m} m` : `${h} h ${m}`;
}
/** "2 h 42 m". "1 h 00 m" when the minutes are zero. */
function runLengthText(minutes) {
	return hourMinute(minutes, true);
}
/** "Ran short · 1 h 00 of 1 h 21". */
function ranShortText(actual, planned) {
	return `Ran short · ${hourMinute(actual, false)} of ${hourMinute(planned, false)}`;
}
/** Device name when one is stored. Otherwise "Skipped". */
function skipFace(name) {
	const text = (name ?? "").trim();
	return text ? `Skipped by ${text}` : "Skipped";
}
var WEEK_MONTHS = [
	"JAN",
	"FEB",
	"MAR",
	"APR",
	"MAY",
	"JUN",
	"JUL",
	"AUG",
	"SEP",
	"OCT",
	"NOV",
	"DEC"
];
/** "THIS WEEK", "NOV 2 – 8", or "OCT 26 – NOV 1". */
function weekSpanLabel(start, end, current) {
	if (current) return "THIS WEEK";
	const sm = WEEK_MONTHS[Number(start.slice(5, 7)) - 1] ?? "";
	const em = WEEK_MONTHS[Number(end.slice(5, 7)) - 1] ?? "";
	const sd = Number(start.slice(8, 10));
	const ed = Number(end.slice(8, 10));
	if (sm === em) return `${sm} ${sd} – ${ed}`;
	return `${sm} ${sd} – ${em} ${ed}`;
}
function applicationInHr(gph, areaFt2) {
	if (!Number.isFinite(gph) || !Number.isFinite(areaFt2) || areaFt2 <= 0) return null;
	return gph * IN_PER_GAL_FT2 / areaFt2;
}
function valveAreaFt2(doc, valveId) {
	return vinesOnValve(doc, valveId).planted * doc.vineFt * doc.rowFt;
}
function valveApplicationInHr(doc, valve, date) {
	return applicationInHr(nominalGph(doc, valve, date), valveAreaFt2(doc, valve.id));
}
/** Gallons one vine received on this run. A logged split wins. Otherwise the valve's stored rate. A missing rate is zero. */
function runGalPerVine(valve, run, vines) {
	if (run.status !== "ran") return 0;
	if (run.flow && Number.isFinite(run.flow.galHr) && vines && vines > 0) return run.flow.galHr * (run.minutes / 60) / vines;
	const settings = rateOn(valve, run.date);
	if (!settings) return 0;
	const capped = Math.max(0, Math.min(settings.emitters, valve.cappedEmitters ?? 0));
	return Math.max(0, settings.emitters - capped) * settings.gph * (run.minutes / 60);
}
/** Valve gallons for a run. A logged split wins, so deleting the valve does not rewrite a closed season. */
function runGallons(doc, valve, run) {
	if (run.status !== "ran") return 0;
	if (run.flow && Number.isFinite(run.flow.galHr)) return run.flow.galHr * (run.minutes / 60);
	if (!valve) return 0;
	return nominalGph(doc, valve, run.date) * (run.minutes / 60);
}
/** Gallons of one run for a scope. "field" is the whole valve. A varietal is its logged share, or today's map when the run has no split. */
function runVolume(doc, run, scopeId) {
	if (run.status !== "ran") return 0;
	const hours = run.minutes / 60;
	if (run.flow && Number.isFinite(run.flow.galHr)) {
		if (scopeId === "field") return run.flow.galHr * hours;
		if (!scopeId) {
			const assigned = Object.values(run.flow.byVarietal).reduce((sum, rate) => sum + (Number.isFinite(rate) ? rate : 0), 0);
			return Math.max(0, run.flow.galHr - assigned) * hours;
		}
		return (run.flow.byVarietal[scopeId] ?? 0) * hours;
	}
	const valve = doc.valves.find((item) => item.id === run.valveId);
	if (!valve) return 0;
	const total = nominalGph(doc, valve, run.date) * hours;
	if (!(total > 0)) return 0;
	if (scopeId === "field") return total;
	const flow = valveFlow(doc, valve, run.date);
	if (!(flow.galHr > 0)) return 0;
	if (!scopeId) {
		const assigned = flow.lines.reduce((sum, line) => sum + line.galHr, 0);
		const rest = flow.galHr - assigned;
		return rest > 0 ? total * (rest / flow.galHr) : 0;
	}
	const line = flow.lines.find((item) => item.varietalId === scopeId);
	if (!line || line.missing || !(line.galHr > 0)) return 0;
	return total * (line.galHr / flow.galHr);
}
/** Gal/hr to store on a run so a later map change cannot rewrite it. */
function snapshotFlow(doc, valve, date) {
	const flow = valveFlow(doc, valve, date);
	const byVarietal = {};
	for (const line of flow.lines) if (line.galHr > 0) byVarietal[line.varietalId] = line.galHr;
	return {
		galHr: nominalGph(doc, valve, date),
		byVarietal,
		vines: vinesOnValve(doc, valve.id).planted
	};
}
function sumGalPerVine(doc, valveId, runs) {
	const valve = doc.valves.find((item) => item.id === valveId);
	const planted = vinesOnValve(doc, valveId).planted;
	if (!valve || !(planted > 0)) return 0;
	let total = 0;
	for (const run of runs) {
		if (run.valveId !== valveId) continue;
		total += runGalPerVine(valve, run, planted);
	}
	return total;
}
/** Weighted gal/vine. Dead vines count in the water and in the planted denominator. */
function varietalGalPerVine(doc, varietalId, runs) {
	const planted = vinesOnVarietal(doc, varietalId).planted;
	if (planted === 0) return null;
	const varietal = doc.varietals.find((item) => item.id === varietalId);
	let weighted = 0;
	for (const run of runs) {
		if (run.status !== "ran") continue;
		const valve = doc.valves.find((item) => item.id === run.valveId);
		if (!valve) continue;
		const n = vinesOnValveAndVarietal(doc, run.valveId, varietalId);
		if (n <= 0) continue;
		if (varietal && (varietal.emitters != null || varietal.gph != null)) {
			const settings = settingsOn(valve, run.date);
			const emitters = varietal.emitters ?? settings.emitters;
			const gph = varietal.gph ?? settings.gph;
			weighted += n * emitters * gph * (run.minutes / 60);
		} else weighted += n * runGalPerVine(valve, run);
	}
	return weighted / planted;
}
/** "2 × 1.0 gal/hr". Emitter stays the stored field name. */
function dripRateText(emitters, gph) {
	return `${Number.isInteger(emitters) ? String(emitters) : String(Math.round(emitters * 10) / 10)} × ${(Math.round(gph * 10) / 10).toFixed(1)} gal/hr`;
}
/** Both blank clears the varietal rate. One blank keeps the saved rate and says so. */
function readDripPair(emittersText, gphText) {
	const emittersRaw = emittersText.trim();
	const gphRaw = gphText.trim();
	if (!emittersRaw && !gphRaw) return {
		ok: true,
		clear: true
	};
	if (!emittersRaw || !gphRaw) return {
		ok: false,
		reason: "Enter both drippers and gal/hr."
	};
	if (!/^\d+$/.test(emittersRaw)) return {
		ok: false,
		reason: "Enter both drippers and gal/hr."
	};
	const emitters = Number(emittersRaw);
	const gph = Number(gphRaw);
	const gphOk = Number.isFinite(gph) && gph >= .1 && gph <= 20;
	if (!Number.isInteger(emitters) || emitters < 1 || emitters > 20 || !gphOk) return {
		ok: false,
		reason: "Drippers are 1 to 20. Gal/hr is 0.1 to 20."
	};
	return {
		ok: true,
		emitters,
		gph: Math.round(gph * 10) / 10
	};
}
/** Whole percent typed for shade at noon. */
function parseShadePct(value) {
	const n = Number(value.trim().replace(/%$/, ""));
	if (!Number.isFinite(n) || !Number.isInteger(n) || n < 0 || n > 100) return {
		ok: false,
		reason: "Use 0 to 100%."
	};
	return {
		ok: true,
		pct: n
	};
}
/** Whole percent of full water need. 100 is allowed and stored as absent. */
function parseWaterSharePct(value) {
	const n = Number(value.trim().replace(/%$/, ""));
	if (!Number.isFinite(n) || !Number.isInteger(n) || n < 10 || n > 100) return {
		ok: false,
		reason: "Use 10 to 100%."
	};
	return {
		ok: true,
		pct: n === 100 ? null : n
	};
}
function latestShade(readings) {
	const rows = (readings ?? []).filter((row) => row && typeof row.date === "string");
	if (!rows.length) return null;
	return [...rows].sort((a, b) => a.date < b.date ? 1 : a.date > b.date ? -1 : 0)[0] ?? null;
}
/** What a valve row says when the varietal has not stored its own drippers. */
function varietalRateFace(varietal, valve, date) {
	if (varietal.emitters != null && varietal.gph != null) return dripRateText(varietal.emitters, varietal.gph);
	if (rateOn(valve, date)) return "valve rate · set on varietal";
	return "Set emitters";
}
/** A run counts only after its start time. A later time today does not count yet. */
function runHasPassed(date, time, today, nowTime) {
	if (date < today) return true;
	if (date > today) return false;
	return timeKey(time) <= timeKey(nowTime);
}
/** "06:00" and "6:00" are the same slot. */
function timeKey(time) {
	const match = /^(\d{1,2}):(\d{2})/.exec(time.trim());
	if (!match) return time.trim();
	return `${match[1].padStart(2, "0")}:${match[2]}`;
}
/** Automatically generated scheduled irrigation runs in [start, end]. A manual run for the same valve, date and time replaces that slot. */
function scheduledRunsInRange(doc, start, end, valveId) {
	const days = eachDate(start, end);
	if (days.length === 0) return [];
	const manualSlots = /* @__PURE__ */ new Set();
	for (const run of doc.runs) {
		if (valveId && run.valveId !== valveId) continue;
		manualSlots.add(`${run.valveId}|${run.date.slice(0, 10)}|${timeKey(run.time)}`);
	}
	const out = [];
	for (const date of days) for (const schedule of doc.schedules) {
		if (!schedule.active) continue;
		if (valveId && schedule.valveId !== valveId) continue;
		if (!scheduleOn(schedule, date)) continue;
		if (manualSlots.has(`${schedule.valveId}|${date}|${timeKey(schedule.startTime)}`)) continue;
		out.push({
			id: `auto-${schedule.id}-${date}`,
			valveId: schedule.valveId,
			date,
			time: schedule.startTime,
			minutes: schedule.minutes,
			status: "ran",
			note: schedule.reason ? `Scheduled · ${schedule.reason}` : "Scheduled (auto)",
			auto: true
		});
	}
	return out;
}
/** Combined manual (out-of-schedule / skipped) runs + automatic scheduled runs in [start, end]. */
function effectiveRunsInRange(doc, start, end, valveId) {
	const manual = runsInRange(doc.runs, start, end, valveId).map((run) => ({
		...run,
		auto: false
	}));
	const scheduled = scheduledRunsInRange(doc, start, end, valveId);
	return [...manual, ...scheduled].sort((a, b) => a.date < b.date ? -1 : a.date > b.date ? 1 : a.time.localeCompare(b.time));
}
function seasonStart(today, mmdd) {
	const start = isMonthDay(mmdd) ? mmdd : "01-01";
	const year = Number(today.slice(0, 4));
	const thisYear = `${today.slice(0, 4)}-${start}`;
	if (today >= thisYear) return thisYear;
	return `${year - 1}-${start}`;
}
/** Plan water window. The live season still ends today. Any other season is its full window. */
function planWaterBounds(season, today, mmdd) {
	const startMd = isMonthDay(mmdd) ? mmdd : "01-01";
	const start = `${season}-${startMd}`;
	const end = addDays(`${season + 1}-${startMd}`, -1);
	if (isDateOnly(today) && today >= start && today <= end) return {
		start,
		end: today
	};
	return {
		start,
		end
	};
}
/**
* Runs that belong to a plan season. A stored plan season wins.
* A run with no stored season stays in the date window, which is its calendar year.
*/
function runsForWaterSeason(runs, season, start, end, valveId) {
	return runs.filter((run) => {
		if (valveId && run.valveId !== valveId) return false;
		const stored = readPlanSeason(run.planSeason);
		if (stored != null) return stored === season;
		return !!run.date && run.date >= start && run.date <= end;
	});
}
function addDays(iso, days) {
	const [y, m, d] = iso.split("-").map(Number);
	const utc = new Date(Date.UTC(y, m - 1, d + days));
	const month = String(utc.getUTCMonth() + 1).padStart(2, "0");
	const day = String(utc.getUTCDate()).padStart(2, "0");
	return `${utc.getUTCFullYear()}-${month}-${day}`;
}
function eachDate(start, end) {
	if (!isDateOnly(start) || !isDateOnly(end) || start > end) return [];
	const out = [];
	let cursor = start;
	while (cursor <= end && out.length < 800) {
		out.push(cursor);
		cursor = addDays(cursor, 1);
	}
	return out;
}
function daySpan(from, to) {
	const [y1, m1, d1] = from.split("-").map(Number);
	const [y2, m2, d2] = to.split("-").map(Number);
	return Math.round((Date.UTC(y2, m2 - 1, d2) - Date.UTC(y1, m1 - 1, d1)) / 864e5);
}
function weekdayUTC(iso) {
	const [y, m, d] = iso.split("-").map(Number);
	return new Date(Date.UTC(y, m - 1, d)).getUTCDay();
}
function monthInRange(month, from, to) {
	if (from <= to) return month >= from && month <= to;
	return month >= from || month <= to;
}
function scheduleOn(schedule, date) {
	if (!schedule.active || !isDateOnly(date)) return false;
	if (!monthInRange(Number(date.slice(5, 7)), schedule.monthFrom, schedule.monthTo)) return false;
	if (schedule.mode === "weekdays") return schedule.weekdays.includes(weekdayUTC(date));
	if (!isDateOnly(schedule.anchor) || date < schedule.anchor) return false;
	if (!Number.isInteger(schedule.everyN) || schedule.everyN < 1) return false;
	return daySpan(schedule.anchor, date) % schedule.everyN === 0;
}
function runsInRange(runs, start, end, valveId) {
	return runs.filter((run) => {
		if (valveId && run.valveId !== valveId) return false;
		return run.date >= start && run.date <= end;
	});
}
function plannedMinutes(schedules, valveId, start, end) {
	let total = 0;
	for (const date of eachDate(start, end)) for (const schedule of schedules) {
		if (schedule.valveId !== valveId) continue;
		if (scheduleOn(schedule, date)) total += schedule.minutes;
	}
	return total;
}
function appliedMinutes(runs, valveId, start, end) {
	let total = 0;
	for (const run of runs) {
		if (run.valveId !== valveId || run.status !== "ran") continue;
		if (run.date < start || run.date > end) continue;
		total += run.minutes;
	}
	return total;
}
/** Month bands for the field water book and non-grape packs. Grape crop share is cropShare() in water-kc.ts. */
function stageForMonth(month) {
	if (month === 12 || month === 1 || month === 2) return "dormant";
	if (month === 3) return "bud";
	if (month === 4) return "shoot";
	if (month === 5 || month === 6) return "bloom";
	if (month === 7) return "veraison";
	if (month === 8 || month === 9) return "ripening";
	return "post";
}
function kcFor(prefs, date) {
	if (prefs.canopyPct != null && Number.isFinite(prefs.canopyPct)) return CANOPY_KC_PER_PCT * prefs.canopyPct;
	const month = Number(date.slice(5, 7));
	return prefs.kc[stageForMonth(month)] ?? 0;
}
/** Field Kc, unless this varietal overrides the stage. Canopy still wins for the whole field. */
function kcForVarietal(prefs, date, varietal) {
	if (prefs.canopyPct != null && Number.isFinite(prefs.canopyPct)) return CANOPY_KC_PER_PCT * prefs.canopyPct;
	const key = stageForMonth(Number(date.slice(5, 7)));
	const override = varietal?.kc?.[key];
	if (typeof override === "number" && Number.isFinite(override)) return override;
	return prefs.kc[key] ?? 0;
}
function etcIn(et0Mm, kc) {
	return et0Mm / MM_PER_IN * kc;
}
/** Percent typed on Field setup. Stored as the existing 0–1 efficiency. */
function parseEfficiencyPct(value) {
	const n = Number(value.trim().replace(/%$/, ""));
	if (!Number.isFinite(n)) return {
		ok: false,
		reason: "Use 50 to 100%."
	};
	const tenths = Math.round(n * 10);
	if (Math.abs(n * 10 - tenths) > 1e-6 || tenths < 500 || tenths > 1e3) return {
		ok: false,
		reason: "Use 50 to 100%."
	};
	return {
		ok: true,
		efficiency: tenths / 1e3
	};
}
function galPerVineDay(et0Mm, kc, vineFt, rowFt, efficiency) {
	if (!Number.isFinite(efficiency) || efficiency <= 0) return null;
	return etcIn(et0Mm, kc) * GAL_PER_IN_FT2 * vineFt * rowFt / efficiency;
}
/** Hours of this emitter rate that meet one day's gal/vine. */
function hoursToMeet(galPerVine, emitters, gph) {
	const rate = emitters * gph;
	if (!Number.isFinite(rate) || rate <= 0 || !Number.isFinite(galPerVine)) return null;
	return galPerVine / rate;
}
function demandGalPerVine(doc, prefs, days) {
	let total = 0;
	for (const day of days) {
		if (day.et0Mm == null || !Number.isFinite(day.et0Mm)) continue;
		const gal = galPerVineDay(day.et0Mm, kcFor(prefs, day.date), doc.vineFt, doc.rowFt, prefs.efficiency);
		if (gal != null) total += gal;
	}
	return total;
}
function demandGalPerVineVarietal(doc, prefs, days, varietal) {
	let total = 0;
	for (const day of days) {
		if (day.et0Mm == null || !Number.isFinite(day.et0Mm)) continue;
		const gal = galPerVineDay(day.et0Mm, kcForVarietal(prefs, day.date, varietal), doc.vineFt, doc.rowFt, prefs.efficiency);
		if (gal != null) total += gal;
	}
	return total;
}
function precipInches(mm) {
	return mm / MM_PER_IN;
}
function rainPeak(days, today) {
	const yesterday = isDateOnly(today) ? addDays(today, -1) : today;
	let best = null;
	for (const day of days) {
		if (day.date < yesterday) continue;
		if (day.precipMm == null || !Number.isFinite(day.precipMm)) continue;
		const inches = precipInches(day.precipMm);
		if (best && inches <= best.inches) continue;
		best = {
			inches,
			date: day.date,
			kind: day.date > today ? "forecast" : "recorded"
		};
	}
	return best;
}
function cellDrip(doc, index, date, typed) {
	const valve = doc.valves.find((item) => item.id === doc.valveIds[index] && !item.deletedAt);
	const varietal = doc.varietals.find((item) => item.id === doc.varietalIds[index] && !item.deletedAt);
	const stored = typed ?? (valve ? rateOn(valve, date) : DEFAULT_DRIP);
	const emittersIn = varietal?.emitters ?? stored?.emitters;
	const gphIn = varietal?.gph ?? stored?.gph;
	const name = valve?.name ?? "No valve";
	const over = varietal && (varietal.emitters != null || varietal.gph != null) ? ` · ${varietal.name}` : "";
	if (emittersIn == null || gphIn == null || !(emittersIn > 0) || !(gphIn > 0)) return {
		emitters: 0,
		gph: 0,
		galHr: 0,
		valveId: valve?.id ?? "",
		name,
		label: name,
		missing: true
	};
	const capped = typed ? typed.capped ?? 0 : valve?.cappedEmitters ?? 0;
	const emitters = Math.max(0, emittersIn - Math.max(0, Math.min(emittersIn, capped)));
	return {
		emitters,
		gph: gphIn,
		galHr: emitters * gphIn,
		valveId: valve?.id ?? "",
		name,
		label: name + over,
		missing: false
	};
}
var gpm1 = (galHr) => Math.round(galHr / 60 * 10) / 10;
function flowOf(doc, date, pick, typed) {
	let has = (_i) => true;
	if (typeof pick === "function") has = pick;
	else if (pick) {
		const set = /* @__PURE__ */ new Set();
		for (const k of pick) {
			const p = parseCellKey(k);
			if (p && p.r >= 1 && p.r <= doc.rows && p.v >= 1 && p.v <= doc.vinesPerRow) set.add(cellIndex(doc.vinesPerRow, p.r, p.v));
		}
		has = (i) => set.has(i);
	}
	const parts = /* @__PURE__ */ new Map();
	const rates = /* @__PURE__ */ new Map();
	const f = {
		spaces: 0,
		emitters: 0,
		galHr: 0,
		gpm: 0,
		valveGpm: 0,
		valves: [],
		noValve: null,
		rates: []
	};
	for (let r = 1; r <= doc.rows; r += 1) for (let v = 1; v <= doc.vinesPerRow; v += 1) {
		const i = cellIndex(doc.vinesPerRow, r, v);
		if (!has(i) || !isFieldSpace(doc, r, v)) continue;
		const d = cellDrip(doc, i, date, typed);
		f.spaces += 1;
		f.emitters += d.emitters;
		f.galHr += d.galHr;
		const part = parts.get(d.valveId) ?? {
			id: d.valveId,
			name: d.name,
			spaces: 0,
			galHr: 0,
			gpm: 0
		};
		part.spaces += 1;
		part.galHr += d.galHr;
		parts.set(d.valveId, part);
		const key = `${d.label}|${d.emitters}|${d.gph}`;
		if (!rates.has(key)) rates.set(key, {
			valveId: d.valveId,
			label: d.label,
			emitters: d.emitters,
			gph: d.gph,
			galHr: d.galHr
		});
	}
	for (const p of parts.values()) p.gpm = gpm1(p.galHr);
	f.valves = doc.valves.filter((x) => parts.has(x.id)).map((x) => parts.get(x.id));
	f.noValve = parts.get("") ?? null;
	f.gpm = gpm1(f.galHr);
	f.valveGpm = Math.round(f.valves.reduce((s, p) => s + p.gpm, 0) * 10) / 10;
	const rank = (id) => id ? doc.valves.findIndex((x) => x.id === id) : doc.valves.length;
	f.rates = [...rates.values()].sort((a, b) => rank(a.valveId) - rank(b.valveId));
	return f;
}
/** Whole-valve gal/hr (Data > Valves, valve detail, Water valve page, Info). */
var valveGalHr = (doc, valveId, date, typed) => flowOf(doc, date, (i) => doc.valveIds[i] === valveId, typed).galHr;
var samePerVine = (rates) => rates.every((x) => x.emitters === rates[0].emitters && x.gph === rates[0].gph);
/** Info: "Per vine: 2 x 1.0 gph = 2.0 gal/hr", or one "<valve>: ... per vine" line each when rates differ. */
function perVineLines(rates) {
	const text = (x) => `${x.emitters} x ${x.gph.toFixed(1)} gph = ${x.galHr.toFixed(1)} gal/hr`;
	if (rates.length === 0) return [];
	return samePerVine(rates) ? [`Per vine: ${text(rates[0])}`] : rates.map((x) => `${x.label}: ${text(x)} per vine`);
}
/** Build Emitters note: "1.0 gph each" ("0.5 / 1.0 gph each" when mixed). */
var gphEach = (rates) => rates.length ? `${[...new Set(rates.map((x) => x.gph))].sort((a, b) => a - b).map((g) => g.toFixed(1)).join(" / ")} gph each` : "";
/**
* Weekly vine need. Inches × ft² × this = gallons.
* UCCE Sonoma and WSU EM061E. Not the 0.6234 factor used for daily ET.
*/
var WEEK_GAL_PER_IN_FT2 = .623;
/** UCCE Sonoma: keep 80% of the rain above the field's rain threshold. */
var WEEK_RAIN_KEEP = .8;
var WEEK_RAIN_SOURCE = "UCCE Sonoma";
var WEEK_SOIL_BASIS = "Soil water not counted";
var WEEK_STATE_TEXT = {
	spacing: "Add spacing",
	area: "Not calculated · area weather only",
	logBudbreak: "Log budbreak",
	measureShade: "Measure shade",
	dormant: "Dormant · no water need"
};
/**
* Display line for the Plan Water card's need button.
* When the scoped weekly need is null, returns the existing state label
* (or "No weather yet" for area / no usable weather). When the need computes,
* returns the same gal text the card shows today.
* Pure: no side effects, safe to call from the card or tests.
*/
function waterNeedLine(week, valveId, varietalId, stageName) {
	const gal = scopedWeekGal(week, valveId, varietalId);
	if (gal != null) return weekGalText(gal);
	const state = scopedWeekState(week, valveId, varietalId);
	if (state === "noVines") return stageName === "Dormant" ? "Dormant · no water need" : "Add vines";
	if (state === "logBudbreak" && stageName && stageName !== "Dormant" && stageName !== "Budbreak") return "Water";
	if (state == null || state === "area") return "No weather yet";
	return WEEK_STATE_TEXT[state];
}
function scopedWeekGal(week, valveId, varietalId) {
	const valves = week.valves.filter((item) => !valveId || item.id === valveId);
	if (!varietalId) return valveId ? valves[0]?.gal ?? null : week.gal;
	let vines = 0;
	let sum = 0;
	for (const item of valves) {
		const group = item.groups.find((row) => row.id === varietalId);
		if (!group || group.gal == null || !(group.vines > 0)) continue;
		sum += group.gal * group.vines;
		vines += group.vines;
	}
	return vines > 0 ? sum / vines : null;
}
function scopedWeekState(week, valveId, varietalId) {
	if (valveId) {
		const valve = week.valves.find((item) => item.id === valveId);
		if (!valve) return week.state;
		if (varietalId) {
			const group = valve.groups.find((row) => row.id === varietalId);
			if (group && group.gal != null) return null;
			return valve.state ?? week.state;
		}
		return valve.state;
	}
	return week.state;
}
/** Monday–Sunday containing today. */
function waterWeek(today) {
	const start = addDays(today, -((weekdayUTC(today) + 6) % 7));
	return {
		start,
		end: addDays(start, 6)
	};
}
/** The seven dates ending today. */
function lastSevenDates(today) {
	const out = [];
	for (let i = 6; i >= 0; i -= 1) out.push(addDays(today, -i));
	return out;
}
/** Station observation, else the area grid. azmet / asos first. */
function dayIsStation(source, pointKind) {
	if (source === "azmet" || source === "asos" || source === "station") return true;
	if (source === "open-meteo" || source === "area") return false;
	return pointKind === "azmet" || pointKind === "asos";
}
/** Station observation, a forecast day (not used), or area weather (not used for gallons). */
function weekDayKind(day, date, today, pointKind) {
	if (date > today) return "forecast";
	const source = day?.source;
	const stationPoint = pointKind === "azmet" || pointKind === "asos";
	if (date === today && stationPoint && (source == null || source === "open-meteo" || source === "area")) return "forecast";
	if (!stationPoint) return "area";
	if (!day) return "area";
	if (source === "open-meteo" || source === "area") {
		if (pointKind === "asos" && source === "open-meteo") return "station";
		return "area";
	}
	return dayIsStation(source, pointKind) ? "station" : "area";
}
/** max(0, (rain − threshold) × 0.8). UCCE Sonoma. */
function effectiveRainIn(rainIn, thresholdIn) {
	if (!Number.isFinite(rainIn) || !Number.isFinite(thresholdIn)) return 0;
	return Math.max(0, (rainIn - thresholdIn) * WEEK_RAIN_KEEP);
}
/**
* Gallons per vine for one week. Net inches are floored at 0.
* 0.61 × 0.64 × 40 × 0.623 ÷ 0.90 = 10.81, shown as 10.8.
*/
function weekGalPerVine(etoIn, kc, share, rainIn, rainThresholdIn, vineFt, rowFt, efficiency) {
	if (!(vineFt > 0) || !(rowFt > 0) || !(efficiency > 0)) return null;
	if (!Number.isFinite(etoIn) || !Number.isFinite(kc) || !Number.isFinite(share)) return null;
	return Math.max(0, etoIn * kc * share - effectiveRainIn(rainIn, rainThresholdIn)) * vineFt * rowFt * WEEK_GAL_PER_IN_FT2 / efficiency;
}
/** One decimal, as the water home shows it. */
function weekGalText(gal) {
	if (!Number.isFinite(gal)) return "0.0";
	return (Math.round((gal + Number.EPSILON) * 10) / 10).toFixed(1);
}
/** "<stage> · rain 0.18 in too light to count", plus "· area weather" when any day is area-only. */
function weekRainLine(stage, rainIn, counts, area) {
	const line = `${stage} · rain ${(Math.round((rainIn + Number.EPSILON) * 100) / 100).toFixed(2)} in ${counts ? "counted" : "too light to count"}`;
	return area ? `${line} · area weather` : line;
}
function needHoursText(hours) {
	if (!Number.isFinite(hours) || hours < 0) return "";
	const mins = Math.round(hours * 60);
	return `${Math.floor(mins / 60)} h ${mins % 60} m`;
}
/** Minutes ↔ gal/vine at one vine's flowing drippers. Capped emitters are already off in cellDrip. No stored rate converts nothing. */
function convertValveLength(valve, date, amount, from, doc) {
	if (!Number.isFinite(amount) || amount < 0) return null;
	let rate = null;
	if (doc) {
		let planted = false;
		for (let i = 0; i < doc.valveIds.length; i += 1) {
			if (doc.valveIds[i] !== valve.id) continue;
			if (!isPlanted(doc.states[i] ?? "vacant")) continue;
			planted = true;
			const drip = cellDrip(doc, i, date);
			if (!drip.missing && drip.galHr > 0) {
				rate = drip.galHr;
				break;
			}
		}
		if (planted && rate == null) return null;
	}
	if (rate == null) {
		const settings = rateOn(valve, date);
		if (!settings) return null;
		const capped = Math.max(0, Math.min(settings.emitters, valve.cappedEmitters ?? 0));
		rate = Math.max(0, settings.emitters - capped) * settings.gph;
	}
	if (!(rate > 0)) return null;
	if (from === "minutes") return {
		minutes: amount,
		gal: rate * (amount / 60)
	};
	return {
		minutes: amount / rate * 60,
		gal: amount
	};
}
function lengthParts(minutes) {
	const whole = Math.max(0, Math.round(minutes));
	return {
		hours: Math.floor(whole / 60),
		minutes: whole % 60
	};
}
function lengthFromParts(hours, minutes) {
	const h = Number.isFinite(hours) ? Math.max(0, Math.round(hours)) : 0;
	const m = Number.isFinite(minutes) ? Math.max(0, Math.round(minutes)) : 0;
	return Math.min(1440, h * 60 + m);
}
/** Selected weekdays still left in this Monday–Sunday, including today. At least 1. */
function repeatRunsLeft(today, weekdays) {
	const end = waterWeek(today).end;
	let count = 0;
	for (const date of eachDate(today, end)) if (weekdays.includes(weekdayUTC(date))) count += 1;
	return Math.max(1, count);
}
/** Full week hours, split across the runs still left this week. */
function suggestSplit(totalHours, runs) {
	const count = Math.max(1, Math.round(runs));
	const eachMinutes = Math.max(0, Math.round(totalHours / count * 60));
	const noun = count === 1 ? "run" : "runs";
	return {
		total: needHoursText(totalHours),
		line: `${count} ${noun} of ${runLengthText(eachMinutes)}`,
		eachMinutes
	};
}
/** One repeating row. Months are the whole year, so it reads as until changed. */
function weekdaySchedule(input) {
	const weekdays = [...new Set(input.weekdays.filter((day) => Number.isInteger(day) && day >= 0 && day <= 6))].sort((a, b) => a - b);
	return {
		id: input.id,
		valveId: input.valveId,
		monthFrom: 1,
		monthTo: 12,
		mode: "weekdays",
		weekdays,
		everyN: 1,
		anchor: input.anchor,
		startTime: input.startTime,
		minutes: Math.round(input.minutes),
		active: true,
		reason: ""
	};
}
function spacingLine(rowFt, vineFt) {
	const ft = (n) => {
		const rounded = Math.round(n * 10) / 10;
		return Number.isInteger(rounded) ? String(rounded) : rounded.toFixed(1);
	};
	if (!(rowFt > 0) || !(vineFt > 0)) return "—";
	return `${ft(rowFt)} ft rows · ${ft(vineFt)} ft vines`;
}
function efficiencyText(efficiency) {
	if (!Number.isFinite(efficiency) || efficiency <= 0) return "—";
	const pct = Math.round(efficiency * 1e3) / 10;
	return Number.isInteger(pct) ? `${pct}%` : `${pct.toFixed(1)}%`;
}
/** 0 → "0". 0.18 → "0.18". */
function inchFace(inches) {
	if (!Number.isFinite(inches)) return "—";
	const hundredths = Math.round((inches + Number.EPSILON) * 100) / 100;
	if (Math.abs(hundredths - Math.round(hundredths)) < 1e-9) return String(Math.round(hundredths));
	return hundredths.toFixed(2);
}
var SOURCE_WILLIAMS = "Williams 2019";
var SOURCE_SHADE = "Williams and Ayars 2005";
var SOURCE_YOUNG = "Pereira 2024";
var SOURCE_WSU = "WSU EM061E";
/** Basis lines for one valve, read off the weekly engine. No second formula. */
function valveBasis(doc, week, valveId, valveNumber, weekdays, today) {
	const row = week.valves.find((item) => item.id === valveId) ?? null;
	const valve = doc.valves.find((item) => item.id === valveId);
	const settings = valve ? settingsOn(valve, today) : {
		emitters: 0,
		gph: 0,
		from: today
	};
	const groups = row?.groups ?? [];
	const withKc = groups.filter((group) => group.kc != null);
	let cropValue = "—";
	let cropAside = "";
	let cropSource = "";
	if (withKc.length > 0) {
		if (new Set(withKc.map((group) => group.kc.toFixed(2))).size === 1) cropValue = withKc[0].kc.toFixed(2);
		else {
			const vines = withKc.reduce((sum, group) => sum + group.vines, 0);
			cropValue = (vines > 0 ? withKc.reduce((sum, group) => sum + group.vines * group.kc, 0) / vines : withKc[0].kc).toFixed(2);
		}
		cropAside = [...new Set(withKc.map((group) => group.tag).filter(Boolean))].join(" · ");
		cropSource = [...new Set(withKc.map((group) => group.source).filter(Boolean))].join(" · ");
	}
	const mixed = new Set(groups.map((group) => group.share.toFixed(4))).size > 1;
	const shareNames = groups.filter((group) => !group.young).map((group) => group.name);
	const shareAside = groups.length === 0 ? "" : mixed ? "Mixed" : shareNames.length === 1 ? shareNames[0] : shareNames.join(" · ") || groups[0].name;
	const shareValue = groups.length === 0 ? "—" : `${Math.round((mixed ? groups.reduce((sum, group) => sum + group.vines * group.share, 0) / Math.max(1, groups.reduce((sum, group) => sum + group.vines, 0)) : groups[0].share) * 100)}%`;
	const shareGroups = mixed ? groups.map((group) => ({
		name: group.young ? group.name : group.name,
		share: `${Math.round(group.share * 100)}%`,
		need: group.gal == null ? "—" : `${weekGalText(group.gal)} gal/vine`
	})) : void 0;
	const threshold = doc.water?.rainIn ?? 0;
	const counted = effectiveRainIn(week.rainIn, threshold);
	const rate = settings.emitters * settings.gph;
	const need = row && row.state == null && row.gal != null ? weekGalText(row.gal) : "—";
	const hours = row && row.state == null && row.gal != null ? hoursToMeet(row.gal, settings.emitters, settings.gph) : null;
	return {
		lines: [
			{
				key: "eto",
				label: "Water use, last 7 days",
				value: `${inchFace(week.etoIn)} in`,
				aside: week.place,
				source: week.place
			},
			{
				key: "crop",
				label: "Crop share",
				value: cropValue,
				aside: cropAside,
				source: cropSource
			},
			{
				key: "share",
				label: "Water share",
				value: shareValue,
				aside: shareAside,
				source: "",
				groups: shareGroups
			},
			{
				key: "rain",
				label: "Rain that counted",
				value: `${inchFace(counted)} in`,
				aside: `${inchFace(week.rainIn)} fell`,
				source: WEEK_RAIN_SOURCE
			},
			{
				key: "space",
				label: "Spacing",
				value: spacingLine(doc.rowFt, doc.vineFt),
				aside: "Field setup",
				source: "Field setup"
			},
			{
				key: "eff",
				label: "Drip efficiency",
				value: efficiencyText(doc.water?.efficiency ?? 0),
				aside: "Field setup",
				source: SOURCE_WSU
			},
			{
				key: "drip",
				label: "Drippers",
				value: dripRateText(settings.emitters, settings.gph),
				aside: `Valve ${valveNumber}`,
				source: ""
			},
			{
				key: "soil",
				label: "Soil water",
				value: "not counted",
				aside: "",
				source: WEEK_SOIL_BASIS
			}
		],
		footer: `Need ${need} gal/vine. Drippers give ${rate > 0 ? rate.toFixed(1) : "—"} gal/hr per vine.`,
		state: row?.state ?? week.state,
		hours,
		split: hours == null ? null : suggestSplit(hours, repeatRunsLeft(today, weekdays))
	};
}
function runsLeftThisWeek(doc, valveId, today, nowTime, weekEnd) {
	let n = 0;
	for (const date of eachDate(today, weekEnd)) for (const schedule of doc.schedules) {
		if (schedule.valveId !== valveId || !scheduleOn(schedule, date)) continue;
		if (date === today && schedule.startTime <= nowTime) continue;
		n += 1;
	}
	return n;
}
function plantedIndex(doc, r, v) {
	if (r < 1 || v < 1 || r > doc.rows || v > doc.vinesPerRow) return null;
	if (!isFieldSpace(doc, r, v)) return null;
	const index = cellIndex(doc.vinesPerRow, r, v);
	if (!isPlanted(doc.states[index] ?? "vacant")) return null;
	return index;
}
function weightedGal(parts) {
	const vines = parts.reduce((sum, part) => sum + part.vines, 0);
	if (vines <= 0) return null;
	return parts.reduce((sum, part) => sum + part.vines * part.gal, 0) / vines;
}
function gateOf(blocks) {
	const live = blocks.filter((block) => block !== "dormant");
	if (live.some((block) => block === "logBudbreak")) return "logBudbreak";
	if (live.some((block) => block === "measureShade")) return "measureShade";
	if (live.some((block) => block === "ok")) return null;
	if (live.some((block) => block === "area")) return "area";
	if (blocks.length > 0 && blocks.every((block) => block === "dormant")) return "dormant";
	return null;
}
function blockOf(share) {
	if (share.state === "dormant") return "dormant";
	if (share.state === "logBudbreak") return "logBudbreak";
	if (share.state === "measureShade") return "measureShade";
	if (share.state === "noWeather" || share.kc == null) return "area";
	return "ok";
}
/**
* Weekly need for every valve. Crop share and young cells are passed in so this
* file does not import them (they already import water). Area days are not used
* for the gallons. Soil water is not counted.
*/
function assembleWeek(doc, days, today, nowTime, season, hooks, clockToday = today) {
	const week = waterWeek(today);
	const pointKind = doc.weatherPoint?.kind;
	const stationField = pointKind === "azmet" || pointKind === "asos";
	const byDate = new Map(days.map((day) => [day.date.slice(0, 10), day]));
	let stationEtoMm = 0;
	let displayEtoMm = 0;
	let stationRain = 0;
	let displayRain = 0;
	let stationDays = 0;
	let area = false;
	for (const date of lastSevenDates(today)) {
		const day = byDate.get(date);
		const kind = weekDayKind(day, date, clockToday, pointKind);
		if (kind === "forecast") continue;
		if (kind !== "station") {
			area = true;
			if (day?.et0Mm != null && Number.isFinite(day.et0Mm)) displayEtoMm += day.et0Mm;
			if (day?.precipIn != null && Number.isFinite(day.precipIn)) displayRain += day.precipIn;
			continue;
		}
		stationDays += 1;
		if (day?.et0Mm != null && Number.isFinite(day.et0Mm)) stationEtoMm += day.et0Mm;
		if (day?.precipIn != null && Number.isFinite(day.precipIn)) {
			stationRain += day.precipIn;
			displayRain += day.precipIn;
		}
	}
	const station = stationField && stationDays > 0;
	if (!station) area = true;
	const rainIn = station ? stationRain : displayRain;
	const threshold = doc.water?.rainIn ?? 0;
	const rainCounts = effectiveRainIn(rainIn, threshold) > 0;
	const etoIn = stationEtoMm / MM_PER_IN;
	const vineFt = doc.vineFt;
	const rowFt = doc.rowFt;
	const efficiency = doc.water?.efficiency ?? 0;
	const fieldGate = !(vineFt > 0) || !(rowFt > 0) ? "spacing" : !station ? "area" : null;
	const youngKeys = /* @__PURE__ */ new Set();
	const youngByValve = /* @__PURE__ */ new Map();
	for (const cell of hooks.youngCells(season)) {
		const index = plantedIndex(doc, cell.r, cell.v);
		if (index == null) continue;
		const valveId = doc.valveIds[index] ?? "";
		if (!valveId) continue;
		const key = `${cell.r}:${cell.v}`;
		if (youngKeys.has(key)) continue;
		youngKeys.add(key);
		const list = youngByValve.get(valveId) ?? [];
		list.push(cell);
		youngByValve.set(valveId, list);
	}
	const rows = doc.valves.filter((valve) => !valve.deletedAt).map((valve, index) => {
		const settings = settingsOn(valve, today);
		const census = vinesOnValve(doc, valve.id);
		const groups = [];
		for (const varietal of doc.varietals) {
			if (varietal.deletedAt) continue;
			let vines = 0;
			for (let r = 1; r <= doc.rows; r += 1) for (let v = 1; v <= doc.vinesPerRow; v += 1) {
				const at = plantedIndex(doc, r, v);
				if (at == null || doc.valveIds[at] !== valve.id || doc.varietalIds[at] !== varietal.id) continue;
				if (youngKeys.has(`${r}:${v}`)) continue;
				vines += 1;
			}
			if (vines <= 0) continue;
			const share = hooks.varietal(varietal.id);
			const block = blockOf(share);
			const gal = block === "ok" && share.kc != null && fieldGate == null ? weekGalPerVine(etoIn, share.kc, share.share, stationRain, threshold, vineFt, rowFt, efficiency) : block === "dormant" ? 0 : null;
			groups.push({
				id: varietal.id,
				name: varietal.name,
				vines,
				gal,
				kc: block === "ok" ? share.kc : null,
				share: share.share,
				young: false,
				label: share.label,
				color: varietal.color,
				tag: share.tag,
				source: share.source,
				block: gal == null && block === "ok" ? "area" : block
			});
		}
		const replants = youngByValve.get(valve.id) ?? [];
		if (replants.length) {
			let okVines = 0;
			let galSum = 0;
			let kcSum = 0;
			let label = "";
			let youngTag = "Young vines";
			let youngSource = SOURCE_YOUNG;
			for (const cell of replants) {
				const at = plantedIndex(doc, cell.r, cell.v);
				if (at == null || fieldGate != null) continue;
				const varietalId = doc.varietalIds[at] ?? "";
				const stageName = varietalId ? hooks.varietal(varietalId).stageName : "Dormant";
				const young = hooks.youngKc(stageName);
				youngTag = young.tag || youngTag;
				youngSource = young.source || youngSource;
				if (young.kc == null) continue;
				const gal = weekGalPerVine(etoIn, young.kc, 1, stationRain, threshold, vineFt, rowFt, efficiency);
				if (gal == null) continue;
				okVines += 1;
				galSum += gal;
				kcSum += young.kc;
				label = young.label;
			}
			const vines = replants.length;
			const allDormant = okVines === 0;
			groups.push({
				id: `young:${valve.id}`,
				name: `Young ${vines}`,
				vines,
				gal: fieldGate != null ? null : allDormant ? 0 : galSum / vines,
				kc: allDormant || okVines === 0 ? null : kcSum / okVines,
				share: 1,
				young: true,
				label,
				color: "",
				tag: youngTag,
				source: youngSource,
				block: allDormant ? "dormant" : "ok"
			});
		}
		const local = groups.length === 0 ? "noVines" : gateOf(groups.map((group) => group.block));
		const state = fieldGate ?? local;
		const usable = groups.filter((group) => (group.block === "ok" || group.block === "dormant") && group.gal != null);
		const gal = state == null || state === "dormant" ? weightedGal(usable.map((group) => ({
			vines: group.vines,
			gal: group.gal
		}))) : null;
		const given = sumGalPerVine(doc, valve.id, effectiveRunsInRange(doc, week.start, week.end, valve.id).filter((run) => runHasPassed(run.date, run.time, clockToday, nowTime)));
		const next = nextRun(doc.schedules, valve.id, today, nowTime);
		const unmet = state == null && gal != null ? Math.max(0, gal - given) : null;
		const hours = next == null && unmet != null ? hoursToMeet(unmet, settings.emitters, settings.gph) : null;
		return {
			id: valve.id,
			name: valve.name,
			index,
			vines: census.planted,
			drippers: dripRateText(settings.emitters, settings.gph),
			gal: state == null ? gal : null,
			given,
			state,
			groups: groups.map(({ block: _block, ...group }) => group),
			next: next ? {
				date: next.date,
				time: next.time
			} : null,
			runsLeft: runsLeftThisWeek(doc, valve.id, today, nowTime, week.end),
			hours
		};
	});
	const relevant = rows.filter((row) => row.state !== "noVines");
	const fieldState = fieldGate ?? (relevant.length === 0 ? "noVines" : gateOf(relevant.map((row) => row.state ?? "ok")));
	const parts = [];
	if (fieldState == null) {
		for (const row of rows) if (row.state == null && row.gal != null) {
			const vines = row.groups.reduce((sum, group) => sum + group.vines, 0) || row.vines;
			parts.push({
				vines,
				gal: row.gal
			});
		} else if (row.state === "dormant" && row.vines > 0) parts.push({
			vines: row.vines,
			gal: 0
		});
	}
	return {
		state: fieldState,
		gal: fieldState == null ? weightedGal(parts) : null,
		rainIn,
		rainCounts,
		area,
		etoIn: (station ? stationEtoMm : displayEtoMm) / MM_PER_IN,
		place: station ? "Station" : "Area",
		week,
		valves: rows
	};
}
/** ZIP is the fallback when a lookup cannot fill latitude and longitude. */
async function lookupZip(zip) {
	if (!/^\d{5}$/.test(zip)) return null;
	try {
		const response = await fetch(`https://api.zippopotam.us/us/${zip}`);
		if (!response.ok) return null;
		const place = (await response.json()).places?.[0];
		const lat = Number(place?.latitude);
		const lon = Number(place?.longitude);
		if (!Number.isFinite(lat) || !Number.isFinite(lon)) return null;
		return {
			lat,
			lon
		};
	} catch {
		return null;
	}
}
/**
* Offline stand-in when the weather service cannot answer.
* Arizona (except the Navajo Nation) stays on America/Phoenix, which does not observe daylight saving.
*/
function guessTimezone(lat, lon) {
	if (!Number.isFinite(lat) || !Number.isFinite(lon)) return "UTC";
	const inArizona = lat >= 31.3 && lat <= 37 && lon >= -114.82 && lon <= -109.04;
	if (inArizona && lat >= 34.9 && lat <= 37 && lon >= -110.5 && lon <= -109.04) return "America/Denver";
	if (inArizona) return "America/Phoenix";
	if (lat >= 18 && lat <= 72 && lon >= -180 && lon <= -66) {
		if (lat < 23 && lon < -154) return "Pacific/Honolulu";
		if (lon < -140) return "America/Anchorage";
		if (lon < -114.05) return "America/Los_Angeles";
		if (lon < -101) return "America/Denver";
		if (lon < -87) return "America/Chicago";
		return "America/New_York";
	}
	return "UTC";
}
var AZMET_STATIONS = [
	{
		id: "az07",
		symbol: "AGU",
		name: "Aguila",
		lat: 33.95,
		lon: -113.19
	},
	{
		id: "az09",
		symbol: "BON",
		name: "Bonita",
		lat: 32.48,
		lon: -109.93
	},
	{
		id: "az33",
		symbol: "BOW",
		name: "Bowie",
		lat: 32.29,
		lon: -109.47
	},
	{
		id: "az26",
		symbol: "BUC",
		name: "Buckeye",
		lat: 33.41,
		lon: -112.68
	},
	{
		id: "az45",
		symbol: "CHV",
		name: "Chino Valley",
		lat: 34.785,
		lon: -112.417
	},
	{
		id: "az05",
		symbol: "COO",
		name: "Coolidge",
		lat: 32.98,
		lon: -111.61
	},
	{
		id: "az27",
		symbol: "DES",
		name: "Desert Ridge",
		lat: 33.69,
		lon: -111.96
	},
	{
		id: "az46",
		symbol: "DUN",
		name: "Duncan",
		lat: 32.73,
		lon: -109.12
	},
	{
		id: "az47",
		symbol: "ELG",
		name: "Elgin",
		lat: 31.66,
		lon: -110.58
	},
	{
		id: "az40",
		symbol: "MOC",
		name: "Ft Mohave CA",
		lat: 34.97,
		lon: -114.65
	},
	{
		id: "az23",
		symbol: "HAR",
		name: "Harquahala",
		lat: 33.49,
		lon: -113.11
	},
	{
		id: "az06",
		symbol: "MAC",
		name: "Maricopa",
		lat: 33.07,
		lon: -111.97
	},
	{
		id: "az20",
		symbol: "MOH",
		name: "Mohave",
		lat: 34.97,
		lon: -114.61
	},
	{
		id: "az44",
		symbol: "MOE",
		name: "Mohave ETo",
		lat: 34.9,
		lon: -114.62
	},
	{
		id: "az28",
		symbol: "MO2",
		name: "Mohave-2",
		lat: 34.88,
		lon: -114.57
	},
	{
		id: "az19",
		symbol: "GIB",
		name: "Paloma",
		lat: 32.93,
		lon: -112.9
	},
	{
		id: "az08",
		symbol: "PAR",
		name: "Parker",
		lat: 33.96,
		lon: -114.49
	},
	{
		id: "az35",
		symbol: "PA2",
		name: "Parker-2",
		lat: 33.86,
		lon: -114.48
	},
	{
		id: "az32",
		symbol: "PAY",
		name: "Payson",
		lat: 34.23,
		lon: -111.35
	},
	{
		id: "az15",
		symbol: "PEN",
		name: "Phoenix Encanto",
		lat: 33.48,
		lon: -112.1
	},
	{
		id: "az12",
		symbol: "PGR",
		name: "Phoenix Greenway",
		lat: 33.62,
		lon: -112.11
	},
	{
		id: "az22",
		symbol: "QCR",
		name: "Queen Creek",
		lat: 33.19,
		lon: -111.53
	},
	{
		id: "az24",
		symbol: "ROL",
		name: "Roll",
		lat: 32.76,
		lon: -113.97
	},
	{
		id: "az04",
		symbol: "SAF",
		name: "Safford",
		lat: 32.81,
		lon: -109.68
	},
	{
		id: "az38",
		symbol: "SAH",
		name: "Sahuarita",
		lat: 31.97,
		lon: -110.95
	},
	{
		id: "az41",
		symbol: "SAL",
		name: "Salome",
		lat: 33.85,
		lon: -113.54
	},
	{
		id: "az37",
		symbol: "SAN",
		name: "San Simon",
		lat: 32.2,
		lon: -109.12
	},
	{
		id: "az01",
		symbol: "TUC",
		name: "Tucson",
		lat: 32.28,
		lon: -110.95
	},
	{
		id: "az42",
		symbol: "WEL",
		name: "Wellton ETo",
		lat: 32.69,
		lon: -114.07
	},
	{
		id: "az39",
		symbol: "WIB",
		name: "Willcox Bench",
		lat: 32.12,
		lon: -109.71
	},
	{
		id: "az14",
		symbol: "YUG",
		name: "Yuma N.Gila",
		lat: 32.78,
		lon: -114.52
	},
	{
		id: "az36",
		symbol: "YUS",
		name: "Yuma South",
		lat: 32.57,
		lon: -114.74
	},
	{
		id: "az02",
		symbol: "YUV",
		name: "Yuma Valley",
		lat: 32.71,
		lon: -114.7
	},
	{
		id: "az43",
		symbol: "YUE",
		name: "Yuma Valley ETo",
		lat: 32.71,
		lon: -114.7
	}
];
var BY_ID = new Map(AZMET_STATIONS.map((station) => [station.id, station]));
function azmetById(id) {
	return BY_ID.get(id) ?? null;
}
/** az47, AZ47, 47, or the official symbol ELG. Anything else is not an AZMet id. */
function azmetByCode(raw) {
	const text = raw.trim();
	if (!text) return null;
	const prefixed = /^az(\d{1,2})$/i.exec(text);
	if (prefixed) return azmetById(`az${prefixed[1].padStart(2, "0")}`);
	if (/^\d{1,2}$/.test(text)) return azmetById(`az${text.padStart(2, "0")}`);
	if (/^[A-Za-z]{3}$/.test(text)) {
		const symbol = text.toUpperCase();
		return AZMET_STATIONS.find((station) => station.symbol === symbol) ?? null;
	}
	return null;
}
/** "az47 · Elgin" or "KTUS · Tucson International". A grid point reads as Area. */
function stationFace(point) {
	if (!point || point.kind === "grid") return "Area";
	if (point.kind === "azmet") {
		const hit = azmetById(point.id);
		return hit ? `${hit.id} · ${hit.name}` : point.id;
	}
	return `${point.id} · ${point.name?.trim() || "Station"}`;
}
function nearbyLine(id, name, miles) {
	return `${id} · ${name} · ${Number.isFinite(miles) ? Math.max(0, Math.round(miles)) : 0} mi`;
}
function milesBetween(lat1, lon1, lat2, lon2) {
	const toRad = (deg) => deg * Math.PI / 180;
	const earth = 3958.7613;
	const dLat = toRad(lat2 - lat1);
	const dLon = toRad(lon2 - lon1);
	const a = Math.sin(dLat / 2) ** 2 + Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
	return 2 * earth * Math.asin(Math.min(1, Math.sqrt(a)));
}
/** Field coordinates win. A ZIP is used only when the point is missing or out of range. */
async function resolveFieldPoint(lat, lon, zip) {
	if (Number.isFinite(lat) && Number.isFinite(lon) && lat >= -90 && lat <= 90 && lon >= -180 && lon <= 180) return {
		lat,
		lon
	};
	if (zip) {
		const looked = await lookupZip(zip);
		if (looked && Number.isFinite(looked.lat) && Number.isFinite(looked.lon)) return {
			lat: looked.lat,
			lon: looked.lon
		};
	}
	return null;
}
function stationMiles(fieldLat, fieldLon, lat, lon, incoming) {
	if (Number.isFinite(lat) && Number.isFinite(lon) && !(lat === 0 && lon === 0) && Number.isFinite(fieldLat) && Number.isFinite(fieldLon)) return milesBetween(fieldLat, fieldLon, lat, lon);
	return Number.isFinite(incoming) ? incoming : Infinity;
}
function nearestAzmet(lat, lon, limit = 3) {
	return AZMET_STATIONS.map((station) => ({
		station,
		miles: milesBetween(lat, lon, station.lat, station.lon)
	})).sort((a, b) => a.miles - b.miles).slice(0, limit);
}
/** Approximate Arizona bounding box used only when the weather.gov points response gives no state.
* Published extremes are about 31.33–37.00 °N and 109.05–114.82 °W. */
var AZ_LAT_MIN = 31.33;
var AZ_LAT_MAX = 37;
var AZ_LON_MIN = -114.82;
var AZ_LON_MAX = -109.05;
function isInArizonaBox(lat, lon) {
	return lat >= AZ_LAT_MIN && lat <= AZ_LAT_MAX && lon >= AZ_LON_MIN && lon <= AZ_LON_MAX;
}
/** User-facing provider label. Stored kind "asos" stays; shown as weather.gov. */
function stationProvider(kind) {
	return kind === "azmet" ? "AZMET" : "weather.gov";
}
/**
* One merged, sorted, capped list of station hits.
* AZMET candidates are included only when the field is in Arizona
* (state === "AZ", or bounding-box fallback when state is null).
* Hits with miles > STATION_CAP_MI are marked far: true (exactly 50.0 is not far).
* The current non-grid pick is never dropped: if missing it is appended and pinned
* (exempt from the cap and the Arizona rule).
*/
function arrangeStations(azCandidates, asosHits, fieldLat, fieldLon, state, point) {
	const inArizona = state === "AZ" || state == null && isInArizonaBox(fieldLat, fieldLon);
	const hits = [];
	if (inArizona) for (const item of azCandidates) hits.push({
		kind: "azmet",
		id: item.station.id,
		name: item.station.name,
		lat: item.station.lat,
		lon: item.station.lon,
		miles: stationMiles(fieldLat, fieldLon, item.station.lat, item.station.lon, item.miles)
	});
	for (const hit of asosHits) hits.push({
		...hit,
		miles: stationMiles(fieldLat, fieldLon, hit.lat, hit.lon, hit.miles)
	});
	if (point.kind !== "grid") {
		if (!hits.some((h) => h.kind === point.kind && h.id === point.id)) {
			if (point.kind === "azmet") {
				const st = azmetById(point.id);
				if (st) {
					const miles = milesBetween(fieldLat, fieldLon, st.lat, st.lon);
					hits.push({
						kind: "azmet",
						id: st.id,
						name: st.name,
						lat: st.lat,
						lon: st.lon,
						miles,
						pinned: true
					});
				}
			} else if (point.kind === "asos") {
				const miles = milesBetween(fieldLat, fieldLon, point.lat, point.lon);
				hits.push({
					kind: "asos",
					id: point.id,
					name: point.name,
					lat: point.lat,
					lon: point.lon,
					miles,
					pinned: true
				});
			}
		}
	}
	hits.sort((a, b) => a.miles - b.miles);
	for (const hit of hits) {
		if (hit.miles > 50) hit.far = true;
		else delete hit.far;
		if (point.kind !== "grid" && hit.kind === point.kind && hit.id === point.id) hit.pinned = true;
	}
	return hits;
}
/** Recompute a stored station list from the field point. Incoming miles are ignored when a station has coordinates. */
function stationsAtField(stations, fieldLat, fieldLon, point) {
	const az = [];
	const asos = [];
	for (const hit of stations) if (hit.kind === "azmet") {
		const known = azmetById(hit.id);
		az.push({
			station: known ?? {
				id: hit.id,
				symbol: "",
				name: hit.name,
				lat: hit.lat,
				lon: hit.lon
			},
			miles: NaN
		});
	} else asos.push({
		...hit,
		miles: NaN
	});
	return arrangeStations(az, asos, fieldLat, fieldLon, null, point);
}
var MONTHS = [
	"January",
	"February",
	"March",
	"April",
	"May",
	"June",
	"July",
	"August",
	"September",
	"October",
	"November",
	"December"
];
var WEEKDAYS$1 = [
	"Sun",
	"Mon",
	"Tue",
	"Wed",
	"Thu",
	"Fri",
	"Sat"
];
function shiftDate(iso, days) {
	const [y, m, d] = iso.split("-").map(Number);
	const utc = new Date(Date.UTC(y, m - 1, d + days));
	const month = String(utc.getUTCMonth() + 1).padStart(2, "0");
	const day = String(utc.getUTCDate()).padStart(2, "0");
	return `${utc.getUTCFullYear()}-${month}-${day}`;
}
function shiftYear(iso, delta) {
	const year = Number(iso.slice(0, 4)) + delta;
	const candidate = `${year}${iso.slice(4)}`;
	if (isDateOnly(candidate)) return candidate;
	return `${year}-02-28`;
}
function finite(value) {
	if (typeof value === "number" && Number.isFinite(value)) return value;
	if (typeof value === "string" && value.trim() !== "") {
		const n = Number(value);
		return Number.isFinite(n) ? n : null;
	}
	return null;
}
/** Rain is non-negative and at most the manual clamp. Sentinels (-999, 9999, …) are missing. */
function validPrecip(value) {
	if (value == null || !Number.isFinite(value) || value < 0 || value > 20) return null;
	return value;
}
/** Temperatures outside the manual range are missing. Covers -999 and 9999 sentinels. */
function validTemp(value) {
	if (value == null || !Number.isFinite(value) || value < -80 || value > 130) return null;
	return value;
}
function round1(n) {
	return Math.round(n * 10) / 10;
}
function clamp$1(value, lo, hi, fallback) {
	if (!Number.isFinite(value)) return fallback;
	if (value < lo) return lo;
	if (value > hi) return hi;
	return value;
}
function pointKey(point, lat, lon) {
	if (point.kind === "azmet") return `azmet:${point.id}`;
	if (point.kind === "asos") return `asos:${point.id}`;
	if (lat == null || lon == null) return "grid:none";
	return `grid:${lat.toFixed(3)},${lon.toFixed(3)}`;
}
function normalizeWeatherPoint(raw) {
	if (!raw || typeof raw !== "object") return { kind: "grid" };
	const point = raw;
	if (point.kind === "azmet" && typeof point.id === "string" && azmetById(point.id)) return {
		kind: "azmet",
		id: point.id
	};
	if (point.kind === "asos" && typeof point.id === "string" && /^[A-Z0-9]{3,6}$/.test(point.id) && Number.isFinite(point.lat) && point.lat >= -90 && point.lat <= 90 && Number.isFinite(point.lon) && point.lon >= -180 && point.lon <= 180) {
		const name = typeof point.name === "string" && point.name.trim() ? point.name.trim().slice(0, 80) : point.id;
		return {
			kind: "asos",
			id: point.id,
			name,
			lat: point.lat,
			lon: point.lon
		};
	}
	return { kind: "grid" };
}
function normalizeThresholds(raw) {
	const base = DEFAULT_THRESHOLDS;
	const next = {
		frostWarnF: clamp$1(raw?.frostWarnF ?? base.frostWarnF, -40, 60, base.frostWarnF),
		frostShootF: clamp$1(raw?.frostShootF ?? base.frostShootF, -40, 60, base.frostShootF),
		frostBudF: clamp$1(raw?.frostBudF ?? base.frostBudF, -40, 60, base.frostBudF),
		fallEndF: clamp$1(raw?.fallEndF ?? base.fallEndF, -40, 60, base.fallEndF),
		hardFreezeF: clamp$1(raw?.hardFreezeF ?? base.hardFreezeF, -40, 60, base.hardFreezeF),
		winterHighF: clamp$1(raw?.winterHighF ?? base.winterHighF, -40, 40, base.winterHighF),
		winterLowF: clamp$1(raw?.winterLowF ?? base.winterLowF, -60, 40, base.winterLowF),
		heatSunburnF: clamp$1(raw?.heatSunburnF ?? base.heatSunburnF, 70, 140, base.heatSunburnF),
		heatShutdownF: clamp$1(raw?.heatShutdownF ?? base.heatShutdownF, 70, 140, base.heatShutdownF),
		rainIn: clamp$1(raw?.rainIn ?? base.rainIn, 0, 5, base.rainIn),
		rainChancePct: clamp$1(raw?.rainChancePct ?? base.rainChancePct, 0, 100, base.rainChancePct),
		monsoonRhPct: clamp$1(raw?.monsoonRhPct ?? base.monsoonRhPct, 0, 100, base.monsoonRhPct)
	};
	if (next.heatShutdownF < next.heatSunburnF) next.heatShutdownF = next.heatSunburnF;
	if (next.winterLowF > next.winterHighF) next.winterLowF = next.winterHighF;
	return next;
}
function normalizeManual(raw) {
	if (!raw || typeof raw.date !== "string" || !isDateOnly(raw.date)) return null;
	const rain = finite(raw.rainIn);
	const low = finite(raw.lowF);
	const wind = finite(raw.windMph);
	return {
		date: raw.date,
		rainIn: rain == null ? null : clamp$1(rain, 0, 20, 0),
		lowF: low == null ? null : clamp$1(low, -80, 130, low),
		hail: raw.hail === true,
		windMph: wind == null ? null : clamp$1(wind, 0, 200, 0),
		note: typeof raw.note === "string" ? raw.note.trim().slice(0, 200) : ""
	};
}
function manualError(entry) {
	if (!isDateOnly(entry.date)) return "Pick a real date.";
	if (entry.rainIn != null && (!Number.isFinite(entry.rainIn) || entry.rainIn < 0 || entry.rainIn > 20)) return "Rain must be from 0 to 20 inches.";
	if (entry.lowF != null && (!Number.isFinite(entry.lowF) || entry.lowF < -80 || entry.lowF > 130)) return "That low temperature is out of range.";
	if (entry.windMph != null && (!Number.isFinite(entry.windMph) || entry.windMph < 0 || entry.windMph > 200)) return "Wind must be from 0 to 200 mph.";
	if ((entry.note ?? "").length > 200) return "Keep the note under 200 characters.";
	return null;
}
function normalizeWeatherBook(raw) {
	const mode = raw?.gddMode === "jan1" || raw?.gddMode === "biofix" ? raw.gddMode : "apr1";
	const stage = raw?.stageMode;
	const stageMode = stage === "bud" || stage === "shoot" || stage === "season" || stage === "fall" || stage === "winter" || stage === "auto" ? stage : "auto";
	const bud = typeof raw?.budBreak === "string" && isDateOnly(raw.budBreak) ? raw.budBreak : null;
	const manuals = /* @__PURE__ */ new Map();
	for (const item of raw?.manuals ?? []) {
		const next = normalizeManual(item);
		if (next) manuals.set(next.date, next);
	}
	const notes = [];
	const seen = /* @__PURE__ */ new Set();
	for (const item of raw?.frostNotes ?? []) {
		if (!item || typeof item.id !== "string" || !item.id || typeof item.date !== "string" || !isDateOnly(item.date)) continue;
		if (seen.has(item.date)) continue;
		seen.add(item.date);
		notes.push({
			id: item.id.slice(0, 80),
			date: item.date,
			note: typeof item.note === "string" ? item.note.trim().slice(0, 200) : ""
		});
	}
	const base = DEFAULT_WEATHER_BOOK;
	const sprayWindMin = round1(clamp$1(finite(raw?.sprayWindMin) ?? base.sprayWindMin, 0, 40, base.sprayWindMin));
	const sprayWindMax = round1(clamp$1(finite(raw?.sprayWindMax) ?? base.sprayWindMax, 0, 40, base.sprayWindMax));
	const sprayDeltaTMinF = round1(clamp$1(finite(raw?.sprayDeltaTMinF) ?? base.sprayDeltaTMinF, 0, 40, base.sprayDeltaTMinF));
	const sprayDeltaTMaxF = round1(clamp$1(finite(raw?.sprayDeltaTMaxF) ?? base.sprayDeltaTMaxF, 0, 40, base.sprayDeltaTMaxF));
	const lights = raw?.lightAlerts;
	return {
		gddMode: mode,
		gddModified: raw?.gddModified === true,
		budBreak: bud,
		stageMode,
		thresholds: normalizeThresholds(raw?.thresholds),
		manuals: [...manuals.values()].sort((a, b) => a.date < b.date ? -1 : 1),
		frostNotes: notes,
		winklerContext: typeof raw?.winklerContext === "string" ? raw.winklerContext.trim().slice(0, 180) : "",
		sprayWindMin: sprayWindMin <= sprayWindMax ? sprayWindMin : base.sprayWindMin,
		sprayWindMax: sprayWindMin <= sprayWindMax ? sprayWindMax : base.sprayWindMax,
		sprayDeltaTMinF: sprayDeltaTMinF <= sprayDeltaTMaxF ? sprayDeltaTMinF : base.sprayDeltaTMinF,
		sprayDeltaTMaxF: sprayDeltaTMinF <= sprayDeltaTMaxF ? sprayDeltaTMaxF : base.sprayDeltaTMaxF,
		sulfurHeatF: round1(clamp$1(finite(raw?.sulfurHeatF) ?? base.sulfurHeatF, 70, 140, base.sulfurHeatF)),
		calmWarn: raw?.calmWarn === false ? false : true,
		lightAlerts: {
			mildew: lights?.mildew === true,
			botrytis: lights?.botrytis === true
		}
	};
}
function emptyWeatherBook() {
	return normalizeWeatherBook(DEFAULT_WEATHER_BOOK);
}
function list$1(raw) {
	return Array.isArray(raw) ? raw : [];
}
/** Open-Meteo daily payload. ET0 follows the precipitation unit (inch or mm). */
function parseOpenMeteo(raw) {
	if (!raw || typeof raw !== "object") return {
		days: [],
		currentF: null
	};
	const body = raw;
	const currentF = finite(body.current?.temperature_2m);
	const daily = body.daily;
	if (!daily || !Array.isArray(daily.time)) return {
		days: [],
		currentF
	};
	const etUnit = typeof body.daily_units?.et0_fao_evapotranspiration === "string" ? body.daily_units.et0_fao_evapotranspiration : "mm";
	const windUnit = typeof body.daily_units?.wind_speed_10m_max === "string" ? body.daily_units.wind_speed_10m_max : "mp/h";
	const max = list$1(daily.temperature_2m_max);
	const min = list$1(daily.temperature_2m_min);
	const rain = list$1(daily.precipitation_sum);
	const et0 = list$1(daily.et0_fao_evapotranspiration);
	const rh = list$1(daily.relative_humidity_2m_mean);
	const chance = list$1(daily.precipitation_probability_max);
	const wind = list$1(daily.wind_speed_10m_max);
	const days = [];
	daily.time.forEach((date, index) => {
		if (typeof date !== "string" || !isDateOnly(date)) return;
		const et = finite(et0[index]);
		const gust = finite(wind[index]);
		days.push({
			date,
			tmaxF: finite(max[index]),
			tminF: finite(min[index]),
			precipIn: finite(rain[index]),
			et0Mm: et == null ? null : etUnit === "inch" ? et * 25.4 : et,
			humidityPct: finite(rh[index]),
			rainChancePct: finite(chance[index]),
			windMph: gust == null ? null : windUnit === "km/h" ? gust / 1.609344 : gust,
			source: "open-meteo"
		});
	});
	return {
		days,
		currentF
	};
}
/** AZMet daily API. Penman-Monteith ET0 is millimeters in `eto_pen_mon`. */
function parseAzmet(raw) {
	if (!raw || typeof raw !== "object") return [];
	const rows = raw.data;
	if (!Array.isArray(rows)) return [];
	const days = [];
	for (const row of rows) {
		if (!row || typeof row !== "object") continue;
		const item = row;
		const date = typeof item.datetime === "string" ? item.datetime.slice(0, 10) : "";
		if (!isDateOnly(date)) continue;
		days.push({
			date,
			tmaxF: finite(item.temp_air_maxF),
			tminF: finite(item.temp_air_minF),
			precipIn: finite(item.precip_total_in),
			et0Mm: finite(item.eto_pen_mon),
			humidityPct: finite(item.relative_humidity_mean),
			rainChancePct: null,
			windMph: finite(item.wind_spd_max_mph),
			source: "azmet"
		});
	}
	return days;
}
function mergeDays(parts) {
	const byDate = /* @__PURE__ */ new Map();
	for (const part of parts) for (const day of part) {
		const prev = byDate.get(day.date);
		if (!prev) {
			byDate.set(day.date, { ...day });
			continue;
		}
		byDate.set(day.date, {
			date: day.date,
			tmaxF: day.tmaxF ?? prev.tmaxF,
			tminF: day.tminF ?? prev.tminF,
			precipIn: day.precipIn ?? prev.precipIn,
			et0Mm: day.et0Mm ?? prev.et0Mm,
			humidityPct: day.humidityPct ?? prev.humidityPct,
			rainChancePct: day.rainChancePct ?? prev.rainChancePct,
			windMph: day.windMph ?? prev.windMph,
			source: day.source === "azmet" ? "azmet" : day.tmaxF != null ? day.source : prev.source
		});
	}
	return [...byDate.values()].sort((a, b) => a.date < b.date ? -1 : 1);
}
/** Rows to upsert. Past dates keep stored values when the new row has no temperatures. Forecast dates are today and later. Days absent from `incoming` are not deleted. */
function daysToStore(stored, incoming, today) {
	const have = new Map(stored.map((day) => [day.date.slice(0, 10), day]));
	const out = [];
	for (const day of incoming) {
		const date = day.date.slice(0, 10);
		const prev = have.get(date);
		if (!prev) {
			out.push({
				...day,
				date,
				rainChancePct: date < today ? null : day.rainChancePct
			});
			continue;
		}
		if (date >= today) {
			out.push({
				...day,
				date
			});
			continue;
		}
		if (day.tmaxF == null && day.tminF == null && prev.tmaxF != null && prev.tminF != null) continue;
		out.push({
			date,
			tmaxF: day.tmaxF ?? prev.tmaxF,
			tminF: day.tminF ?? prev.tminF,
			precipIn: day.precipIn ?? prev.precipIn,
			et0Mm: day.et0Mm ?? prev.et0Mm,
			humidityPct: day.humidityPct ?? prev.humidityPct,
			rainChancePct: null,
			windMph: day.windMph ?? prev.windMph,
			source: day.tmaxF != null ? day.source : prev.source
		});
	}
	return out;
}
/** Archive backfill. AZMET station days and the daily record for yesterday stay. Today is never written from the archive. */
function archiveDaysToStore(stored, incoming, today) {
	const have = new Map(stored.map((day) => [day.date.slice(0, 10), day]));
	const yesterday = shiftDate(today, -1);
	const out = [];
	for (const day of incoming) {
		const date = day.date.slice(0, 10);
		if (!isDateOnly(date) || date >= today) continue;
		const prev = have.get(date);
		if (prev?.source === "azmet") continue;
		if (date === yesterday && prev && (prev.tmaxF != null || prev.tminF != null || prev.precipIn != null)) continue;
		if (prev && day.tmaxF == null && day.tminF == null && (prev.tmaxF != null || prev.tminF != null)) continue;
		out.push({
			date,
			tmaxF: day.tmaxF ?? prev?.tmaxF ?? null,
			tminF: day.tminF ?? prev?.tminF ?? null,
			precipIn: day.precipIn ?? prev?.precipIn ?? null,
			et0Mm: day.et0Mm ?? prev?.et0Mm ?? null,
			humidityPct: day.humidityPct ?? prev?.humidityPct ?? null,
			rainChancePct: prev?.rainChancePct ?? null,
			windMph: day.windMph ?? prev?.windMph ?? null,
			source: "open-meteo"
		});
	}
	return out;
}
function correctPair(tmax, tmin) {
	let max = tmax;
	let min = tmin;
	if (max != null && min != null && min > max) {
		const swap = max;
		max = min;
		min = swap;
	}
	if (max != null && min != null && max >= 50 && min <= 20 && max - min >= 40) {
		const asF = min * 9 / 5 + 32;
		if (asF < max - 5 && asF >= 25 && asF <= 80) min = Math.round(asF * 10) / 10;
	}
	return {
		tmaxF: max,
		tminF: min
	};
}
function resolveDays(grid, manuals) {
	const byDate = new Map(grid.map((day) => [day.date, day]));
	for (const manual of manuals) byDate.set(manual.date, byDate.get(manual.date) ?? blankGrid(manual.date));
	const manualByDate = new Map(manuals.map((manual) => [manual.date, manual]));
	return [...byDate.values()].sort((a, b) => a.date < b.date ? -1 : 1).map((day) => {
		const manual = manualByDate.get(day.date);
		const temps = correctPair(day.tmaxF, manual?.lowF != null ? manual.lowF : day.tminF);
		return {
			...day,
			tmaxF: temps.tmaxF,
			tminF: temps.tminF,
			precipIn: manual?.rainIn != null ? manual.rainIn : day.precipIn,
			windMph: manual?.windMph != null ? manual.windMph : day.windMph,
			hail: manual?.hail === true,
			note: manual?.note ?? "",
			rainManual: manual?.rainIn != null,
			lowManual: manual?.lowF != null,
			windManual: manual?.windMph != null
		};
	});
}
function blankGrid(date) {
	return {
		date,
		tmaxF: null,
		tminF: null,
		precipIn: null,
		et0Mm: null,
		humidityPct: null,
		rainChancePct: null,
		windMph: null,
		source: "open-meteo"
	};
}
/** Hide chances under 30%. Otherwise round to the nearest 5. */
function rainChanceLabel(pct) {
	if (pct == null || !Number.isFinite(pct) || pct < 30) return null;
	return Math.round(pct / 5) * 5;
}
function forecastStrip(days, today) {
	const byDate = new Map(days.map((day) => [day.date, day]));
	const strip = [];
	for (let i = 0; i < 7; i += 1) {
		const date = shiftDate(today, i);
		const found = byDate.get(date);
		strip.push(found ?? {
			...blankGrid(date),
			hail: false,
			note: "",
			rainManual: false,
			lowManual: false,
			windManual: false
		});
	}
	return strip;
}
/** Label and data for a calendar day: recorded for past, forecast for today/future. */
function dayWeatherForCalendar(date, today, stored) {
	if (date < today) {
		if (!stored || stored.tmaxF == null && stored.tminF == null && (stored.precipIn == null || stored.precipIn === 0)) return {
			label: "No weather recorded",
			temps: {
				tmaxF: null,
				tminF: null
			},
			precipIn: null
		};
		return {
			label: "Recorded",
			temps: {
				tmaxF: stored.tmaxF,
				tminF: stored.tminF
			},
			precipIn: stored.precipIn
		};
	}
	return {
		label: "Forecast",
		temps: {
			tmaxF: stored?.tmaxF ?? null,
			tminF: stored?.tminF ?? null
		},
		precipIn: stored?.precipIn ?? null
	};
}
/** The figures the Home weather card shows. Sample highs and lows stay inside weekStrip. */
function homeForecastView(input) {
	const strip = weekStrip(input.doc, input.days, input.today);
	const todayDay = strip[0];
	const sampleDay = input.doc?.property === "Sample data" && todayDay?.sample === true;
	const pair = !!todayDay && todayDay.tmaxF != null && todayDay.tminF != null && (sampleDay || todayDay.sample !== true);
	return {
		shownF: input.currentF ?? (pair && todayDay ? feltTempF(todayDay.tminF, todayDay.tmaxF, input.hour) : null),
		high: todayDay?.tmaxF ?? null,
		low: todayDay?.tminF ?? null,
		strip,
		sample: strip.some((day) => day.sample)
	};
}
function observedThrough(today, hour) {
	return hour >= 18 ? today : shiftDate(today, -1);
}
function stageOn(date, book) {
	if (book.stageMode !== "auto") return book.stageMode;
	if (book.budBreak && isDateOnly(book.budBreak) && date >= book.budBreak && date < shiftDate(book.budBreak, 21)) return "bud";
	const month = Number(date.slice(5, 7));
	if (month === 12 || month === 1 || month === 2) return "winter";
	if (month === 3) return "bud";
	if (month === 4 || month === 5) return "shoot";
	if (month === 9 || month === 10 || month === 11) return "fall";
	return "season";
}
/** Base 50 °F. Modified form caps the high at 86 and floors the low at 50. Daily value is rounded to 0.1. */
function dailyGdd(tmaxF, tminF, modified) {
	let max = tmaxF;
	let min = tminF;
	if (modified) {
		max = Math.min(max, 86);
		min = Math.max(min, 50);
	}
	return round1(Math.max(0, (max + min) / 2 - 50));
}
function gddStart(year, book) {
	if (book.gddMode === "jan1") return `${year}-01-01`;
	if (book.gddMode === "apr1") return `${year}-04-01`;
	if (!book.budBreak || !isDateOnly(book.budBreak)) return null;
	const date = `${year}-${book.budBreak.slice(5)}`;
	return isDateOnly(date) ? date : `${year}-02-28`;
}
function winklerRegion(total) {
	const n = Math.round(total);
	if (n <= 2500) return "I";
	if (n <= 3e3) return "II";
	if (n <= 3500) return "III";
	if (n <= 4e3) return "IV";
	return "V";
}
function regionText(region) {
	if (region === "I") return "I · up to 2,500";
	if (region === "II") return "II · 2,501–3,000";
	if (region === "III") return "III · 3,001–3,500";
	if (region === "IV") return "IV · 3,501–4,000";
	return "V · over 4,000";
}
function sumGdd(days, start, end, modified) {
	if (!isDateOnly(start) || !isDateOnly(end) || start > end) return null;
	let total = 0;
	let any = false;
	for (const day of days) {
		if (day.date < start || day.date > end) continue;
		const high = validTemp(day.tmaxF);
		const low = validTemp(day.tminF);
		if (high == null || low == null) continue;
		total += dailyGdd(high, low, modified);
		any = true;
	}
	return any ? total : null;
}
function gddReport(days, book, today, hour) {
	const through = observedThrough(today, hour);
	const year = Number(today.slice(0, 4));
	const start = gddStart(year, book);
	const lastStart = start ? shiftYear(start, -1) : null;
	const lastThrough = shiftYear(through, -1);
	const winklerStart = `${year}-04-01`;
	const winklerEnd = through < `${year}-10-31` ? through : `${year}-10-31`;
	const winklerFinal = through >= `${year}-10-31`;
	const lastWinklerStart = `${year - 1}-04-01`;
	year - 1;
	const total = start ? sumGdd(days, start, through, book.gddModified) : null;
	const plain = start ? sumGdd(days, start, through, false) : null;
	const vineUsable = start ? sumGdd(days, start, through, true) : null;
	const lastYear = lastStart ? sumGdd(days, lastStart, lastThrough, book.gddModified) : null;
	const lastYearPlain = lastStart ? sumGdd(days, lastStart, lastThrough, false) : null;
	const lastYearVine = lastStart ? sumGdd(days, lastStart, lastThrough, true) : null;
	const winkler = through >= winklerStart ? sumGdd(days, winklerStart, winklerEnd, true) : null;
	const lastWinklerSame = shiftYear(winklerEnd, -1);
	const lastYearWinkler = sumGdd(days, lastWinklerStart, lastWinklerSame < lastWinklerStart ? lastWinklerStart : lastWinklerSame, true);
	return {
		mode: book.gddMode,
		modified: book.gddModified,
		start,
		through,
		total,
		plain,
		vineUsable,
		lastYear,
		lastYearPlain,
		lastYearVine,
		winkler,
		winklerThrough: through >= winklerStart ? winklerEnd : null,
		winklerFinal,
		lastYearWinkler,
		region: winkler == null ? null : winklerRegion(winkler),
		lastRegion: lastYearWinkler == null ? null : winklerRegion(lastYearWinkler)
	};
}
function wholeGdd(total) {
	if (total == null) return "–";
	return Math.round(total).toLocaleString("en-US");
}
var ALERT_RANK = {
	shutdown: 0,
	"frost-critical": 1,
	"bud-injury": 2,
	"hard-freeze": 3,
	"season-end": 4,
	sunburn: 5,
	"frost-warn": 6,
	monsoon: 7,
	rain: 8
};
function tempPhrase(f, settings) {
	if (!settings || settings.tempUnit === "F") return `${Math.round(f)}°F`;
	return `${Math.round(fToTemp(f, "C"))}°C`;
}
function buildAlerts(days, book, today, hour, settings) {
	const start = shiftDate(today, -1);
	const end = shiftDate(today, 6);
	const alerts = [];
	const t = book.thresholds;
	for (const day of days) {
		if (day.date < start || day.date > end) continue;
		const stage = stageOn(day.date, book);
		const when = day.date < today || day.date === today && hour >= 18 ? "recorded" : "forecast";
		if (day.tminF != null) {
			const low = day.tminF;
			if (stage === "winter" && low <= t.winterHighF) {
				const below = low < t.winterLowF;
				alerts.push({
					id: `bud-injury:${day.date}`,
					kind: "bud-injury",
					level: "critical",
					date: day.date,
					title: "Bud injury risk",
					detail: `${when} low ${tempPhrase(low, settings)} is ${below ? "below" : "in"} the winter band (${Math.round(t.winterLowF)}–${Math.round(t.winterHighF)} °F).`
				});
			} else if (stage === "fall" && low <= t.hardFreezeF) alerts.push({
				id: `hard-freeze:${day.date}`,
				kind: "hard-freeze",
				level: "critical",
				date: day.date,
				title: "Hard freeze",
				detail: `${when} low ${tempPhrase(low, settings)}. At or under ${Math.round(t.hardFreezeF)} °F.`
			});
			else if (stage === "fall" && low <= t.fallEndF) alerts.push({
				id: `season-end:${day.date}`,
				kind: "season-end",
				level: "warn",
				date: day.date,
				title: "Season-ending freeze",
				detail: `${when} low ${tempPhrase(low, settings)}. ${Math.round(t.fallEndF)} °F ends the season.`
			});
			else if (stage === "bud" && low <= t.frostBudF || stage === "shoot" && low <= t.frostShootF) alerts.push({
				id: `frost-critical:${day.date}`,
				kind: "frost-critical",
				level: "critical",
				date: day.date,
				title: stage === "bud" ? "Critical frost at bud break" : "Critical frost at shoots",
				detail: `${when} low ${tempPhrase(low, settings)}.`
			});
			else if (stage !== "winter" && low <= t.frostWarnF) alerts.push({
				id: `frost-warn:${day.date}`,
				kind: "frost-warn",
				level: "warn",
				date: day.date,
				title: "Frost warning",
				detail: `${when} low ${tempPhrase(low, settings)}. Warns at ${Math.round(t.frostWarnF)} °F.`
			});
		}
		if (day.tmaxF != null && day.tmaxF >= t.heatShutdownF) alerts.push({
			id: `shutdown:${day.date}`,
			kind: "shutdown",
			level: "critical",
			date: day.date,
			title: "Heat shutdown",
			detail: `${when} high ${tempPhrase(day.tmaxF, settings)}. At or over ${Math.round(t.heatShutdownF)} °F.`
		});
		else if (day.tmaxF != null && day.tmaxF >= t.heatSunburnF) alerts.push({
			id: `sunburn:${day.date}`,
			kind: "sunburn",
			level: "warn",
			date: day.date,
			title: "Sunburn heat",
			detail: `${when} high ${tempPhrase(day.tmaxF, settings)}. At or over ${Math.round(t.heatSunburnF)} °F.`
		});
		const month = Number(day.date.slice(5, 7));
		const wet = day.precipIn != null && day.precipIn >= .01 || rainChanceLabel(day.rainChancePct) != null;
		if (month >= 7 && month <= 9 && day.humidityPct != null && day.humidityPct >= t.monsoonRhPct && wet) alerts.push({
			id: `monsoon:${day.date}`,
			kind: "monsoon",
			level: "warn",
			date: day.date,
			title: "Monsoon day",
			detail: `Humidity ${Math.round(day.humidityPct)}% with rain. Mildew and rot risk.`
		});
		const chance = rainChanceLabel(day.rainChancePct);
		const heavy = day.precipIn != null && day.precipIn >= t.rainIn;
		if (heavy || chance != null && chance >= t.rainChancePct) {
			const amount = heavy ? `${day.precipIn.toFixed(2)} in ${when}` : `${chance}% chance`;
			alerts.push({
				id: `rain:${day.date}`,
				kind: "rain",
				level: "info",
				date: day.date,
				title: "Rain",
				detail: amount
			});
		}
	}
	const best = /* @__PURE__ */ new Map();
	for (const alert of alerts) {
		const prev = best.get(alert.kind);
		if (!prev || alert.date < prev.date) best.set(alert.kind, alert);
	}
	return [...best.values()].sort((a, b) => ALERT_RANK[a.kind] - ALERT_RANK[b.kind] || (a.date < b.date ? -1 : 1));
}
/** Humidity-with-rain line for the Weather page. Off unless a light alert is on. Never for Home. */
function lightRiskLine(days, book, today, hour) {
	if (book.lightAlerts?.mildew !== true && book.lightAlerts?.botrytis !== true) return null;
	const hit = buildAlerts(days, book, today, hour).find((alert) => alert.kind === "monsoon");
	return hit ? hit.detail : null;
}
function frostEvents(days, book, today, hour) {
	const through = observedThrough(today, hour);
	const events = [];
	const notes = new Map(book.frostNotes.map((note) => [note.date, note.note]));
	for (const day of days) {
		if (day.date > through || day.tminF == null) continue;
		const stage = stageOn(day.date, book);
		const low = day.tminF;
		const t = book.thresholds;
		let kind = null;
		let title = "";
		if (stage === "winter" && low <= t.winterHighF) {
			kind = "bud-injury";
			title = "Bud injury";
		} else if (stage === "fall" && low <= t.hardFreezeF) {
			kind = "hard-freeze";
			title = "Hard freeze";
		} else if (stage === "fall" && low <= t.fallEndF) {
			kind = "season-end";
			title = "Season-ending freeze";
		} else if (stage === "bud" && low <= t.frostBudF) {
			kind = "frost-critical";
			title = "Critical at bud break";
		} else if (stage === "shoot" && low <= t.frostShootF) {
			kind = "frost-critical";
			title = "Critical at shoots";
		} else if (stage !== "winter" && low <= t.frostWarnF) {
			kind = "frost-warn";
			title = "Frost";
		}
		if (!kind) continue;
		events.push({
			date: day.date,
			lowF: low,
			kind,
			title,
			note: notes.get(day.date) ?? ""
		});
	}
	return events.sort((a, b) => a.date < b.date ? 1 : -1);
}
/** Daily stand-in when hourly temperatures are not stored. Capped at moderate. */
function diseasePressure(days, today, hour) {
	const through = observedThrough(today, hour);
	const start = shiftDate(through, -6);
	const window = days.filter((day) => day.date >= start && day.date <= through);
	if (window.length === 0) return {
		powdery: "unknown",
		powderyDetail: "No stored days yet.",
		downy: "unknown",
		downyDetail: "No stored days yet."
	};
	let mild = 0;
	let scored = 0;
	let hot = false;
	let missing = false;
	for (const day of window) {
		if (day.tmaxF == null || day.tminF == null) {
			missing = true;
			continue;
		}
		scored += 1;
		if (day.tmaxF >= 95) {
			hot = true;
			continue;
		}
		const mean = (day.tmaxF + day.tminF) / 2;
		if (mean >= 70 && mean <= 85) mild += 1;
	}
	let powdery = scored === 0 ? "unknown" : mild >= 3 && !hot ? "moderate" : mild >= 1 && !hot ? "low" : "low";
	if (hot) powdery = "low";
	const powderyDetail = scored === 0 ? "High and low were missing, so powdery was not scored." : hot ? "Low confidence. A high near or above 95 °F suppresses powdery mildew. Daily data only, not hours at 70–85 °F." : `Low confidence. ${mild} of ${scored} days averaged 70–85 °F. Capped at moderate without hourly counts.`;
	let downy = "low";
	let wetDay = null;
	let sawRain = false;
	for (const day of window) {
		if (day.precipIn == null) {
			missing = true;
			continue;
		}
		if (day.precipIn >= .05) sawRain = true;
		const warm = day.tminF != null && day.tminF >= 50;
		if (day.precipIn >= .05 && warm) wetDay = day;
	}
	if (wetDay) downy = "moderate";
	const downyDetail = wetDay ? `Low confidence. ${formatDay(wetDay.date)} had ${wetDay.precipIn?.toFixed(2)} in. Downy needs rain or leaf wetness. Capped at moderate without hourly wetness.` : sawRain ? "Rain fell, but the nights were cool. Low confidence without leaf-wetness hours." : missing ? "Low confidence. Rain was missing on some days, so downy stays low." : "No rain in the last 7 days. Downy needs rain or leaf wetness.";
	return {
		powdery,
		powderyDetail,
		downy,
		downyDetail
	};
}
function bookDays(days, year, today, hour) {
	const hiddenToday = hour < 18 && today.startsWith(String(year));
	return {
		included: days.filter((day) => {
			if (!day.date.startsWith(`${year}-`)) return false;
			if (day.date > today) return false;
			if (hiddenToday && day.date === today) return false;
			return true;
		}),
		hiddenToday
	};
}
function extreme(days, pick) {
	let best = null;
	for (const day of days) {
		const f = validTemp(pick === "hot" ? day.tmaxF : day.tminF);
		if (f == null) continue;
		if (!best || (pick === "hot" ? f > best.f : f < best.f) || f === best.f && day.date < best.date) best = {
			date: day.date,
			f
		};
	}
	return best;
}
function yearStats(days, year, today, hour) {
	const { included, hiddenToday } = bookDays(days, year, today, hour);
	const months = [];
	for (let month = 1; month <= 12; month += 1) {
		const key = `${year}-${String(month).padStart(2, "0")}`;
		const rows = included.filter((day) => day.date.startsWith(key));
		if (rows.length === 0) continue;
		let rainIn = 0;
		let wetDays = 0;
		for (const day of rows) {
			const precip = validPrecip(day.precipIn);
			if (precip == null) continue;
			rainIn += precip;
			if (precip >= .01) wetDays += 1;
		}
		months.push({
			month,
			label: MONTHS[month - 1],
			days: rows,
			hottest: extreme(rows, "hot"),
			coldest: extreme(rows, "cold"),
			rainIn,
			wetDays
		});
	}
	let rainIn = 0;
	let wetDays = 0;
	for (const day of included) {
		const precip = validPrecip(day.precipIn);
		if (precip == null) continue;
		rainIn += precip;
		if (precip >= .01) wetDays += 1;
	}
	let axisMin = 15;
	let axisMax = 115;
	for (const day of included) {
		const low = validTemp(day.tminF);
		const high = validTemp(day.tmaxF);
		if (low != null) axisMin = Math.min(axisMin, Math.floor(low));
		if (high != null) axisMax = Math.max(axisMax, Math.ceil(high));
	}
	return {
		year,
		months,
		hottest: extreme(included, "hot"),
		coldest: extreme(included, "cold"),
		rainIn,
		wetDays,
		axisMin,
		axisMax,
		hiddenToday
	};
}
function toWaterDays(days) {
	return days.map((day) => ({
		date: day.date,
		et0Mm: day.et0Mm,
		precipMm: day.precipIn == null ? null : day.precipIn * 25.4
	}));
}
function showTemp(f, unit, digits = 0) {
	if (f == null || !Number.isFinite(f)) return "–";
	const shown = fToTemp(f, unit);
	const factor = 10 ** digits;
	return `${(Math.round(shown * factor) / factor).toFixed(digits)}°`;
}
/** Quiet Arizona stand-in when the archive has no day. Not written over a stored row. */
function sampleArizonaDay(iso) {
	const month = Number(iso.slice(5, 7));
	const day = Number(iso.slice(8, 10));
	const year = Number(iso.slice(0, 4));
	const doy = Math.max(0, Math.round((Date.UTC(year, month - 1, day) - Date.UTC(year, 0, 1)) / 864e5));
	const wave = Math.sin((doy - 109) / 365 * Math.PI * 2);
	const wobble = (day * 3 + month * 5 + year % 7) % 7 - 3;
	const high = Math.round(78 + wave * 16 + wobble);
	const low = Math.round(high - 30 + (day + month) % 5 - 2);
	const monsoon = month >= 7 && month <= 9 && [
		3,
		7,
		12,
		16,
		21,
		28
	].includes(day);
	const winter = (month === 12 || month <= 2) && day % 11 === 0;
	let precip = 0;
	if (monsoon) precip = Math.round((.18 + day % 5 * .1) * 100) / 100;
	else if (winter) precip = .08;
	return {
		tminF: low,
		tmaxF: high,
		precipIn: precip
	};
}
/** The next 7 days. Synthetic highs and lows exist only on a Sample data field. */
function weekStrip(doc, days, today) {
	const sampleField = doc?.property === "Sample data";
	return forecastStrip(days, today).map((day) => {
		if (day.tmaxF != null && day.tminF != null) return {
			...day,
			sample: false
		};
		if (sampleField && day.tmaxF == null && day.tminF == null) {
			const sample = sampleArizonaDay(day.date);
			return {
				...day,
				tmaxF: sample.tmaxF,
				tminF: sample.tminF,
				precipIn: day.precipIn ?? sample.precipIn,
				rainChancePct: day.rainChancePct ?? (sample.precipIn >= .05 ? 60 : 0),
				sample: true
			};
		}
		return {
			...day,
			sample: false
		};
	});
}
/** One line under Today when a real field has no stored highs or lows. Null when the strip has numbers. */
function weatherEmptyLine(doc, days, note, signedIn) {
	if (!doc || doc.property === "Sample data") return null;
	if (days.some((day) => day.tmaxF != null || day.tminF != null)) return null;
	if (!signedIn) return "Sign in to load weather.";
	const zip = (doc.weatherZip ?? "").trim();
	const stationed = !!doc.weatherPoint && doc.weatherPoint.kind !== "grid";
	if (doc.lat == null && doc.lon == null && !zip && !stationed) return "Add a ZIP or station in Edit field.";
	return note.trim() || null;
}
function feltTempF(low, high, hour) {
	const lift = hour < 6 || hour >= 21 ? .15 : hour < 10 ? .4 : hour < 16 ? .85 : .45;
	return Math.round(low + (high - low) * lift);
}
/** Calendar year, or Jul–Jun named by the start year south of the equator. Same cut as seasonOf. */
function seasonYear(date, lat) {
	const year = Number(date.slice(0, 4));
	if (typeof lat === "number" && lat < 0) return Number(date.slice(5, 7)) >= 7 ? year : year - 1;
	return year;
}
function daysBetween(from, to) {
	const [y, m, d] = from.split("-").map(Number);
	const [y2, m2, d2] = to.split("-").map(Number);
	return Math.round((Date.UTC(y2, m2 - 1, d2) - Date.UTC(y, m - 1, d)) / 864e5);
}
/** Northern spring ends at Jul 1. South of the equator the season is mirrored, so the cut is Jan 1. */
function seasonWindow(season, lat) {
	if (typeof lat === "number" && lat < 0) return {
		start: `${season}-07-01`,
		end: `${season + 1}-06-30`,
		cut: `${season + 1}-01-01`
	};
	return {
		start: `${season}-01-01`,
		end: `${season}-12-31`,
		cut: `${season}-07-01`
	};
}
var SHORT_MONTHS = [
	"Jan",
	"Feb",
	"Mar",
	"Apr",
	"May",
	"Jun",
	"Jul",
	"Aug",
	"Sep",
	"Oct",
	"Nov",
	"Dec"
];
/** One tag. Freeze, then Frost, then Hot, then Wet. No wind tag. */
function catchTag(day, thresholds) {
	if (day.tminF != null && day.tminF <= thresholds.hardFreezeF) return "Freeze";
	if (day.tminF != null && day.tminF <= thresholds.frostWarnF) return "Frost";
	if (day.tmaxF != null && day.tmaxF >= thresholds.heatSunburnF) return "Hot";
	if (day.precipIn != null && day.precipIn >= thresholds.rainIn) return "Wet";
	return null;
}
function catchDayName(date) {
	const [y, m, d] = date.split("-").map(Number);
	return `${WEEKDAYS$1[new Date(Date.UTC(y, m - 1, d)).getUTCDay()] ?? ""} ${d}`;
}
/** Last N archived days, newest first. A day the archive does not have stays missing. No sample fill. */
function lookWindow(days, today, span, thresholds, point) {
	const byDate = new Map(days.map((day) => [day.date.slice(0, 10), day]));
	const rows = [];
	let rain = 0;
	let rainAny = false;
	let gauge = false;
	let et0 = 0;
	let etAny = false;
	let coldest = null;
	let scaleMin = null;
	let scaleMax = null;
	for (let i = 0; i < span; i += 1) {
		const date = shiftDate(today, -i);
		const found = byDate.get(date);
		if (!found) {
			rows.push({
				date,
				missing: true,
				tminF: null,
				tmaxF: null,
				precipIn: null,
				tag: null
			});
			continue;
		}
		if (found.rainManual) gauge = true;
		const precip = validPrecip(found.precipIn);
		if (precip != null) {
			rain += precip;
			rainAny = true;
		}
		if (found.et0Mm != null) {
			et0 += found.et0Mm;
			etAny = true;
		}
		if (found.tminF != null && (coldest == null || found.tminF < coldest.f)) coldest = {
			date,
			f: found.tminF
		};
		if (found.tminF != null && found.tmaxF != null) {
			scaleMin = scaleMin == null ? found.tminF : Math.min(scaleMin, found.tminF);
			scaleMax = scaleMax == null ? found.tmaxF : Math.max(scaleMax, found.tmaxF);
		}
		rows.push({
			date,
			missing: false,
			tminF: found.tminF,
			tmaxF: found.tmaxF,
			precipIn: found.precipIn,
			tag: catchTag(found, thresholds)
		});
	}
	const stationed = point?.kind === "azmet" || point?.kind === "asos";
	return {
		span,
		rainIn: rainAny ? rain : null,
		rainFrom: gauge ? "gauge" : "area",
		waterIn: etAny ? et0 / MM_PER_IN : null,
		waterFrom: stationed ? "station" : "area",
		coldest,
		scaleMin,
		scaleMax,
		rows
	};
}
function weatherSourceChip(point) {
	if (point?.kind === "azmet") return {
		station: true,
		name: azmetById(point.id)?.name || "Station"
	};
	if (point?.kind === "asos") return {
		station: true,
		name: point.name || "Station"
	};
	return {
		station: false,
		name: "Area"
	};
}
function monthDayLabel(date) {
	const month = Number(date.slice(5, 7));
	const day = Number(date.slice(8, 10));
	return `${SHORT_MONTHS[month - 1] ?? ""} ${day}`;
}
function markSeason(days, phenology, thresholds, season, through, lat) {
	const bounds = seasonWindow(season, lat);
	const end = through < bounds.end ? through : bounds.end;
	let springFreeze = null;
	let fallFreeze = null;
	let hotDays = null;
	let rainIn = null;
	let rain = 0;
	for (const day of days) {
		const date = day.date.slice(0, 10);
		if (date < bounds.start || date > end) continue;
		const low = validTemp(day.tminF);
		const high = validTemp(day.tmaxF);
		if (low != null && low <= thresholds.hardFreezeF && date < bounds.cut) {
			if (springFreeze == null || date > springFreeze) springFreeze = date;
		}
		if (low != null && low <= thresholds.fallEndF && date >= bounds.cut) {
			if (fallFreeze == null || date < fallFreeze) fallFreeze = date;
		}
		if (high != null) hotDays = (hotDays ?? 0) + (high >= thresholds.heatSunburnF ? 1 : 0);
		const precip = validPrecip(day.precipIn);
		if (precip != null) {
			rain += precip;
			rainIn = rain;
		}
	}
	let budbreak = null;
	for (const entry of phenology) {
		if (entry.kind !== "budbreak" || !isDateOnly(entry.date)) continue;
		if (seasonYear(entry.date, lat) !== season) continue;
		if (entry.date > through) continue;
		if (budbreak == null || entry.date < budbreak) budbreak = entry.date;
	}
	return {
		season,
		springFreeze,
		budbreak,
		hotDays,
		rainIn,
		fallFreeze
	};
}
function cumulativeLine(days, start, end, modified) {
	if (!isDateOnly(start) || !isDateOnly(end) || start > end) return [];
	const byDate = new Map(days.map((day) => [day.date.slice(0, 10), day]));
	const line = [];
	let total = 0;
	let any = false;
	let date = start;
	let guard = 0;
	while (date <= end && guard < 400) {
		const day = byDate.get(date);
		const high = validTemp(day?.tmaxF ?? null);
		const low = validTemp(day?.tminF ?? null);
		if (high != null && low != null) {
			total += dailyGdd(high, low, modified);
			any = true;
		}
		if (any) line.push({
			index: daysBetween(start, date),
			total
		});
		date = shiftDate(date, 1);
		guard += 1;
	}
	return line;
}
function monthTicks(start, end) {
	const ticks = [];
	let date = start;
	let guard = 0;
	while (date <= end && guard < 400) {
		if (date === start || date.slice(8, 10) === "01") {
			const month = Number(date.slice(5, 7));
			ticks.push({
				index: daysBetween(start, date),
				label: SHORT_MONTHS[month - 1] ?? ""
			});
		}
		date = shiftDate(date, 1);
		guard += 1;
	}
	return ticks;
}
function catchupNote(ahead, budbreakDelta) {
	const parts = [];
	if (ahead != null && ahead !== 0) {
		const n = Math.abs(ahead).toLocaleString("en-US");
		parts.push(`${n} ${ahead > 0 ? "ahead of" : "behind"} last year.`);
	}
	if (budbreakDelta != null && budbreakDelta !== 0) {
		const n = Math.abs(budbreakDelta);
		parts.push(`Budbreak came ${n} ${n === 1 ? "day" : "days"} ${budbreakDelta < 0 ? "earlier" : "later"}.`);
	}
	return parts.length ? parts.join(" ") : null;
}
/** This season against last. Heat units are gddReport. Freezes use the Jul 1 cut (Jan 1 south). */
function seasonCatchup(days, book, phenology, today, hour, lat) {
	const through = observedThrough(today, hour);
	const season = seasonYear(today, lat);
	const lastThrough = shiftYear(through, -1);
	const report = gddReport(days, book, today, hour);
	const hotAt = Math.round(book.thresholds.heatSunburnF);
	const since = report.start ? monthDayLabel(report.start) : "";
	const current = markSeason(days, phenology, book.thresholds, season, through, lat);
	const previous = markSeason(days, phenology, book.thresholds, season - 1, lastThrough, lat);
	const roundedNow = report.total == null ? null : Math.round(report.total);
	const roundedThen = report.lastYear == null ? null : Math.round(report.lastYear);
	const ahead = roundedNow == null || roundedThen == null ? null : roundedNow - roundedThen;
	const budbreakDelta = current.budbreak && previous.budbreak ? daysBetween(shiftYear(previous.budbreak, 1), current.budbreak) : null;
	const thisYear = Number(today.slice(0, 4));
	const start = report.start;
	const lastStart = start ? shiftYear(start, -1) : null;
	return {
		hotLabel: `Days ${hotAt}° or more`,
		heatLabel: since ? `Heat units since ${since}` : "Heat units",
		since,
		ahead,
		budbreakDelta,
		note: catchupNote(ahead, budbreakDelta),
		thisSeason: {
			...current,
			heat: report.total
		},
		lastSeason: {
			...previous,
			heat: report.lastYear
		},
		span: start && start <= through ? daysBetween(start, through) : 0,
		ticks: start && start <= through ? monthTicks(start, through) : [],
		thisLine: start ? cumulativeLine(days, start, through, book.gddModified) : [],
		lastLine: lastStart ? cumulativeLine(days, lastStart, lastThrough, book.gddModified) : [],
		thisYear,
		lastYear: thisYear - 1
	};
}
/** Counts for the archive rows. Frost nights plus days at or over the heat threshold, one count per date. */
function recordLinks(days, book, today, hour) {
	const through = observedThrough(today, hour);
	let since = null;
	let count = 0;
	const dates = /* @__PURE__ */ new Set();
	for (const day of days) {
		const date = day.date.slice(0, 10);
		if (date > today) continue;
		count += 1;
		if (since == null || date < since) since = date;
		if (date <= through && day.tmaxF != null && day.tmaxF >= book.thresholds.heatSunburnF) dates.add(date);
	}
	for (const event of frostEvents(days, book, today, hour)) dates.add(event.date);
	return {
		since,
		days: count,
		frostHeat: dates.size
	};
}
/** Same empty states as weatherEmptyLine, except Field setup is where a ZIP or station is added. */
function weatherPageLine(doc, days, note, signedIn) {
	const line = weatherEmptyLine(doc, days, note, signedIn);
	if (line === "Add a ZIP or station in Edit field.") return "Add a ZIP or station in Field setup.";
	return line;
}
/** True when a weather fetch should proceed. Session is irrelevant. */
function weatherFetchAllowed(args) {
	if (args.property === "Sample data") return false;
	if (!args.online) return false;
	if (!args.hasLocation) return false;
	return true;
}
var KC_KEYS$1 = [
	"dormant",
	"bud",
	"shoot",
	"bloom",
	"veraison",
	"ripening",
	"post"
];
var PHENO_LABEL = {
	budbreak: "Bud break",
	bloom: "Bloom",
	set: "Fruit set",
	veraison: "Veraison",
	harvest: "Harvest"
};
var SCALE_LINES = [
	"0 — none",
	"1 — trace, a few spots and hard to find",
	"2 — light, easy to find, little effect on the crop",
	"3 — moderate, many leaves or clusters",
	"4 — severe, most of the canopy or the crop"
];
function defaultTargets(berry, style) {
	if (style === "sparkling") return {
		brixLo: 17,
		brixHi: 19,
		phLo: null,
		phHi: null,
		taLo: 8,
		taHi: 10
	};
	if (berry === "white") return {
		brixLo: 20,
		brixHi: 23,
		phLo: 3.1,
		phHi: 3.4,
		taLo: 7,
		taHi: 9
	};
	return {
		brixLo: 23,
		brixHi: 26,
		phLo: 3.4,
		phHi: 3.6,
		taLo: 6,
		taHi: 8
	};
}
function freshVarietal(input) {
	const berry = input.berry === "white" ? "white" : "red";
	const style = input.style === "sparkling" ? "sparkling" : "still";
	return {
		id: input.id,
		name: input.name.trim(),
		color: mapColor(input.color),
		berry,
		use: input.use === "table" ? "table" : "wine",
		style,
		clone: "",
		rootstock: "",
		yearPlanted: null,
		trellis: "",
		notes: "",
		deletedAt: null,
		targets: defaultTargets(berry, style),
		kc: {},
		harvestFrom: "",
		harvestTo: "",
		harvestComplete: false
	};
}
function mapColor(color) {
	return MAP_COLORS.includes(color) ? color : MAP_COLORS[0];
}
function num$1(value) {
	return typeof value === "number" && Number.isFinite(value) ? value : null;
}
function optBand(value, lo, hi) {
	const n = num$1(value);
	if (n == null || n < lo || n > hi) return null;
	return n;
}
function normalizeVarietal(raw) {
	if (!raw || typeof raw.id !== "string" || !raw.id) return null;
	const berry = raw.berry === "white" ? "white" : "red";
	const style = raw.style === "sparkling" ? "sparkling" : "still";
	const use = raw.use === "table" ? "table" : "wine";
	const targets = readTargets(raw.targets, berry, style);
	const kc = {};
	if (raw.kc && typeof raw.kc === "object") for (const key of KC_KEYS$1) {
		const value = raw.kc[key];
		if (typeof value === "number" && value >= 0 && value <= 1.5) kc[key] = value;
	}
	const from = typeof raw.harvestFrom === "string" && isMonthDay(raw.harvestFrom) ? raw.harvestFrom : "";
	const to = typeof raw.harvestTo === "string" && isMonthDay(raw.harvestTo) ? raw.harvestTo : "";
	const year = num$1(raw.yearPlanted);
	const plantedCap = seasonOf((/* @__PURE__ */ new Date()).toISOString().slice(0, 10), null);
	const emitters = num$1(raw.emitters);
	const gph = num$1(raw.gph);
	const trellisKind = readTrellisKind(raw.trellisKind);
	const shadeReadings = readShade(raw.shadeReadings);
	const waterSharePct = readWaterShare(raw.waterSharePct);
	const ageClass = readAgeStamp(raw.ageClass);
	const ageClassHistory = readAgeHistory(raw.ageClassHistory);
	const babyPlan = readBabyPlan(raw.babyPlan);
	const growthCheck = readGrowthMap(raw.growthCheck);
	const blockStage = readBlockStage(raw.blockStage);
	const turnedLive = readTurnedLive(raw.turnedLive);
	const yieldMap = cleanYieldMap(raw.lastYield);
	return {
		id: raw.id.slice(0, 80),
		name: typeof raw.name === "string" ? raw.name.trim().slice(0, 40) : "",
		color: mapColor(typeof raw.color === "string" ? raw.color : ""),
		berry,
		use,
		style,
		clone: text$1(raw.clone, 40),
		rootstock: text$1(raw.rootstock, 40),
		yearPlanted: year != null && yearPlantedInRange(year, plantedCap) ? year : null,
		trellis: text$1(raw.trellis, 40),
		notes: text$1(raw.notes, 500),
		deletedAt: typeof raw.deletedAt === "string" ? raw.deletedAt : null,
		targets,
		kc,
		harvestFrom: from && to ? from : "",
		harvestTo: from && to ? to : "",
		harvestComplete: raw.harvestComplete === true,
		...explicitCropId(raw.cropId) ? { cropId: explicitCropId(raw.cropId) } : {},
		...readStage(raw.stage),
		...emitters != null && Number.isInteger(emitters) && emitters >= 0 && emitters <= 20 ? { emitters } : {},
		...gph != null && gph >= 0 && gph <= 20 ? { gph: Math.round(gph * 100) / 100 } : {},
		...trellisKind ? { trellisKind } : {},
		...shadeReadings ? { shadeReadings } : {},
		...waterSharePct != null ? { waterSharePct } : {},
		...ageClass ? { ageClass } : {},
		...ageClassHistory ? { ageClassHistory } : {},
		...babyPlan ? { babyPlan } : {},
		...growthCheck ? { growthCheck } : {},
		...blockStage ? { blockStage } : {},
		...turnedLive ? { turnedLive } : {},
		...yieldMap ? { lastYield: yieldMap } : {}
	};
}
var TRELLIS_KINDS$1 = [
	"vsp",
	"sprawl",
	"quad",
	"lyre",
	"other"
];
/** Keep a per-season tons map. Junk keys drop. Zero is a real yield. A missing stamp is kept and is older than any dated row. */
function cleanYieldMap(value) {
	if (!value || typeof value !== "object" || Array.isArray(value)) return void 0;
	const out = {};
	for (const [key, item] of Object.entries(value)) {
		if (!/^\d{4}$/.test(key)) continue;
		const year = Number(key);
		if (year < 1900 || year > 2200) continue;
		let tons;
		let savedAt = "";
		if (typeof item === "number") tons = item;
		else if (item && typeof item === "object") {
			tons = item.tons;
			const stamp = item.savedAt;
			if (typeof stamp === "string") savedAt = stamp.trim().slice(0, 40);
		} else continue;
		if (typeof tons !== "number" || !Number.isFinite(tons) || tons < 0) continue;
		out[key] = {
			tons: Math.round(tons * 100) / 100,
			savedAt
		};
	}
	return Object.keys(out).length ? out : void 0;
}
function readTrellisKind(value) {
	return typeof value === "string" && TRELLIS_KINDS$1.includes(value) ? value : void 0;
}
function readShade(value) {
	if (!Array.isArray(value)) return void 0;
	const out = [];
	for (const item of value) {
		if (!item || typeof item !== "object") continue;
		const date = typeof item.date === "string" ? item.date.slice(0, 10) : "";
		const pct = item.pct;
		if (!isDateOnly(date) || typeof pct !== "number" || !Number.isInteger(pct) || pct < 0 || pct > 100) continue;
		out.push({
			date,
			pct
		});
	}
	if (!out.length) return void 0;
	out.sort((a, b) => a.date < b.date ? -1 : a.date > b.date ? 1 : 0);
	return out;
}
/** 100 is the default, so it is stored as absent. */
function readWaterShare(value) {
	if (typeof value !== "number" || !Number.isInteger(value) || value < 10 || value > 99) return void 0;
	return value;
}
/** Shape only. Rail names are checked against the crop pack in ops.ts. */
function readStage(raw) {
	if (!raw || typeof raw !== "object") return {};
	const name = typeof raw.name === "string" ? raw.name.trim() : "";
	const season = num$1(raw.season);
	const setAt = typeof raw.setAt === "string" ? raw.setAt.slice(0, 40) : "";
	if (!name || name.length > 40 || season == null || !Number.isInteger(season) || season < 1900 || season > 2200 || !setAt) return {};
	const display = typeof raw.display === "string" && raw.display.length > 0 && raw.display.length <= 40 ? raw.display : void 0;
	return { stage: {
		name,
		season,
		setAt,
		setBy: raw.setBy === "migration" ? "migration" : "user",
		...display ? { display } : {}
	} };
}
function readTargets(raw, berry, style) {
	const base = defaultTargets(berry, style);
	if (!raw) return base;
	const brixLo = num$1(raw.brixLo);
	const brixHi = num$1(raw.brixHi);
	if (brixLo == null || brixHi == null || brixLo < 0 || brixHi > 40 || brixLo > brixHi) return base;
	let phLo = optBand(raw.phLo, 2, 5);
	let phHi = optBand(raw.phHi, 2, 5);
	if (phLo != null && phHi != null && phLo > phHi) {
		phLo = null;
		phHi = null;
	}
	let taLo = optBand(raw.taLo, 0, 30);
	let taHi = optBand(raw.taHi, 0, 30);
	if (taLo != null && taHi != null && taLo > taHi) {
		taLo = null;
		taHi = null;
	}
	return {
		brixLo,
		brixHi,
		phLo,
		phHi,
		taLo,
		taHi
	};
}
function text$1(value, max) {
	return typeof value === "string" ? value.trim().slice(0, max) : "";
}
function varietalIssues(varietal, others) {
	const name = varietal.name.trim();
	if (!name || name.length > 40) return "Varietal name must be 1 to 40 characters.";
	const key = name.toLowerCase();
	if (others.some((item) => !item.deletedAt && item.id !== varietal.id && item.name.trim().toLowerCase() === key)) return "A varietal already uses that name.";
	if (!MAP_COLORS.includes(varietal.color)) return "Pick one of the map colors.";
	if (varietal.berry !== "red" && varietal.berry !== "white") return "Color is red or white.";
	if (varietal.use !== "wine" && varietal.use !== "table") return "Use is not recognized.";
	if (varietal.style !== "still" && varietal.style !== "sparkling") return "Style is still or sparkling.";
	const band = varietal.targets;
	if (band.brixLo < 0 || band.brixHi > 40 || band.brixLo > band.brixHi) return "Brix targets sit between 0 and 40, low then high.";
	if (band.phLo != null && band.phHi != null && band.phLo > band.phHi) return "pH targets need the low before the high.";
	if (band.taLo != null && band.taHi != null && band.taLo > band.taHi) return "TA targets need the low before the high.";
	if (varietal.harvestFrom === "" !== (varietal.harvestTo === "")) return "Set both ends of the harvest window, or leave both empty.";
	if (varietal.harvestFrom && !isMonthDay(varietal.harvestFrom)) return "Harvest window needs a real month and day.";
	if (varietal.harvestTo && !isMonthDay(varietal.harvestTo)) return "Harvest window needs a real month and day.";
	const plantedCap = seasonOf((/* @__PURE__ */ new Date()).toISOString().slice(0, 10), null);
	if (varietal.yearPlanted != null && !yearPlantedInRange(varietal.yearPlanted, plantedCap)) return `Year planted is a year from 1900 to ${plantedCap}, or blank.`;
	for (const keyName of KC_KEYS$1) {
		const value = varietal.kc[keyName];
		if (value == null) continue;
		if (value < 0 || value > 1.5) return "A Kc override must be from 0 to 1.5.";
	}
	if (varietal.notes.length > 500) return "Keep varietal notes under 500 characters.";
	if (varietal.emitters != null && (!Number.isInteger(varietal.emitters) || varietal.emitters < 0 || varietal.emitters > 20)) return "Drippers per vine are a whole number from 0 to 20.";
	if (varietal.gph != null && (varietal.gph < 0 || varietal.gph > 20)) return "Dripper flow is from 0 to 20 gallons per hour.";
	return null;
}
function brixOf(tenths) {
	return tenths / 10;
}
/** A sample that can be shown or averaged as Brix. Null Brix is skipped, never treated as 0. */
function hasBrix(sample) {
	return typeof sample.brixTenths === "number" && Number.isInteger(sample.brixTenths);
}
function tenthsFromBrix(value) {
	if (!Number.isFinite(value) || value < 0 || value > 40) return null;
	const tenths = Math.round(value * 10);
	if (tenths < 0 || tenths > 400) return null;
	return tenths;
}
/** 10–30 when every point sits in that band. Otherwise min−1 through max+1, clamped to 0–40. */
function brixAxis(values) {
	if (values.length === 0) return {
		lo: 10,
		hi: 30
	};
	const min = Math.min(...values);
	const max = Math.max(...values);
	if (min >= 10 && max <= 30) return {
		lo: 10,
		hi: 30
	};
	const lo = Math.max(0, Math.floor((min - 1) * 10) / 10);
	const hi = Math.min(40, Math.ceil((max + 1) * 10) / 10);
	return hi > lo ? {
		lo,
		hi
	} : {
		lo: 10,
		hi: 30
	};
}
/** Latest reading per varietal inside the 14 days ending on the newest sample. Weighted by planted vines. */
function fieldBrixAverage(doc, today) {
	const eligible = doc.ripeness.filter((sample) => sample.varietalId && sample.date <= today).filter(hasBrix);
	if (eligible.length === 0) return null;
	const end = eligible.reduce((max, sample) => sample.date > max ? sample.date : max, eligible[0].date);
	const start = addDays(end, -13);
	const inWindow = eligible.filter((sample) => sample.date >= start && sample.date <= end);
	const latest = /* @__PURE__ */ new Map();
	for (const sample of inWindow) {
		const prev = latest.get(sample.varietalId);
		if (!prev || sample.date > prev.date) latest.set(sample.varietalId, sample);
	}
	let weighted = 0;
	let vines = 0;
	let from = end;
	let to = start;
	for (const sample of latest.values()) {
		const planted = vinesOnVarietal(doc, sample.varietalId).planted;
		if (planted <= 0) continue;
		weighted += planted * brixOf(sample.brixTenths);
		vines += planted;
		if (sample.date < from) from = sample.date;
		if (sample.date > to) to = sample.date;
	}
	if (vines <= 0) return null;
	return {
		brix: weighted / vines,
		from,
		to,
		vines
	};
}
/** Linear trend over this varietal's samples in the last 45 days. Target is the low end of the band. */
function daysToTarget(samples, varietalId, targetLo, targetHi, today) {
	const start = addDays(today, -45);
	const rows = samples.filter((sample) => sample.varietalId === varietalId && sample.date >= start && sample.date <= today).filter(hasBrix).sort((a, b) => a.date < b.date ? -1 : 1);
	if (rows.length === 0) return { kind: "need" };
	const latest = brixOf(rows[rows.length - 1].brixTenths);
	if (latest >= targetLo && latest <= targetHi) return { kind: "in" };
	if (latest > targetHi) return { kind: "past" };
	if (rows.length < 2) return { kind: "need" };
	const first = rows[0].date;
	let sx = 0;
	let sy = 0;
	let sxx = 0;
	let sxy = 0;
	for (const row of rows) {
		const x = daySpan(first, row.date);
		const y = brixOf(row.brixTenths);
		sx += x;
		sy += y;
		sxx += x * x;
		sxy += x * y;
	}
	const n = rows.length;
	const denom = n * sxx - sx * sx;
	if (denom === 0) return {
		kind: "flat",
		rate: 0
	};
	const rate = (n * sxy - sx * sy) / denom;
	if (rate <= 0) return {
		kind: "flat",
		rate
	};
	const days = Math.round((targetLo - latest) / rate);
	if (days > 120) return {
		kind: "days",
		days: 120,
		rate
	};
	return {
		kind: "days",
		days: Math.max(0, days),
		rate
	};
}
function plantedSnapshot(doc, varietalId) {
	const vines = varietalId ? vinesOnVarietal(doc, varietalId).planted : plantedInField(doc);
	if (!varietalId) return {
		acres: planAcres(doc),
		vines
	};
	return {
		acres: vines * cellAcres(doc.vineFt, doc.rowFt),
		vines
	};
}
function plantedInField(doc) {
	let vines = 0;
	for (let r = 1; r <= doc.rows; r += 1) {
		const edge = doc.edges[r - 1];
		for (let v = 1; v <= doc.vinesPerRow; v += 1) {
			if (!edge || !inField(edge, v)) continue;
			if (isPlanted(doc.states[cellIndex(doc.vinesPerRow, r, v)] ?? "vacant")) vines += 1;
		}
	}
	return vines;
}
function harvestRates(record) {
	return {
		tonsPerAcre: record.plantedAcres > 0 ? record.tons / record.plantedAcres : null,
		lbPerVine: record.plantedVines > 0 ? record.tons * 2e3 / record.plantedVines : null
	};
}
function phenoIssues(doc, entry) {
	if (!entry?.id || entry.id.length > 80) return "That phenology note is missing an id.";
	if (!PHENO_KINDS.includes(entry.kind)) return "Pick bud break, bloom, set, veraison, or harvest.";
	if (!isDateOnly(entry.date)) return "Pick a real date.";
	if ((entry.note ?? "").length > 200) return "Keep the note under 200 characters.";
	if (!doc.varietals.some((item) => item.id === entry.varietalId && !item.deletedAt)) return "Phenology needs a varietal.";
	return null;
}
function sampleIssues(doc, sample) {
	if (!sample?.id || sample.id.length > 80) return "That sample is missing an id.";
	if (!isDateOnly(sample.date)) return "Pick a real date.";
	const harvest = (sample.method ?? "").trim() === "harvest";
	if (sample.brixTenths == null) {
		if (!harvest) return "Brix is 0 to 40, stored to a tenth.";
	} else if (!Number.isInteger(sample.brixTenths) || sample.brixTenths < 0 || sample.brixTenths > 400) return "Brix is 0 to 40, stored to a tenth.";
	if (sample.ph != null && (sample.ph < 2 || sample.ph > 5)) return "pH must be from 2 to 5.";
	if (sample.ta != null && (sample.ta < 0 || sample.ta > 30)) return "TA must be from 0 to 30 g/L.";
	if (sample.berries != null && (!Number.isInteger(sample.berries) || sample.berries < 1 || sample.berries > 1e3)) return "Berry count is a whole number from 1 to 1,000, or blank.";
	if ((sample.method ?? "").trim().length > 40) return "Keep the sample method under 40 characters.";
	if (sample.varietalId && !doc.varietals.some((item) => item.id === sample.varietalId && !item.deletedAt)) return "That varietal is not on the field.";
	return null;
}
function harvestIssues(doc, record) {
	if (!record?.id || record.id.length > 80) return "That harvest record is missing an id.";
	if (!isDateOnly(record.date)) return "Pick a real date.";
	if (!Number.isFinite(record.tons) || record.tons <= 0 || record.tons > 1e4) return "Tons must be above 0 and at most 10,000.";
	if (!Number.isFinite(record.plantedAcres) || record.plantedAcres < 0) return "Planted acres are missing.";
	if (!Number.isInteger(record.plantedVines) || record.plantedVines < 0) return "Planted vine count is missing.";
	if ((record.note ?? "").length > 500) return "Keep the note under 500 characters.";
	if (record.brixTenths != null && (!Number.isInteger(record.brixTenths) || record.brixTenths < 0 || record.brixTenths > 400)) return "Brix is 0 to 40, stored to a tenth.";
	if (record.varietalId && !doc.varietals.some((item) => item.id === record.varietalId && !item.deletedAt)) return "That varietal is not on the field.";
	return null;
}
var PEST_IDS = new Set(PESTS.map((item) => item[0]));
function scoutIssues(doc, log) {
	if (!log?.id || log.id.length > 80) return "That log is missing an id.";
	if (![
		"watch",
		"disease",
		"frost",
		"replant",
		"event"
	].includes(log.kind)) return "Pick a log type.";
	if (!isDateOnly(log.date)) return "Pick a real date.";
	if ((log.note ?? "").length > 500) return "Keep the note under 500 characters.";
	if (log.scope === "varietal" && !doc.varietals.some((item) => item.id === log.varietalId && !item.deletedAt)) return "Pick a varietal.";
	if (log.scope === "valve" && !doc.valves.some((item) => item.id === log.valveId && !item.deletedAt)) return "Pick a valve.";
	if (log.scope === "vines") {
		if (!Array.isArray(log.cells) || log.cells.length === 0) return "Mark or box vines before attaching the log.";
		if (log.cells.length > 2e3) return "Attach a smaller set of vines.";
		const seen = /* @__PURE__ */ new Set();
		for (const cell of log.cells) {
			if (!Number.isInteger(cell.r) || !Number.isInteger(cell.v) || cell.r < 1 || cell.v < 1 || cell.r > doc.rows || cell.v > doc.vinesPerRow) return "A vine on this log is off the map.";
			const key = `${cell.r}:${cell.v}`;
			if (seen.has(key)) return "The same vine is on this log twice.";
			seen.add(key);
		}
	}
	if (!Array.isArray(log.photos) || log.photos.length > 2) return "Two photos at most.";
	for (const photo of log.photos) if (typeof photo !== "string" || !photo.startsWith("data:image/jpeg;base64,") || photo.length > 18e4) return "A photo has to be a small JPEG.";
	if (log.kind === "disease") {
		if (!PEST_IDS.has(log.pest)) return "Pick a disease or pest.";
		if (log.pest === "other" && !log.pestOther.trim()) return "Name the other disease or pest.";
		if (log.pestOther.length > 80) return "Keep the other name under 80 characters.";
		if (log.severityMode === "percent") {
			if (log.incidencePct == null || log.incidencePct < 0 || log.incidencePct > 100) return "Incidence is 0 to 100%.";
			if (log.severityPct == null || log.severityPct < 0 || log.severityPct > 100) return "Severity is 0 to 100%.";
		} else if (log.severityMode === "scale") {
			if (log.scale == null || !Number.isInteger(log.scale) || log.scale < 0 || log.scale > 4) return "The scale is a whole number from 0 to 4.";
		} else return "Pick percents or the 0–4 scale.";
	}
	if (log.kind === "replant" && log.replant !== "needed" && log.replant !== "done") return "Replant is needed or done.";
	return null;
}
function soilIssues(doc, entry) {
	if (!entry?.id || entry.id.length > 80) return "That sample is missing an id.";
	if (entry.kind !== "soil" && entry.kind !== "petiole") return "A sample is soil or petiole.";
	if (!isDateOnly(entry.date)) return "Pick a real date.";
	if (entry.lab.length > 80) return "Keep the lab reference under 80 characters.";
	if (entry.note.length > 500) return "Keep the note under 500 characters.";
	if (entry.varietalId && !doc.varietals.some((item) => item.id === entry.varietalId && !item.deletedAt)) return "That varietal is not on the field.";
	return null;
}
function fertIssues(doc, entry) {
	if (!entry?.id || entry.id.length > 80) return "That fertilizer note is missing an id.";
	if (!isDateOnly(entry.date)) return "Pick a real date.";
	const product = entry.product?.trim() ?? "";
	if (!product || product.length > 80) return "Name the product in 80 characters or fewer.";
	if (!Number.isFinite(entry.lbNPerAcre) || entry.lbNPerAcre < 0 || entry.lbNPerAcre > 500) return "lb N/acre must be from 0 to 500.";
	if ((entry.note ?? "").length > 200) return "Keep the note under 200 characters.";
	if (entry.time && !isTimeHM(entry.time)) return "Pick a real time.";
	if (entry.endTime && !isTimeHM(entry.endTime)) return "Pick a real end time.";
	if ((entry.method ?? "").length > 80) return "Keep the method under 80 characters.";
	if ((entry.applicator ?? "").length > 80) return "Keep the applicator under 80 characters.";
	if ((entry.applicatorLicense ?? "").length > 40) return "Keep the license under 40 characters.";
	if ((entry.epa ?? "").length > 40) return "Keep the EPA number under 40 characters.";
	if ((entry.windDir ?? "").length > 16) return "Keep the wind direction under 16 characters.";
	if (entry.windMph != null && (!Number.isFinite(entry.windMph) || entry.windMph < 0 || entry.windMph > 100)) return "Wind is miles per hour from 0 to 100, or blank.";
	if (entry.tempF != null && (!Number.isFinite(entry.tempF) || entry.tempF < -40 || entry.tempF > 140)) return "Temperature is Fahrenheit from -40 to 140, or blank.";
	if (entry.reiHours != null && (!Number.isInteger(entry.reiHours) || entry.reiHours < 0 || entry.reiHours > 720)) return "REI is whole hours from 0 to 720.";
	if (entry.phiDays != null && (!Number.isInteger(entry.phiDays) || entry.phiDays < 0 || entry.phiDays > 120)) return "PHI is whole days from 0 to 120.";
	if (entry.varietalId && !doc.varietals.some((item) => item.id === entry.varietalId && !item.deletedAt)) return "That varietal is not on the field.";
	return null;
}
function cleanPheno(entry) {
	return {
		id: entry.id,
		varietalId: entry.varietalId,
		kind: entry.kind,
		date: entry.date,
		note: entry.note.trim()
	};
}
function cleanSample(sample) {
	const yan = typeof sample.yan === "number" && Number.isFinite(sample.yan) ? sample.yan : null;
	return {
		id: sample.id,
		date: sample.date,
		varietalId: sample.varietalId,
		brixTenths: sample.brixTenths,
		ph: sample.ph,
		ta: sample.ta,
		berries: sample.berries,
		method: sample.method.trim(),
		...yan != null ? { yan } : {}
	};
}
function cleanHarvest(record) {
	const note = (record.note ?? "").trim().slice(0, 500);
	const brix = record.brixTenths;
	const brixOk = brix != null && Number.isInteger(brix) && brix >= 0 && brix <= 400;
	return {
		id: record.id,
		date: record.date,
		varietalId: record.varietalId,
		tons: Math.round(record.tons * 1e3) / 1e3,
		plantedAcres: record.plantedAcres,
		plantedVines: record.plantedVines,
		...note ? { note } : {},
		...brixOk ? { brixTenths: brix } : {}
	};
}
var ISSUE_CATS = /* @__PURE__ */ new Set([
	"field",
	"canopy",
	"irrigation",
	"fertilizer",
	"pest",
	"plant",
	"harvest",
	"misc"
]);
function scoutIssueFields(item) {
	const title = typeof item.title === "string" ? item.title.trim().slice(0, 100) : "";
	const category = typeof item.category === "string" && ISSUE_CATS.has(item.category) ? item.category : void 0;
	const severity = item.severity === "urgent" || item.severity === "watch" || item.severity === "low" ? item.severity : void 0;
	const rowNum = typeof item.rowNum === "number" && Number.isInteger(item.rowNum) && item.rowNum >= 1 ? item.rowNum : null;
	const vineNum = typeof item.vineNum === "number" && Number.isInteger(item.vineNum) && item.vineNum >= 1 ? item.vineNum : null;
	const resolvedAt = typeof item.resolvedAt === "string" && item.resolvedAt ? item.resolvedAt : null;
	const resolvedNote = (typeof item.resolvedNote === "string" ? item.resolvedNote.trim().slice(0, 200) : "") || null;
	const projectId = typeof item.projectId === "string" && item.projectId.trim() ? item.projectId.trim() : null;
	return {
		...title ? { title } : {},
		...category ? { category } : {},
		...severity ? { severity } : {},
		rowNum,
		vineNum,
		resolvedAt,
		resolvedNote,
		projectId
	};
}
function cleanScout(log) {
	const issue = Boolean(log.title?.trim() || log.category || log.severity || log.resolvedAt);
	const next = {
		...log,
		note: log.note.trim(),
		pestOther: log.pestOther.trim(),
		cells: log.scope === "vines" ? log.cells.map((cell) => ({
			r: cell.r,
			v: cell.v
		})) : [],
		photos: log.photos.slice(0, 2),
		varietalId: log.scope === "varietal" || issue && log.varietalId ? log.varietalId : "",
		valveId: log.scope === "valve" || issue && log.valveId ? log.valveId : "",
		pest: log.kind === "disease" ? log.pest : "",
		severityMode: log.kind === "disease" ? log.severityMode : "",
		incidencePct: log.kind === "disease" && log.severityMode === "percent" ? log.incidencePct : null,
		severityPct: log.kind === "disease" && log.severityMode === "percent" ? log.severityPct : null,
		scale: log.kind === "disease" && log.severityMode === "scale" ? log.scale : null,
		replant: log.kind === "replant" ? log.replant : "",
		...scoutIssueFields(log)
	};
	if (typeof log.season === "number" && Number.isInteger(log.season) && log.season >= 1900 && log.season <= 2200) next.season = log.season;
	else delete next.season;
	const planSeason = readPlanSeason(log.planSeason);
	if (planSeason != null) next.planSeason = planSeason;
	else delete next.planSeason;
	if (log.archived === true) next.archived = true;
	else delete next.archived;
	const tags = normalizeNutrientTags(log.nutrientTags);
	if (tags) next.nutrientTags = tags;
	else delete next.nutrientTags;
	return next;
}
/** LOG-TRACE-2. Keeps the optional test-log fields that are well formed. */
function soilTestFields(raw) {
	if (typeof raw.testId !== "string" || !raw.testId) return {};
	const out = { testId: raw.testId.slice(0, 80) };
	if (typeof raw.test === "string") out.test = raw.test.slice(0, 40);
	if (typeof raw.method === "string") out.method = raw.method.slice(0, 20);
	if (typeof raw.element === "string" && NUTRIENT_KEYS.includes(raw.element)) out.element = raw.element;
	if (typeof raw.value === "number" && Number.isFinite(raw.value)) out.value = raw.value;
	if (raw.route === "soil" || raw.route === "foliar") out.route = raw.route;
	if (typeof raw.capBefore === "number" && Number.isFinite(raw.capBefore)) out.capBefore = raw.capBefore;
	if (typeof raw.capAfter === "number" && Number.isFinite(raw.capAfter)) out.capAfter = raw.capAfter;
	return out;
}
function cleanSoil(entry) {
	return {
		id: entry.id,
		date: entry.date,
		kind: entry.kind,
		varietalId: entry.varietalId,
		lab: entry.lab.trim(),
		note: entry.note.trim(),
		...soilTestFields(entry)
	};
}
function cleanShares(raw) {
	if (!Array.isArray(raw)) return void 0;
	const out = [];
	for (const item of raw) {
		if (!item || typeof item !== "object") continue;
		const row = item;
		const varietalId = typeof row.varietalId === "string" ? row.varietalId : "";
		const share = typeof row.share === "number" ? row.share : NaN;
		if (!Number.isFinite(share) || share <= 0 || share > 1) continue;
		const acres = typeof row.acres === "number" && Number.isFinite(row.acres) && row.acres >= 0 ? Math.round(row.acres * 1e6) / 1e6 : void 0;
		const nutrients = cleanNutrientVector(row.nutrients);
		const quantity = typeof row.quantity === "number" && Number.isFinite(row.quantity) && row.quantity > 0 ? Math.round(row.quantity * 1e6) / 1e6 : void 0;
		out.push({
			varietalId,
			share: Math.round(share * 1e6) / 1e6,
			...acres != null ? { acres } : {},
			...nutrients ? { nutrients } : {},
			...quantity != null ? { quantity } : {}
		});
	}
	if (out.length === 0) return void 0;
	if (out.reduce((total, row) => total + row.share, 0) > 1.0001) return void 0;
	return out;
}
function sentAcresOf(raw) {
	if (typeof raw !== "number" || !Number.isFinite(raw) || raw < 0) return void 0;
	return Math.round(raw * 1e6) / 1e6;
}
function eventIdOf(raw) {
	return typeof raw === "string" && raw.trim() ? raw.trim().slice(0, 80) : void 0;
}
function wholeHours(value, max) {
	if (typeof value !== "number" || !Number.isInteger(value) || value < 0 || value > max) return void 0;
	return value;
}
/** Optional spray-record fields. Missing keys stay missing so older rows still load. */
function cleanRecordBits(raw) {
	const row = raw;
	const endTime = typeof row.endTime === "string" && isTimeHM(row.endTime) ? row.endTime : "";
	const windDir = text$1(row.windDir, 16);
	const method = text$1(row.method, 80);
	const applicatorLicense = text$1(row.applicatorLicense, 40);
	return {
		...endTime ? { endTime } : {},
		...windDir ? { windDir } : {},
		...method ? { method } : {},
		...applicatorLicense ? { applicatorLicense } : {},
		...row.reiPhiFromStock === true ? { reiPhiFromStock: true } : {},
		...row.weatherFromStation === true ? { weatherFromStation: true } : {},
		...cleanPlanStamp(row)
	};
}
function cleanPlanStamp(raw) {
	const row = raw;
	const season = typeof row.planSeason === "number" && Number.isInteger(row.planSeason) && row.planSeason >= 1900 && row.planSeason <= 2200 ? row.planSeason : void 0;
	const stages = {};
	if (row.planStages && typeof row.planStages === "object") for (const [key, value] of Object.entries(row.planStages)) {
		if (!key || key.length > 80 || typeof value !== "string") continue;
		const stage = value.trim().slice(0, 40);
		if (stage) stages[key] = stage;
	}
	return {
		...season != null ? { planSeason: season } : {},
		...Object.keys(stages).length ? { planStages: stages } : {}
	};
}
function cleanFertRecord(raw) {
	const row = raw;
	const bits = cleanRecordBits(raw);
	const time = typeof row.time === "string" && isTimeHM(row.time) ? row.time : "";
	const windMph = optBand(row.windMph, 0, 100);
	const tempF = optBand(row.tempF, -40, 140);
	const applicator = text$1(row.applicator, 80);
	const epa = text$1(row.epa, 40);
	const reiHours = wholeHours(row.reiHours, 720);
	const phiDays = wholeHours(row.phiDays, 120);
	return {
		...bits,
		...time ? { time } : {},
		...windMph != null ? { windMph } : {},
		...tempF != null ? { tempF } : {},
		...applicator ? { applicator } : {},
		...epa ? { epa } : {},
		...(bits.reiPhiFromStock || reiHours != null && reiHours > 0) && reiHours != null ? { reiHours } : {},
		...(bits.reiPhiFromStock || phiDays != null && phiDays > 0) && phiDays != null ? { phiDays } : {}
	};
}
function cleanFert(entry) {
	const nutrients = cleanNutrientVector(entry.nutrients);
	const bottle = cleanBottleMeta(entry);
	const allocations = cleanShares(entry.allocations);
	const eventId = eventIdOf(entry.eventId);
	return {
		id: entry.id,
		date: entry.date,
		product: entry.product.trim(),
		lbNPerAcre: Math.round(entry.lbNPerAcre * 100) / 100,
		varietalId: entry.varietalId,
		note: entry.note.trim(),
		...nutrients ? { nutrients } : {},
		...bottle,
		...allocations ? { allocations } : {},
		...eventId ? { eventId } : {},
		...sentAcresOf(entry.sentAcres) != null ? { sentAcres: sentAcresOf(entry.sentAcres) } : {},
		...cleanFertRecord(entry)
	};
}
function list(raw) {
	return Array.isArray(raw) ? raw : [];
}
function normalizePhenology(raw) {
	const out = [];
	for (const item of list(raw)) {
		if (!item || typeof item.id !== "string" || !PHENO_KINDS.includes(item.kind)) continue;
		if (typeof item.date !== "string" || !isDateOnly(item.date)) continue;
		if (typeof item.varietalId !== "string" || !item.varietalId) continue;
		out.push({
			id: item.id.slice(0, 80),
			varietalId: item.varietalId,
			kind: item.kind,
			date: item.date,
			note: text$1(item.note, 200)
		});
	}
	return out;
}
function normalizeRipeness(raw) {
	const out = [];
	for (const item of list(raw)) {
		if (!item || typeof item.id !== "string" || typeof item.date !== "string" || !isDateOnly(item.date)) continue;
		const tenths = num$1(item.brixTenths);
		const method = text$1(item.method, 40);
		const brixOk = tenths != null && Number.isInteger(tenths) && tenths >= 0 && tenths <= 400;
		if (!brixOk && !(method === "harvest" && tenths == null)) continue;
		const berries = item.berries == null ? null : num$1(item.berries);
		const yan = num$1(item.yan);
		out.push({
			id: item.id.slice(0, 80),
			date: item.date,
			varietalId: typeof item.varietalId === "string" ? item.varietalId : "",
			brixTenths: brixOk ? tenths : null,
			ph: optBand(item.ph, 2, 5),
			ta: optBand(item.ta, 0, 30),
			berries: berries != null && Number.isInteger(berries) && berries >= 1 && berries <= 1e3 ? berries : null,
			method,
			...yan != null ? { yan } : {}
		});
	}
	return out;
}
function normalizeHarvests(raw) {
	const out = [];
	for (const item of list(raw)) {
		if (!item || typeof item.id !== "string" || typeof item.date !== "string" || !isDateOnly(item.date)) continue;
		const tons = num$1(item.tons);
		const acres = num$1(item.plantedAcres);
		const vines = num$1(item.plantedVines);
		if (tons == null || tons <= 0 || acres == null || acres < 0 || vines == null || !Number.isInteger(vines) || vines < 0) continue;
		const brix = num$1(item.brixTenths);
		const brixOk = brix != null && Number.isInteger(brix) && brix >= 0 && brix <= 400;
		out.push({
			id: item.id.slice(0, 80),
			date: item.date,
			varietalId: typeof item.varietalId === "string" ? item.varietalId : "",
			tons,
			plantedAcres: acres,
			plantedVines: vines,
			...typeof item.note === "string" && item.note.trim() ? { note: item.note.trim().slice(0, 500) } : {},
			...brixOk ? { brixTenths: brix } : {}
		});
	}
	return out;
}
var DISPLAY_STAGE_NAMES = /* @__PURE__ */ new Set([
	"Dormant",
	"Budbreak",
	"Shoot",
	"Bloom",
	"Set",
	"Lag",
	"Veraison",
	"Harvest",
	"Post"
]);
function normalizeSeasonStages(raw) {
	if (!Array.isArray(raw)) return [];
	const out = [];
	for (const item of raw) {
		if (!item || typeof item !== "object") continue;
		const row = item;
		const season = typeof row.season === "number" ? row.season : NaN;
		if (!Number.isInteger(season) || season < 1900 || season > 2200) continue;
		if (typeof row.stage !== "string" || !DISPLAY_STAGE_NAMES.has(row.stage)) continue;
		if (typeof row.setAt !== "string" || !row.setAt) continue;
		out.push({
			season,
			stage: row.stage,
			setAt: row.setAt
		});
	}
	out.sort((a, b) => a.season - b.season || (a.setAt < b.setAt ? -1 : 1));
	const bySeason = /* @__PURE__ */ new Map();
	for (const row of out) bySeason.set(row.season, row);
	return [...bySeason.values()];
}
function normalizeScouts(raw) {
	const out = [];
	for (const item of list(raw)) {
		if (!item || typeof item.id !== "string" || typeof item.date !== "string" || !isDateOnly(item.date)) continue;
		if (item.kind !== "watch" && item.kind !== "disease" && item.kind !== "frost" && item.kind !== "replant" && item.kind !== "event") continue;
		const scope = item.scope === "varietal" || item.scope === "valve" || item.scope === "vines" ? item.scope : "field";
		const issue = Boolean(typeof item.title === "string" && item.title.trim() || item.category || item.severity || typeof item.resolvedAt === "string" && item.resolvedAt);
		const cells = scope === "vines" && Array.isArray(item.cells) ? item.cells.flatMap((cell) => cell && Number.isInteger(cell.r) && Number.isInteger(cell.v) ? [{
			r: cell.r,
			v: cell.v
		}] : []) : [];
		const photos = Array.isArray(item.photos) ? item.photos.filter((photo) => typeof photo === "string" && photo.startsWith("data:image/jpeg;base64,") && photo.length <= 18e4).slice(0, 2) : [];
		const nutrientTags = Array.isArray(item.nutrientTags) ? normalizeNutrientTags(item.nutrientTags) : void 0;
		out.push({
			id: item.id.slice(0, 80),
			kind: item.kind,
			date: item.date,
			scope,
			varietalId: (scope === "varietal" || issue) && typeof item.varietalId === "string" ? item.varietalId : "",
			valveId: (scope === "valve" || issue) && typeof item.valveId === "string" ? item.valveId : "",
			cells,
			note: text$1(item.note, 500),
			photos,
			pest: item.kind === "disease" && typeof item.pest === "string" ? item.pest : "",
			pestOther: text$1(item.pestOther, 80),
			severityMode: item.severityMode === "percent" || item.severityMode === "scale" ? item.severityMode : "",
			incidencePct: optBand(item.incidencePct, 0, 100),
			severityPct: optBand(item.severityPct, 0, 100),
			scale: item.scale != null && Number.isInteger(item.scale) && item.scale >= 0 && item.scale <= 4 ? item.scale : null,
			replant: item.replant === "needed" || item.replant === "done" ? item.replant : "",
			...scoutIssueFields(item),
			...typeof item.season === "number" && Number.isInteger(item.season) && item.season >= 1900 && item.season <= 2200 ? { season: item.season } : {},
			...readPlanSeason(item.planSeason) != null ? { planSeason: readPlanSeason(item.planSeason) } : {},
			...item.archived === true ? { archived: true } : {},
			...nutrientTags ? { nutrientTags } : {}
		});
	}
	return out;
}
function normalizeSoils(raw) {
	const out = [];
	for (const item of list(raw)) {
		if (!item || typeof item.id !== "string" || typeof item.date !== "string" || !isDateOnly(item.date)) continue;
		if (item.kind !== "soil" && item.kind !== "petiole") continue;
		out.push({
			id: item.id.slice(0, 80),
			date: item.date,
			kind: item.kind,
			varietalId: typeof item.varietalId === "string" ? item.varietalId : "",
			lab: text$1(item.lab, 80),
			note: text$1(item.note, 500),
			...soilTestFields(item)
		});
	}
	return out;
}
function normalizeFerts(raw) {
	const out = [];
	for (const item of list(raw)) {
		if (!item || typeof item.id !== "string" || typeof item.date !== "string" || !isDateOnly(item.date)) continue;
		const lb = num$1(item.lbNPerAcre);
		if (lb == null || lb < 0 || lb > 500) continue;
		const product = text$1(item.product, 80);
		if (!product) continue;
		const nutrients = cleanNutrientVector(item.nutrients);
		const bottle = cleanBottleMeta(item);
		const allocations = cleanShares(item.allocations);
		const eventId = eventIdOf(item.eventId);
		out.push({
			id: item.id.slice(0, 80),
			date: item.date,
			product,
			lbNPerAcre: lb,
			varietalId: typeof item.varietalId === "string" ? item.varietalId : "",
			note: text$1(item.note, 200),
			...nutrients ? { nutrients } : {},
			...bottle,
			...allocations ? { allocations } : {},
			...eventId ? { eventId } : {},
			...sentAcresOf(item.sentAcres) != null ? { sentAcres: sentAcresOf(item.sentAcres) } : {},
			...cleanFertRecord(item)
		});
	}
	return out;
}
var VIGOR_CLASS = [
	"weak",
	"medium",
	"vigorous"
];
var VIGOR_READ = ["bloom", "veraison"];
function vigorPhotos(raw) {
	return Array.isArray(raw) ? raw.filter((photo) => typeof photo === "string" && photo.startsWith("data:image/jpeg;base64,") && photo.length <= 18e4).slice(0, 2) : [];
}
function pickVigor(item) {
	if (!item || typeof item.id !== "string" || !item.id) return null;
	if (typeof item.varietalId !== "string" || !item.varietalId) return null;
	if (typeof item.date !== "string" || !isDateOnly(item.date)) return null;
	if (!VIGOR_READ.includes(item.read)) return null;
	if (!VIGOR_CLASS.includes(item.vigor)) return null;
	const season = num$1(item.season);
	if (season == null || !Number.isInteger(season) || season < 1900 || season > 2200) return null;
	const savedAt = typeof item.savedAt === "string" && item.savedAt.trim() ? item.savedAt : "";
	if (!savedAt) return null;
	const tips = item.tips === "growing" || item.tips === "stopped" ? item.tips : null;
	const laterals = item.laterals === "few" || item.laterals === "many" ? item.laterals : null;
	const canopy = item.canopy === "open" || item.canopy === "closed" ? item.canopy : null;
	return {
		id: item.id.slice(0, 80),
		varietalId: item.varietalId,
		season,
		date: item.date,
		read: item.read,
		vigor: item.vigor,
		tips,
		laterals,
		canopy,
		photos: vigorPhotos(item.photos),
		note: text$1(item.note, 500),
		savedAt
	};
}
/** Older books have no vigor list. One row per varietal, season, and read. */
function normalizeVigor(raw) {
	const out = [];
	for (const item of list(raw)) {
		const cleaned = pickVigor(item);
		if (!cleaned) continue;
		const index = out.findIndex((row) => row.varietalId === cleaned.varietalId && row.season === cleaned.season && row.read === cleaned.read);
		if (index < 0) {
			out.push(cleaned);
			continue;
		}
		if (cleaned.savedAt >= out[index].savedAt) out[index] = {
			...cleaned,
			id: out[index].id
		};
	}
	return out;
}
function vigorIssues(doc, record) {
	if (!record?.id || record.id.length > 80) return "That vigor check is missing an id.";
	if (!doc.varietals.some((item) => item.id === record.varietalId && !item.deletedAt)) return "That varietal is not on the field.";
	if (!Number.isInteger(record.season) || record.season < 1900 || record.season > 2200) return "That season is not a year.";
	if (!isDateOnly(record.date)) return "Pick a real date.";
	if (record.read !== "bloom" && record.read !== "veraison") return "A vigor check is bloom or veraison.";
	if (record.vigor !== "weak" && record.vigor !== "medium" && record.vigor !== "vigorous") return "Pick weak, medium, or vigorous.";
	if (record.tips != null && record.tips !== "growing" && record.tips !== "stopped") return "Shoot tips are growing or stopped.";
	if (record.laterals != null && record.laterals !== "few" && record.laterals !== "many") return "Laterals are few or many.";
	if (record.canopy != null && record.canopy !== "open" && record.canopy !== "closed") return "Canopy is open or closed.";
	if ((record.note ?? "").length > 500) return "Keep the note under 500 characters.";
	if (!record.savedAt || typeof record.savedAt !== "string") return "That vigor check has no save time.";
	if (!Array.isArray(record.photos) || record.photos.length > 2) return "Two photos at most.";
	for (const photo of record.photos) if (typeof photo !== "string" || !photo.startsWith("data:image/jpeg;base64,") || photo.length > 18e4) return "A photo has to be a small JPEG.";
	return null;
}
function cleanVigor(record) {
	return {
		id: record.id,
		varietalId: record.varietalId,
		season: record.season,
		date: record.date,
		read: record.read,
		vigor: record.vigor,
		tips: record.tips === "growing" || record.tips === "stopped" ? record.tips : null,
		laterals: record.laterals === "few" || record.laterals === "many" ? record.laterals : null,
		canopy: record.canopy === "open" || record.canopy === "closed" ? record.canopy : null,
		photos: record.photos.slice(0, 2),
		note: (record.note ?? "").trim(),
		savedAt: record.savedAt
	};
}
function pestLabel(log) {
	if (log.pest === "other") return log.pestOther || "Other";
	return PESTS.find((item) => item[0] === log.pest)?.[1] ?? log.pest;
}
var LABOR_CATEGORY_META = [
	{
		id: "field",
		label: "Field",
		color: "#C8D0C4"
	},
	{
		id: "canopy",
		label: "Canopy",
		color: "#5FA85A"
	},
	{
		id: "irrigation",
		label: "Irrigation",
		color: "#3EC4D8"
	},
	{
		id: "fertilizer",
		label: "Fertilizer",
		color: "#C9A227"
	},
	{
		id: "pest",
		label: "Pest",
		color: "#FF8A3D"
	},
	{
		id: "plant",
		label: "Plant",
		color: "#7D9A6A"
	},
	{
		id: "harvest",
		label: "Harvest",
		color: "#A58BFF"
	},
	{
		id: "misc",
		label: "Misc",
		color: "#9AA496"
	}
];
var LABOR_CATEGORY_COLOR = {
	field: "#C8D0C4",
	canopy: "#5FA85A",
	irrigation: "#3EC4D8",
	fertilizer: "#C9A227",
	pest: "#FF8A3D",
	plant: "#7D9A6A",
	harvest: "#A58BFF",
	misc: "#9AA496"
};
var LABOR_CATEGORY_LABEL = {
	field: "Field",
	canopy: "Canopy",
	irrigation: "Irrigation",
	fertilizer: "Fertilizer",
	pest: "Pest",
	plant: "Plant",
	harvest: "Harvest",
	misc: "Misc"
};
function isLaborCategory(value) {
	return !!value && LABOR_CATEGORIES.includes(value);
}
/** Optional link from a Plant entry back to the replant issue. Blank is not set. */
function cleanIssueId(raw) {
	if (typeof raw !== "string") return void 0;
	return raw.trim().slice(0, 80) || void 0;
}
function laborCategory(entry, projects) {
	if (entry.projectId && projects) {
		const project = projects.find((item) => item.id === entry.projectId);
		if (project && isLaborCategory(project.category)) return project.category;
	}
	return isLaborCategory(entry.category) ? entry.category : "misc";
}
/** A new sheet with no project and no seed starts with nothing selected. A saved entry, an explicit seed, or a project still picks one. */
function freshLaborCategory(existing, seeded, projectCategory) {
	if (isLaborCategory(existing ?? void 0)) return existing;
	if (isLaborCategory(seeded ?? void 0)) return seeded;
	if (isLaborCategory(projectCategory ?? void 0)) return projectCategory;
	return "";
}
/** Hours, date, and crew rules stay. A new entry with no project also needs a tapped category. */
function laborPostReady(input) {
	if (!input.canWrite) return false;
	if (!(input.hours >= .25 && input.hours <= 24)) return false;
	if (!input.date) return false;
	if (!(input.crew >= 1)) return false;
	if (!input.hasProject && !input.category) return false;
	return true;
}
/** Full week, calendar month, or labor season that contains the anchor. Not cut off at today. */
function laborSpan(mode, anchor, seasonMd) {
	if (mode === "week") {
		const bounds = weekBounds(anchor);
		return {
			...bounds,
			label: formatDayRange(bounds.start, bounds.end)
		};
	}
	if (mode === "month") {
		const year = Number(anchor.slice(0, 4));
		const month = Number(anchor.slice(5, 7));
		const start = `${anchor.slice(0, 7)}-01`;
		const dim = new Date(Date.UTC(year, month, 0)).getUTCDate();
		return {
			start,
			end: `${anchor.slice(0, 7)}-${String(dim).padStart(2, "0")}`,
			label: new Date(Date.UTC(year, month - 1, 1)).toLocaleString("en-US", {
				month: "long",
				year: "numeric",
				timeZone: "UTC"
			})
		};
	}
	const startMd = isMonthDay(seasonMd) ? seasonMd : "01-01";
	const start = seasonStart(anchor, startMd);
	const end = addDays(seasonStart(addDays(start, 370), startMd), -1);
	return {
		start,
		end,
		label: `${formatMonthDay(startMd)} to ${formatDay(end)}`
	};
}
function laborInSpan(entries, start, end, category, target, projects) {
	return entries.filter((entry) => {
		if (entry.deletedAt) return false;
		if (entry.date < start || entry.date > end) return false;
		if (category !== "all" && laborCategory(entry, projects) !== category) return false;
		if (target === "all") return true;
		if (target === "field") return !entry.varietalId;
		return entry.varietalId === target;
	});
}
function hoursTotal(entries) {
	return entries.reduce((sum, entry) => sum + entry.hours, 0);
}
function categoryHours(entries, projects) {
	const totals = /* @__PURE__ */ new Map();
	for (const entry of entries) {
		const category = laborCategory(entry, projects);
		totals.set(category, (totals.get(category) ?? 0) + entry.hours);
	}
	return LABOR_CATEGORIES.map((category) => ({
		category,
		hours: totals.get(category) ?? 0
	}));
}
function projectLaborStats(doc, project) {
	const name = project.name.trim().toLowerCase();
	const entries = doc.labor.filter((entry) => {
		if (entry.deletedAt) return false;
		if (entry.projectId === project.id) return true;
		return !entry.projectId && (entry.projectName ?? "").trim().toLowerCase() === name;
	});
	const hours = hoursTotal(entries);
	const progressPct = project.targetHours && project.targetHours > 0 ? Math.min(100, Math.round(hours / project.targetHours * 100)) : hours > 0 ? 100 : 0;
	return {
		hours,
		entryCount: entries.length,
		entries,
		progressPct
	};
}
/** Saved name, or the live project with this id. Blank when the entry is not on a project. */
function laborProjectName(entry, projects) {
	const named = (entry.projectName ?? "").trim();
	if (named) return named;
	const id = (entry.projectId ?? "").trim();
	if (!id) return "";
	return (projects ?? []).find((item) => item.id === id && !item.deletedAt)?.name?.trim() ?? "";
}
/**
* Where a labor row happened. A real varietal or valve wins.
* Otherwise a project name replaces "Whole field".
*/
function laborWhereText(doc, entry) {
	const varietalId = (entry.varietalId ?? "").trim();
	if (varietalId) {
		const name = doc.varietals.find((item) => item.id === varietalId && !item.deletedAt)?.name?.trim();
		if (name) return name;
	}
	const valveId = (entry.valveId ?? "").trim();
	if (valveId) {
		const name = doc.valves.find((item) => item.id === valveId && !item.deletedAt)?.name?.trim();
		if (name) return name;
	}
	return laborProjectName(entry, doc.projects) || "Whole field";
}
function issueTitle(log) {
	if (log.title && log.title.trim()) return log.title.trim();
	if (log.pestOther && log.pestOther.trim() && log.pestOther !== "water") return log.pestOther.trim();
	if (log.note && log.note.trim()) return (log.note.trim().split(/\r?\n/)[0] ?? "").slice(0, 72);
	if (log.kind === "disease") return "Disease / canopy issue";
	if (log.kind === "replant") return "Vine replant needed";
	if (log.kind === "frost") return "Frost damage check";
	return "Field issue";
}
function issueCategory(log) {
	if (log.category && isLaborCategory(log.category)) return log.category;
	if (log.scope === "valve" || log.pestOther === "water") return "irrigation";
	if (log.kind === "disease" || log.kind === "watch") return "pest";
	if (log.kind === "replant") return "plant";
	return "field";
}
var NOTE_PRESETS = [
	"Flagging",
	"Needs replant",
	"Emitter clogged",
	"Trunk damage"
];
/** Home, Data, and the vine tray share these names. */
var ISSUE_CHIPS = [
	"Emitter plugged",
	"Mainline leak",
	"Trunk damage",
	"Replant",
	"Other"
];
function issueSeverity(log) {
	if (log.severity === "urgent" || log.severity === "watch" || log.severity === "low") return log.severity;
	if (log.kind === "disease" || log.scale != null && log.scale >= 3) return "urgent";
	if (log.kind === "replant") return "low";
	return "watch";
}
/** Home board and the Issues sheet. Vine notes and flag toggles stay off it. */
function isBoardIssue(log) {
	if (log.pestOther?.startsWith("flag:") || log.pest === "flag_walk" || log.pestOther === "flag_walk") return false;
	if (log.note === "Sway test check") return false;
	if (!log.title && (log.kind === "event" || log.kind === "frost")) return false;
	return true;
}
/** Newest five open board issues. seeAll is the full count when a sixth exists. */
function homeIssueWindow(rows) {
	return {
		shown: rows.slice(0, 5),
		seeAll: rows.length > 5 ? rows.length : null
	};
}
function issueAge(iso, today) {
	const a = Date.parse(`${iso.slice(0, 10)}T00:00:00Z`);
	const b = Date.parse(`${today.slice(0, 10)}T00:00:00Z`);
	if (!Number.isFinite(a) || !Number.isFinite(b)) return formatDay(iso);
	const days = Math.round((b - a) / 864e5);
	if (days <= 0) return "Today";
	if (days < 7) return `${days}d`;
	const weeks = Math.round(days / 7);
	if (weeks < 8) return `${weeks}w`;
	return formatDay(iso);
}
function issueSpot(doc, log) {
	const cell = log.cells?.[0];
	if (log.rowNum && log.vineNum) return `Row ${log.rowNum} · Vine ${log.vineNum}`;
	if (cell) return `Row ${cell.r} · Vine ${cell.v}`;
	return doc.name;
}
/** Same keys the Data issues table paints: vine cells, else every vine on the valve, else the varietal. */
function issueMapKeys(doc, log) {
	if (log.cells.length > 0) return log.cells.map((cell) => `${cell.r}:${cell.v}`);
	const id = log.valveId || log.varietalId || "";
	const ids = log.valveId ? doc.valveIds : log.varietalId ? doc.varietalIds : null;
	if (!ids || !id || !(doc.vinesPerRow > 0)) return [];
	const keys = [];
	for (let i = 0; i < ids.length; i += 1) {
		if (ids[i] !== id) continue;
		const r = Math.floor(i / doc.vinesPerRow) + 1;
		const v = i % doc.vinesPerRow + 1;
		keys.push(`${r}:${v}`);
	}
	return keys;
}
/** Put a reopened issue back exactly as it was. Does not stamp a new resolved time. */
function restoreResolved(doc, log, prev, onCommit) {
	const current = doc.scouts.find((item) => item.id === log.id) ?? log;
	return onCommit({
		id: crypto.randomUUID(),
		fieldId: doc.id,
		type: "scout.upsert",
		baseVersion: doc.version,
		log: {
			...current,
			resolvedAt: prev.resolvedAt,
			resolvedNote: prev.resolvedNote,
			replant: prev.replant
		}
	});
}
function weekBounds(date) {
	const dow = weekdayUTC(date);
	return {
		start: addDays(date, -dow),
		end: addDays(date, 6 - dow)
	};
}
function shiftMonth(iso, delta) {
	const [y, m, d] = iso.split("-").map(Number);
	const next = new Date(Date.UTC(y, m - 1 + delta, 1));
	const dim = new Date(Date.UTC(next.getUTCFullYear(), next.getUTCMonth() + 1, 0)).getUTCDate();
	const day = Math.min(d, dim);
	const month = String(next.getUTCMonth() + 1).padStart(2, "0");
	return `${next.getUTCFullYear()}-${month}-${String(day).padStart(2, "0")}`;
}
function sprayClock(spray) {
	return isTimeHM(spray.time) ? spray.time : "06:00";
}
function sprayReiEnd(spray) {
	const [hh, mm] = sprayClock(spray).split(":").map(Number);
	const total = hh * 60 + mm + Math.max(0, spray.reiHours) * 60;
	const extra = Math.floor(total / 1440);
	const rem = total % 1440;
	const time = `${String(Math.floor(rem / 60)).padStart(2, "0")}:${String(rem % 60).padStart(2, "0")}`;
	return {
		date: addDays(spray.date, extra),
		time
	};
}
function sprayPhiEnd(spray) {
	return addDays(spray.date, Math.max(0, spray.phiDays));
}
function inHarvestWindow(varietal, date) {
	const from = varietal.harvestFrom;
	const to = varietal.harvestTo;
	if (!isMonthDay(from) || !isMonthDay(to) || !isDateOnly(date)) return false;
	const md = date.slice(5);
	if (from <= to) return md >= from && md <= to;
	return md >= from || md <= to;
}
function varietalName$1(doc, id) {
	if (!id) return "Block";
	return doc.varietals.find((item) => item.id === id)?.name || "Varietal";
}
function valveLabel(doc, id) {
	const name = doc.valves.find((item) => item.id === id)?.name ?? "";
	return name ? displayValveName(name) : "Valve";
}
function clock(value) {
	return value ? formatClock(value) : "";
}
function push(items, item) {
	if (item) items.push(item);
}
function scoutTitle(log) {
	if (log.kind === "disease") return {
		kind: "disease",
		title: pestLabel(log) || "Disease",
		detail: log.note || "Disease"
	};
	if (log.kind === "replant") return {
		kind: "replant",
		title: "Replant",
		detail: log.replant || log.note || "Replant"
	};
	if (log.kind === "frost") return {
		kind: "frost",
		title: "Frost",
		detail: log.note || "Frost log"
	};
	if (log.kind === "event") return {
		kind: "event",
		title: log.note || "Event",
		detail: "Event"
	};
	return {
		kind: "scout",
		title: log.note || "Scout",
		detail: "Scout"
	};
}
function agendaOn(doc, date) {
	if (!isDateOnly(date)) return [];
	const items = [];
	for (const schedule of doc.schedules) {
		if (!scheduleOn(schedule, date)) continue;
		push(items, {
			id: `plan:${schedule.id}:${date}`,
			date,
			time: schedule.startTime || "",
			kind: "plan",
			title: valveLabel(doc, schedule.valveId),
			detail: `Planned ${clock(schedule.startTime)} · ${schedule.minutes} min`
		});
	}
	for (const run of doc.runs) {
		if (run.date !== date) continue;
		push(items, {
			id: `run:${run.id}`,
			date,
			time: run.time || "",
			kind: "run",
			title: valveLabel(doc, run.valveId),
			detail: `${run.status === "skipped" ? "Skipped" : "Ran"} · ${clock(run.time)} · ${run.minutes} min${run.note ? ` · ${run.note}` : ""}`
		});
	}
	for (const entry of doc.labor) {
		if (entry.deletedAt || entry.date !== date) continue;
		const target = entry.varietalId ? doc.varietals.find((v) => v.id === entry.varietalId)?.name || "Varietal" : "Whole field";
		const type = LABOR_CATEGORY_LABEL[laborCategory(entry, doc.projects)] || "Labor";
		const hours = `${entry.hours} h`;
		const notes = entry.note?.trim() || "";
		push(items, {
			id: `labor:${entry.id}`,
			date,
			time: "",
			kind: "labor",
			title: target,
			detail: [
				type,
				hours,
				notes
			].filter(Boolean).join(" · ")
		});
	}
	for (const log of doc.scouts) {
		if (log.date !== date) continue;
		const named = scoutTitle(log);
		push(items, {
			id: `scout:${log.id}`,
			date,
			time: "",
			kind: named.kind,
			title: named.title,
			detail: named.detail
		});
	}
	for (const spray of doc.sprays ?? []) {
		if (spray.date === date) push(items, {
			id: `spray:${spray.id}`,
			date,
			time: sprayClock(spray),
			kind: "spray",
			title: spray.product,
			detail: `Spray · ${spray.target || "Target not set"} · Pre-harvest wait ${spray.phiDays} days · Restricted entry ${spray.reiHours} h`
		});
		if (sprayPhiEnd(spray) === date) push(items, {
			id: `phi:${spray.id}`,
			date,
			time: "",
			kind: "phi",
			title: spray.product,
			detail: "Pre-harvest wait ends"
		});
		const rei = sprayReiEnd(spray);
		if (rei.date === date) push(items, {
			id: `rei:${spray.id}`,
			date,
			time: rei.time,
			kind: "rei",
			title: spray.product,
			detail: `Restricted entry ends ${clock(rei.time)}`
		});
	}
	for (const sample of doc.ripeness) {
		if (sample.date !== date || !hasBrix(sample)) continue;
		push(items, {
			id: `brix:${sample.id}`,
			date,
			time: "",
			kind: "ripeness",
			title: varietalName$1(doc, sample.varietalId),
			detail: `${brixOf(sample.brixTenths).toFixed(1)} Bx`
		});
	}
	for (const record of doc.harvests) {
		if (record.date !== date) continue;
		push(items, {
			id: `pick:${record.id}`,
			date,
			time: "",
			kind: "harvest",
			title: varietalName$1(doc, record.varietalId),
			detail: `Pick ${record.tons} t`
		});
	}
	for (const varietal of doc.varietals) {
		if (varietal.deletedAt || !inHarvestWindow(varietal, date)) continue;
		push(items, {
			id: `window:${varietal.id}:${date}`,
			date,
			time: "",
			kind: "window",
			title: varietal.name,
			detail: "Harvest window"
		});
	}
	for (const entry of doc.phenology) {
		if (entry.date !== date) continue;
		push(items, {
			id: `pheno:${entry.id}`,
			date,
			time: "",
			kind: "pheno",
			title: varietalName$1(doc, entry.varietalId),
			detail: PHENO_LABEL[entry.kind]
		});
	}
	for (const entry of doc.soils) {
		if (entry.date !== date) continue;
		push(items, {
			id: `soil:${entry.id}`,
			date,
			time: "",
			kind: "soil",
			title: entry.kind === "soil" ? "Soil sample" : "Petiole sample",
			detail: entry.lab || entry.note || varietalName$1(doc, entry.varietalId)
		});
	}
	for (const entry of doc.fertilizers) {
		if (entry.date !== date) continue;
		push(items, {
			id: `fert:${entry.id}`,
			date,
			time: "",
			kind: "fert",
			title: entry.product,
			detail: `${entry.lbNPerAcre} lb N/ac`
		});
	}
	for (const entry of doc.maintenance) {
		if (entry.date !== date) continue;
		push(items, {
			id: `maint:${entry.id}`,
			date,
			time: "",
			kind: "maint",
			title: valveLabel(doc, entry.valveId),
			detail: entry.kind === "emitter" ? "Emitter work" : "Line work"
		});
	}
	for (const note of doc.weatherBook?.frostNotes ?? []) {
		if (note.date !== date) continue;
		push(items, {
			id: `frostnote:${note.id}`,
			date,
			time: "",
			kind: "frostnote",
			title: "Frost note",
			detail: note.note || "Frost"
		});
	}
	for (const entry of doc.weatherBook?.manuals ?? []) {
		if (entry.date !== date) continue;
		const bits = [
			entry.rainIn != null ? `${entry.rainIn} in rain` : "",
			entry.lowF != null ? `low ${Math.round(entry.lowF)}°F` : "",
			entry.hail ? "hail" : "",
			entry.note || ""
		].filter(Boolean);
		push(items, {
			id: `gauge:${entry.date}`,
			date,
			time: "",
			kind: "gauge",
			title: "Gauge",
			detail: bits.join(" · ") || "Gauge reading"
		});
	}
	items.sort((a, b) => a.time.localeCompare(b.time) || a.title.localeCompare(b.title) || a.kind.localeCompare(b.kind));
	return items;
}
function agendaBetween(doc, start, end) {
	if (!isDateOnly(start) || !isDateOnly(end) || start > end) return [];
	const out = [];
	let cursor = start;
	let guard = 0;
	while (cursor <= end && guard < 400) {
		out.push(...agendaOn(doc, cursor));
		cursor = addDays(cursor, 1);
		guard += 1;
	}
	return out;
}
var UP_NEXT_KINDS = /* @__PURE__ */ new Set([
	"plan",
	"phi",
	"rei",
	"window"
]);
/** Events that belong in UP NEXT: scheduled irrigation and the forward markers only. A whitelist so later record kinds do not leak in. */
function upNextEvents(events) {
	return events.filter((event) => UP_NEXT_KINDS.has(event.kind));
}
/** The UP NEXT list: user's plan items in the next 14 days, then whitelist events in the same window, capped at 5. */
function upNextList(doc, plans, today) {
	const real = upNextEvents(agendaBetween(doc, today, addDays(today, 14)).filter((item) => item.date >= today));
	return [...plans.filter((plan) => plan.date >= today && plan.date <= addDays(today, 14)).map((plan) => ({
		id: plan.id,
		date: plan.date,
		time: plan.time || "",
		title: plan.title,
		detail: plan.note || "Planned"
	})), ...real].slice(0, 5);
}
/** Count of planned items for the week starting at weekStart (7 days): whitelist events + user plan items. */
function upNextWeekCount(doc, plans, weekStart) {
	const weekEnd = addDays(weekStart, 6);
	const weekItems = agendaBetween(doc, weekStart, weekEnd);
	const weekPlanned = plans.filter((plan) => plan.date >= weekStart && plan.date <= weekEnd).length;
	return upNextEvents(weekItems).length + weekPlanned;
}
function normalizeSprays(raw) {
	if (!Array.isArray(raw)) return [];
	const out = [];
	for (const item of raw) {
		if (!item || typeof item !== "object") continue;
		const row = item;
		const id = typeof row.id === "string" ? row.id : "";
		const date = typeof row.date === "string" ? row.date : "";
		const phi = Number(row.phiDays);
		const rei = Number(row.reiHours);
		const product = typeof row.product === "string" ? row.product.trim().slice(0, 80) : "";
		if (!id || !isDateOnly(date) || !product) continue;
		if (!Number.isInteger(phi) || phi < 0 || phi > 120) continue;
		if (!Number.isInteger(rei) || rei < 0 || rei > 720) continue;
		const time = typeof row.time === "string" && isTimeHM(row.time) ? row.time : "06:00";
		const cells = Array.isArray(row.cells) ? row.cells.flatMap((cell) => {
			if (!cell || typeof cell !== "object") return [];
			const point = cell;
			return Number.isInteger(point.r) && Number.isInteger(point.v) ? [{
				r: Number(point.r),
				v: Number(point.v)
			}] : [];
		}).slice(0, 400) : [];
		const volume = typeof row.volumeGal === "number" && Number.isFinite(row.volumeGal) ? row.volumeGal : null;
		const wind = typeof row.windMph === "number" && Number.isFinite(row.windMph) ? row.windMph : null;
		const temp = typeof row.tempF === "number" && Number.isFinite(row.tempF) ? row.tempF : null;
		const nutrients = cleanNutrientVector(row.nutrients);
		const bottle = cleanBottleMeta(row);
		const allocations = cleanShares(row.allocations);
		const eventId = typeof row.eventId === "string" && row.eventId.trim() ? row.eventId.trim().slice(0, 80) : void 0;
		out.push({
			id: id.slice(0, 80),
			date,
			time,
			product,
			target: typeof row.target === "string" ? row.target.trim().slice(0, 80) : "",
			phiDays: phi,
			reiHours: rei,
			varietalId: typeof row.varietalId === "string" ? row.varietalId : "",
			note: typeof row.note === "string" ? row.note.trim().slice(0, 200) : "",
			epa: typeof row.epa === "string" ? row.epa.trim().slice(0, 40) : "",
			rate: typeof row.rate === "string" ? row.rate.trim().slice(0, 40) : "",
			volumeGal: volume,
			windMph: wind,
			tempF: temp,
			applicator: typeof row.applicator === "string" ? row.applicator.trim().slice(0, 80) : "",
			nearby24d: row.nearby24d === true,
			cells,
			...nutrients ? { nutrients } : {},
			...bottle,
			...allocations ? { allocations } : {},
			...eventId ? { eventId } : {},
			...sentAcresOf(row.sentAcres) != null ? { sentAcres: sentAcresOf(row.sentAcres) } : {},
			...cleanRecordBits(row)
		});
	}
	return out;
}
function copyThresholds(patch) {
	return {
		...DEFAULT_THRESHOLDS,
		...patch
	};
}
function copyKc(patch) {
	return {
		...DEFAULT_WATER.kc,
		...patch
	};
}
/** Starting frost lines, crop coefficients, and a Winkler note. All stay editable. */
function climateFromPlace(lat, elevationFt) {
	const elev = elevationFt != null && Number.isFinite(elevationFt) ? elevationFt : null;
	const latitude = lat != null && Number.isFinite(lat) ? lat : null;
	if (elev == null && latitude == null) return {
		thresholds: copyThresholds({}),
		kc: copyKc({}),
		winklerContext: "Add elevation and a ZIP or station to suggest frost, Kc, and Winkler."
	};
	const high = elev != null ? elev >= 4500 : latitude != null && latitude >= 42;
	const low = elev != null ? elev < 2e3 && (latitude == null || latitude < 36) : latitude != null && latitude < 34;
	if (high) return {
		thresholds: copyThresholds({
			frostWarnF: 36,
			frostShootF: 32,
			frostBudF: 32,
			fallEndF: 32,
			hardFreezeF: 24,
			heatSunburnF: 95,
			heatShutdownF: 102
		}),
		kc: copyKc({
			dormant: .2,
			bud: .3,
			shoot: .45,
			bloom: .55,
			veraison: .7,
			ripening: .6,
			post: .35
		}),
		winklerContext: "High site. Winkler is often I or II. Frost starts at 36 °F because nights run colder."
	};
	if (low) return {
		thresholds: copyThresholds({}),
		kc: copyKc({}),
		winklerContext: "Low desert site. Winkler is often IV or V. Frost lines start at 34, 30, and 28 °F."
	};
	return {
		thresholds: copyThresholds({
			frostWarnF: 35,
			frostShootF: 31,
			frostBudF: 30,
			heatSunburnF: 98,
			heatShutdownF: 108
		}),
		kc: copyKc({
			shoot: .45,
			bloom: .65,
			veraison: .8,
			ripening: .7
		}),
		winklerContext: "Mid-elevation site. Winkler is often II or III. These frost and Kc numbers are a starting point."
	};
}
function withClimate(doc) {
	const climate = climateFromPlace(doc.lat, doc.elevationFt);
	return {
		...doc,
		water: {
			...doc.water,
			kc: { ...climate.kc }
		},
		weatherBook: {
			...doc.weatherBook,
			thresholds: { ...climate.thresholds },
			winklerContext: climate.winklerContext
		}
	};
}
var WARN_HAZARDS = [
	{
		id: "frost",
		label: "Frost & freeze"
	},
	{
		id: "heat",
		label: "Heat"
	},
	{
		id: "wind",
		label: "Wind"
	},
	{
		id: "storms",
		label: "Storms & hail"
	},
	{
		id: "rain",
		label: "Rain & flood"
	},
	{
		id: "smoke",
		label: "Smoke"
	}
];
var WARN_LIMITS = {
	frostWatchF: [20, 60],
	freezeF: [10, 60],
	leadH: [12, 168],
	heatF: [80, 125],
	gustMph: [15, 80]
};
var LEVELS = [
	"fewer",
	"normal",
	"more"
];
var ADJUST_KEYS = [
	"frostWatchF",
	"freezeF",
	"leadH",
	"heatF",
	"gustMph"
];
function cleanWeatherWarn(raw) {
	const src = raw && typeof raw === "object" && !Array.isArray(raw) ? raw : {};
	const level = LEVELS.includes(src.level) ? src.level : "normal";
	const hazardsRaw = src.hazards && typeof src.hazards === "object" && !Array.isArray(src.hazards) ? src.hazards : {};
	const hazards = {};
	for (const item of WARN_HAZARDS) hazards[item.id] = hazardsRaw[item.id] !== false;
	const adjustRaw = src.adjust && typeof src.adjust === "object" && !Array.isArray(src.adjust) ? src.adjust : {};
	const adjust = {};
	for (const key of ADJUST_KEYS) {
		const n = adjustRaw[key];
		if (typeof n !== "number" || !Number.isFinite(n)) continue;
		const rounded = Math.round(n);
		const [lo, hi] = WARN_LIMITS[key];
		if (rounded < lo || rounded > hi) continue;
		adjust[key] = rounded;
	}
	return {
		v: 1,
		level,
		hazards,
		adjust
	};
}
function warnDefaults(doc) {
	const thresholds = climateFromPlace(doc.lat, doc.elevationFt).thresholds;
	return {
		frostWatchF: thresholds.frostWarnF,
		freezeF: thresholds.frostBudF,
		heatF: thresholds.heatShutdownF,
		leadH: 72,
		gustMph: 40
	};
}
function readWarnPrefs(doc) {
	const cleaned = cleanWeatherWarn(doc.weatherWarn);
	return {
		level: cleaned.level,
		hazards: cleaned.hazards,
		limits: {
			...warnDefaults(doc),
			...cleaned.adjust
		},
		custom: Object.keys(cleaned.adjust).length > 0
	};
}
var WEEKDAYS = [
	"Sun",
	"Mon",
	"Tue",
	"Wed",
	"Thu",
	"Fri",
	"Sat"
];
function md(date) {
	return date.slice(5, 10);
}
function inRange(date, start, end) {
	const key = md(date);
	return key >= start && key <= end;
}
function stampMs(stamp) {
	const ms = Date.parse(`${stamp}:00Z`);
	return Number.isFinite(ms) ? ms : 0;
}
function hoursBetween(fromStamp, toStamp) {
	return (stampMs(toStamp) - stampMs(fromStamp)) / 36e5;
}
function localStamp(zone, ms) {
	const date = todayInZone(zone, new Date(ms));
	try {
		const parts = new Intl.DateTimeFormat("en-GB", {
			timeZone: zone,
			hour: "2-digit",
			minute: "2-digit",
			hourCycle: "h23"
		}).formatToParts(new Date(ms));
		let hour = parts.find((part) => part.type === "hour")?.value ?? "00";
		const minute = parts.find((part) => part.type === "minute")?.value ?? "00";
		if (hour === "24") hour = "00";
		return `${date}T${hour}:${minute}`;
	} catch {
		return `${date}T12:00`;
	}
}
function tempText(f, unit) {
	return `${Math.round(fToTemp(f, unit))} °${unit}`;
}
function weekday(date) {
	const [y, m, d] = date.split("-").map(Number);
	return WEEKDAYS[new Date(Date.UTC(y, (m ?? 1) - 1, d ?? 1)).getUTCDay()] ?? "";
}
function whenLabel(kind, eventDate, today, zone, nowMs) {
	const hour = hourInZone(zone, new Date(nowMs));
	const yesterday = shiftDate(today, -1);
	const tomorrow = shiftDate(today, 1);
	if (eventDate === today || eventDate === yesterday && hour < 9) return kind === "night" ? "Tonight" : "Today";
	if (eventDate === tomorrow) return kind === "night" ? "Tomorrow night" : "Tomorrow";
	return kind === "night" ? `${weekday(eventDate)} night` : weekday(eventDate);
}
function nightHours(hourly, date) {
	const next = shiftDate(date, 1);
	return hourly.filter((hour) => {
		const day = hour.t.slice(0, 10);
		const hh = hour.t.slice(11, 13);
		if (day === date && hh >= "18") return true;
		if (day === next && hh <= "09") return true;
		return false;
	});
}
function hazardOf(event) {
	const text = event.toLowerCase();
	if (/frost|freeze/.test(text)) return "frost";
	if (text.includes("heat")) return "heat";
	if (/wind|dust/.test(text)) return "wind";
	if (/thunderstorm|tornado|hail/.test(text)) return "storms";
	if (/flood|rain/.test(text)) return "rain";
	if (/smoke|air quality|fire|red flag/.test(text)) return "smoke";
	return "other";
}
function sentence(event) {
	const lower = event.trim().toLowerCase();
	if (!lower) return "NWS statement";
	return lower.charAt(0).toUpperCase() + lower.slice(1);
}
function nwsSeverity(event) {
	const text = event.toLowerCase();
	if (text.endsWith("warning")) return 3;
	if (text.endsWith("watch")) return 2;
	return 1;
}
function evaluateWarnings(bundle, prefs, fieldId, nowMs, today, zone, unit = "F", sunburnF = 95) {
	if (!bundle) return [];
	const L = prefs.limits;
	const nowStamp = localStamp(zone, nowMs);
	const hourNow = hourInZone(zone, new Date(nowMs));
	const out = [];
	const push = (row) => {
		out.push({
			...row,
			key: `${fieldId}|${row.ruleId}|${row.eventDate}`
		});
	};
	const startDate = hourNow < 9 ? shiftDate(today, -1) : today;
	for (let i = 0; i <= 8; i++) {
		const date = shiftDate(startDate, i);
		if (date > shiftDate(today, 7)) break;
		const window = nightHours(bundle.hourly, date);
		if (window.length === 0) continue;
		if (nowStamp > `${shiftDate(date, 1)}T09:00`) continue;
		const ahead = window.filter((hour) => hour.t >= nowStamp.slice(0, 13) + ":00" && hour.f != null);
		if (ahead.length === 0) continue;
		let low = ahead[0].f;
		let lowAt = ahead[0].t;
		for (const hour of ahead) if (hour.f != null && hour.f < low) {
			low = hour.f;
			lowAt = hour.t;
		}
		const startStamp = `${date}T18:00`;
		const hoursAway = Math.max(0, hoursBetween(nowStamp.slice(0, 16), startStamp));
		const hours = window.flatMap((hour) => hour.f == null ? [] : [{
			t: hour.t,
			f: hour.f
		}]);
		const night = md(date) >= "03-01" && md(date) <= "05-31";
		const freezeWindow = night || md(date) >= "10-01" && md(date) <= "12-15";
		const detail = `low ${tempText(low, unit)} at ${clockLabel(lowAt)}`;
		if (freezeWindow && low <= L.freezeF) {
			const severity = hoursAway <= 48 ? 3 : hoursAway <= L.leadH ? 2 : 1;
			const title = severity === 3 ? "Freeze warning" : severity === 2 ? "Freeze watch" : "Freeze outlook";
			push({
				ruleId: "freeze",
				rule: "freeze",
				hazard: "frost",
				severity,
				eventDate: date,
				startsAt: stampMs(startStamp),
				title,
				when: whenLabel("night", date, today, zone, nowMs),
				value: tempText(low, unit),
				detail,
				limit: L.freezeF,
				action: "Start frost protection.",
				hours,
				lowAt,
				metric: Math.round(low)
			});
		} else if (night && low > L.freezeF && low <= L.frostWatchF) {
			const severity = hoursAway <= L.leadH ? 2 : 1;
			push({
				ruleId: "frost",
				rule: "frost",
				hazard: "frost",
				severity,
				eventDate: date,
				startsAt: stampMs(startStamp),
				title: severity === 2 ? "Frost watch" : "Frost outlook",
				when: whenLabel("night", date, today, zone, nowMs),
				value: tempText(low, unit),
				detail,
				limit: L.frostWatchF,
				action: "Check the frost plan. Watch the evening forecast.",
				hours,
				lowAt,
				metric: Math.round(low)
			});
		}
	}
	const days = bundle.daily.filter((day) => day.date >= today && day.date <= shiftDate(today, 6));
	const heatDays = days.filter((day) => inRange(day.date, "06-01", "09-30") && day.maxF != null);
	let index = 0;
	while (index < heatDays.length) {
		if (!((heatDays[index].maxF ?? 0) >= L.heatF + 2)) {
			index += 1;
			continue;
		}
		let end = index;
		while (end + 1 < heatDays.length && heatDays[end + 1].date === shiftDate(heatDays[end].date, 1) && (heatDays[end + 1].maxF ?? 0) >= L.heatF + 2) end += 1;
		if (end - index + 1 >= 3) {
			const first = heatDays[index];
			if (Math.max(0, hoursBetween(`${today}T00:00`, `${first.date}T00:00`)) <= 48 && first.maxF != null) push({
				ruleId: "heat",
				rule: "heat",
				hazard: "heat",
				severity: 3,
				eventDate: first.date,
				startsAt: stampMs(`${first.date}T12:00`),
				title: "Heat warning",
				when: whenLabel("day", first.date, today, zone, nowMs),
				value: `high ${tempText(first.maxF, unit)}`,
				detail: `high ${tempText(first.maxF, unit)}`,
				limit: L.heatF,
				action: "Irrigate 1–3 days ahead. Skip west-side leaf pulling.",
				metric: Math.round(first.maxF)
			});
		}
		index = end + 1;
	}
	for (const day of days) {
		const away = Math.max(0, hoursBetween(`${today}T00:00`, `${day.date}T00:00`));
		if (inRange(day.date, "06-01", "09-30") && day.maxF != null) {
			if (day.maxF >= L.heatF && away <= 72) push({
				ruleId: "heat",
				rule: "heat",
				hazard: "heat",
				severity: 2,
				eventDate: day.date,
				startsAt: stampMs(`${day.date}T12:00`),
				title: "Heat watch",
				when: whenLabel("day", day.date, today, zone, nowMs),
				value: `high ${tempText(day.maxF, unit)}`,
				detail: `high ${tempText(day.maxF, unit)}`,
				limit: L.heatF,
				action: "Irrigate 1–3 days ahead. Skip west-side leaf pulling.",
				metric: Math.round(day.maxF)
			});
			else if (day.maxF >= L.heatF || day.maxF >= sunburnF) push({
				ruleId: "heat",
				rule: "heat",
				hazard: "heat",
				severity: 1,
				eventDate: day.date,
				startsAt: stampMs(`${day.date}T12:00`),
				title: "Heat outlook",
				when: whenLabel("day", day.date, today, zone, nowMs),
				value: `high ${tempText(day.maxF, unit)}`,
				detail: `high ${tempText(day.maxF, unit)}`,
				limit: L.heatF,
				action: "Irrigate 1–3 days ahead. Skip west-side leaf pulling.",
				metric: Math.round(day.maxF)
			});
		}
		if (inRange(day.date, "04-01", "06-15") && day.gustMph != null && day.gustMph >= L.gustMph) {
			const peak = bundle.hourly.filter((hour) => hour.t.startsWith(day.date) && hour.gust != null).sort((a, b) => (b.gust ?? 0) - (a.gust ?? 0))[0];
			const severity = day.gustMph >= 58 && away <= 48 ? 3 : away <= 72 ? 2 : 1;
			const gust = Math.round(day.gustMph);
			push({
				ruleId: "wind",
				rule: "wind",
				hazard: "wind",
				severity,
				eventDate: day.date,
				startsAt: stampMs(`${day.date}T12:00`),
				title: severity === 3 ? "Wind warning" : severity === 2 ? "Wind watch" : "Wind outlook",
				when: whenLabel("day", day.date, today, zone, nowMs),
				value: `gusts ${gust} mph`,
				detail: peak ? `peak ${clockLabel(peak.t)}` : "",
				action: "Tie shoots. Move sprays to a calm window.",
				metric: gust
			});
		} else if (inRange(day.date, "04-01", "06-15") && day.gustMph != null && day.gustMph >= 58 && away <= 48) {
			const gust = Math.round(day.gustMph);
			push({
				ruleId: "wind",
				rule: "wind",
				hazard: "wind",
				severity: 3,
				eventDate: day.date,
				startsAt: stampMs(`${day.date}T12:00`),
				title: "Wind warning",
				when: whenLabel("day", day.date, today, zone, nowMs),
				value: `gusts ${gust} mph`,
				detail: "",
				action: "Tie shoots. Move sprays to a calm window.",
				metric: gust
			});
		}
		if (day.precipIn != null && day.precipIn >= 1) {
			const severity = away <= 72 ? 2 : 1;
			push({
				ruleId: "rain",
				rule: "rain",
				hazard: "rain",
				severity,
				eventDate: day.date,
				startsAt: stampMs(`${day.date}T12:00`),
				title: severity === 2 ? "Rain watch" : "Rain outlook",
				when: whenLabel("day", day.date, today, zone, nowMs),
				value: `${day.precipIn.toFixed(1)} in`,
				detail: `${day.precipIn.toFixed(1)} in`,
				action: "Check drainage. Plan scouting after the rain.",
				metric: Math.round(day.precipIn * 10) / 10
			});
		}
	}
	for (const alert of bundle.alerts) {
		const onsetMs = alert.onset ? Date.parse(alert.onset) : NaN;
		const passed = !Number.isFinite(onsetMs) || onsetMs <= nowMs;
		let eventDate = today;
		if (!passed && Number.isFinite(onsetMs)) {
			const date = todayInZone(zone, new Date(onsetMs));
			eventDate = hourInZone(zone, new Date(onsetMs)) < 9 ? shiftDate(date, -1) : date;
		} else eventDate = hourNow < 9 ? shiftDate(today, -1) : today;
		const hazard = hazardOf(alert.event);
		push({
			ruleId: `nws:${alert.id}`,
			rule: "nws",
			hazard,
			severity: nwsSeverity(alert.event),
			eventDate,
			startsAt: Number.isFinite(onsetMs) ? onsetMs : nowMs,
			title: sentence(alert.event),
			when: whenLabel(hazard === "frost" ? "night" : "day", eventDate, today, zone, nowMs),
			value: "",
			detail: alert.headline,
			action: alert.instruction.trim() || "Read the NWS statement.",
			nws: {
				headline: alert.headline,
				description: alert.description,
				instruction: alert.instruction,
				ends: alert.ends
			}
		});
	}
	return out;
}
function clockLabel(t) {
	const [hStr, mStr] = (t.includes("T") ? t.slice(11, 16) : t.slice(0, 5)).split(":");
	const h = Number(hStr) || 0;
	const m = Number(mStr) || 0;
	const period = h >= 12 ? "PM" : "AM";
	const h12 = h % 12 || 12;
	return m === 0 ? `${h12} ${period}` : `${h12}:${String(m).padStart(2, "0")} ${period}`;
}
function visibleWarnings(findings, prefs) {
	const leveled = findings.filter((row) => row.hazard === "other" || prefs.hazards[row.hazard] !== false).filter((row) => prefs.level === "fewer" ? row.severity === 3 : prefs.level === "normal" ? row.severity >= 2 : row.severity >= 1);
	const best = /* @__PURE__ */ new Map();
	for (const row of leveled) {
		const id = `${row.eventDate}|${row.hazard}`;
		const have = best.get(id);
		if (!have) {
			best.set(id, row);
			continue;
		}
		if (row.severity > have.severity) best.set(id, row);
		else if (row.severity === have.severity && row.rule === "nws" && have.rule !== "nws") best.set(id, row);
	}
	return [...best.values()].sort((a, b) => b.severity - a.severity || a.startsAt - b.startsAt);
}
var SOURCE = new Set(WATER_SOURCE_TYPES);
new Set(NITRATE_UNITS);
var OPTIONAL_NUM = [
	"ph",
	"ecDsM",
	"tdsPpm",
	"bicarbonateMeq",
	"carbonateMeq",
	"boronPpm",
	"chloridePpm",
	"sodiumPpm",
	"sar",
	"nh4nPpm"
];
function text(value, max) {
	if (typeof value !== "string") return "";
	return value.trim().slice(0, max);
}
function num(value) {
	if (typeof value !== "number" || !Number.isFinite(value)) return void 0;
	return value;
}
/** Required fields only. Optional suitability numbers are copied when they are finite. No bands. */
function cleanWaterTest(raw) {
	if (!raw || typeof raw.id !== "string" || !raw.id.trim() || raw.id.length > 80) return null;
	if (typeof raw.date !== "string" || !isDateOnly(raw.date)) return null;
	if (typeof raw.sourceType !== "string" || !SOURCE.has(raw.sourceType)) return null;
	const sourceName = text(raw.sourceName, 80);
	if (!sourceName) return null;
	const nitrate = num(raw.nitratePpm);
	if (nitrate == null || nitrate < 0) return null;
	const units = raw.nitrateUnits === "NO3" || raw.nitrateUnits === "NO3-N" ? raw.nitrateUnits : "NO3-N";
	const next = {
		id: raw.id.trim(),
		date: raw.date,
		sourceType: raw.sourceType,
		sourceName,
		nitratePpm: nitrate,
		nitrateUnits: units
	};
	const lab = text(raw.labName, 80);
	if (lab) next.labName = lab;
	if (raw.method === "lab" || raw.method === "meter") next.method = raw.method;
	const note = text(raw.note, 200);
	if (note) next.note = note;
	for (const key of OPTIONAL_NUM) {
		const value = num(raw[key]);
		if (value != null) next[key] = value;
	}
	if (raw.picked === true) next.picked = true;
	return next;
}
function waterTestIssues(raw) {
	if (!raw?.id || raw.id.length > 80) return "That water test is missing an id.";
	if (typeof raw.date !== "string" || !isDateOnly(raw.date)) return "Pick the sample date.";
	if (typeof raw.sourceType !== "string" || !SOURCE.has(raw.sourceType)) return "Pick a source.";
	if (!text(raw.sourceName, 80)) return "Name the well or district.";
	if (typeof raw.nitratePpm !== "number" || !Number.isFinite(raw.nitratePpm) || raw.nitratePpm < 0) return "Enter nitrate.";
	if (raw.nitrateUnits !== "NO3-N" && raw.nitrateUnits !== "NO3") return "Pick NO3-N or NO3.";
	if (raw.method != null && raw.method !== "lab" && raw.method !== "meter") return "Method is lab or meter.";
	for (const key of OPTIONAL_NUM) {
		const value = raw[key];
		if (value == null || value === "") continue;
		if (typeof value !== "number" || !Number.isFinite(value)) return "Check the numbers.";
	}
	return null;
}
/** Older books have no tests. Invalid rows are left out; stored optional numbers are not clamped. */
function normalizeWaterTests(raw) {
	if (!Array.isArray(raw)) return [];
	const out = [];
	for (const row of raw) {
		const next = cleanWaterTest(row);
		if (next) out.push(next);
	}
	out.sort((a, b) => a.date < b.date ? 1 : a.date > b.date ? -1 : a.id < b.id ? -1 : 1);
	return out;
}
/** Chip labels → stored keys. Only the keys are stored. */
var BLOCK_IRRIGATION_CHIPS = [
	{
		label: "None",
		key: "none"
	},
	{
		label: "Drip",
		key: "drip"
	},
	{
		label: "Sprinkler",
		key: "sprinkler"
	},
	{
		label: "Furrow",
		key: "furrow"
	}
];
var BLOCK_FLOOR_CHIPS = [
	{
		label: "Legume",
		key: "legume"
	},
	{
		label: "Winter",
		key: "winter"
	},
	{
		label: "Summer",
		key: "summer"
	},
	{
		label: "Sod",
		key: "sod"
	},
	{
		label: "Bare",
		key: "bare"
	}
];
var BLOCK_PRUNINGS_CHIPS = [{
	label: "Left",
	key: "left"
}, {
	label: "Removed",
	key: "removed"
}];
function known(value, chips) {
	return chips.find((chip) => chip.key === value)?.key;
}
/** Known keys and values only. Deficit only with drip. No fact left → undefined (no empty husk). */
function cleanBlockFacts(raw) {
	if (!raw || typeof raw !== "object" || Array.isArray(raw)) return void 0;
	const item = raw;
	const out = {};
	const irrigation = known(item.irrigation, BLOCK_IRRIGATION_CHIPS);
	const floor = known(item.floor, BLOCK_FLOOR_CHIPS);
	const prunings = known(item.prunings, BLOCK_PRUNINGS_CHIPS);
	if (irrigation) out.irrigation = irrigation;
	if (irrigation === "drip" && item.deficit === true) out.deficit = true;
	if (floor) out.floor = floor;
	if (prunings) out.prunings = prunings;
	if (!out.irrigation && !out.floor && !out.prunings) return void 0;
	if (typeof item.updatedAt === "string" && item.updatedAt.length <= 40) out.updatedAt = item.updatedAt;
	return out;
}
/** applyOp side: put one change onto the stored object. null clears a key; undefined/absent leaves it. */
function mergeBlockFacts(current, change) {
	const next = { ...cleanBlockFacts(current) ?? {} };
	if (change && typeof change === "object" && !Array.isArray(change)) for (const [key, value] of Object.entries(change)) {
		if (value === void 0) continue;
		if (value === null) delete next[key];
		else next[key] = value;
	}
	return cleanBlockFacts(next);
}
function fullEdge(vinesPerRow) {
	return {
		start: 1,
		end: vinesPerRow,
		startLocked: false,
		endLocked: false
	};
}
/** Count-each-row becomes the same edges Move row ends would set. Anything else stays a full rectangle. */
function edgesFromCounts(rows, vinesPerRow, rowCounts) {
	if (rowCounts && rowCounts.length === rows && rowCounts.every((count) => Number.isInteger(count) && count >= 1 && count <= vinesPerRow)) return rowCounts.map((end) => ({
		start: 1,
		end,
		startLocked: false,
		endLocked: false
	}));
	return Array.from({ length: rows }, () => fullEdge(vinesPerRow));
}
function blankField(input) {
	const n = input.rows * input.vinesPerRow;
	return {
		id: input.id,
		name: input.name.trim(),
		rows: input.rows,
		vinesPerRow: input.vinesPerRow,
		vineFt: input.vineFt,
		rowFt: input.rowFt,
		headlandFt: input.headlandFt,
		acresOverride: null,
		lat: input.lat,
		lon: input.lon,
		elevationFt: input.elevationFt ?? null,
		weatherZip: input.weatherZip,
		timezone: input.timezone ?? "",
		property: (input.property ?? "").trim().slice(0, 40),
		version: 0,
		deletedAt: null,
		createdAt: input.now,
		updatedAt: input.now,
		updatedBy: null,
		edges: edgesFromCounts(input.rows, input.vinesPerRow, input.rowCounts),
		states: Array.from({ length: n }, () => "vacant"),
		valveIds: Array.from({ length: n }, () => ""),
		varietalIds: Array.from({ length: n }, () => ""),
		cropIds: Array.from({ length: n }, () => ""),
		valves: [],
		varietals: [],
		phenology: [],
		ripeness: [],
		harvests: [],
		scouts: [],
		soils: [],
		fertilizers: [],
		runs: [],
		schedules: [],
		maintenance: [],
		labor: [],
		projects: [],
		sprays: [],
		vigor: [],
		water: cloneWater(DEFAULT_WATER),
		weatherPoint: input.weatherPoint ?? { kind: "grid" },
		weatherBook: emptyWeatherBook(),
		...input.grapeUse === "wine" || input.grapeUse === "table" ? { grapeUse: input.grapeUse } : {},
		...Number.isInteger(input.newPlanting) ? { newPlanting: input.newPlanting } : {}
	};
}
var TRELLIS_KINDS = [
	"vsp",
	"sprawl",
	"quad",
	"lyre",
	"other"
];
/** Known kinds stay. Anything else, including a blank, is absent. */
function cleanTrellis(value) {
	return typeof value === "string" && TRELLIS_KINDS.includes(value) ? value : void 0;
}
/** Copper and boron warning settings. Absent means both published limits stay on. */
function cleanFieldCaps(value) {
	if (!value || typeof value !== "object") return null;
	const raw = value;
	const out = {};
	for (const key of ["Cu", "B"]) {
		const item = raw[key];
		if (!item || typeof item !== "object") continue;
		const mode = item.mode === "own" || item.mode === "off" || item.mode === "default" ? item.mode : null;
		if (!mode) continue;
		const own = typeof item.ownGPerAc === "number" && Number.isFinite(item.ownGPerAc) && item.ownGPerAc >= 0 ? item.ownGPerAc : void 0;
		out[key] = own != null ? {
			mode,
			ownGPerAc: own
		} : { mode };
	}
	return out.Cu || out.B ? out : null;
}
/** Absent, blank, and unknown all read as VSP. */
function trellisOf(doc) {
	return cleanTrellis(doc?.trellis) ?? "vsp";
}
/** Varietal override, otherwise the field trellis. */
function varietalTrellis(varietal, doc) {
	return cleanTrellis(varietal?.trellisKind) ?? trellisOf(doc);
}
/** 1–30 ft, at most one decimal. */
function parseSpacingFt(value) {
	const n = typeof value === "number" ? value : typeof value === "string" ? Number(value.trim()) : NaN;
	if (!Number.isFinite(n)) return { ok: false };
	const tenths = Math.round(n * 10);
	if (Math.abs(n * 10 - tenths) > 1e-6) return { ok: false };
	const ft = tenths / 10;
	if (ft < 1 || ft > 30) return { ok: false };
	return {
		ok: true,
		ft
	};
}
function fieldNameTaken(fields, name, exceptId = "") {
	const key = name.trim().toLowerCase();
	if (!key) return false;
	return fields.some((field) => field.id !== exceptId && !field.deletedAt && !field.purgedAt && field.name.trim().toLowerCase() === key);
}
function checkFieldShape(doc) {
	if (!doc.id || doc.id.length > 80) return {
		ok: false,
		reason: "Field id is missing."
	};
	const name = doc.name.trim();
	if (!name || name.length > 60) return {
		ok: false,
		reason: "Name must be 1 to 60 characters."
	};
	if (!Number.isInteger(doc.rows) || doc.rows < 1 || doc.rows > 600) return {
		ok: false,
		reason: "Rows must be a whole number from 1 to 600."
	};
	if (!Number.isInteger(doc.vinesPerRow) || doc.vinesPerRow < 1 || doc.vinesPerRow > 600) return {
		ok: false,
		reason: "Vines in the longest row must be a whole number from 1 to 600."
	};
	if (!parseSpacingFt(doc.vineFt).ok) return {
		ok: false,
		reason: "Vine spacing must be 1 to 30 ft."
	};
	if (!validRowFt(doc.rowFt)) return {
		ok: false,
		reason: "Row spacing must be 1 to 30 ft."
	};
	if (!validHeadlandFt(doc.headlandFt)) return {
		ok: false,
		reason: "Headland must be 0 to 500 ft."
	};
	const n = doc.rows * doc.vinesPerRow;
	if (doc.states.length !== n || doc.valveIds.length !== n || doc.varietalIds.length !== n) return {
		ok: false,
		reason: "The vine grid does not match the row count."
	};
	if (doc.cropIds != null && doc.cropIds.length !== n) return {
		ok: false,
		reason: "The vine grid does not match the row count."
	};
	if (doc.edges.length !== doc.rows) return {
		ok: false,
		reason: "Every row needs an edge."
	};
	for (const state of doc.states) if (!CELL_STATES.includes(state)) return {
		ok: false,
		reason: "A vine has an unknown state."
	};
	if (doc.lat != null && (!Number.isFinite(doc.lat) || doc.lat < -90 || doc.lat > 90)) return {
		ok: false,
		reason: "Latitude must be between -90 and 90."
	};
	if (doc.lon != null && (!Number.isFinite(doc.lon) || doc.lon < -180 || doc.lon > 180)) return {
		ok: false,
		reason: "Longitude must be between -180 and 180."
	};
	if (doc.weatherZip != null && doc.weatherZip !== "" && !/^\d{5}$/.test(doc.weatherZip)) return {
		ok: false,
		reason: "ZIP must be 5 digits."
	};
	if (doc.elevationFt != null && (!Number.isFinite(doc.elevationFt) || doc.elevationFt < -1400 || doc.elevationFt > 2e4)) return {
		ok: false,
		reason: "Elevation must be between -1,400 and 20,000 ft."
	};
	if (doc.timezone && !/^[A-Za-z0-9_+-]+(?:\/[A-Za-z0-9_+-]+)*$/.test(doc.timezone)) return {
		ok: false,
		reason: "Time zone is not a place name."
	};
	if (doc.property != null && doc.property.trim().length > 40) return {
		ok: false,
		reason: "Vineyard name must be 40 characters or fewer."
	};
	if (doc.acresOverride != null && (!Number.isFinite(doc.acresOverride) || doc.acresOverride < 0)) return {
		ok: false,
		reason: "Acre override must be a positive number."
	};
	return { ok: true };
}
var KC_KEYS = [
	"dormant",
	"bud",
	"shoot",
	"bloom",
	"veraison",
	"ripening",
	"post"
];
function cloneWater(prefs) {
	return {
		...prefs,
		kc: { ...prefs.kc }
	};
}
function clamp(value, lo, hi, fallback) {
	if (!Number.isFinite(value)) return fallback;
	if (value < lo) return lo;
	if (value > hi) return hi;
	return value;
}
/** Typed fruit-N override. Absent, blank, or unusable becomes null so the crop default stands. Not a rate. */
function cleanFruitN(value) {
	if (typeof value !== "number" || !Number.isFinite(value) || value < 0 || value > 100) return null;
	return Math.round(value * 1e3) / 1e3;
}
function normalizeWater(raw) {
	const kc = { ...DEFAULT_WATER.kc };
	for (const key of KC_KEYS) {
		const value = raw?.kc?.[key];
		kc[key] = clamp(typeof value === "number" ? value : kc[key], 0, 1.5, DEFAULT_WATER.kc[key]);
	}
	const canopy = raw?.canopyPct;
	return {
		efficiency: clamp(typeof raw?.efficiency === "number" ? raw.efficiency : DEFAULT_WATER.efficiency, .05, 1, DEFAULT_WATER.efficiency),
		rainIn: clamp(typeof raw?.rainIn === "number" ? raw.rainIn : DEFAULT_WATER.rainIn, 0, 5, DEFAULT_WATER.rainIn),
		rainSkip: raw?.rainSkip === false ? false : true,
		canopyPct: canopy == null ? null : clamp(canopy, 0, 100, 0),
		kc
	};
}
function normalizeSettings(raw, opened, noRate) {
	const rows = [];
	if (Array.isArray(raw)) for (const item of raw) {
		if (!item || typeof item !== "object") continue;
		const row = item;
		if (typeof row.emitters !== "number" || typeof row.gph !== "number" || typeof row.from !== "string") continue;
		if (!isDateOnly(row.from) || row.emitters <= 0 || row.emitters > 100 || row.gph <= 0 || row.gph > 1e3) continue;
		rows.push({
			emitters: row.emitters,
			gph: row.gph,
			from: row.from
		});
	}
	if (rows.length === 0) {
		if (noRate) return [];
		return [{
			emitters: DEFAULT_DRIP.emitters,
			gph: DEFAULT_DRIP.gph,
			from: opened
		}];
	}
	rows.sort((a, b) => a.from < b.from ? -1 : 1);
	return rows;
}
function normalizeValve(raw, opened) {
	const color = MAP_COLORS.includes(raw.color) ? raw.color : MAP_COLORS[0];
	const noRate = raw.noRate === true;
	return {
		id: raw.id,
		name: typeof raw.name === "string" ? raw.name : "",
		color,
		notes: typeof raw.notes === "string" ? raw.notes : "",
		deletedAt: raw.deletedAt ?? null,
		settings: normalizeSettings(raw.settings, opened, noRate),
		cappedEmitters: typeof raw.cappedEmitters === "number" && raw.cappedEmitters >= 0 ? Math.min(100, Math.round(raw.cappedEmitters)) : 0,
		...noRate ? { noRate: true } : {}
	};
}
function normalizeLabor(raw) {
	if (!Array.isArray(raw)) return [];
	const out = [];
	for (const item of raw) {
		if (!item || typeof item !== "object") continue;
		const row = item;
		const hours = typeof row.hours === "number" ? parseHours(row.hours) : null;
		const crew = Number(row.crew);
		const date = typeof row.date === "string" ? row.date : "";
		const id = typeof row.id === "string" ? row.id : "";
		if (!id || !isDateOnly(date) || hours == null || !Number.isInteger(crew) || crew < 1 || crew > 200) continue;
		const category = row.category === "field" || row.category === "canopy" || row.category === "irrigation" || row.category === "fertilizer" || row.category === "pest" || row.category === "plant" || row.category === "harvest" || row.category === "misc" ? row.category : "misc";
		const issueId = cleanIssueId(row.issueId);
		out.push({
			id: id.slice(0, 80),
			date,
			task: String(row.task ?? "").trim().slice(0, 80),
			crew,
			workers: String(row.workers ?? "").trim().slice(0, 200),
			hours,
			category,
			varietalId: typeof row.varietalId === "string" ? row.varietalId : "",
			valveId: category === "irrigation" && typeof row.valveId === "string" ? row.valveId : "",
			projectId: typeof row.projectId === "string" && row.projectId.trim() ? row.projectId.trim() : null,
			projectName: typeof row.projectName === "string" && row.projectName.trim() ? row.projectName.trim().slice(0, 80) : null,
			note: String(row.note ?? "").trim().slice(0, 200),
			userId: typeof row.userId === "string" ? row.userId : "",
			savedBy: typeof row.savedBy === "string" ? row.savedBy.trim().slice(0, 80) : "",
			deviceId: typeof row.deviceId === "string" ? row.deviceId.slice(0, 80) : "",
			deviceLabel: typeof row.deviceLabel === "string" ? row.deviceLabel.trim().slice(0, 80) : "",
			updatedAt: typeof row.updatedAt === "string" ? row.updatedAt : "",
			deletedAt: typeof row.deletedAt === "string" && row.deletedAt ? row.deletedAt : null,
			...issueId ? { issueId } : {},
			...readPlanSeason(row.planSeason) != null ? { planSeason: readPlanSeason(row.planSeason) } : {}
		});
	}
	return out;
}
function normalizeProject(raw, now) {
	if (!raw || typeof raw !== "object") return null;
	const id = typeof raw.id === "string" && raw.id.trim() ? raw.id.trim() : "";
	const name = typeof raw.name === "string" ? raw.name.trim().slice(0, 80) : "";
	if (!id || !name) return null;
	const category = isLaborCategory(raw.category) ? raw.category : "field";
	const targetHours = typeof raw.targetHours === "number" && Number.isFinite(raw.targetHours) && raw.targetHours > 0 ? Math.round(raw.targetHours * 100) / 100 : null;
	const varietalId = typeof raw.varietalId === "string" && raw.varietalId.trim() ? raw.varietalId.trim() : null;
	const valveId = category === "irrigation" && typeof raw.valveId === "string" && raw.valveId.trim() ? raw.valveId.trim() : null;
	const notes = typeof raw.notes === "string" ? raw.notes.trim().slice(0, 240) : "";
	const status = raw.status === "done" ? "done" : raw.status === "draft" ? "draft" : "active";
	const createdAt = typeof raw.createdAt === "string" && raw.createdAt ? raw.createdAt : now ?? (/* @__PURE__ */ new Date()).toISOString();
	const updatedAt = typeof raw.updatedAt === "string" && raw.updatedAt ? raw.updatedAt : createdAt;
	const deletedAt = typeof raw.deletedAt === "string" && raw.deletedAt ? raw.deletedAt : null;
	const completedAt = status === "done" ? typeof raw.completedAt === "string" && raw.completedAt ? raw.completedAt : updatedAt : null;
	const startDate = typeof raw.startDate === "string" && isDateOnly(raw.startDate) ? raw.startDate : null;
	const dueDate = typeof raw.dueDate === "string" && isDateOnly(raw.dueDate) ? raw.dueDate : null;
	const people = Array.isArray(raw.people) ? raw.people.flatMap((item) => typeof item === "string" && item.trim() ? [item.trim().slice(0, 40)] : []).slice(0, 12) : [];
	return {
		id,
		name,
		category,
		targetHours,
		varietalId,
		valveId,
		notes,
		status,
		completedAt,
		createdAt,
		updatedAt,
		deletedAt,
		...startDate ? { startDate } : {},
		...dueDate ? { dueDate } : {},
		...people.length ? { people } : {}
	};
}
/** A logged split. Bad numbers drop. Older runs simply have none. */
function cleanRunFlow(raw) {
	if (!raw || typeof raw !== "object") return void 0;
	const flow = raw;
	if (typeof flow.galHr !== "number" || !Number.isFinite(flow.galHr) || flow.galHr < 0) return void 0;
	const byVarietal = {};
	if (flow.byVarietal && typeof flow.byVarietal === "object") for (const [id, value] of Object.entries(flow.byVarietal)) {
		const key = id.trim().slice(0, 80);
		if (!key || typeof value !== "number" || !Number.isFinite(value) || value < 0) continue;
		byVarietal[key] = value;
	}
	const vines = typeof flow.vines === "number" && Number.isFinite(flow.vines) && flow.vines > 0 ? Math.round(flow.vines) : void 0;
	return {
		galHr: flow.galHr,
		byVarietal,
		...vines ? { vines } : {}
	};
}
function normalizeRun(raw, index) {
	const id = typeof raw.id === "string" && raw.id ? raw.id : `legacy-run-${index}`;
	const minutes = typeof raw.minutes === "number" ? raw.minutes : typeof raw.hours === "number" ? Math.round(raw.hours * 60) : 0;
	if (!Number.isFinite(minutes)) return null;
	const whole = Math.round(minutes);
	return {
		id,
		valveId: typeof raw.valveId === "string" ? raw.valveId : "",
		date: typeof raw.date === "string" ? raw.date : "",
		time: typeof raw.time === "string" ? raw.time : "00:00",
		minutes: Math.min(1440, Math.max(1, whole || 1)),
		status: raw.status === "skipped" ? "skipped" : "ran",
		note: typeof raw.note === "string" ? raw.note : "",
		...typeof raw.source === "string" && raw.source.trim() ? { source: raw.source.trim().slice(0, 80) } : {},
		...readPlanSeason(raw.planSeason) != null ? { planSeason: readPlanSeason(raw.planSeason) } : {},
		...cleanRunFlow(raw.flow) ? { flow: cleanRunFlow(raw.flow) } : {}
	};
}
/** Ids already removed. A string or `{ id }` both count. Duplicates drop. */
function normalizeDropped(raw) {
	if (!Array.isArray(raw)) return [];
	const out = [];
	const seen = /* @__PURE__ */ new Set();
	for (const item of raw) {
		const text = (typeof item === "string" ? item : item && typeof item === "object" && typeof item.id === "string" ? item.id : "").trim().slice(0, 80);
		if (!text || seen.has(text)) continue;
		seen.add(text);
		out.push({ id: text });
	}
	return out;
}
function droppedIdSet(doc) {
	return new Set(normalizeDropped(doc.droppedSends).map((row) => row.id));
}
function rememberDropped(doc, ids) {
	const next = normalizeDropped(doc.droppedSends);
	const seen = new Set(next.map((row) => row.id));
	for (const id of ids) {
		const text = typeof id === "string" ? id.trim().slice(0, 80) : "";
		if (!text || seen.has(text)) continue;
		seen.add(text);
		next.push({ id: text });
	}
	if (next.length) doc.droppedSends = next;
	else delete doc.droppedSends;
}
/** Let a deleted send be saved again. Used only by Undo of that delete. */
function forgetDropped(doc, ids) {
	const drop = new Set(ids.map((id) => typeof id === "string" ? id.trim().slice(0, 80) : "").filter(Boolean));
	if (drop.size === 0) return;
	const next = normalizeDropped(doc.droppedSends).filter((row) => !drop.has(row.id));
	if (next.length) doc.droppedSends = next;
	else delete doc.droppedSends;
}
function sendDropped(doc, id, eventId) {
	const dropped = droppedIdSet(doc);
	if (id && dropped.has(id)) return true;
	return !!(eventId && dropped.has(eventId));
}
function omitDropped(rows, dropped) {
	if (dropped.size === 0) return rows;
	return rows.filter((row) => !dropped.has(row.id) && !(row.eventId && dropped.has(row.eventId)));
}
/** Fill water fields missing from older books so the map still opens. */
function normalizeDoc(raw) {
	const doc = raw ?? {};
	const opened = typeof doc.createdAt === "string" && isDateOnly(doc.createdAt.slice(0, 10)) ? doc.createdAt.slice(0, 10) : "1970-01-01";
	const valves = Array.isArray(doc.valves) ? doc.valves.map((valve) => normalizeValve(valve, opened)) : [];
	const runs = Array.isArray(doc.runs) ? doc.runs.flatMap((run, index) => {
		const next = normalizeRun(run, index);
		return next ? [next] : [];
	}) : [];
	const elev = typeof doc.elevationFt === "number" && Number.isFinite(doc.elevationFt) ? doc.elevationFt : null;
	const zone = typeof doc.timezone === "string" ? doc.timezone.trim().slice(0, 64) : "";
	const projects = Array.isArray(doc.projects) ? doc.projects.map((item) => normalizeProject(item, typeof doc.updatedAt === "string" ? doc.updatedAt : void 0)).filter((item) => item !== null) : [];
	const labor = normalizeLabor(doc.labor).map((entry) => {
		let projectId = entry.projectId ?? null;
		let projectName = entry.projectName ?? null;
		if (projectId && !projectName) projectName = projects.find((item) => item.id === projectId)?.name ?? null;
		if (!projectId && projectName) {
			const match = projects.find((item) => !item.deletedAt && item.name.trim().toLowerCase() === projectName.trim().toLowerCase());
			if (match) projectId = match.id;
		}
		return {
			...entry,
			projectId,
			projectName
		};
	});
	const next = {
		...doc,
		elevationFt: elev,
		timezone: zone,
		property: typeof doc.property === "string" ? doc.property.trim().slice(0, 40) : "",
		purgedAt: typeof doc.purgedAt === "string" && doc.purgedAt ? doc.purgedAt : null,
		valves,
		varietals: (Array.isArray(doc.varietals) ? doc.varietals : []).flatMap((item) => {
			const next = normalizeVarietal(item);
			return next ? [next] : [];
		}),
		phenology: normalizePhenology(doc.phenology),
		ripeness: normalizeRipeness(doc.ripeness),
		harvests: normalizeHarvests(doc.harvests),
		scouts: normalizeScouts(doc.scouts),
		soils: normalizeSoils(doc.soils),
		fertilizers: normalizeFerts(doc.fertilizers),
		runs,
		schedules: Array.isArray(doc.schedules) ? doc.schedules : [],
		maintenance: Array.isArray(doc.maintenance) ? doc.maintenance : [],
		labor,
		projects,
		sprays: normalizeSprays(doc.sprays),
		vigor: normalizeVigor(doc.vigor),
		water: normalizeWater(doc.water),
		weatherPoint: normalizeWeatherPoint(doc.weatherPoint),
		weatherBook: normalizeWeatherBook(doc.weatherBook),
		...doc.weatherWarn != null ? { weatherWarn: cleanWeatherWarn(doc.weatherWarn) } : {}
	};
	const dropped = normalizeDropped(doc.droppedSends);
	if (dropped.length) next.droppedSends = dropped;
	else delete next.droppedSends;
	const droppedIds = new Set(dropped.map((row) => row.id));
	next.sprays = omitDropped(next.sprays, droppedIds);
	next.fertilizers = omitDropped(next.fertilizers, droppedIds);
	const stages = normalizeSeasonStages(doc.seasonStages);
	if (stages.length) next.seasonStages = stages;
	else delete next.seasonStages;
	if (typeof doc.seasonView === "number" && Number.isInteger(doc.seasonView) && doc.seasonView >= 1900 && doc.seasonView <= 2200) next.seasonView = doc.seasonView;
	else delete next.seasonView;
	const fruitN = cleanFruitN(doc.fruitNLbPerTon);
	if (fruitN == null) delete next.fruitNLbPerTon;
	else next.fruitNLbPerTon = fruitN;
	const trellis = cleanTrellis(doc.trellis);
	if (trellis) next.trellis = trellis;
	else delete next.trellis;
	const waterTests = normalizeWaterTests(doc.waterTests);
	if (waterTests.length) next.waterTests = waterTests;
	else delete next.waterTests;
	if (Array.isArray(doc.cropIds) && next.rows > 0 && next.vinesPerRow > 0) {
		const n = next.rows * next.vinesPerRow;
		next.cropIds = Array.from({ length: n }, (_, index) => explicitCropId(doc.cropIds?.[index]));
	}
	if (doc.grapeUse === "wine" || doc.grapeUse === "table") next.grapeUse = doc.grapeUse;
	else delete next.grapeUse;
	if (typeof doc.newPlanting === "number" && Number.isInteger(doc.newPlanting)) next.newPlanting = doc.newPlanting;
	else delete next.newPlanting;
	const plantedSeason = readPlantedSeason(doc.plantedSeason);
	if (plantedSeason) next.plantedSeason = plantedSeason;
	else delete next.plantedSeason;
	const plantedDate = readPlantedDate(doc.plantedDate);
	if (plantedDate) next.plantedDate = plantedDate;
	else delete next.plantedDate;
	const ageAsked = readAgeAsked(doc.ageAsked);
	if (ageAsked) next.ageAsked = ageAsked;
	else delete next.ageAsked;
	const caps = cleanFieldCaps(doc.caps);
	if (caps) next.caps = caps;
	else delete next.caps;
	const blockFacts = cleanBlockFacts(doc.blockFacts);
	if (blockFacts) next.blockFacts = blockFacts;
	else delete next.blockFacts;
	const lastYield = cleanYieldMap(doc.lastYield);
	if (lastYield) next.lastYield = lastYield;
	else delete next.lastYield;
	if (doc.yieldMigrated === true) next.yieldMigrated = true;
	else delete next.yieldMigrated;
	const record = next;
	if (next.weatherWarn == null) delete next.weatherWarn;
	for (const key of Object.keys(record)) if (key.startsWith("isS") && key.endsWith("ample") && key.length === 8) delete record[key];
	delete next.markSavedBy;
	delete next.markDevice;
	return next;
}
/** A new field does not inherit the sample marker. Grower property names still copy. */
function inheritProperty(property) {
	return property === "Sample data" ? "" : property ?? "";
}
function propertyLabel(doc) {
	return (doc.property ?? "").trim() || "Unnamed vineyard";
}
/** The field's own name. An empty name still uses the vineyard fallback. */
function fieldLabel(doc) {
	return (doc.name ?? "").trim() || propertyLabel(doc);
}
function stateAt(doc, row, vine) {
	if (row < 1 || vine < 1 || row > doc.rows || vine > doc.vinesPerRow) return "vacant";
	return doc.states[cellIndex(doc.vinesPerRow, row, vine)] ?? "vacant";
}
/** Refuse an edge that would leave a live, dead, or baby vine outside the posts. */
function proposeEdge(doc, row, patch) {
	if (!Number.isInteger(row) || row < 1 || row > doc.rows) return {
		ok: false,
		reason: "That row is outside the field."
	};
	const current = doc.edges[row - 1];
	if (patch.start != null && current.startLocked && patch.start !== current.start) return {
		ok: false,
		reason: "The start post on this row is locked."
	};
	if (patch.end != null && current.endLocked && patch.end !== current.end) return {
		ok: false,
		reason: "The end post on this row is locked."
	};
	const start = patch.start ?? current.start;
	const end = patch.end ?? current.end;
	if (!Number.isInteger(start) || !Number.isInteger(end) || start < 0 || end > doc.vinesPerRow + 1) return {
		ok: false,
		reason: "Posts have to sit on a vine."
	};
	const next = {
		start,
		end,
		startLocked: patch.startLocked ?? current.startLocked,
		endLocked: patch.endLocked ?? current.endLocked
	};
	for (let vine = 1; vine <= doc.vinesPerRow; vine += 1) {
		if (!isPlanted(stateAt(doc, row, vine))) continue;
		if (!inField(next, vine)) return {
			ok: false,
			reason: `Row ${row} still has a vine at ${vine}. Move that vine before the post.`
		};
	}
	return {
		ok: true,
		edge: next
	};
}
function autoEdges(doc) {
	const edges = doc.edges.map((edge) => ({ ...edge }));
	const changed = [];
	for (let r = 1; r <= doc.rows; r += 1) {
		const edge = edges[r - 1];
		if (edge.startLocked && edge.endLocked) continue;
		let first = 0;
		let last = 0;
		for (let v = 1; v <= doc.vinesPerRow; v += 1) {
			if (!isPlanted(stateAt(doc, r, v))) continue;
			if (!first) first = v;
			last = v;
		}
		if (!first) continue;
		const next = { ...edge };
		if (!next.startLocked) next.start = first;
		if (!next.endLocked) next.end = last;
		if (next.start > next.end) continue;
		const check = proposeEdge(doc, r, next);
		if (!check.ok) continue;
		if (next.start !== edge.start || next.end !== edge.end) changed.push(r);
		edges[r - 1] = check.edge;
	}
	return {
		edges,
		changed
	};
}
function expandField(doc, spec) {
	const { top, bottom, start, end } = spec;
	for (const n of [
		top,
		bottom,
		start,
		end
	]) if (!Number.isInteger(n) || n < 0) return {
		ok: false,
		reason: "Add a whole number of rows or vines."
	};
	if (top + bottom + start + end === 0) return {
		ok: false,
		reason: "Nothing to add."
	};
	const rows = doc.rows + top + bottom;
	const vinesPerRow = doc.vinesPerRow + start + end;
	const rowLimit = Math.max(doc.rows, 120);
	const vineLimit = Math.max(doc.vinesPerRow, 120);
	if (rows > rowLimit || vinesPerRow > vineLimit) return {
		ok: false,
		reason: "A field stops at 120 rows and 120 vines."
	};
	if (rows > 600 || vinesPerRow > 600) return {
		ok: false,
		reason: "A field stops at 600 rows and 600 vines."
	};
	const states = Array.from({ length: rows * vinesPerRow }, () => "vacant");
	const valveIds = Array.from({ length: rows * vinesPerRow }, () => "");
	const varietalIds = Array.from({ length: rows * vinesPerRow }, () => "");
	const hadCrops = doc.cropIds;
	const cropIds = hadCrops ? Array.from({ length: rows * vinesPerRow }, () => "") : void 0;
	for (let r = 1; r <= doc.rows; r += 1) for (let v = 1; v <= doc.vinesPerRow; v += 1) {
		const from = cellIndex(doc.vinesPerRow, r, v);
		const to = cellIndex(vinesPerRow, r + top, v + start);
		states[to] = doc.states[from];
		valveIds[to] = doc.valveIds[from];
		varietalIds[to] = doc.varietalIds[from];
		if (cropIds && hadCrops) cropIds[to] = hadCrops[from] ?? "";
	}
	const edges = [];
	for (let i = 0; i < top; i += 1) edges.push(fullEdge(vinesPerRow));
	for (const edge of doc.edges) edges.push({
		start: edge.start + start,
		end: edge.end + start,
		startLocked: edge.startLocked,
		endLocked: edge.endLocked
	});
	for (let i = 0; i < bottom; i += 1) edges.push(fullEdge(vinesPerRow));
	return {
		ok: true,
		doc: {
			...doc,
			rows,
			vinesPerRow,
			states,
			valveIds,
			varietalIds,
			...cropIds ? { cropIds } : {},
			edges
		}
	};
}
function activeValves(doc) {
	return doc.valves.filter((valve) => !valve.deletedAt);
}
function activeVarietals(doc) {
	return doc.varietals.filter((varietal) => !varietal.deletedAt);
}
/** Fields that are not deleted or purged. Same rule Data’s Field dropdown uses. */
function activeFields(fields) {
	return fields.filter((field) => !field.deletedAt && !field.purgedAt);
}
function activeProjects(doc) {
	return (doc.projects ?? []).filter((project) => !project.deletedAt && project.status === "active");
}
function draftProjects(doc) {
	return (doc.projects ?? []).filter((project) => !project.deletedAt && project.status === "draft");
}
function completedProjects(doc) {
	return (doc.projects ?? []).filter((project) => !project.deletedAt && project.status === "done").sort((a, b) => (b.completedAt ?? b.updatedAt) > (a.completedAt ?? a.updatedAt) ? 1 : -1);
}
function allProjects(doc) {
	return (doc.projects ?? []).filter((project) => !project.deletedAt);
}
function openIssues(doc) {
	return (doc.scouts ?? []).filter((log) => !log.resolvedAt && !(log.kind === "replant" && log.replant === "done")).sort((a, b) => a.date < b.date ? 1 : -1);
}
function valveName(doc, id) {
	if (!id) return "";
	return doc.valves.find((valve) => valve.id === id)?.name ?? "";
}
function varietalName(doc, id) {
	if (!id) return "";
	return doc.varietals.find((varietal) => varietal.id === id)?.name ?? "";
}
function cellIds(doc, row, vine) {
	const index = cellIndex(doc.vinesPerRow, row, vine);
	return {
		valveId: doc.valveIds[index] ?? "",
		varietalId: doc.varietalIds[index] ?? ""
	};
}
function renumberWarning(spec) {
	if (spec.top > 0 && spec.start > 0) return "Rows and vines already on the map will be renumbered. Row 1 and vine 1 move.";
	if (spec.top > 0) return "Rows already on the map will be renumbered. What is row 1 today moves down.";
	if (spec.start > 0) return "Vines already on the map will be renumbered. What is vine 1 today moves right.";
	return null;
}
function membershipDelta(vinesPerRow, row, before, after) {
	const keys = [];
	for (let vine = 1; vine <= vinesPerRow; vine += 1) if (inField(before, vine) !== inField(after, vine)) keys.push(cellKey(row, vine));
	return keys;
}
var MACRO = [
	"N",
	"P",
	"K",
	"Ca",
	"Mg",
	"S"
];
var MICRO = [
	"Zn",
	"B",
	"Mn",
	"Fe",
	"Cu"
];
function formatBudget(n) {
	if (n == null || !Number.isFinite(n)) return "–";
	const rounded = Math.round((n + Number.EPSILON) * 10) / 10;
	return Number.isInteger(rounded) ? String(rounded) : rounded.toFixed(1);
}
/** Planted vines in these cells × cell area. The headland lane and a typed acreage are not in this. */
function regionAcres(doc, keys) {
	return countCells(doc, keys).vines * cellAcres(doc.vineFt, doc.rowFt);
}
/**
* True when any active varietal has mapped field spaces but zero planted vines.
* In that case the whole field is split by mapped spaces so a drawn area never reads 0 ac.
* Otherwise shares stay on planted vines (bit-identical to the prior rule).
*/
function spaceSplitForZeroVines(doc) {
	for (const item of activeVarietals(doc)) {
		const keys = assignedKeys(doc, doc.varietalIds, item.id);
		if (keys.length === 0) continue;
		const count = countCells(doc, keys);
		if (count.spaces > 0 && count.vines === 0) return true;
	}
	return false;
}
/**
* Water's acre figure. The field label, or a varietal's planted-vine share of that label.
* Not plan acres. A typed acreage and the headland lane stay in this number.
* Falls back to mapped field spaces only when a receiving varietal has cells but 0 vines.
*/
function labelShareAcres(doc, scopeId) {
	const shown = displayAcres(doc).acres;
	if (!scopeId || scopeId === "field") return shown;
	const field = countCells(doc);
	const keys = [];
	for (let r = 1; r <= doc.rows; r += 1) for (let v = 1; v <= doc.vinesPerRow; v += 1) {
		const index = cellIndex(doc.vinesPerRow, r, v);
		if ((doc.varietalIds[index] ?? "") !== scopeId) continue;
		if (!isFieldSpace(doc, r, v)) continue;
		keys.push(cellKey(r, v));
	}
	const count = countCells(doc, keys);
	if (spaceSplitForZeroVines(doc)) {
		if (!(field.spaces > 0)) return 0;
		return count.spaces / field.spaces * shown;
	}
	if (!(field.vines > 0)) return 0;
	return count.vines / field.vines * shown;
}
function assignedKeys(doc, ids, id) {
	const keys = [];
	for (let r = 1; r <= doc.rows; r += 1) for (let v = 1; v <= doc.vinesPerRow; v += 1) {
		if ((ids[cellIndex(doc.vinesPerRow, r, v)] ?? "") !== id) continue;
		if (!isFieldSpace(doc, r, v)) continue;
		keys.push(cellKey(r, v));
	}
	return keys;
}
/** Varietal regions, then valves saved with Group. Empty assignments are skipped. */
function mapBudgetGroups(doc) {
	const out = [];
	const push = (kind, id, name, color, ids) => {
		const keys = assignedKeys(doc, ids, id);
		if (keys.length === 0) return;
		const fieldCount = countCells(doc);
		const count = countCells(doc, keys);
		const vines = count.vines;
		const shown = displayAcres(doc).acres;
		const acres = spaceSplitForZeroVines(doc) ? fieldCount.spaces > 0 ? count.spaces / fieldCount.spaces * shown : 0 : fieldCount.vines > 0 ? vines / fieldCount.vines * shown : 0;
		out.push({
			id: `${kind}:${id}`,
			name: name.trim() || (kind === "varietal" ? "Varietal" : "Group"),
			kind,
			color,
			acres,
			vines
		});
	};
	for (const item of activeVarietals(doc)) push("varietal", item.id, item.name, item.color, doc.varietalIds);
	for (const item of activeValves(doc)) push("group", item.id, item.name, item.color, doc.valveIds);
	return out;
}
/**
* G-SEASON (DESIGN): the season is the calendar year; south of the equator it runs
* July 1 to June 30 and is named by its start year (Appendix B SH note, Gauge note 2).
*/
function seasonOf(date, lat) {
	const year = Number(date.slice(0, 4));
	if (typeof lat === "number" && lat < 0) return Number(date.slice(5, 7)) >= 7 ? year : year - 1;
	return year;
}
/** Plan season stored on a send. A send with no stored season still reads as its calendar year. */
function readPlanSeason(value) {
	if (typeof value === "number" && Number.isInteger(value) && value >= 1900 && value <= 2200) return value;
}
function sendSeason(row, lat) {
	const stored = readPlanSeason(row.planSeason);
	if (stored != null) return stored;
	return seasonOf(row.date ?? "", lat);
}
/**
* M4/M5 B windows: room under every 366-day (1.0 lb/ac) and 730-day (2.0 lb/ac)
* window that holds date D, from dated B amounts in lb (CORE L138-140, L1003-1010).
*/
function boronWindowLeft(entries, date, acres) {
	const day = (iso) => Math.round(Date.parse(`${iso.slice(0, 10)}T00:00:00Z`) / 864e5);
	const d = day(date);
	const sum = (end, span) => entries.reduce((total, row) => {
		const at = day(row.date);
		return at <= end && at >= end - (span - 1) ? total + row.lb : total;
	}, 0);
	let room = Infinity;
	const ends = [d, ...entries.map((row) => day(row.date)).filter((at) => at > d)];
	for (const end of ends) {
		if (end - d <= 365) room = Math.min(room, 1 * acres - sum(end, 366));
		if (end - d <= 729) room = Math.min(room, 2 * acres - sum(end, 730));
	}
	return Math.max(0, room);
}
//#endregion
export { brixAxis as $, visibleWarnings as $a, scoutIssues as $i, isMonthDay as $n, parseEfficiencyPct as $r, fieldAcres as $t, ageLabel as A, toWaterDays as Aa, readWarnPrefs as Ai, growthNo as An, milesBetween as Ar, dailyGdd as At, autoEdges as B, valveGalHr as Ba, restoreResolved as Bi, hourInZone as Bn, normalizeSprays as Br, displayAcres as Bt, acresToArea as C, statusShares as Ca, proposeEdge as Ci, fullEdge as Cn, lookWindow as Cr, cleanYieldMap as Ct, activeVarietals as D, tenthsFromBrix as Da, readAgeAsked as Di, gphEach as Dn, membershipDelta as Dr, completedProjects as Dt, activeValves as E, tempToF as Ea, rateOn as Ei, gddReport as En, mapBudgetGroups as Er, comingRuns as Et, archiveFlagWalkOp as F, validVineFt as Fa, renumberWarning as Fi, harvestRates as Fn, nextRun as Fr, defaultTargets as Ft, babyOz as G, varietalName as Ga, runVolume as Gi, indexCell as Gn, omitDropped as Gr, earliestNow as Gt, azmetById as H, varietalCropId as Ha, runGallons as Hi, hoursTotal as Hn, normalizeVarietal as Hr, draftProjects as Ht, areaSuffix as I, valveApplicationInHr as Ia, replantsTurning as Ii, hasBrix as In, nominalGph as Ir, deleteFlagWalkOp as It, blockPlanStage as J, vigorIssues as Ja, samePerVine as Ji, isBoardIssue as Jn, ozFromLb as Jr, evaluateWarnings as Jt, babyYear as K, varietalRateFace as Ka, runsForWaterSeason as Ki, inheritProperty as Kn, oneDecimal as Kr, effectiveAge as Kt, areaToAcres as L, valveAreaFt2 as La, resolveDays as Li, hasOldCropTag as Ln, normalizeDoc as Lr, demandGalPerVine as Lt, allProjects as M, upNextList as Ma, regionAcres as Mi, growthOpen as Mn, nearestAzmet as Mr, dayWeatherForCalendar as Mt, appliedMinutes as N, upNextWeekCount as Na, regionText as Ni, guessTimezone as Nn, needHoursText as Nr, daysToStore as Nt, addDays as O, timeInZone as Oa, readDripPair as Oi, gpm1 as On, mergeBlockFacts as Or, convertValveLength as Ot, archiveDaysToStore as P, validRowFt as Pa, rememberDropped as Pi, harvestIssues as Pn, nextBaby as Pr, daysToTarget as Pt, boundingRect as Q, vinesOnVarietal as Qa, scheduleOn as Qi, isLaborCategory as Qn, parseCellKey as Qr, fertIssues as Qt, arrangeStations as R, valveBasis as Ra, resolveFieldPoint as Ri, homeForecastView as Rn, normalizeNutrientTags as Rr, demandGalPerVineVarietal as Rt, WEEK_STATE_TEXT as S, stationsAtField as Sa, propertyLabel as Si, ftToLength as Sn, yearStats as So, lightRiskLine as Sr, cleanWeatherWarn as St, activeProjects as T, tallyField as Ta, ranShortText as Ti, galToVolume as Tn, manualError as Tr, clockLabel as Tt, babyLb as U, varietalGalPerVine as Ua, runHasPassed as Ui, inField as Un, normalizeWeatherBook as Ur, dripRateText as Ut, azmetByCode as V, valveName as Va, runGalPerVine as Vi, hoursToMeet as Vn, normalizeThresholds as Vr, displayValveName as Vt, babyMemo as W, varietalIssues as Wa, runLengthText as Wi, inHarvestWindow as Wn, normalizeWeatherPoint as Wr, droppedIdSet as Wt, blockTimingStage as X, vinesOnValve as Xa, savedFlagReports as Xi, isFieldSpace as Xn, ozVineText as Xr, explicitCropId as Xt, blockStageOf as Y, vineCount as Ya, sampleIssues as Yi, isDateOnly as Yn, ozNPerVine as Yr, expandField as Yt, boronWindowLeft as Z, vinesOnValveAndVarietal as Za, scheduleCadence as Zi, isFlagWalkLog as Zn, parseAzmet as Zr, fToTemp as Zt, SOURCE_WILLIAMS as _, stageRail as _a, plantedYoungCells as _i, formatVolume as _n, withClimate as _o, latestShade as _r, cleanScout as _t, ISSUE_CHIPS as a, sendDropped as aa, parseWaterSharePct as ai, flagReportLine as an, weatherEmptyLine as ao, issueMapKeys as ar, cellIds as at, WARN_HAZARDS as b, stationFace as ba, productLb as bi, freshVarietal as bn, withTurned as bo, lengthSuffix as br, cleanVigor as bt, LABOR_CATEGORY_LABEL as c, shiftDate as ca, percentOf as ci, forgetDropped as cn, weatherSourceChip as co, issueTitle as cr, checkFieldShape as ct, MICRO as d, skipFace as da, planAcres as di, formatDay as dn, weekSpanLabel as do, laborCategory as dr, cleanFruitN as dt, seasonCatchup as ea, parseHours as ei, fieldAcresPreview as en, volumeSuffix as eo, isPlanted as er, brixOf as et, NOTE_PRESETS as f, snapshotFlow as fa, planWaterBounds as fi, formatDayRange as fn, weekStrip as fo, laborInSpan as fr, cleanHarvest as ft, SOURCE_SHADE as g, stageForMonth as ga, plantedSnapshot as gi, formatPercent as gn, withAge as go, laborWhereText as gr, cleanSample as gt, SCALE_LINES as h, sprayReiEnd as ha, plantedAcres as hi, formatMonthDay as hn, wholeGdd as ho, laborSpan as hr, cleanRunFlow as ht, BABY_STAGES as i, selectionCensus as ia, parseSpacingFt as ii, fieldZone as in, waterWeek as io, issueCategory as ir, cellDrip as it, agendaBetween as j, todayInZone as ja, recordLinks as ji, growthOf as jn, nearbyLine as jr, daySpan as jt, ageFromPlantedYear as k, timeKey as ka, readPlanSeason as ki, growAnswerLine as kn, mergeDays as kr, countCells as kt, LABOR_CATEGORY_META as l, shiftMonth as la, pestLabel as li, formatBudget as ln, weekGalText as lo, keysInRect as lr, cleanFert as lt, PHENO_LABEL as m, sprayPhiEnd as ma, plannedMinutesAt as mi, formatMonth as mn, weekdayUTC as mo, laborProjectName as mr, cleanPheno as mt, BABY_N_OZ as n, seasonStart as na, parseOpenMeteo as ni, fieldLabel as nn, waterNeedLine as no, isTimeHM as nr, categoryHours as nt, KC_BANDS as o, sendSeason as oa, perVineLines as oi, flagWalkTitle as on, weatherFetchAllowed as oo, issueSeverity as or, cellIndex as ot, NUTRIENT_TAG_KEYS as p, soilIssues as pa, plannedMinutes as pi, formatFixed as pn, weekdaySchedule as po, laborPostReady as pr, cleanIssueId as pt, blankField as q, varietalTrellis as qa, runsInRange as qi, isBaby as qn, openIssues as qr, effectiveRunsInRange as qt, BABY_N_TOP as r, selectionAcres as ra, parseShadePct as ri, fieldNameTaken as rn, waterTestIssues as ro, issueAge as rr, cellAcres as rt, LABOR_CATEGORY_COLOR as s, settingsOn as sa, percentLive as si, flowOf as sn, weatherPageLine as so, issueSpot as sr, cellKey as st, AZMET_STATIONS as t, seasonOf as ta, parseHoursText as ti, fieldBrixAverage as tn, warnDefaults as to, isRectSelection as tr, catchDayName as tt, MACRO as u, showTemp as ua, phenoIssues as ui, formatClock as un, weekRainLine as uo, labelShareAcres as ur, cleanFieldCaps as ut, SOURCE_YOUNG as v, stampPlanted as va, pointKey as vi, formatWhen as vn, withGrowth as vo, lengthFromParts as vr, cleanSoil as vt, activeFields as w, sumGalPerVine as wa, rainPeak as wi, galPerVineDay as wn, lookupZip as wr, climateFromPlace as wt, WARN_LIMITS as x, stationProvider as xa, projectLaborStats as xi, frostEvents as xn, yearPlantedInRange as xo, lengthToFt as xr, cleanWaterTest as xt, SQ_FT_PER_ACRE as y, stateAt as ya, prevBaby as yi, freshLaborCategory as yn, withOz as yo, lengthParts as yr, cleanTrellis as yt, assembleWeek as z, valveFlow as za, restoreFlagWalkOp as zi, homeIssueWindow as zn, normalizeProject as zr, diseasePressure as zt };
