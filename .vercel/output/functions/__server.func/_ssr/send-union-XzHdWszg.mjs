import { r as DEFAULT_DRIP } from "./types-CwWmwDU-.mjs";
import { Dn as gphEach, Gr as omitDropped, Ji as samePerVine, Qr as parseCellKey, Wt as droppedIdSet, er as isPlanted, it as cellDrip, kt as countCells, ot as cellIndex, sn as flowOf } from "./budget-BlvxvT4g.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/send-union-XzHdWszg.js
var POST_DEFAULTS = {
	show: true,
	every: 4,
	primary: true
};
/** Valid settings or null. The field.posts op only saves what passes this. */
function cleanPosts(raw) {
	if (!raw || typeof raw !== "object") return null;
	const p = raw;
	if (typeof p.show !== "boolean" || typeof p.primary !== "boolean") return null;
	if (typeof p.every !== "number" || !Number.isInteger(p.every) || p.every < 2 || p.every > 12) return null;
	return {
		show: p.show,
		every: p.every,
		primary: p.primary
	};
}
/** Settings in use. Absent or unreadable = defaults. Read-only: never writes the doc. */
function postSettings(doc) {
	return cleanPosts(doc.posts) ?? POST_DEFAULTS;
}
/** In-field span of a row: its Edge (end posts) if set, else the grid. Same bounds as walk.ts isWalkable. */
function rowSpan(edge, vinesPerRow) {
	if (vinesPerRow < 1) return null;
	if (!edge) return {
		start: 1,
		end: vinesPerRow
	};
	if (edge.end < edge.start) return null;
	const start = Math.max(1, edge.start);
	const end = Math.min(vinesPerRow, edge.end);
	return end >= start ? {
		start,
		end
	} : null;
}
/**
* T posts of one row as gap numbers: a post at gap g stands between vine g and vine g+1.
* Counted from the row's start end post. Primary on: Post 1 right after the start end post (gap start-1),
* then one every `every` vines, and a far primary right before the far end post (gap end).
* A regular post on the far primary's gap is dropped, so no two posts share a gap; a regular post
* one gap before it stays (the last bay may be a single vine). Primary off: Post 1 after the first
* `every` vines, no primaries. Never a T post at the end post itself. Sorted; index 0 = Post 1.
*/
function rowPosts(span, s) {
	const len = span.end - span.start + 1;
	const gaps = [];
	for (let a = s.primary ? 0 : s.every; a < len; a += s.every) {
		const g = span.start - 1 + a;
		if (s.primary && a > 0 && g === span.end) continue;
		gaps.push(g);
	}
	if (s.primary) gaps.push(span.end);
	return gaps;
}
/**
* Post just behind the walker on this cell. Null when posts are off or the cell is outside the posts.
* Walking right: last post with gap < v. Walking left: first post with gap >= v (the far primary, when on,
* is the first post passed). "End post" only when no T post has been passed yet (primary off).
*/
function postHint(doc, cell, dir) {
	const s = postSettings(doc);
	if (!s.show) return null;
	const span = rowSpan(doc.edges[cell.r - 1], doc.vinesPerRow);
	if (!span || cell.v < span.start || cell.v > span.end) return null;
	const gaps = rowPosts(span, s);
	if (dir > 0) {
		for (let i = gaps.length - 1; i >= 0; i -= 1) if (gaps[i] < cell.v) return {
			post: i + 1,
			vine: cell.v - gaps[i]
		};
		return {
			post: null,
			vine: cell.v - span.start + 1
		};
	}
	for (let i = 0; i < gaps.length; i += 1) if (gaps[i] >= cell.v) return {
		post: i + 1,
		vine: gaps[i] - cell.v + 1
	};
	return {
		post: null,
		vine: span.end - cell.v + 1
	};
}
function postHintLabel(hint) {
	return hint.post == null ? "End post" : `Post ${hint.post}`;
}
/** Build list (box hardware). Pure: reads the doc and settings, never writes. */
var BUILD_LABELS = {
	endPost: "8 ft x 5-6 in treated round, set 3 ft",
	linePost: "8 ft steel T-post",
	arm: "24-36 in, slotted",
	bolt: "U-bolt",
	stake: "1/4 in x 4 ft steel rod stake",
	tube: "24 in"
};
var BUILD_DEFAULTS = {
	endGap: 4,
	tail: 6,
	arms: 2,
	topGauge: "14",
	wrap: 4,
	bracing: "anchor",
	anchorH: 5,
	anchorD: 4,
	anchorGauge: "14",
	roll125: 4e3,
	roll14: null,
	wireWaste: 5,
	polyWaste: 5,
	stapleWaste: 10,
	polyTail: 2,
	headerEnd: "start",
	stakes: true,
	tubes: true,
	labels: BUILD_LABELS,
	runFt: {}
};
/** Allowed range per number setting. Steppers move by 1 inside these. */
var BUILD_LIMITS = {
	endGap: [0, 20],
	tail: [0, 30],
	arms: [1, 3],
	wrap: [0, 20],
	anchorH: [1, 20],
	anchorD: [1, 20],
	wireWaste: [0, 50],
	polyWaste: [0, 50],
	stapleWaste: [0, 50],
	polyTail: [0, 20],
	roll: [1, 1e5],
	runFt: [0, 1e4]
};
var NUM_KEYS = [
	"endGap",
	"tail",
	"arms",
	"wrap",
	"anchorH",
	"anchorD",
	"wireWaste",
	"polyWaste",
	"stapleWaste",
	"polyTail"
];
var LABEL_KEYS = [
	"endPost",
	"linePost",
	"arm",
	"bolt",
	"stake",
	"tube"
];
var LABEL_MAX = 60;
function inRange(n, lo, hi) {
	return typeof n === "number" && Number.isFinite(n) && n >= lo && n <= hi;
}
function gauge(x) {
	return x === "14" || x === "12.5";
}
/**
* Valid settings or null. Missing keys take defaults (older saves stay readable);
* a key that is present but wrong makes the whole value null, so the op is refused.
*/
function cleanBuild(raw) {
	if (!raw || typeof raw !== "object" || Array.isArray(raw)) return null;
	const b = raw;
	const out = {
		...BUILD_DEFAULTS,
		labels: { ...BUILD_LABELS },
		runFt: {}
	};
	for (const key of NUM_KEYS) {
		if (b[key] === void 0) continue;
		const [lo, hi] = BUILD_LIMITS[key];
		if (!inRange(b[key], lo, hi)) return null;
		out[key] = Math.round(b[key] * 100) / 100;
	}
	if (!Number.isInteger(out.arms)) return null;
	for (const key of ["topGauge", "anchorGauge"]) {
		if (b[key] === void 0) continue;
		if (!gauge(b[key])) return null;
		out[key] = b[key];
	}
	for (const key of ["roll125", "roll14"]) {
		if (b[key] === void 0) continue;
		if (b[key] === null) out[key] = null;
		else if (inRange(b[key], BUILD_LIMITS.roll[0], BUILD_LIMITS.roll[1])) out[key] = Math.round(b[key]);
		else return null;
	}
	if (b.bracing !== void 0) {
		if (b.bracing !== "anchor" && b.bracing !== "hbrace") return null;
		out.bracing = b.bracing;
	}
	if (b.headerEnd !== void 0) {
		if (b.headerEnd !== "start" && b.headerEnd !== "end") return null;
		out.headerEnd = b.headerEnd;
	}
	for (const key of ["stakes", "tubes"]) {
		if (b[key] === void 0) continue;
		if (typeof b[key] !== "boolean") return null;
		out[key] = b[key];
	}
	if (b.labels !== void 0) {
		if (!b.labels || typeof b.labels !== "object" || Array.isArray(b.labels)) return null;
		const l = b.labels;
		for (const key of LABEL_KEYS) {
			if (l[key] === void 0) continue;
			if (typeof l[key] !== "string") return null;
			out.labels[key] = l[key].trim().slice(0, LABEL_MAX);
		}
	}
	if (b.runFt !== void 0) {
		if (!b.runFt || typeof b.runFt !== "object" || Array.isArray(b.runFt)) return null;
		const entries = Object.entries(b.runFt);
		if (entries.length > 100) return null;
		for (const [id, ft] of entries) {
			if (!id || id.length > 64) return null;
			if (!inRange(ft, BUILD_LIMITS.runFt[0], BUILD_LIMITS.runFt[1])) return null;
			out.runFt[id] = Math.round(ft * 10) / 10;
		}
	}
	return out;
}
/** Settings in use. Absent or unreadable = defaults. Read-only: never writes the doc. */
function buildSettings(doc) {
	return cleanBuild(doc.build) ?? BUILD_DEFAULTS;
}
/** One-line summary for the collapsed "Build settings" row, e.g. "Earth anchor · 2 arms · 14-ga". */
function buildSummary(s) {
	return `${s.bracing === "anchor" ? "Earth anchor" : "H-brace"} · ${s.arms} ${s.arms === 1 ? "arm" : "arms"} · ${gaugeLabel(s.topGauge)}`;
}
function gaugeLabel(g) {
	return g === "14" ? "14-ga" : "12.5-ga HT";
}
/** ceil that ignores float dust (10 x 1.1 = 11.000000000000002 -> 11). */
function ceilFt(x) {
	return Math.ceil(x - 1e-9);
}
function planted(state) {
	return state === "vacant" || state != null && isPlanted(state);
}
function toPlant(state) {
	return state === "dead" || state === "baby" || state === "vacant";
}
/** In-span box vines per row, sorted. Keys are "row:vine". Out-of-span and off-map keys are dropped. */
function boxRows(doc, keys) {
	const rows = /* @__PURE__ */ new Map();
	for (const key of keys) {
		const cell = parseCellKey(key);
		if (!cell || cell.r < 1 || cell.r > doc.rows) continue;
		const span = rowSpan(doc.edges[cell.r - 1], doc.vinesPerRow);
		if (!span || cell.v < span.start || cell.v > span.end) continue;
		let set = rows.get(cell.r);
		if (!set) rows.set(cell.r, set = /* @__PURE__ */ new Set());
		set.add(cell.v);
	}
	const out = /* @__PURE__ */ new Map();
	for (const r of [...rows.keys()].sort((a, b) => a - b)) out.set(r, [...rows.get(r)].sort((a, b) => a - b));
	return out;
}
/** Totals for the box. `today` (YYYY-MM-DD) picks each valve's drip setting, as the valve page does. */
function buildTotals(doc, keyIn, s, today, posts = postSettings(doc)) {
	const keys = [...keyIn];
	const V = doc.vineFt;
	const S = doc.rowFt;
	const anchor = s.bracing === "anchor";
	const w = 1 + s.wireWaste / 100;
	const anchorLeg = anchor ? Math.sqrt(s.anchorH * s.anchorH + s.anchorD * s.anchorD) + 4 : 25;
	const t = {
		rows: 0,
		r1: 0,
		r2: 0,
		cut: 0,
		planted: 0,
		spaces: 0,
		vines: 0,
		toPlant: 0,
		ends: 0,
		linePosts: 0,
		rowFt: 0,
		cordonFt: 0,
		dripWireFt: 0,
		topFt: 0,
		anchorWireFt: 0,
		gauge125Ft: 0,
		gauge14Ft: 0,
		gripples: 0,
		staplesRaw: 0,
		polyRaw: 0,
		emitters: 0,
		connectors: 0,
		closures: 0,
		hangerClips: 0,
		headerRows: 0,
		headerW: 0,
		headerFt: null,
		rates: [],
		flowGpm: 0,
		noValveSpaces: 0
	};
	const valveIds = /* @__PURE__ */ new Set();
	let wireBase = 0;
	let topBase = 0;
	let anchorBase = 0;
	for (const [r, vines] of boxRows(doc, keys)) {
		const span = rowSpan(doc.edges[r - 1], doc.vinesPerRow);
		const owners = rowPosts(span, posts).map((g) => g === span.start - 1 ? span.start : g);
		const inBox = new Set(vines);
		let rowEnds = 0;
		let headerIn = false;
		let otherIn = false;
		for (let i = 0; i < vines.length;) {
			let j = i;
			while (j + 1 < vines.length && vines[j + 1] === vines[j] + 1) j += 1;
			const a = vines[i];
			const b = vines[j];
			i = j + 1;
			const k = b - a + 1;
			const startIn = a === span.start;
			const endIn = b === span.end;
			const ends = (startIn ? 1 : 0) + (endIn ? 1 : 0);
			rowEnds += ends;
			if (s.headerEnd === "start" ? startIn : endIn) headerIn = true;
			if (s.headerEnd === "start" ? endIn : startIn) otherIn = true;
			const lc = k * V + ends * (s.endGap - V / 2);
			t.rowFt += lc;
			wireBase += lc + ends * s.tail;
			topBase += s.arms * (2 * lc + ends * s.wrap);
			anchorBase += ends * anchorLeg;
			t.polyRaw += lc + ends * s.polyTail;
			for (let v = a; v <= b; v += 1) {
				const index = cellIndex(doc.vinesPerRow, r, v);
				const state = doc.states[index];
				if (!planted(state)) continue;
				t.planted += 1;
				if (toPlant(state)) t.toPlant += 1;
				const drip = cellDrip(doc, index, today);
				t.emitters += drip.emitters;
				if (drip.valveId) valveIds.add(drip.valveId);
			}
		}
		t.linePosts += owners.filter((owner) => inBox.has(owner)).length;
		t.rows += 1;
		if (t.r1 === 0) t.r1 = r;
		t.r2 = r;
		t.ends += rowEnds;
		if (rowEnds < 2) t.cut += 1;
		if (headerIn) t.headerRows += 1;
		if (otherIn) t.closures += 1;
	}
	t.connectors = t.headerRows;
	t.hangerClips = t.planted + t.closures;
	t.cordonFt = wireBase * w;
	t.dripWireFt = wireBase * w;
	t.topFt = topBase * w;
	t.anchorWireFt = anchorBase * w;
	t.gauge125Ft = t.cordonFt + (s.topGauge === "12.5" ? t.topFt : 0) + (s.anchorGauge === "12.5" ? t.anchorWireFt : 0);
	t.gauge14Ft = t.dripWireFt + (s.topGauge === "14" ? t.topFt : 0) + (s.anchorGauge === "14" ? t.anchorWireFt : 0);
	t.gripples = t.ends * (1 + s.arms + (anchor ? 1 : 0));
	t.staplesRaw = t.linePosts * 2 + t.ends;
	t.headerW = t.headerRows > 1 ? (t.headerRows - 1) * S : 0;
	const ids = [...valveIds];
	t.headerFt = ids.every((id) => s.runFt[id] != null) ? t.headerW + ids.reduce((sum, id) => sum + s.runFt[id], 0) : null;
	const flow = flowOf(doc, today, keys);
	t.rates = flow.rates;
	t.flowGpm = flow.gpm;
	t.noValveSpaces = flow.noValve?.spaces ?? 0;
	const count = countCells(doc, keys);
	t.spaces = count.spaces;
	t.vines = count.vines;
	return t;
}
function rollNote(ft, roll) {
	if (roll == null) return "";
	const rolls = ft > 0 ? ceilFt(ft / roll) : 0;
	const splices = Math.max(0, rolls - 1);
	return `${rolls} ${rolls === 1 ? "roll" : "rolls"} · ${splices} ${splices === 1 ? "splice" : "splices"}`;
}
function join(...parts) {
	return parts.filter(Boolean).join(" · ");
}
/** Line items 1-23 in sheet order. Zero lines are dropped except Line posts. */
function buildLines(t, s, posts) {
	const L = s.labels;
	const anchor = s.bracing === "anchor";
	/** Gauge totals = sum of the rounded wire lines above them, so the total always equals its parts. */
	const sumFt = (g) => (g === "12.5" ? ceilFt(t.cordonFt) : ceilFt(t.dripWireFt)) + (s.topGauge === g ? ceilFt(t.topFt) : 0) + (s.anchorGauge === g ? ceilFt(t.anchorWireFt) : 0);
	const ft125 = sumFt("12.5"), ft14 = sumFt("14");
	const lines = [
		{
			section: "Posts and bracing",
			item: "8ft T-Posts",
			qty: t.linePosts,
			unit: "count",
			note: `every ${posts.every} vines, primary ${posts.primary ? "on" : "off"}`,
			label: L.linePost
		},
		{
			section: "Posts and bracing",
			item: "End posts",
			qty: t.ends,
			unit: "count",
			note: "drill for cordon wire",
			label: L.endPost
		},
		...anchor ? [{
			section: "Posts and bracing",
			item: "Earth anchors",
			qty: t.ends,
			unit: "count",
			note: "",
			label: ""
		}] : [{
			section: "Posts and bracing",
			item: "Brace posts",
			qty: t.ends,
			unit: "count",
			note: "",
			label: L.endPost
		}, {
			section: "Posts and bracing",
			item: "Brace rails",
			qty: t.ends,
			unit: "count",
			note: "about 8 ft",
			label: ""
		}],
		{
			section: "Posts and bracing",
			item: "Cross arms",
			qty: t.linePosts * s.arms,
			unit: "count",
			note: `${s.arms} per line post`,
			label: L.arm
		},
		{
			section: "Posts and bracing",
			item: "U-bolts",
			qty: t.linePosts * s.arms,
			unit: "count",
			note: "1 per cross arm",
			label: L.bolt
		},
		{
			section: "Posts and bracing",
			item: "Nuts",
			qty: t.linePosts * s.arms * 2,
			unit: "count",
			note: "2 per U-bolt",
			label: ""
		},
		{
			section: "Wire",
			item: "Cordon wire 12.5-ga HT",
			qty: ceilFt(t.cordonFt),
			unit: "ft",
			note: "",
			label: ""
		},
		{
			section: "Wire",
			item: `Canopy wires ${gaugeLabel(s.topGauge)}`,
			qty: ceilFt(t.topFt),
			unit: "ft",
			note: `${s.arms} ${s.arms === 1 ? "loop" : "loops"} per row`,
			label: ""
		},
		{
			section: "Wire",
			item: "Drip wire 14-ga",
			qty: ceilFt(t.dripWireFt),
			unit: "ft",
			note: "",
			label: ""
		},
		{
			section: "Wire",
			item: `${anchor ? "Anchor wire" : "Brace wire"} ${gaugeLabel(s.anchorGauge)}`,
			qty: ceilFt(t.anchorWireFt),
			unit: "ft",
			note: "",
			label: ""
		},
		{
			section: "Wire",
			item: "12.5-ga HT total",
			qty: ft125,
			unit: "ft",
			note: rollNote(ft125, s.roll125),
			label: ""
		},
		{
			section: "Wire",
			item: "14-ga total",
			qty: ft14,
			unit: "ft",
			note: rollNote(ft14, s.roll14),
			label: ""
		},
		{
			section: "Fasteners",
			item: "Gripples",
			qty: t.gripples,
			unit: "count",
			note: "check size chart",
			label: ""
		},
		{
			section: "Fasteners",
			item: "Staples",
			qty: ceilFt(t.staplesRaw * (1 + s.stapleWaste / 100)),
			unit: "count",
			note: `+${s.stapleWaste}%`,
			label: ""
		},
		{
			section: "Fasteners",
			item: "T-post Clips",
			qty: t.linePosts * 2,
			unit: "count",
			note: "2 per T-post",
			label: ""
		},
		{
			section: "Drip",
			item: "1/2 in poly",
			qty: ceilFt(t.polyRaw * (1 + s.polyWaste / 100)),
			unit: "ft",
			note: "",
			label: ""
		},
		{
			section: "Drip",
			item: "Emitters",
			qty: t.emitters,
			unit: "count",
			note: gphEach(t.rates),
			label: ""
		},
		...(samePerVine(t.rates) ? t.rates.slice(0, 1) : t.rates).map((x) => ({
			section: "Drip",
			item: samePerVine(t.rates) ? "Per vine" : `Per vine · ${x.label}`,
			qty: null,
			unit: "gal/hr",
			rate: x.galHr,
			note: `${x.emitters} x ${x.gph.toFixed(1)} gph`,
			label: ""
		})),
		{
			section: "Drip",
			item: "Flow needed",
			qty: null,
			unit: "gpm",
			rate: t.flowGpm,
			label: "",
			note: t.noValveSpaces > 0 ? `incl. ${t.noValveSpaces.toLocaleString("en-US")} no-valve spaces at ${DEFAULT_DRIP.emitters} x ${DEFAULT_DRIP.gph.toFixed(1)} gph` : ""
		},
		{
			section: "Drip",
			item: "PVC - Poly Adapter",
			qty: t.connectors,
			unit: "count",
			note: "",
			label: ""
		},
		{
			section: "Drip",
			item: "End Caps",
			qty: t.closures,
			unit: "count",
			note: "",
			label: ""
		},
		{
			section: "Drip",
			item: "Drip Line Clips",
			qty: t.hangerClips,
			unit: "count",
			note: "",
			label: ""
		}
	];
	if (s.stakes) lines.push({
		section: "Vines",
		item: "Training stakes",
		qty: t.toPlant,
		unit: "count",
		note: "young + empty + dead",
		label: L.stake
	});
	if (s.tubes) lines.push({
		section: "Vines",
		item: "Grow tubes",
		qty: t.toPlant,
		unit: "count",
		note: "young + empty + dead",
		label: L.tube
	});
	return lines.filter((line) => line.item === "8ft T-Posts" || line.qty == null || line.qty > 0);
}
function buildHeader(fieldName, t) {
	return `${fieldName} · ${t.r1 === t.r2 ? `row ${t.r1}` : `rows ${t.r1}-${t.r2}`} · ${t.rows} ${t.rows === 1 ? "row" : "rows"} · ${t.spaces.toLocaleString("en-US")} spaces · ${t.vines.toLocaleString("en-US")} vines`;
}
function buildFileName(fieldName, t) {
	return `build-${fieldName.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "") || "field"}-r${t.r1}-${t.r2}.csv`;
}
function lineValue(line) {
	if (line.rate != null) return `${line.rate.toFixed(1)} ${line.unit}`;
	return line.qty == null ? "–" : `${line.qty.toLocaleString("en-US")}${line.unit === "ft" ? " ft" : ""}`;
}
/** Plain text for Copy, same order as the sheet. */
function buildText(fieldName, t, lines, metric) {
	const out = [`Build · ${buildHeader(fieldName, t)}`];
	if (t.cut > 0) out.push(`${t.cut} ${t.cut === 1 ? "row" : "rows"} cut by box`);
	if (metric) out.push("Build list is in feet.");
	let section = "";
	const push = (sec) => {
		if (sec !== section) {
			out.push("", sec.toUpperCase());
			section = sec;
		}
	};
	for (const line of lines) {
		if (line.section === "Vines") break;
		push(line.section);
		const note = join(line.note, line.label);
		out.push(`${line.item}: ${lineValue(line)}${note ? ` (${note})` : ""}`);
	}
	for (const line of lines) {
		if (line.section !== "Vines") continue;
		push(line.section);
		const note = join(line.note, line.label);
		out.push(`${line.item}: ${lineValue(line)}${note ? ` (${note})` : ""}`);
	}
	return out.join("\n");
}
function csvCell(x) {
	return /[",\n]/.test(x) ? `"${x.replace(/"/g, "\"\"")}"` : x;
}
/** CSV: section,item,qty,unit,note. Per vine rows use gal/hr, Flow needed gpm. Starts with a UTF-8 BOM so Excel keeps "·" and "–". */
function buildCsv(_t, lines) {
	const rows = [[
		"section",
		"item",
		"qty",
		"unit",
		"note"
	]];
	for (const line of lines) rows.push([
		line.section,
		line.item,
		line.rate != null ? line.rate.toFixed(1) : line.qty == null ? "" : String(line.qty),
		line.unit,
		join(line.note, line.label)
	]);
	return "﻿" + rows.map((row) => row.map(csvCell).join(",")).join("\n") + "\n";
}
/** Keep every id. The same id stays one row and is never added into the other. */
function unionSends(kept, extra) {
	const map = /* @__PURE__ */ new Map();
	for (const row of kept ?? []) if (row?.id) map.set(row.id, row);
	for (const row of extra ?? []) {
		if (!row?.id || map.has(row.id)) continue;
		map.set(row.id, row);
	}
	return [...map.values()];
}
function droppedIds(local, remote) {
	return /* @__PURE__ */ new Set([...droppedIdSet(local), ...droppedIdSet(remote)]);
}
/**
* Both devices' sends stay. prefer "remote" keeps the server row when the id
* already exists. prefer "local" keeps an edit that has not been uploaded yet.
* A 1 lb send and another 1 lb send stay two rows. They are not folded into 2 lb.
*/
function mergeFieldLogs(local, remote, prefer = "remote") {
	const shell = prefer === "local" ? local : remote;
	const extra = prefer === "local" ? remote : local;
	const dropped = droppedIds(local, remote);
	const droppedSends = unionSends(remote.droppedSends, local.droppedSends);
	const next = {
		...shell,
		fertilizers: omitDropped(unionSends(shell.fertilizers, extra.fertilizers), dropped),
		sprays: omitDropped(unionSends(shell.sprays, extra.sprays), dropped)
	};
	if (droppedSends.length) next.droppedSends = droppedSends;
	else delete next.droppedSends;
	return next;
}
/** Local sends the server copy does not have. Stable ids so a repeat pull does not queue duplicates. */
function sendOpsMissingOnServer(local, remote) {
	const dropped = /* @__PURE__ */ new Set([...droppedIdSet(local), ...remote ? droppedIdSet(remote) : []]);
	const remoteFert = new Set((remote?.fertilizers ?? []).map((row) => row.id));
	const remoteSpray = new Set((remote?.sprays ?? []).map((row) => row.id));
	const version = remote?.version ?? local.version;
	const ops = [];
	for (const entry of local.fertilizers ?? []) {
		if (!entry?.id || dropped.has(entry.id) || remoteFert.has(entry.id)) continue;
		if (entry.eventId && dropped.has(entry.eventId)) continue;
		ops.push({
			id: `sync-fert-${entry.id}`.slice(0, 80),
			fieldId: local.id,
			type: "fert.upsert",
			entry,
			baseVersion: version
		});
	}
	for (const spray of local.sprays ?? []) {
		if (!spray?.id || dropped.has(spray.id) || remoteSpray.has(spray.id)) continue;
		if (spray.eventId && dropped.has(spray.eventId)) continue;
		ops.push({
			id: `sync-spray-${spray.id}`.slice(0, 80),
			fieldId: local.id,
			type: "spray.upsert",
			spray,
			baseVersion: version
		});
	}
	return ops;
}
//#endregion
export { postSettings as _, buildLines as a, sendOpsMissingOnServer as b, buildText as c, cleanPosts as d, gaugeLabel as f, postHintLabel as g, postHint as h, buildHeader as i, buildTotals as l, mergeFieldLogs as m, buildCsv as n, buildSettings as o, lineValue as p, buildFileName as r, buildSummary as s, BUILD_LIMITS as t, cleanBuild as u, rowPosts as v, unionSends as x, rowSpan as y };
