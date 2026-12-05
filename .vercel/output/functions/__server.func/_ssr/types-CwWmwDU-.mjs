//#region node_modules/.nitro/vite/services/ssr/assets/types-CwWmwDU-.js
var CELL_STATES = [
	"live",
	"stunted",
	"dead",
	"baby",
	"vacant",
	"black"
];
var PHENO_KINDS = [
	"budbreak",
	"bloom",
	"set",
	"veraison",
	"harvest"
];
var PESTS = [
	["powdery", "Powdery mildew"],
	["downy", "Downy mildew"],
	["botrytis", "Botrytis/sour rot"],
	["root-rot", "Texas root rot"],
	["pierces", "Pierce's disease"],
	["leafroll", "Leafroll"],
	["red-blotch", "Red blotch"],
	["nematode", "Root-knot nematode"],
	["phylloxera", "Phylloxera"],
	["mealybug", "Mealybug"],
	["leafhopper", "Leafhopper"],
	["mites", "Spider mites"],
	["birds", "Birds"],
	["deer", "Deer/javelina"],
	["other", "Other"]
];
var NUTRIENT_KEYS = [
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
	"Cu"
];
function cleanNutrientVector(raw) {
	if (!raw || typeof raw !== "object") return void 0;
	const out = {};
	let any = false;
	for (const key of NUTRIENT_KEYS) {
		const value = Number(raw[key]);
		if (!Number.isFinite(value) || value <= 0) continue;
		out[key] = Math.round(value * 1e6) / 1e6;
		any = true;
	}
	return any ? out : void 0;
}
function cleanBottleMeta(raw) {
	const bottleId = typeof raw.bottleId === "string" ? raw.bottleId.trim().slice(0, 80) : "";
	const bottleName = typeof raw.bottleName === "string" ? raw.bottleName.trim().slice(0, 80) : "";
	const containers = typeof raw.containers === "number" && Number.isFinite(raw.containers) && raw.containers > 0 ? Math.round(Math.min(1e5, raw.containers) * 1e3) / 1e3 : 0;
	return {
		...bottleId ? { bottleId } : {},
		...bottleName ? { bottleName } : {},
		...containers ? { containers } : {}
	};
}
/** Hours only. No pay, overtime, or cost. */
var LABOR_CATEGORIES = [
	"field",
	"canopy",
	"irrigation",
	"fertilizer",
	"pest",
	"plant",
	"harvest",
	"misc"
];
var LABOR_LABEL = {
	field: "Field",
	canopy: "Canopy",
	irrigation: "Irrigation",
	fertilizer: "Fertilizer",
	pest: "Pest",
	plant: "Plant",
	harvest: "Harvest",
	misc: "Misc"
};
var WATER_SOURCE_TYPES = [
	"well",
	"city",
	"surface",
	"recycled",
	"other"
];
var NITRATE_UNITS = ["NO3-N", "NO3"];
var DEFAULT_WATER = {
	efficiency: .9,
	rainIn: .25,
	rainSkip: true,
	canopyPct: null,
	kc: {
		dormant: .15,
		bud: .25,
		shoot: .4,
		bloom: .6,
		veraison: .75,
		ripening: .65,
		post: .35
	}
};
/** Fallback for a space with no valve, and for an older valve that has no stored row. New valves set noRate and do not receive this. */
var DEFAULT_DRIP = {
	emitters: 2,
	gph: 1,
	from: "1970-01-01"
};
var DEFAULT_THRESHOLDS = {
	frostWarnF: 34,
	frostShootF: 30,
	frostBudF: 28,
	fallEndF: 32,
	hardFreezeF: 28,
	winterHighF: 5,
	winterLowF: 0,
	heatSunburnF: 100,
	heatShutdownF: 110,
	rainIn: .05,
	rainChancePct: 30,
	monsoonRhPct: 50
};
var DEFAULT_WEATHER_BOOK = {
	gddMode: "apr1",
	gddModified: false,
	budBreak: null,
	stageMode: "auto",
	thresholds: { ...DEFAULT_THRESHOLDS },
	manuals: [],
	frostNotes: [],
	winklerContext: "",
	sprayWindMin: 3,
	sprayWindMax: 10,
	sprayDeltaTMinF: 3.6,
	sprayDeltaTMaxF: 14.4,
	sulfurHeatF: 100,
	calmWarn: true,
	lightAlerts: {
		mildew: false,
		botrytis: false
	}
};
var DEFAULT_SETTINGS = {
	timezone: "America/Phoenix",
	areaUnit: "acres",
	volumeUnit: "gal",
	tempUnit: "F",
	lengthUnit: "ft",
	waterSeasonStart: "01-01",
	laborSeasonStart: "01-01",
	headlandFt: 12,
	vigorPrompt: {
		stage: "Bloom",
		daysAfterBudbreak: null,
		veraisonRead: false
	},
	farmName: ""
};
var TIMEZONES = [
	"America/Phoenix",
	"America/Los_Angeles",
	"America/Denver",
	"America/Chicago",
	"America/New_York",
	"America/Boise",
	"Europe/Paris",
	"Australia/Adelaide",
	"Pacific/Auckland",
	"UTC"
];
/** Categorical outlines for valves and varietals. Mirrors --cat-1..8. */
var CAT_COLORS = [
	"#3BB2CD",
	"#DD59CE",
	"#E0B84C",
	"#9A7BE0",
	"#E0873A",
	"#5AA2F0",
	"#A5D05A",
	"#F07A7A"
];
var MAP_COLORS = [
	"#7d9a78",
	"#6a8f8a",
	"#8a7560",
	"#6e7f99",
	"#8d6d78",
	"#6f8a55",
	"#9a8560",
	"#5f7d6a",
	...CAT_COLORS
];
//#endregion
export { cleanBottleMeta as _, DEFAULT_THRESHOLDS as a, LABOR_CATEGORIES as c, NITRATE_UNITS as d, NUTRIENT_KEYS as f, WATER_SOURCE_TYPES as g, TIMEZONES as h, DEFAULT_SETTINGS as i, LABOR_LABEL as l, PHENO_KINDS as m, CELL_STATES as n, DEFAULT_WATER as o, PESTS as p, DEFAULT_DRIP as r, DEFAULT_WEATHER_BOOK as s, CAT_COLORS as t, MAP_COLORS as u, cleanNutrientVector as v };
